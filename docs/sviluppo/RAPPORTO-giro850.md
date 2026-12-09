# Rapporto giro 850 — PO-954 «Il figlio d'arte», pezzo 1 di 3-4

Ramo `sviluppo/giro850-figlio-arte-1`, base main 0b8071b (7.999.278). Toccato solo `src/17-menu-creazione-pannelli.jsx`
(+ HTML ricomposto), guardiano nuovo, riga di MAPPA e script npm. GAME_VERSION e docs/governo non toccati.

## Cosa c'era prima (misurato sul gioco, braccio rosso del guardiano)
Nella pagina dell'addio esisteva già un tasto «👨‍👦 Gioca come figlio/a di …», ma: compariva solo con almeno 100 punti di
eredità; portava alla creazione normale (nome libero, nazionalità Italia, tutte e dieci le carnagioni); del padre non restava
nulla nel salvataggio (`famiglia` assente); le offerte erano quelle di sempre (nella prova: Altoadige e Lariano Primavera).

## Cosa cambia
- **Pagina dell'addio:** tasto grande «👨‍👦 Inizia la carriera di tuo figlio», sempre (nessuna soglia). Il vecchio tasto
  verde resta solo nel rosso. Il +1 agli attributi del vecchio tasto resta con la stessa regola (100 punti di eredità).
- **Creazione:** riquadro «Figlio di <padre>: gol, presenze, stagioni»; si scrive solo il nome di battesimo, il cognome
  del padre è fisso («Cognome: Ferrante · come tuo padre»); nazionalità del padre, bloccata; nella griglia solo gli aspetti
  con la carnagione del padre, preselezionato il suo; il volto proposto è quello accanto al volto del padre nella stessa
  famiglia di volti (somiglia, non è lui; «Altra variante» resta libera).
- **Offerte:** la prima è la Primavera del vecchio club del padre, segnata «🏠 Il club di tuo padre», e la riga del perché
  aggiunge «Prima di tutti ti cerca il club di tuo padre.» Le altre restano quelle decise dai provini (regola del giro 201).
- **Salvataggio:** `player.famiglia = {generazione, padre:{nome, cognome, nation, avatarId, voltoEroe, piede, gol, assist,
  presenze, stagioni, trofei, ultimoClub, vivaioId, legacyScore, eta}, avi:[…]}`. Campo facoltativo: i salvataggi di prima
  non lo hanno e nessun codice lo pretende, quindi niente SAVE_VERSION. Se anche il padre era figlio d'arte, il nonno passa
  in `avi` (al massimo 3).

## Scelte notturne (la più sobria, da confermare quando vuoi)
1. **«Il vecchio club»** = il club più recente della carriera del padre che ha una Primavera nel gioco (solo i club di
   Lega A e Lega B ce l'hanno). Nella prova il padre chiudeva all'FC Merseyside (Premier Division), senza Primavera: il
   figlio lo cerca il Partenope, ultimo club italiano del padre. Se nessun club del padre ha una Primavera, nessun segno e
   offerte normali.
2. **Lo slot:** il figlio prende lo slot del padre (come faceva già la «Nuova Partita+»): la carriera del padre resta dentro
   il figlio come `famiglia`, non come slot a sé.
3. **Faccia:** «parte della faccia» = stessa carnagione obbligata + volto vicino a quello del padre; i capelli si scelgono.
4. Il bonus «Nuova Partita+ Leggenda» resta un tasto separato, come prima.

## Controlli
- `npm run figlio-850` (nuovo): **verde 9/9, rosso bocciato su 8 controlli** (`__CPM_NO_G850`). Numeri del verde: nome
  «Luca Ferrante», Spagna bloccata, 5 aspetti tutti «Carnagione chiara», padre in famiglia con 431 gol e vivaio `napoli`,
  prima offerta FC Partenope Primavera segnata, famiglia nel salvataggio e dopo una riapertura, 0 errori di pagina.
- `npm run save-compat`: 15 pass · 0 fail.
- `npm run career-critical` (contiene career-invariants): verde, 11 passi su 11 («tutti gli invarianti di carriera tengono»).
- `npm run mappa-unica`: verde (riga `src/1[17]`).
- Non girati qui (al trenino): catena completa, gate 14/14, partita-vera. Il motore di partita non è toccato.

## Foto (412 px, ritagliate, nessuna figurina)
`docs/sviluppo/giro850/`: `verde-addio-412.png` / `rosso-addio-412.png` (tasti della pagina dell'addio),
`verde-crea-testa-412.png`, `verde-crea-nome-412.png` (creazione), `verde-offerte-412.png` / `rosso-offerte-412.png`.
Il nome del padre nella prova è inventato («Marco Ferrante»): il salvataggio della fixture è stato rinominato dalla sonda.

## Cosa resta aperto (voci nuove per i giri successivi)
- Voce nuova: i giornali paragonano il figlio ai numeri del padre (rassegna stampa e titoli, leggono `famiglia.padre`).
- Voce nuova: la voce del padre come consiglio settimanale e il padre in tribuna nelle partite importanti (3D).
- Voce nuova: nell'albo e nel profilo le statistiche del padre come «la famiglia» (e gli avi).
- Voce nuova: la Home e lo slot dicono «figlio di …» (oggi lo dice solo la creazione).
