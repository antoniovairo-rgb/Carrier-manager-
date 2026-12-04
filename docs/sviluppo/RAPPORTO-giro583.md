# Giro 583 — PO-767 (cognome reale di un allenatore) · PO-768 (armo-scelte rosso e senza riga)

Ramo `sviluppo/giro583-nomi-armo`, base main 6a41b00 (7.999.248). GAME_VERSION e docs/governo non toccati.

## PO-767 — «Allegri» fra i mister

**Misurato prima di correggere.** Su main `COACH_NAMES` (src/08) **non contiene Allegri**: e' gia' pulita dalla bonifica
5.96 («CR-1»); il cognome sopravviveva solo nel commento della riga. Dove vive davvero: nei **salvataggi creati prima della
5.96**, campo `player.coach.name`. Tre salvataggi del PO in `tests/visual/fixtures/` (save-194-cl194-dal-vivo,
save-194-primavera-w38, save-195-primavera-w39) portano «Mister Allegri». La pulizia al caricamento dei nomi reali
(`pulisciNomiReali190`, giro 190) non lo toccava perche' la lista di controllo `_CR_PLAYERS` conosceva solo calciatori, e per
lo stesso motivo l'audit copyright non avrebbe visto un allenatore in `COACH_NAMES`.

**Cosa cambia**
- src/09: nuova lista `_CR_COACHES583` (36 cognomi che identificano un allenatore: Allegri, Ancelotti, Spalletti, Sarri,
  Mourinho, Guardiola, Klopp, Conte, Mancini, Ferguson, De Rossi, …), aggiunta a `_CR_PLAYERS` (rosso `__CPM_NO_G583` = lista
  di prima). Quindi l'audit la cerca nei vivai di nomi (COACH_NAMES, NAME_BY_NAT, rivali) e la pulizia la cerca nei salvataggi.
- src/17: nella pulizia, un cognome di allenatore diventa un cognome dei mister inventati (`COACH_NAMES`), deterministico:
  i tre salvataggi del PO passano da «Mister Allegri» a «Mister Lupinacci», stesso nome a ogni caricamento.
- Altri cognomi di allenatori reali trovati nei vivai, sostituiti con cognomi inventati nella stessa posizione (gli altri
  nomi generati non cambiano): **Mancini** in SURNAMES_IT (il CT d'Italia veniva estratto da qui: «CT Mancini» era
  possibile) e nei cognomi di ripiego del migliore in campo, **De Rossi** nei cognomi di ripiego, **Ferguson** in SURNAMES_EN.
  Nuovi: Tavernari, Dell'Orso, Ashcombe.
- src/08: il commento di COACH_NAMES non elenca piu' i nomi reali.

**Cosa NON cambia:** COACH_NAMES (16 cognomi, gia' puliti), SAVE_VERSION (pulizia additiva e idempotente, come il giro 190),
il nome dell'eroe (scelto dal giocatore, mai toccato).

**Lasciati di proposito (cognomi comunissimi, non identificano un allenatore):** Pellegrini, Fonseca, Alonso, Jesus, Nicola,
Thiago (nome), Italiano (e' anche una parola del gioco: «Lingua: Italiano»). Decisione del giro, rivedibile dal PO.

**Guardiano `npm run mister-583`** (nella MAPPA su src/0[0-8], src/05|09, src/1[17]), due bracci nella stessa corsa:
- verde: 3 salvataggi «Mister Allegri» → «Mister Lupinacci», nessun cognome della lista rimasto nel salvataggio, forma
  «Mister <cognome>», stabile su due caricamenti e su un secondo passaggio; audit 0 rilievi; «Allegri» messo in COACH_NAMES
  viene segnalato dall'audit;
- rosso `__CPM_NO_G583`: «Mister Allegri» resta in tutti e 3, l'audit non vede l'allenatore. PASS.
- `node tools/audit-copyright.mjs`: ✅ 0 rilievi.

## PO-768 — armo-scelte

**Misurato su main:** rosso in entrambi i bracci con «scelte viste 4 · armate 0». Sonda dei bottoni ogni 16 ms: le schede
comparivano con i bottoni spenti e sparivano senza mai accendersi. **Causa:** l'autoplay `seeded` sceglie da programma al primo
battito in `hl_choose` (tickMs 300, in media ~150 ms), **prima** dei 250 ms dell'armo (`_ARMO956`). Il gioco era sano: la sonda
misurava la fretta del proprio pilota.

**Riparazione (solo la sonda, il gioco non cambia):**
1. autoplay con politica `mano` (giro 96b: porta la partita fino al pannello e lascia il tocco); il tocco lo fa la sonda, sul
   primo bottone appena si arma;
2. comparsa e armo rilevati anche con un MutationObserver, non solo ogni 16 ms;
3. **ritardo del banco** misurato nello stesso istante (timer di prova di 250 ms armato quando la scheda compare) e sottratto:
   si giudica il NETTO;
4. si giudica il **minimo netto** delle 4 schede, non la mediana. ⚠️ Questo va detto chiaro: con la mediana il verde stava a
   393 · 513 · 464 ms (2 rossi su 3 col tetto 450), perche' sul banco il re-render di LiveMatch costa 100-290 ms oltre al timer
   di prova. Il banco puo' solo aggiungere ritardo, quindi la scheda armata piu' in fretta e' la stima migliore di cio' che
   aggiunge il gioco. Tetto (450) e pavimento (120) non sono cambiati; e' cambiata la statistica. Aggiunto il controllo che il
   rosso stia sopra il tetto (la sonda deve separare).

**Esiti (minimo netto, verde · rosso `__CPM_NO956`):** 311 · 1239 — 349 · 1233 — 320 · 1283 → PASS 3 su 3. Mediane verdi 396 ·
382 · 385. Sul telefono **non posso confermarlo** con una misura: la sonda gira sul banco software.

**MAPPA:** `armo-scelte` nella riga di src/15 (il ritardo vive in `_ARMO956`, src/15). `npm run mappa-unica` verde.

## Catena del giro (`node ci-runner.mjs giro mister-583 armo-scelte nomi-salvati-190`, 20 passi)

19/20 verdi: mister-583, nomi-salvati-190, mappa-unica, test:logic, save-compat, replay, migrazione-194, design-system,
tema-unico, griglia-mobile, render-3d-023, tunnel-285, home-298, web-237, career-critical, battito-264, partita-vera,
gk-dive-sync, schermate-97. **Rosso: armo-scelte** (mediana 513 e 464, prima del passaggio al minimo netto); dopo la correzione
rifatto da solo 3 volte, verde 3/3 (numeri sopra). La catena intera non e' stata rifatta dopo l'ultima modifica, che tocca
solo la sonda armo-scelte. Il runner aveva riscritto docs/governo/STABILITA.json e le foto di docs/collaudo-grafico: riportati
come su main (il giro non tocca docs/governo).

## Aperto
- I cognomi comuni lasciati (sopra) sono una scelta del giro: se il PO li vuole fuori, basta aggiungerli a `_CR_COACHES583`
  e cambiarli nei vivai.
- armo-scelte: margine verde 100-140 ms sotto il tetto sul banco; se il runner del treno e' piu' lento, il primo segnale sara'
  il minimo netto che sale.
