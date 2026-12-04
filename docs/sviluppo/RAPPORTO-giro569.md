# Rapporto giro 569 — il pallone non resta fermo sulla testa

Ramo `sviluppo/giro569-testa-pallone-fermo`, da `main` (e0060d9, 7.999.245) con dentro il ramo del giro 566
(`sviluppo/giro566-testa-tempismo-rosso`, unito senza conflitti: porta la versione di `testa-tempismo` con il controllo
dello stacco anticipato). Toccati `src/12-three-match-view.jsx` (due punti, sotto) e il ricomposto
`CARRIER-MANAGER-AV.html`; nuovi `tests/visual/testa-569.mjs` (guardiano) e `tests/visual/misura-569-vere.mjs` (sonda
sulle partite vere); una riga in `package.json` e il guardiano nella riga di src/12 della MAPPA di `ci-runner.mjs`.
Niente `GAME_VERSION`, niente `docs/governo`.

## 1. Il difetto, misurato

Testimone `__CPM_TESTA33` (testa vera dell'eroe e pallone, fotogramma per fotogramma, tempo di scena) e `__CPM_BU43`
(tratti della costruzione), scena forzata, corpi accesi, costruzione e teatro accesi, pagina nuova per scena.
Misure del guardiano: **sosta** = tempo col pallone entro 0,6 u dalla testa prima che parta l'arco del colpo;
**v** = velocità con cui il pallone si avvicina alla testa nell'ultimo 0,1 s prima dell'arco.

Su main, gi171 azione 1 (la scena del 566) e gi55:

| | fine del cross | tratto «control» | arco del colpo |
|---|---|---|---|
| gi171 az.1 | 1,60 s, pallone a 0,65 u dalla testa, quota 2,50 | 1,60-1,77 s: x del pallone **uguale a quella dell'eroe** (91,7→92,5 con l'eroe 92,0→92,7), quota 2,42→2,10 | 1,77 s |
| gi55 | 1,56 s, quota 2,09 | 1,56-1,71 s: pallone **incollato all'eroe** (93,7→94,2 con l'eroe 93,9→94,4), quota 2,04→1,94 | 1,71 s |

Sul banco, le 6 scene di colpo di testa da in piedi dopo un cross (gi7, gi55, gi86, gi90, gi76 az.2, gi171 az.1):
**sosta 0,13-0,18 s, v 0,9-6,9 u/s** contro i ~25 u/s del cross. Il pallone arriva in volo, poi viaggia con la testa
per più di un decimo di secondo e solo dopo parte il colpo. Il 566 lo vedeva come «resta sulla testa 0,16 s».

## 2. La causa

L'ultimo tratto della costruzione prima di un colpo di testa è il beat `control` (carry, 0,15-0,18 s, src/11
`buildHLTimeline`: `B('control',…,{from:{pt:tgt},to:'HERO'|fin,kind:'carry'})`). In src/12 un tratto di conduzione
ha il pallone **al corpo del portatore** (colla 7.613: `_bxg/_byg` = posizione dell'eroe), e la quota scende in linea
retta verso quella del colpo (`_ult342`). Lo scrittore è il volo di costruzione (`_ws524=13`, `buildup-volo`).
L'arco del colpo parte solo alla fine del tratto (`fireConclusion`). Il giro 426 aveva tolto questo tempo solo al
colpo di testa in tuffo; sui colpi da in piedi aveva lasciato il «control» com'era, perché togliere 0,15 s alla
costruzione anticipava lo stacco (scarto −0,36/−0,38 s, misurato allora).

Il `_ws524` letto da `__CPM_BU43` vale sempre 0 perché il testimone si scrive prima degli scrittori del fotogramma (lo
scalare si azzera a inizio fotogramma): lo scrittore l'ho ricavato dal codice e dal fatto che il pallone segue l'eroe
coordinata per coordinata, non da quella colonna.

## 3. Cosa cambia (src/12, rosso `__CPM_NO_G569`)

1. **Il volo del cross si prende il tempo del controllo.** Sul primo fotogramma del tratto `cross` (p ≈ 0, nessun
   salto), se il tratto dopo è il `control`/`carry` prima di un colpo di testa da in piedi, la durata del controllo
   passa al cross e il controllo resta un fotogramma (0,02 s, come nel tuffo del 426). La **durata totale della
   costruzione non cambia**: l'apice dello stacco (`_end342`), la clip e il momento del colpo restano dove erano. Il
   pallone arriva alla testa in volo nel momento del colpo invece di arrivarci 0,15 s prima e aspettare.
   Una volta per copione (segno `_s569` sul tratto). Testimone `__CPM_G569` (solo con `__CPM_TESTA33_REC`).
2. **Il cross va alla testa, non al piede.** Il rendez-vous del 7.395 mette il bersaglio del volo 0,95 u davanti al
   portatore nella direzione della conduzione (giusto per un passaggio a terra). Senza il controllo che recuperava
   la distanza, l'arco partiva a 0,65-1,04 u dalla testa (misurato: gi171 0,65, gi55 1,04). Su quel tratto (segno
   `_s569`) lo scostamento è zero: il pallone va sopra il corpo, alla quota del colpo.

Regola del giro 274 («il pallone lontano vola, non scivola»): rispettata, il pallone non scivola più accanto alla
testa, vola fino al contatto. CONT121 (contatto = arco da ≤0 a >0): invariato, l'arco parte nello stesso modo; cambia
solo dove si trova il pallone in quel fotogramma (0,16-0,51 u dalla testa invece che fermo lì da 0,15 s).

## 4. Guardiano `npm run testa-569` (verde + rosso)

Banco, 6 scene (gi7, gi55, gi86, gi90, gi76 az.2, gi171 az.1), corpi accesi, ~3,5 min per braccio.
Giudizio: ogni scena deve avere l'arco (altrimenti non giudicata = rosso), **v ≥ 10 u/s** e pallone entro 0,6 u
all'arco. La sosta si stampa ma non si giudica: dipende dal passo dei fotogrammi (due bracci girati in parallelo,
verde 0,05-0,09 s e rosso 0,08-0,15 s si sovrapponevano); la velocità è misurata su 0,1 s di tempo di scena e separa.

| braccio | esito | v (u/s) | sosta (s) |
|---|---|---|---|
| verde (`npm run testa-569`) | **PASS** 6/6 | 15 · 18,3 · 18,1 · 18,5 · 15,7 · 18,1 | 0,07 · 0,04 · 0,05 · 0,03 · 0,07 · 0,03 |
| rosso `__CPM_NO_G569` | **il rosso vede il difetto** 6/6 | 1,1 · 2,2 · 2,3 · 1,9 · 1,4 · 2,7 | 0,17 · 0,15 · 0,14 · 0,18 · 0,14 · 0,13 |
| prima prova in parallelo, verde | 6/6 sopra 10 u/s | 14,9-18,7 | 0,05-0,09 |
| prima prova in parallelo, rosso | 6/6 sotto 10 u/s | 0,9-6,9 | 0,08-0,15 |

Riga nella MAPPA (src/12-13), `npm run mappa-unica` verde.

## 5. Partite vere (`misura-569-vere.mjs`, non guardiano)

Salvataggi veri s1/s5/s12 × semi, corpi accesi, costruzione e teatro accesi, velocità 2; a ogni scelta con un colpo di
testa la sonda lo sceglie.

| braccio | partite | colpi di testa | costruzione | v (u/s) | sosta (s) |
|---|---|---|---|---|---|
| verde | 2 (s1, s5 seme 1) | 2 | solo il cross d'origine (`orig26`) | 20,3 · 20,3 | 0,05 · 0,05 |
| rosso `__CPM_NO_G569` | le stesse 2 | 2 | solo il cross d'origine | 20,3 · 20,4 | 0,05 · 0,05 |
| verde | 6 (s1/s5/s12 × semi 2,3) | 1 (angolo) | solo il cross d'origine | 33 | 0 |

**Nelle partite vere il difetto non si è riprodotto**, in nessuno dei due bracci: i tre colpi di testa trovati in 10
partite nascevano tutti da un'origine dichiarata dal motore (cross di un compagno, angolo), che il 7.999.26 gioca come
un volo unico senza il tratto `control`. Il fermo vive sulla costruzione completa (`buildHLTimeline`), che si usa
quando la scena non ha un'origine dichiarata: sul banco sempre, in partita non so dire quanto spesso. Non posso
confermare che il PO l'abbia mai visto in partita; la correzione vale comunque per quel percorso.

## 6. Controlli

| controllo | esito |
|---|---|
| `testa-tempismo` (versione del 566) | **PASS** 7/7: anticipo dello stacco 0,12-0,30 s, scarto −0,02…+0,04 s, pallone 0,10-0,30 u (gi171 az.1: 0,265 u, scarto −0,01) |
| `salti-274` | **PASS** verde (2 scene di testa giudicate, 0 salti, 31,9 u/s max) + **ROSSO come atteso** |
| `difesa-343` | **verde** e il rosso vede il difetto |
| `testa-342` | verde 11/11 · rosso 11 bocciate |
| `testa-419` | verde e il rosso si vede |
| `prestacco-422` | **verde** in tutti e quattro i bracci verdi (7/7, lento 5/5, esultanza 3/3) e i quattro rossi vedono il difetto (girato da solo: in parallelo con testa-419 era scaduto il tempo dopo tre bracci, tutti come attesi) |
| `validate-situations` | **PASS 14/14**, impronta **00001505**, 0 failure (golden invariato) |
| `test:vision` · `test:logic` · `typing-shortcuts` · `save-compat` (15/0) · `replay` · `career-critical` | verdi |
| `partita-vera` | verde, 12 bande tenute, 2/2 partite finite |
| `design-system` | verde |
| `mappa-unica` | verde |

Non girati: `testa-380` (compagno che incorna: non tocca il percorso dell'eroe, ma è nella stessa riga) e il resto
della riga src/12 della MAPPA (lo farà il trenino).

## 7. Cosa NON cambia

Il tuffo (`header_diving`, regola del 426). Le scene con origine dichiarata (`orig26`). La durata totale della
costruzione e quindi stacco, clip e momento del colpo. Il percorso del rendez-vous per tutti gli altri passaggi.
Le soglie di `testa-tempismo` e degli altri guardiani.

## 8. Cosa resta aperto

- La correzione vale solo quando il colpo di testa è dell'eroe (`hlType` header). Il cross dell'eroe a un compagno che
  incorna (`concl(fin,'header')`) ha lo stesso tratto `control` e non l'ho toccato né misurato.
- Quanto spesso una partita vera usa la costruzione completa su un colpo di testa: in 10 partite mai.
