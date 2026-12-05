# Giro 638 — PO-808: nella seconda scivolata il difensore non torna più indietro di scatto

Ramo `sviluppo/giro638-seconda-scivolata`, creato da main (fb0cbbd, 7.999.257). GAME_VERSION e docs/governo non toccati.

## Misura prima (main)
`misura-626.mjs` (sequenza 18,47,111,158,47,47,47, esito fallito, corpi accesi) + analisi della radice fotogramma per fotogramma:
su gi47#4 (seconda scivolata, `mx-soccer-tackle`, src passfail) la radice passa da z −5,37 a −2,29 in un campione (+3,08 u),
poi resta ferma in z mentre x scende di ~0,24 u a campione. Riprodotto.

## Causa misurata
Sonda temporanea con un setter sulla posizione di ogni corpo (registra chi scrive, riga del sorgente precompilato): le scritture
grandi sul corpo in passfail durante `hl_result` vengono dal blocco della ripartenza «dai e vai» dell'intercettore
(src/12, 7.999.92, `sr.current._ruba92`). Quel blocco fissa la base al primo fotogramma dell'esito «intercepted» e, passati 0,3 s,
riscrive il corpo IN ASSOLUTO su `base − go`. Intanto la seconda scivolata (passfail, blocco del giro 598) sposta lo stesso corpo
verso il pallone: alla prima scrittura il corpo torna sulla base vecchia. È un conflitto fra due guide sullo stesso corpo.
- Braccio rosso (`__CPM_NO_G638`, comportamento di main): salto della scrittura fino a **4,19 · 4,64 u**, radice in passfail fino a **3,44 u**
  in un campione. Coerente coi 3,4-3,7 u del rapporto 626 (gi47 e gi18).

## Cosa cambia (src/12, solo il blocco `_ruba92`)
- Finché la seconda scivolata è viva su quel corpo (`opp_tackle` con `oppMesh` = intercettore) la ripartenza non scrive: una guida sola.
  Il tempo di controllo (0,3 s) continua a scorrere.
- La base segue il corpo: se un'altra guida lo ha spostato (più di 0,01 u dal punto scritto), la base si rimette sul punto in cui è.
  Il corpo riparte sempre da dove si trova; il passo resta 5 u/s fino a 12 u, direzione e presa del pallone invariate.
- Rosso `__CPM_NO_G638`. Testimone solo-sonde `__CPM_R638` (salto della scrittura in un fotogramma).
- `misura-598.mjs`: inizializza e restituisce `__CPM_R638` (nessun altro cambiamento).

## Cosa NON cambia
Scelta del difensore, seconda scivolata (giro 598/607/626), deviazione del pallone dopo l'intercetto, esiti, ripartenze del giro 92 sulle
combinazioni riuscite, archi. Senza esito «intercepted» il blocco non gira: nessun effetto.

## Misure dopo
| braccio | scritture della ripartenza | salto massimo della scrittura | radice in passfail, max fra campioni |
|---|---|---|---|
| verde (2 corse) | 73 · (catena) | 0,25 u (= passo normale 5 u/s · dt) | 0,76 u |
| rosso `__CPM_NO_G638` (2 corse) | 136 · — | 4,19 · 4,64 u | 3,44 u |

Prima stesura scartata e dichiarata: la ripartenza ripartiva da zero dopo la scivolata, e nelle scene restavano solo 8 scritture su 9
scene (guardiano «non giudicato»); poi la base seguiva il corpo solo dopo 0,3 s e al primo passo il salto tornava a 2,43 u. Corretto entrambi.

## Scivolata senza intercetto
Il blocco `_ruba92` gira solo con esito «intercepted». Nelle scene della sequenza senza intercetto non ho misurato salti di radice oltre 0,8 u
(braccio verde, 126 coppie giudicate). Dopo il giro 640 (niente seconda scivolata dopo l'intercetto) questo conflitto sparisce nei casi
che lui copre; la correzione resta valida per qualsiasi altra guida che sposti l'intercettore. Le due modifiche toccano blocchi diversi.

## Guardiano
`npm run scatto-638` (nuovo), riga nella MAPPA esistente di src/12 (`mappa-unica` verde). Sequenza 18,47,111,158,47,47,47,18,47 fallita:
- **verde**: almeno 10 scritture, salto massimo ≤ 0,5 u; radice in passfail almeno 15 coppie (< 400 ms), massimo ≤ 2,0 u;
- **rosso** (`__CPM_NO_G638`): almeno 10 scritture, salto massimo ≥ 1,0 u. Sotto il minimo: non giudicato = rosso.

## Controlli girati
Catena `node ci-runner.mjs giro scatto-638 validate-situations piede-598 difesa-582` sul codice finale: **21/21 verdi**, nessuna ripetizione:
scatto-638 (278 s) · validate-situations **14/14, impronta 00001505** (870 s) · piede-598 (609 s, tocca `misura-598.mjs`) · difesa-582 (399 s) ·
le 17 sentinelle (mappa-unica, test:logic, save-compat, replay, migrazione-194, design-system, tema-unico, griglia-mobile, render-3d-023,
tunnel-285, home-298, web-237, career-critical, battito-264, partita-vera, gk-dive-sync, schermate-97). `check-src` verde.
Una prima catena sulla stesura scartata si è fermata al primo passo (scatto-638 verde «non giudicato», 8 scritture) ed è stata interrotta.
`docs/governo/STABILITA.json` scritto dal runner e lasciato fuori dal commit. Non girati: catena `notte`, mappa intera (le fa il treno).

## Resta aperto
- La deviazione casuale del pallone dopo l'intercetto e la seconda scivolata che lo insegue: PO-807, giro 640.
