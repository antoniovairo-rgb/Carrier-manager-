# Rapporto giro 879 — PO-1008 «Lo spogliatoio dopo una sconfitta pesante»

Ramo `sviluppo/giro879-spogliatoio-sconfitta`, base `sviluppo/giro861-luce-visi-scuri` (a92bf36, contiene 854/858/861). GAME_VERSION e docs/governo non toccati.

## Cosa vedi
Dopo una partita di club **giocata** persa con 3 o più gol di scarto, il primo «Torna alla dashboard» del post-partita apre la stanza dello spogliatoio del giro 854 (stessa stanza, stesse luci dei visi del 861):
- 0-2,4 s: carrellata, tutti seduti a testa bassa. In alto «Spogliatoio · Sconfitta 0-4».
- 2,4-6 s: il capitano in piedi al centro, in divisa col suo numero, ripreso dalla panca. Sotto: «Capitano · nome» e la sua frase (6 frasi). I compagni alzano la testa per ascoltarlo.
- 6 s: la camera passa a te, seduto. Due tasti: **🗣️ Prendi la parola** / **🤐 Resta in silenzio**. La scena aspetta la tua scelta.
- Prendi la parola: ti alzi (clip `sit-to-stand`), la tua frase (4 frasi) e la reazione dei compagni. Resti in silenzio: riabbassi la testa, inquadratura larga della stanza.
- Sotto la reazione una riga dice l'effetto («Intesa e morale in crescita nelle prossime settimane» ecc.). Poi nero e carriera.
- Durata senza l'attesa della scelta: 9,4 s. «Salta ⏭» sempre visibile = resti in silenzio.

Foto (GLB acceso, 412x915 a 2x, banco): `docs/sviluppo/giro879/879-1-stanza.jpg` (preso a capitano già in quadro), `-2-capitano`, `-3-scelta`, `-4-risposta-parla`, `-4-risposta-taci`.

## Chi parla
Il capitano della rosa in campo con la regola già esistente `fascia299` (giri 299/302). **Se il capitano sei tu parla il vice** (etichetta «Vice capitano») e la tua parola vale sempre. Se la regola non dà un nome, il primo compagno di movimento.

## Effetti (tre settimane dopo quella della partita)
| scelta | intesa (teamChemistry) | morale |
|---|---|---|
| Prendi la parola, con voto ≥ 6 o con la fascia | +2, +2, +1 | +1, +1, 0 |
| Prendi la parola, con voto < 6 senza fascia («oggi non eri tu quello da seguire») | −1, −1, 0 | +1, 0, 0 |
| Resta in silenzio (anche «Salta») | +1, +1, 0 | −1, −1, −1 |

Grandezze scelte come le scelte dello spogliatoio già nel gioco (±3-6 in tutto).
Si applica a ogni cambio di settimana in CareerApp (`useEffect` su stagione·settimana), con una chiave che impedisce il doppio conteggio. **Causa misurata della scelta del punto**: la prima stesura lo metteva in `weeklyStaffRel`, ma nelle settimane con partita (simulata o giocata) i percorsi non prendono intesa/morale da lì (7.162.0): il guardiano CATENA è uscito rosso (campo fermo a 0 per tre settimane). Spostato nel cambio di settimana, è verde.
Campo nuovo facoltativo `player.spog879` (si spegne da solo dopo tre settimane), nessun bump del salvataggio.

## Cosa NON cambia
Partite simulate (nessuna scena), Nazionale, provini, Primavera (U18 non ha intesa settimanale), lo spogliatoio prepartita del 854 (tutto il nuovo sta sotto la prop `dopo`), il sidecar del fischio finale (se l'app muore durante la scena la partita si salva senza effetto). Sotto `?cpmtest=1` la scena è spenta salvo `window.__CPM_SPOG879`: gate e guardiani che chiudono il post-partita non cambiano.

## Guardiano `npm run spogliatoio-879` (riga src/16 della MAPPA, prima di spogliatoio-854)
Esito (ultima corsa): `PASS (verde VERDE · rosso ROSSO su QUANDO/CORPI/EFFETTO/CATENA)`.
| controllo | verde |
|---|---|
| QUANDO | 0-3 in casa e 4-1 fuori sì; 1-3, Nazionale, provino, Primavera no |
| ESITO | voto 6,5 → parla · 5,5 → parlaMale · con fascia → parla · taci → taci |
| SETTIMANE | tabella esatta per le tre scelte, stessa settimana contata una volta, poi spento |
| CORPI | 7 corpi, il capitano non è sulla panca (nessuna targhetta col suo nome) |
| CAPITANO | frase col nome visibile mentre parla |
| ATTESA | tempo di scena fermo a 6,0 per 3,1 s, tasti visibili e ≥ 44 px |
| PARLA | bacino 0,514 → 1,105 m, fine 3,42 s di scena dopo il clic, scena 9,42 s |
| TACI | testa 1,180 → 0,954 m, fine da sola |
| SALTA | fine «salta» 1,05 s dopo il clic; tasto visibile in tutti i campioni |
| TERRA | 0 scatti oltre 1,5 m/s (massima 1,19), spalle 721 chiamate |
| EFFETTO | in carriera vera: intesa +2, morale +1, campo a 1 |
| CATENA | tre settimane coi percorsi veri (step): 2 → spento → spento |
| PARTITA VERA (`CPM_VERA=1`, `CPM_SOLO_VERA=1` per lei sola) | save-190, partita giocata dal pilota, punteggio della scena forzato 0-4 con `__CPM_SC879F` (solo banco, il risultato registrato resta quello vero): scena, «Capitano · Donald Wright», «Prendi la parola», in carriera `spog879 = {k:'parla', i:1}` (prima settimana già applicata al ritorno) |

Rosso `window.__CPM_NO_G879`: nessuna scena (il banco mostra lo spogliatoio del 854 col capitano sulla panca), nessun effetto.

## Catena
check-src identico · mappa-unica verde · design-system OK · test:logic 51/0 · save-compat 15/0 · typing-shortcuts verde · tripath-chokepoint verde · career-invariants verde · audit-copyright verde.
**NON girati qui (al trenino su GitHub Actions)**: pelle-240, career-critical, career-sim/stab-nat-trigger, validate-situations, replay, partita-vera, spogliatoio-854. Il codice nuovo della scena sta sotto `dopo`, ma sul resto non posso confermarlo senza la corsa.

## Scelte notturne (la più prudente)
1. Solo partite giocate; le simulate non aprono la scena.
2. Solo club (campionato, coppa, coppe europee) e solo da professionista.
3. Il capitano parla fermo (clip `idle`): il gesto `mx-disappunto` del pacchetto PO, misurato, porta la radice del corpo a 2,5 m e il bacino a −0,74 m (sotto il pavimento). Tolto. Il capitano resta comunque inchiodato al suo punto (testimone `G.capDeriva`).
4. «Salta» = silenzio.
5. La riga con l'effetto è scritta in chiaro sotto la reazione (niente numeri).
6. Nessuna voce del mister: in questa scena non c'è.

## Cosa resta aperto
- Nessuna clip «parla» o «gesticola» per il capitano: sta in idle. Una clip adatta va cercata o comprata.
- Il diario/registro non ricorda la scelta.
- Non provato su telefono vero; la pelle dei visi non è rimisurata con le teste a testa bassa (i compagni alzano la testa quando il capitano parla, come nel 858).
- Voce nuova: «Una clip da discorso (gesticolare in piedi) per capitano e mister nelle scene di spogliatoio».
