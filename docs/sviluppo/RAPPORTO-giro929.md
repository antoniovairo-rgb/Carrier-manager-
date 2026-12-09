# Rapporto giro 929 · PO-714, suggerimenti del primo giorno (pezzo 2)

Ramo `sviluppo/giro929-suggerimenti-primo-giorno`, base `sviluppo/giro922-guida-primo-giorno` (438032a, guida a 8 schede).
GAME_VERSION non toccata, docs/governo non toccato.

## Cosa chiedevi
«Il nuovo player deve capire che cosa fare già dal primo giorno». Pezzo 2: spiegazioni brevi sul posto, una volta sola ciascuna,
alla prima partita (2D o salienti), al primo momento saliente (scegli l'azione) e al primo avanzamento veloce (Simula o «Vai al
prossimo momento»); mai durante un highlight, mai sopra il wizard, si saltano con un tocco, «già visto» nel salvataggio.

## Cosa c'era (misurato sulla base 922)
Nessuna spiegazione sul posto: le stesse cose stavano solo nelle schede della guida in Home. Braccio rosso del guardiano
(`__CPM_NO_G929` = com'era): **21 ko su 33**, nessuna delle tre nuvolette compare.

## Cosa cambia
Una nuvoletta in basso (o in alto) con velo scuro; un tocco ovunque la chiude («Tocca per continuare»). Testi in src/11 (`TESTI929`).
- **veloce** (Home, src/18): la prima volta che «Simula» è acceso, cioè dopo aver vissuto la prima settimana con una partita.
  Spiega «Simula» e «Vai al prossimo momento». Non compare sopra la guida del primo giorno, il wizard d'apertura, le finestre della
  fila (`_fila23`, compreso il prompt della partita), le Opzioni né una festa: aspetta che si chiudano.
- **partita** (pre-partita, src/15): sopra la schermata, in alto, così i due tasti di cui parla restano visibili sotto il velo
  (foto `929-partita.jpg`). Solo se il tasto «Gioca solo i momenti salienti» c'è (stessa condizione del tasto).
- **saliente** (src/15): al calcio d'inizio, in gioco fluido, a partita in **pausa** (lo stesso stato del tasto pausa: il motore
  non riceve niente), al posto del velo PAUSA. Un tocco la chiude e la partita riparte. Mai in una fase `hl_*`.
- **Salvataggio**: `player.suggerimenti929 = {partita, saliente, veloce}`. Migrazione additiva in `migratePlayer`: chi ha già
  giocato (partite > 0 o stagione > 1) le trova tutte viste, una carriera nuova parte vuota. Nessun bump di SAVE_VERSION (campo
  facoltativo, come gli altri aggiunti di recente). In partita le chiavi viste si consegnano alla carriera quando la partita si
  smonta (niente `setPlayer` a partita in corso).

### Scelte prudenti (dimmi se le vuoi diverse)
1. **«Al primo momento saliente» = al calcio d'inizio**, non due minuti prima della scena: misurato nel primo giro del guardiano,
   una scena della coda reattiva si è aperta prima del 5' mentre il calendario diceva 35', e la nuvoletta arrivava DOPO la prima
   scena. Al calcio d'inizio nessuna scena può essersi aperta, e «mai durante un highlight» è rispettato per costruzione.
2. **Nei provini niente nuvolette**: il provino ha già la sua guida «Come si gioca / Scegli l'azione» e il suo giocatore non è
   ancora nel salvataggio. Le nuvolette partono dalla prima partita della carriera.
3. **Sul banco (`?cpmtest=1`) sono spente** e le accende solo `window.__CPM_TIP929`: la pausa al calcio d'inizio fermerebbe tutte le
   sonde che giocano partite vere.
4. Se chiudi l'app a metà della prima partita, la nuvoletta del saliente può ricomparire alla prossima (si salva a fine partita).

## Cosa NON cambia
Motore, esiti, tasti, percorsi della pre-partita, wizard: nessun comportamento toccato. La pausa usata è quella esistente.

## Guardiano
`npm run guida-929` (tests/visual/guida-929.mjs, riga della MAPPA `src/1[17]-`), telefono 412x915, carriera da professionista con
`suggerimenti929 = {}`, partita vera a 2x:
- verde **33 ok · 0 ko**: Simula spento → niente; prompt aperto → niente; chiuso il prompt → «veloce» (nomina Simula e Vai al
  prossimo momento), un tocco la chiude, salvata; pre-partita → «partita» col tasto dei salienti presente; calcio d'inizio →
  «saliente» in `playing` prima della prima scena, minuto fermo (5 → 5 in 3,5 s), resta finché non la tocchi; poi la prima scena
  arriva, la partita finisce, **0 campioni** con la nuvoletta in una fase `hl_*` (osservatore ogni 20 ms); salvate le tre chiavi;
  in Home non ritorna; ogni nuvoletta nello schermo, testo ≥12 px; zero errori di pagina.
- rosso `__CPM_NO_G929`: **21 ko** (atteso).

## Controlli
| controllo | esito |
|---|---|
| guida-929 verde / rosso | 33/0 · rosso 21 ko (atteso) |
| mappa-unica | verde |
| design-system | verde |
| test:logic | verde |
| save-compat | verde |
| testi-190 | verde |
| guida-922 (verde + rosso) | verde |
| prepartita-509 | verde |
| hud-voci | verde |
| career-critical | PASS |
| griglia-mobile | uscita 0, 14 schermate x 5 larghezze (foto rigenerate non committate) |
| partita-vera, live-smoke | **non girati qui** (prove pesanti): da far girare al treno su GitHub quando il giro entra in un vagone. Sul banco le nuvolette sono spente, quindi non dovrebbero cambiare; non posso confermarlo senza la corsa. |

## Foto (412x915, dpr 2, docs/sviluppo/giro929/)
`929-veloce.jpg` · `929-partita.jpg` · `929-saliente.jpg` (dopo) e `prima-929-*.jpg` (braccio rosso, stesse schermate senza nuvoletta).
Nome del giocatore di prova, nessun dato personale.

## Cosa resta aperto
- La prova sul telefono: non posso confermare che i testi bastino a un giocatore nuovo senza la tua partita di prova.
- partita-vera e live-smoke al treno.

Voce nuova: decidere se le nuvolette del primo giorno vanno mostrate anche nei provini (oggi no: c'è la guida del provino).
