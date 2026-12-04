# Giro 546 — rilasci a mano senza tag (PO-747)

Decisione PO 04/12 11:06 (DECISIONI.md): l'ultimo rilascio si legge da `docs/governo/ULTIMO-RILASCIO.json` anche senza tag; i
rilasci a mano NON mettono tag (ogni tag `v*` fa partire android-build, che pubblica su Play). In questo giro nessun tag e' stato
creato ne' pushato; GAME_VERSION e docs/governo non sono toccati.

## Misura su main (a0c382ce, 7.999.240)

| Cosa | Prima | Dopo |
|---|---|---|
| Tag `v*` piu' alto | v7.999.220 (054a46f5, **non** nella storia di main) | invariato |
| Base del trenino (`trenino-317.mjs scegli --sha origin/main`) | tag v7.999.220, antenato comune d0d4fdd4 | commit a0c382ce «7.999.240 — …» |
| File toccati dalla base | **1.203** → **TRENO COMPLETO** a ogni push | **0** → trenino con le 17 sentinelle |
| `npm run rilascio-312` girato su main | **ROSSO, 6 controlli** (B2 «nessuna unione … in lavoro/…», a cascata «tag v7.999.241 sconosciuto») | **VERDE**, 55/55 |

Causa del rosso di rilascio-312 su main (misurata): **non e' il tag**. Lo scenario B unisce `HEAD` nel ramo lavoro finto, che parte
da `merge-base(HEAD, origin/main)`. Girato su main, HEAD = origin/main: l'unione «Already up to date» non crea nessun commit, quindi
nessuna unione da rilasciare, la decisione si ferma e il controllo del tag `v<X>` fallisce a cascata (con main a 7.999.235 il testo
era «v7.999.236 sconosciuto»). Prova: con un commit vuoto sopra main lo stesso guardiano era gia' verde (55 ✅).

## Cosa cambia

1. `tools/trenino-317.mjs` `ultimoRilascio`: se `ULTIMO-RILASCIO.json` di main dice una versione piu' alta del tag `v*` piu' alto, la
   base e' il commit di main (first-parent) che la pubblica: campo `commit_main` del file se c'e' ed e' in main, altrimenti l'ULTIMO
   commit col titolo «X — …» o «X: …» (stessa regola dei giri 505/511). Se nessun commit la porta, si torna al tag e lo si dichiara nel
   campo `come`. Regola pura esportata: `commitDaUltimo546`. Il rilascio automatico (`rilascio-vagone-312.mjs decidi`) ricalcola la
   scelta del trenino con la stessa funzione, quindi ne beneficia senza modifiche.
2. `tests/visual/rilascio-312.mjs`: il ramo di sviluppo finto ha sempre un commit suo sopra HEAD → il guardiano giudica anche da main.
3. Guardiano nuovo `npm run rilasci-546` (statico, ~3 s): A regola pura (6) · B repository finto con tag v1.0.0 e due rilasci a mano
   senza tag (4: base giusta, trenino e non completo, col tag della stessa versione vince il tag, versione senza commit dichiarata) ·
   C repository vero (base = commit di main della versione di ULTIMO-RILASCIO). Rosso `CPM_NO_G546=1` (comportamento di prima):
   4 controlli falliti, uscita 1. Riga: nella riga della MAPPA della macchina del treno (`ci-runner.mjs`).

## Cosa NON cambia

- Il rilascio automatico: decisione, versione, tag del vagone, push atomico.
- **Il recupero dei tag mancanti del giro 505 resta com'e'**: se il rilascio automatico ripartisse oggi, `tag_mancanti` conterebbe le
  versioni 7.999.221→240 di main (dopo v7.999.220) e le taggherebbe nello stesso push. Quel push lo fa il `GITHUB_TOKEN`, che per
  documentazione GitHub non fa partire altri workflow `on: push`, ma non posso confermarlo per android-build senza una prova.
  **Da decidere al PO** (vedi sotto).

## Esiti dei controlli (su questo ramo)

- `npm run rilasci-546`: VERDE (verde + rosso atteso)
- `node rilascio-312.mjs`: VERDE 55/55 (da main con le modifiche); `CPM_NO_G546=1`: ROSSO 6, come main oggi
- `node trenino-317.mjs`: VERDE · `node via-poc-338.mjs`: VERDE · `npm run deploy-326`: VERDE · `npm run mappa-unica`: VERDE
- Non girati: catene di gioco (nessun file di gioco toccato, `src/` intatto).

## Aperto

- PO: il giro 505 deve continuare a creare i tag dei rilasci a mano quando riparte il rilascio automatico? Con la decisione del 04/12
  («nessun tag dai rilasci a mano») la scelta coerente sembra spegnerlo, ma cambia il rilascio automatico e qui non l'ho toccato.
- Facoltativo per la madre: scrivere `commit_main` in ULTIMO-RILASCIO.json nei rilasci a mano non serve (la regola del titolo basta),
  e il campo `tag` del file oggi riporta un valore vecchio («v7.999.223») che non corrisponde a nessun tag: nessuno lo legge per la base.
