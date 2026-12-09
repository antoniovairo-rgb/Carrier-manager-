#!/usr/bin/env node
/* ============================================================================
   coda-900.mjs — UNA CODA VERA PER LE CORSE DEL TRENO (giro 900, PO-1108)

   Il problema: tutte le corse di verifica-guardiani.yml stanno in UNA concorrenza (`treno-guardiani`, senza annullare, giro 326).
   GitHub tiene nel gruppo UNA corsa in corso e UNA in attesa: la terza sostituisce (annulla) quella in attesa. La notte del 9/12
   sono state annullate in coda le corse dei giri 880, 882, 886 e 383.

   La soluzione: chi vuole una corsa del treno NON la avvia (non occupa il posto in attesa): la mette in FILA. La fila e' un file
   (`coda.json`) sul ramo di servizio `servizio/coda-treno`, scritto con l'API dei contenuti di GitHub, che e' un confronto-e-scambio
   (PUT col `sha` letto: se nel frattempo e' cambiato risponde 409/422 e si rilegge). Un solo passo alla volta, nessun blocco.
   Il workflow coda-treno-900.yml esegue `avanza` a ogni richiesta e a ogni fine di una corsa del treno: se il posto in attesa e'
   libero, prende la PRIMA voce e avvia verifica-guardiani.yml (workflow_dispatch). Cosi' nel gruppo non ci sono mai piu' di una corsa
   in corso + una in attesa: la terza non arriva, aspetta in fila.

   Regole (il vincolo del giro 326 resta): un solo treno alla volta (gruppo unico), al massimo 18 macchine (le decide il piano del
   treno, non questa coda), 2 macchine lasciate al deploy (la coda e' un job leggero da 1 macchina, fuori dal gruppo).
   - DUE richieste per lo stesso ramo e lo stesso tipo non fanno due voci: la nuova sostituisce la vecchia nella STESSA posizione
     (il treno giudica la punta del ramo, la vecchia sarebbe un doppione).
   - L'avvio e' scritto nella fila PRIMA di avviare («inviata»): due `avanza` insieme non avviano due volte; se la corsa non compare
     entro RISERVA_S la voce torna in testa alla fila (avvio perso).
   - Il custode della notte (custode-notte-330) rispetta gia' il posto in attesa e continua a farlo; le corse della coda hanno il
     titolo «Coda 900 #<id>: …» e NON sono contate come treno grande di notte (eNotte).
   Comandi:  accoda --ref <ramo> [--tipo trenino|mappa] [--elenco "a b"] [--obiettivo-min N] [--rilascio auto|prova|no]
             avanza            → avvia la prossima voce se il posto in attesa e' libero
             stato             → stampa la fila
   Funzioni pure (le prova tests/visual/coda-900.mjs con un GitHub finto): accoda(), decidi(), titolo().
   Rosso del guardiano: CPM_NO_G900=1 = comportamento di prima (ogni richiesta avvia subito la corsa, la terza annulla la seconda).
   ============================================================================ */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const WORKFLOW_TRENO = 'verifica-guardiani.yml';
export const RAMO_CODA = 'servizio/coda-treno';
export const FILE_CODA = 'coda.json';
export const RISERVA_S = 150;           // oltre questo tempo senza una corsa col suo titolo, l'avvio si considera perso
export const PREFISSO = 'Coda 900';
const NO = () => process.env.CPM_NO_G900 === '1';
const IN_ATTESA = new Set(['queued', 'pending', 'waiting', 'requested']);

export const vuota = () => ({ v: 1, prossimo: 1, voci: [], inviata: null });
export const titolo = voce => `${PREFISSO} #${voce.id}: ${voce.tipo} ${voce.ref}`;

/** Mette una richiesta in fila. Stesso ramo + stesso tipo + stessa scelta (elenco) = si sostituisce, restando dov'era. */
export function accoda(coda, rich, adesso = Date.now()) {
  const c = JSON.parse(JSON.stringify(coda || vuota()));
  const r = { ref: String(rich.ref), tipo: rich.tipo || 'trenino', elenco: rich.elenco || '', obiettivo_min: rich.obiettivo_min || '', rilascio: rich.rilascio || 'auto' };
  const i = NO() ? -1 : c.voci.findIndex(v => v.ref === r.ref && v.tipo === r.tipo && v.elenco === r.elenco);
  if (i >= 0) { c.voci[i] = { ...c.voci[i], ...r, t: new Date(adesso).toISOString() }; return { coda: c, voce: c.voci[i], sostituita: true }; }
  const voce = { id: c.prossimo++, ...r, t: new Date(adesso).toISOString() };
  c.voci.push(voce);
  return { coda: c, voce, sostituita: false };
}

/**
 * LA DECISIONE di un passo. runs: corse di verifica-guardiani.yml (API: id, status, display_title, created_at).
 * → { azione: 'vuota'|'aspetta'|'invia'|'riprendi'|'chiudi', perche, voce? }
 *   chiudi   = la corsa avviata per `inviata` e' comparsa: si azzera `inviata` (poi, al giro dopo, si decide la prossima)
 *   riprendi = l'avvio e' andato perso: la voce torna in testa
 */
export function decidi({ coda, runs, adesso = Date.now() }) {
  const c = coda || vuota();
  const attesa = (runs || []).filter(r => IN_ATTESA.has(r.status));
  if (c.inviata) {
    const v = c.inviata.voce, trovata = (runs || []).find(r => String(r.display_title || '').startsWith(`${PREFISSO} #${v.id}:`));
    if (trovata) return { azione: 'chiudi', perche: `la corsa ${trovata.id} della voce ${v.id} e' comparsa (${trovata.status})`, voce: v };
    if (adesso - Date.parse(c.inviata.t) < RISERVA_S * 1000) return { azione: 'aspetta', perche: `voce ${v.id} avviata da ${Math.round((adesso - Date.parse(c.inviata.t)) / 1000)} s, la corsa non e' ancora nell'elenco`, voce: v };
    return { azione: 'riprendi', perche: `voce ${v.id}: nessuna corsa dopo ${RISERVA_S} s, l'avvio e' perso: torna in testa`, voce: v };
  }
  if (!c.voci.length) return { azione: 'vuota', perche: 'fila vuota' };
  if (attesa.length && !NO()) return { azione: 'aspetta', perche: `posto in attesa occupato dalla corsa ${attesa[0].id} (${attesa[0].event}): avviare ora la annullerebbe`, voce: c.voci[0] };
  return { azione: 'invia', perche: `posto in attesa libero: avvio la voce ${c.voci[0].id} (${c.voci[0].ref})`, voce: c.voci[0] };
}

/* ---------------------------------------------------------------- API di GitHub (solo nei comandi) */
const API = () => process.env.GITHUB_API_URL || 'https://api.github.com';
async function gh(metodo, url, corpo, ok404) {
  const tok = process.env.GH_TOKEN || process.env.GITHUB_TOKEN;
  const r = await fetch(API() + url, { method: metodo, headers: { Authorization: `Bearer ${tok}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(corpo ? { 'Content-Type': 'application/json' } : {}) }, body: corpo ? JSON.stringify(corpo) : undefined });
  if (r.status === 404 && ok404) return null;
  if (!r.ok) { const e = new Error(`${metodo} ${url}: ${r.status} ${(await r.text()).slice(0, 200)}`); e.status = r.status; throw e; }
  return r.status === 204 ? null : r.json();
}
export async function leggi(repo) {
  const j = await gh('GET', `/repos/${repo}/contents/${FILE_CODA}?ref=${encodeURIComponent(RAMO_CODA)}`, null, true);
  if (!j) return { coda: vuota(), sha: null };
  return { coda: JSON.parse(Buffer.from(j.content, 'base64').toString('utf8')), sha: j.sha };
}
async function creaRamo(repo) {
  const rep = await gh('GET', `/repos/${repo}`), base = await gh('GET', `/repos/${repo}/git/ref/heads/${rep.default_branch}`);
  try { await gh('POST', `/repos/${repo}/git/refs`, { ref: `refs/heads/${RAMO_CODA}`, sha: base.object.sha }); } catch (e) { if (e.status !== 422) throw e; /* esiste gia' (un altro passo l'ha creato) */ }
}
export async function scrivi(repo, coda, sha, msg) {
  const corpo = { message: msg, branch: RAMO_CODA, content: Buffer.from(JSON.stringify(coda, null, 1) + '\n').toString('base64'), ...(sha ? { sha } : {}) };
  try { await gh('PUT', `/repos/${repo}/contents/${FILE_CODA}`, corpo); return true; }
  catch (e) {
    if (e.status === 409 || e.status === 422) return false;   /* qualcuno ha scritto prima: si rilegge */
    if (e.status === 404 && !sha) { await creaRamo(repo); return 'ramo'; }   /* il ramo di servizio non c'e' ancora: lo si crea e si riprova subito */
    throw e;
  }
}
/** Legge, applica `f(coda)` (→ nuova coda, o null = niente da scrivere), scrive; ripete se qualcuno ha scritto prima (confronto-e-scambio). */
export async function modifica(repo, f, msg, tentativi = 8) {
  for (let i = 0; i < tentativi; i++) {
    const { coda, sha } = await leggi(repo), nuova = await f(coda);
    if (nuova === null) return { coda, scritta: false };
    const w = await scrivi(repo, nuova, sha, msg);
    if (w === true) return { coda: nuova, scritta: true };
    if (w === 'ramo') continue;
    await new Promise(r => setTimeout(r, 300 + Math.random() * 700));
  }
  throw new Error('coda: troppi conflitti di scrittura');
}
export async function corse(repo) {
  const j = await gh('GET', `/repos/${repo}/actions/workflows/${WORKFLOW_TRENO}/runs?per_page=50`);
  return j.workflow_runs || [];
}

const riassunto = t => { if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, t + '\n'); };
function args() { const a = process.argv.slice(3), o = {}; for (let i = 0; i < a.length; i++) if (a[i].startsWith('--')) { const k = a[i].slice(2); o[k] = a[i + 1] && !a[i + 1].startsWith('--') ? a[++i] : true; } return o; }

/** Un passo di `avanza`: al massimo UNA decisione che scrive (poi si rilegge). Ritorna l'ultima decisione. */
export async function avanza(repo, { adesso = () => Date.now(), log = console.log } = {}) {
  let ultima = null;
  for (let giro = 0; giro < 12; giro++) {
    const runs = await corse(repo);
    let d = null;
    const r = await modifica(repo, async coda => {
      d = decidi({ coda, runs, adesso: adesso() });
      if (d.azione === 'chiudi') return { ...coda, inviata: null };
      if (d.azione === 'riprendi') return { ...coda, voci: [coda.inviata.voce, ...coda.voci], inviata: null };
      if (d.azione === 'invia') { const [v, ...resto] = coda.voci; return { ...coda, voci: resto, inviata: { voce: v, t: new Date(adesso()).toISOString() } }; }
      return null;
    }, 'coda treno: ' + 'passo');
    ultima = d; log(`${d.azione}: ${d.perche}`);
    if (d.azione === 'invia' && r.scritta) {
      const v = d.voce;
      try {
        await gh('POST', `/repos/${repo}/actions/workflows/${WORKFLOW_TRENO}/dispatches`, { ref: v.ref, inputs: { tipo: v.tipo, elenco: v.elenco, obiettivo_min: String(v.obiettivo_min || ''), rilascio: v.rilascio || 'auto', coda: `${v.id}` } });
      } catch (e) {
        log('avvio non riuscito: ' + e.message);
        await modifica(repo, async coda => ({ ...coda, voci: [v, ...coda.voci], inviata: null }), 'coda treno: avvio fallito, la voce torna in testa');
        break;
      }
      break;   /* avviata: un'altra non puo' partire finche' il posto in attesa e' occupato */
    }
    if (d.azione === 'chiudi' || d.azione === 'riprendi') continue;   /* si ridecide col posto liberato */
    break;
  }
  return ultima;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const cmd = process.argv[2], o = args(), repo = process.env.GITHUB_REPOSITORY;
  if (!repo || !['accoda', 'avanza', 'stato'].includes(cmd)) { console.error('uso: node tools/coda-900.mjs accoda --ref <ramo> [--tipo trenino|mappa] [--elenco "a b"] | avanza | stato   (GH_TOKEN, GITHUB_REPOSITORY)'); process.exit(2); }
  try {
    if (cmd === 'stato') { const { coda } = await leggi(repo); console.log(JSON.stringify(coda, null, 1)); }
    if (cmd === 'accoda') {
      if (typeof o.ref !== 'string') { console.error('manca --ref'); process.exit(2); }
      let esito;
      await modifica(repo, async coda => { const st = k => (typeof o[k] === 'string' ? o[k] : ''); esito = accoda(coda, { ref: o.ref, tipo: st('tipo'), elenco: st('elenco'), obiettivo_min: st('obiettivo-min'), rilascio: st('rilascio') }); return esito.coda; }, `coda treno: accoda ${o.ref}`);
      const t = `### Coda del treno (giro 900): ${esito.sostituita ? '♻️ voce ' + esito.voce.id + ' aggiornata' : '➕ voce ' + esito.voce.id + ' in fila'} — ${esito.voce.tipo} ${esito.voce.ref} · davanti: ${esito.coda.voci.findIndex(v => v.id === esito.voce.id)}`;
      console.log(t.slice(4)); riassunto(t);
    }
    if (cmd === 'avanza' || cmd === 'accoda') { const d = await avanza(repo); riassunto(`- avanza: ${d ? d.azione + ' — ' + d.perche : '-'}`); }
  } catch (e) { console.log('::warning::coda del treno: ' + e.message); }
  process.exit(0);/* mai rosso: ogni corsa rossa = una mail al PO */
}
