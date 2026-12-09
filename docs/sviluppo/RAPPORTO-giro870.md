# Rapporto giro 870 · PO-1003 «La notte del mercato» (pezzo 2: il club ti vende, tu accetti o fai muro)

Base: `sviluppo/giro867-notte-mercato-1` (316a6e8) · ramo `sviluppo/giro870-notte-mercato-2` · GAME_VERSION non toccata.

## Cosa c'era prima (misurato)
Col pezzo 1 la notte finiva sempre allo stesso modo: a mezzanotte (o col telefono spento) una riga nel registro e basta.
Misurato col braccio rosso del guardiano: notte con 2 chiamate lasciate scadere → nessuna conseguenza (0 schermate).

## Cosa cambia (src/18-career-app.jsx, marcato «giro 870»)
- **Quando**: chiusa la notte (mezzanotte o «Spegni il telefono») con almeno una chiamata e **nessuna offerta ascoltata**.
  Una volta su due il club ha accettato un'offerta per te: regola seedata su nome + stagione + settimana (come le chiamate).
- **L'offerta**: trasferimento definitivo da `generateTransferOffer` (chokepoint di sempre, prestito/ritiro/svincolo esclusi lì),
  da un club che quella notte non aveva chiamato; cifra = 1,5-1,8 volte il valore di mercato (`player.value`). Se in 8 tentativi
  non esce un definitivo, nessuna cessione.
- **Schermata** «Il presidente ha detto sì» (Modal del kit, 412 px): stemma, club, cifra e valore, stipendio, due tasti.
  - **Accetta la cessione** → il trasferimento vero (`acceptTransfer`, lo stesso della firma: ora accetta anche l'offerta passata
    come argomento, solo se marcata `cessione870`); rapporto col vecchio presidente +8; riga nel registro e nel diario.
  - **Fai muro: resto qui** → fiducia del mister +4, morale −4, rapporto col presidente −15, il procuratore per qualche settimana
    non ti spinge via (`dich769` «restare», come dopo un no a un'offerta); riga nel registro e nel diario.
- **Salvataggio**: un campo additivo `player.pres870 = {cid, v, s, w}` (rapporto col presidente del club, −100..100). Nessun bump SAVE.

## Scelte prese di notte (la più sobria, da confermare quando vuoi)
1. Probabilità della cessione 50% e solo se la notte ha avuto almeno una chiamata: senza chiamate non c'è niente da «rifiutare».
2. Lasciar scadere un'offerta conta come rifiutarla.
3. «Accetta» firma subito (il club ha già detto sì), senza riaprire il modale offerta con il tasto «rifiuta».
4. Il gioco non aveva un «rapporto col presidente»: l'ho aggiunto come numero salvato (`pres870`), ma per ora **nessun'altra
   parte del gioco lo legge** (rinnovi, umore del presidente ecc. restano come prima). Usarlo altrove è una voce nuova.
5. La schermata della cessione è stato locale: se ricarichi la pagina proprio mentre è aperta, la cessione si perde (la notte resta vissuta).

## Cosa NON cambia
`generateTransferOffer`, il modale offerta, la firma normale (stesso percorso, l'argomento è ignorato dal tasto), il pezzo 1 della notte,
`deriveStances` e gli eventi «Cambio di clima».

## Guardiano `npm run cessione-870` (riga MAPPA src/18|src/10)
Nomi scelti dalla pagina con la stessa regola del gioco.
- Verde A: notte rifiutata (2 chiamate scadute) → schermata della cessione al FC Niederrhein, definitiva, 19,6 mln = 1,63× il valore 12,
  club che non aveva chiamato · muro: club invariato, fiducia 70→74, morale 72→68, `pres870` −15, procuratore «restare», riga, schermata chiusa.
- Verde B: accetta → club nuovo FC Niederrhein, vecchio presidente +8.
- Verde C: offerta ascoltata → nessuna cessione, modale offerta aperto. Verde D: nome che non vende → nessuna cessione. 0 errori di pagina.
- Rosso `__CPM_NO_G870`: stessa notte rifiutata, 0 schermate → bocciato come atteso.
- Foto 412 px: `docs/sviluppo/giro870/` (schermata della cessione, dopo il muro, dopo l'accetta). Nome del giocatore sintetico.

## Controlli eseguiti
| controllo | esito |
|---|---|
| cessione-870 verde + rosso | ✅ |
| notte-867 (pezzo 1) | ✅ |
| mappa-unica | ✅ |
| save-compat | ✅ 15/15 |
| test:logic | ✅ |
| design-system | ✅ |
| career-critical | ✅ |
| home-opening | ✅ |
| career-invariants · stab-nat-trigger · tripath-chokepoint | ✅ |
| career-sim (2 stagioni) | ✅ |

Non girati qui: gate 14/14 e il resto della catena completa (motore e partita non toccati); li fa il trenino.

## Voci nuove
- Voce nuova: «Il rapporto col presidente (`pres870`) letto dal gioco: rinnovi, umore del presidente, frasi in Home».

## Aperto
- Non posso confermare come si sente sul telefono il colpo di scena dopo mezzanotte: è da collaudare.
