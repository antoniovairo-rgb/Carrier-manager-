#!/usr/bin/env node
/* [giro 474 · PO-700] IL VOLTO DI UN RITRATTO QUALUNQUE SULLA TESTA 3D — strumento per la madre.
   Dato il percorso di UN ritratto che sta FUORI dal repo, produce le tavole 3D di quel volto (davanti · tre quarti · lato · dietro, di giorno
   e di notte) col codice VERO del gioco (blocco TESTE470 di src/16, sul banco tests/visual/teste-470.html).
   NON salva nel repo ne' il ritratto ne' i dati derivati:
     · il ritratto viene letto dal suo percorso e servito al banco in memoria (rotta finta del browser), mai copiato;
     · le misure del ritratto (occhi, bocca, sagoma, colori: tools/teste-467.py) restano in memoria e, se chieste con --misure, vanno a video;
     · le tavole si scrivono in una cartella FUORI dal repo (di default una cartella temporanea nuova; --fuori per sceglierla);
     · lo strumento si rifiuta se il ritratto o la cartella d'uscita stanno dentro il repo.
   Uso:
     node tools/volto-474.mjs /percorso/ritratto.png
     node tools/volto-474.mjs /percorso/ritratto.jpg --capelli "ricci medi" --barba --fuori /tmp/prova --lod lod0 --lato 420 --misure
   Opzioni:
     --capelli "<testo>"  come nel catalogo delle figurine (rasati · stempiati · corti · mossi · ricci · ricci medi · afro · lunghi raccolti · caschetto);
                          decide SOLO quanto volume puo' avere la chioma. Senza: «corti».
     --barba              la barba copre la mandibola (barba corta o piena). Senza: no (rasato, baffi, pizzetto).
     --pelle rrggbb       carnagione del corpo. Senza: misurata sul ritratto come nel giro 225 (riquadro di guance e naso).
     --lod lod0|lod1|lod2 livello di dettaglio (lod0). --lato px (420). --ore giorno,notte. --470 rende col codice del giro 470 (confronto).
     --con-ritratto       mette il ritratto nella prima casella della tavola (la tavola resta fuori dal repo).
     --vecchia            la lettura del giro 474 (teste-467 sull'immagine cosi' com'e', nessun controllo): solo per confronto.
   [giro 478 · PO-702/703] LETTURA ROBUSTA di default (tools/volto-478.py): il volto viene cercato dovunque sia e di qualunque misura, il
   ritratto viene raddrizzato, portato alla posizione e alla scala delle figurine, il fondo sostituito col chiaro delle figurine; al banco
   va l'immagine NORMALIZZATA (in memoria, mai scritta). Il ritratto puo' non essere quadrato. Se la lettura non e' affidabile lo strumento
   RIFIUTA con un messaggio («scatta piu' frontale…») ed esce con codice 3, senza produrre tavole.
   Serve: python3 con numpy e Pillow (misura del ritratto) e il browser del banco (CPM_CHROME, come per i guardiani). */
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const QUI = path.dirname(fileURLToPath(import.meta.url)), REPO = path.resolve(QUI, '..');
const arg = process.argv.slice(2), opz = { capelli: 'corti', barba: false, lod: 'lod0', lato: 420, ore: 'giorno,notte' }; let ritratto = null;
for (let i = 0; i < arg.length; i++) { const a = arg[i]; if (a === '--barba') opz.barba = true; else if (a === '--misure') opz.misure = true; else if (a === '--470') opz.v470 = true; else if (a === '--con-ritratto') opz.conRitratto = true; else if (a === '--vecchia') opz.vecchia = true; else if (/^--(capelli|pelle|lod|lato|ore|fuori)$/.test(a)) opz[a.slice(2)] = arg[++i]; else if (!a.startsWith('--') && !ritratto) ritratto = a; else { console.error('opzione sconosciuta:', a); process.exit(2); } }
if (!ritratto) { console.error('uso: node tools/volto-474.mjs /percorso/ritratto.png [--capelli "ricci medi"] [--barba] [--fuori cartella] (vedi la testa del file)'); process.exit(2); }
const dentro = p => { const r = path.relative(REPO, path.resolve(p)); return !r.startsWith('..') && !path.isAbsolute(r); };
ritratto = path.resolve(ritratto); if (!fs.existsSync(ritratto)) { console.error('ritratto non trovato:', ritratto); process.exit(2); }
if (dentro(ritratto)) { console.error('il ritratto sta DENTRO il repo: questo strumento lavora solo su ritratti esterni (per le figurine del gioco: tests/visual/teste-470.mjs)'); process.exit(2); }
const fuori = path.resolve(opz.fuori || fs.mkdtempSync(path.join(os.tmpdir(), 'volto-474-')));
if (dentro(fuori)) { console.error('la cartella d\'uscita sta DENTRO il repo: scegline una fuori (--fuori)'); process.exit(2); }
fs.mkdirSync(fuori, { recursive: true });
/* 1) misura del ritratto: lo stesso codice del catalogo (tools/teste-467.py) e la carnagione del giro 225, tutto in memoria */
const py = `
import sys, json, importlib.util, os
import numpy as np
from PIL import Image
base, f, cap, barba = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
def carica(nome, file):
    sp = importlib.util.spec_from_file_location(nome, os.path.join(base, 'tools', file)); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m
t467 = carica('t467', 'teste-467.py'); fig = carica('fig', 'teste-470-figurine.py')
vecchia = sys.argv[5] == '1'
v478 = carica('v478', 'volto-478.py')
e = v478.leggi_robusta(Image.open(f), cap, barba == '1', vecchia)
if not e['ok']:
    print(json.dumps({'rifiuto': e['messaggio'], 'motivo': e['motivo'], 'misure': e['misure']})); sys.exit(3)
r = e['riga']; im = Image.open(f).convert('RGB'); w, h = im.size; n = im if vecchia else e['img']; nw, nh = n.size; b64 = None
if not vecchia:
    import io, base64
    b = io.BytesIO(); n.save(b, 'PNG'); b64 = base64.b64encode(b.getvalue()).decode()
a = np.asarray(n.crop((int(nw * .40), int(nh * .36), int(nw * .60), int(nh * .50)))).reshape(-1, 3).astype(float); m = np.median(a, axis=0)
print(json.dumps({'riga': r[:8] + [fig.classe(cap), r[9], 1 if barba == '1' else 0], 'pelle': '%02x%02x%02x' % tuple(int(round(v)) for v in m), 'lato': [w, h], 'fiducia': e['fiducia'], 'misure': e['misure'], 'png': b64}))
`;
const mis = spawnSync('python3', ['-B', '-c', py, REPO, ritratto, opz.capelli, opz.barba ? '1' : '0', opz.vecchia ? '1' : '0'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
if (mis.status === 3) { let R = {}; try { R = JSON.parse(mis.stdout.trim().split('\n').pop()); } catch (e) {} console.error('RITRATTO RIFIUTATO — ' + (R.rifiuto || 'lettura non affidabile') + (opz.misure ? '\n' + JSON.stringify(R.misure) : '') + '\n(nessuna tavola prodotta; --vecchia per la lettura del giro 474, senza controlli)'); process.exit(3); }
if (mis.status !== 0) { console.error('misura del ritratto fallita (servono python3, numpy, Pillow; il ritratto dev\'essere un mezzo busto di fronte su fondo chiaro):\n' + (mis.stderr || '').split('\n').slice(-4).join('\n')); process.exit(1); }
const M = JSON.parse(mis.stdout.trim().split('\n').pop()); if (opz.pelle) M.pelle = opz.pelle.replace('#', '');
if (opz.misure) console.log('misure (millesimi del lato): occhi', M.riga[0], '· bocca', M.riga[1], '· cima', M.riga[2], '· capelli #' + M.riga[6], '· classe', M.riga[8], '· barba sulla mandibola', M.riga[10], '· carnagione #' + M.pelle, '· immagine', M.lato.join('×'), opz.vecchia ? '' : '· controlli ' + JSON.stringify(M.misure));
if (opz.vecchia && M.lato[0] !== M.lato[1]) console.log('⚠️ il ritratto non e\' quadrato (' + M.lato.join('×') + '): viene letto come quadrato, il volto puo\' uscire deformato');
/* 2) il banco, col ritratto servito in memoria */
const { startServer, launchBrowser, installCdnRoutes } = await import(path.join(REPO, 'tests/visual/lib/harness.mjs'));
const { PNG } = await import(path.join(REPO, 'tests/visual/node_modules/pngjs/lib/png.js')).then(m => m.default || m);
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); const ctx = await b.newContext({ viewport: { width: 700, height: 700 } }); await installCdnRoutes(ctx); const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
const corpo = M.png ? Buffer.from(M.png, 'base64') : fs.readFileSync(ritratto), tipo = M.png ? 'image/png' : /\.jpe?g$/i.test(ritratto) ? 'image/jpeg' : /\.webp$/i.test(ritratto) ? 'image/webp' : 'image/png';
if (!opz.vecchia) console.log('lettura robusta: accettata (fiducia ' + M.fiducia + '); al banco va il ritratto normalizzato' + (opz.conRitratto ? ' (e\' quello della prima casella)' : ''));
await p.route('**/__volto474__', r => r.fulfill({ status: 200, contentType: tipo, body: corpo }));
if (opz.v470) await p.addInitScript(() => { window.__CPM_NO_G474 = 1; });
await p.goto(`http://localhost:${port}/tests/visual/teste-470.html`); await p.waitForFunction(() => window.LAB_PRONTO || window.LAB_ERR, null, { timeout: 60000 }); { const e = await p.evaluate(() => window.LAB_ERR); if (e) { console.error(e); process.exit(1); } }
const VISTE = [['davanti', 0, 2], ['tre quarti', 45, 2], ['di lato', 90, 2], ['da dietro', 180, 4]], ORE = opz.ore.split(','), L = +opz.lato;
const r = await p.evaluate(async ([riga, pelle, lod, VISTE, L, ORE]) => { const c = await LAB.corpo(lod); LAB.mostra(lod); await new Promise(res => _prep470(res)); TESTE470.dati.t.volto = riga;
  const t0 = performance.now(); testa470(c.av, { n: 'volto', file: '/__volto474__', p: pelle }); while (!(c.av.userData.testa470 && c.av.userData.testa470.pronta && c.av.userData.testa470.geo) && performance.now() - t0 < 30000) await new Promise(r => setTimeout(r, 30));
  const R = { ms: Math.round(performance.now() - t0), pronta: !!(c.av.userData.testa470 && c.av.userData.testa470.pronta), err: window.__CPM_ERR470 || null, ore: {} }; for (const ora of ORE) { LAB.luce(ora); R.ore[ora] = VISTE.map(([, az, el]) => LAB.scatta(lod, az, el, 1.05, L)); }
  R.fig = await new Promise(res => { const im = new Image(); im.onload = () => { const cv = document.createElement('canvas'); cv.width = cv.height = L; cv.getContext('2d').drawImage(im, 0, 0, L, L); res(cv.toDataURL('image/png')); }; im.src = '/__volto474__'; }); return R; }, [M.riga, M.pelle, opz.lod, VISTE, L, ORE]);
await b.close(); srv.close();
if (!r.pronta || r.err) { console.error('testa non pronta:', r.err || 'tempo scaduto', err.slice(0, 2)); process.exit(1); }
const png = u => PNG.sync.read(Buffer.from(u.split(',')[1], 'base64')), scritte = [];
for (const ora of ORE) { const celle = (opz.conRitratto ? [r.fig] : []).concat(r.ore[ora]), W = 10 + celle.length * (L + 10), H = L + 20, sh = new PNG({ width: W, height: H }); for (let i = 0; i < W * H; i++) { sh.data[i * 4] = sh.data[i * 4 + 1] = sh.data[i * 4 + 2] = 17; sh.data[i * 4 + 3] = 255; }
  celle.forEach((u, ci) => { const im = png(u); PNG.bitblt(im, sh, 0, 0, Math.min(L, im.width), Math.min(L, im.height), 10 + ci * (L + 10), 10); }); const dove = path.join(fuori, `volto-474-${ora}${opz.v470 ? '-codice470' : ''}.png`); fs.writeFileSync(dove, PNG.sync.write(sh)); scritte.push(dove); }
console.log(`testa cotta in ${r.ms} ms · colonne: ${opz.conRitratto ? 'ritratto · ' : ''}davanti · tre quarti · lato · dietro`); for (const s of scritte) console.log(s);
console.log('nel repo non e\' stato scritto nulla (ritratto servito in memoria, misure in memoria, tavole in ' + fuori + ')');
