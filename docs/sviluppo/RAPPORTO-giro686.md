# Giro 686 · PO-733 — tocco3d-219: G3 giudica solo il JavaScript del compito

Antonio, ecco cosa ho fatto e cosa ho misurato.

## 1. Il difetto, rimisurato su main (ee6e6ed0)

Il G3 del guardiano `tocco3d-219` bocciava ogni compito del filo principale più lungo di 250 ms (PC) / 600 ms (telefono)
fra il tocco su «Salta» e la scena chiusa, misurando la **durata totale** del compito (`longtask`). Il giro 513 (§7) aveva
attribuito quella durata al disegno software (SwiftShader 1366×768) di un fotogramma già in volo, non al JavaScript.

Rimisurato con i «long-animation-frame» (LoAF, Chromium del banco): per ogni compito lungo la durata e la somma dei suoi
script (callback a orologio di parete, raccoglitore e chiamate native fatte dal codice comprese).

| banco | scena | compito lungo (ms) | di cui JavaScript (ms) |
|---|---|---|---|
| PC verde | ingresso | 507 · 518 | 77 · 73 |
| PC verde | premiazione | 594 · 543 | 0 · 63 |
| PC verde | festa | 363 · 492 | 0 · 0 |
| telefono verde (CPU ×4) | ingresso | 424 · 393 | 199 · 208 |
| telefono verde | premiazione | 402 · 422 | 148 · 130 |
| telefono verde | festa | 418 · 320 | 145 · 114 |

Il difetto si riproduce: col vecchio G3 il verde PC sarebbe **rosso 3/3** (363-594 > 250), con al massimo 77 ms di JavaScript.
Il resto del compito non è codice del gioco. Sul telefono il vecchio G3 passava (320-424 < 600).

## 2. Cosa cambia (solo `tests/visual/tocco3d-219.mjs`)

- La pagina registra anche i `long-animation-frame` accanto ai `longtask`, negli stessi confini (dal tocco alla scena chiusa + 0,6 s).
- **G3 giudica il JavaScript del compito più pesante** (somma degli script di quel fotogramma/compito) contro le stesse soglie
  di prima: 250 ms PC, 600 ms telefono. Non ho abbassato niente. La durata totale resta stampata come «lungo max», ma non viene più giudicata.
- Se il browser non dà i LoAF, G3 dice «non misurato», e questo conta come rosso.
- **Braccio `g3` nuovo (il rosso di G3):** sulla festa, telefono e PC, la sonda mette 800 ms di JavaScript dentro il clic su
  «Salta» (ascoltatore in cattura sulla finestra). G3 lo deve bocciare, altrimenti il guardiano è rosso. Prova che il nuovo G3 non è cieco.
- `CPM_G3TOT686=1` (solo collaudo) torna al vecchio giudizio sulla durata totale.

## 3. Cosa NON cambia

- Il gioco: nessun file `src/`, nessuna ricomposizione, niente `GAME_VERSION`.
- G1, G2, G4, G5, G6, le soglie, il braccio rosso `__CPM_NO_G219`.
- La MAPPA di `ci-runner.mjs`: `tocco3d-219` ci ha già le sue righe. Il treno sceglie il guardiano da solo, perché ne cambia lo script.
- `docs/governo` e `ROSSI-DICHIARATI`: non li ho toccati. Togliere `tocco3d-219` dai dichiarati lo fa la madre col treno.

## 4. Esiti

| corsa | esito |
|---|---|
| `npm run tocco3d-219` corsa 1 | ✅ verde 9/9 · rosso bocciato 6/6 · G3 boccia il JavaScript nel clic 2/2 (js 801 ms tel, 800 ms PC) |
| `npm run tocco3d-219` corsa 2 | ✅ verde 9/9 · rosso bocciato 6/6 · G3 boccia il JavaScript nel clic 2/2 (802 / 800 ms) |
| prova solo PC, prima del braccio g3 | ✅ verde 3/3 · rosso 3/3 |

Il rosso `__CPM_NO_G219` resta rosso, ma ora lo bocciano G6 (6/6: 245-1849 chiamate di disegno dopo il clic) e, in una scena, G4.
**Ti dico una cosa onesta:** sul banco il JavaScript dei rossi delle cerimonie (155-344 ms) non supera le soglie, quindi il nuovo G3
non separa i bracci di `__CPM_NO_G219`. Neanche il vecchio li separava, perché bocciava allo stesso modo il verde (rapporto 513 §7).
Il giro 219 aveva misurato lo smontaggio dentro il clic a 0,7-2,9 s. Oggi, sul banco, sul PC il compito del rosso arriva a 363-523 ms in tutto.
Il separatore vero resta G6, come diceva già il commento del guardiano. G3 ora fa la cosa che dice: boccia il JavaScript lungo dentro il tocco (braccio g3).

## 5. Cosa resta aperto

- Il runner GitHub non l'ho girato: non posso confermare i numeri LoAF sul runner. Il Chromium lì è lo stesso del banco, quindi i LoAF ci sono.
- Voce nuova: togliere `tocco3d-219` da `ROSSI-DICHIARATI.json` dopo un treno che lo vede verde (compito della madre / treno).
- Voce nuova: il commento di testa di `tocco3d-219` cita lo smontaggio nel clic «0,7-2,9 s», che oggi sul banco PC non si vede più
  (compito 363-523 ms nel rosso). Va rimisurato prima di contarci come separatore.

## 6. Seconda corsa, numeri

- Verde: il JavaScript più alto misurato sul telefono è stato **381 ms**, all'ingresso #2 (soglia 600). Sul PC il massimo è stato **80 ms** (soglia 250). Il compito totale, invece, è arrivato a 405-680 ms sul telefono e a 520-621 ms sul PC.
- Rosso `__CPM_NO_G219`: JavaScript 285-456 ms sul telefono e 102-253 ms sul PC. Nella festa da PC G3 boccia anche lui (253 > 250), ma è al limite e non lo conto come separatore.
  Tutte e sei le scene sono bocciate da G6.
- Braccio g3: 802 ms (telefono) e 800 ms (PC) di JavaScript visti nel clic, bocciati da G3.

Ripetizione dichiarata: due corse intere, tutte e due verdi. Nessun rosso riprovato.

## 7. Ramo

Ho fatto il commit sul ramo `claude/project-thread-0rjrwi`, quello che questa sessione può spingere, al posto di `sviluppo/giro686-…`:
lo deve unire il treno da lì.
