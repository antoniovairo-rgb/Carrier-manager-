# Giro 840 (PO-1076) — compositing spento sul runner

Ramo `sviluppo/giro840-runner-compositing` (base: main + giro 832). Non tocco `src/`, `GAME_VERSION`, `harness.mjs`, main né `docs/governo`.

## Cosa ho fatto
Workflow `compositing-840.yml` (solo avvio a mano): due bracci, **senza** e **con** `--disable-gpu-compositing`, ciascuno su un runner `ubuntu-latest` suo, due giri per braccio (4 macchine, corsa 8/12, run 48173443217). Stesso Chromium di Playwright nei due bracci. Il braccio «con» non cambia il banco: `CPM_CHROME` punta a un involucro (`exec chrome --disable-gpu-compositing "$@"`) creato solo nel workflow. Guardiani in fila: `lentezza-540`, `portiere-525`, `bordo-752`.
(Il workflow, non essendo su main, è partito al push del ramo; il trigger è stato tolto dopo la corsa.)

## Numeri (esito · secondi di parete)
| guardiano | senza #1 | senza #2 | con #1 | con #2 |
|---|---|---|---|---|
| lentezza-540 — fotogramma PC (ms) | 63→64 | 69→71 | 17→17 | 17→17 |
| lentezza-540 — fotogramma telefono (ms) | 42→42 | 42→45 | 17→17 | 17→17 |
| lentezza-540 — esito · s | verde · 521 | verde · 525 | verde · 630 | verde · 585 |
| portiere-525 — esito · s | verde · 1277 | verde · 1280 | verde · 1279 | verde · 1176 |
| bordo-752 — V1 (rapporto col/senza bordo) | ×1,34 ROSSO | ×1,69 ROSSO | ×0,98 | ×1 |
| bordo-752 — braccio rosso | non giudicato | non giudicato | cade ×1,37 | **NON cade ×1,15** (soglia 1,3) |
| bordo-752 — esito · s | ROSSO · 347 | ROSSO · 356 | verde · 391 | ROSSO · 364 |

## Lettura
- Il fotogramma di gioco passa da 42-71 ms a 17 ms (il tetto di rAF): conferma la causa del giro 832.
- `lentezza-540` e `portiere-525`: stessi verdetti nei due bracci, rosso che cade sempre. Il tempo di parete di `lentezza-540` non scende (con: 585-630 s contro 521-525 s): con il fotogramma a 17 ms la sonda gioca più scena nello stesso tempo, quindi non è un risparmio di minuti. `portiere-525` invariato (1176-1280 s).
- `bordo-752`: **senza** compositing è rosso su V1 sul runner (era già così, il velo costa) e il braccio rosso non è giudicabile; **con** il compositing spento V1-V3 sono verdi, ma il braccio rosso diventa instabile (×1,37 un giro, ×1,15 l'altro): il costo che il guardiano misura sparisce, quindi non distingue più verde da rosso. Va ritarato se si adotta l'opzione.
- Non provato: i guardiani con foto (resa del compositore diversa), e un giro completo del treno. Il conto di 2 giri per braccio è piccolo.

## Proposta per il treno (non accesa da me)
Il cambio guadagna in affidabilità dei tempi (fotogrammi stabili, niente falsi rossi da carico come V1 senza compositing), non in minuti. Se lo si vuole: stesso involucro di `CPM_CHROME` nei job del treno, **dopo** (1) una corsa sui guardiani visivi con foto confrontate, (2) ritaratura del braccio rosso di `bordo-752` (a compositing spento va misurato su un altro rapporto o il rosso va provato su più giri). Voce nuova: «Provare l'involucro `--disable-gpu-compositing` sui guardiani con foto e ritarare `bordo-752`».
