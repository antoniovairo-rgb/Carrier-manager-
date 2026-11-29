#!/usr/bin/env node
/* [giro 475 · PO-705 «migliora i pulsanti in testata»] GUARDIANO testata-475.
   Misura con misura-475.mjs i pulsanti della testata della PARTITA (gioco fluido · pausa con audio spento e 2× · highlight) e della
   testata della carriera (Home · Stagione), a 390×844 (dito) e 1280×800 (mouse). Verde:
     A  area di tocco effettiva (elementFromPoint attorno al centro) >= 44×44 per OGNI pulsante;
     B  icona col colore del tema (SVG o testo, mai emoji) e contrasto icona/fondo >= 4,5:1;
     C  in partita una sola forma e misura (bordo · raggio · lato) e centro allineato al punteggio (|dy| <= 1 px);
     D  nessun disegno di pulsante sopra punteggio, minuto o nomi; nessun pulsante a cui il vicino ruba il centro; nomi interi;
     E  stato attivo visibile: in pausa pausa e audio hanno aria-pressed="true", la velocita' dice «2×», e i tre hanno il fondo
        dello stato attivo (diverso da quello del gioco fluido).
   «Non giudicato» (stato non raggiunto, nessun pulsante, errore di pagina) = ROSSO.
   Rosso: window.__CPM_NO_G475 (testata di prima), su PC: A, B e C devono tornare rossi. Uscita 0 solo se verde E rosso tornano.
   CPM_SOLO=verde|rosso per un braccio solo (diagnosi; il guardiano vuole entrambi). */
import { misura475, VISTE } from './misura-475.mjs';
const SOLO = process.env.CPM_SOLO || '';
const log = s => console.log(s);

function giudica(r, { carriera = true } = {}) {
  const ko = { A: [], B: [], C: [], D: [], E: [], NG: [] };
  for (const [v, R] of Object.entries(r)) {
    const P = R.partita || {}, K = R.carriera || {};
    if (P.err) ko.NG.push(`${v} partita: ${P.err}`);
    if (P.errs && P.errs.length) ko.NG.push(`${v} partita, errori di pagina: ${P.errs.join(' | ')}`);
    const stati = [['fluido', P.fluido], ['pausa', P.pausa], ['highlight', P.hl]];
    if (carriera) { stati.push(['home', K.home], ['stagione', K.stagione]); if (K.err) ko.NG.push(`${v} carriera: ${K.err}`); }
    for (const [k, m] of stati) {
      const t = `${v} ${k}`;
      if (!m || m.err) { ko.NG.push(`${t}: ${m ? m.err : 'nessuna misura'}`); continue; }
      const minimo = (k === 'home' || k === 'stagione') ? 2 : 3;
      if (m.n < minimo) { ko.NG.push(`${t}: ${m.n} pulsanti (attesi almeno ${minimo})`); continue; }
      for (const b of m.btn) {
        const n = `${t} «${b.k.slice(0, 24)}»`;
        /* un tasto dichiarato spento (aria-disabled: la velocita' in pausa col giro 417) non si tocca apposta: area e centro non si giudicano */
        if (!b.spento && (b.tw < 44 || b.th < 44)) ko.A.push(`${n} area ${b.tw}×${b.th}`);
        if (b.icona === 'emoji') ko.B.push(`${n} icona emoji (colore non del tema)`);
        if (!(b.cont >= 4.5)) ko.B.push(`${n} contrasto ${b.cont}`);
        if (b.tocca.length) ko.D.push(`${n} sopra ${b.tocca.join(', ')}`);
        if (!b.aria) ko.E.push(`${n} senza aria-label`);
        if (k !== 'home' && k !== 'stagione' && !(Math.abs(b.dy) <= 1)) ko.C.push(`${n} fuori riga di ${b.dy} px`);
      }
      if (m.rubati.length) ko.D.push(`${t} centro rubato: ${m.rubati.join(', ')}`);
      for (const x of m.nomi || []) if (x.fuori) ko.D.push(`${t} nome «${x.t}» tagliato (${x.testo}>${x.box})`);
      if (m.stili !== 1) ko.C.push(`${t}: ${m.stili} forme/misure diverse`);
    }
    /* E: stato attivo */
    if (P.pausa && !P.pausa.err && P.fluido && !P.fluido.err) {
      const trova = (m, re) => m.btn.find(b => re.test(b.aria + ' ' + b.k));
      const pz = trova(P.pausa, /pausa|riprendi/i), au = trova(P.pausa, /audio/i), ve = trova(P.pausa, /velocit/i);
      const pz0 = trova(P.fluido, /pausa|riprendi/i), au0 = trova(P.fluido, /audio/i), ve0 = trova(P.fluido, /velocit/i);
      if (!pz || !au || !ve || !pz0 || !au0 || !ve0) ko.NG.push(`${v}: pulsanti di pausa/audio/velocita' non trovati`);
      else {
        if (P.muto !== true || P.velocita !== '2') ko.NG.push(`${v}: stato non provocato (muto ${P.muto}, velocita' ${P.velocita})`);
        if (pz.pressed !== 'true') ko.E.push(`${v}: pausa attiva senza aria-pressed`);
        if (au.pressed !== 'true') ko.E.push(`${v}: audio spento senza aria-pressed`);
        if (!/2×/.test(ve.aria)) ko.E.push(`${v}: la velocita' non dice 2× (${ve.aria})`);
        const bg = b => b.stile.split(' | ')[0];
        for (const [a, b0, nome] of [[pz, pz0, 'pausa'], [au, au0, 'audio'], [ve, ve0, 'velocita']]) if (bg(a) === bg(b0)) ko.E.push(`${v}: ${nome} attiva con lo stesso fondo di quella a riposo (${bg(a)})`);
      }
    }
  }
  return ko;
}
const conta = ko => Object.values(ko).reduce((s, a) => s + a.length, 0);
const stampa = (tag, ko) => { for (const [k, a] of Object.entries(ko)) for (const x of a) log(`  ✗ ${tag} ${k}: ${x}`); };

let esito = true;
if (SOLO !== 'rosso') {
  const r = await misura475({ log: s => log('[verde] ' + s) });
  const ko = giudica(r);
  for (const [v, R] of Object.entries(r)) for (const k of ['fluido', 'pausa', 'hl']) { const m = R.partita && R.partita[k]; if (m && m.btn) log(`[verde ${v} ${k}] ` + m.btn.map(b => `${b.k.slice(0, 14)} ${b.w}x${b.h} tocco ${b.tw}x${b.th} c${b.cont}`).join(' · ')); }
  stampa('verde', ko);
  const ok = conta(ko) === 0; esito = esito && ok;
  log(`${ok ? '✓' : '✗'} verde: ${ok ? 'A area >=44 · B icone del tema, contrasto >=4,5 · C una forma, in riga · D niente sovrapposizioni · E stato attivo visibile' : conta(ko) + ' rilievi'}`);
}
if (SOLO !== 'verde') {
  const r = await misura475({ rosso: true, viste: [VISTE[1]], log: s => log('[rosso] ' + s) });
  const ko = giudica(r, { carriera: false });
  stampa('rosso', ko);
  const riprodotti = ['A', 'B', 'C'].filter(k => ko[k].length);
  const ok = !ko.NG.length && riprodotti.length === 3;
  esito = esito && ok;
  log(`${ok ? '✓' : '✗'} rosso (__CPM_NO_G475, PC): ${ok ? 'riproduce area < 44, icone emoji, due stili' : 'NON riproduce il difetto (riprodotti: ' + (riprodotti.join(',') || 'nessuno') + (ko.NG.length ? '; non giudicato: ' + ko.NG.join(' | ') : '') + ')'}`);
}
log(esito ? 'TESTATA-475 VERDE' : 'TESTATA-475 ROSSO');
process.exit(esito ? 0 : 1);
