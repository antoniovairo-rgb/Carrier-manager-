# Rapporto — giro 838 (PO-655): eroe e saluti della parata

**Richiesta (PO 24/11, foto `docs/collaudo-po/209-parata-pullman.jpg`):** «Sul pullman non c'è il trofeo, l'eroe ed il saluto
dei giocatori ai tifosi non è naturale». Base: main + `sviluppo/alzata-trofeo` + `sviluppo/giro833-parata-folla`.

## Cosa restava (misurato sulla base, corpi CGTrader accesi, quadro 412x820, sonda `parata-838.mjs` braccio rosso)
- **Trofeo:** c'è già (giro 705 + presa del ramo alzata-trofeo). Nessun intervento.
- **Eroe:** nelle tre inquadrature della regia non supera mai **0,116** dell'altezza del quadro; in due è un omino fra gli altri.
  Per tutta la parata sta fermo verso la camera (rotazione 0 rad).
- **Saluti dei compagni:** già vari e non sincroni (7 clip diverse, correlazione media delle mani 0,10). Ma misurate le clip
  (mani rispetto alla testa, 60 campioni): i tre «applausi» (`clapping-hands-up`, `standing-clapping`, `clapping-and-agree`)
  **non battono mai le mani**: restano a 16-24 cm l'una dall'altra e si muovono meno di 1,5 cm. Sul tetto erano mani ferme
  davanti al viso o al petto. Il «selfie» alza una mano che non tiene niente (non c'è telefono) e si muove 4 cm.
  Nella parata ne uscivano 3 così su 7 compagni (uno con nessuna mano mai sopra la testa).
- **Segno sopra la I di «CAMPIONI»:** **non riprodotto** sulla versione attuale. Nessuna maglia davanti al pannello della scritta
  (foto ravvicinata senza coriandoli, pulita). La foto del PO è del 24/11, prima del rifacimento del pullman (giro 705); sopra
  la I passa il montante rosso dei finestrini, che oggi finisce sul filo del pannello. Non posso confermare quale fosse il segno.

## Cosa cambia (src/16, `ParataBus3D`; rosso `window.__CPM_NO_G838` = parata di prima)
1. **Quarta inquadratura della regia: primo piano dell'eroe** col trofeo (camera 1,8 · 8,7 · 10,0 verso 0 · 7,5 · 5,0). L'eroe arriva
   a ~0,25 del quadro ed è il più grande del tetto per il 24-28% del ciclo. Il ciclo passa da 22,5 a 30 s.
2. **L'eroe si volta ai due lati della via** (±29 gradi, sosta su ogni lato, periodo ~9 s), scritto in assoluto. Il trofeo si volta con
   lui: fermo, la presa del ramo alzata-trofeo tendeva un braccio e piegava l'altro (gomiti 170/137, misurato e corretto).
3. **Saluti sul tetto:** solo le clip che salgono sopra la testa e si muovono davvero: pugno, battuta e mano su, braccia su che
   ondeggiano, indice al cielo, mani alte (5 clip per 7 compagni, fasi e velocità diverse come prima).

## Cosa NON cambia
Trofeo e presa (salvo la rotazione col corpo), pullman, folla (giro 833), tifosi CGTrader, le altre tre inquadrature, la scritta.

## Guardiano `npm run parata-838` (riga src/16 della MAPPA)
| braccio | primo piano | altezza max | voltata | clip | correlazione | mani ferme | mai sopra la testa | davanti alla scritta |
|---|---|---|---|---|---|---|---|---|
| verde | 0,274 del ciclo | 0,253 | 1,0 rad | 5 | 0,14 | 0 | 0 | 0 |
| rosso `__CPM_NO_G838` | 0 | 0,116 | 0 | 7 | 0,10 | 3 | 1 | 0 |
| rosso C (segno finto della sonda) | — | — | — | — | — | — | — | 1 |
Il rosso esce rosso su eroe e saluti; la scritta su main è già pulita, quindi il suo rosso è dello strumento (un segno messo dalla sonda).

## Controlli girati sul banco
- `parata-838` VERDE (verde + rossi) · `alzata-trofeo` VERDE (prima della correzione del trofeo che si volta: ROSSO, gomiti 170/137) ·
  `parata-705` verde · `parata-833` verde · `cerimonie-192` verde · `parata` (747) verde · `mappa-unica` verde · `check-src` ok.
- Non girati qui (al trenino su GitHub Actions): gate completo e resto della riga src/16. Tocco solo una scena di cerimonia,
  nessun motore né carriera.

## Foto (corpi accesi)
- `docs/sviluppo/giro838/838-eroe-prima-dopo.jpg` — l'eroe al suo massimo prima (0,116) e dopo (primo piano).
- `docs/sviluppo/giro838/838-regia-dopo.jpg` — le quattro inquadrature dopo.

## Aperto
- Il segno sopra la I non si riproduce: se lo rivedi, serve una foto nuova.
- Sui pali della luce c'è una bandiera a tinta unita del club che da vicino sembra un cartello vuoto (vista nella foto del
  marciapiede). Voce nuova: «bandiere della parata senza disegno».
