#!/usr/bin/env node
/* [giro 568 · PO-753] FOTO AFFIANCATE, senza nomi: per ogni testa figurina · nuca prima (window.__CPM_NO_G568) · nuca dopo (giro 568).
   Uso: node foto-568.mjs <png> · CPM_CAMP=16,530,... */
import { nuche } from './nuca-568.mjs';
import { PNG } from 'pngjs';
import fs from 'node:fs';
const camp = (process.env.CPM_CAMP || '16,530,244,5,44,83').split(',').map(Number), outF = process.argv[2] || 'out/g568-nuca.png';
const [A, B] = await Promise.all([nuche(camp, { no: true, png: true }), nuche(camp, { png: true })]);
const dec = u => PNG.sync.read(Buffer.from(u.split(',')[1], 'base64')), S = 200, G = 8, righe = camp.filter(n => A[n] && B[n]);
const sh = new PNG({ width: 3 * S + 2 * G, height: righe.length * S + (righe.length - 1) * G }); sh.data.fill(40);
const metti = (img, ox, oy) => { for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const sx = Math.floor(x * img.width / S), sy = Math.floor(y * img.height / S), i = (sy * img.width + sx) * 4, o = ((oy + y) * sh.width + ox + x) * 4; sh.data[o] = img.data[i]; sh.data[o + 1] = img.data[i + 1]; sh.data[o + 2] = img.data[i + 2]; sh.data[o + 3] = 255; } };
righe.forEach((n, k) => { const oy = k * (S + G); metti(dec(A[n].png.fig), 0, oy); metti(dec(A[n].png.dietro), S + G, oy); metti(dec(B[n].png.dietro), 2 * (S + G), oy);
  console.log(`riga ${k + 1}: ${A[n].cls} · nuca dL prima ${A[n].dL} → dopo ${B[n].dL} (ΔE ${A[n].dE} → ${B[n].dE})`); });
fs.writeFileSync(outF, PNG.sync.write(sh)); console.log('foto:', outF);
