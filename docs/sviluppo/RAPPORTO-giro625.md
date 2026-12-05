# Giro 625 (PO-800) — i 9 guardiani che guardavano partite di prova che non ci sono piu'

Base: main 7.999.254 (1a1f47a). Elenco dal rapporto del giro 612 (ramo `sviluppo/giro612-rossi-treno`, commit 02b3b0e): assist-574,
pagella-425, rassegna-202, rassegna-224, schede-246, ripartenza-207, tempo-138, allargati-423, portiere-525. Metodo del giro 603
(barriera-vera-439): un vivaio di nomi/semi giocato in ordine finche' il campione basta, nessuna soglia cambiata, nessun file di gioco
toccato. Banco cloud, Chromium `/opt/pw-browsers/chromium`.

## Esito in breve

| Guardiano | Prima (main 254) | Correzione | Verde | Rosso |
|---|---|---|---|---|
| rassegna-202 | 7304 → 1-1, scenario cambiato | avversario fissato «FC Moselfurt» (era «FC Rheinbogen») | 11/11 | NO_G202 bocciato 2/2 · NO_G472+NO_G527 1,32 > 1,3 |
| rassegna-224 | idem | stesso modulo `scenario-472.mjs` | 12/12 | NO_G224 bocciato |
| assist-574 | k22, k3: 0 assist fluidi → non giudicato | vivaio (k104, k107 prima) | 3 partite, 3 assist fluidi, 3/3 coerenti | 2/2 partite divergono (registrato < pagella) |
| pagella-425 | 2 goleade su 6 (L7 non giudicato) | vivaio di semi solo verdi dopo i 6 | 12 partite, 5 goleade, 0 violazioni | 2/2 violano L1/L2 |
| schede-246 | rosso: 1 minuto a scheda aperta, «difetto non si vede» | vivaio per il rosso (p2 prima) | p0: 0 minuti, scheda arrivata | p2: 4 minuti a scheda aperta |
| ripartenza-207 | rosso18: ripartenza non consumata | vivaio per il rosso18 (fino a 12 nomi) | 1 ripartenza al centro | rosso 0 ripartenze · rosso18 visto al 2° nome |
| tempo-138 | rosso 154/154, «difetto non si vede» | vivaio: rosso fino al primo nome che lo mostra, verde sulla stessa partita | ⚠️ **ROSSO VERO**, vedi sotto | visto al 2° nome (residuo 28) |
| allargati-423 | parte B 14,8 → 17,1 (soglia 20) | **nessuna**: decisione del PO | — | — |
| portiere-525 | 2-0 parate giudicate | vivaio a gruppi di 3 semi, rosso prima sui semi con parate | 0 difetti su 4 parate (6 partite) | tuffo prima del tiro in 2 su 3 parate (3 partite) |

## Per guardiano

### rassegna-202 e rassegna-224 (scenario fisso del giro 472)
Lo scenario resta quello scritto (3-1, «Sostituito al 92'», «Fuochi d'artificio»); cambia solo l'avversario che lo produce oggi.
Sonda nuova `cerca-scenario-625.mjs`: 12 semi del pilota (7300-7311) con «FC Rheinbogen» → nessun 3-1 (sette 1-1, il seme incide
poco); 4 nomi d'avversario inventati col seme 7304 → «FC Moselfurt» 3-1 «Sostituito al 92'» «Fuochi». Riprodotto in entrambi i
guardiani (tre corse, stesso scenario). `fissaAvversario472(page, avv)` ha un secondo argomento solo per la sonda.

### assist-574
Censimento k101-k110: assist fluidi dell'eroe solo in k104 (61') e k107 (7', 33'); k106 «misura non valida» (registro del motore
assente). Vivaio `[104, 107, 22, 3, 101…122]`, verde fermo a 2 partite valide con almeno un assist fluido, rosso fermo alla prima
partita che diverge. `K=…` = semi fissi senza fermarsi (come prima).

### pagella-425
I sei semi del censimento danno 2 goleade (k14 4-1, k16 5-1). Dopo di loro il vivaio gioca altri semi solo verdi finche' le goleade
sono 3 (ordine 4, 7, 8, poi 1-30): k4 5-0, k7 3-0, k8 4-0. Ogni partita in piu' e' giudicata su L1-L6 come le altre. `VIVAIO=0` lo spegne.

### schede-246
Rosso p0 e p1: scheda del salto nata al 70', scelta automatica al 71', mai a schermo → 1 minuto, dentro la tolleranza. Rosso p2:
scheda «espulsione_noi» aperta 8'-11' col blocco tolto → 4 minuti, il difetto si vede. Il rosso gioca p2 per prima, poi gli altri
(fino a `CPM_TENT625`, 8).

### ripartenza-207
Verde e rosso come prima (nome A). Il rosso18 ora continua sui nomi finche' la ripartenza consumata dal recupero si vede: nome A
nessuna, nome B «volo@29,43» invece del calcio d'inizio. `CPM_TENT18` (12).

### tempo-138 — ⚠️ il guardiano ora e' rosso per un DIFETTO VERO
Il rosso (seme acceso, scene del catalogo, interazioni a orologio) col nome fisso paga tutto (154/154). Il vivaio lo gioca fino al
primo nome che mostra il difetto: «T625-1», residuo 28 (pagati 170 su 198). Ma sulla STESSA partita anche il **verde** lascia debito
al fischio: **pagati 206 su 220, residuo 14**, uguale in due corse. Verde su altri nomi (solo misura, `CPM_SOLO_VERDE625=1`):
fisso 176/176, T625-2 198/198, T625-3 220/220, T625-4 176/176, T625-5 286/286, T625-6 264/264, T625-7 154/154, T625-8 264/264 → 1 su
9 partite non salda il debito. Non ho cercato la causa (fuori dal mandato): non posso dire se e' una scena troppo vicina al fischio
o altro. Non ho scelto un nome che passa: sarebbe nascondere il difetto.

### allargati-423 — parte B, decisione del PO
La parte B giudica UNA partita (nome i=3) con «eroe dal centro >= 20 nei 10' dopo la scelta». Sonda `misura-625-allargati.mjs`,
stessa partita su sei nomi (corpi accesi, scheda forzata al 25', «Seguo»): prima → dopo 14,9 → 17,2 · 2,2 → 17,6 · 13,0 → 24,6 ·
9,1 → 27,8 · 4,7 → 24,7; un nome senza scheda. Sopra 20 in 3 su 5, media dopo 22,4, media prima 8,8; la richiesta dopo e' «fascia»
in 5 su 5. L'eroe si allarga sempre, ma la soglia sulla singola partita e' una moneta (la parte A, 400 partite, sta a 20,8).
Non toccata: scegliere un nome che passa sarebbe barare, cambiare aggregazione e' una decisione del PO.

### portiere-525
Vivaio di 16 semi a gruppi di `CPM_PAR` (3 sul banco, 4 di default). Verde: semi 13, 2021, 101, 404, 7, 31 → 4 parate (13, 101, 7×2),
0 difetti, 25 parate del brain trattenute. Rosso (`__CPM_NO_G525`), giocato prima sui semi che nel verde hanno dato parate (13, 101,
7): 3 parate, tuffo prima del tiro su 13 (12 fotogrammi) e 101 (6 fotogrammi). Circa 27 minuti in tutto sul banco: sul treno, piu'
lento, il verde puo' servire un terzo gruppo. `CPM_SEMI=…` = semi fissi senza fermarsi (come prima).

## Cosa cambia (solo strumenti di prova)
`assist-574.mjs` · `pagella-425.mjs` · `schede-246.mjs` · `ripartenza-207.mjs` · `tempo-138.mjs` · `portiere-525.mjs` ·
`scenario-472.mjs` (avversario fissato) · nuove sonde `cerca-scenario-625.mjs`, `misura-625-allargati.mjs` (nessuno script npm le
nomina: neutre per il trenino, regola del giro 328). `npm run mappa-unica` verde.

## Cosa NON cambia
Nessun file `src/`, nessun HTML ricomposto, nessuna soglia, nessun interruttore del gioco, GAME_VERSION, docs/governo, ROSSI-DICHIARATI.

## Voci nuove
- Voce nuova: tempo-138, partita del nome «T625-1» (salvataggio S12, seme 2021): il debito delle scene non e' saldato al fischio
  (pagati 206 su 220, residuo 14, due corse su due); 8 altre partite saldano tutto.
- Voce nuova: allargati-423 parte B giudica una partita sola contro la soglia 20 (3 su 5 sopra): decidere se B si giudica sulla media
  di piu' partite (consigliato, soglia invariata), sullo scarto prima/dopo, o resta com'e'.
