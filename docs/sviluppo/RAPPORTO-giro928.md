# Giro 928 · PO-1124 · Chiusura automatica delle scene difensive (sola misura)

Gioco non toccato: solo la sonda `tests/visual/misura-928.mjs` e questo rapporto. Base: origin/main (7.999.278).
Nota: la riga PO-1124 non è ancora in `docs/governo/BACKLOG.md` su main; ho lavorato sul testo del mandato.

## Domanda
Una scena difensiva lasciata aperta si chiude da sola dopo circa 16 s. Quando scatta, chi lo decide, che esito assegna, rispetta la precedenza della scena (`cineBusyRef`, invariante 7.461)?

## Risposta in breve
1. **Chi la decide.** Non è l'auto-avanzamento di `hl_result` (quello con la precedenza 7.461). È il timer di scelta «Auto-tackle» in `hl_choose` (`src/15-live-match.jsx` ~11738, nel file ricomposto ~49100): un `setTimeout` in tempo di PARETE (`Date.now`), durata `durataEsitazione221(defDist)`: 16 s se il marcatore è oltre 60, 12 s oltre 35, 9 s sotto. I «16 s» sono il livello «lontano» (7.916, giro 221). Vale per OGNI scena non da fermo, non solo le difensive (misurato anche su gi0, attacco: stesso 16 s).
2. **Che esito assegna.** Prende l'azione con la riuscita più bassa (`_rateUI82`), la fallisce e mette `ok:false`, `timeout:true`. Sulle scene difensive (`type:"def"`): `outKey:"through"`, `outKind:"beaten"`, testo «Arrivi tardi / il portatore ti salta»; sulle altre `intercept`/`intercepted`. Costa momentum −8 e +1 `misses`. Evento `ActionTimeout{def:true,key:"through"}` nella timeline.
3. **Precedenza della scena.** Il timer NON legge `cineBusyRef`. Nelle misure però il 3D era libero (`on:false, tl:false, arc:false, pa:false`) in tutti i campioni di `hl_choose` (0 su 89-138 campioni per scena) e allo scatto: oggi non c'è un caso in cui la chiusura tagli una scena viva. Non posso escludere che esista in partite lunghe; non l'ho cercato.
4. **Tempo di scena contro tempo di parete.** Il timer è esatto in parete (15,89-16,07 s) ma in tempo di scena (dt tappato a 0,05) dipende dagli fps.

## Misure (pagine nuove, 412x915, marcatore a 85 = «lontano», scene difensive gi31 · gi133 · gi190, controllo gi0)

| Corpi | Scena | fps | Parete s | Scena s | Esito | 3D occupato |
|---|---|---|---|---|---|---|
| spenti | gi31 | 19,2 | 16,07 | 15,21 | through/beaten | no |
| spenti | gi133 | 25,6 | 16,03 | 16,03 | through/beaten | no |
| spenti | gi190 | 18,5 | 16,05 | 14,80 | through/beaten | no |
| spenti | gi0 (att.) | 22,0 | 16,06 | 15,78 | intercept/intercepted | no |
| accesi (GLB) | gi31 | 10,3 | 16,03 | 8,25 | through/beaten | no |
| accesi (GLB) | gi133 | 12,7 | 15,96 | 10,30 | through/beaten | no |
| accesi (GLB) | gi190 | 11,6 | 16,03 | 9,35 | through/beaten | no |

Il cronometro «Scena s» è la somma dei dt tappati a 0,05, come `ck`. Gli fps headless sono di un rendering software: dicono la direzione, non il valore su telefono (non posso confermarlo sul dispositivo).

## Cosa ne esce
- Con corpi accesi e fps bassi la finestra di scelta, in secondi di scena, è circa la metà (8-10 s invece di 16). Non è un errore del timer: la scelta è tempo di lettura, e la barra «Pressione» (giro 221) segue la parete. Va solo saputo se qualcuno misura «16 s di scena».
- Un'anomalia piccola, già nota dal giro 96b, ma ora vista in numeri: sulla chiusura automatica l'`actionLabel` è l'azione «peggiore» (es. «Chiamo il portiere» su gi133) anche se il giocatore non l'ha scelta. Non cambia l'esito; cambia l'etichetta che resta in `chosenAct`.

## Voce nuova (da registrare dal treno, nessuna correzione fatta)
Voce nuova: la chiusura automatica per esitazione (`hl_choose`, 9/12/16 s di parete) non consulta `cineBusyRef` e non ha un guardiano che provi «mai a scena viva». Oggi misurata innocua (0 campioni occupati su 7 scene), ma se un giorno una scena di lettura si allunga (camera, stacco) il timer la taglierebbe. Proposta: guardiano che, a scena forzata in `hl_choose` con `__CPM_CINE`, registri ogni scatto del timer e fallisca se `cineBusyRef` è occupato. Decisione per Antonio: vuoi un guardiano preventivo, oppure basta questa misura?

## Cosa NON è stato fatto
Nessuna modifica a `src/`, a GAME_VERSION, a docs/governo. Nessun guardiano (non c'è un difetto da proteggere), quindi niente riga nella MAPPA né catena CI: solo una sonda non-gate. Non ho eseguito il gate (il gioco non è cambiato). Scene misurate: 3 difensive su 30 e 1 d'attacco; non ho coperto tutte e 30.

## Uso
`cd tests/visual && CPM_CHROME=/opt/pw-browsers/chromium CPM_GLB=0|1 CPM_SCENE=31,133,190 node misura-928.mjs` (scrive `out/misura-928-glb<0|1>.json`).
