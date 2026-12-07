# Rapporto giro 731 (PO-875) — chi giudica i guardiani «rimandati al treno grande»

Ramo: `sviluppo/giro731-trenino-rimandati`. Giro di MISURA: nessun file di gioco, nessun workflow cambiato. Aggiungo solo la sonda
`tools/misura-731.mjs` (non guardiano, nessuno script npm la nomina: neutra per il trenino, regola del giro 328).

## Misura 1 — il piano del trenino, oggi (main aeb32bf, 7.999.267)
`node tools/misura-731.mjs`: stessa scelta del piano vero (`sceltaDaGit` del 317 + `guardianiGiro671`/`taglia671` del 671) su un
commit di prova che tocca un solo file di src/. Durate da `DURATE-GUARDIANI.json` (un guardiano senza durata conta 5 min).

| file toccato | scelti | banco | 4 macchine (tetto di oggi) | 8 | 12 | 18 |
|---|---|---|---|---|---|---|
| src/12 (3D) | 186 | 1.378 min | gioca 77 · **rimanda 109 (1.143 min)** | rimanda 61 | rimanda 28 | rimanda 8 (299 min) |
| src/15 (partita) | 152 | 1.158 min | gioca 80 · rimanda 72 (922 min) | 33 | 14 | 2 |
| src/18 (carriera) | 176 | 634 min | gioca 132 · rimanda 44 (398 min) | 5 | 0 | 0 |
| src/16 (cerimonie) | 121 | 578 min | gioca 86 · rimanda 35 (342 min) | 2 | 0 | 0 |
| src/14 (possesso) | 62 | 565 min | gioca 52 · rimanda 10 (327 min) | 2 | 0 | 0 |
| src/11 | 81 | 251 min | gioca 80 · rimanda 1 | 0 | 0 | 0 |

Su src/12, 42 dei 186 non hanno una durata misurata: il totale vero puo' essere diverso, non posso confermarlo.
Neanche 18 macchine bastano a src/12 in una corsa sola: 18 × 60 min di capacita' = 1.080 min contro 1.378.

## Misura 2 — le corse vere del 7/12 (stati dei commit, `gh api .../commits/<sha>/statuses`)
Undici trenini di giro: **tutti** hanno lo stato `giro/rimandati-al-treno-grande` rosso, da 41 a 179 rimandati
(702: 104 · 709: 79 · 710: 105 · 712: 89 · 713: 64 · 714: 179 · 716: 93 · 717: 41 · 718: 43 · 706: 41 · 721: 174).
Il 721 ha girato su **1 macchina** perche' le altre corse avevano preso i posti: il conto dipende anche dall'ora del push.
Tempo vero di una parte da «~60 min» di banco: 41-79 min di runner (fattore 0,7-1,3, non 1,7 come stimato nel giro 303).

## Chi puo' giudicare i rimandati — le strade
1. **Seconda corsa sullo stesso commit, solo i rimandati (consigliata).** Finita la prima corsa (o avviata dalla madre al
   rilascio con «Run workflow»), il trenino rilegge `rimandati` dalla scelta e li gioca sulle macchine libere (fino a 18 − occupate),
   scrivendo gli stati `giro/<guardiano>` sullo STESSO commit; `giro/rimandati-al-treno-grande` diventa verde quando sono tutti
   giudicati. src/12: ~1.140 min di banco ≈ 1.100-1.500 min di runner → ~1 h 30 con 14 macchine libere, 5-6 h con 4.
   Costo: macchine (repo pubblico: minuti gratis), latenza del rilascio di un giro sul 3D.
2. **Tetto per giro piu' alto in una corsa sola** (fino a 18 quando il treno grande dorme). src/12 resta con 8 rimandati, e un giro
   sul 3D prende tutto l'account per ~70-80 min: gli altri giri aspettano.
3. **Li giudica il treno grande della notte**: il giro sul 3D si rilascia solo dopo il treno grande sul lavoro che lo contiene.
   Zero macchine in piu', fino a 24 h di attesa; oggi il treno grande e' in BLOCCO (BLOCCO-RILASCI.json), quindi da riaprire prima.
4. **Banco della madre**: 1.143 min di banco sono ~19 ore di sessione cloud a gruppi sotto i 10 minuti (le corse in sottofondo
   muoiono dopo il turno, CLAUDE.md). Non praticabile: scartata.
5. **(a parte, si somma alla 1)** stringere la riga della MAPPA di src/12 (186 guardiani per qualunque riga del 3D) con la misura per
   funzione toccata (`tools/mappa-stretta-328.mjs`): meno scelti, meno rimandati. E' un giro a se'.

## Decisione
La scelta cambia il modo di rilasciare: NON la applico. Va ad Antonio come questionario a schede, dopo le 7 ora di Roma.

## Cosa NON cambia
Nessun file di gioco, nessun GAME_VERSION, niente docs/governo, nessun workflow. Controlli: nessuno da girare (solo una sonda nuova
in tools/, letta dal piano come neutra).

## Aperto
- La scelta fra le strade (questionario).
- 42 guardiani della riga di src/12 senza durata misurata in DURATE-GUARDIANI.json.
- Le corse del 7/12 hanno anche 1-5 «rossi nuovi» per giro sui giudicati: altra questione, non misurata qui.
