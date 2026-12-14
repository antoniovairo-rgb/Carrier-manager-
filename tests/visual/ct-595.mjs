#!/usr/bin/env node
/* [giro 595 · PO-766 «Che senso ha questa classifica??»] GUARDIANO ct-595 — la lista del CT segue la sua regola.
   Gioco vero (?cpmtest=1), salvataggio sintetico (misura-199), tab Nazionale, fisarmoniche aperte.
     A  Italia, eroe OVR 74 (soglia 78), 0 presenze: l'eroe NON ha un posto in classifica (riga «fuori lista», pos 0),
        gli avversari hanno tutti OVR >= 78, ogni riga mostra OVR, gol e presenze, la frase NON dice «Sei tra i convocabili».
     B  Italia, eroe OVR 84, 6 presenze, 9 gol in campionato: l'eroe e' in classifica; l'ordine e' quello del punteggio
        dichiarato (OVR + presenze + gol + ruolo, ricalcolato dalla sonda sui numeri mostrati); la frase nomina il motivo vero.
   Bracci: VERDE deve passare A e B; ROSSO window.__CPM_NO_G595 (lista di prima) deve essere bocciato su A.
   «Non giudicato» (lista non trovata) = rosso. Uscita 0 solo con verde ok E rosso bocciato.
   Uso: cd tests/visual && CPM_CHROME=/opt/pw-browsers/chromium node ct-595.mjs   (CPM_FOTO595=1 salva le foto) */
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, startServer, launchBrowser, sleep } from './lib/harness.mjs';
import { salva, apri } from './misura-199.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const FOTO = path.join(ROOT, 'docs', 'sviluppo', 'giro595');
const punti = (o, c, g, r) => Math.round(o + Math.min(14, c * 0.5) + Math.min(12, g * 0.8) + ((r === 'titolare' || r === 'leader') ? 3 : r === 'riserva' ? -4 : 0));
const storico = (n, g) => Array.from({ length: n }, (_, i) => ({ goals: i < g ? 1 : 0, assists: 0, rating: 6.5, opp: 'X', result: 'W' }));
const CASI = [
  { id: 'A', pl: { ovr: 74, nationalCaps: 0, matchHistory: storico(12, 5), squadRole: 'titolare' } },
  { id: 'B', pl: { ovr: 84, nationalCaps: 6, matchHistory: storico(14, 9) } },
  { id: 'C', pl: { ovr: 84, nationalCaps: 6, matchHistory: [], week: 1, season: 7 } },/* giro 945: inizio stagione, nessuna gara giocata */
];
const leggi = (page) => page.evaluate(() => {
  const tit = [...document.querySelectorAll('*')].find(e => e.children.length === 0 && /La lista del CT/i.test(e.textContent || ''));
  if (!tit) return null;
  let card = tit; for (let k = 0; k < 8 && card; k++) { if ((card.innerText || '').match(/presenz/)) break; card = card.parentElement; }
  const testo = (card && card.innerText || '').replace(/\s+/g, ' ');
  const righe = [...document.querySelectorAll('[data-cpm="ct595"]')].map(r => ({ me: r.dataset.me === '1', pos: +r.dataset.pos, ovr: +r.dataset.ovr, gol: +r.dataset.gol, pres: +r.dataset.pres, t: r.innerText.replace(/\s+/g, ' ') }));
  const vecchie = [...card.querySelectorAll('div')].filter(d => /^\d+º/.test((d.innerText || '').trim()) && /presenz/.test(d.innerText || '') && d.children.length >= 3).map(d => d.innerText.replace(/\s+/g, ' '));
  return { testo, righe, vecchie };
});
const giudica = (id, f) => {
  if (!f) return [false, 'lista del CT non trovata'];
  const R = f.righe; if (!R.length) return [false, 'righe senza OVR/gol (lista di prima): ' + f.vecchie.join(' | ')];
  if (!R.every(r => /OVR \d+/.test(r.t) && /(\d+ gol|stagione al via)/.test(r.t) && /presenz/.test(r.t))) return [false, 'una riga non mostra OVR/gol/presenze'];
  const npc = R.filter(r => !r.me);
  if (!npc.every(r => r.ovr >= 78)) return [false, 'avversario sotto la soglia 78: ' + npc.map(r => r.ovr)];
  const me = R.find(r => r.me);
  if (id === 'A') {
    if (!me || me.pos !== 0) return [false, `eroe OVR 74 in classifica (pos ${me && me.pos})`];
    if (/Sei tra i convocabili/.test(f.testo)) return [false, 'la frase dice «Sei tra i convocabili» a OVR 74'];
    if (!/fuori lista/.test(me.t) || !/OVR 78/.test(f.testo)) return [false, 'manca «fuori lista» o la soglia'];
    return [true, `eroe fuori lista · avversari OVR ${npc.map(r => r.ovr)} · «${f.testo.match(/Non sei ancora[^.]*\./)?.[0]}»`];
  }
  if (id === 'C') { const zero = R.filter(r => /(^|[^\d])0 gol/.test(r.t)); if (zero.length) return [false, 'a inizio stagione resta «0 gol»: ' + zero.map(r => r.t).join(' | ')]; if (!R.every(r => /stagione al via/.test(r.t))) return [false, 'manca «stagione al via»: ' + R.map(r => r.t).join(' | ')]; return [true, 'nessuno «0 gol», ' + R.length + ' righe «stagione al via»']; }
  if (!me || me.pos < 1) return [false, 'eroe OVR 84 fuori dalla classifica'];
  const sc = R.map(r => punti(r.ovr, r.pres, r.gol, r.me ? 'rotazione' : 'titolare'));
  for (let i = 1; i < sc.length; i++) if (sc[i] > sc[i - 1]) return [false, 'ordine diverso dal punteggio dichiarato: ' + sc];
  if (me.pos > 1) { const a = R[me.pos - 2]; const m = a.gol > me.gol ? 'segna più di te' : a.pres > me.pres ? 'più presenze' : a.ovr > me.ovr ? 'livello più alto' : 'titolare';
    if (!f.testo.includes(m)) return [false, `motivo non coerente: atteso «${m}»`]; }
  return [true, `eroe ${me.pos}º · punteggi ${sc} · OVR ${R.map(r => r.ovr)} · gol ${R.map(r => r.gol)}`];
};
const server = await startServer(); const port = server.address().port;
const browser = await launchBrowser();
const esito = {};
try {
  for (const braccio of ['verde', 'rosso']) {
    esito[braccio] = [];
    for (const C of CASI) {
      if (braccio === 'rosso' && C.id === 'B') continue;
      const fl = ['__CPM_FIS_APERTE', ...(braccio === 'rosso' ? [C.id === 'C' ? '__CPM_NO_G945' : '__CPM_NO_G595'] : [])];
      const { page, errors } = await apri(browser, port, salva(C.pl), fl, 412, 915);
      let r;
      try {
        await page.evaluate(() => window.__CPM_CAREER.goTab('nazionale')); await sleep(1200);
        await page.evaluate(() => { try { window.__CPM_CAREER.dismiss(); } catch (e) {} }); await sleep(400);
        const f = await leggi(page); r = giudica(C.id, f);
        if (process.env.CPM_FOTO595) { const el = await page.$('text=/La lista del CT/i'); if (el) { await el.scrollIntoViewIfNeeded(); await sleep(300);
          const bb = await el.boundingBox(); await page.screenshot({ path: path.join(FOTO, `${braccio === 'rosso' ? 'prima' : 'dopo'}-${C.id}.png`), clip: { x: 0, y: Math.max(0, bb.y - 20), width: 412, height: 470 } }); } }
      } catch (e) { r = [false, 'errore: ' + String(e.message).slice(0, 160)]; }
      if (errors.length) r = [false, 'pageerror: ' + errors[0]];
      esito[braccio].push([C.id, ...r]);
      await page.close();
    }
  }
} finally { await browser.close(); server.close(); }
const verdeOk = esito.verde.every(x => x[1]); const rossoBocciato = esito.rosso.every(x => !x[1]);
for (const b of ['verde', 'rosso']) for (const [id, ok, m] of esito[b]) console.log(`${b.toUpperCase()} ${id} ${ok ? 'ok' : 'NO'} — ${m}`);
console.log(`VERDE ${verdeOk ? 'ok' : 'ROSSO'} · ROSSO ${rossoBocciato ? 'bocciato (giusto)' : 'PASSA (il guardiano non vede)'}`);
process.exit(verdeOk && rossoBocciato ? 0 : 1);
