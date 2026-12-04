# Rapporto giro 533 · PO-732 · la cronaca non si taglia col testo grande

Ramo `sviluppo/giro533-cronaca-testo-grande`, da main 65213e6 (7.999.231). GAME_VERSION non toccata.

## Causa misurata (su main, prima di toccare)

Sonda nuova `tests/visual/cronaca-testo-533.mjs`: prende dal sorgente la riga **più lunga** del repertorio della
cronaca (`BG_MATCH`, src/05: 223 righe; la più lunga con cognomi lunghi fa 134 caratteri: «⚽ Azione avvolgente:
dentro-fuori tra Castellammare e Bonaventura, il pallone taglia l'area piccola e nessuno arriva sul secondo palo!»),
la forza nel sottopancia (`data-cpm="com661"`) con `__CPM_HUD_FORCE` e misura a 360/375/412 px × 100/130/200 % del
testo (`text-size-adjust` sulla radice, come testo-grande-400), in gioco normale e da «uscito dal campo» (tasto Salta).

Su main: **6 misure tagliate su 9** in gioco normale (12 su 18 con la scena del tasto Salta). Non solo al 200%:
anche al **130%** la riga va su 4 righe e la quarta spariva. Al 200% su 375 px la riga va su **7 righe e se ne
vedevano 3** («…dentro-fuori tra Castellammare e...»). Causa: `WebkitLineClamp:3` sul testo del sottopancia (7.697).
Al 100% la riga più lunga sta in 3 righe: per questo a testo normale il difetto non c'era.

Foto (375 px, 200%): `docs/sviluppo/giro533/prima-375-200.png` (braccio rosso = comportamento di main) e
`docs/sviluppo/giro533/dopo-375-200.png`.

## Cosa cambia (solo src/15, solo grafica)

1. Il testo del sottopancia non ha più il taglio a tre righe (`display:block`, va a capo quanto serve). Il
   sottopancia resta ancorato dal basso (`bottom 11%`, o `+46px` col tasto Salta): le righe in più crescono verso
   l'ALTO, mai nella colonna delle voci sotto.
2. Tolto il taglio, al 200% su 360 px la riga saliva sopra il pannello delle statistiche (`linguette918`):
   misurato 7.610 px² (gioco) e 4.131 / 14.644 px² (col tasto Salta, 375 e 360 px). Nuova funzione
   `adattaCronaca533` (ref del testo): **solo se** il sottopancia non entra fra il fondo del pannello (+6 px) e il
   suo fondo, il corpo scende a passi del 6% fino a un pavimento del 72%; se non entra nemmeno lì resta al pavimento
   e il testo resta intero. Un ResizeObserver lo rifà quando cambiano scala o larghezza; riparte sempre dal corpo
   scritto da React, quindi è idempotente.
   Misurato: si stringe in 3 casi su 18 (360/200% gioco ×0,88 → corpo 22,9 px; 375/200% col Salta ×0,88;
   360/200% col Salta ×0,82 → 21,3 px, cioè ancora 1,64 volte il corpo normale). Negli altri 15 il corpo è quello pieno.
3. Attributo `data-cpm="com661-testo"` sul testo (per misurarlo senza selettori di stile).

Rosso: `window.__CPM_NO_G533` rimette il taglio a tre righe e spegne l'adattamento.

## Cosa NON cambia

- A testo normale (100%) zero differenze: la riga più lunga sta in 3 righe come prima (misurato 9/9 identico in
  posizione e altezza).
- Il banner centrale (modalità non sottopancia) non aveva il taglio e non è toccato.
- Posizione del sottopancia, colonna delle voci, tasto Salta, pannello: invariati.
- Nessun cambio di motore, partita o carriera; nessun campo di salvataggio.

## Guardiano

`npm run cronaca-testo-533` (verde poi rosso, ~3 min ciascuno). Riga nella MAPPA (`src/15-`), `mappa-unica` verde.

- **Verde:** 18 misure su 18 giudicate · 0 tagliate · 0 sopra voci/pannello/Salta · 0 fuori schermo · 9 scene col
  tasto Salta presente → uscita 0.
- **Rosso** (`CPM_ROSSO533=1` → `__CPM_NO_G533`): 12 tagliate su 18 (anche a 200%) → il guardiano vede, uscita 0.

Ogni misura controlla che la riga in pagina sia quella forzata e che la scala sia davvero in pagina (± 3%),
altrimenti è «non giudicata» = rosso.

## Catena (grafica + richiesti)

| controllo | esito |
|---|---|
| cronaca-testo-533 verde / rosso | ✅ / ✅ |
| test:logic | ✅ |
| design-system | ✅ |
| save-compat | ✅ 12/12 (la prima corsa è morta per CPM_CHROME mancante nel mio ambiente, rifatta) |
| griglia-mobile | ✅ 14 schermate × 5 larghezze |
| career-critical | ✅ |
| **testo-grande-400** | ✅ **VERDE**: 90 misure giudicate, nessun difetto nuovo (8 noti, 0 guariti), 452 s |
| hud-voci verde | ❌ **rosso, ma identico su main 65213e6** (provato su un worktree di main senza le mie modifiche): «banner assente · panchina assente». Misura `fmrow` e `panchina`, che in gioco fluido non esistono più (cronaca in `com661` dal 7.661, panchina tolta dalla colonna in `playing` dal 7.919). Il mio cambio non lo tocca: difetto del guardiano, preesistente. |
| hud-voci rosso | ✅ |

testo-grande-400 è verde: la madre può toglierlo dai dichiarati (non l'ho fatto io, come da mandato).
Nota: testo-grande-400 resta una lotteria sulla cronaca (misura la riga presente in quel momento); il caso
deterministico ora è cronaca-testo-533.

## Cosa resta aperto

- **hud-voci** è rosso anche su main: va riscritto per leggere `com661` invece di `fmrow` (voce da mettere in
  backlog; non l'ho fatto perché fuori ambito).
- Durante il gioco fluido la colonna delle voci è vuota (nessun elemento con altezza): la non-invasione è garantita
  dall'ancoraggio dal basso e misurata contro voci, pannello e tasto Salta; contro la panchina accesa in `playing`
  non c'è un caso reale da misurare (dal 7.919 lì non compare).
- Sul telefono vero (carattere di sistema Android) non posso confermarlo: la scala è simulata con
  `text-size-adjust`, come testo-grande-400.
