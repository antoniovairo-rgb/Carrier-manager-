# Giro 890 · PO-1100 · bandiera degli stranieri nella Rosa

**Richiesta:** «bandiera della nazione accanto agli stranieri nella Rosa».
**Base:** `sviluppo/giro886-stranieri-rose` (commit 0d3c1c7, 2-5 stranieri per rosa). **Ramo:** `sviluppo/giro890-bandiera-rosa`.

## Cosa cambia
- `CARRIER-MANAGER-AV.html`, `renderRow` della sezione Rosa (club): accanto al nome, uno `span data-cpm="rosa-bandiera"` con `pl.naz` (l'emoji di bandiera che il giro 886 già mette sugli stranieri). Nessuna immagine nuova, nessun colore cablato, nessun campo nel salvataggio, nessun bump di `GAME_VERSION` (lo fa il rilascio automatico).
- Interruttore di rosso: `window.__CPM_NO_G890` spegne la bandiera.
- Guardiano nuovo: `tests/visual/rosa-bandiera-890.mjs` (`npm run rosa-bandiera-890`, da aggiungere al package.json nella CI).

## Misure
- `rosa-bandiera-890` verde: 12 club con Rosa, 12 con bandiere, 47 bandiere, 0 fuori formato (emoji). Bandiera di sottodivisione (Inghilterra) riconosciuta.
- Rosso (`CPM_PROVA_ROSSO=1`, interruttore acceso): 12 club, 0 bandiere → bocciato come atteso.
- Foto a 412x915: `prima-rosa-412x915.png` (flag spento), `dopo-rosa-412x915.png` (flag acceso). Nella foto dopo la bandiera della Spagna sta accanto a Enrique Cabrera, nessun taglio.

## Controlli
- `griglia-mobile`: uscita 0, 14 schermate x 5 larghezze.
- `test:logic`: 51 pass, 0 fail.
- `save-compat`: 15 pass, 0 fail.
- `design-system`: sistema grafico OK.
- `career-critical`: NON girato in sessione (catena pesante). La modifica è solo di visualizzazione nella Rosa e non tocca la logica della carriera: da far girare sul treno.

## Note
- Il `prima` e il `dopo` vengono dal primo club della lista, con e senza il flag: stesso club, ma il confronto visivo è sulla presenza della bandiera, non sul contenuto della rosa.
- Non si è girato il trenino su GitHub Actions: il push su questo ramo lo prende il treno secondo le sue regole.
