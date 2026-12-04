#!/usr/bin/env node
/* GUARDIANO difesa-582 — giro 582, PO-758 (censimento gesti PO-754, 04/12: interventi difensivi «fatti da noi»).
   Prima del giro: il contrasto in piedi (standTackle) montava la clip della SCIVOLATA, l'intervento in allungo (lunge) quella del
   TIRO (kick), pressing e chiamata (press, call) nessun gesto. Ora quattro clip costruite con la funzione della sterzata 570
   (src/12, DIFESA582: CHIAVI582 + _difesa582, bacino a terra con _terra582). Tre parti, CORPI ACCESI:
     A. TABELLA  __CPM_GESTI('tackle', lunge|press|call) = allungo|pressing|chiamata · chi chiede standTackle riceve contrasto582 (testimone __CPM_G582S)
     B. PROVINI  (provini-582.mjs, sorgente = src/12) destre e specchiate. Soglie fissate DOPO la prima misura (dichiarato), in cm/gradi:
                 contrasto  piede davanti >= 45 · di traverso >= 10 · punta in fuori >= 25 · piede al massimo dell'avanti <= 20 da terra
                 allungo    piede davanti >= 70 · piede <= 10 da terra · bacino giu' >= 25 · busto in avanti (media) >= 12
                 pressing   busto in avanti >= corsetta + 6 · mani piu' larghe della corsetta di >= 20 · piedi a terra (min medio <= 6)
                 chiamata   una mano sopra la testa (>= 0; nella corsetta -31)
                 tutte: appoggio <= 8 (solo contrasto/allungo) · vertici sotto il prato <= 3
     C. PARTITA  (misura-582.mjs) azioni difensive dell'eroe forzate, esito ok e fallito: lunge monta allungo582, press pressing582,
                 call chiamata582; la scivolata resta una clip di scivolata. Stampata la distanza piede-pallone in scivolata.
   BRACCIO ROSSO __CPM_NO_G582 (A, B e C rosse: tutto torna com'era). Esce 0 solo con verde verde e rosso rosso. «Non giudicata» = rosso.
   USO: CPM_CHROME=/opt/pw-browsers/chromium node difesa-582.mjs   (CPM_SOLO=verde|rosso) */
import fs from 'node:fs'; import path from 'node:path';
import { __dirname as LIBDIR } from './lib/harness.mjs';
import { provini } from './provini-582.mjs';
import { misura582 } from './misura-582.mjs';
const OUT = path.join(LIBDIR, '..', 'out', 'difesa-582'); fs.mkdirSync(OUT, { recursive: true });
const T0 = Date.now(); const rapp = {}; const SOLO = process.env.CPM_SOLO || '';
const ATTESE = { lunge: /^allungo582/, press: /^pressing582/, call: /^chiamata582/ };
function giudicaB(res) {
  const P = Object.fromEntries(res.map(r => [r.nome.split(' ')[0], r])); const jog = P.jog; const m = [];
  for (const s of ['', '~m']) {
    const c = P['contrasto582' + s], a = P['allungo582' + s], p = P['pressing582' + s], h = P['chiamata582' + s];
    if (!c || !a || !p || !h || !jog) { m.push('clip assenti' + s); continue; }
    if (!(c.avanti_cm >= 45 && c.traverso_cm >= 10 && c.punta_fuori >= 25 && c.piede_su_cm <= 20 && c.appoggio_cm <= 8 && c.sotto_suolo_cm <= 3)) m.push('contrasto' + s);
    if (!(a.avanti_cm >= 70 && a.piede_su_cm <= 10 && a.bacino_giu_cm >= 25 && a.busto_medio >= 12 && a.appoggio_cm <= 8 && a.sotto_suolo_cm <= 3)) m.push('allungo' + s);
    if (!(p.busto_medio >= jog.busto_medio + 6 && p.braccia_medie_cm >= jog.braccia_medie_cm + 20 && p.piedi_min_medio_cm <= 6 && p.sotto_suolo_cm <= 3)) m.push('pressing' + s);
    if (!(h.mano_su_cm >= 0 && h.sotto_suolo_cm <= 3)) m.push('chiamata' + s);
  }
  return m;
}
const esito = {};
for (const braccio of ['verde', 'rosso']) {
  if (SOLO && SOLO !== braccio) continue; console.log(`\n== BRACCIO ${braccio.toUpperCase()} ==`);
  if (braccio === 'rosso') process.env.CPM_ROSSO582 = '1'; else delete process.env.CPM_ROSSO582;
  const pv = await provini(path.join(OUT, braccio)); const mB = giudicaB(pv.res);
  for (const r of pv.res) console.log(`  B ${r.nome}: avanti ${r.avanti_cm} traverso ${r.traverso_cm} punta ${r.punta_fuori} piede-su ${r.piede_su_cm} appoggio ${r.appoggio_cm} bacino-giu ${r.bacino_giu_cm} busto ${r.busto_medio} mani ${r.braccia_medie_cm} mano-su ${r.mano_su_cm} piedi ${r.piedi_min_medio_cm} sotto ${r.sotto_suolo_cm}`);
  const bOk = !mB.length && !pv.errs.length; console.log(`  B provini → ${bOk ? 'verde' : 'rosso (' + mB.join(', ') + (pv.errs.length ? ' errori ' + pv.errs[0] : '') + ')'}`);
  const M = await misura582(braccio, { perFam: 1 });
  const tab = Object.fromEntries(M.tab); const st = M.standTackle;
  const aOk = tab.lunge === 'allungo' && tab.press === 'pressing' && tab.call === 'chiamata' && /^contrasto582/.test(st || '');
  console.log(`  A tabella: ${JSON.stringify(tab)} · standTackle → ${st} → ${aOk ? 'verde' : 'rosso'}`);
  const nonG = M.casi.filter(c => !c.glb || c.errore); const cc = M.casi.filter(c => ATTESE[c.fam]);
  const montata = c => Object.keys(c.gesti[{ lunge: 'allungo', press: 'pressing', call: 'chiamata' }[c.fam]] || {});
  const cOk = !nonG.length && cc.length >= 6 && cc.every(c => { const n = montata(c); return n.length && n.every(x => ATTESE[c.fam].test(x)); });
  const sl = M.casi.filter(c => c.fam === 'slide'); const slOk = sl.length >= 2 && sl.every(c => (c.gesti.tackle && Object.keys(c.gesti.tackle).every(x => /tackle/.test(x))));
  const pp = sl.map(c => c.ppMin).filter(x => x != null);
  console.log(`  C partita: ${cc.filter(c => montata(c).length && montata(c).every(x => ATTESE[c.fam].test(x))).length}/${cc.length} col gesto nuovo · non giudicate ${nonG.length} · scivolate ${sl.length} (clip di scivolata: ${slOk}) piede-pallone minimo per scivolata ${pp.join(' / ') || '—'} u (raggio del pallone 0,20) → ${cOk ? 'verde' : 'rosso'}`);
  esito[braccio] = { a: aOk, b: bOk, c: cOk, sl: slOk, nonG: nonG.length }; rapp[braccio] = { ...esito[braccio], tab, standTackle: st, provini: pv.res, casi: M.casi };
}
fs.writeFileSync(path.join(OUT, 'rapporto.json'), JSON.stringify(rapp, null, 1) + '\n');
const v = esito.verde, r = esito.rosso;
const verdeOk = !v || (v.a && v.b && v.c && v.sl); const rossoOk = !r || (!r.a && !r.b && !r.c && r.nonG === 0);/* nel rosso __CPM_G582S non esiste: standTackle → null */
console.log(`\ndifesa-582: verde ${v ? (verdeOk ? 'VERDE' : 'ROSSO') : '—'} · rosso ${r ? (rossoOk ? 'ROSSO come atteso' : 'NON ROSSO (cieco)') : '—'} · ${Math.round((Date.now() - T0) / 1000)} s`);
console.log(verdeOk && rossoOk ? '✅ PASS difesa-582' : '❌ FAIL difesa-582');
process.exit(verdeOk && rossoOk ? 0 : 1);
