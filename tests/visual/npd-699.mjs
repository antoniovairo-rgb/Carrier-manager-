/* [giro 699 · PO-903] GUARDIANO «npd e' uguale su due pagine nuove».
   `npd` (registro della cronaca, 7.624) = distanza dal pallone del piu' vicino uomo del lato in possesso. Prima lo leggeva da
   `matchPlayersRef`, uno specchio che tre aggiornamenti scrivono DENTRO la loro funzione: React la esegue subito o al disegno dopo,
   secondo la storia dei disegni della pagina. Misurato (sonda-npd-699): stessa partita, due pagine nuove, 1 riga su 15 diversa
   (5', npd 2,0 contro 0,6) con le posizioni CONFERMATE identiche. Ora npd legge le posizioni confermate (_mpC699).
   VERDE: due pagine nuove, stessa partita fino al MIN' -> stessa cronaca, npd identico riga per riga, e su ogni riga npd = valore
          dalle posizioni confermate (npdC, misurato a parte sotto __CPM_NPD699). Almeno 10 righe, se no «non giudicato» = rosso.
   ROSSO (__CPM_NO_G699, lo specchio di prima): almeno una riga in cui npd NON e' il valore delle posizioni confermate (la lettura
          mescola due istanti). Misurato: al 9' lo specchio e' avanti su entrambe le pagine (0,5 contro 5,3).
   Le due pagine di ogni braccio girano in parallelo (stessa macchina contesa: la differenza di tempi fra pagine e' voluta). */
import { apriCarriera166, apriPrompt166, gioca166 } from './lib/partita-166.mjs';
const MIN = +(process.env.CPM_MIN699 || 20);
/* [giro 766 · PO-957] PROVOCAZIONE DALLA SONDA. Dalla 7.999.267 sul banco lo specchio non e' MAI avanti (0 righe su 13): l'aggiornamento
   delle posizioni parte «subito» solo quando React trova ferma la finestra del componente, e col disegno quieto non succede piu'
   (misurato: 0 righe su 9-14 in 6 giri, anche con CPU rallentata x6/x20 e compiti di React ritardati 30-900 ms). Un doppio tocco
   sulla pausa ogni P ms (due clic nello stesso istante: il clock non si ferma) fa rifare disegni alla finestra fra un battito e l'altro:
   gli aggiornamenti «subito» salgono da ~1 su 10 a ~1 su 5 e lo specchio e' avanti su 2-4 righe su 14 (P 120-450 ms). Il gioco non si tocca. */
const P766 = +(process.env.CPM_P699 || 120);
async function provoca766(page) { if (P766 > 0) await page.evaluate((P) => { setInterval(() => { const b = document.querySelector('[data-cpm=pausa475]'); if (b) { b.click(); b.click(); } }, P); }, P766); }
async function pagina(rosso) {
  const o = await apriCarriera166({ init: rosso ? { __CPM_NPD699: 1, __CPM_NO_G699: 1, __CPM_NO_G756: 1 } : { __CPM_NPD699: 1, __CPM_NO_G756: 1 } });/* [giro 756] questo guardiano giudica lo strato del 699 (confermate contro specchio): dal 756 npd viene dal motore, quindi qui il 756 si spegne in entrambi i bracci; il 756 ha il suo guardiano (npd-756) */
  try { await apriPrompt166(o.page, null, 'starter'); await provoca766(o.page); const g = await gioca166(o.page, 'intera', { fermaAlMinuto: MIN, tetto: 300000 });
    return { righe: g.ev.filter(e => e && e.ev === 'chronicle').map(e => ({ min: e.min, txt: String(e.txt || '').slice(0, 40), npd: e.npd, npdC: e.npdC, same: e.same, hC: e.hC })), minMax: g.minMax, errs: o.errs.length };
  } finally { await o.b.close().catch(() => {}); o.srv.close(); }
}
async function braccio(rosso) {
  const [a, b] = await Promise.all([pagina(rosso), pagina(rosso)]);
  const n = Math.min(a.righe.length, b.righe.length); let cronaca = a.righe.length === b.righe.length, npdDiv = [], fuoriA = 0, fuoriB = 0, posConfDiv = 0, avanti = 0;
  for (let k = 0; k < n; k++) { const x = a.righe[k], y = b.righe[k];
    if (x.min !== y.min || x.txt !== y.txt) { cronaca = false; break; }
    if (x.npd !== y.npd) npdDiv.push(`${x.min}' ${x.npd}≠${y.npd}`); if (x.hC !== y.hC) posConfDiv++; }
  for (const r of a.righe) { if (r.npd !== r.npdC) fuoriA++; if (r.same === 0) avanti++; } for (const r of b.righe) { if (r.npd !== r.npdC) fuoriB++; if (r.same === 0) avanti++; }
  const campo = a.righe.some(r => r.npdC !== undefined);
  return { righe: n, minMax: [a.minMax, b.minMax], cronacaUguale: cronaca, npdDiversi: npdDiv, npdFuoriDalConfermato: fuoriA + fuoriB, posizioniConfermateDiverse: posConfDiv, righeConSpecchioAvanti: avanti, campoMisurato: campo, errori: a.errs + b.errs };
}
const t0 = Date.now(); const g = [];
const V = await braccio(false); console.log('VERDE ' + JSON.stringify(V));
if (!V.campoMisurato || V.righe < 10 || !V.cronacaUguale) g.push('verde non giudicato (righe ' + V.righe + ', cronaca uguale ' + V.cronacaUguale + ', campo ' + V.campoMisurato + ')');
else { if (V.npdDiversi.length) g.push('verde: npd diverso fra le due pagine: ' + V.npdDiversi.join(' · '));
  if (V.npdFuoriDalConfermato) g.push('verde: ' + V.npdFuoriDalConfermato + ' righe con npd diverso dalle posizioni confermate'); }
if (V.errori) g.push('verde: ' + V.errori + ' errori di pagina');
const R = await braccio(true); console.log('ROSSO ' + JSON.stringify(R));
if (!R.campoMisurato || R.righe < 10) g.push('rosso non giudicato (righe ' + R.righe + ')');
else if (!R.npdFuoriDalConfermato) g.push('rosso: col vecchio specchio nessuna riga fuori dalle posizioni confermate — il guardiano non vede il difetto');
console.log(`(${((Date.now() - t0) / 1000).toFixed(0)} s)`);
if (g.length) { console.log('❌ npd-699 ROSSO\n  - ' + g.join('\n  - ')); process.exit(1); }
console.log(`✅ npd-699 VERDE — verde: ${V.righe} righe, npd identico sulle due pagine, sempre uguale alle posizioni confermate (specchio avanti su ${V.righeConSpecchioAvanti} righe, ignorato) · rosso: ${R.npdFuoriDalConfermato} righe lette dallo specchio avanti${R.npdDiversi.length ? ', ' + R.npdDiversi.length + ' diverse fra le pagine' : ''}`);
