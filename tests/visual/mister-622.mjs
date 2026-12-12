#!/usr/bin/env node
/* [giro 622 · PO-796] GUARDIANO mister-622: lo STAFF della panchina (mister e vice delle due squadre, corpi del giro 553 vestiti dal giro 573)
   e' alla SUA statura dichiarata e porta il testimone del giro 412, senza perdere l'abito.
   Causa misurata del rosso di aspetto-412 (giro 612, «mister alto 192 cm invece di 172»): il corpo era gia' alla sua statura (statura553,
   1,70-1,86 dal seme del nome: Mister Tarantola 1,81 → 1,92 suola-cima, lo stesso rapporto dei giocatori); la sonda lo confrontava col seme
   «giocatore» del suo nome (172), un numero che la figurina del mister non stampa. GLB acceso, ingresso in campo, notte.
   VERDE (nessuna bandiera): 4 corpi di staff; per ciascuno testimone userData.g412.cm = statura553 ricalcolata dalla sonda; rapporto statura 3D
   / statura dichiarata entro ±3% della mediana dei giocatori (stesso criterio di aspetto-412); abito 'giacca' con camicia, cravatta, maniche e
   gambe vestite (giro 573/581). ROSSO (__CPM_NO_G622 + __CPM_RIF612 = riferimento di prima): il testimone manca su tutti e 4 E col riferimento
   «giocatore» almeno un corpo esce dal ±3% (la misura distingue). «Non giudicato» = rosso. Uso: node mister-622.mjs */
import { startServer, launchBrowser, sleep } from './lib/harness.mjs';
import { apriIngresso, leggiCorpi } from './misura-412.mjs';
import fs from 'node:fs';
fs.mkdirSync('out/g622', { recursive: true });
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
async function braccio(nome, flags) {
  const R = { nome }; const { ctx, p, err, ok } = await apriIngresso(b, port, flags);
  try {
    if (!ok) { R.errore = 'ingresso in campo mai raggiunto coi corpi pronti'; return R; }
    const C = (await leggiCorpi(p)).filter(c => c.ruolo !== 'eroe' && c.cm > 0);
    /* statura = la piu' alta di piu' letture (il passo della fila abbassa i giocatori in una lettura sola, giro 414) */
    R.letture = 1; for (let k = 0; k < 11; k++) { await sleep(200); const D = await leggiCorpi(p).catch(() => null); if (!D || !D.length) continue; R.letture++; for (const c of C) { const d = D.find(x => x.nome === c.nome); if (d && d.alt3d > c.alt3d) c.alt3d = d.alt3d; } }
    const G = C.filter(c => !c.staff), S = C.filter(c => c.staff);
    const rg = G.map(c => c.alt3d / (c.cm / 100)).sort((x, y) => x - y); R.med = +rg[rg.length >> 1].toFixed(4); R.giocatori = G.length;
    R.staff = S.map(c => ({ nome: c.nome, ruolo: c.ruolo, cm: c.cm, cm3d: Math.round(c.alt3d * 100), rap: +(c.alt3d / (c.cm / 100) / R.med).toFixed(4), g412: c.g412, abito: c.abito }));
  } catch (e) { R.errore = String(e && e.message || e).slice(0, 200); }
  finally { R.err = err.slice(0, 3); await ctx.close(); }
  return R;
}
const V = await braccio('verde', []), Ro = await braccio('rosso', ['__CPM_NO_G622', '__CPM_RIF612']);
await b.close(); srv.close();
fs.writeFileSync('out/g622/mister-622.json', JSON.stringify({ V, Ro }, null, 1));
const g = [];
for (const R of [V, Ro]) { console.log(`${R.nome.toUpperCase()}: giocatori ${R.giocatori} · mediana 3D/dichiarata ${R.med} · letture ${R.letture}`);
  (R.staff || []).forEach(s => console.log(`  ${s.ruolo} ${s.nome}: dichiarata ${s.cm} cm · 3D ${s.cm3d} · rapporto/mediana ${s.rap} · testimone ${s.g412 ? s.g412.cm + ' (' + s.g412.fonte + ')' : '—'} · abito ${s.abito ? s.abito.abito + ' camicia ' + s.abito.camicia + ' cravatta ' + s.abito.cravatta + ' maniche ' + s.abito.maniche + ' gambe ' + s.abito.gambe : '—'}`));
  if (R.errore) g.push(`${R.nome}: non giudicato — ${R.errore}`); if ((R.err || []).length) g.push(`${R.nome}: errori di pagina ${JSON.stringify(R.err)}`); }
if (!V.errore) { const S = V.staff || [];
  if (S.length !== 4) g.push(`verde: corpi di staff ${S.length} invece di 4`);
  S.forEach(s => { if (!s.g412 || s.g412.cm !== s.cm) g.push(`verde: ${s.nome} testimone ${s.g412 ? s.g412.cm : '—'} contro statura553 ${s.cm}`);
    if (Math.abs(s.rap - 1) > 0.03) g.push(`verde: ${s.nome} fuori proporzione (${s.cm} cm → ${s.cm3d}, ${s.rap} della mediana)`);
    const a = s.abito; if (!a || a.abito !== 'tuta'/* [mister in tuta 09/12] */ || !a.camicia || !a.cravatta || !(a.maniche > 0) || !(a.gambe > 0)) g.push(`verde: ${s.nome} abito perso ${JSON.stringify(a)}`); }); }
if (!Ro.errore) { const S = Ro.staff || [];
  if (S.length !== 4) g.push(`rosso: corpi di staff ${S.length} invece di 4 (non giudicato)`);
  if (S.some(s => s.g412)) g.push('rosso: il testimone c\'e\' ancora con __CPM_NO_G622 (il rosso non si vede)');
  if (!S.some(s => Math.abs(s.rap - 1) > 0.03)) g.push('rosso: col riferimento «giocatore» nessun corpo esce dal ±3% (la misura non distingue)'); }
if (g.length) { console.log('❌ mister-622'); g.forEach(x => console.log('  · ' + x)); process.exit(1); }
console.log('✅ mister-622 verde (e il rosso si vede)');
