# Giro 800 (PO-1032) — memoria per pagina sul runner del treno

**Esito: misurato.** Corsa GitHub Actions 48094140667 (workflow `memoria-runner-800.yml` su main, avvio a mano, `ubuntu-latest`, successo). Sonda `tests/visual/misura-780.mjs`, N = 1, 2, 3 pagine (browser nuovo per ogni N, partita vera aperta con `openMatch`, tenuta 20 s). Macchina: `free -m` dice 15.983 MB totali (≈16 GB). Il numero di core non l'ho catturato (`nproc` non è finito nel log che ho letto): non posso confermarlo.

| Pagine | Picco totale browser | Renderer (MB per processo) | GPU | Processo browser | MemAvailable minima | Crash/close | Apertura pagina |
|---|---|---|---|---|---|---|---|
| 1 | 2.431 MB | 796 · 100 · 138 | 783 | 216 | 12.250 | nessuno | 12,1 s |
| 2 | 3.852 MB | 823 · 102 · 155 · 883 · 138 | 1.108 | 226 | 12.185 | nessuno | 4,1 s + 4,9 s |
| 3 | 4.787 MB | 733 · 102 · 155 · 762 · 154 · 823 · 140 | 1.249 | 232 | 11.515 | nessuno | 4,2 / 4,9 / 4,4 s |

## Lettura (dai numeri sopra, non oltre)
- Costo per pagina: il renderer della partita sta intorno a 730-880 MB; con GPU (software) e processi di appoggio il picco totale cresce di **~1,4 GB** dalla 1ª alla 2ª pagina e di **~0,9 GB** dalla 2ª alla 3ª. Media sui tre punti: ~1,6 GB per pagina contando la base del browser.
- Con 3 pagine il runner ha ancora 11,5 GB disponibili su 16: **nessun «Target closed», nessun evento crash/close/disconnected** in nessuna delle tre corse. A questo carico la memoria non basta a spiegare cadute di pagine sul runner.
- Estrapolazione lineare, dichiarata come stima: il tetto teorico sarebbe ~8-10 pagine contemporanee prima di esaurire i 16 GB. Non l'ho misurato: oltre 3 pagine non posso confermarlo.
- Il picco arriva a 28-32 s dall'avvio della sonda (dopo l'apertura, durante la tenuta).

## Cosa NON è stato fatto
- Nessuna modifica al gioco, a GAME_VERSION, a main, a docs/governo. Nessun tag.
- Non ho misurato più di 3 pagine né il comportamento sotto carico di altri processi (guardiani che girano insieme nella stessa macchina del treno).

## Resta aperto
- Se serve un tetto vero di pagine per macchina del treno: rilanciare a mano `memoria-runner-800.yml` con `pagine` = 6-8 (stessa corsa, nessun costo di codice).

Voce nuova: «Misurare il tetto di pagine per macchina del treno (6-8 pagine, workflow memoria-runner-800 già pronto)».
