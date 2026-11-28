/* [23/09 POC] INDICE LEGGERO DEI VOLTI per il gioco. Il manifest completo (505 KB) porta controlli, lotti e fogli che al
   gioco non servono; il gioco scarica solo questo indice (una volta) e poi le singole immagini quando una figurina appare.
   Campi per volto: n (numero dell'id ai-NNNN), f (file), e (eta'), k (carnagione: c/o/a/s — usata SOLO per avvicinare il volto
   dell'eroe al suo aspetto 3D, mai mostrata), h (colore capelli: prima parola). Gruppi: g = giocatori, s = staff.
   Uso: node tools/ritratti/indice-volti.mjs  → assets/portraits/ai/indice.json */
import fs from 'node:fs';
const M = Object.values(JSON.parse(fs.readFileSync('assets/portraits/ai/manifest.json', 'utf8')));
const K = { chiara: 'c', olivastra: 'o', ambrata: 'a', scura: 's' };
/* [giro 225 · PO-489] p = carnagione MISURATA sul ritratto (tools/ritratti/pelle-225.py → pelle-225.json): la usa la serata di presentazione 3D per la pelle del corpo */
const P225 = fs.existsSync('tools/ritratti/pelle-225.json') ? JSON.parse(fs.readFileSync('tools/ritratti/pelle-225.json', 'utf8')) : {};
/* [giro 440 · PO-686 bis] bn/bp = colore del nucleo della barba e della pelle accanto MISURATI sul ritratto (tools/ritratti/barba-440.py): il gioco ne ricava il colore dei peli */
/* [giro 445] hc = colore dei CAPELLI misurato sul ritratto (tools/ritratti/capelli-445.py): calotte di stempiati e lunghi raccolti */
/* [giro 454 · PO-693] ha = forma dell'ATTACCATURA misurata sul ritratto (tools/ritratti/attaccatura-454.py), 17 valori in centesimi della distanza occhi-bocca: stempiati e lunghi raccolti */
const A454 = fs.existsSync('tools/ritratti/attaccatura-454.json') ? JSON.parse(fs.readFileSync('tools/ritratti/attaccatura-454.json', 'utf8')) : {};
/* [giro 461 · PO-696] hq = QUOTA DELLA FRONTE degli stempiati misurata sul ritratto (tools/ritratti/attaccatura-461.py), 35 valori in centesimi fra sopracciglia (0) e sommita' (100) */
const A461 = fs.existsSync('tools/ritratti/attaccatura-461.json') ? JSON.parse(fs.readFileSync('tools/ritratti/attaccatura-461.json', 'utf8')) : {};
const C445 = fs.existsSync('tools/ritratti/capelli-445.json') ? JSON.parse(fs.readFileSync('tools/ritratti/capelli-445.json', 'utf8')) : {};
const B440 = fs.existsSync('tools/ritratti/barba-440.json') ? JSON.parse(fs.readFileSync('tools/ritratti/barba-440.json', 'utf8')) : {};
/* [giro 432 · PO-686] t = TAGLIO (capelli del manifest senza la parola del colore), b = BARBA: indici nei dizionari dt/db (ogni parola
   una volta sola: +~9 KB invece di +~30). La tabella assets/aspetto/aspetto-432.json porta da queste parole alla calotta e alla barba 3D. */
const COL432 = /^(neri|castani scuri|castani|biondi|rossi|grigi|brizzolati)\s+/;
const dt = [], db = [], voce = (L, v) => { if (v == null || v === '') return undefined; let i = L.indexOf(v); if (i < 0) { L.push(v); i = L.length - 1; } return i; };
const riga = x => { const n = +x.id.replace(/\D/g, ''), r = { n, f: x.file.replace('assets/portraits/ai/', ''), e: x.eta, k: K[x.carnagione] || '?', h: String(x.capelli || '').split(' ')[0] }; if (P225[n]) r.p = P225[n]; if (B440[n]) { r.bn = B440[n][0]; r.bp = B440[n][1]; } if (C445[n]) r.hc = C445[n]; if (A454[n]) r.ha = A454[n]; if (A461[n]) r.hq = A461[n];
  const t = voce(dt, String(x.capelli || '').replace(COL432, '').trim()), b = voce(db, String(x.barba || '').trim()); if (t != null) r.t = t; if (b != null) r.b = b; return r; };
const out = { v: 1, base: 'assets/portraits/ai/', dt, db, g: M.filter(x => x.categoria === 'giocatore').map(riga).sort((a, b) => a.n - b.n), s: M.filter(x => x.categoria === 'staff').map(riga).sort((a, b) => a.n - b.n) };
const manc = [...out.g, ...out.s].filter(r => !fs.existsSync(out.base + r.f));
if (manc.length) { console.error('file mancanti', manc.length); process.exit(1); }
fs.writeFileSync('assets/portraits/ai/indice.json', JSON.stringify(out));
console.log(`indice: giocatori ${out.g.length} · staff ${out.s.length} · ${fs.statSync('assets/portraits/ai/indice.json').size} byte`);
