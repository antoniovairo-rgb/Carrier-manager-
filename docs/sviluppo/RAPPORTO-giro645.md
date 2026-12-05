# Rapporto giro 645 (PO-821) — il fischio arriva sempre dal cronometro, quindi il recupero c'è sempre

Base: main 7.999.258 (6df009d). Ramo `sviluppo/giro645-recupero-93`. Banco cloud, Chromium `/opt/pw-browsers/chromium`.
GAME_VERSION non toccata (rilascio automatico), docs/governo non toccato.

## Il difetto (voce nuova del giro 636)
Il fischio ha due porte in `src/15-live-match.jsx`: il cronometro (93', recupero 202, 7.999.132) e la fine dell'ultimo highlight in
`handleContinue` (`_fine500`), che fischiava già dal 90'. Il giro 636 l'ha fatta aspettare il debito delle scene; senza debito un
highlight chiuso fra il 90' e il 92' fischiava ancora da lì e la partita perdeva il recupero.

## Quante sono (misura)
Sonda `tests/visual/sonda-645.mjs` (neutra, nessuno script npm la nomina): partite vere dal salvataggio S12, autoplay seme 2021,
vivaio di nomi; legge dal registro l'evento «fine» e il testimone del cronometro.
- main 7.999.258: **0 partite su 36** fischiano dalla porta dell'highlight (nomi S645-1…25 e T625-1…11). Fischio dal cronometro in
  tutte: 93' in 29, 95' in 4, 97' in 3.
- Sul banco il difetto è quindi **latente**: gli highlight si aprono al più all'86' e quasi sempre finiscono prima del 90'. La frequenza
  sul telefono (altre velocità, altre carriere) non posso confermarla: con 0 su 36 la stima onesta è «sotto il 10% circa».

## Cosa cambia
`src/15-live-match.jsx`, `handleContinue`, una riga dopo quella del giro 636: se il cronometro è sotto il minuto del fischio (93',
o 90' col rosso `__CPM_NO_REC202`), la porta dell'highlight non fischia: si torna al gioco fluido (ramo già esistente) e fischia il
cronometro. Vale anche senza modo brain. `__CPM_NO500` (rosso di F4) continua a funzionare. Testimone `__CPM_FINE645` (porta e minuto
quando il fischio arriva dall'highlight, solo `__CPM_REC`). Rosso **`__CPM_NO_G645`**.

## Guardiano `npm run recupero-645` (nuovo, riga di src/15 nella MAPPA)
Il caso non nasce da solo, quindi si provoca: partita vera S12, debito spento in entrambi i bracci (`__CPM_NO_TEMPO138`, il caso
«senza debito»), dentro il primo highlight il minuto passa al 90' (`__CPM_SALTA297`) e l'highlight diventa l'ultimo
(`__CPM_SET_NUMHL(1)`).
- Verde: highlight al 90', poi gioco fluido 91'-92', **fischio dal cronometro al 93'**.
- Rosso (`__CPM_NO_G645`): **fischio dall'highlight al 90'**.

## Esiti dei controlli (banco, questo ramo)
| Controllo | Esito |
|---|---|
| `recupero-645` | ✅ verde 93' / rosso 90' |
| `tempo-138` | ✅ verde «T625-1» 220/220 residuo 0, rosso visto |
| `recupero-202` · `finale-202` · `minuti-202` | ✅ · ✅ · ✅ |
| `match-full` | ✅ |
| `test:logic` · `save-compat` · `career-critical` | ✅ 51/51 · ✅ 15/15 · ✅ |
| `check-src` · `mappa-unica` | ✅ · ✅ |

Non girati: gate completo (`validate-situations`), `partita-vera`, `replay`, `typing-shortcuts`, `test:vision`, il resto della riga
di `src/15`. Li giudica il trenino al push sul vagone.

## Voci nuove
Nessuna.
