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
Questionario delle 7: Antonio ha scelto «Seconda corsa sullo stesso commit» (scheda, 8/12 07:44 Roma). Implementata qui sotto.

## Cosa cambia (seconda parte del giro)
- `tools/giro-671.mjs`: fase `rimandati` del piano (`--fase rimandati --ondata N --sha S`): stessa scelta della prima corsa, meno i
  guardiani gia' giudicati sul commit (`giudicati731`: stati `giro/<g>` verde, rosso nuovo o rosso noto; i «NON GIUDICATO» si
  rigiocano), su `posti731` = min(14, 18 − occupate) macchine (14 = 18 − 4: un trenino di giro trova sempre posto). La seconda corsa ha
  il run-name «Trenino del giro: rimandati …» e le altre corse la contano 14 (`occupate671`). Commit superato (il ramo ha una punta
  nuova) o stati non leggibili → non gioca e non scrive niente.
- Stati: `giro/rimandati-al-treno-grande` diventa success quando un'ondata li chiude; il riassunto `trenino-giro` della seconda corsa
  conta TUTTI gli stati del commit (prima corsa + ondata): un rosso nuovo della prima corsa resta rosso.
- `prossima731`: la prima corsa con rimandati avvia l'ondata 1; un'ondata che ha giudicato qualcosa e ne lascia avvia la successiva;
  senza progresso o dopo 4 ondate si ferma e lo scrive nel riepilogo (rilancio a mano con «Run workflow», fase rimandati).
- `.github/workflows/trenino-giro-671.yml`: input fase/ondata/sha, gruppo di concorrenza per ramo E fase (la seconda corsa non annulla
  la prima), run-name, `actions: write` solo nel job d'esito, passo «Seconda corsa coi rimandati» = `gh api … dispatches` (un
  workflow_dispatch avviato col GITHUB_TOKEN fa partire la corsa: e' la stessa strada del deploy del rilascio).
- Guardiano `npm run giro-731` (statico, ~2 s), riga della MAPPA del 671. Simulazione su src/12 (mappa vera, durate di
  DURATE-GUARDIANI): 196 scelti → prima corsa 77 giocati, 119 rimandati → ondata 1 su 14 macchine 108, ondata 2 gli ultimi 11.
  Rosso `CPM_NO_G731=1` (= solo il 671): 18 controlli caduti.

## Controlli
| controllo | esito |
|---|---|
| giro-731 verde / rosso CPM_NO_G731=1 | ✅ 0 caduti / ❌ 18 caduti (atteso) |
| giro-671 verde / rosso CPM_NO_G671=1 | ✅ / ❌ 13 caduti (atteso) |
| deploy-326 | ✅ |
| secondo-push-730 | ✅ |
| mappa-unica | ✅ |
| piano fase rimandati senza rete | 0 posti, 0 guardiani, nessuno stato scritto (dichiarato) |
| GitHub, corsa del push 48005190835 (commit 6616530e) | ✅ 21 verdi su 4 macchine; passo «Seconda corsa» saltato (nessun rimandato) |
| GitHub, seconda corsa avviata a mano 48008934790 (run-name «Trenino del giro: rimandati (ondata 1) …») | ✅ 0 da giocare, nessuna parte; `giro/rimandati-al-treno-grande` success «tutti giudicati dalla seconda corsa (ondata 1)»; `trenino-giro` «21 verdi · 0 rossi nuovi · 0 non giudicati (prima corsa + ondata 1)». La coda «nessun posto libero» con zero da giocare era sbagliata: corretta dopo la prova. |
Non girati: nessun file di gioco toccato, la catena del gioco non serve. L'avvio DA SOLO della seconda corsa con rimandati veri (e le macchine prese) si vede al primo giro sul 3D dopo l'unione: non
posso confermarlo da qui.

## Cosa NON cambia
Nessun file di gioco, nessun GAME_VERSION, niente docs/governo. La prima corsa e' identica (scelta, 4 macchine, capacita' 60 min);
il treno (verifica-guardiani.yml) non cambia.

## Aperto
- Restringere la riga di src/12 (strada 5) resta un giro a parte.
- Il treno (verifica-guardiani) non conta le corse dei giri, come gia' prima col 671: se parte mentre gira una seconda corsa da 14, GitHub mette in coda i job oltre le 20 macchine (niente rossi, solo attesa; deploy compreso). Da valutare in un giro sul treno.
- 42 guardiani della riga di src/12 senza durata misurata in DURATE-GUARDIANI.json.
- Le corse del 7/12 hanno anche 1-5 «rossi nuovi» per giro sui giudicati: altra questione, non misurata qui.
