#!/usr/bin/env node
/* ============================================================================
   giro-671.mjs — IL TRENINO DEL GIRO AL PUSH (giro 671, PO-865)

   Decisione PO del 6/12 alle 00:35 (scheda della valutazione «GitHub Actions e token»): «Il giro pusha, GitHub giudica».
   Al push del ramo di un giro (sviluppo/** o claude/**) parte un TRENINO PICCOLO (.github/workflows/trenino-giro-671.yml):
     - guardiani: le righe della MAPPA toccate dal giro + le 17 sentinelle (stessa scelta del giro 317, tools/trenino-317.mjs),
       con base = antenato comune fra il ramo e la punta di main (il giro nasce da main, non dall'ultimo rilascio);
     - se il giro tocca un file che nessuna riga copre NON si gira la mappa intera (su 4 macchine sarebbero ore): si girano le
       righe toccate + le sentinelle e i file scoperti si dichiarano «non giudicati» (= rosso: li giudica il treno grande di notte);
     - concorrenza PER RAMO (un push nuovo dello stesso giro annulla la corsa vecchia), al massimo 4 macchine per corsa;
     - POSTI: le 20 macchine dell'account lasciano sempre fuori 2 posti (deploy + custode/sveglia, regola del giro 514 in
       deploy-326). Il piano conta le macchine gia' prese dalle altre corse attive e prende min(4, 18 − occupate). Zero posti →
       non gira niente e lo dice (tutti «non giudicati», si rilancia a mano con «Run workflow»). Il treno conta per il suo tetto 18
       finche' e' in corsa, un altro trenino di giro conta 4 (prudente: puo' essere ancora nel piano).
     - ESITO leggibile con UNA chiamata:  gh api repos/<repo>/commits/<sha>/statuses
       uno stato per guardiano (contesto «giro/<guardiano>»): verde → success · rosso nuovo → failure · rosso noto (in
       docs/governo/ROSSI-DICHIARATI.json di MAIN) → success con «rosso noto» · non giudicato → failure (vale come rosso);
       piu' lo stato riassuntivo «trenino-giro» (success solo senza rossi nuovi, senza non giudicati e senza file scoperti).
   Nessun tag, nessuna scrittura nel repository (contents: read): il passo del rilascio resta del treno.

   Comandi:
     piano  [--sha S] [--uscita f.json]       → scelta + posti + obiettivo; in Actions scrive elenco=, paralleli=, obiettivo_s=, scoperti=
     stati  --esito esito-treno.json --scelta f.json [--sha S] [--prova]   → scrive gli stati del commit (--prova: solo stampa)

   [giro 731, PO-875 — decisione PO 8/12 07:44 «Seconda corsa sullo stesso commit»] I guardiani oltre la capacita' (rimandati) li
   gioca una SECONDA CORSA dello stesso workflow (avvio da solo, workflow_dispatch fase=rimandati, sha=<commit>): scelta uguale,
   meno i guardiani gia' giudicati sul commit (stati giro/<g> diversi da «NON GIUDICATO»), su min(14, 18 − occupate) macchine
   (14 = 18 − 4: resta sempre posto per un trenino di giro). Se ne restano, riparte da sola (ondata 2, 3, 4) finche' ogni ondata
   giudica qualcosa; mai oltre ONDATE_731. Il riassunto «trenino-giro» conta TUTTI gli stati del commit (prima corsa + ondate).
   Commit superato (il ramo ha una punta nuova) → l'ondata non gioca niente. Rosso: CPM_NO_G731=1 (= 671: nessuna seconda corsa).

   Rosso del guardiano (tests/visual/giro-671.mjs): CPM_NO_G671=1 = il trenino del giro 317 portato pari pari sui giri
   (posti ignorati: sempre il tetto; non giudicato e rosso noto scritti come verdi; file scoperti taciuti).
   ============================================================================ */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT_DEF = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const NO671 = () => process.env.CPM_NO_G671 === '1';
export const TETTO_671 = 4, MACCHINE_671 = 20, RISERVA_671 = 2;/* = deploy-326 sezione C (giro 514): fuori dal treno 2 macchine */
export const TETTO_TRENO_671 = 18;/* = TETTO_GRANDE / TETTO_TRENINO di tests/visual/ci-treno-308.mjs (il guardiano lo controlla) */
export const WF_TRENO = '.github/workflows/verifica-guardiani.yml', WF_GIRO = '.github/workflows/trenino-giro-671.yml';
export const RAMI_671 = ['sviluppo/**', 'claude/**'];
export const NO731 = () => process.env.CPM_NO_G731 === '1';
export const TETTO_RIM_731 = 14, ONDATE_731 = 4;/* [giro 731] seconda corsa: 18 − 4 (un trenino di giro trova sempre posto); al massimo 4 ondate */
export const RUN_NAME_RIM_731 = 'Trenino del giro: rimandati';/* run-name della seconda corsa: e' cosi' che le altre corse la contano 14 */
export const corsaRimandati731 = r => !NO731() && String((r && (r.titolo || r.display_title)) || '').startsWith(RUN_NAME_RIM_731);

/** Macchine prese dalle ALTRE corse attive. runs = [{ path, jobs: [{ status, name }] }] (status GitHub: queued|in_progress|completed|waiting...). */
export function occupate671(runs) {
  let n = 0;
  for (const r of runs || []) {
    const vivi = (r.jobs || []).filter(j => j.status !== 'completed').length;
    if (r.path === WF_TRENO) n += NO671() ? Math.min(vivi, TETTO_TRENO_671) : TETTO_TRENO_671;/* il treno prende il suo tetto appena esce dal piano */
    else if (r.path === WF_GIRO) n += NO671() ? Math.min(vivi, TETTO_671) : corsaRimandati731(r) ? TETTO_RIM_731 : TETTO_671;
    else n += vivi;
  }
  return n;
}
/** Posti per le parti di questo trenino: mai oltre il tetto, mai dentro i 2 posti riservati. */
export function posti671(occupate) {
  if (NO671()) return TETTO_671;
  return Math.max(0, Math.min(TETTO_671, MACCHINE_671 - RISERVA_671 - occupate));
}
/** [giro 731] Posti della seconda corsa (rimandati): le macchine libere, mai oltre 14, mai dentro i 2 riservati. */
export function posti731(occupate) {
  if (NO731()) return 0;
  return Math.max(0, Math.min(TETTO_RIM_731, MACCHINE_671 - RISERVA_671 - occupate));
}
/** [giro 731] Ultimo stato per contesto (l'API li da' dal piu' recente). */
export function ultimiStati731(statuses) {
  const m = new Map(); for (const x of statuses || []) if (x && x.context && !m.has(x.context)) m.set(x.context, x); return [...m.values()];
}
/** [giro 731] Classe di uno stato giro/<g> gia' scritto (dalla descrizione di STATI). */
export function classeDaStato731(x) {
  const d = String(x.description || '');
  if (/^NON GIUDICATO/.test(d)) return 'non_giudicato';
  if (x.state === 'success') return /rosso noto/.test(d) ? 'rosso_noto' : 'verde';
  return /ROSSO nuovo/.test(d) ? 'rosso_nuovo' : 'non_giudicato';
}
/** [giro 731] Guardiani gia' giudicati sul commit (verde, rosso nuovo o noto): la seconda corsa non li rifa'. */
export function giudicati731(statuses) {
  const g = new Set(); if (NO731()) return g;
  for (const x of ultimiStati731(statuses)) {
    if (!x.context.startsWith('giro/') || ['giro/rimandati-al-treno-grande', 'giro/file-non-coperti'].includes(x.context)) continue;
    if (classeDaStato731(x) !== 'non_giudicato') g.add(x.context.slice(5));
  }
  return g;
}
/** [giro 731] Riparte un'altra ondata? prima corsa con rimandati → si'; ondata che ha giudicato qualcosa e ne lascia → si' (fino a ONDATE). */
export function prossima731({ fase, ondata, rimandati, giudicatiOra, superato }) {
  if (NO731() || superato || !(rimandati > 0)) return { rilancia: false };
  if (fase !== 'rimandati') return { rilancia: true, ondata: 1 };
  if (!(giudicatiOra > 0)) return { rilancia: false, motivo: 'nessun guardiano giudicato in questa ondata (nessun posto?): rilanciare a mano' };
  if (ondata >= ONDATE_731) return { rilancia: false, motivo: `raggiunte ${ONDATE_731} ondate: rilanciare a mano` };
  return { rilancia: true, ondata: ondata + 1 };
}
/** Obiettivo di una parte: parti tante quanti i posti (un'ondata sola), mai sotto 10 minuti. */
export function obiettivo671(nomi, durate, posti) {
  const s = nomi.map(n => (durate && durate[n] && durate[n].s) || 300), tot = s.reduce((a, b) => a + b, 0);
  return Math.max(600, Math.max(...s, 0), Math.ceil(tot / Math.max(1, posti)));
}
/** Guardiani del giro dalla scelta del giro 317: trenino → i suoi; completo (file scoperti, o piu' lento della mappa) → le righe toccate
 *  + le sentinelle (la mappa intera su 4 macchine durerebbe ore: i file scoperti restano «non giudicati»). */
export function guardianiGiro671(s, scripts, fuori = () => false) {
  if (s.tipo === 'trenino') return s.guardiani;
  if (NO671()) return null;/* 317 pari pari: mappa intera (elenco vuoto = ci-treno-308 piano gira tutta la mappa) */
  const toccate = [...new Set(Object.values(s.perFile || {}).filter(Array.isArray).flat())];
  return [...new Set([...toccate, ...(s.sentinelle || [])])].filter(n => scripts && scripts[n] && !fuori(n));
}
/** CAPACITA' (misurata sulla mappa vera: un giro su src/12 sceglie 175 guardiani, ~1.315 min di banco, ~9 ore su 4 macchine).
 *  Un trenino di giro gioca al massimo CAPACITA_671 s di banco per macchina (60 min di banco ≈ 100 min di runner, misurato 1,7× nel
 *  giro 303: dentro il bilancio di 110 min della parte). Ordine: 1) i guardiani del giro (script e file di tests/visual, tools, package.json,
 *  ci-runner toccati), 2) le sentinelle, 3) gli altri delle righe toccate dal piu' corto. Quelli che non ci stanno sono RIMANDATI al treno
 *  grande e dichiarati «non giudicati» (= rosso). */
export const CAPACITA_671 = 3600;
export function taglia671(s, guardiani, durate, posti) {
  const dur = n => (durate && durate[n] && durate[n].s) || 300;
  if (NO671() || !guardiani) return { gioca: guardiani, rimandati: [] };
  const propri = new Set(Object.entries(s.perFile || {}).filter(([f, l]) => Array.isArray(l) && !f.startsWith('src/') && f !== 'CARRIER-MANAGER-AV.html').flatMap(([, l]) => l));
  const sent = new Set(s.sentinelle || []);
  const rango = n => propri.has(n) ? 0 : sent.has(n) ? 1 : 2;
  const ord = [...guardiani].sort((a, b) => rango(a) - rango(b) || (rango(a) === 2 ? dur(a) - dur(b) : 0) || (a < b ? -1 : 1));
  const cap = Math.max(1, posti) * CAPACITA_671, gioca = [], rimandati = []; let tot = 0;
  for (const n of ord) { if (rango(n) < 2 || tot + dur(n) <= cap) { gioca.push(n); tot += dur(n); } else rimandati.push(n); }
  return { gioca: guardiani.filter(n => gioca.includes(n)), rimandati, banco_s: tot, capacita_s: cap };
}
const STATI = {
  verde: ['success', 'verde'],
  rosso_nuovo: ['failure', 'ROSSO nuovo'],
  rosso_noto: ['success', 'rosso noto (ROSSI-DICHIARATI di main)'],
  rosso_noto_runner: ['success', 'rosso noto del runner (ROSSI-DICHIARATI di main)'],
  non_giudicato: ['failure', 'NON GIUDICATO (vale come rosso)'],
};
/** Stati del commit da esito-treno.json (ci-treno-308 riunisci) + scelta del piano. */
export function statiDaEsito(esito, scelta) {
  const out = [], per = (esito && esito.per_guardiano) || {};
  const attesi = (scelta && scelta.guardiani) || Object.keys(per);
  for (const g of [...new Set([...attesi, ...Object.keys(per)])]) {
    let classe = per[g] ? per[g].classe : 'non_giudicato';/* scelto ma senza riga: la parte non e' arrivata */
    if (NO671() && classe !== 'rosso_nuovo') classe = 'verde';
    const [state, d] = STATI[classe] || STATI.non_giudicato;
    out.push({ context: `giro/${g}`, state, description: `${d}${per[g] && per[g].s ? ` · ${per[g].s} s` : ''}`.slice(0, 140), classe });
  }
  const conta = c => out.filter(x => x.classe === c).length;
  const scop = (scelta && scelta.scoperti) || [];
  if (scop.length && !NO671()) out.push({ context: 'giro/file-non-coperti', state: 'failure', classe: 'non_giudicato',
    description: `NON GIUDICATI ${scop.length} file senza riga di mappa (li giudica il treno grande): ${scop.join(', ')}`.slice(0, 140) });
  const rim = (scelta && scelta.rimandati) || [], seconda = !NO731() && scelta && scelta.fase === 'rimandati';
  if (rim.length && !NO671()) out.push({ context: 'giro/rimandati-al-treno-grande', state: 'failure', classe: 'non_giudicato',
    description: `NON GIUDICATI ${rim.length} guardiani oltre la capacita'${NO731() ? '' : seconda ? ` dopo l'ondata ${scelta.ondata || 1}` : ' (li gioca la seconda corsa)'}: ${rim.join(' ')}`.slice(0, 140) });
  else if (seconda) out.push({ context: 'giro/rimandati-al-treno-grande', state: 'success', classe: 'chiuso',
    description: `tutti giudicati dalla seconda corsa (ondata ${scelta.ondata || 1})`.slice(0, 140) });
  const motivoPosti = scelta && scelta.posti === 0 && (NO731() || (scelta.guardiani || []).length) ?/* [giro 731] niente da giocare non e' «nessun posto» */ ' · nessun posto libero (treno in corsa): rilanciare a mano' : '';
  let rossi = conta('rosso_nuovo'), ng = out.filter(x => x.classe === 'non_giudicato').length;
  if (seconda && Array.isArray(scelta.prima)) {/* [giro 731] il riassunto conta il commit intero: stati gia' scritti + questa ondata */
    const nuovi = new Set(out.map(x => x.context)), tutti = [...out.filter(x => x.context.startsWith('giro/')),
      ...ultimiStati731(scelta.prima).filter(x => x.context.startsWith('giro/') && !nuovi.has(x.context)).map(x => ({ ...x, classe: x.context === 'giro/rimandati-al-treno-grande' ? 'chiuso' : classeDaStato731(x) }))];
    const c = k => tutti.filter(x => x.classe === k).length;
    rossi = c('rosso_nuovo'); ng = tutti.filter(x => x.classe === 'non_giudicato').length;
    out.push({ context: 'trenino-giro', state: rossi || ng ? 'failure' : 'success', classe: 'riassunto',
      description: `${c('verde')} verdi · ${rossi} rossi nuovi · ${ng} non giudicati · ${c('rosso_noto')} rossi noti (prima corsa + ondata ${scelta.ondata || 1})${motivoPosti}`.slice(0, 140) });
    return out;
  }
  out.push({ context: 'trenino-giro', state: rossi || ng ? 'failure' : 'success', classe: 'riassunto',
    description: `${conta('verde')} verdi · ${rossi} rossi nuovi · ${ng} non giudicati · ${conta('rosso_noto') + conta('rosso_noto_runner')} rossi noti${motivoPosti}`.slice(0, 140) });
  return out;
}

/* ---------------------------------------------------------------- comandi */
function args() { const a = process.argv.slice(3), o = {}; for (let i = 0; i < a.length; i++) if (a[i].startsWith('--')) { const k = a[i].slice(2); o[k] = a[i + 1] && !a[i + 1].startsWith('--') ? a[++i] : true; } return o; }
const out = (k, v) => { if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `${k}=${v}\n`); };
const riassunto = t => { if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, t + '\n'); };
async function corseAttive() {
  const tok = process.env.GH_TOKEN || process.env.GITHUB_TOKEN, repo = process.env.GITHUB_REPOSITORY, mia = String(process.env.GITHUB_RUN_ID || '');
  if (!tok || !repo) return null;
  const api = process.env.GITHUB_API_URL || 'https://api.github.com';
  const H = { Authorization: `Bearer ${tok}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
  const runs = [];
  for (const st of ['in_progress', 'queued']) {
    const r = await fetch(`${api}/repos/${repo}/actions/runs?status=${st}&per_page=100`, { headers: H });
    if (!r.ok) throw new Error(`corse ${st}: ${r.status}`);
    for (const x of (await r.json()).workflow_runs || []) if (String(x.id) !== mia && !runs.some(y => y.id === x.id)) runs.push(x);
  }
  for (const x of runs) {
    const r = await fetch(`${api}/repos/${repo}/actions/runs/${x.id}/jobs?filter=latest&per_page=100`, { headers: H });
    x.jobs = r.ok ? ((await r.json()).jobs || []).map(j => ({ status: j.status, name: j.name })) : [{ status: 'in_progress', name: '?' }];
  }
  return runs.map(x => ({ id: x.id, path: x.path, nome: x.name, titolo: x.display_title, ramo: x.head_branch, jobs: x.jobs }));
}
/** [giro 731] Stati gia' scritti sul commit (tutte le pagine; dal piu' recente). null senza token. */
async function statiCommit(sha) {
  const tok = process.env.GH_TOKEN || process.env.GITHUB_TOKEN, repo = process.env.GITHUB_REPOSITORY;
  if (!tok || !repo) return null;
  const api = process.env.GITHUB_API_URL || 'https://api.github.com', tutti = [];
  const H = { Authorization: `Bearer ${tok}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
  for (let pg = 1; pg <= 30; pg++) {
    const r = await fetch(`${api}/repos/${repo}/commits/${sha}/statuses?per_page=100&page=${pg}`, { headers: H });
    if (!r.ok) throw new Error(`stati del commit: ${r.status}`);
    const a = await r.json(); tutti.push(...a.map(x => ({ context: x.context, state: x.state, description: x.description }))); if (a.length < 100) break;
  }
  return tutti;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const cmd = process.argv[2], o = args(), cwd = path.resolve(o.cwd || ROOT_DEF);
  try {
    if (cmd === 'piano') {
      const T = await import(path.join(ROOT_DEF, 'tools/trenino-317.mjs'));
      const punta = process.env.GITHUB_SHA || execFileSync('git', ['rev-parse', 'HEAD'], { cwd, encoding: 'utf8' }).trim();
      const sha = o.sha || punta, fase = !NO731() && o.fase === 'rimandati' ? 'rimandati' : 'prima', ondata = Math.max(1, +o.ondata || 1);
      const superato = fase === 'rimandati' && sha !== punta;/* [giro 731] il ramo ha una punta nuova: la sua prima corsa la giudica */
      let base = 'origin/main';
      try { execFileSync('git', ['rev-parse', '-q', '--verify', 'refs/remotes/origin/main'], { cwd, stdio: 'ignore' }); } catch { base = 'main'; }
      const s = T.sceltaDaGit(cwd, sha, base);
      /* completo (file scoperti, o trenino piu' lento della mappa): sul giro si girano comunque le righe toccate + sentinelle */
      const scripts = JSON.parse(fs.readFileSync(path.join(cwd, 'tests/visual/package.json'), 'utf8')).scripts || {};
      let guardiani = guardianiGiro671(s, scripts, T.fuoriTreno360) || [], giaGiudicati = 0, errStati = null, prima = null;
      if (fase === 'rimandati') {/* [giro 731] la stessa scelta, meno i guardiani gia' giudicati sul commit */
        try { prima = await statiCommit(sha); } catch (e) { errStati = e.message; }
        if (!prima) guardiani = []; else { const gg = giudicati731(prima); giaGiudicati = gg.size; guardiani = guardiani.filter(n => !gg.has(n)); }
        if (superato) guardiani = [];
      }
      let durate = {}; try { durate = JSON.parse(fs.readFileSync(path.join(cwd, 'docs/governo/DURATE-GUARDIANI.json'), 'utf8')).voci || {}; } catch {}
      let runs = null, errPosti = null;
      try { runs = await corseAttive(); } catch (e) { errPosti = e.message; }
      const occ = runs ? occupate671(runs) : 0;
      const posti = fase === 'rimandati' ? (superato || !guardiani.length ? 0 : runs ? posti731(occ) : 1)
        : runs || NO671() ? posti671(occ) : 1;/* senza elenco delle corse: una macchina sola, prudente */
      const tg = taglia671(s, guardiani, durate, posti), gioca = tg.gioca || [];
      const obiettivo = obiettivo671(gioca, durate, Math.max(1, posti));
      const scelta = { sha, base: s.base, tipo317: s.tipo, motivo317: s.motivo, guardiani: gioca, rimandati: tg.rimandati, banco_s: tg.banco_s, capacita_s: tg.capacita_s, scoperti: NO671() ? [] : s.scoperti || [], toccati: s.toccati,
        fase, ondata, superato, gia_giudicati: giaGiudicati, errore_stati: errStati, prima: fase === 'rimandati' ? prima : undefined,
        posti, occupate: occ, corse_attive: (runs || []).map(r => `${r.nome} (${r.ramo}): ${r.jobs.filter(j => j.status !== 'completed').length} job vivi`), errore_posti: errPosti, obiettivo_s: obiettivo };
      if (o.uscita) fs.writeFileSync(o.uscita, JSON.stringify(scelta, null, 1) + '\n');
      console.log(JSON.stringify(scelta, null, 1));
      out('elenco', gioca.join(' ')); out('paralleli', Math.max(1, posti)); out('posti', posti); out('obiettivo_s', obiettivo);
      if (fase === 'rimandati') riassunto(`### Seconda corsa coi rimandati (giro 731), ondata ${ondata}: ${giaGiudicati} gia' giudicati sul commit, ${gioca.length} da giocare su ${posti} macchine (min(${TETTO_RIM_731}, ${MACCHINE_671} − ${RISERVA_671} − ${occ}))${tg.rimandati.length ? `, ${tg.rimandati.length} per l'ondata dopo` : ''}${superato ? ' · COMMIT SUPERATO: niente da giocare' : ''}${errStati ? ` · stati non letti: ${errStati}` : ''}\n`);
      riassunto(`### Trenino del giro (671): ${gioca.length} guardiani su ${posti} macchine${tg.rimandati.length ? ` · **${tg.rimandati.length} rimandati al treno grande** (non giudicati)` : ''}\n\nbase: antenato comune con ${base} (${s.base.merge_base.slice(0, 8)}) · ${s.toccati.length} file toccati · scelta 317: ${s.tipo}\n\n`
        + `macchine gia' prese dalle altre corse: ${occ}${errPosti ? ` (elenco non letto: ${errPosti})` : ''} · posti: min(${TETTO_671}, ${MACCHINE_671} − ${RISERVA_671} − ${occ}) = ${posti}\n\n`
        + (scelta.scoperti.length ? `**File senza riga di mappa (non giudicati, li giudica il treno grande):** ${scelta.scoperti.join(', ')}\n` : ''));
    } else if (cmd === 'stati') {
      const esito = (() => { try { return JSON.parse(fs.readFileSync(o.esito, 'utf8')); } catch { return null; } })();
      const scelta = JSON.parse(fs.readFileSync(o.scelta, 'utf8'));
      const sha = o.sha || scelta.sha, st = statiDaEsito(esito, scelta);
      { /* [giro 731] parte un'altra corsa coi rimandati? */
        const giudicatiOra = st.filter(x => x.context.startsWith('giro/') && ['verde', 'rosso_nuovo', 'rosso_noto', 'rosso_noto_runner'].includes(x.classe)).length;
        const pr = prossima731({ fase: scelta.fase, ondata: scelta.ondata || 1, rimandati: ((scelta.rimandati || []).length) + st.filter(x => x.classe === 'non_giudicato' && x.context.startsWith('giro/') && !['giro/rimandati-al-treno-grande', 'giro/file-non-coperti'].includes(x.context)).length, giudicatiOra, superato: scelta.superato });
        out('rilancia', pr.rilancia ? '1' : '0'); out('ondata_prossima', pr.ondata || ''); out('sha', sha);
        console.log(pr.rilancia ? `→ seconda corsa coi rimandati, ondata ${pr.ondata}` : `→ nessuna altra corsa${pr.motivo ? ': ' + pr.motivo : ''}`);
        if (pr.motivo) riassunto(`**Seconda corsa:** ${pr.motivo}`);
        if (scelta.superato || (scelta.fase === 'rimandati' && !Array.isArray(scelta.prima))) { console.log(scelta.superato ? 'commit superato: nessuno stato scritto' : 'stati del commit non letti nel piano: nessuno stato scritto, rilanciare a mano'); process.exit(0); } }
      const repo = process.env.GITHUB_REPOSITORY, url = process.env.CPM_CORSA_URL || '';
      let scritti = 0;
      for (const x of st) {
        console.log(`${x.state === 'success' ? '✅' : '❌'} ${x.context}: ${x.description}`);
        if (o.prova || !repo) continue;
        try { execFileSync('gh', ['api', `repos/${repo}/statuses/${sha}`, '-f', `state=${x.state}`, '-f', `context=${x.context}`, '-f', `description=${x.description}`, ...(url ? ['-f', `target_url=${url}`] : [])], { stdio: ['ignore', 'ignore', 'pipe'] }); scritti++; }
        catch (e) { console.log(`::warning::stato ${x.context} non scritto: ${String(e.stderr || e.message).slice(0, 200)}`); }
      }
      const r = st.at(-1);
      riassunto(`### Esito del trenino del giro: ${r.state === 'success' ? '✅' : '❌'} ${r.description}\n\nLettura: \`gh api repos/${repo}/commits/${sha}/statuses\` (contesti giro/<guardiano> e trenino-giro) · stati scritti ${scritti}/${st.length}\n`);
    } else { console.error('uso: node tools/giro-671.mjs piano|stati'); process.exit(2); }
  } catch (e) { console.error(e.stack || e.message); process.exit(1); }
}
