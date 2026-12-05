# Rapporto giro 613 — PO-661: la firma tiene la classifica dell'anteprima (ripresa del giro 447)

Base: `main` 7.999.253 (60b96a0) · ramo `sviluppo/giro613-firma-classifica` · GAME_VERSION e `docs/governo` non toccati.
Origine: commit 160dce3d del ramo `sviluppo/giro447-firma-anteprima` (base 7.999.219), mai arrivato su main (giro 611).

## Cosa ho fatto

- Riportato il commit del giro 447 sopra main con `cherry-pick`: **nessun conflitto** (src/18, anteprima-212, misura-447 nuova).
- `node tools/build-src.mjs`: il ricomposto è **byte identico** al CARRIER-MANAGER-AV.html uscito dal cherry-pick.
- Codice invariato rispetto al 447 (causa e scelte in `docs/sviluppo/RAPPORTO-giro447.md` sul ramo 447): nella stessa lega
  la firma tiene `player.standings` e riallinea le giornate passate del calendario del club nuovo alla sua riga (V/N/P).
  Lega diversa invariata. Rosso `window.__CPM_NO_G447`.

## Misure su main attuale (`node misura-447.mjs`, corpi GLB accesi, 412×915)

| Caso | Prima (main 7.999.253) | Dopo (ramo) | Rosso `__CPM_NO_G447` |
|---|---|---|---|
| lega diversa · trasferimento · metà | 2ª 35 → 2ª 35 | uguale, tabella identica | uguale |
| lega diversa · prestito · metà | 2ª 35 → 2ª 35 | uguale, tabella identica | uguale |
| **stessa lega** · trasferimento · metà (bay) | **4ª 36 → 2ª 36** | 4ª 36 → 4ª 36, tabella identica | 4ª → 2ª, tabella diversa |
| **stessa lega** · prestito · metà (bay) | **4ª 36 → 2ª 36** | identica | 4ª → 2ª |
| lega diversa · trasferimento · inizio | 1ª 0 → 1ª 0 | uguale | uguale |
| **stessa lega** · trasferimento · inizio (bay) | **4ª → 1ª** (ordine cambiato) | identica | 4ª → 1ª |
| lega diversa · trasferimento · fine S12 | 2ª 69 → 2ª 69 | uguale | uguale |
| **stessa lega** · prestito · fine S12 (mcy) | **3ª 61 → 7ª 57** | 3ª 61 → 3ª 61, identica | 3ª 61 → 7ª 57 |

Prima: 4/8 casi coerenti. Dopo: **8/8 tabelle intere identiche**, e in tutti gli 8 il calendario del club nuovo coincide con la
sua riga (es. fine S12: calendario 33 g, 17V-10N = riga 17V-10N). Il rosso riproduce il difetto 4/4, come il main attuale.
Esempio del rosso (stessa lega, metà): anteprima `bvb:39,fra:38,rbl:37,bay:36,…` → dopo la firma `b04:42,bay:36,bsc:33,bvb:32,…`.

## Guardiani girati sul ramo

| Comando | Esito | Durata |
|---|---|---|
| `npm run anteprima-212` | ✅ verde 8/8; rosso212 1 caso diverso, rosso447 4/4 diversi | 2 min 00 s |
| `npm run test:logic` | ✅ 51 pass · 0 fail | ~3 s |
| `npm run save-compat` | ✅ 15 pass · 0 fail | — |
| `npm run career-critical` | ✅ PASS | 4 min 55 s |
| `npm run dopo-trasferimento-409` | ✅ | 59 s |

Non girati: `ci-runner.mjs giro anteprima-212` con le 17 sentinelle e gli altri guardiani della riga src/18 della MAPPA; li gira
il trenino al push su `lavoro/**`. `anteprima-212` è già nella riga src/18 e nella catena `carriera`.

## Dubbi per il PO

Restano quelli del rapporto 447 (A: verità nella stessa lega, applicata la classifica vera + calendario riallineato; B: «inizio
stagione» sintetico; C: prestito già attivo non misurato a parte), con le stesse opzioni consigliate. Nessuna voce nuova.

**Proposta di chiusura:** PO-661 chiusa con 8/8 contro 4/8, da unire col treno.
