/* [giro 460 PO-695] GUARDIANO «i 14 soprannomi tornano» — decisione PO 28/11: «Torno a FC Hornets», «I soprannomi vanno bene»,
   «Tutti i 14» (rischio a carico del PO, come per le citta' del 17/11). I 14 club della classe B del rapporto 453 tornano al nome e
   alla sigla di main 7.999.220; gli altri 26 del giro 453 restano di fantasia (li giudica nomi-453).
   A · i 14 hanno nome e sigla di prima; nome corto (nomeCorto296) <= 10 e unico; i 26 restano coi nomi del 453.
   B · AUDIT a 0 hit con l'eccezione dichiarata; la lista 453 contiene ancora le 14 parole (non e' stata svuotata).
   C · MIGRAZIONE: un salvataggio col nome del giro 453 (anche Primavera/U19, sigla accanto) torna al nome e alla sigla di prima,
       idempotente, senza righe perse.
   D · CLASSIFICA a schermo (telefono 390x844, deviceScaleFactor 2): Premier, Championship, Liga Ibérica, Lega B coi nomi o le sigle
       di prima, nessun nome/sigla del 453 dei 14.
   ROSSO: CPM_ROSSO460=1 accende __CPM_NO_G460 (nomi del giro 453): A, C e D devono vedere i nomi del 453; in B l'eccezione e' spenta,
   quindi coi nomi di prima (__CPM_NO_G453 + __CPM_NO_G460) l'audit deve trovare le 14 parole.
   [giro 464 PO-698, PO 28/11 «Solo la Championship»] anche i 12 club della classe A FUORI dalla Championship (Aston, Sociedad,
   Manzanares, Munchen, Koln, Emscher 04, Monaco, Pau, Farense, Antwerp, Kasimpasa, Salernum 1919) tornano come in main 7.999.220,
   stadi compresi (Aston Park, Stadio Salernum, München Arena); restano di fantasia solo i 14 della Championship. Il rosso accende
   anche __CPM_NO_G464. Le classifiche diventano nove (Premier, Championship, Liga Ibérica, Deutsche Liga, Ligue Nationale, Lega B,
   Liga Belga, Liga Lusitana, Liga Anatolica); prefisso delle foto CPM_FOTO_PREF (predefinito 460).
   «Non giudicato» = rosso. Foto: CPM_FOTO460=<cartella>. Uso: cd tests/visual && node soprannomi-460.mjs && CPM_ROSSO460=1 node soprannomi-460.mjs */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const ROSSO = process.env.CPM_ROSSO460 === '1';
const FOTO = process.env.CPM_FOTO460 || '';
if (FOTO) fs.mkdirSync(FOTO, { recursive: true });
const DUMP = JSON.parse(fs.readFileSync(new URL('./fixtures/save-c177-s5w20.json', import.meta.url)));
/* id → [nome, sigla] di main 7.999.220 (PR), del giro 453 (G453), parola del soprannome, lega */
const T = {
  wat: ['FC Hornets', 'HOR', 'FC Colnemead', 'CNM', 'Hornets', 'Championship'],
  qpr: ['FC Queensway', 'QUE', 'FC Whitlock', 'WTK', 'Queensway', 'Championship'],
  milw: ['FC Bermondsey', 'BMD', 'FC Riverlane', 'RVL', 'Bermondsey', 'Championship'],
  mid: ['FC Teesside', 'TES', 'FC Ironmouth', 'IRM', 'Teesside', 'Championship'],
  whu: ['FC Hammers', 'HAM', 'FC Eastwharf', 'EWF', 'Hammers', 'Premier Division'],
  eve: ['FC Goodison', 'GDS', 'FC Northdock', 'NDK', 'Goodison', 'Premier Division'],
  lei: ['FC Foxshire', 'FOX', 'FC Soarvale', 'SRV', 'Foxshire', 'Premier Division'],
  ful: ['FC Craven', 'CRA', 'FC Millbourne', 'MLB', 'Craven', 'Premier Division'],
  bre: ['FC Griffin', 'GRI', 'FC Bransholt', 'BHT', 'Griffin', 'Premier Division'],
  che: ['FC Stamford', 'STA', 'FC Kingsreach', 'KGR', 'Stamford', 'Premier Division'],
  vill: ['FC Submarino', 'SUB', 'FC Naranjal', 'NRJ', 'Submarino', 'Liga Ibérica'],
  esp: ['FC Sarrià', 'SRR', 'FC Tibidabo', 'TBD', 'Sarrià', 'Liga Ibérica'],
  vld: ['FC Pucela', 'PUC', 'FC Vallisoletano', 'VLS', 'Pucela', 'Liga Ibérica 2'],
  bres: ['FC Leonessa', 'LNS', 'FC Cidneo', 'CDN', 'Leonessa', 'Lega B'],
  /* [giro 464] classe A fuori dalla Championship */
  avl: ['FC Aston', 'AST', 'FC Heathmoor', 'HTM', 'Aston', 'Premier Division'],
  rsoc: ['FC Sociedad', 'SOC', 'FC Donostiarra', 'DNS', 'Sociedad', 'Liga Ibérica'],
  atm: ['AT Manzanares', 'ATM', 'FC Meseta Sur', 'MSU', 'Manzanares', 'Liga Ibérica'],
  bay: ['FC Munchen', 'MUC', 'FC Alpenland', 'APL', 'Munchen', 'Deutsche Liga'],
  kol: ['FC Koln', 'KLN', 'FC Rheinbogen', 'RHB', 'Koln', 'Deutsche Liga'],
  s04: ['FC Emscher 04', 'EMS', 'FC Emschertal', 'EMT', 'Emscher 04', 'Deutsche Liga 2'],
  mon: ['FC Monaco', 'MCO', 'FC Rocher', 'ROC', 'Monaco', 'Ligue Nationale'],
  pau: ['FC Pau', 'PAU', 'FC Béarnais', 'BEA', 'FC Pau', 'Ligue Nationale 2'],
  farense: ['FC Farense', 'FAR', 'FC Algarvio', 'AGV', 'Farense', 'Liga Lusitana'],
  ant: ['FC Antwerp', 'ANT', 'FC Schelde', 'SCD', 'Antwerp', 'Liga Belga'],
  kas: ['FC Kasimpasa', 'KAS', 'FC Haliç', 'HLC', 'Kasimpasa', 'Liga Anatolica'],
  sal: ['FC Salernum 1919', 'SLR', 'FC Costiera', 'CST', '1919', 'Lega B'],
};
/* [giro 464] stadi: main 7.999.220 / giro 453 */
const STADI = { avl: ['Aston Park', 'Heathmoor Park'], sal: ['Stadio Salernum', 'Stadio della Costiera'], bay: ['München Arena', 'Alpenland Arena'] };
const RESTANO = { lut: 'FC Dunmere', wba: 'FC Tipworth', sto: 'FC Kilnford', nor: 'FC Broadmere', ips: 'FC Orwick', car: 'FC Llanmere' };
const PREF = process.env.CPM_FOTO_PREF || '460';
const ids = Object.keys(T);
const atteso = id => ROSSO ? [T[id][2], T[id][3]] : [T[id][0], T[id][1]];
const altro = id => ROSSO ? [T[id][0], T[id][1]] : [T[id][2], T[id][3]];
const fails = [], oks = [];
const ok = (c, m) => { (c ? oks : fails).push(m); console.log((c ? '  ✓ ' : '  ✗ ') + m); };
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

async function apri(b, port, { flags = [], carriera = true, w = 390, h = 844, dsf = 1 } = {}) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf, hasTouch: true, isMobile: true });
  const page = await ctx.newPage(); await installCdnRoutes(page);
  const errs = []; page.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await page.addInitScript(([d, fl]) => { window.__CPM_GLB = false; for (const f of fl) window[f] = 1;
    try { if (d) for (const k in d) localStorage.setItem(k, d[k]); } catch (e) {} }, [carriera ? DUMP : null, flags]);
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 });
  await sleep(1200);
  if (carriera) {
    try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 6000 }); } catch (e) {}
    await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 30000 }).catch(() => {});
    await sleep(1500);
    await page.evaluate(() => { try { window.__CPM_CAREER.resolveOpening(); } catch (e) {} try { window.__CPM_CAREER.dismiss(); } catch (e) {} });
    await sleep(500);
  }
  return { ctx, page, errs };
}

const srv = await startServer(); const port = srv.address().port;
const b = await launchBrowser();
try {
  console.log(`soprannomi-460 ${ROSSO ? '[ROSSO __CPM_NO_G460]' : '[verde]'}`);
  const flags = ROSSO ? ['__CPM_NO_G460', '__CPM_NO_G464'] : [];
  {
    const { page, ctx, errs } = await apri(b, port, { flags, carriera: false });
    await page.waitForFunction(() => typeof window.__CPM_MIGRATE === 'function' && typeof window._auditCopyright === 'function' && typeof window.__CPM_CORTI296 === 'function', null, { timeout: 60000 });
    const d = await page.evaluate(() => ({ cl: CLUBS.map(c => [c.id, c.n, c.a]), corti: window.__CPM_CORTI296(), hits: window._auditCopyright(), stadi: CLUB_STADIUMS,
      zone: typeof _CR_ZONE453 !== 'undefined' ? _CR_ZONE453 : [] }));
    const by = Object.fromEntries(d.cl.map(([i, n, a]) => [i, [n, a]]));
    const sb = ids.filter(i => !by[i] || by[i][0] !== atteso(i)[0] || by[i][1] !== atteso(i)[1]);
    ok(sb.length === 0, `A · ${ids.length - sb.length}/${ids.length} club con nome e sigla ${ROSSO ? 'del giro 453' : 'di prima (main 7.999.220)'}${sb.length ? ' — ' + sb.slice(0, 3).map(i => i + '=' + (by[i] || []).join('/')).join(', ') : ''}`);
    const rs = Object.keys(RESTANO).filter(i => !by[i] || by[i][0] !== RESTANO[i]);
    const ss = Object.keys(STADI).filter(i => d.stadi[i] !== STADI[i][ROSSO ? 1 : 0]);
    ok(ss.length === 0, `A · stadi ${ROSSO ? 'del 453' : 'di prima'}: ${Object.keys(STADI).length - ss.length}/${Object.keys(STADI).length}${ss.length ? ' — ' + ss.map(i => i + '=' + d.stadi[i]).join(', ') : ''}`);
    ok(rs.length === 0, `A · i nomi di fantasia della Championship restano (${Object.keys(RESTANO).length - rs.length}/${Object.keys(RESTANO).length} campioni)`);
    const sig = d.cl.map(x => x[2]); const doppie = sig.filter((a, i) => sig.indexOf(a) !== i);
    const nomi = d.cl.map(x => x[1]); const nd = nomi.filter((a, i) => nomi.indexOf(a) !== i);
    ok(d.cl.length === 252 && doppie.length === 0 && nd.length === 0, `A · 252 club, sigle doppie ${doppie.length}, nomi doppi ${nd.length}`);
    const kk = d.corti.map(c => c.corto); const cd = kk.filter((a, i) => a && kk.indexOf(a) !== i);
    const lunghi = d.corti.filter(c => ids.includes(c.id)).filter(c => { const base = (c.corto || c.n.replace(/^(FC|AC|AT|CF|SC) /, '')); return base.length > 10; });
    ok(lunghi.length === 0 && cd.length === 0, `A · nome corto dei club tornati entro 10 caratteri (${ids.length - lunghi.length}/${ids.length}), doppi fra tutti ${cd.length}${lunghi.length ? ' — ' + lunghi.map(c => c.n + '=' + c.corto).join(', ') : ''}`);
    ok(d.hits.length === 0, `B · audit copyright: ${d.hits.length} hit${d.hits.length ? ' (es. ' + d.hits[0] + ')' : ''}`);
    const mancano = ids.filter(i => !d.zone.includes(T[i][4]));
    ok(d.zone.length > 0 && mancano.length === 0, `B · la lista 453 contiene ancora le ${ids.length} parole (${ids.length - mancano.length}/${ids.length}, lista di ${d.zone.length})`);
    /* C · migrazione: salvataggio col nome «dell'altro braccio» */
    const p0 = JSON.parse(DUMP['cpm-v3']).player;
    const costruito = JSON.parse(JSON.stringify(p0));
    costruito.archivio460 = ids.map((id, k) => ({ season: 1, week: 1 + k, opponent: altro(id)[0] + (k % 3 === 1 ? ' Primavera' : k % 3 === 2 ? ' U19' : ''), oppAbbr: altro(id)[1], _g460: id }));
    const m = await page.evaluate(([c]) => { const M = window.__CPM_MIGRATE; const un = r => (r && r.player) || r;
      const m1 = un(M(JSON.parse(JSON.stringify(c)))); const m2 = un(M(JSON.parse(JSON.stringify(m1))));
      return { righe: (m1.archivio460 || []).map(h => [h._g460, h.opponent, h.oppAbbr]), idem: JSON.stringify(m1) === JSON.stringify(m2), nmh: (m1.matchHistory || []).length, nmh0: (c.matchHistory || []).length }; }, [costruito]);
    if (!ROSSO) {
      const rb = m.righe.filter(([id, n, a]) => n.replace(/ (Primavera|U18|U19)$/, '') !== T[id][0] || a !== T[id][1]);
      ok(m.righe.length === ids.length && rb.length === 0, `C · salvataggio col nome del 453: ${m.righe.length - rb.length}/${m.righe.length} righe tornano a nome e sigla di prima${rb.length ? ' — ' + JSON.stringify(rb.slice(0, 3)) : ''}`);
    } else {
      const rb = m.righe.filter(([id, n, a]) => n.replace(/ (Primavera|U18|U19)$/, '') !== T[id][2]);
      ok(m.righe.length === ids.length && rb.length === 0, `C · [rosso] il salvataggio coi nomi di prima va ai nomi del 453 in ${m.righe.length - rb.length}/${m.righe.length} righe`);
    }
    ok(m.idem, `C · seconda applicazione senza modifiche: ${m.idem}`);
    ok(m.nmh === m.nmh0, `C · nessuna riga persa: ${m.nmh}/${m.nmh0}`);
    ok(errs.length === 0, `A-C · nessun errore di pagina${errs.length ? ' — ' + errs[0] : ''}`);
    await ctx.close();
  }
  /* B rosso: coi nomi di prima di TUTTI (NO_G453) l'eccezione e' l'unica cosa che tiene l'audit a 0 sui 14. Verde: 0 hit dei 14;
     rosso (+NO_G460, eccezione spenta): le 14 parole devono comparire. */
  {
    const fl = ROSSO ? ['__CPM_NO_G453', '__CPM_NO_G460', '__CPM_NO_G464'] : ['__CPM_NO_G453'];
    const { page, ctx } = await apri(b, port, { flags: fl, carriera: false });
    await page.waitForFunction(() => typeof window._auditCopyright === 'function', null, { timeout: 60000 });
    const hits = await page.evaluate(() => window._auditCopyright());
    const viste = ids.filter(i => hits.some(h => new RegExp('~ ' + esc(T[i][4]) + '$').test(h)));
    const ac = hits.filter(h => /-453: /.test(h)).length;
    if (ROSSO) ok(viste.length === ids.length, `B · [rosso] eccezione spenta: l'audit vede ${viste.length}/${ids.length} soprannomi`);
    const ch = ['Luton', 'Coventry', 'Swansea', 'Sheffield', 'Ipswich', 'Leeds', 'Burnley', 'Norwich', 'West Bromwich', 'Bristol', 'Blackburn', 'Preston', 'Cardiff', 'Stoke'].filter(w => hits.some(h => /^CLUB-453: /.test(h) && new RegExp('~ ' + esc(w) + '$').test(h)));
    ok(ch.length === 14, `B · l'audit vede ancora ${ch.length}/14 club della Championship coi nomi di prima`);
    if (!ROSSO) ok(viste.length === 0 && ac > 0, `B · coi nomi di prima di tutti (__CPM_NO_G453): 0/${ids.length} parole dei club tornati segnalate, ${ac} hit della Championship ancora visti`);
    await ctx.close();
  }
  /* D · classifiche a schermo, telefono 390x844 dsf 2 */
  for (const [lega, eroe, tag] of [['Premier Division', 'avl', 'premier'], ['Championship', 'lut', 'championship'], ['Liga Ibérica', 'rsoc', 'liga-iberica'], ['Lega B', 'sal', 'lega-b'],
    ['Deutsche Liga', 'bay', 'deutsche-liga'], ['Ligue Nationale', 'mon', 'ligue-nationale'], ['Liga Belga', 'ant', 'liga-belga'], ['Liga Lusitana', 'farense', 'liga-lusitana'], ['Liga Anatolica', 'kas', 'liga-anatolica']]) {
    const { page, ctx, errs } = await apri(b, port, { flags, dsf: 2 });
    await page.evaluate(([lega, eroe]) => { const la = CLUBS.filter(c => c.lg === lega); const st = initStandings(la).map(r => { const g = 19, w = Math.round(g * r.p / 140), dr = Math.min(g - w, 5); return { ...r, played: g, wins: w, draws: dr, losses: g - w - dr, gf: w * 2 + dr, ga: (g - w) * 1, gd: w * 2 + dr - (g - w), pts: w * 3 + dr }; });
      const me = la.find(c => c.id === eroe); window.__CPM_CAREER.patch({ club: { ...me, isU18: false }, standings: st }); }, [lega, eroe]);
    await sleep(1000); await page.evaluate(() => window.__CPM_CAREER.goTab('standings')); await sleep(1600);
    const t = await page.evaluate(() => document.body.innerText);
    if (FOTO) {
      await page.screenshot({ path: `${FOTO}/${PREF}-classifica-${tag}${ROSSO ? '-rosso' : ''}.png`, fullPage: true });
      /* la classifica scorre in un riquadro: seconda foto con il riquadro in fondo (le righe 12-20) */
      await page.evaluate(() => { for (const el of document.querySelectorAll('*')) { const cs = getComputedStyle(el); if (/(auto|scroll)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 10) el.scrollTop = el.scrollHeight; } });
      await sleep(500);
      await page.screenshot({ path: `${FOTO}/${PREF}-classifica-${tag}-fondo${ROSSO ? '-rosso' : ''}.png` });
    }
    const qui = ids.filter(i => T[i][5] === lega);
    const visti = qui.filter(i => new RegExp('\\b' + esc(atteso(i)[1]) + '\\b').test(t) || t.includes(atteso(i)[0]));
    const vecchi = qui.filter(i => new RegExp('\\b' + esc(altro(i)[1]) + '\\b').test(t) || t.includes(altro(i)[0]));
    ok(qui.length > 0 && visti.length === qui.length && vecchi.length === 0, `D · classifica ${lega}: ${visti.length}/${qui.length} col nome o la sigla ${ROSSO ? 'del 453' : 'di prima'}, ${vecchi.length} con ${ROSSO ? 'quelli di prima' : 'quelli del 453'}`);
    ok(errs.length === 0, `D · ${lega}: nessun errore di pagina${errs.length ? ' — ' + errs[0] : ''}`);
    await ctx.close();
  }
} catch (e) { ok(false, 'eccezione: ' + String(e && e.stack || e).slice(0, 300)); }
await b.close(); srv.close();
console.log(`\nsoprannomi-460 ${ROSSO ? '[ROSSO __CPM_NO_G460]' : '[verde]'}: ${oks.length} ok, ${fails.length} ko`);
process.exit(fails.length ? 1 : 0);
