# Rapporto giro 863 — PO-977 «Gli impegni fuori dal campo diventano scene»

Ramo `sviluppo/giro863-impegni-scene`, base `origin/main` 0b8071b (7.999.278). GAME_VERSION non toccata.

## Cosa cambia
Quando accetti uno di quattro impegni che esistono già, dopo la scelta parte una scena 3D di 9 s, con «Salta» sempre visibile in alto a destra:

| Impulso (esistente) | Risposta | Scena |
|---|---|---|
| `wi_sponsor_pers` | «💰 Firmo — è il mio momento» | set dello spot: limbo bianco, marchio inventato sul fondale, softbox, telecamera con luce rossa; l'eroe in maglia del club palleggia |
| `wi_ospedale` | «🏥 Ci vado con i regali» | reparto pediatrico: letto con coperta del club, regalo, pallone, palloncini, disegni dei bambini; l'eroe in tuta del club, tre bambini in maglia del club che applaudono |
| `wi_giovani_accademia` | «👶 Vado — è un gesto che vale» | scuola calcio: campetto, porticina, conetti, striscione «SCUOLA CALCIO <club>»; l'eroe palleggia, quattro bambini in maglia del club |
| `wi_beneficenza` | tutte e due («Lo pago io», «Partecipo solo all'evento») | palco della fondazione: striscione «INSIEME PER IL QUARTIERE · FONDAZIONE <club>», leggio, fari; l'eroe in giacca e cravatta del club applaude |

- Testo ed effetti **invariati**: la scena parte 250 ms dopo che `handleImpulseChoice` ha già applicato tutto, e non scrive nulla nel salvataggio (stato React `impScena863`, mai persistito). Misurato: gli scarti di morale, popolarità, fatica, conto, fiducia, forma e valore sono identici col rosso in 5 prove su 5.
- Marchio inventato: `MARCHI863` = Altrevia, Kavrel Sport, Nordalpa (scelto dal nome del giocatore, sempre lo stesso). Segno grafico: un anello con una barra, nessuna forma di marchi noti.
- Pelle e capelli dell'eroe dalla sua figurina (`figurina240`), compensazione delle luci **misurata** per scena (`RESA240['impegno-<tipo>']`).
- Nessun asset nuovo: corpo CGTrader lod1 (lo stesso del ritiro) e clip «rohr» già nel gioco (`rohr-juggling-01/02`, applausi).
- Codice: `src/16-scene-3d-cerimonie.jsx` (in coda: `impegno863`, `ImpegnoStage863`, `ImpegnoScena863`), `src/18-career-app.jsx` (stato, avvio dopo la scelta, velo).

## Guardiano `npm run impegni-863` (corpi accesi, telefono 390×844)
Apre l'impulso vero (`__CPM_CAREER.apriImpulso`), tocca la risposta che accetta, giudica A scena partita · B «Salta» visibile ≥ 44 px · C chiusura a tempo 8-10 s sull'orologio della pagina e su «Salta» subito · D effetti identici fra i bracci · E pelle CIE76 ≤ 12 · F palleggio · G marchio inventato.

| Scena | Pelle (CIE76) | Palleggio (tocchi / quota max m) | Durata (ms) |
|---|---|---|---|
| spot | 4,2 | 11 / 1,04 | 9161 (e «Salta» a 2823) |
| ospedale | 6,3 | – | 9151 |
| scuola | 6,5 | 8 / 0,84 | 9196 |
| palco | 3,4 | – | 9116 |

Verde 5/5 senza guasti. Rosso `__CPM_NO_G863`: le scene cadono 5/5, gli effetti restano identici. Riga nella MAPPA su `src/16-`.

## Altri controlli (sul ramo)
audit-copyright ✅ 0 riferimenti · save-compat ✅ 15/15 · design-system ✅ · mappa-unica ✅ · test:logic ✅ · career-critical ✅ · impulsi-289 ✅ (verde e rosso 6/6).
**Non girati qui** (al trenino): gate 14/14 `validate-situations`, `partita-vera`, `replay`, `pelle-240`, `tocco-213`. La partita non è toccata.

## Scelte prese di notte (la più sobria)
1. **Quali eventi**: solo i quattro della richiesta (spot, ospedale, scuola calcio, beneficenza). La partita di solidarietà (`wi_donazione`) e l'asta della maglia restano senza scena.
2. **Bambini**: corpi del calciatore rimpiccioliti (1,18-1,40 m, testa ×1,14), girati verso l'eroe, aspetto seedato. **Restano con proporzioni e visi da adulto**: non c'è un corpo da bambino nel gioco, e importarne uno vuol dire un asset nuovo. Lo segnalo come voce da decidere.
3. **Sul banco** (`?cpmtest=1`) la scena parte solo se la sonda arma `window.__CPM_IMPEGNI863`, perché altri guardiani che scelgono la prima risposta di un impulso troverebbero un velo di 9 s. Nel gioco vero è sempre accesa.
4. Durata fissa 9 s, «Salta» sempre visibile; niente audio nuovo.

## Cosa resta aperto
- I bambini con visi da adulto (vedi sopra): voce nuova possibile «corpo da bambino per le scene fuori dal campo».
- Non posso confermare che i tre nomi del marchio non esistano come marchi registrati in qualche paese: l'audit del gioco è verde, ma la sua lista non copre tutti i marchi del mondo.
- Le inquadrature sono pensate per il telefono in verticale; da PC non le ho fotografate.
- Foto: `docs/collaudo-po/863-impegni-quattro.jpg` (le quattro scene a metà durata, corpi accesi).
