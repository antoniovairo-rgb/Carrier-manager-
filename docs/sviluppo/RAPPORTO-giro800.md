# Giro 800 (PO-1032) — memoria per pagina sul runner del treno

**Esito: misura NON ancora eseguita.** Non posso dare numeri.

## Fatto
- Ramo `sviluppo/giro800-memoria-runner`, workflow `.github/workflows/memoria-runner-800.yml` (solo `workflow_dispatch`): installa tests/visual, Chromium Playwright, poi `misura-780.mjs` con N = 1..3 pagine (browser nuovo per ogni N, tenuta 20 s), stampa le righe `M780` e le carica come artifact `m780`.

## Perché si è fermata
- GitHub non registra un workflow che sta solo su un ramo non-default e ha solo `workflow_dispatch`: l'API dà 404 (provato due volte, anche dopo un secondo push).
- Per registrarlo servono due strade: (a) il file su `main` (lo porta la madre), oppure (b) un `push` temporaneo limitato a questo ramo e a questo solo file, poi tolto. La (b) sarebbe una deroga a «solo workflow_dispatch»: non l'ho fatta senza il tuo via libera.
- Effetto collaterale: ogni push sul ramo avvia il trenino del giro (il file workflow non è coperto → corsa grande). Ho annullato la corsa 48086580345.

## Resta aperto
- Scegliere (a) o (b), poi lanciare la misura e scrivere qui RSS per processo e MemAvailable.

Voce nuova: nessuna.
