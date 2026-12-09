#!/usr/bin/env node
/* [giro 929 · PO-714 pezzo 2] GUARDIANO guida-929 — I SUGGERIMENTI DEL PRIMO GIORNO.
   Parole del PO: «Il nuovo player deve capire che cosa fare già dal primo giorno». Tre nuvolette sul posto, una volta sola:
     veloce   — in Home, la prima volta che «Simula» e' acceso (Simula o «Vai al prossimo momento»);
     partita  — sulla pre-partita, le due strade (campo 2D o «Gioca solo i momenti salienti");
     saliente — al calcio d'inizio in gioco fluido, prima che una scena possa aprirsi (scegli l'azione), a partita in pausa.
   Sul gioco vero (?cpmtest=1 + window.__CPM_TIP929), telefono 412x915, carriera da professionista con suggerimenti929 = {}:
   A. con Simula spento nessuna nuvoletta; col prompt della partita aperto (una finestra della fila) nessuna nuvoletta anche con Simula
      acceso; chiuso il prompt compare «veloce», un tocco la chiude e il salvataggio la segna;
   B. dal prompt alla pre-partita: compare «partita», il tasto dei salienti c'e', un tocco la chiude;
   C. partita intera: «saliente» compare in gioco fluido PRIMA della prima scena, il minuto resta fermo mentre e' aperta, non e' mai a
      schermo in una fase hl_* (osservatore dentro la pagina ogni 20 ms), un tocco la chiude e poi la prima scena arriva;
   D. finita la partita il salvataggio ha partita + saliente + veloce; riaperta la Home con Simula acceso nessuna nuvoletta ritorna;
   E. ogni nuvoletta sta nello schermo, il testo e' ≥12 px; zero errori di pagina.
   Rosso CPM_ROSSO=1 → __CPM_NO_G929 (nessun suggerimento): deve cadere (uscita 0 se trova ko, 1 se resta verde = cieco).
   «Non giudicato» = rosso. Foto: CPM_FOTO929=<cartella> (jpg, dpr 2).
   Uso: cd tests/visual && CPM_CHROME=/opt/pw-browsers/chromium node guida-929.mjs */
import fs from 'fs';
import { apriCarriera166, apriPrompt166, chiudi166, sleep } from './lib/partita-166.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
if (!process.env.PLAYWRIGHT_BROWSERS_PATH) process.env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
const ROSSO = process.env.CPM_ROSSO === '1';
const FOTO = process.env.CPM_FOTO929 || '';
if (FOTO) fs.mkdirSync(FOTO, { recursive: true });
const fails = [], oks = [];
const ok = (c, m) => { (c ? oks : fails).push(m); console.log((c ? '  ✓ ' : '  ✗ ') + m); };
const init = { __CPM_TIP929: 1, ...(ROSSO ? { __CPM_NO_G929: 1 } : {}) };
const { page, b, srv, W, errs } = await apriCarriera166({ init, nome: 'Collaudo Primo Giorno', mobile: true, vel: '2', patch: { suggerimenti929: {}, weekLived: false } });
const tip = () => page.evaluate(() => { const e = document.querySelector('[data-cpm="sugg929"]'); if (!e) return null; const n = e.querySelector('[data-cpm="sugg929-nuvola"]').getBoundingClientRect();
  const t = [...e.querySelectorAll('*')].filter(x => x.children.length === 0 && (x.textContent || '').trim()).map(x => parseFloat(getComputedStyle(x).fontSize));
  return { k: e.getAttribute('data-sugg929'), top: n.top, bottom: n.bottom, left: n.left, right: n.right, W: innerWidth, H: innerHeight, minPx: Math.min(...t), testo: (e.innerText || '').replace(/\s+/g, ' ') }; }).catch(() => null);
const attendi = async (f, ms = 8000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const v = await f(); if (v) return v; await sleep(150); } return null; };
const foto = async (n) => { if (FOTO) await page.screenshot({ path: `${FOTO}/${n}.jpg`, type: 'jpeg', quality: 80 }).catch(() => {}); };
const visti = () => page.evaluate(() => { try { return window.__CPM_CAREER.snapshot().suggerimenti929 || null; } catch (e) { return null; } });
const fase = () => page.evaluate(() => (typeof window.__CPM_PHASE === 'function' ? window.__CPM_PHASE() : null)).catch(() => null);
const misura = (t, nome) => { ok(!!t && t.top >= 0 && t.bottom <= t.H && t.left >= 0 && t.right <= t.W, `«${nome}» sta nello schermo${t ? ` (${Math.round(t.top)}-${Math.round(t.bottom)} su ${t.H})` : ''}`); ok(!!t && t.minPx >= 12, `«${nome}»: testo ≥12 px (${t ? t.minPx : '-'})`); };
const tocca = async () => { await page.evaluate(() => { const e = document.querySelector('[data-cpm="sugg929"]'); if (e) e.click(); }); await sleep(400); };
try {
  ok(W != null, `settimana con giornata di lega trovata (${W})`);
  console.log('A) Home: «veloce»');
  await sleep(1500);
  ok(!(await tip()), 'con Simula spento (settimana da vivere) nessuna nuvoletta');
  const pr = await apriPrompt166(page);
  ok(!!pr && pr.bottoni.length > 0, 'prompt della partita aperto');
  await page.evaluate(() => window.__CPM_CAREER.patch({ weekLived: true })); await sleep(2000);
  ok(!(await tip()), 'col prompt aperto (finestra della fila) nessuna nuvoletta');
  await page.evaluate(() => window.__CPM_CAREER.dismiss()); await sleep(300);
  const sAcc = await page.evaluate(() => { const s = document.querySelector('button[data-cpm="simula-v2"]'); return s ? !s.disabled : null; });
  ok(sAcc === true, `Simula acceso in Home (${sAcc})`);
  const v = await attendi(tip, 6000);
  ok(!!v && v.k === 'veloce', `chiuso il prompt compare «veloce» (${v ? v.k : 'assente'})`);
  ok(!!v && /Simula/.test(v.testo) && /Vai al prossimo momento/.test(v.testo), 'il testo nomina «Simula» e «Vai al prossimo momento»');
  misura(v, 'veloce'); await foto('929-veloce');
  await tocca();
  ok(!!v && !(await tip()), 'un tocco la chiude');
  const s1 = await visti(); ok(!!s1 && s1.veloce === true, `salvata «veloce» (${JSON.stringify(s1)})`);

  console.log('B) pre-partita: «partita»');
  await apriPrompt166(page);
  await page.evaluate(() => { const b = [...document.querySelectorAll('[data-cpm="partita23"] button')].find(x => /^Gioca la partita/.test((x.textContent || '').trim())); if (b) b.click(); });
  for (let i = 0; i < 30 && (await fase()) !== 'matchday'; i++) { await page.evaluate(() => { try { window.__CPM_CAREER.dismiss(); } catch (e) {} }); await sleep(400); }
  const p = await attendi(tip, 8000);
  ok(!!p && p.k === 'partita', `sulla pre-partita compare «partita» (${p ? p.k : 'assente'}, fase ${await fase()})`);
  ok(!!p && /Gioca la partita/.test(p.testo) && /Gioca solo i momenti salienti/.test(p.testo), 'il testo nomina le due strade');
  ok(await page.evaluate(() => !!document.querySelector('[data-cpm="solo-243"]')), 'il tasto dei salienti c\'e\' sotto la nuvoletta');
  misura(p, 'partita'); await foto('929-partita');
  await tocca(); ok(!!p && !(await tip()), 'un tocco la chiude');

  console.log('C) gioco fluido: «saliente» prima della prima scena');
  await page.evaluate(() => { window.__G929 = { hl: 0, primaScena: null, tip: null }; const G = window.__G929;
    setInterval(() => { const f = window.__CPM_PHASE ? window.__CPM_PHASE() : null; const t = !!document.querySelector('[data-cpm="sugg929"][data-sugg929="saliente"]');
      if (t && /^hl_/.test(String(f))) G.hl++; if (t && !G.tip) G.tip = { f, at: Date.now() }; if (/^hl_/.test(String(f)) && !G.primaScena) G.primaScena = { at: Date.now() }; }, 20); });
  for (let i = 0; i < 80; i++) { const f = await fase(); if (f === 'playing') break;
    await page.evaluate(() => { const B = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null && /^(Gioca la partita|Vedi le formazioni|Continua|Avanti|Vai in campo|In campo|Entra in campo|Ingresso in campo)/i.test((x.textContent || '').trim())); const b = B[B.length - 1]; if (b) b.click(); }).catch(() => {});
    await sleep(500); }
  ok((await fase()) === 'playing', 'la partita e\' in gioco fluido');
  const s = await attendi(tip, 120000);
  const G0 = await page.evaluate(() => window.__G929);
  ok(!!s && s.k === 'saliente', `compare «saliente» al calcio d'inizio (${s ? s.k : 'assente'})`);
  ok(!!G0.tip && G0.tip.f === 'playing', `compare in gioco fluido (${G0.tip ? G0.tip.f : '-'})`);
  ok(!!G0.tip && (!G0.primaScena || G0.primaScena.at > G0.tip.at), 'compare prima della prima scena');
  misura(s, 'saliente'); await foto('929-saliente');
  const m0 = await page.evaluate(() => (window.__CPM_BALL3 ? ((window.__CPM_BALL3() || {}).c | 0) : null)); await sleep(3500);
  const m1 = await page.evaluate(() => (window.__CPM_BALL3 ? ((window.__CPM_BALL3() || {}).c | 0) : null));
  ok(!!s && m0 != null && m0 === m1, `a nuvoletta aperta il minuto e' fermo (${m0} → ${m1})`);
  ok(!!s && !!(await tip()), 'resta aperta finche\' non la si tocca');
  await tocca(); ok(!!s && !(await tip()), 'un tocco la chiude');
  await page.evaluate(() => window.__CPM_AUTOPLAY(true, { seed: 9290, policy: 'seeded', tickMs: 300 }));
  const sc = await attendi(() => page.evaluate(() => window.__G929.primaScena), 90000);
  ok(!!s && !!sc, 'dopo il tocco la partita riprende e arriva la prima scena');
  for (let i = 0; i < 700 && (await fase()) !== 'ended'; i++) await sleep(500);
  const G1 = await page.evaluate(() => window.__G929);
  ok((await fase()) === 'ended', 'partita finita');
  ok(G1.hl === 0, `la nuvoletta non e' mai a schermo in un highlight (${G1.hl} campioni)`);
  ok(!(await tip()), 'nessuna nuvoletta alla fine');

  console.log('D) salvataggio e una volta sola');
  await chiudi166(page, { tetto: 60000 }); await sleep(800);
  const s2 = await visti();
  ok(!!s2 && s2.partita === true && s2.saliente === true && s2.veloce === true, `salvate le tre chiavi (${JSON.stringify(s2)})`);
  for (let i = 0; i < 6; i++) { await page.evaluate(() => { try { window.__CPM_CAREER.dismiss(); } catch (e) {} }); await sleep(250); }
  await page.evaluate(() => window.__CPM_CAREER.patch({ weekLived: true })); await sleep(2500);
  const again = await tip(); ok(!again, `in Home la nuvoletta non ritorna (${again ? again.k : 'assente'})`);
  ok(errs.length === 0, `nessun errore di pagina (${errs.length}${errs.length ? ': ' + errs[0] : ''})`);
} catch (e) { ok(false, 'eccezione: ' + String(e && e.message || e).slice(0, 200)); }
await b.close(); srv.close();
console.log(`\n[${ROSSO ? 'ROSSO' : 'VERDE'}] guida-929: ${oks.length} ok · ${fails.length} ko`);
if (ROSSO) { console.log(fails.length ? 'braccio rosso: il guardiano vede il difetto (atteso)' : 'braccio rosso VERDE: il guardiano e\' cieco'); process.exit(fails.length ? 0 : 1); }
process.exit(fails.length ? 1 : 0);
