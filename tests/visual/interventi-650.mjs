#!/usr/bin/env node
/* [giro 650 — PO-834] GUARDIANO «L'INTERVENTO DIFENSIVO DELL'EROE NON E' MAI DA TERGO: L'EROE E' RIVOLTO VERSO IL PALLONE E L'AVVERSARIO».
   Rosso window.__CPM_NO_G650 (src/12, facing dei corpi GLB: blocco «giro 650» prima del colpo di testa del giro 419).
   Misura (sonda misura-650): scene difensive forzate, corpi GLB accesi, teatro acceso, esito riuscito e fallito; al contatto (piede
   dell'eroe piu' vicino al pallone mentre suona la clip di contrasto o di testa) il facing del CORPO disegnato (spalle + anche):
     palla = angolo corpo dell'eroe -> pallone · tergo = angolo fra il facing del portatore e la direzione portatore -> eroe (180 = alle spalle).
   Si giudicano i contatti con clip e pallone entro 2 u; «tergo» solo sui contrasti a terra col portatore entro 2,5 u.
     VERDE: almeno 12 contatti; mediana palla <= 20°; entro 45° almeno l'85%; da tergo (> 120°) al piu' 1 e mediana tergo <= 60°.
     ROSSO: mediana palla >= 35° (prima del giro: ~60° su queste scene, intercetto gi31 di schiena al pallone).
   Meno contatti del minimo: NON GIUDICATO = rosso. I due bracci girano insieme, su due browser.
   Uso: node interventi-650.mjs · CPM_SOLO=verde|rosso · CPM_SCENE=31,34,... */
import { startServer, launchBrowser } from './lib/harness.mjs';
import { scene650, contatti650 } from './misura-650.mjs';
const SOLO = process.env.CPM_SOLO || '';
const SCENE = (process.env.CPM_SCENE || '31,34,44,54,129,135,137,168').split(',').map(Number);
const med = a => { const s = [...a].sort((p, q) => p - q); return s.length ? s[Math.floor(s.length / 2)] : null; };
const srv = await startServer(); const port = srv.address().port;
const bracci = ['verde', 'rosso'].filter(n => !SOLO || SOLO === n);
const esiti = await Promise.all(bracci.map(async (nome) => { const b = await launchBrowser();
  try { return { nome, R: await scene650(b, port, { flags: nome === 'rosso' ? '__CPM_NO_G650' : '', scene: SCENE, nome: 'Fronte650' + nome }) }; }
  finally { await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); } }));
let esito = 0; const righe = [];
for (const { nome, R } of esiti) { const rosso = nome === 'rosso'; const motivi = [];
  const C = contatti650(R.righe).filter(x => x.modo === 'clip' && x.dPalla <= 2);
  const P = C.map(x => x.palla), T = C.filter(x => x.act === 'tackle' && x.dAvv != null && x.dAvv <= 2.5 && x.tergo != null).map(x => x.tergo);
  const entro45 = P.filter(x => x <= 45).length, tergo = T.filter(x => x > 120).length;
  console.log(`\n[${nome}] scene ${R.giri.join(' ')} · corpi accesi ${R.glb} · errori ${R.errori.length}`);
  for (const x of C) console.log(`[${nome}]   ${x.g.padEnd(14)} ${String(x.clip).padEnd(20)} palla ${String(x.palla).padStart(3)}° · tergo ${String(x.tergo).padStart(3)}° (portatore a ${x.dAvv} u)`);
  console.log(`[${nome}] contatti ${C.length}: mediana palla ${med(P)}° · entro 45° ${entro45}/${C.length} · contrasti col portatore vicino ${T.length}: da tergo ${tergo}, mediana tergo ${med(T)}°`);
  if (!R.glb) motivi.push('corpi GLB non accesi: non giudicato');
  if (R.errori.length) motivi.push('errori di pagina: ' + R.errori[0]);
  if (R.err) motivi.push('testimone: ' + R.err);
  if (C.length < 12) motivi.push(`non giudicato: ${C.length} contatti (servono 12)`);
  else if (!rosso) { if (med(P) > 20) motivi.push(`mediana palla ${med(P)}° > 20`); if (entro45 < 0.85 * C.length) motivi.push(`entro 45° solo ${entro45}/${C.length}`);
    if (T.length < 4) motivi.push(`tergo non giudicato: ${T.length} contrasti col portatore entro 2,5 u (servono 4)`); else { if (tergo > 1) motivi.push(`${tergo} contrasti da tergo (> 120°)`); if (med(T) > 60) motivi.push(`mediana tergo ${med(T)}° > 60`); } }
  else if (med(P) < 35) motivi.push(`il rosso non riproduce: mediana palla ${med(P)}° (attesa >= 35)`);
  righe.push(motivi.length ? `✗ braccio ${nome}: ${motivi.join(' · ')}` : `✓ braccio ${nome}: ${rosso ? "senza la correzione il corpo dell'eroe non guarda il pallone al contatto" : "l'eroe interviene rivolto al pallone e al portatore, mai da tergo"}`);
  if (motivi.length) esito = 1; }
console.log('\n' + righe.join('\n')); console.log(esito ? '\n❌ interventi-650 ROSSO' : '\n✅ interventi-650 VERDE (verde + rosso)');
srv.close(); setTimeout(() => process.exit(esito), 200);
