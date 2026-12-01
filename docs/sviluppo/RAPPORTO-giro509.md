# Giro 509 — PO-724: pre-partita, tasto «momenti salienti» e niente scorrimento

Ramo `sviluppo/giro509-prepartita-salienti`, base `main` 7.999.224. GAME_VERSION, `main` e `docs/governo` non toccati.

## La richiesta

PO, 01/12 19:43, dal telefono (foto `docs/collaudo-po/224-prepartita-salienti.webp`): «Rendi più figo il pulsante gioca solo i
momenti salienti (priorità alta) e cerca di evitare lo Scroll per il torna alla home».

## Cause misurate

**Scorrimento.** Sul banco, a 412x915, la pre-partita della 7.999.224 ci sta: «Torna alla home» finisce a 887 px su 915. Lo
sforamento della foto non viene quindi dalla misura dello schermo, ma da due cose che il banco non aveva:

1. **La finestra vera è più bassa dello schermo.** La foto misura 1220x2482 px; a 2,96 px per punto (1220/412) sono **412x838**:
   915 meno le barre del browser.
2. **Il telefono scrive più grande del banco.** Confronto fra la foto e il banco alla stessa larghezza: righe dei consigli del
   mister 19,7 px contro 18 px, «Analisi dell'avversario» largo 138 px contro 126 px: **circa +9-10%**. Questo è compatibile con
   uno zoom o una dimensione del testo di sistema al 110%. Quale impostazione sia sul telefono del PO **non posso confermarlo**:
   ho misurato l'effetto, non la causa. Nella foto c'è anche una riga in più nei consigli del mister (dipendono dalla partita).

Modello usato: **375x762** = 412x838 con il testo al 110%. Lì la 7.999.224 lascia **5 px** sotto «Torna alla home». Con una riga
di consigli in più (come nella foto) sfora di circa 15-20 px, lo stesso ordine della foto.

Dato che a schermo la schermata piena (giro 114) allunga la testata fino a riempire la vista, il margine visibile non dice quanto
contenuto c'è. Il guardiano misura per questo il **margine naturale**: dove finirebbe «Torna alla home» con la testata non allungata.

**Tasto dei salienti.** Era il secondario del giro 300: fondo scuro uniforme `TINTE.tasto`, bordo e titolo nel colore del club,
nota grigia `TH.muted`. Accanto al primario pieno sembrava un tasto di serie B.

## Cosa cambia (src/01, src/13)

- `src/01`: interruttore `_g509()` (rosso `__CPM_NO_G509` = 7.999.224) e `_misto509(a,b,q)`, che mescola due colori di token
  (nessun colore scritto a mano).
- **Tasto «Gioca solo i momenti salienti»** (stesso nome, gestore, nota e posto):
  - fondo con sfumatura dal colore del club, mescolato al fondo dei tasti, verso `TINTE.tasto`;
  - bordo d'accento di 2 px e titolo nel colore del club (come al giro 300), reso leggibile sul capo più chiaro della sfumatura;
  - fulmine con alone nel colore del club;
  - nota in `TINTE.testo` invece del grigio, alone sotto il tasto.

  La quota della tinta scende da sola (da 0,38 in giù) finché titolo e nota restano ≥ 4,5:1, così i club chiari non perdono
  contrasto. Resta **secondario**: niente fondo pieno, più basso di «Gioca la partita» (78 contro 65+13 px).
  Il tocco213 non cambia: nessun `:active{transform}`.
- **Compattazione, solo spazi**:
  - testata: padding da 12/16 a 8/12, stemmi da 56 a 48, margine sopra/sotto gli stemmi da 16/12 a 8/8, griglia stadio/meteo più
    stretta;
  - card del mister: padding da 12/16 a 8/12, righe 1,4 invece di 1,5, 3 px fra i punti invece di 5;
  - tasto dei salienti: padding da 12/18 a 10/14.

  Nessun testo tolto, nessun carattere sotto 12 px, tutti i tasti ≥ 44 px.

## Misure (banco, carriera da professionista, giornata di campionato con la card del mister, `prepartita-509`)

| Finestra | Margine naturale prima | Margine naturale dopo | «Torna alla home» a schermo (dopo) |
|---|---|---|---|
| 412x915 | 186 px | 247 px | 887 / 915 |
| 412x838 (finestra della foto) | 109 px | 170 px | 810 / 838 |
| **375x762 (foto con testo al 110%)** | **5 px** | **67 px** | 734 / 762 |
| 360x780 | 23 px | 85 px | 752 / 780 |
| 375x667 | −90 px | **−28 px** | 695 / 667, scorre di 28 px |

**375x667: lo scorrimento resta, dichiarato.** Restano 28 px (circa 3 righe). Per toglierli servirebbe:
- portare «Torna alla home» nella fila di «Analisi» e «Salta», ma a 375 px «Salta formazioni e ingresso» andrebbe su tre righe;
- oppure togliere informazioni.

Il PO ha chiesto di non fare né l'una né l'altra cosa.

Tasto dei salienti (dopo, club rosso della carriera di prova): sfumatura da `rgb(107,41,49)` a `rgb(38,43,55)`, titolo 4,53:1 sul
capo più chiaro, nota 9,37:1.

## Foto

In `docs/collaudo-po/` ci sono `509-prima-<misura>.webp` e `509-dopo-<misura>.webp`. Le misure sono 412x915, 412x838, 375x762,
360x780 e 375x667. Il tema è unico (nessun giorno/notte da distinguere) e le scene 3D sono assenti (la foto è indifferente al GLB).
Club e giocatore sono quelli inventati della carriera di prova, senza nomi di persone reali.

## Guardiano

`npm run prepartita-509` (~1 min). Riga nella MAPPA `src/12|src/13` di `ci-runner.mjs`.
- **H**: «Torna alla home» nello schermo con la pagina in cima a 412x915, 412x838, 375x762 e 360x780. Tranne che a 412x915, serve
  anche un margine naturale ≥ 40 px (due righe dei consigli). 375x667 è solo misurata.
- **S**: tasto dei salienti con sfumatura, bordo ≥ 2 px, fulmine disegnato, titolo e nota ≥ 4,5:1 su entrambi i capi, fondo
  diverso dal primario e altezza non oltre quella del primario + 24 px.
- **T**: tasti ≥ 44 px, testi ≥ 12 px, nessuno scorrimento orizzontale, nessun errore di pagina.
- **Rosso `__CPM_NO_G509`**: cade su H (375x762 margine 5, 360x780 margine 23) e su S in tutte le misure. Verde e rosso verificati.

## Catena (grafica, direttiva PO 22/09)

Gli esiti sono nella sezione «Esiti della catena» qui sotto.

### Esiti della catena (dentro il turno, build ricomposta da `src/` con `tools/build-src.mjs`, `check-src` IDENTICO)

| Passo | Esito |
|---|---|
| `prepartita-509` | ✅ verde (5 misure) + ✅ rosso `__CPM_NO_G509` bocciato su H e S |
| `griglia-mobile` | ✅ uscita 0 (14 schermate x 5 larghezze, 3 min 27 s) |
| `design-system` | ✅ SISTEMA GRAFICO OK (nessun raggio a mano, nessun corpo sotto 12 px) |
| `career-critical` | ✅ uscita 0 (6 min 21 s) |
| `test:logic` | ✅ 51 pass · 0 fail |
| `save-compat` | ✅ 12 pass · 0 fail |
| `pc-tablet-292` | ⚠️ ROSSO GIÀ DICHIARATO (`ROSSI-DICHIARATI.json`, decisione PO 30/11: rosso anche su main 7.999.221). Il controllo 1 cerca il tasto di pausa come testo «⏸/▶» nella schermata della PARTITA (cambiato col giro 475), quindi non giudica la pre-partita. Nessun altro rosso nelle 5 misure. Al telefono 412x915 il risultato è identico con e senza interruttori. Il braccio rosso è stato tagliato al tetto di 9 min 40 s della chiamata. |
| `prepartita-287` (stessa schermata) | ✅ verde + rosso bocciato |
| `partita-336` (stessa schermata, due strade a 412) | ✅ verde 4/4 + rosso bocciato |
| `mappa-unica` (riga nuova nella MAPPA) | ✅ |

Non eseguito: `prepartita-pc-300`. Il suo controllo A pretende che il fondo del tasto dei salienti sia uguale a quello di «Salta e
gioca», un tasto che col giro 336 non c'è più nel percorso del provino. La richiesta del PO cambia proprio quel fondo. Il guardiano
va aggiornato alla regola del giro 509 (sfumatura) nel giro che lo rimette in catena.
