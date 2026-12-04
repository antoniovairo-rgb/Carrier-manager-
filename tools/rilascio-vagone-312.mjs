#!/usr/bin/env node
/* ============================================================================
   rilascio-vagone-312.mjs — IL RILASCIO AUTOMATICO DI UN VAGONE (giro 312, PO-600)

   Decisioni PO del 21/11 17:25 (docs/governo/DECISIONI.md):
     1. un vagone va in produzione da solo quando il treno sulla sua unione in lavoro/** finisce con NESSUN ROSSO NUOVO
        (solo rossi di docs/governo/ROSSI-DICHIARATI.json); un rosso nuovo o un «non giudicato» ferma tutto;
     2. numero +1 a ogni vagone (7.999.201, 202, ...), nota scritta in automatico dai titoli delle unioni
        «Unione sviluppo/... in lavoro/...» dal rilascio precedente;
     3. niente mail: il rilascio lascia tracce leggibili SENZA credenziali (tag annotato, docs/governo/ULTIMO-RILASCIO.json
        su main, stato del commit «rilascio-vagone»).

   Tre comandi, chiamati dal job «Rilascio» di .github/workflows/verifica-guardiani.yml (e dal guardiano
   tests/visual/rilascio-312.mjs su un remoto finto):

     decidi    --esito esito-treno.json --modo auto|prova --ramo R --sha S [--rosso-finto] --uscita decisione.json
               legge l'esito del treno, l'interruttore (docs/governo/RILASCIO-AUTO.json su main + variabile
               CPM_RILASCIO_AUTO), la punta del ramo sul remoto e le unioni dal rilascio precedente; scrive la decisione.
               Esce SEMPRE 0: chi legge la decisione e' il workflow (rilascia=true|false in GITHUB_OUTPUT).
     prepara   --decisione decisione.json
               in locale: alza GAME_VERSION con la nota (src/07), build-src, check-src IDENTICO, commit sul lavoro,
               unione --no-ff DIRETTAMENTE in main (conflitti in docs/governo -> versione di main, altri conflitti -> FERMO),
               ROSSI-DICHIARATI.versione e ULTIMO-RILASCIO.json, tag annotato.
     pubblica  --decisione decisione.json
               UN SOLO push --atomic (lavoro, main, tag): o entrano tutti o nessuno; MAI force, un ramo che non
               avanza in fast-forward fa rifiutare l'intero push.

   Modo «prova»: stessi passi, ma i rami di destinazione sono rami nuovi prova/cd-<corsa>-{lavoro,main} creati dalle
   stesse basi (lavoro provato, origin/main), il tag si chiama prova-v<versione>-<corsa> e il deploy si salta.

   [giro 338, decisione PO 23/11 08:00 «elimina il ramo poc, non serve a nulla. Crea solo rumore»] Niente piu' ramo di appoggio:
   interruttore, rossi dichiarati e blocco si leggono da main, il vagone si unisce --no-ff in main. Restano due cose dichiarate,
   marcate «338» (il guardiano statico npm run via-poc-338 non ne accetta altre):
     - RIPIEGO 338 (da togliere quando la madre ha cancellato il ramo): se main NON ha uno dei tre file di governo lo si legge dal
       ramo di appoggio di prima, se esiste ancora (serve nella transizione: il treno grande notturno gira col workflow di main, che
       fino al primo rilascio senza appoggio scrive ancora il blocco li'). Un ramo che non c'e' piu' non e' un errore.
     - ROSSO 338: CPM_NO_G338=1 = il percorso di prima (unione nel ramo di appoggio, main in fast-forward, push di tre rami); i
       guardiani rilascio-312 e trenino-317 girano su un remoto finto SENZA quel ramo e devono uscire rossi.
   L'interruttore in prova si legge e si riporta ma non ferma (la prova e' un avvio a mano esplicito).

   [giro 505, PO-720 «Al prossimo trenino aggiorni il tag»] TAG DEI RILASCI MANUALI. Le versioni pubblicate a mano dalle sessioni
   cloud (dove il push dei tag e' rifiutato) restano senza tag. «decidi» elenca in `tag_mancanti` ogni versione che sta su main fra
   l'ultimo tag v* esistente (escluso) e quella che si rilascia (esclusa) e che non ha un tag; «prepara» crea un tag annotato per
   ciascuna, «pubblica» li porta nello STESSO push --atomic (mai force). Regola del commit (deterministica, funzione pura tagMancanti):
     storia = commit di main in --first-parent dopo il commit dell'ultimo tag, ognuno con il GAME_VERSION che porta src/07 in quel commit;
     per la versione X vince l'ULTIMO commit il cui titolo comincia con «X:» e che porta GAME_VERSION X (unione «X: unione di lavoro/…»
     o la sua riparazione «X: risolti …», come la 7.999.221 -> 9e2a9905); se nessun titolo comincia con «X:», il PRIMO commit che porta X.
     I commit di governo successivi («Governo: X pubblicata a mano») non vincono mai: il loro titolo non comincia con «X:».
   [giro 511] vale come titolo anche «X — …», la forma dei rilasci a mano del PO: 7.999.224 → 406263a9 e 7.999.225 → 4fdd468b vincono
     per titolo e non piu' per ripiego (un commit precedente con la stessa versione non li scavalcherebbe).
   Un tag che esiste gia' non si tocca; senza nessun tag v* non si recupera niente (non c'e' un inizio). In prova i nomi sono
   prova-v<X>-<corsa>, come il tag del vagone. Rosso: CPM_NO_G505=1 = comportamento di prima (nessun tag aggiunto).
   [giro 559, decisione PO 04/12 12:32 UTC «No: un giro toglie il recupero»] IL RECUPERO E' TOLTO. Ogni tag v* fa partire android-build,
   che pubblica su Play (giro 546, decisione PO 04/12 11:06): il rilascio automatico tagga SOLO la propria versione e le versioni
   pubblicate a mano (7.999.221-24x e le prossime) restano senza tag, per scelta. `tag_mancanti` e' sempre vuoto; la regola pura
   tagMancanti resta (la usa il guardiano), ma la decisione passa da tagManualiDaCreare, che la chiama solo col rosso.
   Rosso: CPM_NO_G559=1 = recupero del giro 505 (i tag mancanti tornano nel push). CPM_NO_G505 non serve piu'.

   Rosso del guardiano: CPM_NO_G312=1 fa ignorare a «decidi» i rossi nuovi e i non giudicati (il difetto che il guardiano
   deve vedere). Variabili: CPM_REMOTO (default origin), CPM_RAMO_MAIN (default main), CPM_RAMO_POC (solo ripiego/rosso 338), CPM_RILASCIO_AUTO (variabile di repository; «spento» ferma sempre), CPM_CORSA, CPM_CORSA_URL.
   ============================================================================ */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT_DEF = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const FILE_VERSIONE = 'src/07-versione-save-interviste.jsx';
export const FILE_ROSSI = 'docs/governo/ROSSI-DICHIARATI.json';
export const FILE_INTERRUTTORE = 'docs/governo/RILASCIO-AUTO.json';
export const FILE_ULTIMO = 'docs/governo/ULTIMO-RILASCIO.json';
const FILE_BLOCCO_317 = 'docs/governo/BLOCCO-RILASCI.json';
const CLASSI_BUONE = new Set(['verde', 'rosso_noto', 'rosso_noto_runner']);
const RE_UNIONE = /^Unione sviluppo\/\S+ in (lavoro|prova)\/\S+/;

/* ---------------------------------------------------------------- funzioni pure (le prova il guardiano) */
export function confrontaVersioni(a, b) {
  const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d; }
  return 0;
}
/** +1 sull'ultima cifra della versione PIU' ALTA fra quelle viste (lavoro, main, ultimo tag). */
export function prossimaVersione(viste) {
  const ok = viste.filter(v => /^\d+(\.\d+)+$/.test(String(v || '')));
  if (!ok.length) throw new Error('nessuna versione leggibile');
  const max = ok.sort(confrontaVersioni).at(-1).split('.').map(Number);
  max[max.length - 1] += 1;
  return max.join('.');
}
export function leggiVersione(testo) {
  const m = /^const GAME_VERSION="([0-9.]+)";/m.exec(testo);
  return m ? m[1] : null;
}
/** Nota di versione su UNA riga di commento JS: mai «*\/» dentro, mai a-capo. */
export function componiNota({ versione, precedente, unioni, corsa }) {
  const pulisci = s => String(s).replace(/\s+/g, ' ').replace(/\*\//g, '* /').trim();
  const elenco = unioni.length ? unioni.map(pulisci).join(' · ') : 'nessuna unione dichiarata';
  return pulisci(`[${versione}] vagone rilasciato in automatico dal treno (giro 312, PO-600${corsa ? ', corsa ' + corsa : ''}): ${elenco}. Rossi dichiarati: quelli della ${precedente}.`);
}
export function alzaVersione(testo, versione, nota) {
  const righe = testo.split('\n');
  const idx = righe.map((r, i) => (r.startsWith('const GAME_VERSION="') ? i : -1)).filter(i => i >= 0);
  if (idx.length !== 1) throw new Error(`attesa UNA riga «const GAME_VERSION=», trovate ${idx.length}`);
  const vecchia = righe[idx[0]];
  if (!/^const GAME_VERSION="[0-9.]+";\/\*.*\*\/$/.test(vecchia)) throw new Error('la riga di GAME_VERSION non ha la forma «const GAME_VERSION="x";/* nota *\/»');
  righe[idx[0]] = `const GAME_VERSION="${versione}";/* ${nota} */`;
  return righe.join('\n');
}

/** [giro 505] Tag mancanti dei rilasci manuali. storia: [{sha, oggetto, versione}] di main in first-parent, dal piu' vecchio al piu'
    nuovo, dopo il commit dell'ultimo tag. Ritorna [{versione, commit, oggetto, regola}] in ordine di versione. Pura: la prova il guardiano. */
export function tagMancanti({ storia, tagEsistenti, versioneNuova }) {
  const tags = (tagEsistenti || []).filter(v => /^\d+(\.\d+)+$/.test(v));
  if (!tags.length || !versioneNuova) return [];
  const ultimo = [...tags].sort(confrontaVersioni).at(-1), giaTag = new Set(tags);
  const versioni = [...new Set((storia || []).map(c => c.versione).filter(Boolean))]
    .filter(v => confrontaVersioni(v, ultimo) > 0 && confrontaVersioni(v, versioneNuova) < 0 && !giaTag.has(v)).sort(confrontaVersioni);
  return versioni.map(v => {
    const con = storia.filter(c => c.versione === v);
    const titolati = con.filter(c => { const o = String(c.oggetto || ''); return o.startsWith(v + ':') || o.startsWith(v + ' — '); });/* [giro 511] anche il titolo dei rilasci a mano del PO, «X — …» (7.999.224 → 406263a9, 7.999.225 → 4fdd468b) */
    const c = titolati.length ? titolati.at(-1) : con[0];
    return { versione: v, commit: c.sha, oggetto: c.oggetto, regola: titolati.length ? `ultimo commit di main «${v}: …» o «${v} — …»` : `primo commit di main con GAME_VERSION ${v}` };
  });
}
/** [giro 559] tag dei rilasci manuali da creare: nessuno (decisione PO 04/12). Col rosso CPM_NO_G559=1 torna il recupero del giro 505. */
export function tagManualiDaCreare(a, env = process.env) {
  return env.CPM_NO_G559 === '1' ? tagMancanti(a) : [];
}
/** [giro 505] storia di main per tagMancanti: first-parent dopo il commit dell'ultimo tag v*, GAME_VERSION letto per commit (cache per blob). */
export function storiaDopoUltimoTag(cwd, refMain, tagEsistenti) {
  const tags = (tagEsistenti || []).filter(v => /^\d+(\.\d+)+$/.test(v));
  if (!tags.length) return [];
  const ultimo = [...tags].sort(confrontaVersioni).at(-1);
  const tc = gitProva(cwd, ['rev-parse', '-q', '--verify', `refs/tags/v${ultimo}^{commit}`]);
  if (tc.status !== 0) return [];
  const out = git(cwd, ['log', '--first-parent', '--reverse', '--format=%H%x09%s', `${tc.stdout.trim()}..${refMain}`]);
  const cache = new Map();
  return out.split('\n').filter(Boolean).map(r => {
    const [sha, ...o] = r.split('\t');
    const b = gitProva(cwd, ['rev-parse', '-q', '--verify', `${sha}:${FILE_VERSIONE}`]);
    let versione = null;
    if (b.status === 0) { const id = b.stdout.trim(); if (!cache.has(id)) cache.set(id, leggiVersione(git(cwd, ['cat-file', 'blob', id]))); versione = cache.get(id); }
    return { sha, oggetto: o.join('\t'), versione };
  });
}

/** LA DECISIONE. Tutto cio' che ferma il rilascio finisce in `motivi`; si rilascia solo con `motivi` vuoto. */
/* [giro 317, PO-604] la decisione accetta anche l'esito di un TRENINO, ma solo se coincide con la scelta che il rilascio RICALCOLA da
   se' (sceltaAttesa = tools/trenino-317.mjs sceltaDaGit sul commit provato: stessa base, ogni guardiano scelto giudicato): mai un
   elenco dato a mano. E si ferma se il BLOCCO del treno grande (docs/governo/BLOCCO-RILASCI.json su main) ha un guardiano che non sta
   in ROSSI-DICHIARATI. senza317 (CPM_NO_G317=1) = comportamento del giro 312: pretende la mappa intera e non legge il blocco. */
export function decidi({ esito, modo, ramo, sha, punta, interruttore, variabile, unioni, rossoFinto, senzaGuardia, sceltaAttesa, blocco, rossiDich, senza317, bloccanti }) {
  const motivi = [], note = [];
  if (!['auto', 'prova'].includes(modo)) motivi.push(`modo sconosciuto «${modo}»`);
  /* interruttore: la variabile «spento» ferma sempre; il file su main deve dire attivo:true (in prova si riporta e basta) */
  if (String(variabile || '').trim().toLowerCase() === 'spento') motivi.push('interruttore: variabile di repository CPM_RILASCIO_AUTO=spento');
  const acceso = !!(interruttore && interruttore.attivo === true);
  if (!acceso) (modo === 'prova' ? note : motivi).push(`interruttore: ${FILE_INTERRUTTORE} su main ${interruttore ? 'dice attivo=' + JSON.stringify(interruttore.attivo) : 'manca'}${modo === 'prova' ? ' (in prova non ferma)' : ''}`);
  if (modo === 'auto' && !/^lavoro\//.test(ramo || '')) motivi.push(`il ramo «${ramo}» non e' un ramo lavoro/**`);
  if (!sha) motivi.push('commit provato sconosciuto');
  else if (punta !== sha) motivi.push(`il ramo si e' mosso: punta ${punta || 'non trovata'} invece del commit provato ${sha}`);
  let e = esito ? JSON.parse(JSON.stringify(esito)) : null;
  if (e && rossoFinto) {
    if (modo !== 'prova') motivi.push('rosso finto chiesto fuori dal modo prova');
    e.rossi_nuovi = [...(e.rossi_nuovi || []), 'finto-312'];
    e.per_guardiano = { ...(e.per_guardiano || {}), 'finto-312': { classe: 'rosso_nuovo', s: 0, parte: 'finta' } };
  }
  if (!e) motivi.push('esito del treno mancante (riepilogo non arrivato): non giudicato');
  else {
    if (e.commit && sha && e.commit !== sha) motivi.push(`l'esito e' del commit ${e.commit}, non di ${sha}`);
    if (!(e.guardiani > 0)) motivi.push('il treno non ha giudicato nessun guardiano');
    if (e.parti_attese == null || e.parti_arrivate !== e.parti_attese) motivi.push(`parti arrivate ${e.parti_arrivate} su ${e.parti_attese ?? '?'}`);
    if (senza317) { if (modo === 'auto' && e.mappa_intera !== true) motivi.push("il treno non ha girato la mappa intera (elenco dato a mano)"); }
    else if (e.tipo === 'trenino') {
      const a = sceltaAttesa;
      if (!a) motivi.push('trenino: la scelta attesa non si e\' potuta ricalcolare');
      else if (a.tipo !== 'trenino') motivi.push(`trenino non valido: il vagone tocca file non coperti, serve il treno completo (${(a.scoperti || []).join(', ')})`);
      else {
        if (modo === 'auto' && (!e.scelta || e.scelta.merge_base !== a.base.merge_base)) motivi.push(`trenino su una base diversa dall'ultimo rilascio: ${e.scelta ? e.scelta.merge_base : '?'} invece di ${a.base.merge_base}`);
        const mancano = a.guardiani.filter(g => !(e.per_guardiano || {})[g]);
        if (mancano.length) motivi.push(`trenino incompleto: ${mancano.length} guardiani scelti non giudicati (${mancano.slice(0, 6).join(', ')})`);
      }
    } else if (modo === 'auto' && e.mappa_intera !== true) motivi.push(`il treno non e' ne' la mappa intera ne' un trenino (tipo ${e.tipo || '?'}: elenco dato a mano)`);
    if (!senzaGuardia) {
      const nuovi = e.rossi_nuovi || [], ng = e.non_giudicati || [];
      const altri = Object.entries(e.per_guardiano || {}).filter(([, v]) => !CLASSI_BUONE.has(v.classe)).map(([g, v]) => `${g} (${v.classe})`);
      if (nuovi.length) motivi.push(`rossi nuovi (${nuovi.length}): ${nuovi.join(', ')}`);
      if (ng.length) motivi.push(`non giudicati (${ng.length}): ${ng.join(', ')}`);
      if (altri.length && !nuovi.length && !ng.length) motivi.push(`guardiani fuori classe: ${altri.join(', ')}`);
    }
  }
  if (!senza317) {
    const b = (bloccanti || (() => []))(blocco, rossiDich);
    if (b.length) motivi.push(`rilasci BLOCCATI dal treno grande (${FILE_BLOCCO_317}, corsa ${blocco.corsa || '?'}): ${b.join(', ')} — si sblocca con un treno grande senza quel rosso o col guardiano in ROSSI-DICHIARATI`);
  }
  if (!unioni || !unioni.length) motivi.push("nessuna unione «Unione sviluppo/... in lavoro/...» dal rilascio precedente: non c'e' un vagone da rilasciare");
  return { rilascia: motivi.length === 0, motivi, note };
}

/* ---------------------------------------------------------------- git (comandi sul repository vero o sul remoto finto) */
const git = (cwd, args, opt = {}) => execFileSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', opt.muto ? 'ignore' : 'pipe'], ...opt }).trim();
const gitProva = (cwd, args) => spawnSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 1 << 28 });
const leggiDa = (cwd, ref, file) => { const r = gitProva(cwd, ['show', `${ref}:${file}`]); return r.status === 0 ? r.stdout : null; };
const jsonDa = (cwd, ref, file) => { const t = leggiDa(cwd, ref, file); try { return t == null ? null : JSON.parse(t); } catch { return null; } };

function contesto(cwd) {
  const remoto = process.env.CPM_REMOTO || 'origin';
  const appoggio = process.env.CPM_RAMO_POC || 'poc/marioprada-character-system'; /* [ripiego 338 + rosso 338] unico nome del ramo di appoggio */
  const viaPoc = process.env.CPM_NO_G338 === '1'; /* [rosso 338] percorso di prima */
  return { cwd, remoto, main: process.env.CPM_RAMO_MAIN || 'main', appoggio, viaPoc, base: viaPoc ? appoggio : (process.env.CPM_RAMO_MAIN || 'main') };
}
function punteRemote(c, rami) {
  git(c.cwd, ['fetch', '-q', c.remoto, ...rami.map(r => `+refs/heads/${r}:refs/remotes/${c.remoto}/${r}`), '--tags']);
  return Object.fromEntries(rami.map(r => { const x = gitProva(c.cwd, ['rev-parse', '-q', '--verify', `refs/remotes/${c.remoto}/${r}`]); return [r, x.status === 0 ? x.stdout.trim() : null]; }));
}
/* [ripiego 338] il ramo di appoggio si legge solo se esiste ancora: fetch tollerante, mai un errore se e' stato cancellato */
function refAppoggio338(c) {
  const r = gitProva(c.cwd, ['fetch', '-q', c.remoto, `+refs/heads/${c.appoggio}:refs/remotes/${c.remoto}/${c.appoggio}`]);
  if (r.status !== 0) { gitProva(c.cwd, ['update-ref', '-d', `refs/remotes/${c.remoto}/${c.appoggio}`]); return null; }
  return `refs/remotes/${c.remoto}/${c.appoggio}`;
}
/** [ripiego 338] un file di governo da main; se main non ce l'ha, dal ramo di appoggio (dichiarato nelle note). Pura: la prova il guardiano. */
export function leggiConRipiego338(leggi, file, refMain, refAppoggio) {
  const m = leggi(refMain, file);
  if (m != null || !refAppoggio) return { valore: m, da: m != null ? 'main' : null };
  const a = leggi(refAppoggio, file);
  return { valore: a, da: a != null ? 'ripiego 338' : null };
}
export function unioniDal(cwd, base, sha) {
  const out = git(cwd, ['log', '--merges', '--first-parent', '--reverse', '--format=%s', `${base}..${sha}`]);
  return out.split('\n').filter(t => RE_UNIONE.test(t));
}

function args() {
  const a = process.argv.slice(3), o = {};
  for (let i = 0; i < a.length; i++) if (a[i].startsWith('--')) { const k = a[i].slice(2); o[k] = a[i + 1] && !a[i + 1].startsWith('--') ? a[++i] : true; }
  return o;
}
const scriviOutput = (k, v) => { if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `${k}=${v}\n`); };
const riassunto = t => { if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, t + '\n'); };

async function cmdDecidi(o, cwd) {
  const c = contesto(cwd), modo = o.modo || 'auto', ramo = o.ramo, sha = o.sha;
  let esito = null; try { esito = JSON.parse(fs.readFileSync(o.esito, 'utf8')); } catch {}
  const punte = punteRemote(c, [ramo, c.base, c.main].filter((r, i, a) => r && a.indexOf(r) === i));
  const baseRil = `refs/remotes/${c.remoto}/${c.base}`; /* [giro 338] main (col rosso 338: il ramo di appoggio) */
  const refRip = c.viaPoc ? null : refAppoggio338(c); /* [ripiego 338] */
  const daGoverno = (file, ref = baseRil) => { const r = leggiConRipiego338((rf, f) => jsonDa(cwd, rf, f), file, ref, refRip); if (r.da === 'ripiego 338') noteRip.push(`ripiego 338: ${file} manca su main, letto dal ramo di appoggio`); return r.valore; };
  const noteRip = [];
  let unioni = []; try { unioni = sha ? unioniDal(cwd, baseRil, sha) : []; } catch {}
  const interruttore = daGoverno(FILE_INTERRUTTORE);
  /* [giro 317] scelta del trenino ricalcolata da qui (mai presa dall'esito) + blocco e rossi dichiarati da main */
  const T = await import(path.join(cwd, 'tools/trenino-317.mjs')).catch(() => import('./trenino-317.mjs'));
  let sceltaAttesa = null;
  if (esito && esito.tipo === 'trenino' && sha) { try {
    sceltaAttesa = T.sceltaDaGit(cwd, sha, modo === 'prova' && esito.scelta ? esito.scelta.merge_base : null);
  } catch (err) { console.error('scelta attesa: ' + err.message); } }
  const refBlocco = process.env.CPM_REF_BLOCCO || baseRil;
  const blocco = daGoverno(FILE_BLOCCO_317, refBlocco), rossiDich = daGoverno(FILE_ROSSI);
  const d = decidi({ esito, modo, ramo, sha, punta: punte[ramo], interruttore, variabile: process.env.CPM_RILASCIO_AUTO, unioni,
    rossoFinto: !!o['rosso-finto'], senzaGuardia: process.env.CPM_NO_G312 === '1', sceltaAttesa, blocco, rossiDich, bloccanti: T.bloccanti,
    senza317: process.env.CPM_NO_G317 === '1' });
  d.note.push(...noteRip);
  if (sceltaAttesa && modo === 'prova') d.note.push(`prova: il trenino e' ricalcolato sulla base che dichiara (${sceltaAttesa.base.merge_base.slice(0, 8)}), non sull'ultimo rilascio`);
  /* versione e nota si calcolano anche quando ci si ferma: l'esito dice cosa SAREBBE uscito */
  const corsa = process.env.CPM_CORSA || '';
  const vLav = sha ? leggiVersione(leggiDa(cwd, sha, FILE_VERSIONE) || '') : null;
  const vBase = leggiVersione(leggiDa(cwd, baseRil, FILE_VERSIONE) || '');
  const tags = git(cwd, ['tag', '--list', 'v*']).split('\n').filter(Boolean).map(t => t.slice(1));
  let versione = null, nota = null; try { versione = prossimaVersione([vLav, vBase, ...tags]); nota = componiNota({ versione, precedente: vBase || vLav, unioni, corsa }); } catch (err) { d.rilascia = false; d.motivi.push('versione: ' + err.message); }
  const tag = modo === 'prova' ? `prova-v${versione}-${corsa || 'locale'}` : `v${versione}`;
  if (versione && gitProva(cwd, ['rev-parse', '-q', '--verify', `refs/tags/${tag}`]).status === 0) { d.rilascia = false; d.motivi.push(`il tag ${tag} esiste gia'`); }
  /* [giro 505 → 559] tag dei rilasci manuali: dal giro 559 NON si recuperano (decisione PO 04/12: ogni tag v* pubblica su Play).
     Il calcolo gira solo col rosso CPM_NO_G559=1 (recupero di prima). */
  let tag_mancanti = [];
  if (process.env.CPM_NO_G559 !== '1') d.note.push('[giro 559] tag dei rilasci manuali non recuperati: si tagga solo questa versione (decisione PO 04/12)');
  else if (versione) { try {
    d.note.push('[rosso 559] CPM_NO_G559=1: recupero dei tag mancanti del giro 505');
    const tv = tags.filter(v => /^\d+(\.\d+)+$/.test(v));
    tag_mancanti = tagManualiDaCreare({ storia: storiaDopoUltimoTag(cwd, `refs/remotes/${c.remoto}/${c.main}`, tv), tagEsistenti: tv, versioneNuova: versione })
      .map(t => ({ ...t, tag: modo === 'prova' ? `prova-v${t.versione}-${corsa || 'locale'}` : `v${t.versione}` }))
      .filter(t => gitProva(cwd, ['rev-parse', '-q', '--verify', `refs/tags/${t.tag}`]).status !== 0);
    if (tag_mancanti.length) d.note.push(`tag mancanti dei rilasci manuali: ${tag_mancanti.map(t => `${t.tag} → ${t.commit.slice(0, 8)}`).join(', ')}`);
  } catch (err) { tag_mancanti = []; d.note.push('tag mancanti: non calcolati (' + err.message + '), il rilascio procede senza'); } }
  const suff = corsa || 'locale';
  const dest = modo === 'prova'
    ? { lavoro: `prova/cd-${suff}-lavoro`, main: `prova/cd-${suff}-main`, ...(c.viaPoc ? { poc: `prova/cd-${suff}-poc` } : {}) /* [rosso 338] */ }
    : { lavoro: ramo, main: c.main, ...(c.viaPoc ? { poc: c.appoggio } : {}) /* [rosso 338] */ };
  const out = { quando: new Date().toISOString(), modo, ramo, sha, corsa, corsa_url: process.env.CPM_CORSA_URL || null, ...d,
    versione, precedente: vBase, versione_lavoro: vLav, nota, tag, tag_mancanti, dest, basi: { lavoro: sha, main: punte[c.main], ...(c.viaPoc ? { poc: punte[c.base] } : {}) /* [rosso 338] */ }, unioni,
    blocco: blocco ? { attivo: !!blocco.attivo, rossi: (blocco.rossi || []).map(x => x.guardiano), corsa: blocco.corsa || null } : null,
    trenino: sceltaAttesa ? { tipo: sceltaAttesa.tipo, guardiani: sceltaAttesa.guardiani.length, merge_base: sceltaAttesa.base.merge_base, base: sceltaAttesa.base.come } : null,
    treno: esito ? { tipo: esito.tipo || null, guardiani: esito.guardiani, verdi: esito.verdi, parti: `${esito.parti_arrivate}/${esito.parti_attese}`, mappa_intera: esito.mappa_intera,
      rossi_nuovi: esito.rossi_nuovi, non_giudicati: esito.non_giudicati, rossi_noti: esito.rossi_noti, rossi_noti_runner: esito.rossi_noti_runner } : null };
  if (o.uscita) fs.writeFileSync(o.uscita, JSON.stringify(out, null, 1) + '\n');
  console.log(JSON.stringify(out, null, 1));
  scriviOutput('rilascia', String(d.rilascia)); scriviOutput('versione', versione || ''); scriviOutput('tag', tag);
  riassunto(`## Rilascio del vagone (${modo})\n\n**${d.rilascia ? `SI RILASCIA ${versione}` : 'FERMO: non si rilascia'}** · commit ${sha} su \`${ramo}\`\n\n`
    + (d.motivi.length ? d.motivi.map(m => `- ⛔ ${m}`).join('\n') + '\n' : '') + (d.note.length ? d.note.map(m => `- ℹ️ ${m}`).join('\n') + '\n' : '')
    + `\nunioni: ${unioni.join(' · ') || '—'}\n`);
  return out;
}

function sostituisciCampoVersione(cwd, versione) {
  const f = path.join(cwd, FILE_ROSSI); if (!fs.existsSync(f)) return false;
  const j = JSON.parse(fs.readFileSync(f, 'utf8')); if (j.versione === versione) return false;
  j.versione = versione; fs.writeFileSync(f, JSON.stringify(j, null, 1) + '\n'); return true;
}

function cmdPrepara(o, cwd) {
  const d = JSON.parse(fs.readFileSync(o.decisione, 'utf8'));
  if (!d.rilascia) throw new Error('la decisione dice di NON rilasciare');
  const c = contesto(cwd), chi = ['-c', 'user.name=github-actions[bot]', '-c', 'user.email=41898282+github-actions[bot]@users.noreply.github.com'];
  /* 1. sul lavoro: versione + nota, build, check IDENTICO, campo versione dei rossi dichiarati, commit */
  git(cwd, ['checkout', '-q', '-B', 'rilascio-312/lavoro', d.sha]);
  const fv = path.join(cwd, FILE_VERSIONE);
  fs.writeFileSync(fv, alzaVersione(fs.readFileSync(fv, 'utf8'), d.versione, d.nota));
  execFileSync('node', ['tools/build-src.mjs'], { cwd, stdio: 'inherit', env: { ...process.env, CPM_FORZA_BUILD: '1' } });
  const chk = spawnSync('node', ['tools/check-src.mjs'], { cwd, encoding: 'utf8' });
  process.stdout.write(chk.stdout || ''); if (chk.status !== 0) throw new Error('check-src: il ricomposto NON e\' identico\n' + chk.stdout + chk.stderr);
  const html = fs.readFileSync(path.join(cwd, 'CARRIER-MANAGER-AV.html'), 'utf8');
  if (leggiVersione(html) !== d.versione) throw new Error(`CARRIER-MANAGER-AV.html non porta GAME_VERSION ${d.versione}`);
  sostituisciCampoVersione(cwd, d.versione);
  git(cwd, ['add', FILE_VERSIONE, 'CARRIER-MANAGER-AV.html', ...(fs.existsSync(path.join(cwd, FILE_ROSSI)) ? [FILE_ROSSI] : [])]);
  git(cwd, [...chi, 'commit', '-q', '-m', `${d.versione}: GAME_VERSION e nota (rilascio automatico del vagone)`, '-m', `${d.nota}\n\nTreno: ${d.corsa_url || d.corsa || 'locale'}`]);
  const lav = git(cwd, ['rev-parse', 'HEAD']);
  /* 2. [giro 338] su main: unione --no-ff; conflitti in docs/governo -> versione di main; altri -> FERMO
        (col rosso 338 la base era il ramo di appoggio, e main lo seguiva in fast-forward) */
  const viaPoc = !!d.basi.poc; /* [rosso 338] */
  const nomeBase = viaPoc ? 'il ramo di appoggio' : 'main'; /* [rosso 338] */
  git(cwd, ['checkout', '-q', '-B', 'rilascio-312/main', viaPoc ? d.basi.poc : d.basi.main]); /* [rosso 338] */
  const m = gitProva(cwd, [...chi, 'merge', '--no-ff', '--no-commit', 'rilascio-312/lavoro']);
  if (m.status !== 0) {
    const conf = git(cwd, ['diff', '--name-only', '--diff-filter=U']).split('\n').filter(Boolean);
    const altri = conf.filter(f => !f.startsWith('docs/governo/'));
    if (!conf.length || altri.length) { gitProva(cwd, ['merge', '--abort']); throw new Error(`unione in ${nomeBase} con conflitti fuori da docs/governo: ${altri.join(', ') || m.stderr}`); }
    for (const f of conf) {
      if (gitProva(cwd, ['cat-file', '-e', `HEAD:${f}`]).status === 0) git(cwd, ['checkout', '--ours', '--', f]), git(cwd, ['add', f]);
      else git(cwd, ['rm', '-q', '--', f]);
    }
    console.log(`conflitti risolti con la versione di ${nomeBase}: ${conf.join(', ')}`);
  }
  if (sostituisciCampoVersione(cwd, d.versione)) git(cwd, ['add', FILE_ROSSI]);
  const ultimo = { versione: d.versione, precedente: d.precedente, quando: new Date().toISOString(), tag: d.tag, modo: d.modo,
    ramo_lavoro: d.ramo, commit_provato: d.sha, commit_lavoro: lav, corsa_treno: d.corsa, corsa_url: d.corsa_url, unioni: d.unioni, nota: d.nota, treno: d.treno,
    deploy: d.modo === 'prova' ? 'saltato (modo prova)' : 'avviato dopo il push: esito nello stato del commit «rilascio-vagone» e nella corsa' };
  fs.mkdirSync(path.dirname(path.join(cwd, FILE_ULTIMO)), { recursive: true });
  fs.writeFileSync(path.join(cwd, FILE_ULTIMO), JSON.stringify(ultimo, null, 1) + '\n');
  git(cwd, ['add', FILE_ULTIMO]);
  const titoloLav = d.ramo;
  git(cwd, [...chi, 'commit', '-q', '-m', `${d.versione}: unione di ${titoloLav} (rilascio automatico del vagone)`, '-m', `${d.nota}\n\nTreno: ${d.corsa_url || d.corsa || 'locale'}`]);
  const nuovo = git(cwd, ['rev-parse', 'HEAD']);
  /* 3. main deve avanzare in fast-forward fino al commit nuovo (senza appoggio lo e' per costruzione: e' la sua base) */
  if (d.basi.main && gitProva(cwd, ['merge-base', '--is-ancestor', d.basi.main, nuovo]).status !== 0) throw new Error(`main (${d.basi.main}) non e' antenato del commit nuovo: niente fast-forward, mi fermo`);
  /* 4. tag annotato: il messaggio e' leggibile senza credenziali (API git/tags) */
  git(cwd, [...chi, 'tag', '-a', d.tag, nuovo, '-m', `${d.versione} — rilascio automatico del vagone\n\n${d.nota}\n\nTreno: ${d.corsa_url || d.corsa || 'locale'} · ${d.treno ? `${d.treno.verdi}/${d.treno.guardiani} verdi, rossi noti ${(d.treno.rossi_noti || []).length}, noti del runner ${(d.treno.rossi_noti_runner || []).length}` : ''}`]);
  /* 5. [giro 505] tag annotati dei rilasci manuali, su commit gia' in main (antenati del commit nuovo) */
  for (const t of d.tag_mancanti || []) {
    if (gitProva(cwd, ['merge-base', '--is-ancestor', t.commit, nuovo]).status !== 0) throw new Error(`tag mancante ${t.tag}: ${t.commit} non sta nella storia del main nuovo, mi fermo`);
    git(cwd, [...chi, 'tag', '-a', t.tag, t.commit, '-m', `${t.versione} — rilascio manuale, tag creato dal rilascio automatico del ${d.versione}\n\nCommit: ${t.commit} «${t.oggetto}»\nRegola: ${t.regola} (giro 505, PO-720)`]);
  }
  const r = { ...d, commit_lavoro: lav, commit_main: nuovo, ...(viaPoc ? { commit_poc: nuovo } : {}) /* [rosso 338] */ };
  fs.writeFileSync(o.decisione, JSON.stringify(r, null, 1) + '\n');
  console.log(`pronto: lavoro ${lav} · main ${nuovo} · tag ${d.tag}${(d.tag_mancanti || []).length ? ' · tag manuali ' + d.tag_mancanti.map(t => t.tag).join(', ') : ''}`);
  scriviOutput('commit_main', nuovo);
  return r;
}

function cmdPubblica(o, cwd) {
  const d = JSON.parse(fs.readFileSync(o.decisione, 'utf8')), c = contesto(cwd);
  if (!d.commit_main || !d.commit_lavoro) throw new Error('prima «prepara»');
  /* UN push atomico, senza force: se un ramo non avanza in fast-forward il server rifiuta TUTTO. [giro 338] lavoro + main + tag */
  const refs = [`${d.commit_lavoro}:refs/heads/${d.dest.lavoro}`, ...(d.dest.poc ? [`${d.commit_main}:refs/heads/${d.dest.poc}`] : []) /* [rosso 338] */, `${d.commit_main}:refs/heads/${d.dest.main}`, `refs/tags/${d.tag}:refs/tags/${d.tag}`,
    ...(d.tag_mancanti || []).map(t => `refs/tags/${t.tag}:refs/tags/${t.tag}`) /* [giro 505] stesso push atomico */];
  const r = spawnSync('git', ['push', '--atomic', '--porcelain', c.remoto, ...refs], { cwd, encoding: 'utf8' });
  process.stdout.write(r.stdout || ''); process.stderr.write(r.stderr || '');
  if (r.status !== 0) throw new Error('push atomico rifiutato (niente e\' stato pubblicato)');
  console.log(`pubblicato ${d.versione}: ${refs.join(' · ')}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const cmd = process.argv[2], o = args(), cwd = path.resolve(o.cwd || ROOT_DEF);
  try {
    if (cmd === 'decidi') await cmdDecidi(o, cwd);
    else if (cmd === 'prepara') cmdPrepara(o, cwd);
    else if (cmd === 'pubblica') cmdPubblica(o, cwd);
    else { console.error('uso: node tools/rilascio-vagone-312.mjs decidi|prepara|pubblica [--opzioni]'); process.exit(2); }
  } catch (err) { console.error('⛔ ' + err.message); riassunto(`⛔ **${cmd}**: ${err.message}`); process.exit(1); }
}
