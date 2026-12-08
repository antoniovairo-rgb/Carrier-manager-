# Giro 803 (PO-1049) — tetto di pagine sulle macchine GitHub

Misura a mano del workflow `memoria-runner-800` su `main`, runner `ubuntu-latest`,
run **48095781636** (esito: success). Nessuna modifica al codice, nessun tag.

Fonte: log del job (`gh run view --log`). L'artefatto `m780` non è stato scaricato
perché il proxy dell'ambiente nega il dominio di download degli artefatti.

## Macchina
- Memoria totale 15.700 MB (`free -m`), con 9.894 MB disponibili all'avvio.

## Risultati (una corsa per N, browser nuovo ogni volta, tenuta 20 s)

| Pagine N | Picco browser (MB) | Memoria disponibile minima (MB) | Pagine aperte senza errore |
|---:|---:|---:|---:|
| 1 | 2.460 | 11.780 | 1/1 |
| 2 | 4.038 | 11.794 | 2/2 |
| 3 | 5.084 | 11.086 | 3/3 |
| 4 | 7.446 | 9.082 | 4/4 |
| 5 | 9.166 | 7.646 | 5/5 |
| 6 | 10.567 | 6.687 | 6/6 |
| 7 | 11.478 | 6.087 | 7/7 |
| 8 | 13.026 | 4.871 | 8/8 |

- Incremento medio per pagina: circa 1,5 GB tra N=1 e N=8 (2.460 → 13.026 MB in 7 passi, circa 1,5 GB a passo).
- Su ogni corsa nessun evento `crash`/`close`/`disconnected` (campo `eventi` vuoto).

## Lettura
- Confermato il dato del giro 800: 1, 2 e 3 pagine danno 2,4 / 3,9 / 4,8 GB (qui 2,46 / 4,04 / 5,08 GB, stessa scala).
- Con 8 pagine il picco del browser sale a **13,0 GB** e la memoria disponibile scende a **4,9 GB**: il runner da 16 GB regge, ma il margine si restringe man mano che si aggiungono pagine.
- Il tetto pratico, su questa misura, è dove la memoria disponibile minima scende sotto la soglia di sicurezza che il PO deciderà. Il valore di soglia non è stato fissato in questo giro: non è una misura, è una scelta.
- Oltre N=8 non è stato misurato: non posso dire dove cade il tetto reale (il dato disponibile non lo mostra).

## Limiti della misura
- Una sola corsa per N: la variabilità fra run non è nota.
- `totaleMB` è la somma della memoria dell'albero di processi del browser; `disp` è MemAvailable del sistema (campionato ogni 2 s, `misura-780.mjs`).
- Il runner è condiviso e la memoria di sistema può cambiare fra run.
