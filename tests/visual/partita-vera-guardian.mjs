/* [7.628.0 GUARDIANO] LA PARTITA VERA SI GIUDICA DA SOLA.
   Direttiva PO (27/08): «i test di qualita' vanno automatizzati altrimenti non arriviamo
   all'obiettivo». Questo e' il guardiano d'accettazione dello sprint: UN run ambientale seedato
   raccoglie in un colpo i testimoni gia' esistenti e ASSERISCE le bande. Se una release fa
   regredire il cuore della partita — cause del turno, catena degli schemi, fischi dell'arbitro,
   custodia del pallone — il rituale va ROSSO e non si spedisce.
   LEZIONE-MOTION applicata alle soglie: conteggi a soglia su pochi campioni sono flakiness — ogni
   banda ha margine largo sotto il misurato, e i conteggi piccoli (gol) asseriscono solo con
   campione minimo. Le bande si stringono a mano quando i numeri salgono, mai si allentano per
   far passare un rosso. */
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep } from './lib/harness.mjs';
const srv = await startServer(); const port = srv.address().port;
const b = await launchBrowser();
/* [7.684.0] DUE PARTITE, non una: vedi la nota sulla banda «catena-viva». Ognuna in un CONTESTO
   PULITO — riaprire la partita nella stessa pagina fa ritrovare al gioco la carriera salvata e la
   seconda gara non si apre piu' (misurato due volte: timeout su openMatch). */
const PARTITE_G = +(process.env.CPM_PARTITE_G || 2); const BLOCCHI_TETTO = +(process.env.CPM_PV_BLOCCHI || 30);
const all = []; const MENTE = []; const ROSA = []; const SCORE = []; const GOL785 = []; const FINITE = []; let page = null, ctx = null;
for (let g = 0; g < PARTITE_G; g++) {
  if (ctx) await ctx.close();
  ctx = await b.newContext({ viewport: { width: 412, height: 915 } });
  page = await ctx.newPage();
  await installCdnRoutes(page);
  /* [7.684.0] PROVA DEL ROSSO PARAMETRICA, come in fondate-558: `CPM_ROSSO=__CPM_NO683` rigioca le
     stesse partite col rimedio spento. ⚠️ Senza questo il guardiano IGNORAVA la variabile d'ambiente,
     e due mie misure «a libreria spenta» erano in realta' a libreria accesa: ho creduto di aver
     scagionato un imputato che non era nemmeno stato interrogato. */
  await page.addInitScript((rosso) => { window.__CPM_GLB = false; window.__CPM_TURN616 = {}; window.__CPM_NPD = []; window.__CPM_REC = true; window.__CPM_CARRIER641 = []; if (rosso) String(rosso).split(',').forEach(r => { window[r.trim()] = 1; }); }, process.env.CPM_ROSSO || null);/* [7.684.0] accetta piu' rossi separati da virgola: la banda «manovra-viva» copre due sistemi e per farla fallire vanno spenti entrambi *//* [7.643] +REC e +CARRIER641 */
  await openMatch(page, port, { skipLoadAll: true, name: process.env.CPM_PV_SEED0 ? ('Pv' + (7300 + g * 911 + (+process.env.CPM_PV_SEED0))) : 'Pv' });/* [giro 844 PO-644] il seme della partita nasce da avversario+stagione+settimana+NOME: col nome fisso «Pv» le 40 partite del giro 839 erano la STESSA partita con scelte diverse dell'autopilota (due pezzi identici). Con CPM_PV_SEED0 il nome porta il seme; senza, il guardiano resta com'era */
  await page.evaluate((s2) => window.__CPM_AUTOPLAY(true, { seed: s2, policy: 'seeded', tickMs: 300 }), 7300 + g * 911 + (+(process.env.CPM_PV_SEED0 || 0)));
  /* [giro 145 PO-344] SI ATTENDE LA FINE DELLA PARTITA, non 240 s fissi. Misurato (giro 145): con l'autoplay a 300 ms la partita
     arriva a `ended` in ~170-180 s; il libro mastro si svuota a blocchi (al piu' 20 s l'uno, come prima, per non far traboccare
     l'anello) finche' __CPM_PHASE dice `ended`, con un tetto di 30 blocchi. Una partita che non finisce entro il tetto non entra nel
     tabellone e lo rende non giudicabile (= rosso). CPM_PV_BLOCCHI=n abbassa il tetto: prova del rosso «non giudicato». */
  let finita = false; const BLOCCHI = +(process.env.CPM_PV_BLOCCHI || 30);
  for (let k = 0; k < BLOCCHI && !finita; k++) {
    finita = await page.waitForFunction(() => window.__CPM_PHASE && window.__CPM_PHASE() === 'ended', null, { timeout: 20000, polling: 500 }).then(() => true).catch(() => false);
    const chunk = await page.evaluate(() => { const e = (window.__CPM_EV && window.__CPM_EV()) || []; if (window.__CPM_EV_RESET) window.__CPM_EV_RESET(); return e; });
    all.push(...chunk); }
  FINITE.push(finita);
  /* [7.747.0] I TESTIMONI DELLA MENTE, per partita: la mente esegue (7.738), la riga descrive (7.739), il raccoglitore va sul pallone (7.743). */
  try { const w = await page.evaluate(() => ({ p: window.__CPM_PASSA738 || null, f: window.__CPM_FATTO739 || null, r: window.__CPM_RACC743 || null })); MENTE.push(w); } catch (_e) { MENTE.push({ p: null, f: null, r: null }); }
  /* [7.755.0] LA ROSA VERA: i cognomi dei 22 (e dell'eroe) di questa partita, per giudicare che ogni riga-fatto nomini uomini che esistono. */
  /* [7.756.0] IL TABELLONE: il punteggio finale del Match State di questa partita, per giudicare che i gol RACCONTATI siano esattamente quelli SEGNATI (§20: mai un gol inventato, mai un gol taciuto). */
  /* [giro 145 PO-344] IL PUNTEGGIO FINALE SI LEGGE DA __CPM_SCORE, e solo a partita finita. Misurato: __CPM_MS() vale null in tutti i
     16 campioni di una partita intera (il Match State unico non viene scritto in questo flusso), quindi il tabellone era «0 partite»
     a ogni corsa e la banda non e' mai stata giudicata. __CPM_SCORE legge lo stesso scoreRef (home/away) da cui il Match State
     prendeva score.h/score.a. */
  try { const sc = finita ? await page.evaluate(() => { const s = window.__CPM_SCORE && window.__CPM_SCORE(); return s ? { h: s.home | 0, a: s.away | 0 } : null; }) : null; if (sc) SCORE.push(sc); } catch (_e) {}
  /* [7.785.0] IL GOL DEL SIMULATORE ARRIVA A TABELLONE. Il registro dei punti di uscita conta i gol del
     micro-simulatore NATI e quelli MANGIATI prima dell'accredito. Per sei release ne spariva il 90% dentro
     la sequenza di libreria e nessuna banda se ne accorgeva, perche' tutte guardavano cio' che si vedeva e
     nessuna cio' che non arrivava. Ora se un gol viene mangiato il rituale va rosso. */
  try { const gl = await page.evaluate(() => window.__CPM_GOL785 || null); if (gl) GOL785.push(gl); } catch (_e) {}
  try { const mo = await page.evaluate(() => { const m = window.__CPM_MOTORE && window.__CPM_MOTORE(); return m ? { tick: m.tick, conta: m.conta, quota: m.quota } : null; }); console.log('  · [diag] motore partita ' + g + ': ' + JSON.stringify(mo)); } catch (_e) {}
  try { const ros = await page.evaluate(() => { const mp = (window.__CPM_MP && window.__CPM_MP()) || []; const n = mp.filter(Boolean).map(q => String(q.n || '').trim()).filter(Boolean); const h = (window.__CPM_HERO_NAME && window.__CPM_HERO_NAME()) || null; return h ? n.concat([String(h)]) : n; });/* [7.870] l'eroe fa parte della rosa: prima `h` si calcolava e non si restituiva */ ROSA.push(...ros); } catch (_e) {}
}
const T = await page.evaluate(() => window.__CPM_TURN616 || {});
const NPD = await page.evaluate(() => window.__CPM_NPD || []);
const CAR = await page.evaluate(() => window.__CPM_CARRIER641 || []);
const CODA = await page.evaluate(() => window.__CPM_CODA643 || null);
await b.close(); srv.close();

const rows = all.filter(e => e.ev === 'chronicle');
const goals = all.filter(e => e.ev === 'goal');
const turni = all.filter(e => e.ev === 'turn');
const catRows = rows.filter(r => r.rk === 'catena');
/* [7.684.0] LE RIGHE CHE RACCONTANO UNA MANOVRA, da qualunque sistema vengano. */
const libRows = rows.filter(r => r.lib === 1);
const occRows = rows.filter(r => r.rk === 'manovra-gol');/* [7.841 strumento] le battute del piano (occasione a cinque battute 7.829 / costruzione del gol 7.649): sono manovra raccontata da una macchina, come la catena e la libreria */
const motRows = rows.filter(r => r.rk === 'motore' && /^(passaggio|cross|conduzione|tiro)$/.test(String(r.mk || '')));/* [7.870] le righe del narratore sui FATTI del motore del possesso: passaggi, cross, conduzioni e tiri sono manovra per costruzione */
const manovraRows = rows.filter(r => r.rk === 'catena' || r.lib === 1 || r.rk === 'manovra-gol' || (r.rk === 'motore' && /^(passaggio|cross|conduzione|tiro)$/.test(String(r.mk || ''))));/* [7.841 strumento — LA BANDA CONTA TUTTE LE MACCHINE CHE RACCONTANO UNA MANOVRA] Misurato il 09/09 nello stesso mondo: 0c956f9 → catena 1 + libreria 16; 69640c1 (7.836 v2) → catena 2 + libreria 4; build 7.840 con __CPM_NO836 → libreria 10. La 7.836 v2 (il turno segue il possesso) da' piu' finestre alle OCCASIONI (7.695/7.829) e la libreria perde i suoi slot: e' una sostituzione, come quella del 7.683 letta nel 7.684 — non una perdita. Le battute del piano contano qui; la banda (5 a partita) NON cambia. Prova del rosso: CPM_ROSSO=__CPM_NO836 riporta la libreria su. */
const motoreOn = rows.some(r => r.rk === 'motore');
if (motoreOn) { try { const _h = {}; for (const r of rows) if (r.rk === 'motore') _h[r.mk || '-'] = (_h[r.mk || '-'] | 0) + 1; console.log('  · righe del motore per fatto: ' + JSON.stringify(_h)); } catch (_e) {} }/* [7.870] il censimento dei fatti raccontati: un rosso su una banda si legge da qui *//* [7.870] col motore del possesso acceso le quattro bande della Fase 3 (mente/riga-fatto/raccoglitore/interruzioni da riga) si giudicano sui FATTI EQUIVALENTI del motore: le vecchie macchine sono spente per costruzione, la soglia non cambia */
const fischi = motoreOn ? Math.max(rows.filter(r => r.rk === 'motore' && /^(fallo|rigore|rimessa|corner|rinvio|fuori)$/.test(String(r.mk || ''))).length, rows.filter(r => r.rk === 'motore' && r.mk === 'battuta').length) : turni.filter(t => /^interruzione-/.test(t.causa || '')).length;/* ogni battuta e' la ripresa dopo un'interruzione: si conta il massimo fra fischi raccontati e battute raccontate, mai la somma *//* [7.870] col motore le interruzioni sono fatti raccontati (fallo/rigore/rimessa/corner/rinvio), non cause di turno: una punizione non cambia il possesso */
const orologio = (T.per && T.per['orologio']) | 0; const totT = T.n | 0;
const causali = totT ? Math.round((totT - orologio) / totT * 100) : null;
const npds = NPD.slice().sort((a, c) => a - c);
const npdMed = npds.length ? npds[Math.floor(npds.length / 2)] : null;
let golCoperti = 0;
for (const g of goals) { const lato = g.side === 'home' ? 1 : -1;
  if (rows.some(r => r.rk && r.min != null && r.min >= g.min - 4 && r.min <= g.min && (r.tn | 0) === lato)) golCoperti++; }

const mEseg = motoreOn ? rows.filter(r => r.rk === 'motore' && /^(passaggio|ricezione|cross)$/.test(String(r.mk || ''))).length : MENTE.reduce((a, w) => a + ((w.p && w.p.eseguiti) | 0), 0);
const mRacc = motoreOn ? rows.filter(r => r.rk === 'motore' && /^(recupero|contrasto|intercetto|spazzata|presa)$/.test(String(r.mk || ''))).length : MENTE.reduce((a, w) => a + ((w.r && w.r.eletti) | 0), 0);
const fattoRows = motoreOn ? rows.filter(r => r.rk === 'motore' && /^(ricezione|controllo|contrasto|intercetto|recupero|parata|murato|palo|fuori|spazzata|presa|conduzione)$/.test(String(r.mk || ''))) : rows.filter(r => r.rk === 'fatto739');
/* [7.755.0] OGNI RIGA-FATTO NOMINA UOMINI VERI (§12: la telecronaca non inventa il calcio). Si estraggono le parole con
   l'iniziale maiuscola dal testo e si chiede che almeno due appartengano alla rosa (passatore e ricevente); l'eroe non
   sta in __CPM_MP ma il suo cognome si accetta se compare in una riga-fatto di un passaggio verso di lui — per non
   bocciare l'eroe, la banda chiede che TUTTE le righe-fatto abbiano ALMENO UN cognome della rosa, e che nessuna
   riga-fatto sia vuota. Prova del rosso: CPM_ROSSO=__CPM_NO739 azzera le righe-fatto e la banda diventa non giudicabile. */
const _cog = (t) => String(t || '').replace(/[^A-Za-zÀ-ÿ' ]/g, ' ').split(/\s+/).filter(w => /^[A-ZÀ-Ý][a-zà-ÿ']{2,}$/.test(w));
const _rosaSet = new Set(ROSA.map(n => n.charAt(0).toUpperCase() + n.slice(1).toLowerCase()));
const _haNome = (t) => _cog(t).some(w => _rosaSet.has(w)) || ROSA.some(n => n && n.length >= 2 && new RegExp('(^|[^A-Za-z])' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^A-Za-z]|$)', 'i').test(String(t || '')));/* [7.870] l'eroe si chiama come lo chiama il mondo del guardiano (anche due lettere): e' un cognome della rosa */
const nomiOk = fattoRows.filter(r => _haNome(r.txt)).length;
try { for (const r of fattoRows.filter(r => !_haNome(r.txt)).slice(0, 5)) console.log(`  · riga-fatto senza cognome della rosa: ${r.min}' [${r.mk || r.rk}] «${String(r.txt || '').slice(0, 100)}»`); } catch (_e) {}/* [7.870] la riga colpevole si stampa: un rosso senza il testo non si ripara */
/* [7.756.0] TABELLONE COERENTE: i gol del libro mastro (ev 'goal', per lato) devono essere esattamente i gol del punteggio finale. */
const esiti = all.filter(e => e.ev === 'esito');/* [7.762.0] ogni azione risolta dell'eroe lascia un evento «esito» (7.761): senza, i guardiani della storia sono ciechi sulle scene */
/* [giro 145] CPM_PV_ROSSO_TAB=1 = prova del rosso dello strumento: si tace UN gol del libro mastro, il tabellone deve andare ❌ */
if (process.env.CPM_PV_ROSSO_TAB === '1') { const i = all.findIndex(e => e.ev === 'goal'); if (i >= 0) all.splice(i, 1); }
const goalsT = all.filter(e => e.ev === 'goal');
const _golH = goalsT.filter(g => g.side === 'home').length, _golA = goalsT.filter(g => g.side !== 'home').length;
const _scH = SCORE.reduce((a, s) => a + s.h, 0), _scA = SCORE.reduce((a, s) => a + s.a, 0);
/* [giro 839 PO-644] riga di misura per il workflow misura-gol-839: gol per partita finita, nessun giudizio */
console.log(`G839 partite=${SCORE.length} gol=${_scH + _scA} casa=${_scH} ospite=${_scA} punteggi=${SCORE.map(x => x.h + '-' + x.a).join(',')}`);
const checks = [
  ['turno-causale', `scritture causali ${causali}% (orologio ${orologio}/${totT})`, totT >= 8 ? causali >= 85 : null],
  /* ⚠️ [7.684.0 — QUESTA BANDA AVEVA CONSUMATO TUTTO IL SUO MARGINE, e me ne sono accorto solo quando
     ha bocciato una release che non c'entrava. Misurato per esclusione, sullo STESSO strumento e sullo
     STESSO seme: 7.682 -> 10 righe · 7.683 alla spedizione -> 8 · 7.683, codice identico, rimisurato
     un'ora dopo -> 5 · con le punizioni del 7.684 -> 4, tre passate su tre. Lo stesso build che da' 8 e
     poi 5 dice che il conteggio oscilla di TRE righe, e la soglia stava a 5: dentro il rumore. Le
     punizioni spostavano UNA riga e si sono prese la colpa di un metro fragile.
     La regola scritta in testa a questo file e' «ogni banda ha margine largo sotto il misurato, e le
     bande si stringono a mano quando i numeri salgono, mai si allentano per far passare un rosso».
     Qui NON si allenta: la severita' per-partita resta identica (cinque righe di catena per partita) e
     si RADDOPPIA IL CAMPIONE — due partite, banda dieci. Un campione piu' grande riduce i falsi rossi
     E i falsi verdi: e' l'unico modo onesto di rendere stabile un conteggio a soglia.
     La prova che questo metro vede ancora un difetto vero e' piu' sotto (`__CPM_NO528`). */
  /* ⚠️ [7.684.0 — QUESTA BANDA MISURAVA UN MECCANISMO, NON UNA QUALITA', e per questo ha bocciato un
     miglioramento. Misurato, stesso guardiano a due partite: 7.682 -> 18 righe di catena; oggi -> 9;
     e con la libreria DAVVERO spenta (`CPM_ROSSO=__CPM_NO683`) -> 18 di nuovo. La causa e' la libreria
     delle azioni salienti (7.683): si prende gli slot che prima erano della catena. Non e' una perdita,
     e' una SOSTITUZIONE — e verso l'alto: le righe della libreria sono fondate all'89,7% contro il
     64,3% della cronaca senza. Chiamare «regressione» il rimpiazzo di righe meno vere con righe piu'
     vere sarebbe difendere il meccanismo invece della qualita'.
     Percio' la banda conta ora le righe che RACCONTANO UNA MANOVRA, da qualunque sistema vengano —
     catena o libreria — con la stessa severita' di prima (cinque a partita). Il conteggio della sola
     catena resta stampato: se un giorno la libreria si spegne senza che nessuno se ne accorga, quel
     numero lo dice. Il campione resta raddoppiato per il motivo dell'altra nota: su una partita sola
     questo conteggio oscillava di tre righe con la soglia a cinque. */
  ['manovra-viva', `${manovraRows.length} righe di manovra su ${PARTITE_G} partite (motore ${motRows.length} + catena ${catRows.length} + libreria ${libRows.length} + battute di piano ${occRows.length}) · banda ${5 * PARTITE_G}`, manovraRows.length >= 5 * PARTITE_G],
  ['arbitro-esiste', `${fischi} interruzioni ambientali`, fischi >= 6],
  ['custodia', `mediana ${npdMed}u su ${npds.length} campioni (ogni tick vivo)`, npds.length >= 6 ? npdMed <= 12 : null],
  ['gol-con-manovra', `${golCoperti}/${goals.length} gol con riga di macchina nei 4' prima`, goals.length >= 3 ? golCoperti >= 1 : null],
  /* [7.747.0 — LA MENTE MUOVE IL PALLONE, E LA CRONACA LO DICE. Tre bande sulla Fase 3 spedita (7.738/7.739/7.743), con
     margine largo sotto il misurato: eseguiti 4-8 a partita (banda: >=1 per partita sul totale), righe-fatto 4-8 (>=1 per
     partita), raccoglitori eletti 8-16 (>=2 per partita). Prova del rosso: CPM_ROSSO=__CPM_NO738 spegne la mente e la banda
     «mente-esegue» va rossa (e con lei «riga-descrive», che vive del fatto). */
  ['mente-esegue', `${mEseg} passaggi eseguiti ${motoreOn ? 'dal motore (righe passaggio/ricezione/cross)' : 'dalla mente'} su ${PARTITE_G} partite · banda ${PARTITE_G}`, mEseg >= PARTITE_G],
  ['riga-descrive', `${fattoRows.length} righe-fatto (${motoreOn ? 'fatti del motore gia\' avvenuti' : 'rk fatto739'}) su ${PARTITE_G} partite · banda ${PARTITE_G}`, fattoRows.length >= PARTITE_G],
  ['raccoglitore', `${mRacc} ${motoreOn ? 'recuperi/contrasti/intercetti del motore' : 'raccoglitori eletti'} su ${PARTITE_G} partite · banda ${2 * PARTITE_G}`, mRacc >= 2 * PARTITE_G],
  ['esiti-registrati', `${esiti.length} esiti di scena nel libro mastro su ${PARTITE_G} partite · banda ${2 * PARTITE_G}`, esiti.length >= 2 * PARTITE_G],
  ['tabellone', `gol raccontati ${_golH}-${_golA} · punteggio finale ${_scH}-${_scA} su ${SCORE.length} partite (finite ${FINITE.filter(Boolean).length}/${PARTITE_G})`, SCORE.length === PARTITE_G ? (_golH === _scH && _golA === _scA) : null],
  ['gol-del-simulatore', (() => { const n = GOL785.reduce((x, g) => x + ((g.nato | 0)), 0), m = GOL785.reduce((x, g) => x + ((g.mangiato | 0)), 0), a = GOL785.reduce((x, g) => x + ((g.accreditato_casa | 0) + (g.accreditato_ospite | 0)), 0); return `${n} gol del microsim nati · ${a} accreditati · ${m} mangiati prima del tabellone`; })(), GOL785.length === PARTITE_G ? GOL785.reduce((x, g) => x + ((g.mangiato | 0)), 0) === 0 : null],
  ['nomi-veri', `${nomiOk}/${fattoRows.length} righe-fatto con un cognome della rosa (rosa ${_rosaSet.size} nomi)`, fattoRows.length >= 2 ? nomiOk === fattoRows.length : null],
];
console.log('\n=== GUARDIANO PARTITA-VERA ===\n');
{ /* [7.643] misura informativa del portatore-stato (F1b): diventa banda quando 2-3 run confermano la stabilita' */
  const _con = CAR.filter(q => q.c).length;
  const _dd = CAR.filter(q => q.d != null).map(q => q.d).sort((a, c) => a - c);
  console.log(`  [info] portatore-stato: campioni ${CAR.length} · copertura ${CAR.length ? Math.round(_con / CAR.length * 100) : 0}% · dist mediana ${_dd.length ? _dd[_dd.length >> 1] : '?'}u · coda consegne ${JSON.stringify(CODA)}`);
}
let fail = 0; const violate = [], nonGiud = [];
for (const [nome, det, ok] of checks) {
  /* [giro 145] regola PROCESSO.md «non giudicato = rosso»: una banda con campione sotto minimo non passa piu' in silenzio */
  /* ambito del giro 145: la regola vale per il tabellone (l'unica banda misurata non giudicabile); le altre bande col campione sotto
     minimo restano informative come prima, e lo si dichiara nella riga */
  const rossoSeNull = nome === 'tabellone';
  const tag = ok === null ? (rossoSeNull ? '❌ non giudicabile (campione sotto minimo = rosso)' : '· non giudicabile (campione sotto minimo, informativa)') : ok ? '✅' : '❌';
  if (ok === false) violate.push(nome); else if (ok === null && rossoSeNull) nonGiud.push(nome);
  console.log(`  ${tag} ${nome} — ${det}`);
}
fail = violate.length + nonGiud.length;
const braccio = [process.env.CPM_ROSSO ? 'rosso ' + process.env.CPM_ROSSO : 'verde', process.env.CPM_PV_ROSSO_TAB === '1' ? 'rosso-strumento tabellone' : '', process.env.CPM_PV_BLOCCHI ? 'tetto ' + BLOCCHI_TETTO + ' blocchi' : ''].filter(Boolean).join(' + ');
if (fail) { console.log(`\n❌ PARTITA-VERA: ${violate.length} banda/e violate, ${nonGiud.length} non giudicate — la release non parte.\n`);
  console.log(`ESITO partita-vera: uscita 1 · BRACCIO ${braccio} · MOTIVO ${[violate.length ? 'violate: ' + violate.join(', ') : '', nonGiud.length ? 'non giudicate (= rosso): ' + nonGiud.join(', ') : ''].filter(Boolean).join(' · ')}`); process.exit(1); }
console.log('\n✅ PARTITA-VERA OK — le bande d\'accettazione tengono.\n');
console.log(`ESITO partita-vera: uscita 0 · BRACCIO ${braccio} · MOTIVO tutte le ${checks.length} bande giudicate e tenute (partite finite ${FINITE.filter(Boolean).length}/${PARTITE_G})`);
