# Rapporto giro 859 · PO-956 «I tuoi seguaci sui social» (pezzo 2 di 2: gli sponsor guardano i seguaci)

Ramo `sviluppo/giro859-seguaci-2`, base `sviluppo/giro853-seguaci-1` (8a3932e, pezzo 1). GAME_VERSION non toccata, docs/governo non toccato.

## Cosa c'era
Le offerte di sponsor personale (quattro fasce in `_SPON_TIERS`, src/08: locale 35 · tecnico 55 · nazionale 72 · globale 86 di
popolarità) guardavano solo la popolarità. Il contatore dei seguaci del giro 853 non le toccava.

## Cosa cambia
Due effetti, in un punto solo (`sponsorView`, src/08), quindi valgono anche per l'offerta del procuratore che legge la stessa funzione:
1. **I seguaci aprono la fascia prima.** Ogni fascia ha i suoi «seguaci attesi», cioè quelli che il contatore darebbe a quella
   popolarità (`300 + min² × 30`: locale 37 mila · tecnico 91 mila · nazionale 156 mila · globale 222 mila). Con più seguaci la
   fascia si apre fino a **10 punti di popolarità prima**.
2. **Il compenso segue il contatore**: settimanale dell'offerta × radice(seguaci / attesi), fra **×0,8 e ×1,5**.
- Un accordo **già firmato non cambia**: il compenso resta quello della firma.
- La card dell'offerta in Home dice «📱 Guardano i tuoi 60 mila seguaci: offerta +27%» (e «Ti cercano prima del previsto» se la
  fascia si è aperta grazie ai seguaci).
- Nel riquadro «I tuoi seguaci» del Profilo una riga: quanto vale l'offerta di adesso, oppure con quanti seguaci si apre la prossima.
- Marchi: quelli già esistenti e inventati (Ottica Vidale, Vortex Boots…); nessun marchio nuovo. Audit del copyright verde.
- Rosso `__CPM_NO_G859` (o quello del 853, che toglie i seguaci) = le offerte di prima.

## Cosa NON cambia
Fasce, marchi, soglie di base, firma/«Non ora», reddito settimanale (entra sempre da `weeklyEconomyFields`), sponsor del club,
eventi narrativi con sponsor. Nessun campo nuovo nel salvataggio: niente bump di SAVE_VERSION.

## Scelte notturne (la più sobria; da confermare se vuoi)
1. Niente fascia nuova «solo social»: i seguaci pesano sulle offerte che già esistono (anticipo e compenso), come dice la voce
   («gli sponsor guardano i seguaci nelle offerte»).
2. Anticipo massimo 10 punti e compenso fra ×0,8 e ×1,5: chi ha pochi seguaci perde al massimo il 20%.
3. Il firmato resta fermo: niente rinegoziazioni automatiche.

## Controlli (build ricomposta, check-src IDENTICO)
| controllo | esito |
|---|---|
| `npm run seguaci-859` (nuovo, verde + rosso) | VERDE OK · ROSSO ATTESO OK |
| seguaci-853 | VERDE OK · ROSSO ATTESO OK |
| save-compat | 15 pass · 0 fail |
| career-critical | PASS (uscita 0) |
| design-system | OK |
| test:logic | uscita 0 |
| griglia-mobile | uscita 0 (14 schermate × 5 larghezze) |
| audit-copyright | OK |
| mappa-unica | verde col verde, rosso con la mappa vecchia |

Righe di MAPPA: `seguaci-859` nella riga src/00-08 e nella riga src/18.
Non girati qui (prove pesanti al trenino): gate validate-situations, replay, partita-vera.

Numeri del guardiano (verde): popolarità 30 e 27 mila seguaci → nessuna offerta, Profilo «Con 37 mila seguaci si apre l'offerta
«sponsor locale»»; 60 mila seguaci → offerta locale a 533 €/sett. (×1,27), card con la riga dei seguaci; a popolarità 40, contro
l'offerta di prima (420 €): 60 mila ×1,269 · 400 mila ×1,5 · 20 mila ×0,8; firmato 525 € resta 525 € anche con 300 mila seguaci.
Rosso: niente offerta a popolarità 30, compenso ×1 in tutti i casi.

## Foto (412 px, solo i riquadri, senza nome del giocatore)
- `docs/sviluppo/giro859/f859-offerta-412.png` — l'offerta in Home con la riga dei seguaci.
- `docs/sviluppo/giro859/f859-profilo-412.png` — il riquadro dei seguaci nel Profilo con la riga dello sponsor.

## Aperto
- Non posso confermare dal vivo il ritmo su una carriera lunga: anticipo e compenso sono tarati a tavolino sulle formule del 853.
- La riga «prossima offerta» del Profilo può nominare una fascia rifiutata con «Non ora» in questa stagione (solo testo).
