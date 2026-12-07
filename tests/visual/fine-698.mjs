#!/usr/bin/env node
/* GUARDIANO giro 698 (PO-868) — «la scena forzata del banco ha una fine vera, e le sonde comuni la aspettano».
   Sotto forzatura hl_result non si chiude mai (6.78): misurato 16 s di scena senza uscita (misura-698). src/15 segna in __CPM_FINE698 il
   momento in cui il gioco chiude la scena (handleContinue dell'auto-avanzamento, con __CPM_CINE); lib/harness.mjs lo legge
   (fineScena698) e scene598/scene642 lo aspettano al posto dei secondi fissi.
   VERDE: (A) misura-698 su 4 scene (gi18, gi47 · riuscita e fallita): ogni scena ha la sua fine, entro FINE_MAX s di scena, col 3D gia'
   libero (busy=false), la fase ancora hl_result (la forzatura resta un campione statico); (B) scene598 con tempoScena su gi18: nessuna
   scena sul tetto, ogni scena chiusa da una fine segnata.
   ROSSO (__CPM_NO_G698): nessuna fine segnata, e scene598 finisce sul tetto (= non giudicata).
   Uso: npm run fine-698 · CPM_SOLO=verde|rosso */
import { startServer, launchBrowser } from './lib/harness.mjs';
import { misura698 } from './misura-698.mjs';
import { scene598 } from './misura-598.mjs';
const FINE_MAX = 14, SOLO = process.env.CPM_SOLO || '';
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const esiti = {}; const motivi = [];
for (const braccio of ['verde', 'rosso']) { if (SOLO && SOLO !== braccio) continue;
  const flags = braccio === 'rosso' ? '__CPM_NO_G698' : '';
  const A = await misura698(b, port, { flags, scene: braccio === 'rosso' ? [18] : [18, 47], esiti: braccio === 'rosso' ? ['fail'] : ['success', 'fail'], dopo: braccio === 'rosso' ? 12 : 16, basta: true });
  console.log(`\n[${braccio}] A · fps ${A.fps} · errori ${A.errori.length}`);
  for (const o of A.out) console.log(`[${braccio}]   gi${o.gi}/${o.es} · fine ${o.fine ?? 'MAI'} s · 3D libero ${o.libero ?? '—'} s · fase ${o.ultimaFase}${o.fineRec ? ` · busy ${o.fineRec.busy} · forz ${o.fineRec.forz}` : ''}`);
  const B = await scene598(b, port, { flags, scene: [18], esiti: ['fail'], nome: 'Fine698', tempoScena: true, tetto: braccio === 'rosso' ? 10 : 20 });
  console.log(`[${braccio}] B · scene598 · fps ${B.fps} · attese ${B.attese.join(' ')} s · tetti ${B.tetti.join(' ') || '—'} · fini ${B.fini.map(f => `${f.k}:${f.s}${f.rec ? '' : '(tetto)'}`).join(' ')}`);
  const okA = A.out.length > 0 && A.out.every(o => o.fine != null && o.fine <= FINE_MAX && o.fineRec && !o.fineRec.busy && o.fineRec.forz && o.ultimaFase === 'hl_result');
  const noA = A.out.length > 0 && A.out.every(o => o.fine == null);
  const okB = B.tetti.length === 0 && B.fini.length > 0 && B.fini.every(f => f.rec);
  const noB = B.tetti.length > 0;
  const errori = A.errori.length + B.errori.length;
  esiti[braccio] = braccio === 'verde' ? (okA && okB && !errori) : (noA && noB);
  if (!esiti[braccio]) motivi.push(`${braccio}: A ${braccio === 'verde' ? okA : noA} · B ${braccio === 'verde' ? okB : noB} · errori ${errori}`);
}
await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close();
const ok = Object.keys(esiti).length > 0 && Object.values(esiti).every(Boolean);
console.log(`\n${ok ? '✅' : '❌'} fine-698 · ${Object.entries(esiti).map(([k, v]) => `${k} ${v ? 'come atteso' : 'NO'}`).join(' · ')}${motivi.length ? ' · ' + motivi.join(' ; ') : ''}`);
setTimeout(() => process.exit(ok ? 0 : 1), 200);
