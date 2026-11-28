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
   [giro 461 · PO-696] ESTESO CON LE TEMPIE (misura-461.mjs, soglie dichiarate li' prima di misurare: centro <= 3°, tempia <= 4° per lato,
   in gradi sopra le sopracciglia sulla testa del gioco, la figurina entra con la sua quota della fronte; camera a 20 m). Corpi: gli
   stempiati con figurina propria STEMP461 (Noah Marshall, Keith Carr; Rupert Hammond 29, Jackson Burke 37, Connor Quinn 58 dal banco:
   Jackson Burke e Connor Quinn ora hanno taglio e colore delle figurine stempiate, la loro riga del 454 resta solo misura).
   Per questi corpi il criterio A del 454 (altezza dell'attaccatura in occhi-bocca ASSOLUTI) NON si giudica piu': e' la misura che la madre
   ha smentito guardando le foto (la testa CGTrader ha il cranio piu' alto, la stessa altezza in u lascia la fronte bassa); col 461 acceso
   sta 0,29-0,39 u sopra il valore del 454 per costruzione. Si stampa. C ed E (colore, chiazze, luce delle tempie, gradini) restano giudicati.
   Bracci: + rosso461 (window.__CPM_NO_G461 = resa del 454, notte): le tempie devono cadere su almeno meta' degli stempiati.
   Uso: node somiglianza-454.mjs · CPM_SOLO=verde,giorno,rosso,rosso461 */
import { startServer, launchBrowser } from './lib/harness.mjs';
import { apriEPronti } from './misura-432.mjs';
import { conFig } from './capelli-445.mjs';
import { scatta454, analizza454, giudica454 } from './misura-454.mjs';
import { analizza461, giudica461, FIG461, STEMP461, DIST461 } from './misura-461.mjs';
import fs from 'node:fs';
fs.mkdirSync('out/g454', { recursive: true });
const SOLO = (process.env.CPM_SOLO || 'verde,giorno,rosso,rosso461').split(',');
export const FIG454G = { 'Gary Howard': 200, 'Rupert Hammond': 29, 'Oscar Hayes': 704 };
const FIG454G461 = Object.assign({}, FIG454G, FIG461); /* [giro 461] + Jackson Burke 37 e Connor Quinn 58 */
export const CAL454 = ['Noah Marshall', 'Keith Carr', 'Gary Howard', 'Rupert Hammond', 'Oscar Hayes'];
export const BAR454 = ['Noah Marshall', 'Sebastian Maxwell', 'Keith Thornton', 'Norman Bailey', 'Trevor Smith'];
export const ALTRI454 = ['Samuelito Vairo', 'Declan Russell', 'Jackson Burke', 'Connor Quinn'];
const cosaDi = (n, g461) => (CAL454.includes(n) ? (g461 && STEMP461.includes(n) ? 'CE' : 'ACE') : '') + (BAR454.includes(n) ? 'B' : ''); /* [giro 461] stempiati: A → tempie 461 */ /* D (sagoma) solo misura: vedi sotto */
const soloGuance = (x, ko) => ko.filter(m => !/^barba (mento|baffi)/.test(m));
async function braccio(b, port, flags, tod) {
  const g461 = !flags.includes('__CPM_NO_G461') && !flags.includes('__CPM_NO_G454');
  const { ctx, p, ok } = await apriEPronti(conFig(b, FIG454G461), port, flags, tod);
  if (!ok) { await ctx.close(); return { giudicato: false, motivo: 'ingresso non raggiunto' }; }
  const righe = [];
  for (const nome of [...new Set([...CAL454, ...BAR454, ...ALTRI454])]) {
    const s = await scatta454(p, nome).catch(() => null); if (!s || !s.fig) { righe.push({ nome, giudicato: false }); continue; }
    const a = analizza454(s); const cosa = cosaDi(nome, g461); const ko = cosa ? soloGuance(a, giudica454(a, cosa)) : null;
    if ((cosa.includes('A') || cosa.includes('E')) && CAL454.includes(nome) && !(s.cal === 'stempiato' || s.cal === 'lunghi-raccolti')) ko.push(`calotta attesa del 445, trovata ${s.cal}`);
    let t461 = null; if (STEMP461.includes(nome)) { const s2 = await scatta454(p, nome, DIST461).catch(() => null); const a2 = s2 && s2.fig ? analizza461(s2) : null; const k2 = giudica461(a2); t461 = { ko: k2, g: a2 && a2.gradi ? { c3: a2.gradi.c3, cF: a2.gradi.cF, s3: a2.gradi.s3, sF: a2.gradi.sF, d3: a2.gradi.d3, dF: a2.gradi.dF } : null, cal: s2 && s2.cal }; if (g461 && ko) ko.push(...k2.map(m => 'tempie 461: ' + m)); }
    righe.push({ nome, giudicato: true, cosa, ko, t461, cal: s.cal, bar: s.bar, tri: s.tri, at: a.atU && { med: a.atU.med, p90: a.atU.p90, t3: a.atU.temp3, tF: a.atU.tempF }, pulita: a.pulita && { chiazze: a.pulita.chiazze, dLtempie: a.pulita.dLtempie }, gradiniU: a.gradiniU, barba: a.barba, colore: a.colore, sagoma: a.sagoma });
  }
  await ctx.close(); return { giudicato: true, righe };
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); const lav = [];
  if (SOLO.includes('verde')) lav.push(braccio(b, port, [], 'night').then(r => ['verde', r]));
  if (SOLO.includes('giorno')) lav.push(braccio(b, port, [], 'day').then(r => ['giorno', r]));
  if (SOLO.includes('rosso')) lav.push(braccio(b, port, ['__CPM_NO_G454'], 'night').then(r => ['rosso', r]));
  if (SOLO.includes('rosso461')) lav.push(braccio(b, port, ['__CPM_NO_G461'], 'night').then(r => ['rosso461', r]));
  const out = Object.fromEntries(await Promise.all(lav)); await b.close(); srv.close();
  fs.writeFileSync('out/g454/somiglianza-454.json', JSON.stringify(out, null, 1));
  const g = []; let rosso = false; const KO = m => { g.push('✗ ' + m); rosso = true; }, OK = m => g.push('✓ ' + m); const f2 = v => v == null ? 'n.d.' : (+v).toFixed(2);
  const riga = (br, x) => `  ${br} ${x.nome} [${x.cosa || 'solo misura'}] ${x.cal || 'nativa'}/${x.bar || '-'}: attaccatura ${f2(x.at && x.at.med)}/${f2(x.at && x.at.p90)} u, tempie ${f2(x.at && x.at.t3)} contro ${f2(x.at && x.at.tF)} · chiazze ${x.pulita && x.pulita.chiazze} · tempie L* ${x.pulita && x.pulita.dLtempie} · gradini ${x.gradiniU != null ? x.gradiniU.toFixed(3) : 'n.d.'} u · guance ${x.barba.guance.d3} contro ${x.barba.guance.fig} · ΔE capelli ${x.colore} · sommita' ${x.sagoma.top3}/${x.sagoma.topF} · larghezza ${x.sagoma.l3}/${x.sagoma.lF} · triangoli strati ${x.tri}${x.t461 && x.t461.g ? ` · TEMPIE 461 centro ${x.t461.g.c3}°/${x.t461.g.cF}° tempie ${x.t461.g.s3}°/${x.t461.g.d3}° contro ${x.t461.g.sF}°/${x.t461.g.dF}°` : ''}${x.ko && x.ko.length ? ' → ' + x.ko.join(', ') : ''}`;
  for (const br of ['verde', 'giorno']) { const R = out[br]; if (!R) continue; if (!R.giudicato) { KO(`${br}: non giudicato (${R.motivo})`); continue; }
    const ng = R.righe.filter(x => !x.giudicato), giud = R.righe.filter(x => x.giudicato && x.cosa), fu = giud.filter(x => x.ko.length);
    (!ng.length ? OK : KO)(`${br}: corpi misurati ${R.righe.length - ng.length}/${R.righe.length}${ng.map(x => ' · non giudicato ' + x.nome).join('')}`);
    { const st = R.righe.filter(x => STEMP461.includes(x.nome)); (st.length === STEMP461.length && st.every(x => x.t461 && x.t461.g && !x.t461.ko.length) ? OK : KO)(`${br}: tempie 461 entro le soglie ${st.filter(x => x.t461 && x.t461.g && !x.t461.ko.length).length}/${STEMP461.length}${st.filter(x => !(x.t461 && x.t461.g && !x.t461.ko.length)).map(x => ' · ' + x.nome + ' (' + (x.t461 ? x.t461.ko.join(', ') : 'non giudicato') + ')').join('')}`); }
    (!fu.length && giud.length === new Set([...CAL454, ...BAR454]).size ? OK : KO)(`${br}: somiglianza entro le soglie ${giud.length - fu.length}/${giud.length}${fu.map(x => ' · ' + x.nome + ' (' + x.ko.join(', ') + ')').join('')}`);
    for (const x of R.righe.filter(y => y.giudicato)) g.push(riga(br, x)); }
  if (out.rosso) { const R = out.rosso; if (!R.giudicato) KO(`rosso: non giudicato (${R.motivo})`); else { const B = R.righe.filter(x => x.giudicato && x.cosa), f = B.filter(x => x.ko.length);
    (B.length && f.length >= B.length / 2 ? OK : KO)(`rosso (resa del 445, __CPM_NO_G454): il difetto si vede su ${f.length}/${B.length} corpi (>= meta')${f.map(x => ' · ' + x.nome + ' (' + x.ko.slice(0, 4).join(', ') + ')').join('')}`); } }
  if (out.rosso461) { const R = out.rosso461; if (!R.giudicato) KO(`rosso461: non giudicato (${R.motivo})`); else { const st = R.righe.filter(x => STEMP461.includes(x.nome)), f = st.filter(x => x.t461 && x.t461.ko.length); (st.length === STEMP461.length && f.length >= st.length / 2 ? OK : KO)(`rosso461 (resa del 454, __CPM_NO_G461): le tempie cadono su ${f.length}/${st.length} stempiati (>= meta')${f.map(x => ' · ' + x.nome + ' (' + x.t461.ko.slice(0, 3).join(', ') + ')').join('')}`); } }
  console.log(g.join('\n')); console.log(rosso ? '\nsomiglianza-454: ROSSO' : '\nsomiglianza-454: VERDE'); process.exit(rosso ? 1 : 0);
}
