# Giro 921 · PO-578 · cursori del volume naturali

**Esito:** cursori delle voci audio (Pubblico, Effetti, Musica) ora naturali: guadagno = posizione². Su main non toccati GAME_VERSION né docs/governo.

## Cosa ho misurato (prima)
- Prima: cursore lineare, posizione 50% = guadagno 0,5 (−6 dB); il primo quarto di corsa copre 0→0,06 di potenza: tutto il «cambiamento» sta in alto.
- Valori salvati in `cpm-audio` (`vol.<voce>`): guadagni lineari 0..1. Default: musica 0,30 · effetti 0,85 · pubblico 0,85.

## Cosa cambia
- Il valore **salvato resta il guadagno lineare** (stesso formato, nessun bump). Cambia solo la posizione del cursore: `volPos921(g)=round(√g·100)` per mostrarlo, `posVol921(p)=(p/100)²` per scriverlo (src/09, dopo il commento di AudioMgr; usati da `PannelloAudio` in src/09 e dalle Opzioni in src/19).
- **Conversione dei valori salvati:** non serve riscriverli: chi aggiorna trova il cursore a √g, quindi il **volume effettivo non cambia** (es. musica 0,30 → cursore 55%, guadagno 0,30). Nessuna conversione una tantum da perdere o da applicare due volte (idempotente per costruzione: aprire il pannello non scrive nulla). Scelta prudente rispetto alla lettera della voce («conversione dei valori salvati»): è equivalente nel risultato e senza rischio sul salvataggio.
- Il master (non mostrato dal 7.97) resta lineare.

## Misura dopo (guardiano `npm run volume-921`, senza browser)
- Volume effettivo prima/dopo l'aggiornamento: scarto assoluto massimo **0,0099** di guadagno su 111 valori (default compresi), dovuto solo all'arrotondamento del cursore a 1 punto, e solo se il giocatore muove il cursore; aprendo il pannello il salvato resta identico.
- Cursore a metà: **0,25 (−12 dB)** contro 0,5 (−6 dB) di prima; 0 → 0, 100 → 1, monotono.
- Braccio rosso `__CPM_NO_G921` (cursore lineare): cade su 2 e 3 (metà = 0,5). Verde: 8/8.
- Registrato in `package.json` e nella MAPPA (riga src/05+src/09, `mappa-unica` verde).

## Controlli girati qui
test:logic verde · design-system verde · mappa-unica verde · build-src + check-src ok.
**Non girati qui (mancano i browser/playwright nel clone, pesanti):** audio-161, audio-172, griglia-mobile, career-critical, save-compat → al trenino su GitHub Actions. Il salvataggio non cambia formato, quindi save-compat non dovrebbe vedere differenze (non posso confermarlo senza la corsa).

## Cosa resta aperto
- Nessuna prova nel browser della percezione dal vivo (telefono): la scala √ è la scelta classica, ma il giudizio sul feel è tuo.
- Voce nuova: nessuna.
