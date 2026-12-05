#!/usr/bin/env node
/* [giro 625 PO-800] SONDA (non guardiano): cerca i semi del pilota che riproducono lo SCENARIO FISSO del giro 472 (3-1,
   «Sostituito al 92'», «Fuochi d'artificio») sulla partita di prova delle rassegne (lib partita-166, avversario fissato con
   scenario-472.mjs). Dalla 7.999.250 il seme 7304 finisce 1-1: il caso peggiore non e' piu' misurato (rassegna-202/224 non giudicati).
   Lo scenario resta quello scritto dal giro 472: qui si cerca solo QUALE partita lo produce oggi.
   Uso: CPM_SEMI=7304,7305,... node cerca-scenario-625.mjs   (una partita per seme, una riga per seme) */
import { sleep } from './lib/harness.mjs';
import { apriCarriera166, apriPrompt166, gioca166 } from './lib/partita-166.mjs';
import { fissaAvversario472, leggiScenario472, scenarioOk472 } from './scenario-472.mjs';
import { festa } from './misura-202.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const SEMI = (process.env.CPM_SEMI || '7304').split(',').map(Number).filter(Number.isFinite);
/* CPM_AVV=Nome1,Nome2 prova anche altri nomi dell'avversario fissato (il seme della partita contiene il suo nome) */
const AVV = (process.env.CPM_AVV || '').split(',').filter(Boolean);
const PROVE = AVV.length ? AVV.flatMap(n => SEMI.map(seme => ({ seme, n }))) : SEMI.map(seme => ({ seme, n: null }));
for (const { seme, n } of PROVE) {
  const t0 = Date.now();
  const A = await apriCarriera166({ vp: { width: 375, height: 667 }, mobile: true, init: {}, nome: 'Collaudo Salienti' });
  try {
    const fx = await fissaAvversario472(A.page, n ? { n, a: n.replace(/^FC /, '').slice(0, 3).toUpperCase() } : undefined);
    await apriPrompt166(A.page); const g = await gioca166(A.page, 'solo', { seme }); await sleep(1200);
    let sc = null; if (g.finita) { await festa(A.page); sc = await leggiScenario472(A.page); }
    const ok = !!(fx && fx.ok && scenarioOk472(sc));
    console.log(`SEME ${seme}${n ? ' AVV ' + n : ''} ${ok ? 'SCENARIO' : '-'} · finita ${g.finita} · ${sc ? sc.mio + '-' + sc.loro : '?'} · «${sc ? sc.testo.replace(/^.*?(VITTORIA|PAREGGIO|SCONFITTA)/, '$1').slice(0, 120) : '?'}» · ${Math.round((Date.now() - t0) / 1000)} s`);
  } catch (e) { console.log(`SEME ${seme} ERRORE ${String(e && e.message).slice(0, 160)}`); }
  await A.b.close(); A.srv.close();
}
