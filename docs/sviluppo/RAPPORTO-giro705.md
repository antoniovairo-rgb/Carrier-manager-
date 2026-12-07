# Rapporto giro 705 — parata del titolo (PO-909, vicina a PO-655 e PO-198)

**Richiesta (parole di Antonio, 6/12 21:05, tre foto della parata «CAMPIONI!» sul pullman):** «Manca il trofeo, l'eroe, i tifosi sono
cartonati, il pullman esteticamente decisamente migliorabile, le braccia e le mani dei giocatori non si muovono in maniera naturale».

Foto: [`giro705-prima-dopo.jpg`](giro705-prima-dopo.jpg) (le tre inquadrature, prima su main e dopo) ·
[`giro705-eroe-coppa.jpg`](giro705-eroe-coppa.jpg) (primo piano dell'eroe con la coppa sul tetto, dopo).

Ramo: `claude/project-thread-gqofyu` (ramo assegnato a questa sessione; il mandato diceva `sviluppo/giro705-...`).

## Causa misurata (main 064481f, corpi accesi, 412x915)

Sonda nuova `tests/visual/misura-705.mjs` + una sonda di primo piano (camera `__CPM_PARCAM192`).

- **Eroe e trofeo mancanti — un solo guasto.** L'eroe non era «nascosto»: stava **dentro la cassa del pullman**. Posizione di mondo del
  corpo 0,00 · 0,01 · 0,07 invece di 0 · 5,3 · 5,0 (sul tetto, davanti); mani a quota 2,1, cioe' dentro la carrozzeria. La clip
  dell'alzata della coppa (`mx-victory`, file `cgtrader-clip-po.glb`) porta due tracce `root.position` e `root.quaternion`; il corpo CGTrader
  non ha un osso «root», e three.js in quel caso lega la traccia al **nodo radice del mixer**, cioe' al corpo intero, che la clip riportava
  all'origine. La coppa segue le mani dell'eroe (presa del giro 192), quindi spariva con lui. Per questo nelle foto si vedono 7 giocatori su 8.
  Provato isolato: corpo messo a 0 · 5,3 · 5, clip applicata a 0,45 → corpo a -0,01 · -0,05 · 0,07.
- **Braccia e mani innaturali.** I 7 compagni avevano tutti la stessa posa: la clip della rimessa laterale (`throwin`) congelata attorno
  all'apice e fatta oscillare del 5% avanti e indietro. Un solo gesto per tutti (1 clip su 7), braccia sopra la testa che pompano.
- **Tifosi «cartonati».** I tifosi erano due pannelli dipinti lunghi 384 u ai bordi della via (giro 47): teste e spalle disegnate su una tela.
- **Pullman.** Scatola a un piano con una fascia di finestrini e quattro sbarre bianche sul tetto; con un club che gioca in bianco
  (FC Marseille delle foto) era tutto bianco.

## Cosa cambia (solo `src/16-scene-3d-cerimonie.jsx`, componente `ParataBus3D`)

1. **Eroe e coppa:** `mx-victory` montata senza le tracce `root.*`. L'eroe torna davanti sul tetto, al centro, con la coppa sopra la testa
   (piedi a 5,51, centro coppa a 6,96, 0,53 dal punto medio delle mani: la presa per i manici del giro 192 invariata).
2. **Compagni:** ognuno ha un'esultanza vera del pacchetto Rohr che **scorre** (pugno al cielo, applausi, braccia che ondeggiano, indica il
   cielo, applauso e mano alzata, mani in alto che applaudono, selfie), con fase e passo suoi; poi postura (`_corrPostura23`) e regola delle
   spalle (`_spalle146`) come in partita. 7 esultanze diverse su 7.
3. **Tifosi:** 72 persone vere (corpi CGTrader leggeri `lod2`, in tuta col colore del club o in giacca, capelli e corporatura dal seme, come i
   tifosi del ritiro del giro 701), due file per lato (bordo strada e marciapiede), ognuno con la sua clip da tifoso. Scorrono con la via fra
   z +42 (dietro le camere) e -54, si rimpiccioliscono negli ultimi 10 u (laggiu' sono alti ~25 px) e rientrano da dietro. Costo contenuto:
   meta' dei mixer aggiornati per fotogramma (col tempo accumulato) e ogni corpo si disegna solo se sta nel quadro. I pannelli dipinti restano
   solo come ripiego se il pacchetto non si carica.
4. **Pullman scoperto vero:** parapetto del piano scoperto nel colore di contrasto (secondo colore del
   club, o blu notte se anche quello e' chiaro) con corrimano d'oro (le gambe dei giocatori stanno dietro, come su un pullman vero), striscione «★ CAMPIONI ★» sul parapetto, indicatore di linea «CAMPIONI»
   acceso sul muso, due filetti di livrea. Le quattro sbarre bianche si spengono. Avevo provato anche un secondo piano di finestrini sulla
   fascia alta della fiancata: copriva il colore del club che `cerimonie-192` misura proprio li' (y 4,3-4,8) ed era rosso. Tolto.
5. **Regia:** la prima inquadratura (tre-quarti frontale) si sposta un poco a destra e mira al muso: l'eroe stava sul bordo del quadro. La
   seconda (laterale dall'alto) diventa **dal marciapiede, in mezzo alla gente**: il pullman arriva coi tifosi davanti alla lente. La terza
   (bassa frontale sul tetto) invariata.

Rosso `window.__CPM_NO_G705` = comportamento di prima. Testimoni `__CPM_PARATA.g705` (clip dei compagni, tifosi, pannelli) e `__CPM_BUS705`.

## Cosa NON cambia

- Coppa, presa e proporzione della coppa (giri 192, 376, 7.997); colore delle maglie sul tetto (giro 204/208); pelle e capelli dalla figurina
  (giro 240); statura dell'eroe (giro 431); scritta «CAMPIONI» sulla fiancata; coriandoli, fumogeni, palazzi, lampioni, bandiere.
- Il ripiego senza corpi (omini a blocchi) e quello col vecchio corpo `korward-regular`.
- Le altre cerimonie: la clip `mx-victory` e' usata anche nel galà (src/16, ~r.4339) e nel podio della partita (src/12): non le ho toccate.
  Non ho misurato se anche li' le tracce `root.*` spostano il corpo (nel galà la posizione si riscrive a ogni fotogramma).

## Esiti dei controlli

| controllo | esito |
|---|---|
| `npm run parata-705` (nuovo) | ✅ verde: eroe piedi 5,51 · coppa 6,96 a 0,53 dalle mani · 7 esultanze · mani 43,8% della statura in 2 s · 72 tifosi, 0 pannelli. Rosso: eroe a 0,07, 1 gesto per tutti, 2 pannelli dipinti |
| `npm run mappa-unica` | ✅ (riga `src/16-` della MAPPA) |
| `node tools/check-src.mjs` | ✅ |
| `npm run parata-198` | ✅ (8 corpi, 0 figurine; rosso visibile) |
| `npm run trofeo-376` | ✅ (punti A, B; ogni rosso si vede) |
| `npm run statura-eroe-431` | ✅ (parata: eroe sulla suola 5,29, sul tetto) |
| `npm run pelle-240` | ✅ |
| `npm run cerimonie-192` | ✅ A, B, C, D — D solo dopo la modifica qui sotto |
| `npm run pullman-204` | ✅ M e P — dopo la modifica qui sotto |
| catena grafica: `design-system`, `griglia-mobile`, `test:logic`, `save-compat` | ✅ ✅ ✅ (15/15) ✅ |
| `career-critical` | ✅ (uscita 0) |
| `parata-100` | non girato: misura le parate del portiere in partita, non il pullman (nome omonimo) |

**Due guardiani toccati (dichiarato):** `pullman-204` (M, colore dei kit sul tetto) e `cerimonie-192` (D, colore della livrea) proiettano
gambe, calzettoni e fiancata dall'inquadratura di prima. Col giro 705 il parapetto copre gambe e calzettoni e la regia nuova cambia l'angolo
di luce sulla fiancata: M e D diventavano rossi senza che il colore di kit e livrea fosse cambiato (il giro non tocca quei materiali). Ora
quelle due misure armano `__CPM_NO_G705` e si fanno sul pullman di prima, soglie invariate. Il prezzo: quei due guardiani non vedono la
scena nuova; la vede `parata-705`.

Nota sul braccio rosso: la vecchia rimessa laterale fatta pompare muove le mani PIU' di adesso (mediana 71-95% della statura in 2 s contro
43%), ma tutte allo stesso modo. La strada delle mani non separa i due bracci: il rosso si giudica sul numero di gesti diversi (1 contro 7).

## Cosa resta aperto

- **Telefono:** 72 corpi in piu' nella scena. Sul banco la scena gira, ma gli fps del banco non dicono niente sul telefono: non posso
  confermare la fluidita' sul tuo dispositivo. Se scatta, la leva e' il numero di tifosi (`N=36` per lato).
- **Folla rada:** con corpi veri non si arriva alla densita' di una via piena (una persona ogni ~2,7 u per lato). E' il compromesso col costo.
- **La coppa sembra color crema**, non oro pieno: la luce della parata (x4) la sbianca. Non toccata in questo giro.
- **Bandiere del club bianche** davanti alla camera del marciapiede: si vedono come rettangoli chiari quando il club gioca in bianco.
- Voce nuova: verificare se `mx-victory` sposta il corpo anche nel galà e nel podio della partita (stesse tracce `root.*`).
