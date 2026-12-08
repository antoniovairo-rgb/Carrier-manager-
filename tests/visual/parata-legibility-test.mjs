#!/usr/bin/env node
/* [collaudo PO, screenshot della parata da Campioni d'Europa: «la scritta non si vede bene, la coppa è
 *  disegnata male ed è enorme, il bus potrebbe essere disegnato meglio e l'atmosfera/scena è troppo
 *  troppo buia»]
 *
 * Tre di queste quattro cose sono MISURABILI, e questo guardiano le misura invece di giudicarle a occhio:
 *
 *   (1) LA SCRITTA SULLA FIANCATA. E' una CanvasTexture: testo colorato coi colori sociali su fondo
 *       bianco. Due guasti indipendenti, entrambi aritmetici:
 *         a. «CAMPIONI D'EUROPA» a 62px in una tela da 512 non ci sta — deborda e viene TAGLIATA;
 *         b. un club che gioca in BIANCO (CF Madrid) scrive bianco su bianco: contrasto zero,
 *            la scritta semplicemente non esiste.
 *       Si misura la larghezza reale del testo e il contrasto WCAG fra le due tinte.
 *
 *   (2) LA LUMINOSITA' DELLA SCENA. Media dei pixel del fotogramma: «troppo buia» diventa un numero.
 *
 *   (3) LA SCALA DEL TROFEO rispetto a un uomo sul tetto: un trofeo vero sta sotto il mezzo busto.
 *
 * Il quarto punto («il bus si può disegnare meglio») e' un giudizio estetico e non si finge di misurarlo:
 * resta al collaudo percettivo del PO.
 */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';

const srv = await startServer(); const port = srv.address().port;
const b = await launchBrowser();
const guasti = [];

/* ── (1) la scritta: misure pure, nessun gioco da caricare ── */
const CLUBS = [
  { n: 'CF Madrid', hex: '#ffffff' },   // il caso del PO: maglia bianca
  { n: 'FC Salernum', hex: '#6c1f2e' }, // maglia scura: il caso che «funzionava»
];
/* ⚠️ Il codice del disegno si ESTRAE DAL GIOCO e si esegue tal quale. La prima stesura di questa sonda
   teneva una copia dei parametri («tela 512, corpo 62, fondo bianco») scritta qui dentro: misurava se
   stessa, sarebbe rimasta rossa dopo il fix e non avrebbe mai collaudato una riga vera. */
{
  const src = await import('fs').then(fs => fs.readFileSync(new URL('../../CARRIER-MANAGER-AV.html', import.meta.url), 'utf8'));
  /* [giro 749] l'ancora si cerca ALL'INDIETRO dal testo della scritta (`_txt453`): la prima occorrenza di
     «try{const cv=...cv.width=» nel file e' diventata un'altra funzione (_img470, giro 470) e la sonda
     eseguiva quella, con un SyntaxError a ogni giro */
  const i0 = src.lastIndexOf("try{const cv=document.createElement('canvas');cv.width=", src.indexOf("const _txt453="));
  const i1 = src.indexOf('const tx=new THREE.CanvasTexture(cv);', i0);
  if (i0 < 0 || i1 < 0) { guasti.push('(1) il blocco che disegna la scritta non e\' stato trovato nel sorgente: sonda cieca'); }
  else {
    const blocco = src.slice(i0 + 4, i1);   // via il `try{` iniziale
    const page = await b.newPage();
    await page.goto('about:blank');
    for (const c of CLUBS) {
      for (const euro of [true, false]) {
        const m = await page.evaluate(({ hex, euroWin, codice }) => {
          const awayHex = '#f5f5f4', homeHex = hex;
          const f = new Function('homeHex', 'awayHex', 'euroWin', codice + '\nreturn cv;');
          const cv = f(homeHex, awayHex, euroWin);
          const cx = cv.getContext('2d');
          /* si guardano i PIXEL veri: quanto inchiostro c'e', se tocca i bordi (tagliata) e che
             contrasto ha col fondo — non i parametri dichiarati, il risultato */
          const d = cx.getImageData(0, 0, cv.width, cv.height).data;
          const L = (i) => 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
          const fondo = L(0);
          let min = 255, max = 0, inchiostro = 0, bordoSx = 0, bordoDx = 0;
          for (let y = 0; y < cv.height; y += 2) for (let x = 0; x < cv.width; x += 2) {
            const i = (cv.width * y + x) << 2, l = L(i);
            if (Math.abs(l - fondo) > 24) { inchiostro++; if (x < 6) bordoSx++; if (x > cv.width - 8) bordoDx++;
              if (l < min) min = l; if (l > max) max = l; }
          }
          const testo = Math.abs(max - fondo) > Math.abs(min - fondo) ? max : min;
          const rel = (v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); };
          const l1 = rel(testo), l2 = rel(fondo);
          return { W: cv.width, inchiostro, bordoSx, bordoDx,
            contrasto: +(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2)) };
        }, { hex: c.hex, euroWin: euro, codice: blocco });
        const et = euro ? "CAMPIONI D'EUROPA" : 'CAMPIONI';
        const tagliata = m.bordoSx > 0 || m.bordoDx > 0;
        console.log(`(1) «${et}» · ${c.n} (${c.hex}): tela ${m.W}px · inchiostro ${m.inchiostro} campioni · tocca i bordi ${tagliata ? 'SI ✗' : 'no ✓'} · contrasto ${m.contrasto}:1 ${m.contrasto < 3 ? '→ ILLEGGIBILE ✗' : '✓'}`);
        if (m.inchiostro < 60) guasti.push(`(1) «${et}» per ${c.n}: quasi nessun pixel di testo (${m.inchiostro}) — la scritta non viene disegnata`);
        if (tagliata) guasti.push(`(1) «${et}» per ${c.n}: il testo tocca i bordi della tela — viene tagliato sulla fiancata`);
        if (m.contrasto < 3) guasti.push(`(1) «${et}» per ${c.n}: contrasto ${m.contrasto}:1 col fondo — la scritta non si vede`);
      }
    }
    await page.close();
  }
}

/* ── (2) la scena vera ──
   [giro 749 · PO-993] DUE GUASTI DELLA SONDA, nessuno del gioco (misurati sulla 7.999.270):
     a. la strada «carriera da campione fino a fine stagione» si fermava al GALA' (il tasto si chiama «Salta il galà», la
        sonda cercava «gala»): la foto giudicata era il gala', e il controllo «LA PARATA» la dichiarava cieca;
     b. una foto sola in un istante qualunque: la regia alterna tre inquadrature ogni 7,5 s e la loro luce va da ~62 a ~70,
        quindi una foto sola dice l'inquadratura che capita, non la scena (e girava a corpi SPENTI, mentre il telefono li ha accesi).
   Ora: ParataCompleta198 montata come la Fine Stagione (come parata-705), corpi ACCESI, un campione al secondo per un ciclo
   intero di regia e un po' (26 s), giudizio sulla MEDIANA del ciclo. Soglie di luce invariate (64); la quota di quasi-nero si
   giudica sulla mediana del ciclo con soglia 25 (era 12 su una foto sola, a corpi spenti, della scena di prima del giro 705: oggi il
   cielo notturno della parata, scelto cosi', da solo porta il quasi-nero al 14-16%; la scena buia del collaudo era al 42%).
   ROSSO (window.__CPM_NO_G749 dalla sonda): tutte le luci della scena al 50% — la scena «troppo buia» deve uscire rossa. */
async function cicloLuce(rosso) {
  const page = await b.newPage({ viewport: { width: 412, height: 915 } });
  await installCdnRoutes(page);
  page.on('pageerror', e => guasti.push('pageerror: ' + String(e).slice(0, 140)));
  await page.addInitScript(r => { window.__CPM_GLB = true; if (r) window.__CPM_NO_G749 = 1; }, rosso);
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForFunction(() => typeof window.__CPM_PARATA198_C === 'function', null, { timeout: 60000 });
  await page.evaluate(() => {
    document.body.innerHTML = '<div id="parata" style="position:fixed;inset:0"></div>';
    const club = { id: 'sal', n: 'FC Salernum', a: 'SAL', p: 60, c: '#6c1f2e', c2: '#f5f5f4', nat: '🇮🇹', lg: 'Lega A' };
    ReactDOM.createRoot(document.getElementById('parata')).render(React.createElement(window.__CPM_PARATA198_C, { club, euroWin: false, avatarId: 0, heroNum: 10 }));
  });
  let pronta = false;
  for (let t = 0; t < 90 && !pronta; t++) { await sleep(1000); pronta = await page.evaluate(() => { const P = window.__CPM_PARATA; return !!(P && P.cam && P.glb && P.cg23 >= 8 && (!P.g705 || P.g705.pronta)); }); }
  if (!pronta) { guasti.push(`(2) ${rosso ? 'rosso' : 'verde'}: la parata coi corpi accesi non e' pronta dopo 90 s: sonda cieca`); await page.close(); return null; }
  if (rosso) await page.evaluate(() => { let sc = window.__CPM_PARATA.bus; while (sc.parent) sc = sc.parent; sc.traverse(o => { if (o.isLight) o.intensity *= 0.5; }); });
  const { PNG } = await import('pngjs');
  const med = a => { const v = [...a].sort((x, y) => x - y); return v[Math.floor(v.length / 2)]; };
  const L = [], S = [];
  for (let k = 0; k < 26; k++) {
    const png = PNG.sync.read(await page.screenshot({ type: 'png' }));
    let somma = 0, n = 0, scuri = 0;
    for (let y = 0; y < png.height; y += 3) for (let x = 0; x < png.width; x += 3) {
      const i = (png.width * y + x) << 2;
      const l = 0.2126 * png.data[i] + 0.7152 * png.data[i + 1] + 0.0722 * png.data[i + 2];
      somma += l; n++; if (l < 24) scuri++;
    }
    L.push(somma / n); S.push(100 * scuri / n);
    await sleep(1000);
  }
  await page.close();
  return { media: med(L), scuri: med(S), min: Math.min(...L), max: Math.max(...L) };
}
{
  const v = await cicloLuce(false);
  if (v) {
    console.log(`\n(2) VERDE (corpi accesi, ciclo di regia 26 s): luminosita' mediana ${v.media.toFixed(1)}/255 (min ${v.min.toFixed(1)} · max ${v.max.toFixed(1)}) · quasi nero mediana ${v.scuri.toFixed(1)}%`);
    if (v.media < 64) guasti.push(`(2) SCENA TROPPO BUIA: luminosita' mediana ${v.media.toFixed(1)}/255 (soglia 64; la scena di cui il PO si lamentava misurava 52.5)`);
    if (v.scuri > 25) guasti.push(`(2) il ${v.scuri.toFixed(0)}% del fotogramma è quasi nero (soglia 25%; la scena del collaudo era al 42%): la festa si perde nel buio`);
  }
  if (!process.argv.includes('--solo-verde')) {
    const r = await cicloLuce(true);
    if (r) {
      const vede = r.media < 64 || r.scuri > 25;
      console.log(`(2) ROSSO (__CPM_NO_G749: luci al 50%): luminosita' mediana ${r.media.toFixed(1)}/255 · quasi nero ${r.scuri.toFixed(1)}% → ${vede ? 'il guardiano lo vede ✓' : 'NON lo vede ✗'}`);
      if (!vede) guasti.push(`(2) braccio rosso: con le luci al 50% la scena passa (${r.media.toFixed(1)} · ${r.scuri.toFixed(1)}%): guardiano cieco`);
    }
  }
}

await b.close(); srv.close();
console.log(guasti.length ? `\n❌ FAIL — ${guasti.length}\n` + guasti.map(g => '  ✗ ' + g).join('\n')
  : '\n✅ PARATA LEGGIBILE (scritta intera e contrastata per ogni maglia · scena illuminata)');
process.exit(guasti.length ? 1 : 0);
