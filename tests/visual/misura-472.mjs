#!/usr/bin/env node
/* [giro 472] SONDA (non guardiano): altezza della SCHEDA 1 della rassegna di fine partita, in schermi, a 360x640 e 390x844, nelle
   combinazioni delle righe che la allungano. Base = la partita di prova vera (lib partita-166, seme 7304, avversario fissato con
   scenario-472.mjs: 3-1, «Sostituito al 92'», festa forzata → «Fuochi d'artificio»). Le varianti si fanno sul DOM gia' disegnato:
     min    riga/chip dei minuti (⏱ Sostituito/Entrato) presente o tolta;
     festa  riga/chip della festa: nessuna · livello 1 («🎉 La squadra festeggia…») · livello 2 («🎆 Che notte!…») · livello 3 (Fuochi);
     banda  banda del trofeo (festa-v2) presente o tolta (nel gioco c'e' solo col livello 3: le combinazioni «reali» lo rispettano);
     rigori riquadro «Si decide ai rigori» (SINTETICO: stessi stili di src/15, solo nei turni a eliminazione);
     tab    tabellino della gara con le voci della partita oppure con tutte le 13 voci (espulsioni, parate, rimesse…: cloni di una voce).
   Espulsione dell'eroe, infortunio e doppietta NON aggiungono righe alla scheda 1 (misurato sul codice di src/15: il riquadro ha solo
   esito, minuti e festa; l'espulsione cambia il testo dei minuti, la doppietta il titolo della scheda 3): si dichiara, non si inventa.
   Bracci: CPM_BRACCIO=dopo (default) · prima (= window.__CPM_NO_G472). Uscita: tabella + caso peggiore per viewport. */
import { sleep } from './lib/harness.mjs';
import { apriCarriera166, apriPrompt166, gioca166 } from './lib/partita-166.mjs';
import { fissaAvversario472, leggiScenario472 } from './scenario-472.mjs';
import { festa } from './misura-202.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const BR = (process.env.CPM_BRACCIO || 'dopo').split(',');
const VPS = [[360, 640], [390, 844]];
const T1 = '🎉 La squadra festeggia sotto la curva!', T2 = '🎆 Che notte! Tutti sotto la curva ad abbracciare i tifosi!', T3 = "🏆 Fuochi d'artificio: la squadra alza il trofeo sotto la curva!";
for (const br of BR) {
  const A = await apriCarriera166({ vp: { width: 375, height: 667 }, mobile: true, init: br === 'prima' ? { __CPM_NO_G472: true } : {}, nome: 'Collaudo Salienti' });
  try {
    const fx = await fissaAvversario472(A.page);
    await apriPrompt166(A.page); const g = await gioca166(A.page, 'solo', { seme: 7304 }); await sleep(1200); await festa(A.page);
    const sc = await leggiScenario472(A.page);
    console.log(`[${br}] avversario fissato ${JSON.stringify(fx)} · finita ${g.finita} · ${sc.mio}-${sc.loro} · riquadro «${sc.testo.slice(0, 200)}»`);
    for (const [w, h] of VPS) {
      await A.page.setViewportSize({ width: w, height: h }); await sleep(500);
      await A.page.evaluate(() => { const d = document.querySelectorAll('[data-cpm="puntino200"]'); d[0] && d[0].click(); }); await sleep(400);
      const R = await A.page.evaluate(async ({ T1, T2, T3 }) => {
        const H = window.innerHeight, root = document.querySelector('[data-cpm="rassegna200"]'); const sc = root.firstElementChild, piede = document.querySelector('[data-cpm="piede202"]');
        const post = document.querySelector('[data-cpm="post-v2"]');
        const trova = (re) => [...post.querySelectorAll('div')].find(d => d.children.length === 0 && re.test(d.textContent || '')) || null;
        const minEl = document.querySelector('[data-cpm="riq472-min"]') || trova(/^\s*⏱/);
        const fesEl = document.querySelector('[data-cpm="riq472-festa"]') || trova(/sotto la curva/);
        const banda = document.querySelector('[data-cpm="festa-v2"]');
        const voci = [...document.querySelectorAll('[data-cpm="tabellino202"] [data-cpm="tab202-voce"]')];
        const nVoci = voci.length; const riqRig = [...document.querySelectorAll('[data-scheda200="1"]')].pop();
        /* lo stile scritto nel gioco si SALVA e si rimette (festa-v2 ha display:flex inline: display='' la impilava, +34 px falsi) */
        const D0 = new Map([minEl, fesEl, banda].filter(Boolean).map(e => [e, e.style.display])); const T0 = fesEl ? fesEl.textContent : '';
        const mostra = (e, si) => { if (e) e.style.display = si ? D0.get(e) : 'none'; };
        const misura = () => +((sc.scrollHeight + piede.getBoundingClientRect().height) / H).toFixed(3);
        const out = []; const base = misura();
        for (const min of [1, 0]) for (const fe of [3, 2, 1, 0]) for (const ba of [1, 0]) for (const rig of [0, 1]) for (const tab of [0, 1]) {
          document.querySelectorAll('[data-sint472]').forEach(e => e.remove());
          mostra(minEl, min); mostra(fesEl, fe); if (fesEl && fe) fesEl.textContent = fe === 3 ? T3 : fe === 2 ? T2 : T1;
          mostra(banda, ba);
          if (rig && riqRig) { const d = document.createElement('div'); d.setAttribute('data-sint472', '1');
            d.style.cssText = `margin:0 0 16px;padding:10px 14px;border-radius:${RAD.md}px;border:1.5px solid #16a34a;text-align:center`;
            d.innerHTML = `<div style="font-size:${FS.caption}px;letter-spacing:1px;text-transform:uppercase;margin-bottom:2px">🎲 Si decide ai rigori</div><div style="font-size:${FS.bodyLg}px;font-weight:900">🏆 VITTORIA AI RIGORI — CAMPIONE!</div>`;
            riqRig.appendChild(d); }
          if (tab && voci.length) for (let i = nVoci; i < 13; i++) { const c = voci[voci.length - 1].cloneNode(true); c.setAttribute('data-sint472', '1'); voci[voci.length - 1].parentElement.appendChild(c); }
          await new Promise(r => requestAnimationFrame(() => r()));
          out.push({ min, fe, ba, rig, tab, reale: (ba === 1) === (fe === 3), s: misura() });
        }
        document.querySelectorAll('[data-sint472]').forEach(e => e.remove());
        mostra(minEl, 1); mostra(fesEl, 1); mostra(banda, 1); if (fesEl) fesEl.textContent = T0;
        return { H, base, nVoci, trovati: { min: !!minEl, festa: !!fesEl, banda: !!banda }, out };
      }, { T1, T2, T3 });
      const reali = R.out.filter(x => x.reale);
      const peg = reali.reduce((a, b) => (b.s > a.s ? b : a));
      const pegNoSint = reali.filter(x => !x.rig && !x.tab).reduce((a, b) => (b.s > a.s ? b : a));
      console.log(`  ${w}x${h} [${br}] partita di prova ${R.base} schermi (voci tabellino ${R.nVoci}, trovati ${JSON.stringify(R.trovati)})`);
      console.log(`    caso peggiore senza sintetici: ${pegNoSint.s} (min ${pegNoSint.min} festa ${pegNoSint.fe} banda ${pegNoSint.ba})`);
      console.log(`    caso peggiore con rigori/13 voci: ${peg.s} (min ${peg.min} festa ${peg.fe} banda ${peg.ba} rigori ${peg.rig} tab13 ${peg.tab})`);
      console.log('    tutte (reali): ' + reali.map(x => `m${x.min}f${x.fe}b${x.ba}r${x.rig}t${x.tab}=${x.s}`).join(' '));
    }
  } catch (e) { console.log(`[${br}] non giudicato: ${String(e.message).slice(0, 200)}`); }
  await A.b.close(); A.srv.close();
}
