# Giro 516 — presentatori del galà spariti (PO-737, urgente)

Base: `main` 7.999.226 (`0222250`). Ramo: `sviluppo/giro516-gala-presentatori`. Non toccati: `GAME_VERSION`, `main`, `docs/governo`.

## 1. Difetto e riproduzione

Foto PO `docs/collaudo-po/226-gala-presentatori-spariti.webp`: ai lati del podio, al posto dei presentatori, sagome verticali sottili e
sfrangiate. **Riprodotto sul banco al primo colpo** (corpi accesi, 412x915, `apriGala()` → «Apri la busta», sonda `tests/visual/sonda-516.mjs`).

## 2. Attribuzione (bracci)

| Braccio | Presentatori |
|---|---|
| ramo (= main 7.999.226) | a lame |
| `__CPM_NO_G508C` | a lame |
| `__CPM_NO_TESTE496` | a lame |
| `__CPM_NO_G508` + `__CPM_NO_G508B` + `__CPM_NO_G508C` + `__CPM_NO_G499` | a lame |
| albero della **7.999.225** (`4fdd468`) | a lame |
| ramo con i due GLB degli attori **di prima del giro 403** (serviti dalla sonda, `OLDGLB`) | **sani** |

Le quattro ipotesi della consegna (C1 `_nasc508`, M2 `rilascia470`, C2 `_lento508`, folla 499) sono **escluse**: il difetto c'è con
tutte spente e c'è già sulla 225. Nasce dal **giro 403** (`8aa428e`, 26/11, trame dei GLB in WebP con glTF-Transform), non dalla 226.
Non ho misurato quando il PO l'abbia visto la prima volta: posso dire solo che dal 403 in poi il banco lo riproduce.

## 3. Causa misurata

Il 403 ha riscritto `actor-presenter.glb` e `actor-presenter-f.glb` (e `actor-journalist.glb`) con glTF-Transform, che **interfoglia** i
vertici: posizione, normale, colore, uv, indici delle ossa (uint16) e pesi nello stesso blocco, passo 72 byte (prima: un blocco per
attributo). Geometria, scheletro e matrici inverse sono identici (confronto del JSON dei due file).

`sviluppoColore178` (src/11), al primo disegno di ogni scena che la usa (galà compreso), converte in lineare i colori per vertice con
`for(i<A.array.length) a[i]=f(a[i])`. Su un attributo interfogliato `A.array` è **l'array intero**: la conversione sRGB→lineare passava
anche su posizioni, normali e — lette come float — sugli indici delle ossa. Misura (vertici dopo la pelle, `SkinnedMesh.boneTransform`):

| | vertici rotti (indice d'osso fuori dallo scheletro) | alto | largo |
|---|---|---|---|
| prima (rosso `__CPM_NO_G516`) | 1.610 / 4.444 · 1.926 / 4.327 | 3,96 · 3,73 m | 1,41 · 1,11 m |
| dopo | 0 · 0 | 1,81 · 1,82 m | 0,54 · 0,66 m |
| GLB di prima del 403 | 0 · 0 | 1,81 · 1,82 m | 0,54 · 0,66 m |

Gli unici GLB del gioco con colore per vertice interfogliato sono i tre attori. Il giornalista (`actor-journalist.glb`) vive
nell'intervista (`InterviewStage3D`), che **non** chiama `sviluppoColore178`: lì il difetto non si forma (letto nel codice, non fotografato).

## 4. Correzione

- **src/11 `sviluppoColore178`**: su un attributo colore interfogliato (`isInterleavedBufferAttribute`, dati Float32) si convertono solo
  le componenti del colore, vertice per vertice (`getX..W`/`setX..W`), e si marca `A.data.needsUpdate`. Il ramo non interfogliato resta
  identico. Testimone solo banco `__CPM_G516.interfogliati`. Rosso `__CPM_NO_G516` = il ciclo di prima.
- **src/16**: `misura516(root)` (taglia di un corpo scheletrato sui vertici dopo la pelle) e il testimone `__CPM_PRES516` nel galà (solo banco).

Colori: differenza media fra la foto corretta e quella coi GLB di prima del 403 di 4,8 (presentatore) e 8,8 (presentatrice) su 255,
massima 56 — trame WebP, coriandoli e fase dell'animazione; non ho separato i tre contributi.

## 5. Guardiano

`npm run gala-presentatori-516` (~15 s, due bracci nella stessa corsa): verde = entrambi presenti, 0 vertici rotti, alti 1,60-1,95 m,
larghi < 1,1 m, almeno un colore interfogliato convertito, 0 errori di pagina; rosso `__CPM_NO_G516` deve vedere vertici rotti o un
riquadro oltre 2,2 m. Righe nella MAPPA: src/16 (richiesta) e src/1[17] (la correzione vive in src/11). `mappa-unica` verde.

## 6. Catena del giro (banco, build del ramo)

| Guardiano | Esito |
|---|---|
| gala-presentatori-516 | ✅ verde + rosso visto |
| gala-3d | ✅ |
| cerimonie-192 | ✅ A·B·C·D |
| serata-261 | ✅ (rosso cade su A, B, C) |
| memoria-275 | ✅ 3 corse da solo (vedi sotto) |
| teste-470 | ✅ (tutti i bracci, volto-478 verde + rosso) |
| pelle-240 | ✅ verde e rosso visto |
| spalle-146 | ❌ «verde con rilievi» — **anche su main 7.999.226** nella stessa corsa: rilievi al filo delle soglie (highlight −0,429/−0,426 contro −0,43; panchina nuca 0,006/0,005 contro 0,005), scene che non usano i GLB degli attori. Preesistente, non toccato. |
| test:logic | ✅ |
| save-compat | ✅ 12/12 |

**memoria-275**: due corse rosse («scene err · renderer err»: il conteggio CDP dei prototipi è fallito sulle ultime tre voci) mentre
girava insieme ad altre tre pagine pesanti; nella stessa tornata main era verde. Da solo: verde (copia con l'errore stampato: verde; il
guardiano com'è: verde). Il «err» è un'eccezione del conteggio, non un numero di scene; la correzione tocca solo i colori di tre GLB che
memoria-275 non carica. Lo dichiaro instabile sotto carico, non riparato.

## 7. Giro 515

Il ramo `sviluppo/giro515-volti-neri` **non è su GitHub** al momento di questo giro (`git ls-remote`): non ho potuto confrontarlo.
Le teste nere riguardano i corpi CGTrader, che non hanno colori per vertice interfogliati: per costruzione questa correzione non le tocca
e non le ripara. Non posso confermare che le due cause siano diverse senza la misura del 515.

## 8. Non verificato

- **Telefono vero**: niente; solo banco.
- La nota di PO «Liga Anatolica / Giovane dell'anno»: ho riprodotto col premio «Trofeo d'oro» del salvataggio del guardiano gala-3d;
  i presentatori e il loro caricamento sono gli stessi per ogni premio.

## 9. Foto

`docs/collaudo-po/516-gala-presentatori-prima.webp` (rosso `__CPM_NO_G516`) e `516-gala-presentatori-dopo.webp`, 824x1360, ritagliate
sopra il riquadro col nome e la figurina.
