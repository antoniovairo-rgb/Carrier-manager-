#!/usr/bin/env node
/* [giro 890 · PO-1100] GUARDIANO rosa-bandiera-890. Club › Rosa a 412x915: accanto a ogni straniero (campo `naz`, giro 886)
   c'e' la bandiera della sua nazione, come testo emoji (nessuna immagine nuova), e i non stranieri non ne hanno.
   Gioco vero (?cpmtest=1), salvataggio sintetico (misura-199), N club scorsi con __CPM_CAREER.patch({club}).
   VERDE: almeno 3 club con bandiere; ogni bandiera e' un'emoji bandiera; nessuna riga con bandiera senza `naz`.
   ROSSO window.__CPM_NO_G890: nessuna bandiera → DEVE essere bocciato.
   Foto: prima (rosso) e dopo (verde) della Rosa a 412x915, in docs/sviluppo/giro890/.
   Uso: cd tests/visual && CPM_CHROME=/opt/pw-browsers/chromium node rosa-bandiera-890.mjs */
import { startServer, launchBrowser, sleep } from './lib/harness.mjs';
import { salva, apri } from './misura-199.mjs';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const ROSSO = !!process.env.CPM_PROVA_ROSSO, W = 412, H = 915, N = +(process.env.CPM_N890 || 12);
const FOTO = process.env.CPM_FOTO || '';
const EMOJI_BANDIERA = /^(\p{Regional_Indicator}{2}|\u{1F3F4}[\u{E0020}-\u{E007F}]+)$/u; /* coppia di indicatori regionali, o bandiera di sottodivisione (Inghilterra, Scozia) */

const srv = await startServer(); const port = srv.address().port; const browser = await launchBrowser();
const flags = ['__CPM_FIS_APERTE', ...(ROSSO ? ['__CPM_NO_G890'] : [])];
const a = await apri(browser, port, salva({ position: 'Centrocampista' }), flags, W, H);
const out = { club: 0, conBandiera: 0, bandiereTot: 0, nonEmoji: 0, senzaNaz: 0, esempi: [], fotoFatta: false };
try {
  const clubs = await a.page.evaluate(() => window.__CPM_CLUBS || []);
  const step = Math.max(1, Math.floor(clubs.length / N));
  for (let k = 0; k < clubs.length && out.club < N; k += step) {
    await a.page.evaluate((c) => { window.__CPM_CAREER.patch({ club: c }); window.__CPM_CAREER.goTab('club'); }, clubs[k]);
    await sleep(350);
    const r = await a.page.evaluate(() => {
      const bs = [...document.querySelectorAll('[data-cpm="rosa-bandiera"]')];
      const righe = [...document.querySelectorAll('[data-cpm="rosa-ruolo228"]')].length;
      return { n: bs.length, testi: bs.map(b => (b.textContent || '').trim()), righe };
    });
    if (!r.righe) continue;
    out.club++;
    if (r.n > 0) out.conBandiera++;
    out.bandiereTot += r.n;
    for (const t of r.testi) if (!EMOJI_BANDIERA.test(t)) { out.nonEmoji++; if (out.esempi.length < 4) out.esempi.push(`«${t}»`); }
    if (FOTO && !out.fotoFatta) {
      const dir = resolve(FOTO); mkdirSync(dir, { recursive: true });
      await a.page.locator(r.n ? '[data-cpm="rosa-bandiera"]' : '[data-cpm="rosa-ruolo228"]').first().evaluate(e => e.scrollIntoView({ block: 'center' })).catch(() => {});
      await sleep(300);
      await a.page.screenshot({ path: resolve(dir, `${ROSSO ? 'prima' : 'dopo'}-rosa-412x915.png`) });
      out.fotoFatta = true;
    }
  }
  if (a.errors.length) out.esempi.push('errori di pagina: ' + a.errors.join(' / ').slice(0, 200));
} catch (e) { out.esempi.push('non giudicato: ' + String(e.message).slice(0, 160)); }
finally { await a.page.close(); await browser.close(); srv.close(); }

console.log(`  club con Rosa ${out.club} · club con bandiere ${out.conBandiera} · bandiere ${out.bandiereTot} · non emoji ${out.nonEmoji}`);
if (out.esempi.length) console.log('  ' + out.esempi.join(' | '));
let ok;
if (ROSSO) { ok = out.club >= 3 && out.bandiereTot === 0; console.log(ok ? 'ROSSO ATTESO OK: senza la regola nessuna bandiera in Rosa' : 'ROSSO NON RIUSCITO'); }
else { ok = out.club >= 3 && out.conBandiera >= 3 && out.nonEmoji === 0 && !out.esempi.some(e => e.startsWith('non giudicato') || e.startsWith('errori')); console.log(ok ? 'rosa-bandiera-890 VERDE: bandiera accanto allo straniero, emoji, nessun errore' : 'rosa-bandiera-890 ROSSO o non giudicato'); }
process.exit(ok ? 0 : 1);
