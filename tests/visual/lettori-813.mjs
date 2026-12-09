#!/usr/bin/env node
/* [giro 813 PO-1001] I lettori di matchPlayersRef nella logica del tick leggono i ventuno del MOTORE (`_mp813` in src/15).
   Lo specchio `matchPlayersRef` lo scrivono aggiornamenti dentro la funzione di setMatchPlayers (motore 870, scena 23, pressing 84):
   chi lo legge nel tick trova le posizioni di un istante che dipende da quando React esegue quella funzione (giro 699/756 per npd).
   MISURATO (sonda misura-813, 17 partite da 45-90', motore acceso): dei 25 lettori di logica ne vengono chiamati 3
   (preludio219, n555, rcv860); n555 trova lo specchio 0,41 indietro al 23' di «Marco Bellandi» e da li' la partita cambia;
   preludio219 7,07 al 78' di «Livio Corradini».
   STATICO (~1 s): A · i 25 lettori passano da _mp813 (una volta ciascuno) · B · _mp813 rende lo specchio solo col rosso.
     Rosso statico CPM_NO_G813=1: lo stesso controllo sul testo con i lettori rimessi sullo specchio deve cadere.
   PARTITE (~2 min): «Marco Bellandi» fino al 30', quattro pagine in parallelo: verde 1x e 2x, rosso (__CPM_NO_G813) 1x e 2x.
     VERDE: il testimone ha visto lo specchio diverso dal motore almeno una volta su una delle due pagine (se no «non giudicato» =
            rosso), nessun lettore ha usato una posizione diversa dal motore (fuori 0), libro mastro identico a 1x e 2x.
     ROSSO: almeno una lettura ha usato lo specchio diverso dal motore (fuori >= 1) su una delle due pagine, oppure i due libri
            mastri del rosso sono diversi fra loro. ⚠️ Lo specchio indietro NON c'e' su ogni pagina: nel primo giro del ci-runner una
            pagina rossa l'ha trovato allineato (0 su 1) e la sua partita era uguale al verde, mentre 5 pagine su 6 della sonda lo
            trovavano 0,41 indietro e la partita cambiava dal 25'. E' il difetto stesso (dipende dalla pagina), per questo due pagine.
   Uso: node lettori-813.mjs   (CPM_SOLO813=statico salta le partite) */
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const D = path.dirname(new URL(import.meta.url).pathname); const ROSSO = process.env.CPM_NO_G813 === '1';
/* [giro 830 PO-1060] dei 25 lettori del 813 ne restano 4: gli altri 21 non girano MAI col motore acceso (misura-830: 8 partite col motore acceso,
   77 scene del banco; col motore spento, rosso __CPM_NO870, girano e leggono lo specchio com'e', identici a prima) e tornano a leggere
   matchPlayersRef diretto. Chi ne riporta uno sotto _mp813 deve prima misurare che col motore acceso giri (npm run misura-830). */
const SITI = ['preludio219', 'rcv860', 'n555', 'cw642'];
const MORTI830 = ['decidi715', 'ms711', 'mpA', 'mpO', 'gkO', 'cat551a', 'run750', 'att847', 'geo856', 'ct750a', 'ct750b', 'ct750c', 'cat551b', 'lazy730', 'n639', 'npdN', 'qd642', 'c641', 'por_A', 'qh', 'por_T'];
let src = fs.readFileSync(path.join(D, '../../src/15-live-match.jsx'), 'utf8');
if (process.env.CPM_NO_G830 === '1') src += "\n_mp813('n639')";
if (ROSSO) src = src.replace(/\(_mp813\('[A-Za-z0-9_]+'\)\|\|\[\]\)/g, '(matchPlayersRef.current||[])');
const esiti = [];
const mancano = SITI.filter(t => src.split(`_mp813('${t}')`).length !== 2);
esiti.push({ nome: `A i ${SITI.length} lettori vivi del tick passano da _mp813`, ok: mancano.length === 0, info: mancano.length ? 'sullo specchio: ' + mancano.join(', ') : 'tutti' });
esiti.push({ nome: 'B _mp813 rende lo specchio solo col rosso', ok: /const _mp813=\(sito\)=>\{[^\n]*const _no=!!\(_w&&_w\.__CPM_NO_G813\);[^\n]*return _no\?R:P;/.test(src) && /x:\+q\.x\.toFixed\(2\),y:\+q\.y\.toFixed\(2\)/.test(src), info: 'motore._g, arrotondamento di stato()' });
const vivi830 = MORTI830.filter(t => src.includes(`_mp813('${t}')`));
esiti.push({ nome: `C i ${MORTI830.length} lettori morti col motore acceso leggono lo specchio diretto (non passano da _mp813)`, ok: vivi830.length === 0 && (src.match(/_mp813\('/g) || []).length === SITI.length, info: vivi830.length ? 'tornati sotto _mp813: ' + vivi830.join(', ') : `${SITI.length} soli _mp813('...') nel file` });
const statico = esiti.every(e => e.ok);
for (const e of esiti) console.log(`${e.ok ? '✅' : '❌'} ${e.nome} — ${e.info}`);
if (ROSSO || process.env.CPM_SOLO813 === 'statico') {
  console.log(`${ROSSO ? 'STATICO, BRACCIO ROSSO (CPM_NO_G813=1, lettori sullo specchio)' : 'STATICO'} → ${statico ? 'VERDE' : 'ROSSO'}`); process.exit(statico ? 0 : 1);
}
const { apriCarriera166, apriPrompt166, gioca166, seq166 } = await import(pathToFileURL(path.join(D, 'lib/partita-166.mjs')).href);
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const MIN = +(process.env.CPM_MIN813 || 30), NOME = process.env.CPM_NOME813 || 'Marco Bellandi';
async function pagina(rosso, vel) {
  const init = rosso ? { __CPM_MP813ON: 1, __CPM_NO_G813: 1 } : { __CPM_MP813ON: 1 };
  const o = await apriCarriera166({ init, nome: NOME, vel });
  try { await apriPrompt166(o.page); const g = await gioca166(o.page, 'intera', { fermaAlMinuto: MIN, tetto: 300000 });
    const W = await o.page.evaluate(() => (window.__CPM_MP813 && window.__CPM_MP813.siti) || {});
    const tot = k => Object.values(W).reduce((a, s) => a + (s[k] | 0), 0);
    return { seq: seq166(g.ev).filter(e => (e.min | 0) < MIN), minMax: g.minMax, errs: o.errs.length, n: tot('n'), div: tot('div'), fuori: tot('fuori'), siti: Object.fromEntries(Object.entries(W).map(([k, s]) => [k, `${s.n}/${s.div}/${s.fuori}`])) };
  } finally { await o.b.close().catch(() => {}); o.srv.close(); }
}
const prima = (a, b) => { const n = Math.min(a.length, b.length); for (let k = 0; k < n; k++) if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) return { k, min: a[k].min }; return a.length === b.length ? null : { k: n, min: '-' }; };
const t0 = Date.now(); const colpe = []; if (!statico) colpe.push('statico rosso');
const [V1, V2, R1, R2] = await Promise.all([pagina(false, '1'), pagina(false, '2'), pagina(true, '1'), pagina(true, '2')]);
for (const [l, P] of [['verde 1x', V1], ['verde 2x', V2], ['rosso 1x', R1], ['rosso 2x', R2]]) console.log(`${l}: min ${P.minMax} · voci ${P.seq.length} · letture ${P.n} · specchio diverso ${P.div} · usato diverso ${P.fuori} · siti n/div/fuori ${JSON.stringify(P.siti)} · errori ${P.errs}`);
if ([V1, V2, R1, R2].some(P => P.minMax < MIN)) colpe.push(`partita non arrivata al ${MIN}' (${[V1, V2, R1, R2].map(P => P.minMax).join('/')})`);
if (!V1.div && !V2.div) colpe.push('verde non giudicato: il testimone non ha mai visto lo specchio diverso dal motore');
if (V1.fuori || V2.fuori) colpe.push(`verde: ${V1.fuori + V2.fuori} letture hanno usato lo specchio diverso dal motore`);
const dV = prima(V1.seq, V2.seq); if (dV) colpe.push(`verde: libro mastro diverso fra 1x e 2x alla voce ${dV.k} (${dV.min}')`);
const errs = V1.errs + V2.errs + R1.errs + R2.errs; if (errs) colpe.push(`${errs} errori di pagina`);
const dRR = prima(R1.seq, R2.seq);
if (!R1.fuori && !R2.fuori && !dRR) colpe.push('rosso: nessuna lettura ha usato lo specchio diverso dal motore e le due pagine rosse sono uguali — il guardiano e\' cieco');
const dR = prima(V1.seq, R1.seq);
console.log(`MISURA — verde: specchio diverso ${V1.div}, usato 0 atteso → ${V1.fuori}; 1x=2x ${dV ? 'NO' : 'si'} · rosso: usato diverso ${R1.fuori}+${R2.fuori}, rosso 1x=2x ${dRR ? `NO (voce ${dRR.k}, ${dRR.min}')` : 'si'} · verde contro rosso: ${dR ? `prima voce diversa ${dR.k} (${dR.min}')` : 'identici'} · ${((Date.now() - t0) / 1000) | 0} s`);
if (colpe.length) { console.log('❌ lettori-813 ROSSO\n  - ' + colpe.join('\n  - ')); process.exit(1); }
console.log('✅ lettori-813 VERDE — statico 2/2 · i lettori del tick usano il motore · 1x = 2x · il rosso (specchio) cade');
