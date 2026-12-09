# Giro 847 (PO-1080) — involucro `--disable-gpu-compositing` sui guardiani con foto, e ritaratura di bordo-752

Ramo `sviluppo/giro847-involucro-foto` (base: main + giro 840). Non tocco `src/`, `GAME_VERSION`, `harness.mjs`, main né `docs/governo`. Niente acceso sul treno.

## Cosa ho fatto
- Workflow `involucro-847.yml` (solo avvio a mano; il trigger al push, servito alle prime corse, è tolto). Stesso involucro del giro 840 (`exec chrome --disable-gpu-compositing "$@"` in `CPM_CHROME`), un runner `ubuntu-latest` per ogni guardiano e braccio.
- Corsa 1 (8/12, run 48182166014): 10 guardiani con foto, senza e con involucro, 1 giro per braccio; più bordo-752 con involucro e strozzatura della CPU (×1, ×3, ×6), 3 giri ciascuna.
- Corsa 2 (run 48189411583): ripetuti i tre guardiani che avevano cambiato esito (box-fischio-169, pallone-278, pullman-204) e bordo-752 senza/con, 3 giri per braccio, con il nuovo costo per fotogramma.
- Corsa 3 (run 48191113886): conferma di bordo-752 ritarato, **come lo gioca il treno** (`CPM_CHROME` normale, nessun involucro), 5 giri.

## 1. Guardiani con foto: l'involucro NON cambia i verdetti in modo sistematico
| guardiano | senza #1 | con #1 | senza #2 | con #2 |
|---|---|---|---|---|
| schermate-97, tunnel-285, pallino-278, stadi-064, colori, guardalinee-222 | verde | verde | — | — |
| box-fischio-169 | verde | **rosso** (causa non registrata) | **rosso** | verde |
| pallone-278 | verde | **rosso** (`alone` 0,66 in verde-hl0, soglia 0,45) | **rosso** (`alone` 0,57 in verde-partita, soglia 0,45) | verde |
| pullman-204 | verde | **rosso** (pantaloncini sat 0,187 lum 0,875 contro 0,028 / 0,984) | verde | verde |
| pelle-240 | **rosso** (reso 185,131,101 · ritratto 216,170,136 → 14,4) | **rosso** (183,131,104 → 14,5) | — | — |

Letture:
- Rossi per braccio sulle 13 corse di ciascuno: senza 3, con 4. Gli stessi guardiani falliscono in un braccio e passano nell'altro **a giri diversi**: box-fischio-169 e pallone-278 sono rossi «con» al primo giro e rossi «senza» al secondo. Non vedo un effetto dell'involucro sul verdetto; vedo guardiani instabili sul runner, nei due modi (pallone-278 sull'`alone`, anche col velo di partita; pullman-204 una volta sola).
- `pelle-240` è rosso con lo stesso scarto nei due bracci (14,4 contro 14,5): non dipende dall'involucro (è il PO-782, già aperto).
- Dentro `pallone-278` il braccio «con» al primo giro mostra anche un ingresso molto diverso (83 px contro 201 px del «senza»): è il momento della scena, non la resa; non lo prendo come prova di una differenza di resa.
- **Non fatto:** il confronto pixel a pixel delle foto fra i due bracci. Gli artifact di Actions non si scaricano da questa sessione (la rete dell'ambiente blocca il dominio dei download) e ho letto solo i numeri che i guardiani stampano. Per `box-fischio-169` «con» al primo giro non ho il motivo del rosso (il passo del workflow non salvava l'uscita completa): al secondo giro l'ho salvata, ma il rosso è capitato nel braccio «senza» e la coda salvata non mostra la riga che ha fallito. **Non posso confermare** la causa di quei due rossi.
- Minuti: i tempi di parete non mostrano un risparmio (es. guardalinee-222 291 contro 294 s, tunnel-285 297 contro 267 s, pelle-240 508 contro 928 s ma con un solo giro e carico del runner diverso).

## 2. bordo-752: perché il rosso era instabile e cosa cambia
Misure del braccio rosso (`__CPM_NO_G752`, soglia: deve superare ×1,3) col compositing spento e il fotogramma come misura:
- giri 840: ×1,37 e ×1,15; corsa 1 con strozzatura ×1 (nessuna): ×1,29 · ×1,37 · ×1,21; ×3: ×1,22 · ×1,32 · ×1,17; ×6: ×1,11 · ×1,08 · ×1,15; corsa 2 (×1): ×1,5 · ×1,44 · ×1,36. Cade in 6 casi su 14.
- La strozzatura (rallentare il processo principale per portare il fotogramma sopra i 16,7 ms) **non aiuta**: il costo del velo è quasi costante in valore assoluto (+9-13 ms) mentre il fotogramma di base cresce, quindi il rapporto scende. Il codice resta nel guardiano (`BORDO752_STROZZA`, spento di default) solo come traccia; non lo uso.
- Senza involucro sul runner bordo-752 è ingiudicabile: fotogramma 107-390 ms, V1 ×1,08 / ×1,28 / ×1,53 e il braccio rosso «NON GIUDICATO» (tratti giudicabili 5+0), tre giri su tre.
- Causa del rosso instabile: il fotogramma che il guardiano misura è un intervallo di rAF, tappato a 16,7 ms: il costo extra del velo si legge solo quando supera il tetto.

**Ritaratura** (`tests/visual/bordo-752.mjs`): si giudica il **costo per fotogramma**, cioè il tempo di CPU di tutti i processi del browser (CDP `SystemInfo.getProcessInfo`) diviso per i fotogrammi disegnati nei soli pezzetti da 0,5 s di gioco fluido senza highlight né strascico; rapporto a coppie come prima. **Le soglie sono quelle di prima** (V1 ≤ 1,15, rosso > 1,3), non abbassate; il rapporto sul fotogramma resta stampato come informazione. Il browser del guardiano parte con `--disable-gpu-compositing` da sé (l'argomento passa da `launchBrowser`), quindi il treno non cambia niente: il guardiano è autosufficiente. `BORDO752_VECCHIO=1` torna a browser e rapporto di prima.

Numeri scelti **prima** di giudicare: la misura è nata sui dati della corsa 2 (3 giri, rapporto sul costo: verde 1,01-1,10, rosso 1,41-1,56); le soglie non sono state ritoccate. Conferma (corsa 3, 5 giri, treno-like, senza involucro esterno):

| giro | V1 verde (soglia ≤ 1,15) | rosso (soglia > 1,3) | fotogramma base | esito |
|---|---|---|---|---|
| 1 | ×1,05 | ×1,42 | 19-21 ms | verde |
| 2 | ×1,03 | ×1,53 | 19 ms | verde |
| 3 | ×1,01 | ×1,41 | 16,7 ms | verde |
| 4 | ×1,01 | ×1,46 | 16,7 ms | verde |
| 5 | ×1,03 | ×1,42 | 16,7 ms | verde |

5 su 5, margine più stretto sul rosso ×1,41 contro 1,3 (+0,11). **Cosa NON posso confermare:** la stabilità oltre 5 giri sul runner, né la tenuta su macchine più lente di quelle viste (dove il rapporto sul costo si comprime, base 26 ms → ×1,36-1,41 nel peggiore dei casi osservato). In locale (4 core, parallelo) una prova a un braccio ha dato cpuFr coerente con il fotogramma.

## Cosa non cambia
`src/`, `harness.mjs`, gli altri guardiani, il treno, le soglie. Nessun guardiano nuovo: `bordo-752` ha già la sua riga nella MAPPA (verde + rosso `__CPM_NO_G752` invariati).

## Proposta (non accesa da me)
- **Involucro sul treno: non conviene.** Non risparmia minuti (giro 840 e questa corsa) e sui guardiani con foto non migliora né peggiora in modo misurabile; i rossi instabili di `pallone-278` (`alone`) e `box-fischio-169` restano da curare per conto loro. Voce nuova: «`pallone-278`: soglia `alone` instabile sul runner (0,57 e 0,66 contro 0,45, in entrambi i modi)».
- `bordo-752` ritarato: se si vuole, entra nel prossimo rilascio così com'è (solo script di guardiano).

## Controlli
Corse 1-3 sul runner (sopra). In locale: `node --check` e una prova a un braccio. Non ho girato `mappa-unica` né `npm run ci`: ho toccato solo uno script di guardiano e un workflow a mano (nessun `src/`).
