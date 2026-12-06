# Giro 670 (PO-838) — sul fallo con mx-soccer-tackle-3 il tocco arriva col piede basso

Ramo `sviluppo/giro670-tackle-3-tocco`, creato da `sviluppo/giro664-caduta-a-terra` (giri 631, 654, 664). **Va unito dopo (o insieme a)
quei tre giri.** GAME_VERSION, main, docs/governo e ROSSI-DICHIARATI non toccati.

## Causa misurata
Sonda `misura-631` (scena 150 riuscita, fallo cercato, corpi accesi, clip imposta) con il testimone nuovo della quota dei due piedi del
difensore (`fyL`/`fyR` in `__CPM_SCIV381`):
- **mx-soccer-tackle-3 è un intervento in volo**: da 0,11 a 0,33 della clip i due piedi del difensore stanno fra 0,4 e 1,6 u da terra
  (punta 1,55-1,60 u a 0,29), il corpo atterra a 0,36 e i due piedi sono a terra a 0,44. Le altre tre clip non volano (slide-tackle,
  tackle, tackle-2: piede di contrasto sotto 0,6 u).
- Il blocco 598/631 portava **in pianta** sulla caviglia dell'eroe l'osso del difensore più vicino, anche quello ALZATO, e il tocco
  valeva a 0,3 u in 3D da qualsiasi punto della gamba (anca compresa). Risultato, secondo da dove parte il difensore:
  - se lo raggiunge durante il volo, il tocco (e quindi la caduta dell'eroe) avviene **col piede a 0,46-1,12 u da terra**, sulla coscia
    (tocco-670 rosso, difensore a 4-5-6 u: 0,68 · 1,12 · 0,37 u; in altri giri 0,46 · 0,46 · 1,03 u);
  - se il piede alzato resta sopra la caviglia, il contatto 3D non scende sotto 0,3 u e il tocco tarda: misurato **1,03 s** una volta,
    col tempo di scena del telefono (`__CPM_DT60`, 1/60 s per fotogramma).
- Il «fino a 1,4 s» del giro 631 non l'ho riprodotto: il massimo visto è 1,03 s (1 corsa su ~10 col rosso); col passo del banco (0,05)
  il tocco cade a 0,44-0,59 s. Non posso confermare il valore 1,4.

## Cosa cambia (src/12), rosso `__CPM_NO_G670`
1. **Puntamento col piede basso**: sul fallo il blocco 631 sceglie fra le ossa del difensore entro `_BASSO670` (0,3 u da terra) quella
   più vicina alla caviglia dell'eroe; solo se nessuna è bassa (nel volo) usa tutte, come prima.
2. **Tocco col piede basso**: il tocco del fallo vale solo se l'osso che tocca la gamba sta entro 0,3 u da terra. Con tackle-3 il
   difensore passa in volo sopra le gambe e il tocco cade all'**atterraggio**.
3. Testimoni solo banco: `gfy`, `fyL`, `fyR` in `__CPM_SCIV381`; `fy` (quota dell'osso che tocca) nel record del tocco di `__CPM_G631`.
4. Gancio solo banco (`?cpmtest=1`): `__CPM_D670` mette il difensore del fallo a una distanza data dall'eroe quando la scivolata si arma.

Provato e **revocato**: far partire tackle-3 dall'atterraggio (0,34 poi 0,42 della clip). Il tocco arrivava basso, ma la parte della clip
dopo l'atterraggio è il difensore che si rialza: sul fallo non si vedeva più nessuna scivolata (foto `670-tentativo-revocato.jpg`).

## Cosa NON cambia
- Le altre scivolate (intercetto, passaggio perso, conduzione persa, muro): il ramo vale solo con l'etichetta `fallo`.
- La clip: tackle-3 resta un intervento in volo (il volo prima del tocco è 1,6 u in entrambi i bracci). Cambia solo QUANDO il volo
  diventa tocco.
- Corpi spenti (banco del gate): il blocco 598/631 non fa nulla, quindi nemmeno questo. Esito, fischio, punizione, cartellino, pallone,
  camera, salvataggi: non toccati.

## Misure — guardiano `npm run tocco-670`
Scena 150 riuscita, tackle-3 imposta, corpi accesi, `__CPM_DT60`, difensore a 4 · 5 · 6 u all'armo (una pagina nuova per distanza).

| braccio | tocco (s) | piede che tocca (u da terra) |
|---|---|---|
| verde | 0,461 · 0,461 · 0,449 | 0,30 · 0,15 · 0,26 |
| rosso `__CPM_NO_G670` | 0,404 · 0,350 · 0,449 | **0,68 · 1,12** · 0,37 |

Soglie: verde = tocco su ogni pagina entro 0,6 s col piede ≤ 0,3 u; rosso = difetto (piede > 0,4 u, tocco oltre 0,6 s o nessun tocco)
su almeno 2 pagine su 3. Onestà sulla soglia: il piede ≤ 0,3 u nel verde è garantito dal codice stesso (il tocco vale solo così); ciò che
il verde dimostra davvero è che il tocco ARRIVA, e in tempo (≤ 0,6 s, come le altre clip: tackle 0,26 · tackle-2 0,35 · slide-tackle 0,52).
Il rosso è variabile fra corse (in un giro precedente 0,46 · 0,46 · 0,37 u, ancora 2 su 3): la distanza fissata dal gancio lo rende
ripetibile, non identico.

## Controlli girati (sul codice finale)
- `tocco-670` verde + rosso (tabella sopra).
- `fallo-631` verde + rosso · `caduta-654` verde + rosso · `caduta-664` verde + rosso.
- `validate-situations` **14/14, impronta 00001505** (girato due volte, prima e dopo la revoca).
- `piede-598` braccio verde: verde (8/8 entro 1,0 u, scarto arco 626: 0,07 · 0,25 · 0,15).
- `mappa-unica` verde (riga di src/12 con `tocco-670`), `check-src` IDENTICO.

**Rossi incontrati (dichiarati):**
- `piede-598` braccio **verde**, durante la versione revocata: 1 rosso («arco del taglio chiuso a 0,31 u > 0,3») e 1 non giudicato
  (2 archi su 3), poi verde; sul codice finale verde al primo giro. Riguarda l'intercetto, dove il mio ramo non entra.
- `piede-598` braccio **rosso607** (intercetto gi158, passo tappato): rosso sul ramo (peggiore 0,59 e 0,44 u, atteso ≥ 0,7) e **rosso
  anche sulla base** `66119647` (0,63 u; un'altra corsa sulla base verde a 0,74/1,10). Già dichiarato instabile nel rapporto 654. Non
  dipende da questo giro: il codice nuovo vale solo sul fallo.
- Non girati: le altre voci della catena completa (`partita-vera`, `difesa-*`, `scivolate-381`, ecc.) e la mappa intera: li fa il treno.

## Foto (anche in /mnt/project-files/giro670/)
Sonda `tests/visual/foto-670.mjs` (tempo di scena 1/60, difensore a 4 u): a ogni foto tempo della clip, quota dei due piedi, distanza
piede-gambe; «T» = tocco avvenuto, «CADE» = l'eroe comincia a cadere.
- `670-prima-tocco-in-volo.jpg`: tocco a 0,261 s col piede a **1,03 u**, a metà volo (clip 0,22): l'eroe cade sotto il difensore in aria.
- `670-dopo-tocco-all-atterraggio.jpg`: il difensore vola sopra le gambe, il tocco arriva all'atterraggio a 0,461 s col piede a **0,26 u**.
- `670-tentativo-revocato.jpg`: la clip fatta partire dall'atterraggio: niente scivolata, il difensore si rialza.
Nomi in scena: solo «FOTO670» e nomi inventati.

## Cosa resta aperto
- Voce nuova: con mx-soccer-tackle-3 sul fallo il difensore vola sopra le gambe dell'eroe per ~0,2 s prima del tocco (piede-gambe in
  pianta 0,1-0,3 u, piedi a 1,1-1,6 u): il tocco ora è giusto, ma il volo a quell'altezza resta. Da decidere se sul fallo tackle-3 vada
  esclusa dal sorteggio della scivolata.
- Resa sul telefono: non posso confermarla, misurata solo sul banco (anche col tempo di scena 1/60).
