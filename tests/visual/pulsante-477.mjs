#!/usr/bin/env node
/* [giro 477 · PO-706 «nella partita 2D metti un pulsante per passare ai momenti salienti e viceversa!»] GUARDIANO del pulsante
   data-cpm="salienti476" — `npm run pulsante-477`. Misura con misura-477.mjs al telefono (390x844, dito: touchscreen.tap) e al PC
   (1280x800, mouse: mouse.click al centro), su una partita vera del provino. Verde, per ogni vista:
     A  pulsante presente in gioco fluido e nelle scene; area di tocco effettiva >= 44x44; contrasto >= 4,5; icona SVG;
     B  famiglia dei tasti della testata (giro 475): raggio, carattere e fondo a riposo uguali a quelli di «pausa»; acceso = fondo oro;
        al fuoco da tastiera contorno oro pieno (:focus-visible);
     C  il tocco/clic passa davvero: dopo il primo modo «salienti» (aria-pressed true) e, a gioco fluido, velo dei salienti o scena
        raggiunta a lotti; dopo il secondo modo «2d» e, tornati in gioco fluido, campo 2D senza velo; minuto e punteggio mai
        all'indietro fra un passo e l'altro (il punto della partita non si perde);
     D  il disegno del pulsante non copre testata, voci, linguette e tasti della giocata;
     E  (solo PC) tasto H: il modo cambia e torna.
   «Non giudicato» (pagina non montata, pulsante mai trovato, errore di pagina) = ROSSO.
   ROSSO window.__CPM_NO_G477 (PC): devono cadere E (H non fa niente) e il fuoco di B. Uscita 0 solo se verde E rosso tornano.
   [giro 490 · PO-706 «troppo invasivo nella scena 3D»] G = ingombro del tasto nelle SCENE (fasi hl_*): area <= 48x48 (2304 px²),
   fondo scuro semitrasparente (alfa < 1, mai oro pieno), solo icona (nessuna scritta), acceso = bordo oro + puntino oro, contrasto
   dell'icona >= 4,5 nel caso peggiore (fondo composto sopra bianco e sopra nero), nessuna sovrapposizione con la testata/tabellone (D)
   ne' col centro della scena (meta' centrale del contenitore in larghezza e in altezza). Nel 2D B resta com'era (tasto approvato).
   ROSSO window.__CPM_NO_G490 (telefono): torna la pillola grande e G deve cadere.
   [giro 687 · PO-735] il rosso del treno (01-05/12) non era instabile ne' nel braccio rosso490: era C del VERDE, deterministico — la
   scena raggiunta e' un piazzato che in hl_move aspetta «Pronto», e la sonda aspettava 60 s a orologio. Ora la sonda gioca la scena
   (misura-477 `giocaScena`) e dopo ogni tocco aspetta l'evento data-modo, mai 250-300 ms fissi.
   Prova del rosso del giro: CPM_NO_G687=1 CPM_SOLO=verde rimette l'attesa a orologio e C deve cadere (tel e pc).
   CPM_SOLO=verde|rosso|rosso490 per un braccio solo (diagnosi). */
import { misura477, VISTE } from './misura-477.mjs';
const SOLO = process.env.CPM_SOLO || '';
const log = s => console.log(s);
const ORO = 'rgb(232, 180, 74)';

function giudica(r) {
  const ko = { A: [], B: [], C: [], D: [], E: [], F: [], G: [], NG: [] };
  for (const [v, R] of Object.entries(r)) {
    if (R.err) ko.NG.push(`${v}: ${R.err}`);
    if (R.errs && R.errs.length) ko.NG.push(`${v} errori di pagina: ${R.errs.join(' | ')}`);
    const P = R.passi || [];
    if (!P.length) { ko.NG.push(`${v}: nessuna misura`); continue; }
    const pres = P.filter(p => !p.assente);
    if (pres.length !== P.length) ko.A.push(`${v}: pulsante assente in ${P.filter(p => p.assente).map(p => p.nome + '/' + p.f).join(', ')}`);
    if (!P.some(p => p.f === 'playing' && !p.assente)) ko.NG.push(`${v}: mai misurato in gioco fluido`);
    if (!P.some(p => /^hl_/.test(p.f || '') && !p.assente)) ko.NG.push(`${v}: mai misurato in una scena`);
    for (const p of pres) {
      const n = `${v} ${p.nome} (${p.f})`;
      if (p.tw < 44 || p.th < 44) ko.A.push(`${n} area ${p.tw}x${p.th}`);
      if (!(p.cont >= 4.5)) ko.A.push(`${n} contrasto ${p.cont}`);
      if (!p.svg) ko.A.push(`${n} senza icona SVG`);
      if (!p.pausa) ko.NG.push(`${n}: tasto pausa della testata non trovato`);
      else {
        if (p.forma.raggio !== p.pausa.raggio) ko.B.push(`${n} raggio ${p.forma.raggio} ≠ pausa ${p.pausa.raggio}`);
        if (p.forma.font !== p.pausa.font) ko.B.push(`${n} carattere diverso dalla testata`);
        if (!/^hl_/.test(p.f || '') && p.modo === '2d' && p.forma.fondo !== p.pausa.fondo) ko.B.push(`${n} fondo a riposo ${p.forma.fondo} ≠ pausa ${p.pausa.fondo}`);
        if (!/^hl_/.test(p.f || '') && p.modo === 'salienti' && p.forma.fondo !== ORO) ko.B.push(`${n} acceso con fondo ${p.forma.fondo} (atteso oro)`);
      }
      if (p.tocca.length) ko.D.push(`${n} copre ${p.tocca.join(', ')}`);
      if (/^hl_/.test(p.f || '')) { const g = p.g490 || {};
        if (!(g.area <= 2304)) ko.G.push(`${n} area ${g.area} px² (${p.w}x${p.h}) > 2304`);
        if (!(g.fondoA < 1) || g.fondo === ORO) ko.G.push(`${n} fondo ${g.fondo} (atteso scuro semitrasparente)`);
        if (p.testo) ko.G.push(`${n} scritta «${p.testo}» (attesa sola icona)`);
        if (g.sopraCentro !== false) ko.G.push(`${n} sopra il centro della scena (${g.sopraCentro})`);
        if (!(g.contPeggio >= 4.5)) ko.G.push(`${n} contrasto nel caso peggiore ${g.contPeggio}`);
        if (p.modo === 'salienti' && !(g.puntino && /rgb\(232, 180, 74\)/.test(g.bordo || ''))) ko.G.push(`${n} acceso senza bordo/puntino oro (bordo ${g.bordo}, puntino ${g.puntino})`); }
    }
    if (!P.some(p => /^hl_/.test(p.f || '') && !p.assente && p.modo === 'salienti')) ko.NG.push(`${v}: stato acceso mai misurato in una scena`);
    const f = R.fuoco;
    if (!f || !f.focusVisible || !/^solid 2px rgb\(232, 180, 74\)/.test(f.outline)) ko.F.push(`${v} fuoco da tastiera: ${f ? f.outline + (f.focusVisible ? '' : ' (non :focus-visible)') : 'non misurato'}`);
    /* C */
    const by = k => P.find(p => p.nome === k);
    const s1 = by('salienti'), rit = P.find(p => /^ritorno-(corre|dopo-scena)$/.test(p.nome)), r0 = by('ritorno');
    if (!s1 || s1.modo !== 'salienti' || s1.pressed !== 'true') ko.C.push(`${v}: dopo il primo tocco modo ${s1 && s1.modo} aria-pressed ${s1 && s1.pressed}`);
    const D = R.dopoTocco;
    if (!D) ko.NG.push(`${v}: campionatore dopo il tocco assente`);
    else if (!(D.veloPlaying > 0 || D.hl > 0)) ko.C.push(`${v}: dopo il tocco ne' velo in gioco fluido ne' scena (${JSON.stringify(D)})`);
    if (!r0 || r0.modo !== '2d') ko.C.push(`${v}: dopo il secondo tocco modo ${r0 && r0.modo}`);
    if (!rit) ko.NG.push(`${v}: ritorno al gioco fluido non raggiunto`);
    else if (rit.f !== 'playing' || rit.velo || !rit.campo) ko.C.push(`${v}: tornati al 2D fase ${rit.f} velo ${rit.velo} campo ${rit.campo}`);
    for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i];
      if (a.min != null && b.min != null && b.min < a.min) ko.C.push(`${v}: minuto indietro ${a.nome} ${a.min}' → ${b.nome} ${b.min}'`);
      if (a.score && b.score && (b.score[0] < a.score[0] || b.score[1] < a.score[1])) ko.C.push(`${v}: punteggio indietro ${a.score} → ${b.score}`); }
    if (v === 'pc') { const t = R.tastiera; if (!t || !t.k0 || t.k1 === t.k0 || t.k2 !== t.k0) ko.E.push(`pc tasto H: ${t ? `${t.k0} → ${t.k1} → ${t.k2}` : 'non misurato'}`); }
  }
  return ko;
}
const conta = ko => Object.values(ko).reduce((s, a) => s + a.length, 0);
const stampa = (tag, ko) => { for (const [k, a] of Object.entries(ko)) for (const x of a) log(`  ✗ ${tag} ${k}: ${x}`); };
const riassunto = r => { for (const [v, R] of Object.entries(r)) { log(`  [${v}] ` + (R.passi || []).map(p => `${p.nome}:${p.f}@${p.min}' ${p.assente ? 'ASSENTE' : `${p.modo} ${p.tw}x${p.th} c${p.cont}${p.velo ? ' velo' : ''}${p.campo ? ' campo' : ''}${/^hl_/.test(p.f || '') && p.g490 ? ` [disegno ${p.w}x${p.h}=${p.g490.area}px² fondo ${p.g490.fondo} bordo ${p.g490.bordo}${p.g490.puntino ? ' puntino' : ''} cPeggio ${p.g490.contPeggio} centro ${p.g490.sopraCentro}]` : ''}`}`).join(' · '));
  log(`  [${v}] dopo il tocco ${JSON.stringify(R.dopoTocco)} · fuoco ${JSON.stringify(R.fuoco)} · tastiera ${JSON.stringify(R.tastiera || null)} · scena giocata ${JSON.stringify(R.giocata || null)}`); } };

let esito = true;
if (SOLO === '' || SOLO === 'verde') {
  const r = await misura477({ log: s => log('[verde] ' + s) }); riassunto(r);
  const ko = giudica(r); stampa('verde', ko);
  const ok = conta(ko) === 0; esito = esito && ok;
  log(`${ok ? '✓' : '✗'} verde: ${ok ? 'A presente, area >=44, contrasto, SVG · B famiglia della testata, oro, fuoco · C passa e torna, minuto e punteggio mai indietro · D non copre niente · E tasto H · G discreto nelle scene' : conta(ko) + ' rilievi'}`);
}
if (SOLO === '' || SOLO === 'rosso') {
  const r = await misura477({ rosso: true, viste: [VISTE[1]], log: s => log('[rosso] ' + s) }); riassunto(r);
  const ko = giudica(r); stampa('rosso', ko);
  const ok = !ko.NG.length && ko.E.length > 0 && ko.F.length > 0;
  esito = esito && ok;
  log(`${ok ? '✓' : '✗'} rosso (__CPM_NO_G477, PC): ${ok ? 'riproduce: H non fa niente, nessun contorno al fuoco' : 'NON riproduce (E ' + ko.E.length + ', fuoco ' + ko.F.length + (ko.NG.length ? '; non giudicato: ' + ko.NG.join(' | ') : '') + ')'}`);
}
if (SOLO === '' || SOLO === 'rosso490') {
  const r = await misura477({ rosso490: true, viste: [VISTE[0]], log: s => log('[rosso490] ' + s) }); riassunto(r);
  const ko = giudica(r); stampa('rosso490', ko);
  const ok = !ko.NG.length && ko.G.length > 0;
  esito = esito && ok;
  log(`${ok ? '✓' : '✗'} rosso (__CPM_NO_G490, telefono): ${ok ? 'riproduce: torna la pillola grande (' + ko.G.length + ' rilievi di ingombro)' : 'NON riproduce (G ' + ko.G.length + (ko.NG.length ? '; non giudicato: ' + ko.NG.join(' | ') : '') + ')'}`);
}
log(esito ? 'PULSANTE-477 VERDE' : 'PULSANTE-477 ROSSO');
process.exit(esito ? 0 : 1);
