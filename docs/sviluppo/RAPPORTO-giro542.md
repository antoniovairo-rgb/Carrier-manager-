# Rapporto giro 542 — PO-529 «il browser del banco non parla con Google»

Ramo `sviluppo/giro542-privacy-banco`, da `main` (35dda76, 7.999.237). Giro di **controlli**: nessuna riga di `src/`,
`CARRIER-MANAGER-AV.html`, `GAME_VERSION`, `docs/governo` o `ROSSI-DICHIARATI` è cambiata.

Voce: PO-529 (decisione PO 18/11 17:15: «Spegnerlo» con le opzioni di lancio, verificando che i controlli restino uguali).
Il giro 394 aveva già fatto il lavoro (ramo `sviluppo/giro394-privacy-banco`, mai arrivato su main). Qui **non** ho unito quel
ramo: ho rimisurato su main e riportato solo le opzioni di lancio, con i nomi del giro 542.

## 1. Misura su main (prima di toccare)

Strumento: NetLog di Chromium (`--log-net-log`, vede anche il processo browser) confrontato con le richieste della pagina
(`page.on('request')`). Un host del NetLog che la pagina non ha chiesto, tolto il loopback, è un host **del browser**.
Sonda: `tests/visual/misura-542.mjs` (provino aperto con `openMatch` + N secondi di partita), braccio di misura condiviso
`tests/visual/lib/rete-542.mjs`.

⚠️ Nella sessione cloud `/opt/pw-browsers/chromium` è uno script dell'immagine che, sui lanci headless, devia già da sé GCM e
aggiornamenti. Il treno su GitHub usa il Chromium di Playwright senza quello script: per misurare quello si chiede il Chromium
«come distribuito» con `CHROMIUM_FULL_AS_SHIPPED=1` (variabile letta solo da quello script).

| Browser · opzioni | Partita | Host del gioco | Host del **browser** |
|---|---|---|---|
| Chromium «come distribuito» · opzioni di main | 60 s | localhost · cdnjs.cloudflare.com · cdn.jsdelivr.net (intercettate) | **content-autofill.googleapis.com** ×10 |
| Chromium «come distribuito» · opzioni di main | 300 s | idem | **content-autofill.googleapis.com** ×10 |
| Chromium con lo script dell'immagine · opzioni di main | 60 s | idem | nessuno |
| Chromium «come distribuito» · **opzioni 542** | 60 s | idem | **nessuno** |

`content-autofill.googleapis.com` è il riempimento automatico dei moduli: parte quando la sonda scrive il nome in «Nuova carriera».
Playwright mette già `--disable-background-networking`, che non lo copre.

**mtalk.google.com: non riprodotto.** In 5 minuti di partita non compare, come già nel giro 394. Non posso confermare perché i giri
187/237 lo vedessero dal proxy. Le opzioni 542 lo spengono comunque alla sorgente (`--gcm-*`), ma la prova del rosso del guardiano
poggia sull'unico servizio visto oggi, il riempimento automatico.

## 2. Cosa cambia

- **nuovo** `tests/visual/lib/privacy-542.mjs`: `ARGS_PRIVACY_542` + `conPrivacy542(opts)`. Ogni servizio del browser va a un
  indirizzo locale chiuso (`https://127.0.0.1:9`): `--autofill-server-url` (misurato), `--gcm-mcs-endpoint` (mtalk),
  `--gcm-checkin-url`, `--gcm-registration-url`, `--component-updater=url-source=…`, più `--disable-component-update`,
  `--disable-background-networking`, `--disable-domain-reliability`, `--disable-client-side-phishing-detection`,
  `--safebrowsing-disable-auto-update`, `--no-pings`, `--disable-sync`, `--no-first-run`, `--metrics-recording-only`.
  **Niente `--disable-features`**: Chromium obbedisce solo all'ultimo e cancellerebbe la lista che Playwright mette per conto suo.
  Non duplica un'opzione già presente. `CPM_NO_G542=1` (o `__CPM_NO_G542=1`) = opzioni di main.
- `tests/visual/lib/harness.mjs` · `launchBrowser`: **un solo blocco** (import + firma con argomenti facoltativi
  `{ args, privacy542 }` + una riga). Senza argomenti = lancio di sempre + opzioni 542; nessun chiamante passava argomenti
  (verificato con grep). Hunk piccolo apposta, per non scontrarsi col giro 541.
- **27 lanci diretti** `chromium.launch(X)` → `chromium.launch(conPrivacy542(X))` + import (stesso elenco del giro 394, applicato
  su main senza conflitti, `node --check` verde su tutti): `tests/visual/{clip-180-foto, provino-schermate, run-3d-validation,
  run-force-all, prova-area-213, memoria-275, proposte-242-foto, run-golden}` · `tests/codex/{apertura-gpu, video-fluidita-3d,
  creazione-naturale-pilot, rilievi-27b-replay, fluidita-3d, salti-naturali, rilievi-26-27-census, apertura-dist,
  goleade-credibilita, conduzione-bracci}` · `tests/character-lab/hyper-{full,lineup,hero}-smoke` · `tools/{validate-dist,
  gen-pwa-icons}` · `tools/avatar-build/{shot, shot2, shoth, shoti}`.

**Cosa NON cambia:** gioco, versione, opzioni di disegno/GPU di ogni lancio, lista `--disable-features` di Playwright.

## 3. Controlli prima/dopo (stesso build, «prima» = `CPM_NO_G542=1`, cioè le opzioni di main)

| Controllo | Prima | Dopo |
|---|---|---|
| `save-compat` (launchBrowser) | 12 pass · 0 fail ✅ | 12 pass · 0 fail ✅ |
| `tools/validate-dist.mjs` (lancio diretto, dist offline) | ✅ DIST OFFLINE FUNZIONANTE | ✅ DIST OFFLINE FUNZIONANTE |
| `tocco-213` (verde + rosso) | ✅ verde, rosso bocciato | ✅ verde, rosso bocciato |
| `test:logic` (senza browser) | 51/51 | 51/51 |
| `match-speed` | ❌ (1× misurato 2423 ms) | ❌ (1× misurato 1836 ms) |

`match-speed` è rosso **in entrambi i bracci** con lo stesso motivo («le tre velocità non sono distinte»): rosso preesistente, non
causato da questo giro. Il guardiano si aspetta 900 ms/minuto, mentre CLAUDE.md dichiara `MATCH_TICK_MS` 1700; in più i due bracci
giravano in parallelo sulla stessa macchina. Lo segnalo, non l'ho toccato.

## 4. Guardiano `npm run privacy-542`

`tests/visual/privacy-542.mjs` (~95 s): due bracci sulla stessa sonda (provino + 25 s di partita, `CPM_SEC542` per allungare),
Chromium «come distribuito».

- verde: `launchBrowser()` con le opzioni 542 → **0 host del browser** (misurato);
- rosso dentro il guardiano: `launchBrowser({ privacy542:false })` → **content-autofill.googleapis.com ×10**; se non vedesse nulla
  il guardiano sarebbe cieco ed esce rosso;
- `CPM_NO_G542=1` → anche il verde con le opzioni di main → **esce rosso** (misurato: «braccio verde: 1 host del browser
  (content-autofill.googleapis.com)», exit 1);
- «non giudicato» (NetLog vuoto o partita non raggiunta) = rosso.

MAPPA: nella riga esistente della macchina del treno in `ci-runner.mjs` (espressione allargata a `tests/visual/(lib/)?(privacy|rete)-542.mjs`,
lista `privacy-542`). `npm run mappa-unica` verde. ⚠️ `lib/harness.mjs` non ha una riga: un vagone che lo tocca fa girare il treno
completo (regola del giro 317), ed è giusto, perché le opzioni di lancio valgono per tutti i guardiani.

## 5. Cosa resta aperto

- mtalk non riprodotto (vedi §1): spento alla sorgente, ma senza prova del rosso propria.
- Con la headless shell (Playwright senza `CPM_CHROME`) il braccio rosso è cieco e il guardiano esce rosso: è voluto (mai un verde a
  vuoto); sul treno `CPM_CHROME` è il Chromium completo.
- Non ho girato la catena completa né le sentinelle (`ci-runner giro`): il giro tocca `lib/harness.mjs`, quindi il treno completo del
  vagone le giudicherà.
- Il ramo del giro 394 resta da cancellare: il suo contenuto è riportato qui.
