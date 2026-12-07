#!/usr/bin/env node
/* [7.432.0] GUARDIANO — L'ANNUNCIO DEL RITIRO A INIZIO STAGIONE
   (evolutiva PO «la funzionalita' annuncio del ritiro ad inizio stagione sei riuscito a farla?»)

   COSA MISURA, sul flusso VERO (wizard d'apertura + fine stagione con gli handler reali):
   (A) a 34+ anni il wizard d'apertura propone la card «l'ultima stagione?»; annunciando, il flag
       `retireAnnounced` viene PERSISTITO nel save (e' il segnale che tutta la stagione d'addio legge);
   (B) a 28 anni la card NON esiste (niente ritiro proposto a un ragazzo);
   (C) con l'annuncio fatto, la fine stagione NON offre «Nuova stagione»: il bottone primario e'
       «Il giorno dell'addio» e porta alla pagina celebrativa (retired persistito — lezione 7.258).
   (D) [7.433.0] la stagione annunciata e' INDIMENTICABILE: gli impulsi dell'addio sono eleggibili
       (probe addioPool ≥5) e per un non-annunciato sono ZERO; (E) le voci del mondo dedicate
       (attestato del rivale, premio alla carriera, tour) esistono nel pool dell'annunciato.
   (F) [7.435.0] anche le PRIME stagioni sono memorabili: a S.1 il pool delle pietre miliari
       (probe milePool) ha ≥5 impulsi; nel PRIMO anno da pro (proSeason===season) idem; in una
       stagione qualunque di meta' carriera e' ZERO.
   PROVA DEL ROSSO: eseguito sul build pre-cablaggio, (A) non trova la card e (C) trova ancora
   «Nuova stagione»; (D) provata rossa pre-7.433 (pool addio = 0 anche da annunciato); (F) rossa
   strutturale pre-7.435 (milePool inesistente).

     CPM_CHROME=… PLAYWRIGHT_BROWSERS_PATH=… node retire-announce-test.mjs                        */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
import { contaSalvataggi543, attendiSalvataggio543 } from './lib/attese-543.mjs';/* [giro 689 PO-749] si aspetta il salvataggio, mai un tempo fisso */

const srv = await startServer(); const port = srv.address().port;
const b = await launchBrowser();
const mkSave = (age, extra) => ({ phase: 'career', player: {
  name: 'Probe Addio', nation: 'Italia', avatarId: 1, proStatus: 'pro', season: 5, week: 1, age, ovr: 86,
  campDone: true, presidentModalSeason: 5, jerseyNumSeason: 5, drawSeen: 5, mercatoSeen: 5, presentSeason: 5, tutorialDone: true,
  seasonPledge: { season: 5, tone: 'equilibrato' },
  club: { id: 'sal', n: 'FC Salernum', a: 'SAL', p: 60, c: '#6c1f2e', c2: '#f5f5f4', nat: '🇮🇹', lg: 'Lega A' },
  stats: { 'velocità': 84, tecnica: 85, fisico: 82, 'mentalità': 85, tiro: 86, passaggio: 85, dribbling: 84, posizionamento: 85 },
  form: 78, morale: 80, fatigue: 10, popularity: 70, value: 30, bankBalance: 90000, goals: 12, assists: 6, matches: 20,
  history: [{ season: 4, club: 'FC Salernum', clubId: 'sal', goals: 18, assists: 7, matches: 34, ovr: 85, league: 'Lega A' }],
  contract: { duration: 2, wage: 30000, expiresAtSeason: 7 },
  ...extra } });

async function apri(save, opts = {}) {
  const page = await b.newPage({ viewport: { width: 412, height: 915 } });
  await installCdnRoutes(page);
  await page.addInitScript(cfg => { window.__CPM_GLB = false; if (cfg.no445) window.__CPM_NO445 = 1; localStorage.setItem('cpm-v3', JSON.stringify(cfg.sv)); }, { sv: save, no445: !!opts.no445 });
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 40000 });
  await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, { timeout: 40000 });
  await sleep(1600);
  try { await page.getByText('CONTINUA', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
  await sleep(1200);
  return page;
}
const guasti = [];
/* [giro 693 PO-895] a settimana 1 il tasto che apre il wizard si chiama «🏁 Avvia Stagione» (7.999.232, testo
   `startSeason` in src/17), non piu' «Vivi la Settimana»; e il gala si salta con «Salta il galà» (giro 551).
   La sonda cercava i testi vecchi: niente wizard in (A), niente fine stagione in (C)/(H) — rosso dello
   strumento, non del gioco. Accetta entrambi i nomi e DICHIARA quale ha premuto (cieca = guasto). */
/* ROSSO DELLO STRUMENTO: CPM_NO_G693=1 rimette i tre testi vecchi (solo «Vivi la Settimana», «Salta il gala»
   senza accento, nessun passo «Vai al bilancio») e la sonda deve tornare rossa su (A) (C) (H) come su main. */
const NO693 = process.env.CPM_NO_G693 === '1';
const RE_AVVIA = NO693 ? 'Vivi la Settimana' : 'Avvia Stagione|Vivi la Settimana';
const RE_GALA = NO693 ? /Salta il gala/i : /Salta il gal[aà]/i;
const RE_AVANTI = NO693 ? /Continua alla Fine Stagione|Riepilogo/i : /Continua alla Fine Stagione|Riepilogo|Vai al bilancio della stagione|Prossimo premio|Gli altri premi/i;
if (NO693) console.log('braccio ROSSO (CPM_NO_G693=1): testi vecchi della sonda');
async function avvia(page) {
  const lab = await page.evaluate((re) => {
    /* in ordine di preferenza: il tasto «Simula» porta il sottotitolo «prima vivi la settimana» */
    const bs = Array.from(document.querySelectorAll('button'));
    let b2 = null;
    for (const r of re.split('|')) { b2 = bs.find(x => new RegExp('^\\W*' + r, 'i').test((x.textContent || '').trim())); if (b2) break; }
    if (b2) { b2.click(); return (b2.textContent || '').trim().slice(0, 20); } return null;
  }, RE_AVVIA);
  if (!lab) guasti.push('apertura: nessun tasto «Avvia Stagione»/«Vivi la Settimana» — sonda cieca');
  return lab;
}

/* (A) 35 anni → card «ultima stagione» nel wizard; annuncio → flag persistito */
{
  const page = await apri(mkSave(35));
  await avvia(page);
  await sleep(1600);
  /* attraversa le card del wizard che la migrazione del save sintetico puo' riarmare */
  for (let i = 0; i < 8; i++) {
    const here = await page.evaluate(() => /ultima stagione|ultima danza/i.test(document.body.innerText || ''));
    if (here) break;
    const hit = await page.evaluate(() => {
      const bs = Array.from(document.querySelectorAll('button'));
      const b2 = bs.find(x => /^Tieni #/i.test((x.textContent || '').trim())) || bs.find(x => /Basso profilo|Vai allo stadio|Ho capito|Avanti/i.test(x.textContent || ''));
      if (b2) { b2.click(); return true; } return false;
    });
    if (!hit) break;
    await sleep(1400);
  }
  const card = await page.evaluate(() => /ultima stagione|ultima danza/i.test(document.body.innerText || ''));
  if (!card) guasti.push('(A) a 35 anni il wizard non propone la card del ritiro');
  else {
    const nA = await contaSalvataggi543(page);
    const hit = await page.evaluate(() => {
      const b2 = Array.from(document.querySelectorAll('button')).find(x => /Annuncio|annuncio il ritiro/i.test(x.textContent || ''));
      if (b2) { b2.click(); return true; } return false;
    });
    if (hit) await attendiSalvataggio543(page, { dopo: nA, motivo: '(A) annuncio del ritiro' });/* [giro 689] era sleep(1500) */
    const flag = await page.evaluate(() => { try { const sv = JSON.parse(localStorage.getItem('cpm-v3') || '{}'); return sv.player && sv.player.retireAnnounced; } catch (e) { return null; } });
    if (!hit) guasti.push('(A) bottone dell\'annuncio non trovato');
    else if (flag !== 5) guasti.push(`(A) l'annuncio non persiste il flag (retireAnnounced=${flag})`);
    console.log(`(A) card presente · annuncio cliccato ${hit} · flag persistito ${flag}`);
  }
  await page.close();
}
/* (B) 28 anni → nessuna card ritiro */
{
  const page = await apri(mkSave(28));
  await avvia(page);
  await sleep(1600);
  const card = await page.evaluate(() => /ultima stagione\?|ultima danza/i.test(document.body.innerText || ''));
  if (card) guasti.push('(B) a 28 anni viene proposto il ritiro');
  console.log(`(B) a 28 anni card ritiro assente: ${!card}`);
  await page.close();
}
/* (C) annunciato + W.38 → fine stagione senza «Nuova stagione», bottone d'addio → pagina celebrativa */
{
  const save = mkSave(35, { week: 38, weekLived: true, retireAnnounced: 5, retireAskedSeason: 5,
    standings: Array.from({ length: 18 }, (_, i) => ({ id: i === 0 ? 'sal' : 'c' + i, n: i === 0 ? 'FC Salernum' : 'Club ' + i, pts: 40 - i, played: 34, gf: 40, ga: 30, w: 12, d: 4, l: 10 })), calendar: [] });
  const page = await apri(save);
  await page.waitForFunction(() => !!window.__CPM_CAREER, { timeout: 20000 });
  for (let i = 0; i < 5; i++) {
    const r = await page.evaluate(() => { const C = window.__CPM_CAREER; const res = C.step(); C.dismiss(); return res; });
    if (r === 'seasonEnd') break;
    await sleep(500);
  }
  await sleep(2500);
  /* attraversa gala/premi fino alla schermata di Fine Stagione */
  for (let i = 0; i < 6; i++) {
    const done = await page.evaluate(() => Array.from(document.querySelectorAll('button')).some(x => /giorno dell'addio|Inizia Stagione/i.test(x.textContent || '')));
    if (done) break;
    const hit = await page.evaluate(([g, a]) => {
      const bs = Array.from(document.querySelectorAll('button'));
      const b2 = bs.find(x => new RegExp(g, 'i').test(x.textContent || '')) || bs.find(x => new RegExp(a, 'i').test(x.textContent || '')) || bs.find(x => /^Continua/.test((x.textContent || '').trim()));
      if (b2) { b2.click(); return (b2.textContent || '').trim().slice(0, 24); } return null;
    }, [RE_GALA.source, RE_AVANTI.source]);
    if (!hit) break;
    await sleep(2200);
  }
  const st = await page.evaluate(() => ({
    fine: /Fine Stagione|Riepilogo/i.test(document.body.innerText || ''),
    nuova: Array.from(document.querySelectorAll('button')).some(x => /Inizia Stagione/i.test(x.textContent || '')),
    addio: Array.from(document.querySelectorAll('button')).some(x => /giorno dell'addio/i.test(x.textContent || '')),
  }));
  console.log(`(C) fine-stagione ${st.fine} · «Inizia Stagione» presente ${st.nuova} · «giorno dell'addio» presente ${st.addio}`);
  if (!st.addio) console.log('(C) bottoni:', await page.evaluate(() => Array.from(document.querySelectorAll('button')).map(x => (x.textContent || '').trim().slice(0, 26)).filter(Boolean).slice(0, 14).join(' | ')));
  if (!st.fine) guasti.push('(C) la sonda non ha raggiunto la fine stagione: cieca');
  else {
    if (st.nuova) guasti.push('(C) con l\'annuncio fatto il gioco offre ancora «Inizia Stagione»');
    if (!st.addio) guasti.push('(C) manca il bottone «Il giorno dell\'addio»');
    else {
      const nC = await contaSalvataggi543(page);
      const hitC = await page.evaluate(() => { const b2 = Array.from(document.querySelectorAll('button')).find(x => /giorno dell'addio/i.test(x.textContent || '')); if (b2) { b2.click(); return true; } return false; });
      if (hitC) await attendiSalvataggio543(page, { dopo: nC, motivo: '(C) giorno dell\'addio' });/* [giro 689] era sleep(2500) */
      const fine = await page.evaluate(() => { try { const sv = JSON.parse(localStorage.getItem('cpm-v3') || '{}'); return !!(sv.player && sv.player.retired); } catch (e) { return false; } });
      if (!fine) guasti.push('(C) il giorno dell\'addio non porta al ritiro persistito');
      console.log(`(C) ritiro persistito dopo l'addio: ${fine}`);
    }
  }
  await page.close();
}
/* (D) annunciato → impulsi dell'addio eleggibili; non annunciato → zero */
{
  const page = await apri(mkSave(35, { week: 6, retireAnnounced: 5, retireAskedSeason: 5 }));
  await page.waitForFunction(() => !!(window.__CPM_CAREER && window.__CPM_CAREER.addioPool), { timeout: 20000 });
  const nA = await page.evaluate(() => window.__CPM_CAREER.addioPool());
  await page.close();
  const page2 = await apri(mkSave(35, { week: 6 }));
  await page2.waitForFunction(() => !!(window.__CPM_CAREER && window.__CPM_CAREER.addioPool), { timeout: 20000 });
  const nB = await page2.evaluate(() => window.__CPM_CAREER.addioPool());
  await page2.close();
  console.log(`(D) impulsi addio eleggibili: annunciato ${nA} · non annunciato ${nB}`);
  if (!(typeof nA === 'number' && nA >= 5)) guasti.push(`(D) la stagione annunciata non ha gli impulsi dell'addio (pool ${nA})`);
  if (nB !== 0) guasti.push(`(D) un non-annunciato vede gli impulsi dell'addio (pool ${nB})`);
}
/* (G) [collaudo PO, screenshot wi_procuratore_push a W.33 dell'ultima stagione: «assurdo a poche
   settimane dal ritiro»] LA FAMIGLIA MERCATO TACE DOPO L'ANNUNCIO: voci di mercato, agente che
   «valutera' offerte», flash di cessione e «vuoi essere ceduto» non sono pescabili per chi ha
   annunciato l'addio — e restano pescabili per chi non l'ha annunciato (sensibilita' della sonda). */
{
  const pA = await apri(mkSave(35, { week: 33, retireAnnounced: 5, retireAskedSeason: 5, hasAgent: true, agent: { rapport: 60, memory: {} } }));
  await pA.waitForFunction(() => !!(window.__CPM_CAREER && window.__CPM_CAREER.mktPool), { timeout: 20000 });
  const mA = await pA.evaluate(() => window.__CPM_CAREER.mktPool());
  await pA.close();
  const pB = await apri(mkSave(28, { week: 33, hasAgent: true, agent: { rapport: 60, memory: {} } }));
  await pB.waitForFunction(() => !!(window.__CPM_CAREER && window.__CPM_CAREER.mktPool), { timeout: 20000 });
  const mB = await pB.evaluate(() => window.__CPM_CAREER.mktPool());
  await pB.close();
  console.log(`(G) famiglia mercato: annunciato ${JSON.stringify(mA)} · in carriera ${JSON.stringify(mB)}`);
  if (!mA || (mA.ev + mA.rnd + mA.imp) !== 0) guasti.push(`(G) la famiglia mercato parla ancora a chi ha annunciato il ritiro: ${JSON.stringify(mA)}`);
  if (!mB || (mB.ev + mB.rnd + mB.imp) < 3) guasti.push(`(G) la sonda non vede la famiglia mercato su un giocatore in carriera (${JSON.stringify(mB)}) — strumento cieco, il verde di (G) non proverebbe nulla`);
}
/* (I) [7.471.0 collaudo PO, screenshot wi_procuratore_push a S.3 W.9 con l'eroe appena arrivato:
   «ma e' davvero l'agente a parlare? e' fuori luogo, l'eroe si e' trasferito poche settimane prima»]
   LA FAMIGLIA MERCATO TACE ANCHE PER CHI E' APPENA ARRIVATO. Stessa sonda della (G) dall'altra
   estremita' della carriera: chi non ha ancora chiuso una stagione col club corrente, e prima che
   riapra il mercato (settimana 19), non deve trovare in pescata ne' l'agente che «vuole forzare» ne'
   le voci di cessione. Il CONTROLLO e' lo stesso giocatore alla stessa settimana con una stagione
   gia' fatta qui: li' la famiglia deve tornare pescabile, altrimenti il verde e' quello di uno
   strumento cieco e non di una regola. */
{
  const fresco = { week: 9, hasAgent: true, agent: { rapport: 60, memory: {} }, ovr: 78,
    history: [{ season: 4, club: 'AC Vecchio', clubId: 'vec', goals: 9, assists: 3, matches: 30, ovr: 76, league: 'Lega A' }] };
  const pA = await apri(mkSave(24, fresco));
  await pA.waitForFunction(() => !!(window.__CPM_CAREER && window.__CPM_CAREER.mktPool), { timeout: 20000 });
  const mA = await pA.evaluate(() => window.__CPM_CAREER.mktPool());
  await pA.close();
  const pB = await apri(mkSave(24, { ...fresco, history: [
    { season: 3, club: 'AC Vecchio', clubId: 'vec', goals: 9, assists: 3, matches: 30, ovr: 76, league: 'Lega A' },
    { season: 4, club: 'FC Salernum', clubId: 'sal', goals: 11, assists: 4, matches: 32, ovr: 77, league: 'Lega A' }] }));
  await pB.waitForFunction(() => !!(window.__CPM_CAREER && window.__CPM_CAREER.mktPool), { timeout: 20000 });
  const mB = await pB.evaluate(() => window.__CPM_CAREER.mktPool());
  await pB.close();
  console.log(`(I) famiglia mercato: appena arrivato ${JSON.stringify(mA)} · una stagione qui ${JSON.stringify(mB)}`);
  if (!mA || (mA.ev + mA.rnd + mA.imp) !== 0) guasti.push(`(I) la famiglia mercato parla a chi si e' appena trasferito: ${JSON.stringify(mA)}`);
  if (!mB || (mB.ev + mB.rnd + mB.imp) < 3) guasti.push(`(I) la sonda non vede la famiglia mercato su chi ha gia' una stagione col club (${JSON.stringify(mB)}) — strumento cieco, il verde di (H) non proverebbe nulla`);
}
/* (F) prime stagioni memorabili: S.1 → milePool ≥5 · primo anno pro → ≥5 · meta' carriera → 0 */
{
  const casi = [
    ['S.1', { season: 1, week: 6, age: 17, proStatus: 'u18', presidentModalSeason: 1, jerseyNumSeason: 1, drawSeen: 1, mercatoSeen: 1, presentSeason: 1, seasonPledge: { season: 1, tone: 'equilibrato' }, history: [] }, (n) => n >= 5],
    ['primo pro', { season: 6, week: 6, age: 19, proSeason: 6 }, (n) => n >= 5],
    ['metà carriera', { season: 6, week: 6, age: 27, proSeason: 2 }, (n) => n === 0],
  ];
  for (const [nome, extra, okFn] of casi) {
    const page = await apri(mkSave(extra.age, extra));
    await page.waitForFunction(() => !!(window.__CPM_CAREER && window.__CPM_CAREER.milePool), { timeout: 20000 });
    const n = await page.evaluate(() => window.__CPM_CAREER.milePool());
    await page.close();
    console.log(`(F) ${nome}: milePool ${n}`);
    if (!okFn(n)) guasti.push(`(F) ${nome}: milePool ${n} fuori attesa`);
  }
}
/* (H) [collaudo PO, screenshot Fine Stagione 22 da campioni, con il ritiro gia' annunciato: «il presidente
   spara solo cazzate, mi sto ritirando»] IL PRESIDENTE CONGEDA, NON PROMETTE. A un giocatore che ha
   annunciato l'addio il presidente diceva «Ho firmato un'estensione del contratto del mister... per te ho
   gia' pronto qualcosa di speciale — ne parliamo presto»: un futuro che non esiste. Ora chi ha annunciato
   sente SOLO righe di congedo, e chi e' in carriera non le sente MAI (sensibilita' della sonda dentro
   l'assert: senza il secondo caso, un pool vuoto renderebbe il verde una non-prova). */
{
  const CAMPIONE = {
    week: 38, weekLived: true,
    standings: Array.from({ length: 18 }, (_, i) => ({ id: i === 0 ? 'sal' : 'c' + i, n: i === 0 ? 'FC Salernum' : 'Club ' + i, pts: 40 - i, played: 34, gf: 40, ga: 30, w: 12, d: 4, l: 10 })),
    calendar: [],
  };
  /* stessa traversata di (C): step() fino a seasonEnd, poi gala/premi fino alla schermata di Fine Stagione */
  const vaiAFineStagione = async (page) => {
    await page.waitForFunction(() => !!window.__CPM_CAREER, { timeout: 20000 });
    for (let i = 0; i < 5; i++) {
      const r = await page.evaluate(() => { const C = window.__CPM_CAREER; const res = C.step(); C.dismiss(); return res; });
      if (r === 'seasonEnd') break;
      await sleep(500);
    }
    await sleep(2500);
    for (let i = 0; i < 6; i++) {
      const arrivato = await page.evaluate(() => /Il Presidente/i.test(document.body.innerText || ''));
      if (arrivato) break;
      const hit = await page.evaluate(([g, a]) => {
        const bs = Array.from(document.querySelectorAll('button'));
        const b2 = bs.find(x => new RegExp(g, 'i').test(x.textContent || '')) || bs.find(x => new RegExp(a, 'i').test(x.textContent || '')) || bs.find(x => /^Continua/.test((x.textContent || '').trim()));
        if (b2) { b2.click(); return true; } return false;
      }, [RE_GALA.source, RE_AVANTI.source]);
      if (!hit) break;
      await sleep(2200);
    }
    return page.evaluate(() => {
      const lab = Array.from(document.querySelectorAll('div')).find(d => /Il Presidente/i.test(d.textContent || '') && (d.textContent || '').trim().length < 60);
      if (!lab || !lab.parentElement) return null;
      const q = Array.from(lab.parentElement.querySelectorAll('div')).find(d => d !== lab && /^«/.test((d.textContent || '').trim()));
      return q ? q.textContent.trim() : null;
    });
  };
  const CONGEDO = /gratitudine di un club intero|le leggende non firmano rinnovi|un tifoso in piu|un tifoso in più/i;
  const PROMESSE = /ne parliamo presto|estensione del contratto|prossima stagione|anno prossimo|mercato di riparazione|preparati a qualche cambiamento/i;

  /* rosso PROVATO: con l'interruttore __CPM_NO445 il presidente torna a promettere futuro a chi si ritira */
  const pR = await apri(mkSave(35, { ...CAMPIONE, retireAnnounced: 5, retireAskedSeason: 5 }), { no445: true });
  const tR = await vaiAFineStagione(pR);
  await pR.close();
  console.log(`(H) rosso (__CPM_NO445): ${tR ? '«' + tR.slice(1, 80) + '…' : '(non letto)'}`);
  if (!tR) guasti.push('(H) fase rossa: battuta non letta');
  else if (CONGEDO.test(tR)) guasti.push(`(H) l'interruttore __CPM_NO445 non riproduce il rosso (esce comunque un congedo): «${tR.slice(1, 120)}`);
  else console.log('(H) rosso riprodotto: senza il fix a chi si ritira arriva una riga da giocatore in attivita\' (nessun congedo) ✓');

  const pA = await apri(mkSave(35, { ...CAMPIONE, retireAnnounced: 5, retireAskedSeason: 5 }));
  const tA = await vaiAFineStagione(pA);
  await pA.close();
  const pB = await apri(mkSave(28, { ...CAMPIONE }));
  const tB = await vaiAFineStagione(pB);
  await pB.close();
  console.log(`(H) presidente · annunciato: ${tA ? '«' + tA.slice(1, 90) + '…' : '(non letto)'}`);
  console.log(`(H) presidente · in carriera: ${tB ? '«' + tB.slice(1, 90) + '…' : '(non letto)'}`);
  if (!tA) guasti.push('(H) la sonda non ha letto la battuta del presidente per l\'annunciato: cieca');
  else {
    if (PROMESSE.test(tA)) guasti.push(`(H) al giocatore che si ritira il presidente promette futuro: «${tA.slice(1, 120)}`);
    if (!CONGEDO.test(tA)) guasti.push(`(H) all'annunciato non arriva una riga di CONGEDO: «${tA.slice(1, 120)}`);
  }
  if (!tB) guasti.push('(H) la sonda non ha letto la battuta del presidente per il giocatore in carriera: strumento cieco, il verde non proverebbe nulla');
  else if (CONGEDO.test(tB)) guasti.push(`(H) a un giocatore IN CARRIERA il presidente dice addio: «${tB.slice(1, 120)}`);
}
await b.close(); srv.close();
if (guasti.length) { console.log(`\n❌ FAIL — ${guasti.length}`); guasti.forEach(g => console.log('  · ' + g)); process.exit(2); }
console.log('\n✅ PASS — l\'ultima stagione si annuncia, si vive da annunciata e finisce con l\'addio');
