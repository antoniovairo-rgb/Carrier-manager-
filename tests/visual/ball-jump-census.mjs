#!/usr/bin/env node
/* CENSIMENTO DEL SALTO DEL PALLONE — «SALTO del pallone di 7.0 unità in 21 ms (a x 44.9), 330 u/s».

   PERCHE' QUESTA NOTA VALE PIU' DELLE ALTRE. Il taccuino del PO l'ha riportata TRE VOLTE, su tre
   situations diverse (#139 recover, #162 progression, #120 through) e in due partite diverse — con
   numeri IDENTICI: 7,0 unita', 21 ms, x 44,9. Un numero identico fra scene diverse non e' un evento,
   e' una transizione fissa: e' la stessa firma che nel 7.463 ha smascherato una soglia che scattava da
   sola, e nel 7.471 la transizione di camera. Quindi non e' un caso limite da inseguire: e' un unico
   punto di codice che salta sempre allo stesso modo.

   COSA FA. Gioca partite VERE, lascia accumulare le scene nel testimone di bordo e poi cerca il salto
   con la STESSA matematica del detector (`draftBugNote`), scena per scena, riportando ANCHE la fase e
   lo stato dell'azione al momento del salto (il bitfield `f`: arco in volo, post-arco vivo, build-up,
   dentro la scena). E' quell'informazione — non la dimensione del salto — che dice CHI lo fa.

   ⚠️ PRIMA PASSATA, E VA SCRITTA: la terna del PO (7,0u · 21ms · x 44,9) NON si e' riprodotta. Quello
   che si e' trovato e' un fenomeno DIVERSO e piu' largo — su otto scene giocate davvero, OTTO hanno un
   salto del pallone oltre le 6 unita' (da 6,5 a 39u), e cinque di questi avvengono con NESSUN arco in
   volo: e' il riposizionamento della palla all'apertura di scena, che e' legittimo solo se sta dentro
   uno stacco. E' la stessa forma del teletrasporto di camera chiuso nel 7.471 — un movimento istantaneo
   che deve vivere dentro un taglio — ed e' probabilmente il motivo per cui questa riga continua a
   comparire nelle note. Non e' ancora un rimedio: e' la pista, misurata.

     CPM_CHROME=… PLAYWRIGHT_BROWSERS_PATH=… node ball-jump-census.mjs                             */
/* ⚠️ [7.495.0 F1] TRE DIFETTI DI QUESTA SONDA, MISURATI E CORRETTI — rilanciata dopo mesi ha risposto
   «0 salti su 1 scena» e «il varco non ha guardato nessun fotogramma», USCENDO CON CODICE 0. Cioe': non
   ha misurato niente, e in CI sarebbe passata.
     (1) LA FASE VENIVA LETTA DA `__CPM_STATE().phase`, che la espone dalle props del 3D. `show3D` non
         include `ended`: a partita finita il componente si smonta e quella funzione resta congelata
         sull'ultimo valore. Il ciclo cercava `playing`, non lo trovava mai piu', e consumava il budget in
         attese a vuoto invece che in scene. Ora usa `matchPhase()` (→ `__CPM_PHASE`, cioe' `phaseRef`
         dentro LiveMatch) e su `ended` riapre SUBITO invece di bruciare dodici giri secchi.
     (2) IL VARCO VENIVA RACCOLTO ALLA FINE. `openMatch` fa `page.goto`, e una navigazione AZZERA
         `__CPM_BJ478`/`__CPM_BJN478`: leggerli dopo l'ultimo riavvio vuol dire leggere i contatori di una
         partita appena aperta — di qui lo zero. Ora si raccoglie e si ACCUMULA prima di ogni riapertura,
         come `camera-step-census` gia' faceva.
     (3) UNA PASSATA CIECA ORA E' ROSSA. Zero fotogrammi visti dal varco, o zero scene giocate, non e' un
         «nessun salto»: e' una misura che non c'e'. Esce 2. */
import { copertoDaStacco826 } from './lib/copertura-826.mjs';
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep, matchPhase } from './lib/harness.mjs';

const TARGET = +(process.env.CPM_SCENES || 26);
/* [giro 632 PO-785, decisione PO 05/12 «B: oltre 15 minuti, 26 scene»] IL CENSIMENTO VEDE TUTTE LE SCENE. Con il tetto di 15 minuti
   la copertura si fermava a 19-23 su 26 (giri 446 e 609) e il pavimento chiedeva solo la meta' (13): quattro scene su ventisei non le
   guardava nessuno. Ora il tetto e' 30 minuti (si esce appena le 26 sono giocate, ~18-20 min misurati sul banco) e il pavimento e' il
   bersaglio intero. Rosso `CPM_NO_G632=1` = tetto di prima (900 s) con lo stesso pavimento: deve uscire 2 per copertura insufficiente.
   `CPM_BUDGET_MS` resta la manopola esplicita e vince su entrambi. */
const NO_G632 = process.env.CPM_NO_G632 === '1';
const BUDGET_MS = +(process.env.CPM_BUDGET_MS || (NO_G632 ? 900000 : 1800000));/* il budget e' il TEMPO, non il numero di giri */
const srv = await startServer(); const port = srv.address().port;
const b = await launchBrowser();
const page = await b.newPage({ viewport: { width: 412, height: 915 } });
await installCdnRoutes(page);
const errs = []; page.on('pageerror', e => errs.push(String(e.message).slice(0, 120)));
/* il testimone di bordo esiste solo coi DEVTOOLS accesi: senza questa riga la sonda gira e non guarda */
/* [giro 446 PO-643] DUE SCELTE DEL BANCO, MISURATE.
   (a) GLB ACCESO (direttiva PO 29/07: le verifiche si fanno coi corpi CH38). Prima era spento. `CPM_GLB=0` lo rispegne.
   (b) VELOCITA' 2x, la manopola del giocatore (`cpm-match-speed`, 1 · 1,5 · 2). Misurato sul banco: il cronometro della
       partita gira a ~4 s reali per minuto di gioco (contro i 1,7 nominali: timer contesi in headless), una partita intera
       dura ~6 minuti e da' 7-8 scene, quindi in 15 minuti ne stanno 19 al massimo su 26. La manopola muove SOLO il flusso
       (`playing`): le finestre d'esito degli highlight non cambiano (7.484) e la sequenza della partita e' identica a ogni
       velocita' (7.489, `match-speed-change`). `CPM_SPEED=1` torna a 1x. */
const SPEED = String(process.env.CPM_SPEED || '2'), GLB = process.env.CPM_GLB !== '0';
/* [giro 691 PO-831] DUE PROVOCAZIONI DEL BANCO, per provare che la separazione fra salto vero e campionamento vede davvero.
   `CPM_DT691=1` → `__CPM_DTREAL`: il tempo di scena tiene il passo della parete (tetto 0,3 s invece di 0,05). Il pallone non
     cambia velocita', cambia solo l'intervallo fra due campioni: e' la trappola del 7.360 fabbricata apposta. Le coppie >=6 u
     che nascono cosi' devono finire tutte in «velocita' × intervallo», mai in «salto vero».
   `CPM_SALTO691=1` → `__CPM_SALTO274`: un teletrasporto VERO di 25 u a meta' arco, una volta per scena, senza stacco. Deve
     finire in «salto vero scoperto», attribuito alla provocazione (`prova274`, o l'arco che lo riprende nel fotogramma dopo). */
const DT691 = process.env.CPM_DT691 === '1', SALTO691 = process.env.CPM_SALTO691 === '1';
/* [giro 691] `CPM_DT691=1` rallenta ANCHE la CPU della pagina (`CPM_CPU691`, default 4x, Emulation.setCPUThrottlingRate):
   col tetto di 0,05 s di scena un arco del gioco fa 0,6-1,6 u per fotogramma (misurato) e nessuna coppia di moto continuo arriva
   a 6 u da sola. Con fotogrammi lunghi e il tempo di scena che li segue (fino a 0,3 s) lo stesso pallone, alla stessa velocita',
   fa coppie da 6 u e oltre: la trappola del 7.360 alla soglia vera. */
/* E ABBASSA LA SOGLIA a 2 u (coppia e varco): misurato col rallentamento 3x, il passo dell'arco nelle scene arriva a 3 u per
   fotogramma e non oltre (gli archi degli highlight sono lenti: rampa `slow` dell'esito), quindi a 6 u il braccio non avrebbe
   coppie di moto continuo da giudicare. A 2 u ne ha: la separazione deve chiamarle «velocita'», mai «salto». */
const SOGLIA = +(process.env.CPM_SOGLIA691 || (DT691 ? 2 : 6));
if (DT691 && !process.env.CPM_BJMIN) process.env.CPM_BJMIN = String(SOGLIA);
/* [giro 825 PO-947] MISURA DEL TETTO PER SCRITTORE (`CPM_TETTI825=1`, solo lettura). Il varco scrive ogni spostamento del pallone sopra
   `__CPM_BJMIN`: a 0,3 u le voci sono i fotogrammi di moto continuo, ciascuna col suo scrittore (`src`) e il suo tempo di scena (`dt`).
   La velocita' di una voce e' d/dt; per scrittore si stampano n · p50 · p95 · max e un tetto proposto (max × 1,25, arrotondato su).
   Il giudizio del censimento NON cambia: prima si misura, poi si stringe (nota del giro 711). */
const TETTI825 = process.env.CPM_TETTI825 === '1';
if (TETTI825 && !process.env.CPM_BJMIN) process.env.CPM_BJMIN = '0.3';
if (DT691) { try { const cdp = await page.context().newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: +(process.env.CPM_CPU691 || 4) }); } catch (e) { console.log('⚠ rallentamento CPU non applicato: ' + String(e.message).slice(0, 80)); } }
await page.addInitScript(([m, sp, glb, dtr, sal]) => { window.__CPM_GLB = glb; window.__CPM_CINE = 1; window.__CPM_PRESENT = 1; window.__CPM_REC = true; if (m) window.__CPM_BJMIN = m; if (dtr) window.__CPM_DTREAL = 1; if (sal) window.__CPM_SALTO274 = 1; try { localStorage.setItem('cpm-devtools', '1'); localStorage.setItem('cpm-match-speed', sp); } catch (e) {} }, [+(process.env.CPM_BJMIN || 0), SPEED, GLB, DT691, SALTO691]);
await openMatch(page, port, { skipLoadAll: true });
await sleep(700);

const salti = [], letture = [];
/* accumulatori del varco: vanno svuotati PRIMA di ogni `page.goto`, che li azzererebbe */
let fonti = [], visti = 0, partite = 1;
const raccogli = async () => {
  try {
    const d = await page.evaluate(() => ({ f: (window.__CPM_BJ478 || []).slice(), n: window.__CPM_BJN478 || 0 }));
    fonti = fonti.concat(d.f); vPag = vPag.concat(d.f); visti += d.n;
  } catch (_e) {}
};
/* [giro 691 PO-831] L'ANELLO SI LEGGE SCENA PER SCENA, NON «LA CHIAVE PIU' ALTA». Misurato (traccia delle finestre lette): gli
   highlight si incatenano in meno di 1,5 s, e quando la sonda leggeva l'anello la chiave piu' alta era spesso gia' quella della
   scena DOPO — la sonda guardava i primi 3-4 s (30 campioni) della scena successiva, cioe' la sua apertura, e la scena appena
   giocata non la guardava nessuno. Ecco perche' l'elenco era fatto quasi solo di riposizionamenti d'apertura. Ora ogni scena
   chiusa (chiave < della piu' alta) si legge una volta, intera; la piu' alta si legge solo prima di riaprire e alla fine.
   Le coppie si abbinano al varco qui in node: il varco si svuota a ogni lettura (tetto di 300 voci per pagina) e le sue voci
   restano in `vPag` finche' la pagina non si riapre (il tempo `t` riparte da zero a ogni navigazione). */
let lastK = -1, vPag = [];
const NO_G748 = process.env.CPM_NO_G748 === '1';
const buchi748 = [], piccoli748 = [], orfani748 = [];
/* [giro 748 PO-898] ogni voce del varco che nessuna coppia dell'anello ha preso e' un «orfano»: lo si dice con la sua scena e il
   suo motivo, invece di lasciare la differenza fra i due conti senza spiegazione (giro 691: 30 contro 25). */
const orfani = () => { for (const v of vPag) if (!v._ab748 && !v._or748) { v._or748 = 1; orfani748.push({ partita: partite, sk: v.sk, t: v.t, d: v.d, src: v.src, ph: v.ph, mask: !!v.mask, nascosto: !!v.nascosto, piccola: piccoli748.some(p => p.partita === partite && p.k === v.sk) }); } };
const leggiAnello = async (finale) => {
  let r = null;
  try { r = await page.evaluate(([SOGLIA, GAP, lastK, finale, NO748]) => {
    const vv = (window.__CPM_BJ478 || []).splice(0);
    const snap = window.__CPM_WATCH_SNAP && window.__CPM_WATCH_SNAP();
    if (!snap || !snap.samples || !snap.samples.length) return { vv, gruppi: [] };
    const S = snap.samples, ks = [...new Set(S.map(s => s.sk).filter(k => k != null && k >= 0))];
    if (!ks.length) return { vv, gruppi: [] };
    const kMax = Math.max(...ks), gruppi = [];
    for (const k of ks.sort((x, y) => x - y)) {
      if (k <= lastK || (k === kMax && !finale)) continue;
      const W = S.filter(s => s.sk === k), out = [];
      for (let i = 1; i < W.length; i++) {
        const a = W[i - 1], b2 = W[i], dt = (b2.t - a.t) / 1000;
        /* ⚠️ IL PALLONE NELL'ANELLO SI CHIAMA `x,y,z` — NON `bx,bz` (lezione della prima stesura: zero salti finti). */
        if (dt <= 0 || a.x == null || b2.x == null) continue;
        const d = Math.hypot(b2.x - a.x, (b2.z - a.z) || 0);
        /* [giro 748 PO-898] IL PRIMO FOTOGRAMMA 3D DELLA PARTITA DURA PIU' DI MEZZO SECONDO. La coppia oltre GAP (0,5 s; 2 s col
           rallentamento) veniva scartata come «buco della registrazione»; ma il primo fotogramma della prima scena di ogni partita
           (shader e corpi da preparare) dura 0,6-1,5 s di parete, e la consegna d'apertura sta proprio li': il varco la contava,
           l'anello no (5 su 5 partite al giro 691, una per partita). Ora la coppia lunga si porta in node marcata `oltre` e li' si
           tiene solo se il varco ha una voce dentro la sua finestra (= e' un fotogramma solo, giudicato come gli altri); senza voce
           resta un buco, contato e stampato. Rosso `CPM_NO_G748=1` = scarto di prima. */
        if (dt > GAP && (NO748 || d < SOGLIA)) continue;
        if (d >= SOGLIA) out.push({ oltre: dt > GAP ? 1 : 0, d: +d.toFixed(1), dt: Math.round(dt * 1000), ta: a.t, tb: b2.t, x: +b2.x.toFixed(1), z: +(b2.z || 0).toFixed(1), fa: a.f | 0, fb: b2.f | 0, hx: +(b2.hx || 0).toFixed(1), ws: b2.ws | 0 });
      }
      gruppi.push({ k, n: W.length, t0: Math.round(W[0].t), t1: Math.round(W[W.length - 1].t), out });
    }
    return { vv, gruppi };
  }, [SOGLIA, DT691 ? 2 : 0.5, lastK, finale, NO_G748]); } catch (_e) { return; }
  if (!r) return;
  fonti = fonti.concat(r.vv); vPag = vPag.concat(r.vv);
  for (const g of r.gruppi) {
    lastK = Math.max(lastK, g.k); letture.push({ k: g.k, n: g.n, t0: g.t0, t1: g.t1, finale, partita: partite });
    if (g.n < 8) { piccoli748.push({ k: g.k, n: g.n, partita: partite }); continue; }
    for (const c of g.out) {
      /* [giro 691 PO-831] IL TEMPO NELLA COPPIA. L'anello scrive il pallone in TESTA al fotogramma (prima degli scrittori), il varco
         lo giudica in CODA allo stesso fotogramma: la coppia a→b e' il moto del fotogramma che inizia in a, e il varco di quel
         fotogramma ha t in [a.t, b.t). Da li' il tempo di SCENA del fotogramma (`dts`, tetto 0,05 s: il pallone vive sul tempo
         di scena, non su quello di parete), lo scrittore e lo stato dell'arco (lunghezza `al`, durata `ad`). */
      const V = vPag.filter(v => v.t >= c.ta - 1 && v.t < c.tb && (v.sk == null || v.sk === g.k));
      const v = V.length ? V[V.length - 1] : null;
      if (c.oltre && !v) { buchi748.push({ scena: g.k, partita: partite, d: c.d, dt: c.dt }); continue; }
      for (const x of V) x._ab748 = 1;
      salti.push({ scena: g.k, partita: partite, ...c, ta: Math.round(c.ta), tb: Math.round(c.tb), nv: V.length,
        v: v ? { d: v.d, t: v.t, src: v.src, tutti: v.tutti, dts: v.dt, ar: v.ar, al: v.al, ad: v.ad, aT: v.aT, aT0: v.aT0, mask: !!v.mask, nascosto: !!v.nascosto, ph: v.ph, prima: v.prima || null } : null });
    }
  }
};
const riapri = async () => { await leggiAnello(true); await raccogli(); orfani(); await openMatch(page, port, { skipLoadAll: true }); await sleep(700); partite++; lastK = -1; vPag = []; };

let secchi = 0, scene = 0, tasti = 0, attese = 0;
const NO_G446 = process.env.CPM_NO_G446 === '1';
const t0run = Date.now();
while (scene < TARGET && Date.now() - t0run < BUDGET_MS) {
  const ph = await matchPhase(page);
  /* `ended`/`ceremony` = partita finita: riaprire SUBITO. Prima si aspettava che una fase stantia
     tornasse `playing`, cosa che non poteva succedere: e' li' che moriva il censimento. */
  if (ph === 'ended' || ph === 'ceremony' || ph === 'shootout') { secchi = 0; try { await riapri(); } catch (e) { break; } continue; }
  if (ph == null) {
    if (++secchi >= 12) { secchi = 0; try { await riapri(); } catch (e) { break; } }
    else await sleep(700);
    continue;
  }
  secchi = 0;
  /* ⚠️ IL CANCELLO SU `playing` AFFAMAVA IL CENSIMENTO. Il ciclo avanzava solo se sorprendeva la partita
     in gioco fluido — ma armata la coda reattiva `numHL` sale subito al tetto di 8 e gli highlight si
     incatenano: fra `hl_result` e l'`hl_intro` successivo passa MENO DI 1,5 s (misurato tracciando le
     transizioni: 28,0→28,5 · 50,4→51,4). La sonda passava il tempo ad aspettare una finestra che quasi
     non esiste e chiudeva con UNA scena su otto. Ora la coda si arma quando capita di essere in
     `playing`, ma il ciclo procede da QUALUNQUE fase in-partita: cio' che conta e' il prossimo
     `hl_choose`, non come ci si arriva. */
  if (ph === 'playing') await page.evaluate(() => { window.__CPM_QUEUE_REACTIVE && window.__CPM_QUEUE_REACTIVE(); });
  /* anche queste due attese leggevano la fase dalle props del 3D: stessa sorgente stantia, stesso rischio
     di aspettare per sempre una transizione gia' avvenuta */
  /* [giro 446 PO-643] LA PARTITA SI FERMAVA IN `hl_move` E LA SONDA ASPETTAVA PER SEMPRE. Misurato (traccia delle fasi,
     una lettura per giro): 5 scene nei primi 128 s, poi dal 220 s al 435 s SETTE attese da 30 s di fila tutte in `hl_move`,
     stessa partita. Il timer di pressione che porta da solo `hl_move`→`hl_choose` in 8 s NON parte sulle scene a movimento
     bloccato (`lockMovement`/`maxMoves===0`: rigori e punizioni, src/15 «no pressure on penalty/free kick"): li' il gioco
     aspetta il giocatore, che preme «Tira» o il tasto 0. Non e' un difetto del gioco (e' la lettura del piazzato), e' la
     sonda che non faceva la parte del giocatore: una scena piazzata bloccava il resto del censimento. Ora, se la fase resta
     `hl_move` oltre il timer di pressione (9 s di parete), la sonda preme 0 — lo stesso tasto del giocatore, stesso
     `setPhase("hl_choose")`. Rosso della sonda: `CPM_NO_G446=1` = attesa di prima (solo `hl_choose`). */
  let ok = false;
  { const tW = Date.now(); let tMove = 0;
    while (Date.now() - tW < 30000) {
      const f = await matchPhase(page);
      if (f === 'hl_choose') { ok = true; break; }
      if (f === 'ended' || f === 'ceremony' || f === 'shootout' || f == null) break;
      if (f === 'hl_move' && !NO_G446) { if (!tMove) tMove = Date.now(); else if (Date.now() - tMove > 9000) { await page.keyboard.press('0').catch(() => {}); tasti++; tMove = 0; } }
      else tMove = 0;
      await sleep(250);
    }
  }
  if (!ok) { attese++; await sleep(600); continue; }
  await page.evaluate(() => window.__CPM_RESOLVE && window.__CPM_RESOLVE(0)).catch(() => {});
  await page.waitForFunction(() => { try { return !window.__CPM_PHASE || window.__CPM_PHASE() !== 'hl_result'; } catch (e) { return true; } }, { timeout: 25000 }).catch(() => {});
  scene++;
  await sleep(250);
  await leggiAnello(false);
}
/* [7.478.0] LA SORGENTE, non la dimensione. L'anello del testimone dice QUANTO salta il pallone ma non chi
   lo sposta, e la sua finestra (una sola chiave-scena) esclude proprio l'apertura di scena a cui la prima
   passata aveva attribuito i salti. Il varco `__CPM_BJ478` e' scritto dal render-loop accanto a ogni
   riassegnazione secca del pallone e letto a fine fotogramma, con lo stato dello stacco nero. */
await leggiAnello(true);
await raccogli();/* ultima raccolta: quella della partita in corso, che nessuna riapertura ha svuotato */
orfani();
await b.close(); srv.close();

if (process.env.CPM_DUMP691) { const fs = await import('node:fs'); fs.writeFileSync(process.env.CPM_DUMP691, JSON.stringify({ salti, fonti, letture, orfani: orfani748, buchi: buchi748, piccoli: piccoli748 }, null, 1)); }
const bit = f => [(f & 1) ? 'arco' : '', (f & 2) ? 'post-arco' : '', (f & 4) ? 'build-up' : '', (f & 8) ? 'in-scena' : '', (f & 16) ? 'STACCO' : ''].filter(Boolean).join('+') || '—';/* [giro 691] il bit 16 (maschera di taglio, 7.528) non veniva stampato: l'elenco diceva «in-scena» anche per i salti dentro lo stacco */
/* [giro 691 PO-831] SALTO VERO O VELOCITA' × INTERVALLO. Ogni coppia dell'anello porta il suo tempo di parete (ta→tb) e, dal varco
   dello stesso fotogramma, il tempo di SCENA (`dts`, quello con cui il gioco muove il pallone) e lo scrittore. Il passo che lo
   scrittore puo' fare in quel tempo e' la velocita' dell'arco (lunghezza/durata) per l'arco, e 34 u/s per gli altri (il tetto
   dell'inseguitore, il piu' veloce degli scrittori continui) — mai la parete: a 4 fotogrammi al secondo 83-403 ms di parete sono
   comunque 0,05 s di scena. Una coppia entro 1,5 volte quel passo (+0,5 u) e' velocita' × intervallo; oltre e' un salto vero,
   coperto se cade dentro lo stacco (maschera del varco, primo fotogramma dopo il campo 2D, o bit 16 dell'anello), scoperto se no.
   Una coppia senza il varco del suo fotogramma NON e' giudicata. Rosso `CPM_NO_G691=1` = la lettura di prima: ogni coppia
   >=6 u e' un salto, senza tempo di scena ne' stacco. */
const NO_G691 = process.env.CPM_NO_G691 === '1';
const NO_G826 = process.env.CPM_NO_G826 === '1';/* [giro 826] rosso: la maschera di parete di prima */
const VCONT691 = 34;
/* scrittori che muovono il pallone a passi (arco, inseguimento, conduzione, avvicinamento, voli d'attesa): solo loro possono
   fare «velocita' × intervallo». Gli altri (scena, consegna, fine del build-up, ricevente, prova…) lo RIASSEGNANO. */
const CONTINUI691 = new Set(['arco', 'inseguitore', 'portatore', 'addosso', 'raccolta90', 'avanzata773', 'portatore31', 'fermo', 'passo364', 'continuo', 'volo274', 'volo274t', 'avvicinamento', 'ricevente-cross', 'buildup-volo', 'testa']);
/* [giro 711 PO-930] anche il vincitore del contrasto (conduzione, misurata 6-13 u/s) e i post-arco d'esito (`esito:*`: respinta, rete,
   tiro del compagno) muovono il pallone a passi: a tempo di scena reale le loro coppie da 2-2,4 u erano velocita' (17-21 u/s, lo
   stesso passo dell'arco del fotogramma prima), non salti. Un fotogramma in cui l'arco ha scritto insieme a un altro e' giudicato
   col passo dell'arco. */
/* [giro 825 PO-947] TETTO PER SCRITTORE, dove la misura lo regge (`CPM_TETTI825=1`, sei scene a tempo di scena vero: vincitore n 36
   max 14,6 u/s · esito:deflect n 7 max 10,6 · giro 711: vincitore 13-14). Tetto = max misurato × ~1,4 (campione piccolo → margine
   largo): vincitore 20, post-arco d'esito 15. Gli altri scrittori restano a 34 (inseguitore 34,0 e' il suo tetto vero; continuo 18,2
   n 53 e buildup-volo 33,3 n 19 non reggono un tetto piu' basso senza altre scene; testa/avvicinamento hanno voci isolate sopra 34
   che sono riposizionamenti, non moto). Rosso `CPM_NO_G825=1` = 34 per tutti, come prima. */
const NO_G825 = process.env.CPM_NO_G825 === '1';
const TETTO825 = v => NO_G825 ? VCONT691 : (v.src === 'vincitore' ? 20 : /^esito:/.test(v.src || '') ? 15 : VCONT691);
const continuo711 = v => CONTINUI691.has(v.src) || v.src === 'vincitore' || /^esito:/.test(v.src || '');
const classe = s => {
  const v = s.v;
  if (NO_G691) return 'vero-scoperto';
  if (!v) return 'non-giudicato';
  const arco = (v.ar || v.src === 'arco' || /(^|\+)arco(\+|$)/.test(v.tutti || '')) && v.al && v.ad;
  const passo = (arco ? v.al / v.ad : TETTO825(v)) * (v.dts || 0.05);
  s.passo = +passo.toFixed(2); s.vs = Math.round(s.d / (v.dts || 0.05));
  if (copertoDaStacco826(v, s.fb, NO_G826)) return 'vero-coperto';/* [giro 826 PO-1020] dentro il NERO VERO (opacita' >= 0,9 nel fotogramma), non nella maschera di parete: il giocatore non lo vede, qualunque sia la causa */
  if ((arco || continuo711(v)) && s.d <= 1.5 * passo + 0.5) return 'velocita';
  return 'vero-scoperto';
};
for (const s of salti) s.cl = classe(s);
const daProva = s => !!(s.v && (s.v.src === 'prova274' || /prova274/.test(s.v.tutti || '') || (s.v.prima && /prova274/.test(s.v.prima.s || ''))));
console.log(`\n=== ${salti.length} salti (>=6u in un fotogramma) su ${scene} scene ===`);
for (const s of salti.slice(0, 40)) console.log(`  ${String(s.d).padStart(5)}u · parete ${String(s.ta).padStart(7)}→${String(s.tb).padStart(7)} ms (${String(s.dt).padStart(3)}) · scena ${s.v ? (s.v.dts * 1000).toFixed(0).padStart(3) + ' ms' : '   ? '} · passo ${s.passo != null ? String(s.passo).padStart(5) : '    ?'}u · ${(s.v ? s.v.src : '(varco assente)').padEnd(14)} · ${s.cl.padEnd(13)} · x ${String(s.x).padStart(6)} z ${String(s.z).padStart(6)} · dopo: ${bit(s.fb)}`);
{ const per = {}; for (const s of salti) per[s.cl] = (per[s.cl] || 0) + 1;
  console.log(`\n=== separazione [giro 691]: ${['vero-coperto', 'vero-scoperto', 'velocita', 'non-giudicato'].map(k => `${k} ${per[k] || 0}`).join(' · ')} su ${salti.length} coppie${NO_G691 ? ' · BRACCIO ROSSO CPM_NO_G691 (lettura di prima)' : ''}${DT691 ? ' · provocato: tempo di scena reale' : ''}${SALTO691 ? ' · provocato: salto vero' : ''} ===`); }
if (salti.length) {
  const perX = {};
  for (const s of salti) { const k = Math.round(s.x); perX[k] = (perX[k] || 0) + 1; }
  const top = Object.entries(perX).sort((a, b2) => b2[1] - a[1]).slice(0, 6);
  console.log(`\ndove atterrano: ${top.map(([x, n]) => `x≈${x} (${n})`).join(' · ')}`);
  const dd = [...new Set(salti.map(s => s.d))];
  console.log(`dimensioni distinte del salto: ${dd.slice(0, 12).join(', ')}${dd.length > 12 ? '…' : ''}`);
  console.log(dd.length <= 3 ? '→ POCHE dimensioni distinte: e\' una transizione fissa, non rumore.' : '→ molte dimensioni distinte: guardare gli stati, non il numero.');
} else console.log('nessun salto osservato in questa passata.');
console.log(`\n=== ${fonti.length} salti ATTRIBUITI su ${visti} fotogrammi VISTI dal varco ===`);
if (!visti) console.log('  ⚠️  il varco non ha guardato nessun fotogramma: la misura non vale (strumenti spenti o codice non raggiunto).');
if (fonti.length) {
  const per = {};
  for (const f of fonti) { const k = f.src + (copertoDaStacco826(f, 0, NO_G826) ? ' [dentro lo stacco]' : ' [SCOPERTO]'); (per[k] = per[k] || []).push(f.d); }
  for (const [k, ds] of Object.entries(per).sort((a, b2) => b2[1].length - a[1].length))
    console.log(`  ${String(ds.length).padStart(3)}x ${k.padEnd(30)} · da ${Math.min(...ds).toFixed(1)} a ${Math.max(...ds).toFixed(1)} u`);
  const scoperti = fonti.filter(f => !copertoDaStacco826(f, 0, NO_G826));/* [giro 40 PO-261] nascosto = primo fotogramma dopo il campo 2D, il prima non era a schermo */
  console.log(`\n${scoperti.length}/${fonti.length} salti avvengono SENZA stacco nero vivo: sono quelli che il giocatore vede.`);
  { const conOp = fonti.filter(f => typeof f.op === 'number'), maschSenzaNero = fonti.filter(f => f.mask && !f.nascosto && typeof f.op === 'number' && f.op < 0.9);
    console.log(`[giro 826] nero vero misurato su ${conOp.length}/${fonti.length} salti · dentro la maschera di parete ma a nero < 0,9: ${maschSenzaNero.length}${NO_G826 ? ' · BRACCIO ROSSO CPM_NO_G826 (maschera di prima)' : ''}`); }
} else console.log('  nessun salto attribuito (varco vuoto: strumenti spenti o pallone continuo).');
for (const e of errs.slice(0, 3)) console.log('  ⚠ pageerror: ' + e);
if (TETTI825) {
  const per = {};
  for (const f of fonti) { if (!f.dt || f.dt <= 0) continue; const k = (f.ar || f.src === 'arco') ? 'arco' : f.src; (per[k] = per[k] || []).push(f.d / f.dt); }
  const q = (a, p) => a[Math.min(a.length - 1, Math.floor(p * a.length))];
  console.log(`\n=== [giro 825] velocita' del pallone PER SCRITTORE (u/s = spostamento / tempo di scena del fotogramma), ${fonti.length} voci del varco ===`);
  console.log('  scrittore'.padEnd(26) + '     n    p50    p95    max   tetto proposto (max×1,25)   oggi');
  for (const [k, v] of Object.entries(per).sort((x, y) => y[1].length - x[1].length)) {
    v.sort((x, y) => x - y);
    const mx = v[v.length - 1], cont = CONTINUI691.has(k) || k === 'vincitore' || /^esito:/.test(k);
    console.log(`  ${k.padEnd(24)} ${String(v.length).padStart(5)} ${q(v, 0.5).toFixed(1).padStart(6)} ${q(v, 0.95).toFixed(1).padStart(6)} ${mx.toFixed(1).padStart(6)}   ${String(Math.ceil(mx * 1.25)).padStart(6)}                  ${cont ? (k === 'arco' ? 'lung/durata' : '34') : '(non continuo)'}`);
  }
}

/* ⚠️ UNA PASSATA CHE NON HA MISURATO NON E' UNA PASSATA PULITA. Fino al 7.494 questo censimento usciva 0
   anche dichiarando nel testo che la misura non valeva: in CI si legge «passato», e nessuno va a
   guardare. Un varco vuoto e zero scene sono le due condizioni in cui il risultato non esiste. */
/* il pavimento non e' «una scena»: con una sola scena «zero salti» non significa nulla. Meta' del
   bersaglio, mai sotto tre, e' il minimo perche' la frase «nessun salto osservato» valga qualcosa. */
/* [giro 632] il pavimento e' il bersaglio intero (era la meta'): «tutte e 26 le scene», parole del PO */
const MIN_SCENE = Math.max(3, TARGET);
console.log(`\ncopertura: ${scene}/${TARGET} scene giocate su ${partite} partite · ${visti} fotogrammi visti dal varco · piazzati portati alla scelta col tasto 0: ${tasti} · attese di 30 s senza scena: ${attese} · velocita' ${SPEED}x · GLB ${GLB ? 'acceso' : 'SPENTO'} · ${Math.round((Date.now() - t0run) / 1000)} s su un tetto di ${Math.round(BUDGET_MS / 1000)} s${NO_G632 ? ' · BRACCIO ROSSO CPM_NO_G632 (tetto di prima)' : ''}${NO_G446 ? ' · BRACCIO ROSSO CPM_NO_G446 (attesa di prima)' : ''}`);
/* [giro 691] il giudizio della separazione. Senza provocazioni: nessun salto vero scoperto e nessuna coppia non giudicata.
   Con le provocazioni: ogni salto vero scoperto viene dalla prova; se e' stata chiesta, la prova c'e'; e il tempo di scena reale
   ha prodotto almeno una coppia di velocita' × intervallo (altrimenti la provocazione non ha provocato e il braccio non vale). */
{ const sc = salti.filter(s => s.cl === 'vero-scoperto'), ng = salti.filter(s => s.cl === 'non-giudicato');
  /* il giudizio resta alla soglia vera (6 u): sotto, a soglia abbassata, ci sono anche gli armi dell'arco (sorgente dell'arco a 2-3 u
     dal pallone, misurato), veri ma sotto la soglia del censimento — si stampano, non si giudicano */
  const estranei = sc.filter(s => s.d >= 6 && !(SALTO691 && daProva(s))), prove = sc.filter(s => SALTO691 && daProva(s)).length, vel = salti.filter(s => s.cl === 'velocita').length;
  const motivi = [];
  if (estranei.length) motivi.push(`${estranei.length} salti veri SCOPERTI (${estranei.slice(0, 4).map(s => `${s.d}u ${s.v ? s.v.src : '?'}`).join(', ')})`);
  if (ng.length) motivi.push(`${ng.length} coppie senza il varco del loro fotogramma (non giudicate)`);
  if (SALTO691 && !prove) motivi.push('salto provocato non visto');
  /* [giro 748 PO-898] anello e varco devono contare gli stessi salti: un orfano >=6 u (fuori dalle prove) e' un salto che la
     separazione non ha giudicato. */
  const orf = orfani748.filter(o => o.d >= 6 && !(SALTO691 && /prova274/.test(o.src || '')));
  console.log(`\n=== anello e varco [giro 748]: ${fonti.length} voci del varco · ${fonti.length - orfani748.length} prese da una coppia dell'anello · orfani ${orfani748.length} (>=6 u fuori dalle prove: ${orf.length}) · coppie lunghe tenute perche' il varco le copre ${salti.filter(x => x.oltre).length} · buchi senza varco ${buchi748.length} · scene sotto 8 campioni ${piccoli748.length}${NO_G748 ? ' · BRACCIO ROSSO CPM_NO_G748 (scarto di prima)' : ''} ===`);
  for (const o of orfani748.slice(0, 10)) console.log(`  orfano: partita ${o.partita} · scena ${o.sk} · ${o.d}u ${o.src} · ${o.ph} · t ${o.t} · ${o.piccola ? 'scena sotto 8 campioni' : 'nessuna coppia nella sua finestra'}${o.mask || o.nascosto ? ' · dentro lo stacco' : ' · SCOPERTO'}`);
  if (orf.length) motivi.push(`${orf.length} voci del varco senza coppia dell'anello (orfani, giro 748)`);
  /* guardiano `aperture-748`: il caso deve essersi presentato (almeno un primo fotogramma lungo coperto dal varco), o il verde non dice niente */
  if (process.env.CPM_G748 === '1' && !NO_G748 && !salti.some(x => x.oltre)) motivi.push('nessuna coppia lunga coperta dal varco: il caso del giro 748 non si e\' presentato (non giudicato)');
  if (DT691 && vel < 5) motivi.push('tempo di scena reale con meno di 5 coppie di velocita\' × intervallo (' + vel + '): la provocazione non ha provocato');
  if (motivi.length) { console.log(`\ncopertura: ${scene}/${TARGET} scene · ${visti} fotogrammi visti`); console.log(`❌ SEPARAZIONE [giro 691]: ${motivi.join(' · ')}${NO_G691 ? ' · BRACCIO ROSSO CPM_NO_G691' : ''}${NO_G748 ? ' · BRACCIO ROSSO CPM_NO_G748' : ''}`); process.exit(1); }
  console.log(`separazione [giro 691] ✅ salti veri scoperti fuori dalle prove: 0 · non giudicate: 0${SALTO691 ? ` · prove viste ${prove}` : ''}${DT691 ? ` · coppie di velocita' × intervallo ${vel}` : ''}`); }
if (!visti) { console.log('❌ CIECO: il varco non ha guardato nessun fotogramma — la misura non esiste, non e\' un «nessun salto»'); process.exit(2); }
if (scene < MIN_SCENE) { console.log(`❌ COPERTURA INSUFFICIENTE: ${scene} scene su un minimo di ${MIN_SCENE} — «nessun salto» su cosi' poco non e' un risultato`); process.exit(2); }
console.log('✅ misura valida');
