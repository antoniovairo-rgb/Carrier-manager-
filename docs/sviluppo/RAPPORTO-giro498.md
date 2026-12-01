# Rapporto giro 498 — PO-717 «Campo 2D ed il salta al ... si accavallano»

Ramo `sviluppo/giro498-tasti-salta` (partito da `main` 602850f). Non toccati: `main`, `docs/governo`, `GAME_VERSION`.

## Causa (misurata)
Foto del PO `docs/collaudo-po/221-campo2d-salta.webp`: partita al 62', protagonista **sostituito**, modo salienti.
In `src/15-live-match.jsx` i tasti «Salta l'attesa →» (panchina d'attesa / riscaldamento) e «Salta al fischio finale →»
(sostituito) stanno a `bottom:14, right:14, zIndex:25`; il tasto Campo 2D/Salienti (`data-cpm="salienti476"`) in gioco
fluido sta a `bottom:SP.sm, right:SP.sm, zIndex:26`. Stesso angolo, il secondo sopra: il «Salta» restava coperto.
Braccio rosso del guardiano (disposizione di prima): intersezione **2.684–3.233 px²** in tutti e sei gli stati di panchina,
su tutte e quattro le viste (telefono 412 e 390, tablet 1024x768, PC 1280x800).

La sovrapposizione esiste **solo in `playing` con la panchina** (attesa, riscaldamento, sostituito): nelle scene `hl_*` il
tasto dei salienti sta in alto e il «Salta» della panchina non c'è; nella premiazione e nella serie dei rigori il tasto dei
salienti non c'è. Il guardiano lo misura (stati `scena` e `premiazione`: mai i due tasti insieme). Velocità e pausa stanno
nella testata, non in quell'angolo.

## Correzione (solo grafica, `src/15-live-match.jsx`)
- I due «Salta» della panchina scrivono la loro altezza misurata (`--salta498h`) sul contenitore (`_rifSalta498`).
- Il tasto Campo 2D/Salienti, quando quel «Salta» è presente (`onBench && benchPhase!=="entering"`), si appoggia sopra di
  lui: `bottom: calc(14px + var(--salta498h, 52px) + SP.sm)`. Altrove resta dov'era.
- Nessuna modifica all'aspetto dei tasti, nessun `:active{transform}`, area di tocco invariata (tocco-213 verde).
- Rosso `window.__CPM_NO_G498` = la disposizione di prima.

## Guardiano nuovo: `npm run tasti-498`
Partita vera del provino, corpi spenti; panchina d'attesa, riscaldamento e sostituito, ciascuno in modo 2D e salienti
(«Si va al prossimo momento»), più una scena forzata e una premiazione. Per ogni campione: A intersezione dei rettangoli
= 0 · B `elementFromPoint` al centro di ciascuno restituisce lui (un dialogo della partita sopra entrambi, es. la scelta del
mister «Ancora pari al 50'», si conta a parte e si chiude con la sua ultima scelta) · C dentro schermo e contenitore ·
E il tasto rialzato non copre la colonna delle voci · D ogni stato di panchina giudicato almeno una volta coi due centri
liberi («non giudicato» = rosso). Riga della MAPPA: `src/15-` in `ci-runner.mjs`.

Esito: **VERDE** (intersezione 0 ovunque, tutti gli stati giudicati) · **ROSSO** cade (intersezione max 3.063 px², 6 stati).

## Catena (grafica, dentro il turno)
| passo | esito |
|---|---|
| tasti-498 (verde + rosso) | ✅ |
| griglia-mobile | ✅ 14 schermate × 5 larghezze |
| design-system | ✅ |
| career-critical | ✅ |
| test:logic | ✅ 51/51 |
| save-compat | ✅ 12/12 |
| mappa-unica | ✅ |
| build-src --check / check-src | ✅ allineato |
| tocco-213 | ✅ verde + rosso |
| salta-163 | ✅ |
| hud-voci | ❌ **preesistente**, identico su `main` senza la modifica (vedi sotto) |
| pc-tablet-292 | ❌ **preesistente**, identico su `main` (vedi sotto); nessun altro controllo rosso in nessun formato |

## Rossi preesistenti (non di questo giro, da dare a un giro dedicato)
1. **hud-voci** (`hud-overlap-test.mjs`): non partiva affatto per un import assoluto `/workspace/carrier-manager-/...`;
   l'ho portato a `./lib/harness.mjs` (solo strumento). Ora parte ma esce rosso con «banner assente · panchina assente»
   — le voci forzate non compaiono — **uguale su `main`** con la sola correzione dell'import. Causa non indagata.
2. **pc-tablet-292**: «1: scheda della partita non misurabile» su tutti i formati, **uguale su `main`**. Causa letta nel
   codice: lo strumento cerca il tasto pausa dal testo «⏸/▶» (`pc-tablet-292.mjs` r.42), ma dal giro 475 la pausa è
   un'icona SVG (`data-cpm="pausa475"`). Va aggiornato il selettore; non l'ho fatto (fuori ambito). Inoltre a formati
   interi supera i 10 minuti di una chiamata: si gira con `CPM_FORMATI=<uno>`.

## Foto (`docs/collaudo-po/498-*.webp`, nome di prova «Collaudo»)
prima/dopo per `tel412`, `tel390`, `tablet` (panchina 2D, sostituito salienti) e `pc` (panchina 2D, panchina salienti —
la foto «prima» del sostituito su PC non è stata scattata perché in quel momento c'era il dialogo del mister). Guardate:
prima il Campo 2D copre il «Salta», dopo sta sopra con lo stacco SP.sm e la riga di cronaca resta libera.
⚠️ Le foto sono del banco (headless), non di un telefono vero.
