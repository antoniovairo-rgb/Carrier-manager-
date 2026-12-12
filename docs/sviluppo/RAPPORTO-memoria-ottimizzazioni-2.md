# Rapporto: altre ottimizzazioni della memoria (12/12/2026, sera)

Richiesta di Antonio (12/12 16:31): «Rilascia, trova altre ottimizzazioni per abbassare la memoria. Lascia a 48».
Ramo `claude/memoria-ottimizzazioni-2`, sopra `claude/project-thread-18dzqp` (maglie + figurine). Modello: Opus. Numero di giro: da assegnare dal treno.

## Cosa ho misurato (istantanea dell'heap all'avvio della 3ª partita, tolti gli agganci)
Tele 512x512 vive, per chi le tiene (`CPM_BERSAGLIO` in `lib/heap-buffers.mjs`):
| chi | tele |
|---|---|
| `TESTE470.rit` (teste delle figurine in cache, tetto 48 voluto) | 41 |
| scena della partita in corso (`_V520`) | 36 |
| caricatore lento delle texture della partita in corso (`_done16`) | 26 |
| cache maglie della partita in corso | 13 |
| fondi maglia (`_hyperShirtBase74`), maschere, calzettoni | 11 |
Le +40 tele fra 1ª e 3ª partita sono quindi le teste in cache: **nessun'altra perdita fra una partita e l'altra.**

Buffer grandi (>= 64 KB) per chi li tiene: teste in cache 66,6 MB (voluto; ~40 MB sono 6 figurine lette e in attesa di cottura,
transitorie) · mappe maglia per geometria (`_shirtGeoMapCache` 21,8 + `_lisce581` 12,6 MB, costo fisso, non cresce) ·
**file GLB interi tenuti dai modelli in cache: 10,4 MB** · resto sotto 4 MB.

## Cosa cambia
- src/11 (`loadGLB`): appena caricato, il modello in cache non tiene piu' il suo lettore (`g.parser`), che conservava il file GLB intero, il
  json e la cache del lettore. Nessuno lo usa dopo il caricamento (cercato in src/ e nelle sonde). Rosso `__CPM_NO_GLBP`.
- `memoria-275.mjs`: conta i modelli in cache che tengono ancora il file; il guardiano pretende 0. `npm run memoria-275:rossoglb`.
- `lib/heap-buffers.mjs`: `CPM_BERSAGLIO` per cercare chi tiene un altro tipo di nodo (es. una tela). `lib/heap-retainers.mjs`: `CPM_NATIVI`.

## Numeri (2 partite, guardiano)
- `npm run memoria-275`: ✅ PASS — modelli GLB 28, col file 0 · heap dopo GC 329 MB.
- `npm run memoria-275:rossoglb`: ✅ ROSSO come atteso — modelli GLB 28, col file 28 · heap 352 MB.
- Risparmio: ~10 MB sicuri (misurati sull'istantanea). La differenza di heap fra i due bracci (−23 MB) e' dentro il rumore: fra due corse
  l'avvio della 1ª varia gia' di ~30 MB (291 contro 323), quindi non lo dichiaro.

## Cosa resta (non toccato, da decidere)
- Mappe maglia per geometria (~34 MB fissi): si potrebbero calcolare a 512 invece che a 1024 (circa −25 MB), ma cambia la resa delle
  strisce (giri 25/61): serve una prova a occhio, non l'ho fatto.
- Teste in cache: restano a 48 come hai deciso.
- Catena completa non girata in sessione (risparmio crediti): la fa il treno.
