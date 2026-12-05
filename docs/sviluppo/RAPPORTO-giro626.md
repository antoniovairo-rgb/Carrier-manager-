# Giro 626 — PO-789: l'intercetto sul pallonetto si chiude sul piede del difensore

Ramo `sviluppo/giro626-pallonetto-gi47`, creato da main (fac5c7e, 7.999.255). GAME_VERSION e docs/governo non toccati.
Sul ramo c'è anche il commit del giro 619 (PO-790, la sonda 598 forza l'esito con «success»), che non era su main: ripreso con
cherry-pick, conflitto risolto a mano su `misura-598.mjs` (il 607 vi aveva aggiunto `forza`).

## Misura prima (main + sonda 619)
Sonda nuova `misura-626.mjs`: sequenza del guardiano 18, 47, 111, 158, poi gi47 altre tre volte, solo esito fallito, corpi accesi.
In `misura-598.mjs` la stessa scena ripetuta ora ha un'etichetta sua (`gi47/fail#2`): prima le ripetizioni si fondevano in un
intervento solo e si vedeva solo il minimo (in isolamento, 3 giri per 4 clip, gi47 sembrava sempre a posto: 10/10 sotto 0,65 u).

| corsa (prima) | intercetto peggiore | seconda scivolata (passfail) peggiore |
|---|---|---|
| 1 | gi47 0,59 u | gi47 1,73 · gi47#4 1,67 · gi18 1,26 |
| 2 | gi18 1,58 u (pallone a 1,29 u di quota) | gi18 1,74 |
| 3 | gi47#4 1,54 u · gi18 1,11 u | gi47#4 1,87 · gi18 1,63 · gi158 1,32 |

Il difetto non è solo di gi47: capita anche su gi18, sempre sui passaggi intercettati col pallone alto.

## Causa misurata
Testimone per fotogramma nel blocco «giro 598» (`__CPM_P598`, ora con tempo d'arco, bersaglio, pallone e passo):
- il piede del difensore aspetta fermo sul bersaglio dell'arco (distanza piede-bersaglio 0 in tutti i fotogrammi d'attesa);
- l'arco però finisce con il pallone ancora a **0,4-1,8 u** dal bersaglio: è il meccanismo già misurato nel giro 123 (il moto
  dell'arco si scrive prima che `ballArcT` avanzi, quindi nel fotogramma u>=1 resta l'u del fotogramma prima);
- da quel punto parte la deviazione casuale del passaggio fallito (8-14 u/s di lato) e la seconda scivolata la insegue.
Con la clip dal piede lungo (`mx-soccer-tackle-2`, radice a ~5 u dal pallone) il piede è inchiodato sul bersaglio e il pallone
non ci arriva mai: 1,1-1,6 u.

## Cosa cambia (src/12, accanto al giro 123)
Sull'arco di un esito fallito con la scivolata del taglio ancora senza tocco, l'arco dura UN fotogramma in più (stessa regola e
stessa chiave `_w123`, una volta per arco): la scrittura normale con u=1 porta il pallone sul bersaglio con un passo dello stesso
ordine dei precedenti (~1 u), poi la deviazione parte dal piede. Rosso `__CPM_NO_G626` (spento anche da `__CPM_NO_G598`).
Testimone solo-sonde `__CPM_FIN626`: a fine arco del taglio, quanto manca dal pallone al bersaglio.

## Cosa NON cambia
Scelta del difensore e della clip, attesa `_w598`, passo del taglio (607), gamba tenuta, esiti, deviazione dopo l'intercetto,
seconda scivolata, archi di tiro (il 123 resta com'era). Senza corpi accesi `_s598` non esiste: nessun effetto (gate GLB spento).

## Misure dopo (stessa sonda)
| braccio | scarto pallone-bersaglio a fine arco | intercetto 3D peggiore |
|---|---|---|
| verde (2 corse) | 0,00 · 0,02 · 0,00 · 0,00 · 0,00 — e 0,00 0,00 0,12 nel guardiano | 0,47 · 0,31 u |
| rosso `__CPM_NO_G626` (2 corse) | 0,38 · 1,07 · 0,65 · 1,09 · 0,96 — e 0,19 1,25 0,81 0,69 0,98 | 1,42 · 1,43 u |

## Guardiano
`npm run piede-598`, riga della MAPPA esistente (src/12), commento aggiornato:
- braccio **verde**: in più, almeno 3 scarti a fine arco del taglio e il massimo <= 0,3 u;
- braccio nuovo **rosso626** (`__CPM_NO_G626`, sequenza 18,47,111,158,47,47,47 fallita): mediana degli scarti >= 0,4 u.
- `misura-607.mjs`: gli esiti di default diventano `['fail','fail']`. Con la sonda del 619 «ok» vale «success», che non produce
  intercetti, e il braccio verde607 usciva «non giudicato» (1 intercetto su 2). Le due misure del 607 erano già due falliti.

Esiti sul codice finale: verde ✓ (12 giudicate, mediana 0,24 u, 10/12 entro 1,0; intercetto mediana 0,27 u; scarti 0,00 0,00 0,12) ·
rosso ✓ · rosso626 ✓ (mediana 0,81 u) · verde607 ✓ (0,12 / 0,07 u) · rosso607 ✓ (2,01 u).

## Controlli girati
Catena `node ci-runner.mjs giro validate-situations scivolate-381 difesa-582 difesa-343 gesto-vocabolario` sul codice finale:
**22/22 verdi**, nessuna ripetizione: validate-situations **14/14, impronta 00001505** (809 s) · scivolate-381 (563 s) · difesa-582
(311 s) · difesa-343 (260 s) · gesto-vocabolario · le 17 sentinelle (mappa-unica, test:logic, save-compat, replay, migrazione-194,
design-system, tema-unico, griglia-mobile, render-3d-023, tunnel-285, home-298, web-237, career-critical, battito-264, partita-vera,
gk-dive-sync, schermate-97). `piede-598` girato a parte, braccio per braccio (sopra). `check-src` verde. Rossi incontrati: verde607
«non giudicato» per la sonda del 619 (spiegato sopra, corretto in misura-607). Nessuna soglia di altri guardiani toccata.
`docs/governo/STABILITA.json` scritto dal runner e lasciato fuori dal commit. Non girati: catena `notte`, mappa intera (le fa il treno).

## Resta aperto (dichiarato)
- **Seconda scivolata (passfail) dopo l'intercetto**: resta a volte a 1,4-2,7 u (verde: gi111 1,64 e 2,70, gi47#4 1,38). Il pallone
  esce dal piede con la deviazione casuale (8-14 u/s) e il difensore lo insegue. Non l'ho toccata: il guardiano la giudica dentro la
  mediana (verde).
- Nel passfail il corpo del difensore a volte torna indietro di scatto di 3,4-3,7 u in un fotogramma (radice 28,82/11,74 → 29,44/8,10
  su gi47#4; 21,97 → 25,33 su gi18), anche su main: scrittore non trovato in questo giro.
- Il fallo (gi150/success, 1,90 u) è il punto aperto del giro 619, invariato.

## Voci nuove
- Voce nuova: dopo un passaggio intercettato il pallone devia a caso (8-14 u/s) e la seconda scivolata lo insegue senza arrivarci
  (1,4-2,7 u su gi111 e gi47); decidere se dopo l'intercetto il pallone resta al difensore o la seconda scivolata non parte.
- Voce nuova: nella seconda scivolata il corpo del difensore torna indietro di scatto di 3,4-3,7 u in un fotogramma (gi47, gi18), anche su main.
