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
righe.forEach(x => console.log('  ' + x));
if (guasti.length) { console.log('❌ mister-457'); guasti.forEach(x => console.log('  · ' + x)); process.exit(1); }
console.log('✅ mister-457 verde (mister in tuta e animato, sguardo al campo, in panchina e in premiazione) e il rosso si vede');
