#!/usr/bin/env node
/* [giro 818 PO-1062] GUARDIANO «IL FALLO DELL'EROE ENTRA NEL TABELLINO DI SQUADRA».
   Difetto: nel ponte `registra` (src/14) il caso 'fallo' leggeva `e.daFuorigioco`, ma li' l'evento si chiama `d`. Il
   ReferenceError lo raccoglieva il try di `registra`: il fallo arrivava in pagella ma non nel tabellino (registra -> false).
   Statico/node, nessun browser: carica il motore vero da src/14 come tests/brain.
   Giudica: (1) registra('fallo') conta +1 e rende true; (2) un fallo con daFuorigioco NON conta (regola del 24/09),
   e conta col rosso __CPM_NO_FALLOFG23; (3) falloSubito conta all'avversario; (4) in 3 partite del motore il tabellino
   ha falli = eventi 'fallo' - quelli da fuorigioco (e = tutti col rosso __CPM_NO_FALLOFG23).
   Due bracci nello stesso giro: verde e rosso (__CPM_NO_G818 = comportamento di prima): il rosso DEVE uscire rosso.
   Uso: node falli-818.mjs   ·   CPM_BRACCIO=verde|rosso per uno solo. */
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
if (!process.env.CPM_BRACCIO) {
  const io = fileURLToPath(import.meta.url); const r = {};
  for (const b of ['verde', 'rosso']) r[b] = spawnSync(process.execPath, [io], { stdio: 'inherit', env: { ...process.env, CPM_BRACCIO: b } }).status;
  const ok = r.verde === 0 && r.rosso === 1;
  console.log(`\n${ok ? '✅' : '❌'} falli-818 [verde+rosso] — verde ${r.verde === 0 ? '✅' : '❌'} · rosso ${r.rosso === 1 ? '✅ (rosso come deve)' : '❌ non ha visto il difetto'}`);
  process.exit(ok ? 0 : 2);
}
const ROSSO = process.env.CPM_BRACCIO === 'rosso';
globalThis.window = { __CPM_FALLI818: [] }; if (ROSSO) window.__CPM_NO_G818 = true;
const { loadMotore, gioca } = await import('../brain/_carica.mjs');
const crea = loadMotore(); const ko = [];
const chk = (c, msg) => { console.log(`  ${c ? '✅' : '❌'} ${msg}`); if (!c) ko.push(msg); };
console.log(`\n=== falli-818 · braccio ${ROSSO ? 'ROSSO (__CPM_NO_G818)' : 'verde'} ===`);
{ const { m } = gioca(crea, 1, 4, 3); const T = () => m.tabellino();
  const h0 = T().home.falli, a0 = T().away.falli;
  const r1 = m.registra('fallo', 'home', {}); chk(r1 === true && T().home.falli === h0 + 1, `registra('fallo') -> ${r1}, falli casa ${h0} -> ${T().home.falli} (atteso +1)`);
  const h1 = T().home.falli; m.registra('fallo', 'home', { daFuorigioco: true });
  chk(T().home.falli === h1, `fallo da fuorigioco: falli casa ${h1} -> ${T().home.falli} (atteso +0)`);
  window.__CPM_NO_FALLOFG23 = true; const h2 = T().home.falli; m.registra('fallo', 'home', { daFuorigioco: true }); delete window.__CPM_NO_FALLOFG23;
  chk(T().home.falli === h2 + 1, `fallo da fuorigioco col rosso __CPM_NO_FALLOFG23: ${h2} -> ${T().home.falli} (atteso +1)`);
  const a1 = T().away.falli; m.registra('falloSubito', 'home', {}); chk(T().away.falli === a1 + 1, `falloSubito: falli ospiti ${a1} -> ${T().away.falli} (atteso +1)`);
  chk(window.__CPM_FALLI818.length >= (ROSSO ? 1 : 3), `testimone __CPM_FALLI818: ${window.__CPM_FALLI818.length} chiamate registrate`);
}
for (const fg23 of [false, true]) for (const seed of [1000, 1037, 1074]) {
  if (fg23) window.__CPM_NO_FALLOFG23 = true; else delete window.__CPM_NO_FALLOFG23;
  const { m, evs } = gioca(crea, seed); const fl = evs.filter(e => e.t === 'fallo'), fg = fl.filter(e => e.daFuorigioco).length;
  const T = m.tabellino(), tot = T.home.falli + T.away.falli, att = fl.length - (fg23 ? 0 : fg);
  chk(tot === att && fl.length > 0, `partita ${seed}${fg23 ? ' (rosso FALLOFG23)' : ''}: eventi fallo ${fl.length} (fuorigioco ${fg}) · tabellino ${T.home.falli}+${T.away.falli}=${tot} (atteso ${att})`);
}
console.log(ko.length ? `\n❌ ${ko.length} controlli rossi` : '\n✅ tutto verde');
process.exit(ko.length ? 1 : 0);
