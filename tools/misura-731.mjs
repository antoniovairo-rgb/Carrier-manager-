#!/usr/bin/env node
/* [giro 731, PO-875] Sonda (non guardiano): quanti guardiani sceglie il trenino del giro (671) quando un giro tocca un file di src/,
 * quanti ne gioca coi posti dati e quanti ne RIMANDA al treno grande (= non giudicati). Stessa scelta del piano vero
 * (trenino-317 sceltaDaGit + giro-671 guardianiGiro671/taglia671), su un worktree temporaneo con un commit di prova per file.
 * Uso: node tools/misura-731.mjs [file di src ...]   (default: i file grandi). Non scrive nel repository; il worktree va in /tmp. */
import fs from 'fs'; import path from 'path'; import os from 'os'; import { execFileSync } from 'child_process'; import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const T = await import(path.join(ROOT, 'tools/trenino-317.mjs')), G = await import(path.join(ROOT, 'tools/giro-671.mjs'));
const git = (cwd, ...a) => execFileSync('git', a, { cwd, encoding: 'utf8' }).trim();
const base = (() => { try { git(ROOT, 'rev-parse', '-q', '--verify', 'refs/remotes/origin/main'); return 'origin/main'; } catch { return 'main'; } })();
const files = process.argv.slice(2).length ? process.argv.slice(2) : ['12-three-match-view.jsx', '15-live-match.jsx', '18-career-app.jsx', '16-scene-3d-cerimonie.jsx', '14-motore-possesso.jsx', '11-ui-kit-highlight.jsx'];
const wt = fs.mkdtempSync(path.join(os.tmpdir(), 'misura731-'));
git(ROOT, 'worktree', 'add', '-q', '--detach', wt, base);
try {
  const scripts = JSON.parse(fs.readFileSync(path.join(wt, 'tests/visual/package.json'), 'utf8')).scripts || {};
  const D = JSON.parse(fs.readFileSync(path.join(wt, 'docs/governo/DURATE-GUARDIANI.json'), 'utf8')).voci || {};
  const d = n => (D[n] && D[n].s) || 300, min = a => Math.round(a.reduce((x, n) => x + d(n), 0) / 60);
  for (const f of files) {
    git(wt, 'checkout', '-q', '--detach', base);
    fs.appendFileSync(path.join(wt, 'src', f), '\n// prova731\n');
    git(wt, '-c', 'user.name=misura731', '-c', 'user.email=misura731@invalid', 'commit', '-qam', 'prova731');
    const s = T.sceltaDaGit(wt, git(wt, 'rev-parse', 'HEAD'), base);
    const g = G.guardianiGiro671(s, scripts, T.fuoriTreno360) || [];
    let r = `src/${f}: scelta ${s.tipo} · ${g.length} guardiani · ${min(g)} min di banco (senza durata misurata: ${g.filter(n => !D[n]).length}, contati 5 min)`;
    for (const p of [1, 4, 8, 12, 18]) { const t = G.taglia671(s, g, D, p); r += `\n   ${String(p).padStart(2)} macchine: giocati ${t.gioca.length} (${min(t.gioca)} min) · rimandati ${t.rimandati.length} (${min(t.rimandati)} min)`; }
    console.log(r);
  }
} finally { git(ROOT, 'worktree', 'remove', '--force', wt); }
