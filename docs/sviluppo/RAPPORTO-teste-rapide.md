# Rapporto: teste 3D più veloci (12/12/2026, sera)

Richiesta di Antonio (12/12 19:13): «Prosegui con gli interventi di performance». Ramo `claude/project-thread-vx54cr`, sopra main 38a63ee (7.999.285).
Modello: Opus. Numero di giro: da assegnare dal treno. Cache teste invariata (48).

## Cosa pesava (profilo della cottura, sonda nuova `teste-rapide-misura.mjs`)
- `_ciocche474` (ricci/ciocche): ricordava UNA sola cella; col vento del rumore i texel vicini saltano fra celle adiacenti, quindi 81 seni ricalcolati quasi a ogni texel. `_h470` era la prima foglia della cottura (954 ms su 10 teste).
- margine della trama («6 giri»): una lista nuova di 8 vicini per OGNI texel (262.144 liste a giro, 6 giri) e ogni giro in un compito solo.
- sfocature a scatola (`scat`, `scatG` della lettura, `pas` della cottura): passata verticale colonna per colonna (memoria del processore buttata a ogni passo).
- una lista di 3 numeri nuova per texel nel ciclo del colore.

## Cosa cambia (src/16, rosso `window.__CPM_NO_G937`)
- `_ciocche474`: 256 celle ricordate (tabella `_cc937`, ~220 KB fissi). Stessi numeri, stesso ordine.
- margine: vicini da una tabella di spostamenti, stesso ordine e stesse somme; cessione ogni 64 righe (fette più corte in partita).
- sfocature: passata verticale per righe con un accumulatore per colonna (Float64 come la variabile di prima): somme identiche colonna per colonna.
- ciclo del colore: tre numeri al posto della lista.
- Provata e TOLTA: tabella del rumore `_n470` da 4096 a 16384 celle (−90 ms su 10 teste ma +1 MB fisso: non conviene).

## Misure (banco del laboratorio 470, 10 figurine, media di 3 cotture, stesso browser)
| | rosso (= prima) | verde |
|---|---|---|
| cottura 10 teste | 5.556 ms | 4.950 ms (−11 %) |
| lettura 10 teste | 2.524 ms | 2.396 ms (−5 %) |
| `_h470` (seni) | 954 ms | 340 ms |
Il banco è rumoroso (±10 % fra corse): i numeri sono indicativi, il confronto rosso/verde è nella stessa sessione.
Memoria: +~220 KB fissi (celle dei ricci) e un accumulatore da 4 KB per sfocatura (temporaneo). memoria-275: vedi sotto.

## Volti identici
Impronta di TUTTO ciò che esce (trama cotta, coperture, ogni array della lettura) uguale su 10 figurine fra main, rosso e verde.
Foto: `teste-rapide-prima-dopo.jpg` (3 teste, davanti e di lato): 0 pixel diversi.

## Non girato
Gate 14/14, catena completa, partita-vera, guardiani teste-* (le teste sono identiche bit per bit, quindi gli esiti non possono cambiare): li fa il treno.

## Cosa resta (proposte)
- Corpo di `_cuoci470g` (ciclo del colore, statistiche della cucitura): ~2 s su 10 teste, `_ss470` non viene inlineata (0,4 s). Si può spezzare il generatore in funzioni normali (il motore le ottimizza meglio), a numeri identici: giro Opus.

## Secondo passo (12/12 sera, «Procedi»): ciclo principale della cottura — NIENTE da pubblicare
- Profilo riga per riga (`CPM_PROF=1 CPM_RIGHE=_cuoci470g`): nessun punto caldo singolo; la riga piu' pesante (margine, gia' corretto) vale ~2,5 %, le altre 1-2 % l'una.
- Provata e TOLTA: cedere solo a fetta scaduta invece che ogni 256 texel. Misura alternata nella stessa pagina (`CPM_CODA=ab CPM_AB_ROSSO=...`): verde 10.307 ms, rosso 9.906 ms su 20 cotture, cioè nessun guadagno (rumore).
- La sonda ora sa misurare la cottura vera della coda (`CPM_CODA=1`) e alternare verde/rosso per testa (`CPM_CODA=ab`), il solo confronto affidabile su questo banco (fra due corse separate il rumore arriva al 30 %).
- Leve rimaste: (1) cottura in un Worker, cioe' fuori dal filo del gioco: niente scatti, lavoro grande; (2) grandezze fisse dell'atlante precalcolate una volta (atan2, distanze, smussature): forse −10 %, +2-4 MB di memoria.
