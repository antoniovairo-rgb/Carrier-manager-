# Rapporto giro 867 · PO-1003 «La notte del mercato» (pezzo 1 di 2-3)

Base: origin/main bd7f6fd · ramo `sviluppo/giro867-notte-mercato-1` · GAME_VERSION non toccata.

## Cosa c'era prima (misurato)
Sull'ultimo giorno di mercato (sett. 23; la sett. 5 d'estate non aveva nulla) la Home mostrava solo il riquadro
«Ultima settimana di mercato» con il tasto «Vai dal procuratore» (giro 621). Nessuna schermata, nessun orologio, nessuna
chiamata a scadenza: le offerte nascevano solo dal dado della settimana.

## Cosa cambia (src/18-career-app.jsx, tutto marcato «giro 867»)
- **Riquadro «🌙 La notte del mercato»** sulla Home nelle settimane 5 e 23, solo da professionista, non in prestito, non
  svincolato, non col ritiro annunciato, senza un'offerta già aperta. Sta sopra il riquadro del mercato del giro 621.
- **Schermata** (Modal del kit, 412 px): orologio grande dalle **18:00 a mezzanotte**, barra verso la chiusura,
  «Avanti di un'ora». A ogni ora (19-23) il procuratore chiama con probabilità 50%, e alle 23 chiama di sicuro se non ha
  ancora chiamato. L'offerta è **generateTransferOffer** (il chokepoint di sempre: prestito, ritiro e svincolo restano
  esclusi lì), mai due volte lo stesso club in una notte. Ogni offerta **scade dopo una o due ore**; passata l'ora
  diventa «Scaduta», a mezzanotte nessuna si può più ascoltare.
- **«Ascolta l'offerta»** apre il **modale OFFERTA vero** (accetta / rifiuta / ci penso restano quelli di sempre) e chiude
  la notte. «No, grazie» la scarta. «Spegni il telefono» o «Il mercato è chiuso» chiudono la notte con una riga nel registro.
- **Chi chiama e quando** è seedato (nome + stagione + settimana + ora); il contenuto dell'offerta no, come ogni altra offerta.
- **Salvataggio**: un solo campo additivo `player.notte867 = "stagione-settimana"` (la notte vissuta non torna). Nessun bump SAVE.

## Scelte prese di notte (la più sobria, da confermare quando vuoi)
1. Le ore avanzano **a tocco**, non da sole: niente timer che scorre mentre leggi.
2. «Ascolta» passa dal modale offerta esistente invece di firmare dalla schermata: un solo punto dove si accetta.
3. Chiudere la schermata a metà = notte finita (non si riapre per «ritirare il dado» delle offerte).
4. Finestra 18:00 → 24:00 (sei chiamate possibili).

## Cosa NON cambia
generateTransferOffer, il modale offerta, le scadenze del giro 201/635, il riquadro del giro 621, le probabilità del
mercato settimanale. Fuori ambito (voci nuove sotto).

## Guardiano `npm run notte-867` (riga MAPPA src/18|src/10)
- Verde: riquadro in sett. 23 · orologio 18:00→00:00 in sei ore · 3 chiamate (19:00 Felsineo, 20:00 Gent, 23:00
  Niederrhein) tutte scadute a mezzanotte · notte segnata `3-23`, riga nel registro, riquadro sparito · seconda notte
  uguale: prima chiamata alla stessa ora (19) · «Ascolta» apre il modale OFFERTA col club giusto · niente notte in
  sett. 22 né in prestito · c'è in sett. 5 · 0 errori di pagina.
- Rosso `__CPM_NO_G867`: riquadro assente (0) → bocciato come atteso.
- Foto 412 px: `docs/sviluppo/giro867/` (Home, 23:00, mezzanotte, modale offerta). Nome del giocatore sintetico.

## Controlli eseguiti
| controllo | esito |
|---|---|
| notte-867 verde + rosso | ✅ |
| mappa-unica | ✅ |
| save-compat | ✅ 15/15 |
| test:logic | ✅ |
| design-system | ✅ |
| career-critical | ✅ |
| career-invariants · stab-nat-trigger · tripath-chokepoint | ✅ |
| career-sim (2 stagioni) | ✅ |

Non girati qui: gate 14/14 e il resto della catena completa (motore e partita non toccati); li fa il trenino.

## Voci nuove (pezzi successivi di PO-1003)
- Voce nuova: «La notte del mercato, pezzo 2 — se rifiuti tutto, il club ti vende a un'offerta alta».
- Voce nuova: «La notte del mercato, pezzo 3 — accettare la cessione o fare muro (conseguenze su fiducia e tifosi)».

## Aperto
- Non posso confermare come si sente sul telefono il ritmo a tocco: è da collaudare.
