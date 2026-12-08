# Giro 735 (PO-980) — sul tiro murato del compagno il portiere non finisce più un tuffo partito prima

Ramo `sviluppo/giro735-tuffo-vecchio`, base `sviluppo/giro726-tiri-compagni` (4776476, non ancora su main).
GAME_VERSION non toccata, docs/governo non toccati.

## 1. Causa misurata

Sonda nuova `misura-735.mjs` (copia di `misura-726` con un testimone in più, `__CPM_W735`): partite vere dal salvataggio S12,
pilota automatico «assist», tiri del compagno **murati provocati** (si riscrive solo l'esito che `giocaScena` restituisce), corpi
accesi (GLB), pagina nuova per partita. Per ogni tiro murato registra, nel primo fotogramma del volo, chi ha il canale del portiere
e con quale armamento (testimone `__CPM_GK799`), la clip GLB del portiere e, per tutto il volo, il peso massimo della clip di tuffo.

Versione di partenza (base 726), 4 partite (semi 1234, 99, 2021, 7): **14 tiri murati, in 10 il portiere ha un tuffo armato nel primo
fotogramma** (`oppActT` 0,05, clip `gk-dive`/`mx-goalkeeper-diving-save-2` già montata a peso 0,5). Sui semi 7 e 2021 (seconda prova)
l'armamento è sempre lo stesso: **T3**, il tuffo «al secondo tocco» del cross (src/12, ramo dell'incornata del compagno). Si arma
all'incornata, un fotogramma prima che il ramo del giro 726 dia il canale al difensore; la clip resta montata e si spegne piano: al
rimbalzo sul difensore pesa ancora **0,18**. Il giro 719 (rimontaggio della clip quando partono due tuffi) qui non c'entra: il secondo
gesto non è un tuffo ma la scivolata del difensore, e la clip del portiere decade da sola.

Seconda cosa trovata nella stessa misura (corpi accesi): **6 murati su 14 letti «altro»**. Causa: il rimbalzo «vecchio» a u 0,45 del
ramo murato scattava anche col difensore del giro 726 in arrivo (quello aspetta il difensore entro 1,6 u o u 0,8), quindi il pallone
tornava indietro a 3-7 u dal difensore. Tolto quel rimbalzo, in 5 murati su 14 il difensore era ancora a 2-4 u a fine volo.

## 2. Cosa cambia (solo src/12, scena 3D)

- **T3** non arma il tuffo quando l'esito è «occasione» e il motore ha deciso che il colpo del compagno è **murato**
  (`P.hlMate298==="blocked"`). Rosso `__CPM_NO_G735`. Il tuffo resta per la parata, il gol, il palo e il fuori.
- **Muro** (rosso `__CPM_NO_G735B`): il rimbalzo a u 0,45 vale solo senza difensore in arrivo; da u 0,3 il punto del muro va incontro
  al difensore che scivola (inseguimento della sua posizione, passo `aDt*5`), così pallone e difensore si incontrano.
- Testimoni solo-sonde (`?cpmtest=1`): `__CPM_W735`, campi `p735`/`r735` dentro `__CPM_W726`, e l'errore del blocco del muro.

## 3. Cosa NON cambia

Esito, chiave, riquadro, cronaca, voto, tabellino: decide il motore. Parata del compagno (giro 710), gol del compagno, palo e fuori
(giro 726) non sono toccati. Nessun salvataggio nuovo.

## 4. Misura dopo

| prova (corpi accesi, murati provocati) | murati | col portiere in tuffo | visti come murati | distanza pallone-difensore al rimbalzo |
|---|---|---|---|---|
| base 726, semi 1234/99/2021/7 | 14 | 10 (tutti a peso 0,5) | 8 | 0,25-1,1 sugli 8 |
| giro 735, semi 7/2021 + 1234/99 | 15 | **0** (peso massimo 0) | **15** | 0,28-2,06 (14 su 15 entro 1,6) |
| guardiano verde (semi 7, 2021) | 6 | 0 | 6 su 6 | |
| guardiano rosso `__CPM_NO_G735`+`B` | 7 | 5 (peso 0,5, armamento T3) | 5 su 7 | |

Foto (corpi accesi, seme 7, stessa scena, sopra prima e sotto dopo):
`docs/sviluppo/giro735/735-murato-prima-dopo.jpg` (a 0,3 del volo: prima il portiere è a gambe incrociate e braccia aperte, a metà del
tuffo sfumato, e il difensore è già a terra lontano dal pallone; dopo il portiere è in posizione e il difensore è sul pallone) ·
`735-murato-inizio-volo-prima-dopo.jpg` (a 0,1 del volo: la differenza sul portiere non si vede ancora, la clip è appena partita).

## 5. Guardiano

`npm run muro-735` (gira `misura-735`, semi 7 + 2021, corpi accesi, verde e rosso in parallelo, ~9 min):
verde = almeno 4 murati, **nessuno col portiere in tuffo** (gesto armato nel volo o clip a peso >= 0,05), visti come murati >= 85%;
rosso (`__CPM_NO_G735,__CPM_NO_G735B`) = almeno 2 murati col portiere in tuffo. Prima corsa: **verde 0/6 e 6/6 · rosso 5/7 → ✅**.
Riga nella MAPPA (`src/12|src/13`, accanto a `tiri-726`), fra i LENTI.

## 6. Controlli

Catena del giro `node ci-runner.mjs giro muro-735` sul build finale (base 7.999.265 del ramo 726): **18/18 verdi** — mappa-unica,
test:logic, save-compat, replay, migrazione-194, design-system, tema-unico, griglia-mobile, render-3d-023, tunnel-285, home-298,
web-237, **muro-735** (381 s, verde + rosso), career-critical, battito-264, partita-vera, gk-dive-sync, schermate-97.
`check-src` coerente col ricomposto; `mappa-unica` verde con la riga nuova. Non girati da me (li gira il treno): tiri-726, parata-710,
highlight-95, portiere-295.

## Resta aperto

- Il palo e il fuori del compagno hanno lo stesso tuffo T3 armato all'incornata (non l'ho tolto: sul fuori un tuffo è plausibile, sul
  palo il ramo 726 arma il suo tuffo solo se il canale è libero). Non l'ho misurato a parte: non posso dire cosa si vede.
- Un murato su 15 ha chiuso a 2,06 u dal difensore (fine del volo prima dell'arrivo): sul telefono va guardato.
- Le foto sono del banco (pochi fotogrammi al secondo): la resa sul telefono non posso confermarla.
