#!/usr/bin/env node
/* [giro 903 · PO-454] GUARDIANO modo-903 — `npm run modo-903`. Gioca, non legge il sorgente.
   Decisione PO (giro 195, G195-14): «Meno finestre prima del calcio d'inizio: dalla seconda partita ricorda il modo scelto, un tasto solo con
   ‹cambia› (da 5-6 a 3-4 tocchi); premio/rischio (PO-259) e pre-partita (PO-217) restano raggiungibili».
   La sonda conta i TOCCHI dalla Home (tasto «⚽ Gioca») al calcio d'inizio (fase `playing`) in una carriera da professionista al telefono
   412x915, premendo ogni volta il tasto della strada scelta (anche «Salta ingresso», cioe' il conto pessimo: chi aspetta l'ingresso ne fa uno
   in meno). Fra due partite la pagina si ricarica (la partita lasciata non riprende: cpm-match-resume tolto), cosi' la «seconda partita»
   legge il modo dal SALVATAGGIO, non dalla memoria della pagina.
   VERDE (carriera A, salvataggio sintetico SENZA il campo):
     M  migrazione: dopo il caricamento il salvataggio ha `modoPartita903: null`;
     A1 prima partita: nessun tasto ricordato nella finestra; scelta «Gioca la partita» nella pre-partita → il salvataggio dice «intera»;
     A2 seconda partita: tasto unico «Gioca la partita intera» + «Cambia»; la pre-partita non si mostra (testimone __CPM_MODO903 = intera);
        tocchi <= 4 e < tocchi della prima;
     A3 «Cambia» apre la pre-partita con «Analisi dell'avversario» (PO-217) e le due strade; scelta «Salta formazioni e ingresso» → «salta»;
     A4 terza partita: tasto ricordato «senza formazioni e ingresso»: 2 tocchi;
   (carriera B) B1 prima partita a soli salienti → «solo»; B2 seconda: tasto ricordato, formazioni e ingresso (giro 246) e niente pre-partita,
        la partita e' davvero a soli salienti (__CPM_LM166 / velo) — tocchi <= 4.
   ROSSO window.__CPM_NO_G903 (dall'avvio): la seconda partita deve essere BOCCIATA (nessun tasto ricordato, stessi tocchi della prima).
   «Non giudicato» = rosso. Verde e rosso stampati per ultimi. Foto in docs/sviluppo/giro903/. Uso: node modo-903.mjs (CPM_PARTE=verde|rosso) */
import fs from 'node:fs'; import path from 'node:path';
import { ROOT, sleep } from './lib/harness.mjs';
import { apriCarriera166 } from './lib/partita-166.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
if (!process.env.PLAYWRIGHT_BROWSERS_PATH) process.env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
const PARTE = process.env.CPM_PARTE || 'tutto';
const FOTO = path.join(ROOT, 'docs', 'sviluppo', 'giro903'); fs.mkdirSync(FOTO, { recursive: true });
const J = x => JSON.stringify(x);

const fase = p => p.evaluate(() => (typeof window.__CPM_PHASE === 'function' ? window.__CPM_PHASE() : null)).catch(() => null);
const clic = (p, sel, re) => p.evaluate(([sel, re]) => { const r = re ? new RegExp(re) : null;
  const x = [...document.querySelectorAll(sel || 'button')].filter(b => b.offsetParent).find(b => !r || r.test((b.textContent || '').trim())); if (!x) return false; x.click(); return true; }, [sel, re]).catch(() => false);
const snap = p => p.evaluate(() => { const s = window.__CPM_CAREER.snapshot(); return { has: 'modoPartita903' in s, modo: s.modoPartita903 }; }).catch(() => null);

async function aHome(page, iniziale) {
  if (!iniziale) {
    await page.reload({ waitUntil: 'load', timeout: 90000 });
    await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 60000 }); await sleep(1200);
    try { await page.getByText('CONTINUA', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
    await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 30000 }); await sleep(600);
    for (let i = 0; i < 12; i++) { const n = await page.evaluate(() => (window.__CPM_CAREER.openingPending() || []).length); if (!n) break; await page.evaluate(() => window.__CPM_CAREER.resolveOpening()); await sleep(300); }
  }
  await page.evaluate(() => window.__CPM_CAREER.patch({ weekLived: true })); await sleep(800);
}

/* Una partita dalla Home al calcio d'inizio. scelta: cosa premere se compare la pre-partita ('intera'|'salta'|'solo');
   viaMemoria: premere il tasto ricordato; cambia: premere «Cambia». Ritorna {tocchi, passi, prompt, prepartitaVista, modo903, ...}. */
async function partita(page, { scelta = 'intera', viaMemoria = false, cambia = false, foto = null } = {}) {
  const out = { tocchi: 0, passi: [], prepartitaVista: false };
  const tocca = async (sel, re, nome) => { const ok = await clic(page, sel, re); if (ok) { out.tocchi++; out.passi.push(nome); } return ok; };
  await page.evaluate(() => { window.__CPM_MODO903 = null; });
  if (!await tocca('button', '^⚽ Gioca', 'home:Gioca')) { out.err = 'tasto Gioca della Home non trovato'; return out; }
  await sleep(1200);
  out.prompt = await page.evaluate(() => { const m = document.querySelector('[data-cpm="partita23"]'); if (!m) return null;
    return { mem: !!document.querySelector('[data-cpm="gioca-903"]'), mem903: ((document.querySelector('[data-cpm="gioca-903-tasto"]') || {}).textContent || '').trim(), cambia: !!document.querySelector('[data-cpm="cambia-903"]'),
      bottoni: [...m.querySelectorAll('button')].map(b => (b.textContent || '').trim()) }; });
  if (!out.prompt) { out.err = 'finestra della partita non trovata'; return out; }
  if (foto) await page.screenshot({ path: path.join(FOTO, foto) }).catch(() => {});
  let senzaMem = !viaMemoria;
  if (viaMemoria && !await tocca('[data-cpm="gioca-903-tasto"]', null, 'finestra:tasto ricordato')) { out.mancaMem = true; senzaMem = true; }/* nel rosso: si gioca dalla strada di sempre e si contano i tocchi */
  if (senzaMem) { if (cambia) { if (!await tocca('[data-cpm="cambia-903"]', null, 'finestra:Cambia')) { out.err = 'Cambia assente'; return out; } }
    else if (!await tocca('[data-cpm="partita23"] button', '^Gioca la partita', 'finestra:Gioca la partita')) { out.err = 'Gioca la partita assente'; return out; } }
  /* dalla finestra al calcio d'inizio: si preme il tasto della strada su ogni schermata che lo chiede */
  const t0 = Date.now(); let ultimaF = null;
  while (Date.now() - t0 < 150000) {
    const f = await fase(page); if (f !== ultimaF) { out.passi.push('fase:' + f); ultimaF = f; }
    if (f === 'playing') { out.ok = true; break; }
    if (f === 'matchday' && await page.evaluate(() => !!document.querySelector('[data-cpm="prepartita23"] .cpm-piena-az button')).catch(() => false)) {
      await sleep(500);
      if ((await fase(page)) !== 'matchday') continue;/* il modo ricordato porta via da solo */
      out.prepartitaVista = true;
      out.prepartita = await page.evaluate(() => [...document.querySelectorAll('[data-cpm="prepartita23"] .cpm-piena-az button')].map(b => (b.textContent || '').trim().slice(0, 40)));
      if (cambia && foto) await page.screenshot({ path: path.join(FOTO, foto.replace('.png', '-prepartita.png')) }).catch(() => {});
      const sel = scelta === 'solo' ? ['[data-cpm="solo-243"]', null] : scelta === 'salta' ? ['[data-cpm="salta-336"]', null] : ['[data-cpm="gioca-336"]', null];
      if (!await tocca(sel[0], sel[1], 'prepartita:' + scelta)) { out.err = 'tasto ' + scelta + ' assente nella pre-partita'; return out; }
      await page.waitForFunction(() => typeof window.__CPM_PHASE === 'function' && window.__CPM_PHASE() !== 'matchday', null, { timeout: 30000, polling: 100 }).catch(() => {}); continue;
    }
    /* [giro 903, treno 48236103191] un tocco per schermata: dopo il tocco si ASPETTA il cambio di fase (evento, tetto 30 s), mai un tempo
       fisso. Sul runner lento «Salta ingresso» veniva premuto 3-4 volte prima che la fase cambiasse e il conto diceva 8 invece di 5. */
    const dopo = async () => { await page.waitForFunction((f0) => typeof window.__CPM_PHASE === 'function' && window.__CPM_PHASE() !== f0, f, { timeout: 30000, polling: 100 }).catch(() => {}); };
    if (f === 'formations') { await sleep(600); if (await tocca('button', '^Ingresso in campo', 'formazioni:Ingresso in campo')) { await dopo(); continue; } }
    if (f === 'walkout') { if (await tocca('button', '^Salta ingresso', 'ingresso:Salta ingresso')) { await dopo(); continue; } }
    await sleep(300);
  }
  out.modo903 = await page.evaluate(() => window.__CPM_MODO903 || null).catch(() => null);
  await sleep(3000);
  /* la partita e' davvero a soli salienti? il ciclo veloce della partita a soli salienti (giro 166) conta i suoi lotti in __CPM_G166 */
  out.soli = await page.evaluate(() => ((window.__CPM_G166 || {}).lotti | 0) > 0).catch(() => null);
  out.salvato = await snap(page);
  return out;
}
const riga = (n, o) => `${n}: ${o.err ? 'ERRORE ' + o.err + ' · ' : ''}tocchi ${o.tocchi} · finestra ${o.prompt ? (o.prompt.mem ? '«' + o.prompt.mem903 + '» + Cambia ' + o.prompt.cambia : 'senza tasto ricordato') : 'n.d.'} · pre-partita vista ${o.prepartitaVista} · applicato ${J(o.modo903)} · salvato ${J(o.salvato)} · passi ${o.passi.join(' > ')}`;

async function braccioVerde() {
  const esiti = []; const ck = (nome, v, msg) => { esiti.push({ nome, v: !!v }); console.log(`  ${v ? 'OK ' : 'NO '} ${nome}: ${msg}`); };
  console.log('== VERDE · carriera A (intera → ricordata → Cambia → salta → ricordata)');
  let A = await apriCarriera166({ mobile: true, dsf: 2 });
  await A.page.addInitScript(() => { try { localStorage.removeItem('cpm-match-resume'); } catch (e) {} });
  const m0 = await snap(A.page); ck('M migrazione', m0 && m0.has && m0.modo === null, J(m0));
  await aHome(A.page, true);
  const a1 = await partita(A.page, { scelta: 'intera', foto: 'prima-finestra.png' }); console.log('  ' + riga('A1', a1));
  ck('A1 prima partita', a1.ok && !a1.prompt.mem && a1.prepartitaVista && a1.salvato && a1.salvato.modo === 'intera', `tocchi ${a1.tocchi}, salvato ${J(a1.salvato)}`);
  await aHome(A.page, false);
  const a2 = await partita(A.page, { viaMemoria: true, foto: 'dopo-finestra.png' }); console.log('  ' + riga('A2', a2));
  ck('A2 seconda partita ricordata', a2.ok && a2.prompt.mem && a2.prompt.cambia && /intera/.test(a2.prompt.mem903) && !a2.prepartitaVista && a2.modo903 && a2.modo903.applicato === 'intera' && a2.tocchi <= 4 && a2.tocchi < a1.tocchi && a2.soli === false, `tocchi ${a1.tocchi} → ${a2.tocchi}, soli salienti ${a2.soli}`);
  await aHome(A.page, false);
  const a3 = await partita(A.page, { cambia: true, scelta: 'salta', foto: 'dopo-cambia.png' }); console.log('  ' + riga('A3', a3));
  ck('A3 Cambia apre la pre-partita', a3.ok && a3.prepartitaVista && (a3.prepartita || []).some(t => /^Analisi dell'avversario/.test(t)) && (a3.prepartita || []).some(t => /^Gioca solo i momenti salienti/.test(t)) && a3.salvato && a3.salvato.modo === 'salta', `pre-partita ${J(a3.prepartita)}, salvato ${J(a3.salvato)}`);
  await aHome(A.page, false);
  const a4 = await partita(A.page, { viaMemoria: true }); console.log('  ' + riga('A4', a4));
  ck('A4 «salta» ricordato', a4.ok && /senza formazioni/.test(a4.prompt.mem903 || '') && !a4.prepartitaVista && a4.tocchi === 2, `tocchi ${a4.tocchi}`);
  if (A.errs.length) console.log('  errori di pagina A: ' + J(A.errs.slice(0, 5)));
  ck('A errori di pagina', A.errs.length === 0, String(A.errs.length));
  await A.b.close(); A.srv.close();
  console.log('== VERDE · carriera B (solo salienti → ricordata)');
  const B = await apriCarriera166({ nome: 'Collaudo Modo' });
  await B.page.addInitScript(() => { try { localStorage.removeItem('cpm-match-resume'); } catch (e) {} });
  await aHome(B.page, true);
  const b1 = await partita(B.page, { scelta: 'solo' }); console.log('  ' + riga('B1', b1));
  ck('B1 prima partita a soli salienti', b1.ok && b1.salvato && b1.salvato.modo === 'solo', `tocchi ${b1.tocchi}`);
  await aHome(B.page, false);
  const b2 = await partita(B.page, { viaMemoria: true }); console.log('  ' + riga('B2', b2));
  ck('B2 «solo» ricordato', b2.ok && /salienti/.test(b2.prompt.mem903 || '') && !b2.prepartitaVista && b2.modo903 && b2.modo903.applicato === 'solo' && b2.tocchi <= 4 && b2.passi.includes('fase:formations') && b2.soli === true, `tocchi ${b1.tocchi} → ${b2.tocchi}, soli salienti ${b2.soli}`);
  ck('B errori di pagina', B.errs.length === 0, String(B.errs.length));
  await B.b.close(); B.srv.close();
  return { ok: esiti.every(e => e.v), esiti, tocchi: { prima: a1.tocchi, intera: a2.tocchi, salta: a4.tocchi, soloPrima: b1.tocchi, solo: b2.tocchi } };
}

async function braccioRosso() {
  console.log('== ROSSO · __CPM_NO_G903 (dall\'avvio)');
  const R = await apriCarriera166({ init: { __CPM_NO_G903: true } });
  await R.page.addInitScript(() => { try { localStorage.removeItem('cpm-match-resume'); } catch (e) {} });
  await aHome(R.page, true);
  const r1 = await partita(R.page, { scelta: 'intera' }); console.log('  ' + riga('R1', r1));
  await aHome(R.page, false);
  const r2 = await partita(R.page, { viaMemoria: true }); console.log('  ' + riga('R2', r2));
  await R.b.close(); R.srv.close();
  const giudicabile = r1.ok && r2.prompt;
  const passa = giudicabile && r2.prompt.mem && !r2.prepartitaVista && r2.tocchi <= 4 && r2.tocchi < r1.tocchi;
  return { giudicabile: !!giudicabile, bocciato: !!giudicabile && !passa, tocchi: [r1.tocchi, r2.tocchi] };
}

let V = null, R = null;
if (PARTE !== 'rosso') V = await braccioVerde();
if (PARTE !== 'verde') R = await braccioRosso();
if (V) console.log(`\nVERDE: ${V.ok ? 'PASSA' : 'BOCCIATO'} · tocchi dalla Home al calcio d'inizio: prima partita ${V.tocchi.prima} (intera) / ${V.tocchi.soloPrima} (salienti) → ricordata intera ${V.tocchi.intera} · salienti ${V.tocchi.solo} · senza formazioni ${V.tocchi.salta}`);
if (R) console.log(`ROSSO (__CPM_NO_G903): ${R.giudicabile ? (R.bocciato ? 'BOCCIATO come atteso' : 'PASSA — il guardiano non vede il difetto') : 'NON GIUDICATO'} · tocchi ${J(R.tocchi)}`);
const vOk = !V || V.ok, rOk = !R || (R.giudicabile && R.bocciato);
console.log(vOk && rOk ? 'modo-903: VERDE' : 'modo-903: ROSSO');
process.exit(vOk && rOk ? 0 : 1);
