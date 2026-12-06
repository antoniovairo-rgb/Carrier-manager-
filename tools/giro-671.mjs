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

/** Macchine prese dalle ALTRE corse attive. runs = [{ path, jobs: [{ status, name }] }] (status GitHub: queued|in_progress|completed|waiting...). */
export function occupate671(runs) {
  let n = 0;
  for (const r of runs || []) {
    const vivi = (r.jobs || []).filter(j => j.status !== 'completed').length;
    if (r.path === WF_TRENO) n += NO671() ? Math.min(vivi, TETTO_TRENO_671) : TETTO_TRENO_671;/* il treno prende il suo tetto appena esce dal piano */
    else if (r.path === WF_GIRO) n += NO671() ? Math.min(vivi, TETTO_671) : TETTO_671;
    else n += vivi;
  }
  return n;
}
/** Posti per le parti di questo trenino: mai oltre il tetto, mai dentro i 2 posti riservati. */
export function posti671(occupate) {
  if (NO671()) return TETTO_671;
  return Math.max(0, Math.min(TETTO_671, MACCHINE_671 - RISERVA_671 - occupate));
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
  const rim = (scelta && scelta.rimandati) || [];
  if (rim.length && !NO671()) out.push({ context: 'giro/rimandati-al-treno-grande', state: 'failure', classe: 'non_giudicato',
    description: `NON GIUDICATI ${rim.length} guardiani oltre la capacita' (elenco in scelta.json, artifact esito-giro): ${rim.join(' ')}`.slice(0, 140) });
  const motivoPosti = scelta && scelta.posti === 0 ? ' · nessun posto libero (treno in corsa): rilanciare a mano' : '';
  const rossi = conta('rosso_nuovo'), ng = out.filter(x => x.classe === 'non_giudicato').length;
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
  return runs.map(x => ({ id: x.id, path: x.path, nome: x.name, ramo: x.head_branch, jobs: x.jobs }));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const cmd = process.argv[2], o = args(), cwd = path.resolve(o.cwd || ROOT_DEF);
  try {
    if (cmd === 'piano') {
      const T = await import(path.join(ROOT_DEF, 'tools/trenino-317.mjs'));
      const sha = o.sha || process.env.GITHUB_SHA || execFileSync('git', ['rev-parse', 'HEAD'], { cwd, encoding: 'utf8' }).trim();
      let base = 'origin/main';
      try { execFileSync('git', ['rev-parse', '-q', '--verify', 'refs/remotes/origin/main'], { cwd, stdio: 'ignore' }); } catch { base = 'main'; }
      const s = T.sceltaDaGit(cwd, sha, base);
      /* completo (file scoperti, o trenino piu' lento della mappa): sul giro si girano comunque le righe toccate + sentinelle */
      const scripts = JSON.parse(fs.readFileSync(path.join(cwd, 'tests/visual/package.json'), 'utf8')).scripts || {};
      const guardiani = guardianiGiro671(s, scripts, T.fuoriTreno360) || [];
      let durate = {}; try { durate = JSON.parse(fs.readFileSync(path.join(cwd, 'docs/governo/DURATE-GUARDIANI.json'), 'utf8')).voci || {}; } catch {}
      let runs = null, errPosti = null;
      try { runs = await corseAttive(); } catch (e) { errPosti = e.message; }
      const occ = runs ? occupate671(runs) : 0;
      const posti = runs || NO671() ? posti671(occ) : 1;/* senza elenco delle corse: una macchina sola, prudente */
      const tg = taglia671(s, guardiani, durate, posti), gioca = tg.gioca || [];
      const obiettivo = obiettivo671(gioca, durate, Math.max(1, posti));
      const scelta = { sha, base: s.base, tipo317: s.tipo, motivo317: s.motivo, guardiani: gioca, rimandati: tg.rimandati, banco_s: tg.banco_s, capacita_s: tg.capacita_s, scoperti: NO671() ? [] : s.scoperti || [], toccati: s.toccati,
        posti, occupate: occ, corse_attive: (runs || []).map(r => `${r.nome} (${r.ramo}): ${r.jobs.filter(j => j.status !== 'completed').length} job vivi`), errore_posti: errPosti, obiettivo_s: obiettivo };
      if (o.uscita) fs.writeFileSync(o.uscita, JSON.stringify(scelta, null, 1) + '\n');
      console.log(JSON.stringify(scelta, null, 1));
      out('elenco', gioca.join(' ')); out('paralleli', Math.max(1, posti)); out('posti', posti); out('obiettivo_s', obiettivo);
      riassunto(`### Trenino del giro (671): ${gioca.length} guardiani su ${posti} macchine${tg.rimandati.length ? ` · **${tg.rimandati.length} rimandati al treno grande** (non giudicati)` : ''}\n\nbase: antenato comune con ${base} (${s.base.merge_base.slice(0, 8)}) · ${s.toccati.length} file toccati · scelta 317: ${s.tipo}\n\n`
        + `macchine gia' prese dalle altre corse: ${occ}${errPosti ? ` (elenco non letto: ${errPosti})` : ''} · posti: min(${TETTO_671}, ${MACCHINE_671} − ${RISERVA_671} − ${occ}) = ${posti}\n\n`
        + (scelta.scoperti.length ? `**File senza riga di mappa (non giudicati, li giudica il treno grande):** ${scelta.scoperti.join(', ')}\n` : ''));
    } else if (cmd === 'stati') {
      const esito = (() => { try { return JSON.parse(fs.readFileSync(o.esito, 'utf8')); } catch { return null; } })();
      const scelta = JSON.parse(fs.readFileSync(o.scelta, 'utf8'));
      const sha = o.sha || scelta.sha, st = statiDaEsito(esito, scelta);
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
