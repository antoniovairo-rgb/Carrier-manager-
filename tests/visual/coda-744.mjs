#!/usr/bin/env node
/* [giro 744, PO-891] GUARDIANO STATICO «LA CELLA DEI RILIEVI DEL TRENO DICE PRIMA L'ESITO PER BRACCIO». Niente browser, niente rete.
   Fatto (treno grande del 05/12, corsa 47459424024, parte 37; RAPPORTO-giro687): pulsante-477 era rosso per il braccio VERDE
   (punto C, «tel/pc: tornati al 2D fase hl_move velo false campo false»), ma la cella del riepilogo mostrava le ultime righe
   dell'uscita, cioe' i rilievi ATTESI del braccio rosso490 tagliati a 160/300 caratteri: sembrava rosso il braccio rosso.
   Il guardiano finto (`node coda-744.mjs finto`, script npm finto-744) stampa un'uscita con la STESSA forma di pulsante-477 e
   esce 1; lo si fa girare dentro il vero `ci-treno-308.mjs esegui` e poi `riunisci`, poi dentro la coda di ci-runner.mjs.

   Braccio VERDE (codice attuale) — tutti devono valere:
     A. esegui: la coda comincia con «esiti: ✗ verde · ✓ rosso (__CPM_NO_G477, PC) · ✓ rosso (__CPM_NO_G490, telefono)»;
     B. esegui: la coda porta il rilievo del braccio verde (C: tornati al 2D …) e il verdetto «✗ verde: 1 rilievi»;
     C. riepilogo della parte (markdown): cella con quel rilievo e coi pezzi a capo (<br>);
     D. riunisci: la tabella unica porta il rilievo intero (prima: tagliata a 160 caratteri);
     E. un guardiano senza righe di braccio tiene la coda di prima (ultime 3 righe);
     F. la coda non dipende da come l'uscita arriva a pezzi (stessa coda a pezzi di 1, 7 e 4096 caratteri) ed e' quella che
        ci-runner.mjs calcola sul banco.
   Braccio ROSSO (CPM_NO_G744=1 ai processi del treno) — deve RIPRODURRE il difetto: la cella del riepilogo unico non porta il
   rilievo del braccio verde e non comincia con l'esito per braccio.
   Uscita 0 = verde valido E rosso che riproduce. Con CPM_NO_G744=1 nell'ambiente del guardiano anche il braccio verde gira col codice
   di prima e il guardiano esce rosso.   npm run coda-744   (~5 s) */
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
import { spawn } from 'node:child_process';
import { nuovoStato744, accumula744, coda744 } from './lib/coda-744.mjs';
const QUI = path.dirname(new URL(import.meta.url).pathname);

/* uscita con la forma di pulsante-477 (giro 687): verde rosso al punto C, poi i bracci rossi coi loro rilievi attesi */
const usc = [];
for (const v of ['tel', 'pc']) usc.push(`[verde] ${v}: scena giocata {"passi":["hl_move:scegli","hl_choose:resolve0"],"ms":4120} · ` + 'x'.repeat(220));
usc.push(`  [tel] A:playing@6' 2d 44x44 c7.1 · B:hl_move@6' 3d 44x44 c6.9 velo campo [disegno 44x44=1936px² fondo #0b1a2e bordo #d4af37 puntino cPeggio 6.2 centro false]`);
usc.push('  [tel] dopo il tocco {"modo":"3d"} · fuoco {"contorno":true} · tastiera {"h":true} · scena giocata {"passi":2}');
usc.push('  ✗ verde C: tel/pc: tornati al 2D fase hl_move velo false campo false');
usc.push('✗ verde: 1 rilievi');
for (let i = 0; i < 6; i++) usc.push(`[rosso] pc: passo ${i} ` + 'y'.repeat(180));
usc.push('  ✗ rosso E: tasto H: nessun cambio di modo');
usc.push('  ✗ rosso F: fuoco senza contorno');
usc.push('✓ rosso (__CPM_NO_G477, PC): riproduce: H non fa niente, nessun contorno al fuoco');
for (let i = 0; i < 6; i++) usc.push(`[rosso490] tel: passo ${i} ` + 'z'.repeat(180));
for (let i = 0; i < 4; i++) usc.push(`  ✗ rosso490 G: hl_${['intro', 'move', 'choose', 'result'][i]} pillola 168x44 acceso senza bordo/puntino oro`);
usc.push('✓ rosso (__CPM_NO_G490, telefono): riproduce: torna la pillola grande (4 rilievi di ingombro)');
usc.push('PULSANTE-477 ROSSO');
const USCITA = usc.join('\n') + '\n';
const SENZA = ['avvio della pagina', 'misura 1: 12 campioni', 'misura 2: 3 campioni', 'soglia superata: 3 > 2', 'GUARDIANO ROSSO'].join('\n') + '\n';

if (process.argv[2] === 'finto') {
  process.stdout.write(process.env.CPM_G744_SENZA === '1' ? SENZA : USCITA); process.exit(1);
}

const RILIEVO = 'tornati al 2D fase hl_move';
const env0 = { ...process.env }; for (const k of Object.keys(env0)) if (/^(CPM_TRENO_|CPM_JOB_|GITHUB_|CPM_PARTE|CPM_NO_G744|CPM_G744_)/.test(k)) delete env0[k];
const corri = (args, env) => new Promise(res => { const ch = spawn(process.execPath, [path.join(QUI, 'ci-treno-308.mjs'), ...args], { cwd: QUI, env: { ...env0, ...env } });
  let out = ''; ch.stdout.on('data', d => { out += d; }); ch.stderr.on('data', d => { out += d; }); ch.on('close', code => res({ code, out })); });
const leggiJ = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
const NOG = process.env.CPM_NO_G744 === '1' ? { CPM_NO_G744: '1' } : {};

async function braccio(nome, envB, senza) {
  const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'g744-')), OUT = path.join(TMP, 'parte'), SUM = path.join(TMP, 'sommario.md');
  const e = await corri(['esegui', 'finto-744'], { ...envB, ...(senza ? { CPM_G744_SENZA: '1' } : {}), CPM_PARTE_OUT: OUT, CPM_PARTE: 'parte 01 di 1', GITHUB_STEP_SUMMARY: SUM, CPM_TRENO_BILANCIO_S: '600' });
  const r = leggiJ(path.join(OUT, 'riepilogo.json')), passo = r && r.passi && r.passi[0] || {};
  const sommario = fs.existsSync(SUM) ? fs.readFileSync(SUM, 'utf8') : '';
  const u = await corri(['riunisci', OUT], { ...envB });
  const md = fs.existsSync(path.join(OUT, 'riepilogo-totale.md')) ? fs.readFileSync(path.join(OUT, 'riepilogo-totale.md'), 'utf8') : '';
  const rigaParte = sommario.split('\n').find(l => l.includes('`finto-744`')) || '', rigaUnica = md.split('\n').find(l => l.includes('`finto-744`')) || '';
  fs.rmSync(TMP, { recursive: true, force: true });
  console.log(`   [${nome}] esegui uscita ${e.code} · riunisci uscita ${u.code} · esito ${passo.esito}`);
  console.log(`   [${nome}] coda: ${passo.coda}`);
  console.log(`   [${nome}] cella unica: ${rigaUnica.split('|').slice(5, -1).join('|').trim()}`);
  return { passo, rigaParte, rigaUnica };
}

let fall = 0; const ok = (c, m) => { console.log(`  ${c ? '✓' : '✗'} ${m}`); if (!c) fall++; return c; };
console.log('== braccio VERDE (codice attuale' + (NOG.CPM_NO_G744 ? ', ma CPM_NO_G744=1 nell\'ambiente: codice di prima' : '') + ') ==');
const V = await braccio('verde', NOG, false);
ok(V.passo.esito === 'rosso', 'il guardiano finto e\' giudicato rosso dal treno');
ok(String(V.passo.coda || '').startsWith('esiti: ✗ verde · ✓ rosso (__CPM_NO_G477, PC) · ✓ rosso (__CPM_NO_G490, telefono)'), 'A. la coda comincia con l\'esito per braccio');
ok(String(V.passo.coda || '').includes(RILIEVO) && String(V.passo.coda || '').includes('✗ verde: 1 rilievi'), 'B. la coda porta il verdetto e il rilievo del braccio verde');
ok(V.rigaParte.includes(RILIEVO) && V.rigaParte.includes('<br>'), 'C. la cella del riepilogo della parte porta il rilievo, a capo per pezzi');
ok(V.rigaUnica.includes(RILIEVO) && V.rigaUnica.includes('esiti: ✗ verde'), 'D. la tabella unica (riunisci) porta esiti e rilievo interi');
const S = await braccio('senza bracci', NOG, true);
ok(S.passo.coda === 'misura 2: 3 campioni | soglia superata: 3 > 2 | GUARDIANO ROSSO', 'E. senza righe di braccio la coda resta le ultime 3 righe');
const pezzi = n => { const st = nuovoStato744(); for (let i = 0; i < USCITA.length; i += n) accumula744(st, USCITA.slice(i, i + n)); return coda744(st, { rosso: !!NOG.CPM_NO_G744 }); };
const c1 = pezzi(1), c7 = pezzi(7), cG = pezzi(4096), cR = coda744(accumula744(nuovoStato744(), USCITA), { rosso: !!NOG.CPM_NO_G744 });
ok(c1 === c7 && c7 === cG && cG === cR && cR === V.passo.coda, 'F. stessa coda a pezzi di 1/7/4096 caratteri, in un colpo (ci-runner) e nel treno');
const verde = fall === 0;

console.log('== braccio ROSSO (CPM_NO_G744=1 ai processi del treno: deve riprodurre il difetto) ==');
const R = await braccio('rosso', { CPM_NO_G744: '1' }, false);
const riproduce = !R.rigaUnica.includes(RILIEVO) && !String(R.passo.coda || '').startsWith('esiti:') && R.rigaUnica.includes('rosso490 G');
console.log(`  ${riproduce ? '✓' : '✗'} rosso: ${riproduce ? 'riproduce: la cella mostra i rilievi attesi del braccio rosso490, il rilievo del verde non c\'e\'' : 'NON riproduce'}`);

console.log(`${verde ? '✓' : '✗'} verde: ${verde ? 'A-F' : fall + ' rilievi'}`);
console.log(`${riproduce ? '✓' : '✗'} rosso (CPM_NO_G744): ${riproduce ? 'riproduce' : 'NON riproduce'}`);
console.log(verde && riproduce ? 'CODA-744 VERDE' : 'CODA-744 ROSSO');
process.exit(verde && riproduce ? 0 : 1);
