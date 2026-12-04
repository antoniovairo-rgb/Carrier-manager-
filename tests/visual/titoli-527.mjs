#!/usr/bin/env node
/* [giro 527 · PO-704] GUARDIANO «la banda del trofeo non dice due volte la stessa cosa».
   Foto docs/collaudo-po/472-dopo-360x640-cima.png: nella rassegna di fine partita la banda della festa diceva «CAMPIONI!» nel titolo
   e «CAMPIONI!» nel sottotitolo. Il titolo viene dal tipo di trofeo, il sottotitolo dal nome della cerimonia: quando coincidono il
   sottotitolo va tolto. Qui si gioca la partita di prova delle rassegne (scenario 472, soli highlight, seme 7304) e poi si forza la
   festa con OGNI tipo di trofeo (campionato col nome della lega e col nome «CAMPIONI!», promozione, coppa, internazionale), leggendo
   le righe della banda dal DOM vero ([data-cpm="festa-v2"]).
   Giudizio per ciascun caso: nessuna riga della banda ripete un'altra (confronto su lettere e cifre maiuscole); la promozione non si
   chiama «TITOLO VINTO!»; il nome vero della lega resta come sottotitolo. Piu' un controllo statico: la finale vinta ai rigori usa il
   nome del trofeo in palio (titleStakes), non «CAMPIONI!» generico.
   Bracci: CPM_BRACCIO=verde (default) deve passare; CPM_BRACCIO=rosso arma __CPM_NO_G527 (comportamento di prima) e DEVE bocciare.
   Un caso non letto (banda assente) = rosso. */
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, sleep } from './lib/harness.mjs';
import { apriCarriera166, apriPrompt166, gioca166 } from './lib/partita-166.mjs';
import { fissaAvversario472 } from './scenario-472.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const BRACCIO = process.env.CPM_BRACCIO === 'rosso' ? 'rosso' : 'verde';
const CASI = [
  { name: 'CAMPIONI!', kind: 'league' },
  { name: 'Deutsche Liga', kind: 'league', sottoAtteso: /deutsche liga/i },
  { name: 'Promozione in Deutsche Liga', kind: 'promo', titoloAtteso: /PROMOSSI/ },
  { name: 'Coppa Nazionale', kind: 'cup' },
  { name: 'Korward Champions Cup', kind: 'int' },
  { name: 'TRIONFO!', kind: 'int' },
  { name: 'CAMPIONI!', kind: 'euro' },
];
const norm = (x) => String(x || '').toUpperCase().replace(/[^A-Z0-9À-Ý]/g, '');
const problemi = [];

/* statico: la finale ai rigori */
const src15 = fs.readFileSync(path.join(ROOT, 'src', '15-live-match.jsx'), 'utf8');
const rigori = src15.split('\n').find((r) => r.includes('if(soState.won&&_fin){')) || '';
if (!/_ts527/.test(rigori) || !/titleStakes/.test(rigori)) problemi.push('statico: la finale ai rigori non usa il nome del trofeo in palio');
else console.log('statico: la finale ai rigori usa titleStakes (nome vero del trofeo)');

const A = await apriCarriera166({ vp: { width: 360, height: 640 }, mobile: true, init: BRACCIO === 'rosso' ? { __CPM_NO_G527: true } : {}, nome: 'Collaudo Salienti' });
try {
  await fissaAvversario472(A.page); await apriPrompt166(A.page); await gioca166(A.page, 'solo', { seme: 7304 }); await sleep(1200);
  for (const c of CASI) {
    await A.page.evaluate((c) => window.__CPM_FORCE_CEREMONY && window.__CPM_FORCE_CEREMONY(c), { name: c.name, kind: c.kind }); await sleep(900);
    await A.page.keyboard.press('Enter');
    let righe = null;
    for (let i = 0; i < 30 && !righe; i++) {
      await sleep(200);
      righe = await A.page.evaluate(() => { const b = document.querySelector('[data-cpm="festa-v2"]'); if (!b) return null;
        return b.innerText.split('\n').map((s) => s.trim()).filter((s) => s && !/^🏆$/.test(s)); }).catch(() => null);
    }
    const tag = `${c.kind} «${c.name}»`;
    if (!righe) { problemi.push(`${tag}: banda non letta (non giudicato = rosso)`); console.log(`${tag}: banda assente`); continue; }
    const n = righe.map(norm).filter(Boolean);
    const doppi = n.filter((x, i) => n.indexOf(x) !== i);
    const titolo = righe[0] || '';
    let esito = 'ok';
    if (doppi.length) { esito = `RIPETUTO «${doppi[0]}»`; problemi.push(`${tag}: riga ripetuta nella banda (${righe.join(' | ')})`); }
    if (c.titoloAtteso && !c.titoloAtteso.test(titolo)) { esito = `titolo «${titolo}»`; problemi.push(`${tag}: titolo «${titolo}», atteso ${c.titoloAtteso}`); }
    if (c.sottoAtteso && !righe.slice(1).some((r) => c.sottoAtteso.test(r))) { esito = 'sottotitolo perso'; problemi.push(`${tag}: il nome della competizione non c'e' piu'`); }
    console.log(`${tag}: ${righe.join(' | ')} → ${esito}`);
    if (process.env.CPM_FOTO527 && (c.kind === 'league' || c.kind === 'promo')) { /* foto della sola banda (niente nome del giocatore) */
      const el = await A.page.$('[data-cpm="festa-v2"]'); if (el) await el.screenshot({ path: path.join(ROOT, 'docs', 'collaudo-po', `527-${BRACCIO === 'rosso' ? 'prima' : 'dopo'}-${c.kind}-${norm(c.name).slice(0, 12).toLowerCase()}.png`) }); }
  }
  if (A.errs.length) problemi.push('errori di pagina: ' + A.errs.slice(0, 3).join(' · '));
} catch (e) { problemi.push('errore della sonda: ' + String(e.message).slice(0, 200)); }
await A.b.close(); A.srv.close();

const rosso = problemi.length > 0;
console.log(`\n[braccio ${BRACCIO}] ${rosso ? 'ROSSO' : 'VERDE'} — ${problemi.length} problemi${problemi.length ? ':\n  - ' + problemi.join('\n  - ') : ''}`);
if (BRACCIO === 'verde') process.exit(rosso ? 1 : 0);
/* braccio rosso: il comportamento di prima DEVE essere bocciato sul doppione di «CAMPIONI!» */
const preso = problemi.some((p) => /CAMPIONI!.*ripetuta/.test(p) || /league «CAMPIONI!»: riga ripetuta/.test(p));
console.log(preso ? 'prova del rosso: il doppione di prima e\' visto' : 'prova del rosso FALLITA: il doppione di prima non e\' visto');
process.exit(preso ? 0 : 1);
