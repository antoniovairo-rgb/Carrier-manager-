# Rapporto giro 636 (PO-804) — il debito delle scene si salda anche quando il fischio arriva dopo l'ultimo highlight

Base: main 7.999.255 (fac5c7e). Ramo `sviluppo/giro636-debito-tempo-138`. Banco cloud, Chromium `/opt/pw-browsers/chromium`.
Il guardiano `tempo-138.mjs` è quello del giro 625 (vivaio di nomi, ramo `sviluppo/giro625-guardiani-partite-nuove`), copiato
identico e con un'aggiunta (sotto): il giro 625 non è ancora su main.

## Causa misurata
Sonda `sonda-636.mjs` (neutra, nessuno script npm la nomina): partita «T625-1» (salvataggio S12, seme 2021, braccio verde), diario
per minuto di debito/pagato/fase.

- 90': si chiude una scena → debito +22, il battito ne paga 8 → **residuo 14**.
- 91': si apre l'ultimo highlight (`hl_intro` → `hl_result`).
- 91': alla chiusura dell'highlight `handleContinue` fischia (`_fine500`: highlight esauriti e cronometro >= 90) e va in cerimonia.
  Il ramo del cronometro (src/15, `_deb138`, «il fischio aspetta che il debito sia saldato, al più fino al 97'», 7.999.138) non viene
  mai raggiunto, quindi il saldo del 96' (SALDO149) non scatta: **pagati 206 su 220**, due corse su due.

Cioè: il fischio aveva due porte e solo quella del cronometro aspettava il debito.

## Cosa cambia
`src/15-live-match.jsx`, `handleContinue`, una riga dopo `_fine500`: se il modo brain è attivo, il debito è aperto e il cronometro
è sotto il 97', la porta dell'highlight non fischia: si torna al gioco fluido (ramo già esistente per gli highlight esauriti) e il
fischio lo dà il cronometro, che paga 8 passi a battito e salda tutto al 96'. Stessa condizione di `_deb138` (anche `__CPM_NO_TEMPO138`
la spegne). Rosso dedicato **`__CPM_NO_G636`**.

Misura sulla stessa partita dopo la correzione: highlight al 91', poi 92' (14), 93' (6), 94' (0), fischio al 95', **pagati 220 su 220**.

`tests/visual/tempo-138.mjs`: con `CPM_NO_G636=1` il braccio verde gira col difetto rimesso (il guardiano deve uscire rosso).
Nessuna riga nuova nella MAPPA: `tempo-138` sta già nella riga di `src/15`.

## Cosa NON cambia
Soglie (nessuna), GAME_VERSION, docs/governo, ROSSI-DICHIARATI, il ramo del cronometro, il tetto del 97', il fischio al 93'
(recupero 202), la porta dell'highlight quando il debito è zero (fischia ancora dal 90' come prima, vedi «Voce nuova»).

## Esiti dei controlli (banco, questo ramo)
| Controllo | Esito |
|---|---|
| `npm run tempo-138` | ✅ rosso storico: fisso 154/154 (non si vede), «T625-1» 170/198 residuo 28 (si vede) · verde «T625-1» **220/220 residuo 0** |
| `CPM_NO_G636=1 npm run tempo-138` | ❌ come atteso: verde «T625-1» 206/220 residuo 14 |
| `test:logic` · `save-compat` | ✅ · ✅ 15/15 |
| `finale-202` · `recupero-202` · `minuti-202` | ✅ · ✅ (fischio 93 / rosso 90) · ✅ |
| `match-full` · `career-critical` | ✅ · ✅ |
| `match-sequence` | ✅ (4 giri a 93'; la prima corsa, in parallelo con altri due, era scaduta a 580 s e uscita «cieco»: rifatta da sola, verde) |
| `check-src` · `mappa-unica` | ✅ · ✅ |

Non girati: il gate completo (`validate-situations`), `partita-vera`, `replay`, `typing-shortcuts`, `test:vision`, il resto della
riga di `src/15`. Li giudica il trenino al push sul vagone.

## Voci nuove
- Voce nuova: la porta del fischio dopo l'ultimo highlight (`_fine500`, src/15) fischia dal 90' quando il debito è zero, mentre il
  cronometro fischia al 93' (recupero 202, 7.999.132): le partite che finiscono con un highlight dopo il 90' hanno meno recupero.
  Non misurato quante; da decidere se anche quella porta aspetta il 93'.
