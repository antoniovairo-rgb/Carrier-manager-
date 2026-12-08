# Giro 851 · PO-955 «La tua estate»

Ramo `sviluppo/giro851-la-tua-estate`, base main `0b8071b` (7.999.278). Idea accettata da Antonio il 07/12 «Sì, ma più piccola».

## Cosa cambia (solo `src/18-career-app.jsx`)

- **Nuovo primo passo del wizard d'apertura**, «☀️ La tua estate», prima del ritiro. Niente card sulla Home (regola 7.491): si arriva da «Avvia Stagione» come gli altri passi.
- **Quattro scelte**, con l'effetto scritto sul bottone:
  - 🏖️ Vacanza con la famiglia: morale +8, forma −3
  - 🏋️ Preparazione privata: fisico +1, velocità +1 (ovr ricalcolato), stanchezza +12 (spenta con un infortunio in corso)
  - ⚽ Scuola calcio nel quartiere: popolarità +6 passata da `popGain`, morale +2
  - ✈️ Tournée estiva col club: fiducia del mister +3, intesa +4, stanchezza +6, nessuna amichevole giocabile
- **Ogni estate resta nel diario**: una voce `story` con `estate851:<scelta>` e una riga nel registro.
- **Quando compare**: solo se il passaggio di stagione l'ha aperta. I due rollover (fine stagione e passaggio a professionista) scrivono `estate955 = stagione nuova`; la scelta scrive `estateSeason955`. Campi additivi, niente aumento di SAVE_VERSION.
- `resolveOpening` (il gancio usato dalle sonde) chiude anche questo passo.
- Interruttore rosso: `window.__CPM_NO_G851` toglie il passo.

## Scelte prese di notte (le più sobrie)

1. **Il passo compare solo dopo un passaggio di stagione vero, non per ogni salvataggio alla settimana 1.** Circa 75 sonde caricano salvataggi sintetici alla W1 con i flag d'apertura segnati a mano: un passo nuovo «sempre pendente» le avrebbe bloccate tutte. Conseguenza: un salvataggio vecchio già alla W1 non vede l'estate finché non arriva la stagione successiva.
2. **Vale anche in Primavera** (dalla stagione 2). La tournée per la Primavera ha lo stesso testo.
3. **Da svincolato non c'è**: il filtro esistente del giro 94 tiene solo l'addio, e lì non l'ho toccato.
4. **Effetti fissi, niente sorteggio**: il «rischio stanchezza» della preparazione è +12 di stanchezza sicura, non una probabilità.
5. **Non tiene conto dei tornei estivi della Nazionale** (giro 723): chi gioca un Europeo in estate può comunque scegliere la vacanza. Te lo lascio come possibile ritocco.

## Controlli

| Controllo | Esito |
|---|---|
| `npm run estate-851` (nuovo) | ✅ 7/7: passo primo con 4 scelte; preparazione fisico +1, velocità +1, stanchezza +12; 1 voce di diario; il passo non torna; nessun passo senza `estate955`; il passaggio di stagione vero (`startNewSeason`) lo apre come primo; **rosso `__CPM_NO_G851` visto** |
| `npm run home-opening` | ✅ 0 riquadri sulla Home, wizard aperto, rosso 4/4 |
| `npm run save-compat` | ✅ 15 pass · 0 fail |
| `npm run career-critical` | ✅ uscita 0 (tutte le 11 tappe) |
| `npm run mappa-unica` | ✅ verde col verde, rosso con la mappa vecchia (riga nuova in `src/18-|src/10-`) |
| `check-src` | ✅ ricomposto |

Non girati qui: catena completa e gate 14/14 (il motore non è toccato, solo la carriera): li lascio al trenino.

## Foto

`docs/sviluppo/giro851-estate-412.png`: il passo a 412×915. Non c'è il nome del giocatore a schermo.

## Cosa resta aperto

- Le scelte 1 e 5 qui sopra sono da confermare con Antonio.
- La voce di diario usa il tipo `story` già esistente: non ho controllato a occhio come appare nella pagina del diario (non posso confermarlo).
