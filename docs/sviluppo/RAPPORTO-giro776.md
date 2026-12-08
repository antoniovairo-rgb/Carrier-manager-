# Rapporto giro 776 (PO-971) · le teste si rigenerano senza scipy

Modello: Sonnet 5.5 (scelta di Antonio, strumenti). Il gioco non è toccato (nessun file in `src/`, nessun bump di versione).

## Causa misurata
`tools/teste-470.py` (maglie lod0/1/2) e `tools/teste-470-pelle.py` (pelle.webp) importavano `scipy` (ndimage, spatial.cKDTree, sparse, csgraph).
Nelle sessioni cloud scipy non c'è: né rigenerare né `--controlla`. Riferimento misurato con scipy 1.18.1 messo in una cartella a parte (non nel repo):
18 s, le tre maglie escono identiche byte per byte ai file in `assets/teste470/`; la pelle NO (0,7% di byte in più, distanza media 1,2/255 dal file in git: quel file è stato scritto con altre versioni di scipy/Pillow).

## Cosa cambia
- Nuovo `tools/scipy_lite776.py`: usa scipy se c'è, altrimenti numpy. Contiene solo ciò che serve: filtri uniforme e gaussiano, dilatazione/chiusura/riempimento buchi, trasformata delle distanze con indici (porta della trasformata di Maurer di scipy, stessa pila e stessi pareggi, su tutte le righe insieme), interpolazione lineare e `zoom`, kd-tree, matrici sparse, Dijkstra, componenti connesse. Scritto con lo stesso ORDINE delle operazioni in virgola mobile di scipy (somme simmetriche, somma corrente del filtro uniforme 1.18, accumulo per riga del prodotto sparso).
- Il pezzo difficile: i vertici doppi (stessa posizione, UV diverse) sono pareggi esatti nel kd-tree. scipy li decide con l'ordine delle foglie (`std::nth_element`/`std::partition` di libstdc++, foglie da 16, mediana). Il ripiego rifà quella permutazione e prende il primo della foglia. Senza, lod0 usciva con 2 vertici dalle UV diverse (12 byte).
- `teste-470.py` e `teste-470-pelle.py`: importano dal modulo nuovo (nessun altro cambiamento di logica). Aggiunta la variabile `CPM_FUORI_470` (cartella di uscita alternativa) per i confronti.

## Risultati (caso noto: la rigenerazione intera)
| | scipy 1.18.1 | ripiego numpy | file in git |
|---|---|---|---|
| lod0, lod1, lod2 | identiche | **identiche byte per byte tra loro** | identiche |
| pelle.webp | sha c2b289fa… | **identica byte per byte a scipy** | a 1,2/255 (file scritto con altre versioni) |
| derivazione.json | — | identico a quello di scipy | — |
Tempo: scipy 18 s · ripiego 50 s. Funzione per funzione (`tests/visual/senza-scipy-776-prove.py`, solo dove scipy c'è): tutte identiche al bit sui dati a 32 bit (gli unici che le teste usano); sui dati a 64 bit gaussiano e `map_coordinates` differiscono di 1 ulp (≤ 4,4e-16, tolleranza 1e-15): non incidono sull'uscita, ma **non posso dirli bit-identici**.

## Guardiano
`npm run senza-scipy-776` (verde ~1 min, senza browser): scipy reso introvabile, rigenera in cartella temporanea, maglie = file in git byte per byte, pelle di lato 1024 e ≤ 2,0/255 dal file in git (misurato 1,2). Se scipy vero c'è: ripiego = scipy su pelle, derivazione e lod0, e ogni funzione identica. Rosso `CPM_NO_G776=1` (pareggi del kd-tree all'indice più basso): lod0 con 12 byte diversi → esce rosso (verificato). Riga nella MAPPA (insieme a figurine-729); `mappa-unica` verde.
Verde ripetuto: 1 volta senza scipy sulla macchina (qui scipy non c'è), confronto con scipy fatto a parte con scipy 1.18.1 in `/tmp`.

## Cosa NON cambia / resta aperto
- File di gioco, `assets/` e `GAME_VERSION`: invariati. Le teste su disco non sono state rigenerate (la pelle in git resta quella vecchia a 1,2/255: rigenerarla è una decisione a parte).
- `teste-470.py --controlla` esce 1 anche con scipy, per colpa della sola pelle (file vecchio): non è un difetto del ripiego.
- Altri strumenti con scipy (`teste-467.py`, ecc.) non esaminati: fuori ambito.
- Il pareggio dei kd-tree dipende da libstdc++; su un'altra libreria standard la permutazione di scipy potrebbe cambiare, e il ripiego seguirebbe quella di libstdc++ (qui Linux).
- Non posso confermare l'uguaglianza su teste future con altri vertici doppi: la cattura è il guardiano.

Voce nuova: rigenerare la pelle in git (`pelle.webp`) con lo strumento attuale? Cambia 1,2/255 di media sull'immagine; non l'ho fatto.
