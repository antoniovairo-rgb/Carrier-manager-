# Giro 759 · PO-919 + PO-904 — gli acquisti dell'Ufficio diventano un traguardo di carriera

Ramo `sviluppo/giro759-acquisti-ufficio`, da main 01f8a4bb (7.999.271). GAME_VERSION non toccata.

## Le parole di Antonio
- PO-904 (06/12): «troppo facile comprare le cose, a 20 anni ha già quasi tutto tranne lo staff di terzo livello»
- PO-919 (07/12): «gli acquisti e investimenti sono troppo pochi e facilmente raggiungibili»
- Scelte 08/12 (questionario nel thread): 07:07 «Più livelli ed aggiunta 4-5 beni» (scritta) · 07:07 prezzi «Fissi in euro, a scalini» (scheda) ·
  07:08 ultimo acquisto «Verso i 31-32 anni» per il giocatore medio (scheda).

## Misura prima (causa)
Sonda `tests/visual/misura-759.mjs` (stesso schema di `misura-356.mjs`): carriere di 14 stagioni sugli handler veri, dai 19 ai 32 anni,
OVR iniziale 58 / 63 / 70 (debole / medio / forte). La sonda non compra nulla: il conto è il tetto di ciò che si può spendere.

| profilo | tutto comprabile (acquisto in ordine di prezzo) | conto a 22 | a 26 | a 32 |
|---|---|---|---|---|
| debole | 25 anni | 0,50 mln | 3,92 mln | 20,0 mln |
| medio | 23 anni | 1,15 mln | 8,01 mln | 36,3 mln |
| forte | 22 anni | 3,53 mln | 16,5 mln | 58,0 mln |

Catalogo di prima: 4 beni (auto 150 mila, casa 250 mila, fondazione 300 mila, barca 700 mila = 1,4 mln) + accademia (150 mila).
Dopo i 23 anni il conto non ha più niente da comprare oltre allo staff di livello 3 (giro 356/361).

## Cosa cambia (src/08, src/17, src/18)
- I quattro beni sono il **livello 1** di una linea a tre livelli, comprati in ordine (`req`):
  casa 250k → Villa con giardino 1,2 mln → Tenuta in collina 3 mln · auto 150k → Supercar 500k → Collezione di auto d'epoca 1,5 mln ·
  barca 700k → Yacht 2 mln → Megayacht 4 mln · fondazione 300k → Centro sportivo per ragazzi 900k → Fondazione internazionale 2,5 mln.
- **Cinque beni nuovi**: Ristorante col tuo nome 800k · Collezione d'arte 2 mln · Quota del club della tua città 3,5 mln · Hotel sul lungomare 4 mln · Jet privato 5 mln.
- Catalogo completo **32,3 milioni**, prezzi fissi in euro. Effetti all'acquisto (popolarità, fiducia del mister; vistoso = fiducia in calo),
  il morale settimanale resta solo dei livelli 1 (casa, barca). Reazioni nel tempo (PO-281): i livelli 2-3 parlano con la voce della loro linea; i beni nuovi non hanno reazioni.
- Ufficio: per ogni linea il livello più alto posseduto («✓ TUO») e il prossimo da comprare con «livello N/3»; poi i beni nuovi in ordine di prezzo. Al massimo 13 righe.
- Patrimonio netto ed eredità contano metà del valore di tutti i beni del catalogo; la schermata dell'eredità li elenca tutti.
- Salvataggi: nessun campo nuovo (le chiavi nuove vanno in `beni24`), nessun bump.
- Rosso `window.__CPM_NO_G759`: solo i quattro beni di prima.

## Misura dopo (stesse traiettorie del conto, acquisto appena il conto basta, il più economico prima)
| profilo | beni comprati a 32 anni | a 25 anni | a 28 anni | ultimo acquisto |
|---|---|---|---|---|
| debole | 15 su 18 | 6 | 10 | mai tutto (mancano megayacht, hotel, jet) |
| medio | 18 su 18 | 9 | 13 | jet a 32 anni |
| forte | 18 su 18 | 12 | 17 | jet a 29 anni |

⚠️ Stima, dichiarata: il calcolo sottrae i prezzi dal conto registrato e **non** conta lo staff privato (ingaggi 300k/2 mln e costi settimanali)
né la gestione dell'accademia: chi paga anche lo staff di livello 3 chiude il catalogo più tardi. Gli effetti dei beni su popolarità/fiducia non
cambiano gli stipendi della sonda (non posso confermare che non li cambino in una carriera vera, l'effetto è piccolo).

## Cosa NON cambia
Accademia (prezzo e livelli), investimento della stagione (un quarto del patrimonio: cresce già col conto), staff privato (PO-557, giro 356/361),
impulsi del PO-289 (toccano solo i livelli 1), effetti settimanali.

## Controlli
- `npm run acquisti-759` (nuovo, riga src/18 della MAPPA): verde OK (catalogo 17 beni, 32,3 mln, villa solo dopo la casa, patrimonio netto conta la villa); rosso OK (4 beni, 1,4 mln: A e B cadono).
- `npm run acquisti-528`: verde e rosso OK.
- `npm run mappa-unica`: verde.
- `node ci-runner.mjs giro acquisti-759` (guardiano + 17 sentinelle): **17/18 verdi**. Rosso: `career-critical`, passo `double-tap`, «non giudicato (attese-543)»: la scelta d'evento non scrive il salvataggio entro 15 s. Rifatto da solo sul ramo: 1 verde, 1 rosso. Rifatto su main 7.999.271 senza questo giro (worktree): 2 verdi, 1 rosso uguale. È un'instabilità che c'era già e non dipende dall'Ufficio; non l'ho riparata (fuori ambito).
- Foto: `docs/sviluppo/foto-759/beni759-prima.png`, `beni759-dopo.png` (Ufficio a 412 px, giocatore di 24 anni con 3,1 mln, casa+auto+fondazione).

## Resta aperto
- Voce nuova: `double-tap` (career-critical) instabile anche su main, circa 1 volta su 3 «non giudicato»: la scelta d'evento a volte non scrive il salvataggio entro il tetto di 15 s (misurato 08/12: ramo 1 su 2, main 1 su 3).
- Voce nuova: accademia a livelli (centro tecnico, convitto) come le altre linee — oggi costa sempre 150 mila (o 8 stipendi).
- Voce nuova: beni nuovi senza reazioni nel tempo (PO-281): stampa e tifosi parlano solo delle quattro linee.
