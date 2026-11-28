#!/usr/bin/env node
/* [giro 457 PO-648 «il mister e' vestito da vecchio» · «nelle scene 3D sembra uno zombie»] GUARDIANO DEL MISTER, corpi accesi, di notte.
   Fa girare la sonda misura-457 (panchina in partita + premiazione, primo piano sul mister) nei due bracci e giudica dal testimone
   __CPM_MISTER457:
   VERDE: panchina — mister e vice di casa in TUTA (giacca del club, maniche e pantaloni lunghi: segno userData.tuta457), sguardo
          <= 10° sotto l'orizzonte, clip che avanza; premiazione — corpo ANIMATO (clip presente e che avanza, non la statua posata a
          ossa), in tuta, sguardo <= 10°, triangoli <= 20.000; 0 errori di pagina.
   ROSSO (window.__CPM_NO_G457 = comportamento di prima): il guardiano deve vedere il difetto — premiazione senza clip, panchina
          senza tuta e con lo sguardo a terra (> 15°).
   «Non giudicato» (misura mancante) = rosso. Uso: node mister-457.mjs (foto in out/misura-457/guardiano-*.png) */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const D = path.dirname(fileURLToPath(import.meta.url));
const SG_MAX = 10, SG_ROSSO = 15, TRI_MAX = 20000;
function corri(rosso) {
  const tag = 'guardiano-' + (rosso ? 'rosso' : 'verde');
  const r = spawnSync(process.execPath, [path.join(D, 'misura-457.mjs')], { cwd: D, encoding: 'utf8', timeout: 540000,
    env: { ...process.env, CPM_TAG: tag, CPM_ORE: 'night', CPM_SCENE: 'panchina,premiazione', CPM_CAM: '{"x":-8.2,"y":2.55,"z":-33.6,"lx":-9.0,"ly":1.0,"lz":-36.0}', ...(rosso ? { CPM_ROSSO: '1' } : {}) } });
  const f = path.join(D, 'out', 'misura-457', tag + '.json');
  if (!fs.existsSync(f)) return { err: 'sonda senza esito: ' + (r.stderr || '').slice(-400) };
  return { dati: JSON.parse(fs.readFileSync(f, 'utf8')) };
}
const prendi = (d, scena, chi) => { const r = (d || []).find(x => x.scena === scena); return r && Array.isArray(r.tutti) ? { r, m: r.tutti.find(t => t.chi.startsWith(chi)) } : { r, m: null }; };
const guasti = [], righe = [];
const V = corri(false), R = corri(true);
if (V.err) guasti.push('verde: ' + V.err); if (R.err) guasti.push('rosso: ' + R.err);
if (V.dati) {
  for (const [chi, nome] of [['panchina-casa-6', 'mister'], ['panchina-casa-7', 'vice']]) {
    const { r, m } = prendi(V.dati, 'panchina', chi);
    if (!m) { guasti.push(`verde panchina ${nome}: non giudicato (nessuna misura)`); continue; }
    righe.push(`verde panchina ${nome}: tuta ${m.tuta ? m.tuta.giacca + '/' + m.tuta.pantaloni : 'NO'} · sguardo ${m.sguardoGiu}° · clip ${m.clip && m.clip.nome} · tri ${m.tri}`);
    if (!m.tuta) guasti.push(`verde panchina ${nome}: senza tuta`);
    if (!(m.sguardoGiu != null && m.sguardoGiu <= SG_MAX)) guasti.push(`verde panchina ${nome}: sguardo ${m.sguardoGiu}° > ${SG_MAX}`);
    if (nome === 'mister' && !r.clipAvanza) guasti.push('verde panchina mister: la clip non avanza');
    if (r.errori && r.errori.length) guasti.push('verde panchina: errori di pagina ' + r.errori.slice(0, 2).join(' | '));
  }
  const { r, m } = prendi(V.dati, 'premiazione', 'premiazione');
  if (!m) guasti.push('verde premiazione: non giudicato (mister assente)');
  else {
    righe.push(`verde premiazione: clip ${m.clip ? m.clip.nome : 'NESSUNA'} (avanza ${!!r.clipAvanza}) · tuta ${m.tuta ? m.tuta.giacca : 'NO'} · sguardo ${m.sguardoGiu}° · tri ${m.tri}`);
    if (!m.clip || !r.clipAvanza) guasti.push('verde premiazione: mister senza clip che avanza (statua)');
    if (!m.tuta) guasti.push('verde premiazione: senza tuta');
    if (!(m.sguardoGiu != null && m.sguardoGiu <= SG_MAX)) guasti.push(`verde premiazione: sguardo ${m.sguardoGiu}° > ${SG_MAX}`);
    if (!(m.tri <= TRI_MAX)) guasti.push(`verde premiazione: ${m.tri} triangoli > ${TRI_MAX}`);
    if (r.errori && r.errori.length) guasti.push('verde premiazione: errori di pagina ' + r.errori.slice(0, 2).join(' | '));
  }
}
if (R.dati) {
  const p = prendi(R.dati, 'panchina', 'panchina-casa-6').m, q = prendi(R.dati, 'premiazione', 'premiazione').m;
  righe.push(`rosso: panchina tuta ${p ? !!p.tuta : '?'} · sguardo ${p ? p.sguardoGiu : '?'}° · premiazione clip ${q ? (q.clip ? q.clip.nome : 'NESSUNA') : '?'}`);
  if (!p || !q) guasti.push('rosso: non giudicato (misure mancanti)');
  else {
    if (p.tuta) guasti.push('rosso: la panchina ha la tuta anche spenta');
    if (!(p.sguardoGiu > SG_ROSSO)) guasti.push(`rosso: lo sguardo a terra non si vede (${p.sguardoGiu}°)`);
    if (q.clip) guasti.push('rosso: la premiazione ha una clip anche spenta');
  }
}
/* [giro 465 · PO-699 «anche il mister ha la sua figurina!»] BRACCIO DI SOMIGLIANZA (sonda misura-465, notte, panchina + premiazione).
   Soglie dichiarate PRIMA della misura (rapporto del giro 465):
   VERDE: i quattro della panchina (mister e vice, casa e ospiti) e il mister di premiazione hanno la figurina del MISTER (fig465 presente,
          eta' del volto >= 52), quattro volti diversi, il mister di premiazione e' lo stesso volto del mister di casa in panchina; taglio e barba
          applicati = quelli della figurina (tabella assets/aspetto/aspetto-432.json: tagli/barbe; «rasato» = nessuna barba); statura
          proporzionale a quella dichiarata (rapporto altezza misurata / cm dichiarati fra i cinque corpi: max/min <= 1,02); calzoncini non piu'
          sopra i pantaloni (calzoncini465 >= 1: rientrati o nascosti); 0 errori di pagina.
   ROSSO (__CPM_NO_G465 = il mister del 457): nessuna figurina del mister su nessuno dei cinque e calzoncini del 457. «Non giudicato» = rosso. */
function corri465(rosso) {
  const tag = 'guardiano465-' + (rosso ? 'rosso' : 'verde');
  const r = spawnSync(process.execPath, [path.join(D, 'misura-465.mjs')], { cwd: D, encoding: 'utf8', timeout: 540000,
    env: { ...process.env, CPM_TAG: tag, CPM_ORE: 'night', CPM_PREMIAZIONE: '1', CPM_COPPIE: 'Renato Ferrandi|Club Ospite Uno', ...(rosso ? { CPM_ROSSO: '1' } : {}) } });
  const f = path.join(D, 'out', 'misura-465', tag + '.json');
  if (!fs.existsSync(f)) return { err: 'sonda 465 senza esito: ' + (r.stderr || '').slice(-400) };
  const d = JSON.parse(fs.readFileSync(f, 'utf8'))[0]; return d && !d.err ? { d } : { err: 'sonda 465: ' + (d && d.err) };
}
if (!process.env.CPM_SOLO457) {
  const T = JSON.parse(fs.readFileSync(path.join(D, '..', '..', 'assets', 'aspetto', 'aspetto-432.json'), 'utf8'));
  const V5 = corri465(false), R5 = corri465(true);
  if (V5.err) guasti.push('verde 465: ' + V5.err); if (R5.err) guasti.push('rosso 465: ' + R5.err);
  if (V5.d) {
    const P = V5.d.persone || [], Q = V5.d.premiazione;
    const tutti = P.map(x => ({ chi: x.chi, fig: x.fig, g: x.g432, tuta: x.tuta, alto: x.geo && x.geo.alto })).concat(Q ? [{ chi: 'premiazione', fig: Q.fig, g: Q.g432, tuta: Q.tuta, alto: Q.geo && Q.geo.alto }] : []);
    if (P.length !== 4) guasti.push(`verde 465: non giudicato (${P.length} dello staff in panchina invece di 4)`);
    if (!Q) guasti.push('verde 465: non giudicato (mister di premiazione assente)');
    const rap = [];
    for (const x of tutti) {
      const f = x.fig; if (!f) { guasti.push(`verde 465 ${x.chi}: senza figurina del mister`); continue; }
      const attB = (f.b && T.barbe[f.b] !== undefined) ? T.barbe[f.b] : null, attT = f.t || null;
      righe.push(`verde 465 ${x.chi}: figurina ${f.n} (${f.e} anni, ${f.h}, ${f.t}, ${f.b}, viso ${f.viso}, ${f.cm} cm) → taglio ${x.g && x.g.t} · barba ${x.g && x.g.barba} · alto ${x.alto} · calzoncini ${x.tuta && x.tuta.calzoncini465}`);
      if (!(f.e >= 52)) guasti.push(`verde 465 ${x.chi}: volto di ${f.e} anni (< 52)`);
      if (!x.g) guasti.push(`verde 465 ${x.chi}: non giudicato (aspetto 432 non applicato)`);
      else { if (x.g.t !== attT) guasti.push(`verde 465 ${x.chi}: taglio ${x.g.t} invece di ${attT}`); if ((x.g.barba || null) !== (attB || null)) guasti.push(`verde 465 ${x.chi}: barba ${x.g.barba} invece di ${attB}`); }
      if (!(x.tuta && x.tuta.calzoncini465 >= 1)) guasti.push(`verde 465 ${x.chi}: calzoncini del 457 (sopra i pantaloni)`);
      if (x.alto > 0 && f.cm > 0) rap.push(x.alto / f.cm); else guasti.push(`verde 465 ${x.chi}: statura non giudicata`);
    }
    const nn = P.map(x => x.fig && x.fig.n).filter(Boolean); if (new Set(nn).size !== nn.length) guasti.push('verde 465: due dello staff con lo stesso volto ' + nn.join(','));
    const casa = P.find(x => /casa-6$/.test(x.chi)); if (Q && casa && Q.fig && casa.fig && Q.fig.n !== casa.fig.n) guasti.push(`verde 465: in premiazione un altro mister (${Q.fig.n}) che in panchina (${casa.fig.n})`);
    if (rap.length >= 2) { const q = Math.max(...rap) / Math.min(...rap); righe.push(`verde 465: statura proporzionale alla figurina, max/min ${q.toFixed(3)}`); if (!(q <= 1.02)) guasti.push(`verde 465: statura non proporzionale alla figurina (max/min ${q.toFixed(3)} > 1,02)`); }
    if (V5.d.errori && V5.d.errori.length) guasti.push('verde 465: errori di pagina ' + V5.d.errori.slice(0, 2).join(' | '));
  }
  if (R5.d) {
    const P = R5.d.persone || [], Q = R5.d.premiazione;
    if (P.length !== 4 || !Q) guasti.push('rosso 465: non giudicato (misure mancanti)');
    else {
      const conFig = P.filter(x => x.fig).length + (Q.fig ? 1 : 0), conCalz = P.filter(x => x.tuta && x.tuta.calzoncini465 >= 1).length + (Q.tuta && Q.tuta.calzoncini465 >= 1 ? 1 : 0);
      righe.push(`rosso 465: ${conFig}/5 con la figurina del mister · ${conCalz}/5 senza i calzoncini del 457`);
      if (conFig) guasti.push(`rosso 465: la figurina del mister c'e' anche spenta (${conFig}/5)`);
      if (conCalz) guasti.push(`rosso 465: la tuta nuova c'e' anche spenta (${conCalz}/5)`);
    }
  }
}
righe.forEach(x => console.log('  ' + x));
if (guasti.length) { console.log('❌ mister-457'); guasti.forEach(x => console.log('  · ' + x)); process.exit(1); }
console.log('✅ mister-457 verde (mister in tuta e animato, sguardo al campo, in panchina e in premiazione; giro 465: figurina del mister, taglio, barba e statura, niente calzoncini) e i due rossi si vedono');
