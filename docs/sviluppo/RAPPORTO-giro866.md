# Rapporto giro 866 — PO-978 «Il campo porta i segni della partita»

Ramo `sviluppo/giro866-campo-segni`, base `origin/main` (bd7f6fd). Solo visivo, solo nel 3D della partita (src/12) + una prop nuova
passata da src/15. Nessun salvataggio toccato, nessun sorteggio nuovo, GAME_VERSION invariata.

## Cosa c'era prima
Niente di tutto questo: maglie sempre pulite, prato uguale dal 1' al 90', nessun fiato. Non c'era un difetto da misurare, e' una
funzione nuova (la tua scelta «Sì, in coda», completa e solo visiva).

## Cosa cambia (src/12, blocco `_segni866`, rosso `__CPM_NO_G866`)
- **Prato consumato nelle aree**: due chiazze di terra calpestata (tela con macchie morbide e grana, mai rettangoli: la lezione
  7.70.0 sulle «chiazze d'usura» nere) davanti alla porta, sul dischetto e, leggere, nel resto dell'area. Si vedono solo nel
  **secondo tempo**: 35% all'inizio della ripresa, piene al 90'. Col campo bagnato sono piu' scure e piu' marcate (0,85 contro 0,6);
  sulla neve no.
- **Maglie che si sporcano**: solo col **campo bagnato** (pioggia, pioggerella, temporale). Il fango cresce coi minuti (meta' del
  massimo al 90'), di piu' in basso sul capo; chi fa **scivolate, tuffi o cadute** ne prende di piu' (+0,25 al secondo di gesto,
  tetto +0,5); il portiere coi soli minuti ne prende meno (40%). Sui corpi veri (CGTrader) i materiali del kit sono condivisi per
  squadra: solo nelle partite bagnate ogni corpo riceve una copia dei suoi (maglia e pantaloncini) con le macchie nello shader. Le
  macchie stanno sulla posizione a riposo della stoffa, quindi seguono il corpo che si muove.
- **Fiato d'inverno, di sera**: settimane 14-24 (dicembre-febbraio, come `seasonalWeights`) oppure meteo freddo/neve/grandine, e
  ora del calcio d'inizio sera o notte. Ogni giocatore espira uno sbuffo dalla testa ogni ~2 s (piu' spesso quando corre). Un solo
  `THREE.Points` da 48 sbuffi, colori scritti in un buffer gia' allocato.

Nessuna allocazione per fotogramma: tutto e' costruito al montaggio, il giro scrive solo numeri (opacita', uniform, buffer).

## Scelte notturne (la piu' sobria, da confermare)
1. Fango **solo col bagnato**, nessuna polvere sull'asciutto (la scheda diceva «sul campo bagnato»).
2. Fango su **maglia e pantaloncini**, non sui calzettoni: sul corpo vero le gambe passano poi dalla tinta della pelle (`_pelle225`)
   che rimpiazza il materiale. Allargarlo ai calzettoni vuol dire toccare quella tinta: l'ho lasciato fuori.
3. Usura che compare **all'inizio della ripresa** al 35% e cresce fino al 90'; nel primo tempo il prato e' intatto.
4. Fiato **tenue** (sbuffo grigio chiaro sotto i fari), non nuvole bianche.
5. Neve: niente usura (il prato e' gia' bianco).

## Misure (ora congelata `__CPM_TOD`, corpi GLB accesi, banco)
Guardiano `npm run segni-866` (pagina nuova per braccio):
- bagnato, notte, settimana 18: shader del fango su 144 materiali, 23 corpi; al 20' usura 0 e fango medio 0,105; all'85' usura 0,789
  e fango medio 0,448 (max 0,472); fiato 255 sbuffi nati, 17 vivi al massimo; cadute/scivolate viste nelle scene giocate (bonus 0,5
  misurato col ritmo di prima, 0,5 al secondo; ora 0,25 al secondo).
- asciutto, giorno, settimana 3, 85': fango 0 su tutti, 0 sbuffi, usura 0,557.
- rosso `__CPM_NO_G866`: testimone spento, 0 materiali → il guardiano fallisce (visto).
- `npm run test:logic` 51/51 · `node tools/check-src.mjs` IDENTICO · `npm run mappa-unica` verde (riga src/12 della MAPPA).

Foto (GLB acceso, notte, pioggia, 85', settimana 18; a sinistra il rosso, a destra il gioco):
- `docs/collaudo-po/866-prima-dopo-corpo.jpg` — macchie sui pantaloncini bianchi e in basso sulla maglia
- `docs/collaudo-po/866-prima-dopo-area.jpg` — terra calpestata davanti alla porta e in area
- `docs/collaudo-po/866-prima-dopo-fiato.jpg` — sbuffo tenue davanti al viso
Sonda fotografica: `node tests/visual/foto-866.mjs` (ganci solo banco `__CPM_PRIMO866`, `__CPM_SP866F`, `__CPM_MIN866`, `__CPM_WK866`).

## Peso sui telefoni (da misurare sul dispositivo)
Costi dichiarati: +2 disegni per le chiazze (solo nel secondo tempo), +1 per il fiato (solo d'inverno di sera), shader del fango con
tre letture di rumore per pixel di maglia e pantaloncini, solo nelle partite bagnate; nelle partite bagnate i materiali del kit
passano da condivisi a uno per corpo (stessi programmi, piu' cambi di stato). Gli fps del banco headless non provano niente:
**non posso confermare il peso sul telefono** da qui.

## Non girato qui (al trenino)
Gate 14/14 (`validate-situations`) e `partita-vera`, come da mandato; catena grafica (`griglia-mobile`, `design-system`,
`career-critical`, `save-compat`) non girata in sessione. Il golden non dovrebbe cambiare (la firma non contiene i materiali), ma
non posso confermarlo senza il gate.

## Aperto
- Calzettoni e gambe senza fango (scelta 2).
- Il fango non si asciuga e non si «lava» all'intervallo (non richiesto).
- I segni valgono nella partita 3D; le scene di cerimonia (src/16) non li hanno.
