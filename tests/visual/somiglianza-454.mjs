#!/usr/bin/env node
/* [giro 454 · PO-693] GUARDIANO somiglianza-454: barba e capelli giudicati CONTRO LA FIGURINA, davanti, alla stessa scala (misura-454.mjs,
   soglie e correzioni dello strumento dichiarate li'). GLB acceso, ingresso in campo, salvataggio fixtures/save-190-s12-ovr93.json.
   Bracci: verde notte, verde giorno, rosso window.__CPM_NO_G454 (= resa del 445) di notte.
   CORPI e AMBITO del giudizio (dichiarati prima della misura finale):
     · calotte del 445 (stempiati e lunghi raccolti) — attaccatura (A), colore (C), sagoma (D), attaccatura pulita (E):
       Noah Marshall e Keith Carr (stempiati del salvataggio, attaccatura della LORO figurina); Gary Howard, Rupert Hammond e Oscar Hayes con
       taglio, colore e attaccatura delle figurine del manifest 200 (lunghi raccolti), 29 (stempiato) e 704 (lunghi raccolti) date dal banco
       (window.__CPM_FIG445, solo ?cpmtest=1).
     · barba piena e corta (guance, B): Noah Marshall, Sebastian Maxwell, Keith Thornton, Norman Bailey, Trevor Smith (barba della LORO
       figurina). Mento e baffi si misurano e si stampano ma non si giudicano: nel mento il render ha l'ombra sotto il mento che il ritratto
       (luce frontale) non ha (Jackson Burke, senza barba: 3D 0,62 contro 0,06), i baffi sono del giro 444.
     · gli altri corpi (tagli nativi, ricci, afro, rasati) si misurano e si stampano senza giudizio: fuori dall'ambito del giro (dubbio nel
       rapporto).
   SAGOMA (D) SOLO MISURA, dichiarato dopo la correzione 10 dello strumento: con occhi e bocca rilevati sul ritratto il cranio della testa
   CGTrader risulta piu' alto di quello dei ritratti su quasi tutti i corpi, nativi compresi (misura finale, notte: sommita' 3D 1,67-1,90
   contro 1,41-1,83 occhi-bocca; 6 corpi su 13 oltre 0,15):
   e' la forma della maglia, che il vincolo di licenza non permette di modificare, non lo strato dei capelli (dubbio nel rapporto).
   Un corpo non giudicato = rosso. Il rosso deve cadere su almeno meta' dei corpi giudicati, altrimenti la misura e' cieca → rosso.
   Uso: node somiglianza-454.mjs · CPM_SOLO=verde,giorno,rosso */
import { startServer, launchBrowser } from './lib/harness.mjs';
import { apriEPronti } from './misura-432.mjs';
import { conFig } from './capelli-445.mjs';
import { scatta454, analizza454, giudica454 } from './misura-454.mjs';
import fs from 'node:fs';
fs.mkdirSync('out/g454', { recursive: true });
const SOLO = (process.env.CPM_SOLO || 'verde,giorno,rosso').split(',');
export const FIG454G = { 'Gary Howard': 200, 'Rupert Hammond': 29, 'Oscar Hayes': 704 };
export const CAL454 = ['Noah Marshall', 'Keith Carr', 'Gary Howard', 'Rupert Hammond', 'Oscar Hayes'];
export const BAR454 = ['Noah Marshall', 'Sebastian Maxwell', 'Keith Thornton', 'Norman Bailey', 'Trevor Smith'];
export const ALTRI454 = ['Samuelito Vairo', 'Declan Russell', 'Jackson Burke', 'Connor Quinn'];
const cosaDi = n => (CAL454.includes(n) ? 'ACE' : '') + (BAR454.includes(n) ? 'B' : ''); /* D (sagoma) solo misura: vedi sotto */
const soloGuance = (x, ko) => ko.filter(m => !/^barba (mento|baffi)/.test(m));
async function braccio(b, port, flags, tod) {
  const { ctx, p, ok } = await apriEPronti(conFig(b, FIG454G), port, flags, tod);
  if (!ok) { await ctx.close(); return { giudicato: false, motivo: 'ingresso non raggiunto' }; }
  const righe = [];
  for (const nome of [...new Set([...CAL454, ...BAR454, ...ALTRI454])]) {
    const s = await scatta454(p, nome).catch(() => null); if (!s || !s.fig) { righe.push({ nome, giudicato: false }); continue; }
    const a = analizza454(s); const cosa = cosaDi(nome); const ko = cosa ? soloGuance(a, giudica454(a, cosa)) : null;
    if (cosa.includes('A') && !(s.cal === 'stempiato' || s.cal === 'lunghi-raccolti')) ko.push(`calotta attesa del 445, trovata ${s.cal}`);
    righe.push({ nome, giudicato: true, cosa, ko, cal: s.cal, bar: s.bar, tri: s.tri, at: a.atU && { med: a.atU.med, p90: a.atU.p90, t3: a.atU.temp3, tF: a.atU.tempF }, pulita: a.pulita && { chiazze: a.pulita.chiazze, dLtempie: a.pulita.dLtempie }, gradiniU: a.gradiniU, barba: a.barba, colore: a.colore, sagoma: a.sagoma });
  }
  await ctx.close(); return { giudicato: true, righe };
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); const lav = [];
  if (SOLO.includes('verde')) lav.push(braccio(b, port, [], 'night').then(r => ['verde', r]));
  if (SOLO.includes('giorno')) lav.push(braccio(b, port, [], 'day').then(r => ['giorno', r]));
  if (SOLO.includes('rosso')) lav.push(braccio(b, port, ['__CPM_NO_G454'], 'night').then(r => ['rosso', r]));
  const out = Object.fromEntries(await Promise.all(lav)); await b.close(); srv.close();
  fs.writeFileSync('out/g454/somiglianza-454.json', JSON.stringify(out, null, 1));
  const g = []; let rosso = false; const KO = m => { g.push('✗ ' + m); rosso = true; }, OK = m => g.push('✓ ' + m); const f2 = v => v == null ? 'n.d.' : (+v).toFixed(2);
  const riga = (br, x) => `  ${br} ${x.nome} [${x.cosa || 'solo misura'}] ${x.cal || 'nativa'}/${x.bar || '-'}: attaccatura ${f2(x.at && x.at.med)}/${f2(x.at && x.at.p90)} u, tempie ${f2(x.at && x.at.t3)} contro ${f2(x.at && x.at.tF)} · chiazze ${x.pulita && x.pulita.chiazze} · tempie L* ${x.pulita && x.pulita.dLtempie} · gradini ${x.gradiniU != null ? x.gradiniU.toFixed(3) : 'n.d.'} u · guance ${x.barba.guance.d3} contro ${x.barba.guance.fig} · ΔE capelli ${x.colore} · sommita' ${x.sagoma.top3}/${x.sagoma.topF} · larghezza ${x.sagoma.l3}/${x.sagoma.lF} · triangoli strati ${x.tri}${x.ko && x.ko.length ? ' → ' + x.ko.join(', ') : ''}`;
  for (const br of ['verde', 'giorno']) { const R = out[br]; if (!R) continue; if (!R.giudicato) { KO(`${br}: non giudicato (${R.motivo})`); continue; }
    const ng = R.righe.filter(x => !x.giudicato), giud = R.righe.filter(x => x.giudicato && x.cosa), fu = giud.filter(x => x.ko.length);
    (!ng.length ? OK : KO)(`${br}: corpi misurati ${R.righe.length - ng.length}/${R.righe.length}${ng.map(x => ' · non giudicato ' + x.nome).join('')}`);
    (!fu.length && giud.length === new Set([...CAL454, ...BAR454]).size ? OK : KO)(`${br}: somiglianza entro le soglie ${giud.length - fu.length}/${giud.length}${fu.map(x => ' · ' + x.nome + ' (' + x.ko.join(', ') + ')').join('')}`);
    for (const x of R.righe.filter(y => y.giudicato)) g.push(riga(br, x)); }
  if (out.rosso) { const R = out.rosso; if (!R.giudicato) KO(`rosso: non giudicato (${R.motivo})`); else { const B = R.righe.filter(x => x.giudicato && x.cosa), f = B.filter(x => x.ko.length);
    (B.length && f.length >= B.length / 2 ? OK : KO)(`rosso (resa del 445, __CPM_NO_G454): il difetto si vede su ${f.length}/${B.length} corpi (>= meta')${f.map(x => ' · ' + x.nome + ' (' + x.ko.slice(0, 4).join(', ') + ')').join('')}`); } }
  console.log(g.join('\n')); console.log(rosso ? '\nsomiglianza-454: ROSSO' : '\nsomiglianza-454: VERDE'); process.exit(rosso ? 1 : 0);
}
