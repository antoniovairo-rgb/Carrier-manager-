# Giro 816 · PO-1018 — l'accademia dell'Ufficio diventa una linea a tre livelli

Ramo `sviluppo/giro816-accademia-livelli`, da main 0b8071bb (7.999.278). GAME_VERSION e docs/governo non toccati.

## Le parole di Antonio
- PO-1018 (voce nuova del giro 759): accademia a livelli (centro tecnico, convitto) come le altre linee degli acquisti; oggi costa sempre 150 mila (o 8 stipendi).
- Scelte 08/12: 07:07 «Più livelli ed aggiunta 4-5 beni» · prezzi «Fissi in euro, a scalini».

## Misura prima (main 7.999.278)
Codice (`academyCost24`, src/08): fondazione `max(150.000, 8 × stipendio)`, gestione `max(400, 2% dello stipendio)` a settimana, un solo livello:
dopo la fondazione non c'è altro da comprare. Foto a 412 px: `foto-816/accademia816-prima.png` (giocatore con stipendio 30 mila: gestione €600, nessun passo successivo).

## Cosa cambia
- **src/08** `ACADEMY_LV816`: tre livelli in ordine, prezzi fissi in euro a scalini.
  | livello | nome | prezzo | gestione a settimana | effetto |
  |---|---|---|---|---|
  | 1 | Accademia | 150 mila | €600 | un ragazzo a fine stagione (come prima) |
  | 2 | Centro tecnico | 1,2 mln | €1.500 | ragazzi +5 di voto, popolarità +1 in più a fine stagione |
  | 3 | Convitto | 3 mln | €3.500 | due ragazzi a fine stagione (+5 di voto) |
  La fondazione non dipende più dallo stipendio (sempre 150 mila), e nemmeno la gestione (fissa per livello). I ragazzi restano deterministici:
  il primo ha lo stesso hash di prima, il secondo del convitto un hash suo.
- **src/18** Ufficio → «Acquisti e investimenti»: l'accademia dice «livello N/3» (dal 2 anche il nome del livello) e sotto mostra il prossimo
  livello con prezzo, gestione, effetto e COMPRA (spento con «Servono … in più» se il conto non basta, come i beni del giro 528).
- Salvataggi: campo facoltativo `academy24.lv`; un salvataggio senza è livello 1. Nessun bump.
- Rosso `window.__CPM_NO_G816`: accademia di prima (costo dallo stipendio, un livello, nessun COMPRA).

## Cosa NON cambia
Beni del giro 759, staff privato, investimenti, evento «scuola calcio» (apre il livello 1 a 150 mila), pausa automatica a conto vuoto,
eredità (conta i ragazzi usciti, tetto +30: col convitto ci si arriva prima). Il valore dei livelli dell'accademia **non** entra nel patrimonio
netto (prima non ci entrava nemmeno la fondazione): da decidere se serve.

## Controlli
- `npm run acquisti-759` esteso con la sezione D (riga della MAPPA anche su src/0[0-8]): **verde OK** (fonda 150.000, centro tecnico 1.200.000,
  convitto 3.000.000; il convitto fa uscire 2 ragazzi, voto 60 contro 55 al livello 1; gestione 3.500; salvataggio senza `lv` = livello 1);
  **rosso OK** con `__CPM_NO_G759` + `__CPM_NO_G816` (A, B e D cadono: un livello, gestione 400 dallo stipendio).
- `acquisti-528` verde e rosso OK · `save-compat` 15/15 · `design-system` OK · `test:logic` 51/51 · `mappa-unica` verde col verde e rosso con la mappa vecchia.
- Catena grafica + carriera in sessione: `career-critical` verde (Coppa intera, doppio tocco), `griglia-mobile` uscita 0 (14 schermate × 5 larghezze), `acquisti-281` verde (rossi attesi OK).
- Prove pesanti (trenino) lasciate a GitHub Actions.
- Foto: `foto-816/accademia816-prima.png`, `accademia816-dopo.png`, `accademia816-prima-dopo.png` (412 px, giocatore di prova «Sim Vivaio»).

## Resta aperto
- Voce nuova: i livelli dell'accademia non contano nel patrimonio netto (come la fondazione prima): decidere se contarli a metà come i beni.
- Voce nuova: le reazioni nel tempo (PO-281/PO-1019) non parlano dell'accademia né dei suoi livelli.
- Prezzi e gestione sono una mia proposta a scalini (150 mila · 1,2 mln · 3 mln): non posso confermare con una sonda di carriera quando un giocatore medio arriva al convitto; con le traiettorie misurate dal giro 759 (conto a 26 anni 8 mln per il medio) è alla portata verso i 25-27 anni.
