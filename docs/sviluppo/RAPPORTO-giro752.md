# RAPPORTO giro 752 — PO-923 e PO-926: perché il braccio PC di lentezza-540 è ×2,64 più lento sul runner di GitHub

Ramo `sviluppo/giro752-lentezza-pc`, creato da main (2b863b37, 7.999.270). GAME_VERSION, main e docs/governo non sono toccati.
PO-923 («il braccio PC sul runner è ×2,64 più lento del banco») e PO-926 («misurare cosa rallenta il braccio PC») sono la stessa
domanda: la risposta qui sotto vale per entrambe.

## In breve
Non è la macchina lenta in sé, e non è la partita che rallenta col tempo: è **il bordo pulsante di pressione** (il velo che si accende
sopra il campo quando il momentum arriva a 88 o scende a 12). Era un `<div>` a tutto riquadro con un **box-shadow inset animato
all'infinito** sopra la tela del campo 2D. Sul runner, nella corsa del 6/12, gli «ultimi 8 minuti» che il guardiano confronta con i
primi cadevano tutti col bordo acceso; sul banco non si vedeva perché il fotogramma resta sotto i 16,7 ms e `requestAnimationFrame`
lo inchioda a 17. Ora sul campo dall'alto il bordo lo disegna la tela stessa (stesso colore, stessa alfa, stesso respiro); nelle scene
3D il velo resta com'era.

## Come l'ho trovato (misure)
1. **Il log della corsa del runner** (47619203250, job 145986527640, scaricato con `gh api .../jobs/<id>/logs`: gli artifact non si
   scaricano da qui, i log sì): `pc verde: fotogramma 64→169 ms (×2.64) · s/minuto 1694→1667 ms (×0.98) · celle 40 · 59'`.
   I secondi di parete per minuto sono **piatti**: il gioco non rallenta, rallenta solo il disegno. Il PC arriva al 59' perché il velo
   caldo raggiunge le 40 celle solo lì, quindi i suoi «ultimi 8 minuti» sono il 51'-59'.
2. **Sul banco il fotogramma è inchiodato a 17 ms** per tutta la partita (misura-540, PC, seme 1941, fino al 96'): una crescita sotto
   i 16,7 ms non si vede. La CPU rallentata dalla CDP (giro 690) non la mostra perché rallenta JavaScript, non il compositore.
3. **Il banco legato a UNA CPU** (`taskset -c 0`) porta il fotogramma a 20-36 ms e lo riproduce: il difetto non cresce coi minuti,
   è una **finestra** 48'-59' a 32-36 ms contro 20-24 prima e dopo (fino al 60': ×1,48 e ×1,57 in due corse).
4. **Profili CPU** ai minuti 40/55/70: 83-86% del tempo è «(program)», cioè lavoro del browser fuori da JavaScript; nessuna funzione
   del gioco cresce nella finestra.
5. **Le animazioni vive** (nuova sonda `misura-752.mjs`, `document.getAnimations()` per minuto): nella finestra lenta, e solo lì, gira
   `pressureBorderHome` (minuti 43, 47-59; la partita va sullo 0-4 e il momentum resta alto).
6. **Prova causale**: stessa partita a 1 CPU con quell'animazione spenta da un foglio di stile iniettato (`CSS752`): 48'-56' a 21-26 ms,
   fino al 60' **×1,14** contro ×1,52.

## Cosa cambia
- `src/15-live-match.jsx`, `Campo2D`: nuovo prop `pressione` ({col, dur} o null) letto dal giro di disegno; subito dopo lo sfondo la
  tela disegna quattro sfumature di 9 px sui lati con la tinta del bordo (casa: colore del club ad alfa 0,16, stessa formula del velo,
  ora in `_phCol752`; rosso: rgba(239,68,68,0.16)) e un respiro 0,5−0,5·cos (2,8 s casa, 2,6 s rosso, come le animazioni ease-in-out).
- `LiveMatch`: il velo DOM `pressureBorderHome/Red` non si monta quando si vede il campo dall'alto (stessa condizione `_c2d` del campo);
  nelle scene 3D (`hl_*`, cerimonia, rigori) resta identico a prima.
- Gancio solo collaudo `__CPM_SET_MOM752` (momentum imposto, dentro il blocco dei ganci `cpmtest`), testimone inerte `__CPM_B752`.
- Rosso `__CPM_NO_G752` = il velo DOM anche sul campo dall'alto, niente bordo nella tela.

Due tentativi scartati, misurati: ombra ferma con l'opacità che pulsa (×1,52, nessun guadagno: senza scheda grafica il velo si
ricompone comunque intero) e quattro strisce DOM animate (×1,41).

## Cosa NON cambia
Soglie di lentezza-540 (1,5 / 1,5 / 1 / 40 celle), il motore, la cronaca, il velo nelle scene 3D, il velo caldo del giro 540, i colori.
Il bordo è sempre tenue (alfa massima 0,16): in foto prima/dopo è appena percettibile in entrambi i casi.

## Guardiano: `npm run bordo-752`
Bracci in fila, browser legato a una CPU con `taskset` (sul runner c'è), partita del salvataggio save-194 col pilota seminato, poi
10 tratti da 10 s alternando momentum 50 (nessun bordo) e 95 (bordo della casa); si contano solo i fotogrammi del gioco fluido
(fuori dagli highlight e 1,5 s dopo). Soglie scritte prima della misura: V1 rapporto col bordo/senza ≤ 1,15 (mediana dei rapporti
fra tratti consecutivi: la partita rallenta un poco da sola, 20 → 23-26 ms negli ultimi tratti anche senza bordo); V2 bordo nella tela
con alfa 0,16 e nessun velo animato sopra il campo; V3 momentum 5 → tinta rossa; R rosso deve superare 1,3 col velo presente.
Riga nella MAPPA: src/15. Prima stesura col confronto fra due mediane globali: verde ×1,11, rosso ×1,37 (margini stretti) → rapporti a coppie.

## Esiti dei controlli (sessione cloud, CPM_CHROME=/opt/pw-browsers/chromium)
| controllo | esito |
|---|---|
| misura-540 PC sul banco, 4 CPU, fino al 96' | fotogramma 17 ms fisso (inchiodato a 60 Hz) |
| misura-540 PC a 1 CPU (due corse, prima della correzione) | fino al 60' ×1,48 e ×1,57, finestra 48'-59' a 32-36 ms |
| stessa, animazione spenta col CSS | ×1,14 |
| tentativo ombra ferma + opacità | ×1,52 (scartato) |
| tentativo quattro strisce DOM | ×1,41 (scartato) |
| **correzione (bordo nella tela)**, 1 CPU, fino al 60' | **×1,00** (23 → 23 ms), bordo disegnato (testimone 851 disegni al 59') |
| bordo-752 | ✓ verde ×1,06 (4 coppie) · V2 ✓ · V3 ✓ · rosso ×1,42 (5 coppie), 3 veli sopra il campo |
| mappa-unica | ✓ |
| giro bordo-752 + 17 sentinelle | ✓ 18/18 verdi (bordo-752 370 s, partita-vera, career-critical, save-compat, replay, battito-264, griglia-mobile, design-system, …) |
| lentezza-540 sul banco (4 CPU) | ✓ PC 17→17 ms ×1 · s/minuto ×1,28 · telefono ×1 · s/minuto ×1,1 · rosso cade ×3,73 (32 sfocature). Nota: a 4 CPU il fotogramma è inchiodato a 17 ms, quindi questo verde non dice nulla sul difetto del runner |
| trenino del giro su GitHub (corsa 47990360179, commit f57c11eb) | **non giudicato**: piano 155 guardiani (bordo-752 scelto, lentezza-540 fra i rimandati al treno grande), ma «posti 0, occupate 18» → nessuna parte partita, esito «success» vuoto |

## Cosa resta aperto
- **Il runner non l'ha ancora giudicato**: il trenino del giro è partito ma non aveva macchine libere (18 su 18 occupate) e in ogni caso
  rimandava lentezza-540 al treno grande. Se il braccio PC torni sotto 1,5 sul runner lo dirà il primo treno grande dopo l'unione:
  non posso confermarlo prima. La finestra del momentum alto non è l'unica cosa che può separare
  «primi 8» e «ultimi 8» minuti su una macchina più lenta.
- Il velo DOM resta nelle scene 3D: lì il 3D domina il fotogramma e lentezza-540 non giudica gli highlight; se serve, stessa cura
  dentro il disegno 3D (giro a parte).
- Voce nuova: altre animazioni CSS infinite sopra il campo (per esempio `pulse`, sempre viva) andrebbero censite con `misura-752.mjs`
  sulla macchina lenta: sul banco a 4 CPU il fotogramma inchiodato a 17 ms nasconde tutto ciò che costa meno di 16 ms.
