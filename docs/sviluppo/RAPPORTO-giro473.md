# Rapporto giro 473 — lo stacco prima del gesto sul banco lento (D2 del 452)

Base: `lavoro/205` (treno 221 rifatto, con 452 e 468). Ramo di consegna: `sviluppo/giro473-prestacco-d2`.
`GAME_VERSION` e `docs/governo` non sono stati toccati. Nessuna soglia abbassata, GLB acceso.

## 1. Il difetto (dai rapporti 452 §4 e 468)

Sul braccio LENTO di `prestacco-422` (CPU ×4 + zavorra 60 ms a fotogramma) cadevano 1-2 scene su 5: gi48 e gi53 PROVA con la testa a
15-49 u/s e il picco dello stacco a −0,22 s (il corpo si alza prima del gesto), e gi108 TARDI a volte «non giudicata» (testimone vuoto).
Il braccio dipendeva dal carico della macchina.

## 2. Misura (No Blind Fix)

Tempo di scena (`__CPM_DT60`, 1/60 a fotogramma), mai d'orologio. Sonda nuova `misura-473.mjs` (rigioca le scene col braccio lento e
salva i testimoni). Strumento nuovo nel gioco, solo collaudo: **`__CPM_Y473_REC`** (src/12, accanto alla creazione dell'eroe) ridefinisce
`hero.position.y` con un setter che annota valore e riga di chi scrive (anello di 400). Spento = nessuna proprietà ridefinita.

| Prova | Esito |
|---|---|
| braccio lento da solo (zavorra 60 ms, nessun altro passo in parallelo), gi48 + gi53 PROVA ×2 | 4/4 verdi: il difetto da solo non si vede |
| zavorra 90 ms, 3 pagine in parallelo (gi48, gi53 PROVA, gi108 TARDI) | gi48 cade (picco −0,22 s, testa 15,4 u/s); le altre verdi |
| zavorra 90 ms, gi48 PROVA ×3 in parallelo, col testimone Y473 | 2/3 col picco −0,22 s (scatto 35 u/s), 1/3 con scatto 16 u/s |

Nel dump di gi48 caduta: con `actType` nullo il corpo sale 0,02 → 0,14 → 0,26 u in tre fotogrammi (−0,248…−0,215 s dal contatto), poi il
gesto di testa si monta e il corpo torna a 0 in un fotogramma. Il testimone Y473 attribuisce **tutte** quelle scritture alla riga del
**salto dell'esultanza** (`hero.position.y=Math.sin(... celebT ...)*_jmp*(1-_cp3)`): 0,024 → 0,144 → 0,263 → 0,378 nelle due scene cadute.
Dopo il montaggio la trattenuta del giro 342 rimette `celebT` a 0 e il ramo 422 il corpo a terra: lo scatto.

**Causa.** Il piano d'esultanza (`celebPlan`) arriva in tempo REALE, il gesto vive in tempo di SCENA. La trattenuta del giro 342
(`_h342`) teneva ferma l'esultanza col colpo di testa vivo o col pre-stacco della costruzione in corso, ma non nella finestra fra l'inizio
dell'esito e il montaggio del gesto quando il pre-stacco non c'è (rimbalzo, sponda: proprio il caso del 422). Su una macchina lenta un
secondo d'orologio vale pochi fotogrammi di scena e il piano cade lì. Non è un difetto solo del banco: è lo stesso ordine che vede un
telefono lento nelle scene di testa senza costruzione aerea.

Ipotesi scartata misurando: la festa dei compagni (`goalBurstT`, salto di 0,38 u) non tocca l'eroe, che è una mesh fuori dall'elenco
`players`.

## 3. Correzione alla fonte (src/12, rosso `__CPM_NO_G473`)

Nella trattenuta dell'esultanza: in una scena di testa in `hl_result`, finché il gesto non è montato e il colpo non è partito
(`_w146k===sitKey && _l146`), l'esultanza aspetta (`celebT=0`), con un tetto di **3 s di scena** (un colpo di testa che non si monta mai
non toglie l'esultanza). Dopo il colpo vale la trattenuta del 342 com'era.

## 4. Guardiano `prestacco-422`

**Braccio nuovo ESULTANZA** (`CPM_ESULTA473=1`, scene: le 3 PROVA). La provocazione di collaudo `__CPM_PROVA473_ESULTA` (solo cpmtest/sit)
mette il piano d'esultanza prima del montaggio e lo tiene «appena nato» (cronometro a 0,12 s di scena) finché il gesto non si monta: così
il braccio non dipende dal carico. MISURATO: armata una sola volta al primo fotogramma d'esito il salto finiva 1,2 s prima del montaggio e
il rosso non cadeva (0/3, guardiano cieco) — corretta prima di adottarla.
- Verde: dentro le soglie e provocazione scattata (`__CPM_PV473 >= 1`, altrimenti non giudicato).
- Rosso `CPM_ROSSO=__CPM_NO_G473`: valido se almeno 2 su 3 cadono su misura.

| Braccio | Esito |
|---|---|
| ESULTANZA verde | **3/3**: scPicco 0,02 · scatto 9,2-9,6 u/s · dCont 0,04-0,08 |
| ESULTANZA rosso `__CPM_NO_G473` | **3/3 bocciate** su misura: scPicco −0,99 / −0,45 / −0,92 s · scatto 54,1-54,4 u/s |

Script npm `prestacco-422`: i cinque bracci di prima + i due ESULTANZA.

**Testimone vuoto di gi108 TARDI (strumento).** In `testa-342.mjs` `scena()` aspettava `hl_choose` per 40 s d'orologio fissi e poi
risolveva comunque: col fotogramma lungo l'apertura può durare di più, e la scena risolta fuori fase non scrive il testimone. Con la zavorra
si aspetta l'evento (tetto 180 s); senza zavorra resta com'era. Una scena col testimone vuoto annota fase e tempo di scena (`__CPM_SCENET`).
In `prestacco-422` la scena col testimone vuoto si **ripete fino a 2 volte, dichiarandolo** («ripeto giN aK (i/2): testimone vuoto · fase
· tempo di scena») e la riga dell'esito dice «ripetuta N»; se resta vuota è «non giudicata» = rosso.

## 5. Esito

(vedi §6, scritto a corsa finita)

## 6. Corse finali
