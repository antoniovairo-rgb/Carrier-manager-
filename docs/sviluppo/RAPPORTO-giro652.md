# Rapporto giro 652 · PO-839 · il fallo cercato negli ultimi minuti dà sempre la punizione prima del fischio

Ramo `sviluppo/giro652-fallo-90`, da main 7.999.259 (3ec03a5). GAME_VERSION non toccata.

## Il difetto, misurato
Nato dal giro 631: `fallo-389` braccio E (partita vera) rosso con «90' fallo FUORI area → niente».

- **Partita vera, seme `Dbg389` su main** (`partite-389.mjs`): oggi i tre falli cercati (68', 81', 90') sono tutti fischiati, anche
  quello al 90'. La partita vera da sola non riproduce in modo stabile: dipende da quando si chiude la scena.
- **Scena provocata** (sonda nuova `misura-652.mjs`): partita vera dal provino, cronometro portato al minuto con `__CPM_SALTA297`,
  scena 150 «Guadagna una punizione!» riuscita con l'eroe a 75/50 (fuori area), poi «Continua».
  - 88': fallo fischiato all'89', punizione battuta al 90'. Giusto.
  - **90', 92', 94', 96': 4 su 4 la partita passa da `hl_result` a `ended` col fallo ancora in sospeso nel motore (`S.pend389`):
    nessuna punizione, nessuna battuta.**

## Causa
Il fallo cercato si fischia nel motore alla ripresa del gioco dopo la scena (`riprendi` → `_fischia389`, src/14). Due fischi finali
non lo aspettavano:
1. `handleContinue` (src/15, ramo 7.500 F4): highlight esauriti e cronometro >= 90 → fine partita subito, senza tornare al gioco.
   È il ramo che chiudeva in tutti e quattro i casi misurati (evento `fine` con `min` = minuto della scena e nessun `minVero`).
2. Il ramo del cronometro (dal 93'): controlla la fine PRIMA di `riprendi` nello stesso battito, quindi una scena chiusa al 92'
   finiva lì anche tornando al gioco fluido.

## Cosa cambia
- src/14 `_fischia389`: il fermo nato dal fallo cercato porta `f389=1` finché non è battuto.
- src/15 `_att652()`: vero se il motore ha un fallo cercato in sospeso o il suo fermo non ancora battuto. I due fischi finali
  (handleContinue e cronometro) aspettano finché è vero, al più fino al 100'. Con l'attesa, `handleContinue` torna al gioco fluido
  (stesso percorso del giro 636 col debito delle scene).
- Testimone `__CPM_G652` (attese contate, solo con `__CPM_REC`), rosso `__CPM_NO_G652`.

## Cosa NON cambia
Regola del fischio (area disegnata, giro 389/524), punto del fallo, scelta del battitore, durata del fermo, debito delle scene
(7.999.138/636), recupero (93'). Nessun salvataggio toccato. Prima del 90' il comportamento è identico (l'attesa scatta solo dove la
partita stava per finire).

## Misura dopo
`misura-652.mjs` col verde: 90' → fallo 91', battuta 92' · 92' → fallo 93', battuta 94' · 94' → fallo 95', battuta 96'; fischio
finale al 97' (il debito della scena). Col rosso: 4 su 4 come prima (finita col fallo in sospeso).

## Guardiano
`npm run fallo-652` (`fallo-652-test.mjs`), due bracci su scena provocata:
- A · fuori area 75/50 al 92': punizione per noi dal punto, battuta, poi fischio finale.
- B · in area 88/50 al 94': rigore per noi sul dischetto, battuto, poi fischio finale.

Verde **12/12** (punizione 93' battuta 94', rigore 95' battuto 96', fine 97'). Rosso `CPM_RED=1`: **8 controlli falliti** («fallo
ancora in sospeso», fine al 92' e al 94'). Righe nella MAPPA di `ci-runner.mjs` (src/14 e src/15); `mappa-unica` verde.

## Controlli girati
`node ci-runner.mjs giro fallo-652 fallo-389 validate-situations` sul codice finale: **20/20 verdi** — fallo-652 · fallo-389
(tutti i bracci, E compreso) · validate-situations **14/14, impronta 00001505** · le 17 sentinelle (mappa-unica, test:logic, save-compat,
replay, migrazione-194, design-system, tema-unico, griglia-mobile, render-3d-023, tunnel-285, home-298, web-237, career-critical,
battito-264, partita-vera, gk-dive-sync, schermate-97). `check-src` verde. Rosso di fallo-652 girato a parte (sopra).

## Cosa resta aperto
- Il seme `Dbg389` di `fallo-389` E oggi non passa più dal caso del 90': il braccio E resta dipendente da quando cadono le scene.
  Il caso finale ora lo copre in modo stabile `fallo-652`.
- Resa sul telefono: non posso confermarla, misurato solo sul banco.
- Non girate: catena `notte` e mappa intera (le fa il treno).
