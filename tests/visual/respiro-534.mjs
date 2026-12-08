#!/usr/bin/env node
/* [giro 534 · PO-734] GUARDIANO: NELLE SCHERMATE D'ATTESA DEL PREPARTITA LE TESTE RESPIRANO.
   Partita vera (misura-534.mjs: salvataggio save-190, notte, corpi accesi, disco acceso, 20 s fra scheda del prepartita e formazioni)
   con la CPU rallentata 4 volte (telefono lento). Si guardano i compiti delle teste (tutti passano da _dopo496 → _msg534) nelle fasi
   'matchday' e 'formations' e si misura la CATENA: compiti delle teste uno dietro l'altro senza un attimo libero (≤ 4 ms fra uno e il dopo).
   Braccio VERDE (codice del giro): catena massima ≤ S.verde_catena_max e le teste continuano a cuocere (ms di lavoro delle teste nelle
   schermate d'attesa ≥ S.verde_quota_min del rosso della stessa corsa); al cambio di schermata le teste hanno aspettato (attese ≥ 1).
   Braccio ROSSO (window.__CPM_NO_G534 = prima del giro): catena massima ≥ S.rosso_catena_min (il difetto: le teste tengono il filo
   principale per secondi di fila). Soglie in respiro-534-soglie.json, fissate dopo la misura dei due bracci (RAPPORTO-giro534.md).
   ⚠️ Banco headless: il battito assoluto delle schermate d'attesa a CPU x4 e' dominato dal disegno dei cambi di schermata (325 ms anche a
   teste spente): per questo si giudica la catena delle teste, non il battito.
   Uso: node respiro-534.mjs */
import fs from 'node:fs'; import { execFileSync } from 'node:child_process';
import { launchBrowser } from './lib/harness.mjs'; import { lentezzaMacchina, cpuPerTelefono } from './lib/macchina-690.mjs';
/* [giro 690 PO-801] IL TELEFONO SIMULATO E' LO STESSO SU OGNI MACCHINA. Prima: CPU rallentata x4 sempre. Sul treno la macchina e' gia'
   piu' lenta del banco e il x4 si sommava: catena massima del verde 526 ms il 5/12 (rosso) e 414 il 6/12 (verde per 36 ms), sul banco
   220. Ora si misura la lentezza della macchina (lib/macchina-690.mjs, lavoro fisso di JavaScript contro la mediana del banco) e si
   chiede alla CDP il rallentamento che porta QUESTA macchina al banco x4: sul banco resta x4. Una macchina piu' lenta del telefono di
   riferimento (fattore > 4) non si puo' accelerare: il guardiano lo dice e non giudica (= rosso). CPM_NO_G690=1 = x4 fisso di prima;
   CPM_CPU=<n> impone il rallentamento. Le soglie non cambiano. */
const M690 = await (async () => { const b = await launchBrowser(); try { return await lentezzaMacchina(b); } finally { await b.close(); } })();
const CPU690 = process.env.CPM_CPU ? +process.env.CPM_CPU : process.env.CPM_NO_G690 ? 4 : cpuPerTelefono(4, M690.fattore);
const LENTA690 = !process.env.CPM_CPU && !process.env.CPM_NO_G690 && M690.fattore > 4;
console.log(`macchina: lavoro di riferimento ${M690.ms} ms contro ${M690.rif} del banco (x${M690.fattore}, ${M690.metodo}: prove ${M690.prove && M690.prove.join(' ')}) → CPU rallentata x${CPU690}${LENTA690 ? ' — MACCHINA PIU\' LENTA DEL TELEFONO DI RIFERIMENTO' : ''}`);
const S = JSON.parse(fs.readFileSync(new URL('./respiro-534-soglie.json', import.meta.url)));
const braccio = no => { const f = `out/g534/misura-cpu${CPU690}-att20-disco${no ? '-no534' : ''}-guardiano.json`; try { fs.unlinkSync(f); } catch (e) {}
  try { execFileSync('node', ['misura-534.mjs'], { env: { ...process.env, CPM_CPU: String(CPU690), CPM_ATTESA: '20', CPM_BRACCI: 'verde', CPM_DISCO: '1', CPM_GIRI: '1', CPM_DUR: '3', CPM_NO534: no ? '1' : '0', CPM_NOPRE: '', CPM_TAG: '-guardiano' }, stdio: ['ignore', 'ignore', 'inherit'], timeout: 900000 }); } catch (e) {}
  try { return JSON.parse(fs.readFileSync(f))[0]; } catch (e) { return null; } };
const V = braccio(false), R = braccio(true), esiti = [];
const giudica = (k, ok, t) => { esiti.push({ k, ok }); console.log(`${ok === null ? '⚪' : ok ? '✅' : '❌'} ${k} ${t}`); };
const ok = x => x && !x.errore && x.catene534 && x.catene534.n > 0;
giudica('V', ok(V) && ok(R) ? (V.catene534.max <= S.verde_catena_max && V.catene534.oltre250 <= S.verde_oltre250_max && V.catene534.msTeste >= S.verde_quota_min * R.catene534.msTeste && V.res534 && V.res534.attese >= 1) : null,
  `verde: catena massima delle teste ${V && V.catene534 && V.catene534.max} ms (≤ ${S.verde_catena_max}) · lavoro in catene oltre 250 ms ${V && V.catene534 && V.catene534.oltre250} (≤ ${S.verde_oltre250_max}) · p95 ${V && V.catene534 && V.catene534.p95} ms · lavoro delle teste ${V && V.catene534 && V.catene534.msTeste} ms contro ${R && R.catene534 && R.catene534.msTeste} del rosso (≥ ${S.verde_quota_min}×) · respiri ${V && V.res534 && V.res534.respiri} · attese ${V && V.res534 && V.res534.attese} · battito max ${V && V.battitoAttesa} ms · teste pronte all'ingresso ${V && V.pronte0} · errori ${JSON.stringify(V && V.err)}`);
giudica('R', ok(R) ? R.catene534.max >= S.rosso_catena_min && R.catene534.oltre250 >= S.rosso_oltre250_min : null, `rosso __CPM_NO_G534: catena massima ${R && R.catene534 && R.catene534.max} ms (≥ ${S.rosso_catena_min}) · lavoro in catene oltre 250 ms ${R && R.catene534 && R.catene534.oltre250} (≥ ${S.rosso_oltre250_min}) · p95 ${R && R.catene534 && R.catene534.p95} ms · battito max ${R && R.battitoAttesa} ms`);
if (LENTA690) giudica('M', null, `non giudicato: questa macchina e' ${M690.fattore} volte piu' lenta del banco, oltre il telefono di riferimento (x4)`);
const male = esiti.filter(e => e.ok !== true); console.log(`respiro-534: ${esiti.length - male.length}/${esiti.length} come atteso${male.length ? ' — fuori: ' + male.map(e => e.k).join(' ') : ''}`); process.exit(male.length ? 1 : 0);
