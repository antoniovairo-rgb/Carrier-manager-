# Rapporto giro 531 · PO-728 — «Il confronto» col procuratore in una schermata

Ramo `sviluppo/giro531-confronto-procuratore` da main (7.999.231). Solo grafica: catena grafica + guardiano nuovo.
Foto del PO: `docs/collaudo-po/225-confronto-procuratore.webp` (7.999.225, telefono).

## Misura prima (main 7.999.231, banco, salvataggio S12, procuratore creato con agentHirePatch)

Le finestre della home stanno dentro `.cpm-scroll` (zoom 1,12): il tetto del pannello e' 90vh in px di schermo. Misure in px di schermo.

| Finestra | 412x838 | 375x762 (= testo 110%) | 360x780 |
|---|---|---|---|
| Il confronto — altezza naturale / tetto | 684 / 755 | 684 / 686 (**3 px** di riserva) | 705 / 702 (**scorre 5 px**) |
| Il primo incontro — altezza naturale / tetto | 814 / 755 (**scorre 54**) | 814 / 686 (**scorre 115**) | 813 / 702 (**scorre 101**) |

Il banco scrive ~10% piu' piccolo del telefono del PO (giro 509): 3 px di riserva sul banco = finestra che scorre al telefono, come nella foto.

Figurina: cornice standard grigio chiaro `#e2e8f0` (PO-208), ritratto a fondo bianco, fra i due un filo **bianco** `rgba(255,255,255,.85)`: filo/cornice **1,23:1**, filo/ritratto **1:1**. Il bordo del ritratto non si legge, come dice il PO.

## Cosa cambia

1. **Contorno della figurina** (`src/01`, `_contorno531`): quando la cornice e' chiara (contrasto col bianco sotto 1,6:1) il filo fra cornice e ritratto e' scuro, `TH.cardBorder`, largo 1,5 px. Filo/cornice **11,66:1**, filo/ritratto **14,37:1**. Vale per tutte le figurine con la cornice standard (stessa regola per tutte, come PO-208); le cornici scure restano col filo bianco.
2. **Meno aria nelle due finestre-dialogo del procuratore** (`src/11` helper, `src/18` uso), stesso testo:
   - risposte: tasto 8 px sopra e sotto, interlinea 1,3, corpo FS.body (come le parole del procuratore; prima FS.bodyLg), tocco >= 44 px;
   - parole: interlinea 1,6 → 1,4, riquadro 12 → 8 px sopra e sotto, 8 → 4 px fra le battute, 13 → 8 px sotto la figurina;
   - «Il primo incontro»: le quattro ambizioni (brevi) su due colonne; «Ci penso ancora» sotto a tutta larghezza.
3. Guardiano `npm run confronto-531` + riga nella MAPPA (riga di `src/18`).

## Cosa NON cambia

Cornice del ModalPannello (testa, padding di corpo e piede, raggio, titolo: `procuratore-253` verde, misure uguali al riferimento), testo delle finestre (il guardiano confronta le righe verde/rosso: identiche), logica delle risposte, salvataggio. Nessun tocco a GAME_VERSION, main, docs/governo.

## Misura dopo (px di schermo)

| Finestra | 412x838 | 375x762 | 360x780 |
|---|---|---|---|
| Il confronto — naturale / tetto / riserva | 585 / 755 / **170** | 593 / 686 / **93** | 621 / 702 / **80** |
| Il primo incontro — naturale / tetto / riserva | 626 / 754 / **128** | 645 / 686 / **42** | 645 / 703 / **58** |

Tasti 45-72 px (tutti >= 44), nessuno scorrimento, nessun errore di pagina. Foto (banco, 375x762): `docs/sviluppo/giro531/375x762-{confronto,incontro}-{prima,dopo}.webp`.

## Guardiano `confronto-531`

Apre davvero le due finestre a 412x838 · 375x762 · 360x780. Verde: non scorre, riserva >= 40 px sotto il tetto (90vh), tasti >= 44 px, nessuno scorrimento orizzontale, filo del ritratto >= 3:1 su cornice e su bianco e largo >= 1,5 px, stesso testo del rosso. Rosso `window.__CPM_NO_G531` = la 7.999.231: deve cadere sul filo (tutte le misure) e sulla riserva del confronto a 375x762 e 360x780. Esito: **verde + rosso ✅**.

## Esiti dei controlli

- `confronto-531` verde + rosso ✅
- `procuratore-253` ✅ (cornice standard, misure uguali al riferimento, rosso visibile)
- `griglia-mobile` ✅ (14 schermate x 5 larghezze; le foto rigenerate in `docs/collaudo-grafico/g0` NON committate)
- `design-system` ✅
- `career-critical` ✅
- `test:logic` 51/51 ✅
- `save-compat` 12/12 ✅
- `mappa-unica` ✅
- `build-src` + `check-src` ✅

## Cosa resta aperto

- «Il primo incontro» a 375x762 ha 42 px di riserva, appena sopra la soglia di 40: con testi del procuratore piu' lunghi (le frasi cambiano con le ambizioni) potrebbe scendere. Non posso confermarlo sul telefono: va visto al collaudo.
- «Altre finestre dello stesso tipo»: misurate le due del procuratore (confronto e primo incontro), con le stesse regole. Non ho misurato le altre finestre-dialogo del gioco (impulsi della home, interviste): non dichiaro nulla su quelle.
- Il corpo delle risposte passa da 15 a 13 px (come le parole del procuratore): scelta mia per stare nello schermo senza togliere testo; se al PO sembrano piccole, si torna a 15 col confronto in colonna (misurato con quel corpo: riserva 50 px a 375x762) e le ambizioni restano su due colonne.
- Il filo scuro cambia tutte le figurine con la cornice standard (home, classifiche, podio...), non solo il procuratore: voluto per la regola PO-208 «stesso contorno per tutte», da guardare al collaudo.
