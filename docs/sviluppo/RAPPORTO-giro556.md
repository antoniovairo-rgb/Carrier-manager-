# Rapporto giro 556 — PO-743: macchie verde oliva sui volti 3D

Ramo `sviluppo/giro556-macchie-volti` da main (7.999.242), poi allineato a main 7.999.244 (giri 534 e 548). GAME_VERSION e
`docs/governo` non toccati.

## Esito in breve

- **Il difetto c'era ed è misurato** (ritiro di giorno, corpi accesi, primi piani del testimone 240/532 con lo stesso ritaglio del
  ritratto): su 4 volti fotografati, **0,6-18 % dei pixel della pelle** sono «macchiati» (tinta girata di oltre 10° verso il giallo-verde
  e luce L* più bassa di oltre 10 rispetto al ritratto, sugli stessi pixel). Le macchie stanno sulle **ali del naso** e nella **piega
  delle palpebre / sotto le sopracciglia**.
- **Dopo la correzione: 0 % su tutti i volti** (ritiro di giorno, tre corse) e 0 % in partita di notte.
- **Partita di notte: l'oliva non c'era nemmeno prima** (0 % nei due bracci, 4 volti): lì il prato del terreno è scuro. Le ali del
  naso restano un po' più scure del ritratto anche di notte, ma grigio-brune, non verdi.
- Foto prima/dopo, senza nomi: `docs/collaudo-po/556-macchie-prima-dopo-ritiro-giorno.png` (colonne: ritratto · prima · dopo).

## Causa misurata (sonda `tests/visual/sonda-556.mjs`)

1. Il materiale della testa cotta ha **solo la trama** (nessuna normal map, ao, emissiva): non è la trama.
2. Il ritratto ridisegnato senza luci sugli stessi pixel (testimone `_rif532`) **non ha macchie**: non è la cottura né la chioma `cov8`.
3. La geometria della testa cotta ha le stesse facce della sorgente (1-2 triangoli girati su 3211): non sono normali rovesciate.
4. Le luci del ritiro di giorno: emisfero cielo `d8ecff` / **terreno `4f8038` (verde prato)** 0,85 + due direzionali. Mettendo dalla
   sonda il colore del terreno uguale al cielo **le macchie spariscono** (foto della sonda). In partita il terreno è `pal.grassA`.

Quindi: le zone della pelle che il sole non prende (ali del naso, piega delle palpebre, rivolte in basso) sono illuminate quasi solo
dal lato «terreno» dell'emisfero, verde; sulla pelle cotta (il ritratto, che ha già le sue ombre) diventano verde oliva.

## Cosa cambia

- `src/16-scene-3d-cerimonie.jsx`, `_materiale470` (shader della testa cotta): sulla **sola pelle** (fuori dalla chioma cotta `cov8`,
  la stessa maschera dei giri 496/532) il colore del terreno dell'emisfero diventa **grigio della stessa luminanza**. La luce del
  cielo, le direzionali, la speculare e la chioma non cambiano. Interruttore condiviso `_U556` (la sonda lo commuta sulla stessa
  pagina per il confronto A/B).
- Togliere il verde dal terreno sposta la tinta di TUTTO il viso (il terreno illumina un po' tutte le facce, e D532 era tarato con
  quel verde): misurato con `misura-532` sui due bracci, il ritiro di giorno passava da dE 4,7 a 8,4 (tinta ~5° verso il rosa).
  Ho ritarato il fattore **D532** con il rapporto off/on misurato (mediana per canale in luce lineare, 10-11 teste):
  - ritiro di giorno 0,770/0,731/0,739 → **0,732/0,767/0,656** (dE torna 5,2)
  - partita notte 0,947/0,970/0,964 → **0,926/0,970/0,935** · partita giorno 0,985/0,924/0,958 → **0,964/0,917/0,923**
  - ritiro al tramonto e di notte: scarto piccolo (dE 4,1 → 4,4 · 4,0 → 4,4), **non ritarati**; partita al tramonto **non ritarata**
    (la misura ha preso un volto solo: non posso confermare il fattore).
- Rosso `window.__CPM_NO_G556`: shader e D532 di prima, byte per byte nel comportamento.
- Unione con main 7.999.244: conflitti solo nella MAPPA di `ci-runner.mjs` e in `package.json` (righe nuove di 534/547 accanto a
  quella di 556), risolti tenendo entrambe.
- `tests/visual/misura-532.mjs`: le foto si raccolgono su tutte le passate, un volto una volta (in partita una passata ne fotografava
  uno solo e la prima poteva andare a vuoto). Le medie non cambiano.

Tentativi scartati (tutti misurati con la sonda A/B sulla stessa pagina, scritti qui perché non si rifacciano):
tinta della normale orizzontale su tutte le facce o solo su quelle rivolte in basso (toglie l'oliva ma il viso vira di 4-5° verso il
rosa); soglia più stretta sulle normali (resta l'oliva sulle guance in ombra); tetto della tinta d'uscita rispetto al ritratto su verde
o blu (vira tutto il viso di 8°, oppure non tocca le macchie).

## Cosa NON cambia

- Corpo, collo, capelli, riccioli, nodo, teste non cotte (il pacchetto): stesso materiale di prima.
- RESA240, ESP240, SCURA433, le luci delle scene: invariati. Soglie di altri guardiani: invariate.
- Nessuna logica di partita o carriera: modifica di sola resa delle teste cotte.

## Guardiano

`npm run macchie-556` (~6 min, corpi accesi), verde e rosso nello stesso comando, riga nella MAPPA `src/16-`:
- R ritiro di giorno: almeno 3 volti, in ognuno al massimo 0,5 % di pixel macchiati → verde **0 / 0 / 0 / 0** (tre corse, una 0,01)
- P partita di notte: almeno 1 volto, stesso tetto → **0** (è solo un tetto: lì i due bracci non si separano)
- rosso (`__CPM_NO_G556`): almeno 2 volti sopra 1 % → **2,2/8,2/0,8/11,9 · 6,8/12,3/1,0/2,4 · 3,0/18,1/1,1/2,7**

## Controlli eseguiti

| controllo | esito |
|---|---|
| macchie-556 (verde + rosso), anche dopo l'unione con main 7.999.244 | ✅ |
| teste-chiare-532 (verde + rosso) dopo l'unione | ✅ ritiro dL +2,7 (n 12), partita −0,2, rosso +9,4 |
| teste-chiare-532 prima dell'unione | ❌ due volte «non giudicato» (10-11 teste su 12): **identico sulla base 7.999.242 senza le mie modifiche** (10 teste); con la 7.999.244 (precottura del giro 534) misura 12 teste |
| volti-507 (verde + rosso) | ✅ verde 0 prove fallite · rosso cade su N1 N2 A1 A2 F1 F2 P come atteso |
| capelli-526 | ✅ ingresso 22/22 teste, eccesso massimo 2,1 punti · serata 3,4 · il rosso vede la fascia (48,3 / 37,9) |
| mappa-unica | ✅ |
| test:logic | ✅ 51/51 |
| save-compat · design-system · griglia-mobile (14 schermate x 5 larghezze) · career-critical | ✅ |

Catena scelta: **grafica** (solo resa delle teste cotte) + i guardiani dei volti. Non girati: gate 14/14 e catena completa (nessuna
logica di partita o carriera toccata); restano al treno.

## Aperto

- **Le ali del naso restano più scure del ritratto** (non più verdi): è l'ombra della geometria della testa (le ali guardano in basso e
  il sole non le prende), che sul ritratto cotto si somma all'ombra già dipinta. Non è l'oliva di PO-743; se il PO la vede ancora come
  «macchia», è un lavoro separato sulla geometria o sulla luce del ritratto cotto.
- Partita al tramonto e scene senza D532 (serata, parata, premiazione, festa, galà): la correzione dell'oliva vale anche lì, ma la tinta
  del viso non è ritarata; non misurata in questo giro.
