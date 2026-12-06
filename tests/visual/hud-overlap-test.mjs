#!/usr/bin/env node
/* GUARDIANO — LE VOCI NON SI ACCAVALLANO (7.536.0 · riallineato al giro 678, PO-742).
   Collaudo PO: «le indicazioni dalla panchina si accavallano» (col banner della telecronaca), «i cori dei
   tifosi sono quasi illeggibili», «il salta il fischio finale sovrascrive la telecronaca» (7.543), e la
   foto all'80' da sostituito (7.899: la panchina entrava nel sottopancia).
   PERCHE' E' STATO RISCRITTO: la stesura del 7.536 cercava il banner in `[data-cpm="fmrow"]` e la panchina
   accanto a lui. Dal 7.661/7.669 in gioco fluido la telecronaca e' `[data-cpm="com661"]` (sottopancia, 7.892)
   e `fmrow` vive solo sotto i rossi; dal 7.919 la panchina in gioco fluido non ha piu' un riquadro suo.
   Il guardiano trovava «banner assente · panchina assente» e usciva ROSSO anche su main (misurato su
   f0fd7d2), mentre il suo braccio rosso passava solo grazie al coro: guardava una scena che non c'e' piu'.
   COME GIUDICA (rettangoli veri del DOM, 412x915, voci forzate insieme con __CPM_HUD_FORCE, riga di
   cronaca LUNGA = due righe come nella foto del PO), in due scene: A gioco fluido, S «uscito dal campo»
   (__CPM_FORCE_SUBOFF: l'unico stato col tasto Salta accanto alla telecronaca).
   M1 panchina × banner = 0 px² (ogni panchina disegnata FUORI dal blocco della cronaca).
   M2 tasto Salta × voci (banner, colonna `voci`, panchina) = 0 px²; in S il tasto deve esserci.
   M3 coro leggibile: pillola con fondo proprio, corpo >= 14 px, e coro × banner = 0 px².
   M4 banner nella fascia bassa (cima >= 55% dello schermo, in A e in S) e nessun testo largo nella fascia
      centrale in A (in S la scheda «Sostituito al N'» sta li' per scelta: si stampa, non si giudica).
   Banner o coro non trovati = NON GIUDICATO = ROSSO.
   BRACCI ROSSI (gli interruttori del gioco che rimettono ciascun difetto fotografato; ognuno deve far
   cadere la SUA misura, non «una qualunque»):
   R1 __CPM_NO548 → coro nudo (M3) · R2 __CPM_NO541 → coro in basso sopra il banner (M3)
   R3 __CPM_NO919B+__CPM_NO899B → panchina nella colonna, entra nel sottopancia da sostituito (M1)
   R4 R3+__CPM_NO565 → la colonna non sale, il tasto Salta copre la panchina (M2)
   R5 __CPM_NO892 → banner al centro dello schermo (M4).
   CPM_SOLO_VERDE=1 salta i bracci rossi (solo per misurare). */
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep } from './lib/harness.mjs';

const srv = await startServer(); const port = srv.address().port;
const b = await launchBrowser();
const log = (...a) => console.log(...a);

async function scena(flags) {
  const page = await b.newPage({ viewport: { width: 412, height: 915 } });
  const errori = [];
  page.on('pageerror', e => errori.push(String(e && e.message || e).slice(0, 120)));
  await installCdnRoutes(page);
  await page.addInitScript(f => { window.__CPM_GLB = false; for (const k of f) window[k] = 1; }, flags);
  await openMatch(page, port, { skipLoadAll: true, name: 'Hud' });
  await sleep(1200);
  const forza = () => page.evaluate(() => window.__CPM_HUD_FORCE ? window.__CPM_HUD_FORCE({
    com: "⚪ Punizione battuta corta: Raimondi (PRT) fa ripartire il giro palla dalla trequarti difensiva.",
    coach: "«Girala! Allarga sulle fasce e accompagna l'azione!»",
    chant: "FORZA RAGAZZI, SPINGETE!"
  }) : 'hook assente');
  const misura = () => page.evaluate(() => {
    const H = innerHeight, W = innerWidth;
    const R = el => { if (!el) return null; const q = el.getBoundingClientRect(); return { l: q.left, t: q.top, r: q.right, b: q.bottom }; };
    const inter = (a, c) => (!a || !c) ? 0 : Math.max(0, Math.min(a.b, c.b) - Math.max(a.t, c.t)) * Math.max(0, Math.min(a.r, c.r) - Math.max(a.l, c.l));
    const q = s => document.querySelector(s);
    const com = q('[data-cpm="com661"]') || q('[data-cpm="fmrow"]');
    const banner = R(com);
    const voci = q('[data-cpm="voci"]');
    /* la panchina DENTRO il blocco della cronaca e' una riga del blocco (7.788), non un secondo occupante */
    const panche = [...document.querySelectorAll('[data-cpm="panchina"]')].filter(p => !(com && com.contains(p))).map(R);
    const salta = R(q('[data-cpm="salta"]'));
    const coro = q('[data-cpm="coro"]'), pill = q('[data-cpm="coro-pill"]');
    const cs = (pill || coro) ? getComputedStyle(pill || coro) : null;
    const coroR = R(pill || coro);
    /* testo largo nella fascia centrale, fuori dalle voci etichettate (la nota PO del 7.536) */
    const host = com ? com.parentElement : null;
    const intrusi = !host ? [] : [...host.children].filter(el => {
      if (el.hasAttribute('data-cpm') || el.contains(com) || (voci && el.contains(voci))) return false;
      const r = el.getBoundingClientRect(); const txt = (el.innerText || '').trim();
      return txt.length > 12 && r.width > W * 0.5 && r.top > H * 0.06 && r.bottom < H * 0.55;
    }).map(el => (el.innerText || '').trim().slice(0, 40));
    const vociPiene = voci && voci.getBoundingClientRect().height > 0 ? R(voci) : null;
    return {
      fase: window.__CPM_PHASE ? window.__CPM_PHASE() : null,
      banner, panche: panche.length, coro: coroR, salta,
      panBan: panche.reduce((s, p) => s + inter(p, banner), 0),
      salVoci: salta ? inter(salta, banner) + panche.reduce((s, p) => s + inter(salta, p), 0) + inter(salta, vociPiene) : null,
      coroBan: inter(coroR, banner),
      coroFs: cs ? parseFloat(cs.fontSize) : null, coroBg: cs ? cs.backgroundColor : null,
      bannerCima: banner ? +(banner.t / H).toFixed(3) : null, intrusi
    };
  });
  const hA = await forza(); await sleep(700);
  const A = await misura();
  await page.evaluate(() => { try { window.__CPM_FORCE_SUBOFF && window.__CPM_FORCE_SUBOFF(); } catch (e) {} });
  await sleep(300); await forza(); await sleep(700);
  const S = await misura();
  await page.close();
  return { A, S, hook: hA, errori };
}

const bgPieno = bg => !!bg && !/rgba\(0,\s*0,\s*0,\s*0\)|transparent/.test(bg);
/* le quattro misure, ciascuna con il suo verdetto: true = verde, false = rosso, null = non giudicato */
function giudica(m) {
  const { A, S } = m;
  const g = {};
  g.M1 = (!A.banner || !S.banner) ? null : (A.panBan === 0 && S.panBan === 0);
  g.M2 = (!S.salta || !S.banner) ? null : S.salVoci === 0;
  g.M3 = (!A.coro || !A.banner) ? null : (bgPieno(A.coroBg) && A.coroFs >= 14 && A.coroBan === 0 && S.coroBan === 0);
  g.M4 = (!A.banner || !S.banner) ? null : (A.bannerCima >= 0.55 && S.bannerCima >= 0.55 && A.intrusi.length === 0);/* gli intrusi si giudicano in A: in S c'e' di proposito la scheda «Sostituito al N'» (7.132/7.135), che si stampa ma non e' una voce */
  return g;
}
const riga = (nome, m) => {
  const f = x => x == null ? '—' : (+x).toFixed(0);
  return `${nome}: fase ${m.A.fase} · banner cima ${m.A.bannerCima ?? 'assente'} (S ${m.S.bannerCima ?? 'assente'}) · panchine fuori blocco ${m.A.panche}/${m.S.panche}` +
    ` · panchina×banner ${f(m.A.panBan)}/${f(m.S.panBan)} px² · Salta×voci ${m.S.salta ? f(m.S.salVoci) + ' px²' : 'tasto assente'}` +
    ` · coro ${m.A.coroFs ?? '—'}px fondo ${m.A.coroBg ?? '—'} coro×banner ${f(m.A.coroBan)} px² · intrusi ${m.A.intrusi.length + m.S.intrusi.length}${(m.A.intrusi.length + m.S.intrusi.length) ? " " + JSON.stringify([...m.A.intrusi, ...m.S.intrusi]) : ""}` +
    (m.errori.length ? ` · ERRORI PAGINA ${m.errori.length}: ${m.errori[0]}` : '');
};

let esito = true;
const V = await scena([]);
const gV = giudica(V);
log(riga('VERDE', V));
for (const k of ['M1', 'M2', 'M3', 'M4']) {
  const ok = gV[k] === true;
  log(`${ok ? '✓' : '✗'} ${k} ${gV[k] == null ? 'NON GIUDICATO (elemento non trovato)' : ok ? 'verde' : 'rosso'}`);
  esito = esito && ok;
}
if (V.errori.length) { log('✗ errori di pagina nel braccio verde'); esito = false; }

if (!process.env.CPM_SOLO_VERDE) {
  const BRACCI = [
    ['R1', ['__CPM_NO548'], 'M3'],
    ['R2', ['__CPM_NO541'], 'M3'],
    ['R3', ['__CPM_NO919B', '__CPM_NO899B'], 'M1'],
    ['R4', ['__CPM_NO919B', '__CPM_NO899B', '__CPM_NO565'], 'M2'],
    ['R5', ['__CPM_NO892'], 'M4'],
  ];
  for (const [nome, flags, cade] of BRACCI) {
    const m = await scena(flags);
    const g = giudica(m);
    log(riga(`${nome} ${flags.join('+')}`, m));
    const ok = g[cade] === false;/* deve essere ROSSO misurato, non «non giudicato» */
    log(`${ok ? '✓' : '✗'} ${nome}: ${cade} ${g[cade] === false ? 'cade come deve' : g[cade] == null ? 'NON GIUDICATO' : 'resta verde: il guardiano non vede questo difetto'}`);
    esito = esito && ok;
  }
} else log('(bracci rossi saltati: CPM_SOLO_VERDE)');

await b.close(); srv.close();
log(esito ? 'HUD-VOCI VERDE' : 'HUD-VOCI ROSSO');
process.exit(esito ? 0 : 1);
