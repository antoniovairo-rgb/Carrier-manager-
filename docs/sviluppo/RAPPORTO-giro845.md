# Rapporto giro 845 — PO-846 «in gi136 l'allungo difensivo non arriva al pallone»

Ramo `sviluppo/giro845-lunge-contatto`, da main 7.999.278 + `sviluppo/giro842-corpo-al-contatto`. GAME_VERSION e docs/governo non toccati.

## Misura prima (difetto riprodotto)
Sonda del giro 650 (`misura-650.mjs`, `CPM_SCENE=136`, `CPM_DUMP`), corpi GLB accesi, teatro acceso, pagina nuova.
- gi136 riuscito: `actType` **cross**, nessuna clip d'intervento, piede-pallone minimo **1,55 u**.
- gi136 fallito: `actType` nullo, nessuna clip, piede-pallone **5,27 u**.

## Causa
gi136 è «🛑 Cross basso in area — intercetta!» (scena difensiva). La sua azione 0 «🛑 Blocca il cross con il corpo» (defGesto `lunge`)
passava da `deriveHL` (src/11), che controlla la parola «cross» nell'etichetta PRIMA del tipo di scena: la difesa diventava un
**cross dell'eroe**. Da lì niente gesto `tackle`, niente clip `allungo582`, e il pallone non incontrava mai il piede.
Censimento delle 30 scene difensive (90 azioni): era l'**unica** azione classificata fuori da `tackle`/`header`.

## Cosa cambia (src/11 `deriveHL`, rosso `window.__CPM_NO_G845`)
In una scena difensiva con un gesto d'intervento a terra (`defGesto` presente e diverso da `aerial`) la parola «cross» descrive il
pallone dell'avversario, non il gesto dell'eroe: la regola del cross non scatta e la cascata arriva a `tackle` (come «Devia in corner»
della stessa scena). Il gesto resta l'allungo del giro 582.

## Cosa NON cambia
Le altre 572 coppie scena×azione (stesso tipo, verificato dal censimento), esiti e premi, colpi di testa difensivi (`aerial`),
archi, carriera e salvataggi.

## Misura dopo — guardiano `npm run lunge-845` (riga MAPPA `src/1[17]-`, ~3 min)
Testimone `__CPM_TERGO650` (act, clip d'intervento, distanza piede-pallone).
- verde: riuscito `tackle` + `allungo582`, **contatto 0,16-0,18 u**; fallito `tackle` + `allungo582`, piede a 1,4-1,8 u (l'eroe
  si allunga e manca, che è l'esito fallito: gol subito).
- rosso (`__CPM_NO_G845`): entrambi `cross`, nessuna clip, piede minimo 1,55 / 2,05 u.
Soglie: verde = clip d'intervento in entrambi gli esiti e riuscito ≤ 0,6 u; rosso = il difetto torna; meno di 2 giri = non giudicato = rosso.

## Altri controlli
- `node tools/check-src.mjs`: ✅ identico.
- `npm run mappa-unica`: ✅.
- `npm run gesture-window`: ✅.
- `npm run difesa-343`: ✅ verde + rosso.
- `node tests/situations-3d-validation.js`: FAIL 0, guards ALL OK (i report rigenerati in docs/ non sono committati: erano fermi alla 7.593 e il diff era tutto deriva vecchia).
- Gate `validate-situations` (891 s): 13/14 verdi; **timeline rosso con un solo motivo**, quello voluto: `DECISION REGRESSION gi=136:
  "intercept|cross|aerial" → "intercept|tackle|aerial"`. Aggiornata a mano solo quella riga di `tests/visual/decision-baseline.json`.
  Golden, determinism, data-coherence verdi. Il gate NON è stato rigirato dopo l'aggiornamento della riga: lo rigira il treno.
- Resto della catena completa (motore): al treno.

## Resta aperto
- Sul fallito l'allungo non tocca il pallone (1,4-1,8 u): è voluto (esito gol subito, come il giro 629), non posso confermare se a occhio
  sembra un intervento mancato credibile senza il tuo collaudo sul telefono.
