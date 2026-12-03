# Rapporto giro 518 — PO-739 (scene 3D del ritiro, niente scorrimento)

Ramo `sviluppo/giro518-ritiro-3d`, base `main` 7.999.226. GAME_VERSION, `main` e `docs/governo` **non toccati**.

Richiesta del PO (foto `226-ritiro-scena-1/2.webp`): «Migliorare le scene 3d del ritiro, scenetta troppo ripetitiva e mancano
diversi dettagli (es. Cartelloni pubblicitari, qualche spettatore, ecc, ecc). Evitare scroll!»

## Cosa era (misurato prima di toccare)

Sonda `misura-518.mjs`, racconto vero del ritiro con i corpi accesi, salvataggio di prova del giro 489 (9 pagine):

- **scena**: la stessa corsetta ad anello (`vivo`) su 8 pagine su 9; solo la foto di squadra era diversa. Il campo aveva solo i teloni
  dietro la porta. Non c'erano spettatori, panchine o staff.
- **scorrimento**: «La tua risposta» scorreva dentro la scheda a 375x762 (366 contro 333 px), a 360x780 (366/341) e a 375x667 (366/292).
  Le altre pagine non scorrevano. Il telefono del PO scrive circa il 10% più grande del banco: è per questo che lì la terza scelta
  restava tagliata.

## Cosa cambia

### (a) Una scena per pagina — `src/16`
- `sceneRitiro518(tipi, seme, eventi)` è una funzione **pura**: riceve il tipo di pagina (arrivo, staff, vita, gerarchie, amichevole,
  foto, risposta), il seme del club e della stagione e gli eventi del piano. Restituisce una scena per pagina. Nessuna scena si ripete
  finché ce ne sono di libere. La prima pagina è sempre una scena in movimento, perché `ritiro-489` conta i corpi in moto. Se gli eventi
  del ritiro citano tifosi, recupero o piscina, la scena viene scelta di conseguenza. Niente è sorteggiato a caso.
- Le dieci scene di `RitiroStage481` sono:
  - **arrivo**: la squadra sfila lungo la transenna dei tifosi;
  - **corsa**: l'anello del giro 489;
  - **mister**: il gruppo a semicerchio, con la camera alle spalle del mister;
  - **coni**: slalom su due corsie;
  - **scatti**: test sui 18 m, con il preparatore al traguardo;
  - **partitella**: 4 contro 4 con le porticine e il pallone che passa di piede in piede;
  - **tiri**: quattro tiratori a ventaglio e il portiere che si tuffa (clip `gk-dive` specchiata);
  - **stretching**: in cerchio;
  - **riposo**: sei giocatori seduti sotto il gazebo e due che camminano;
  - **tifosi**: autografi alla transenna, con lo striscione «FORZA <sigla>».
- Usa solo corpi CGTrader, clip del pacchetto e geometrie semplici. Nessun asset nuovo. La regola delle spalle (`_spalle146`) vale per
  tutti, compreso il preparatore.

### (b) Arredi del campo — `src/16`
- **Cartelloni**: 14 lungo le due linee laterali, con i nomi inventati di `CARTELLI518` più lo sponsor e l'albergo del piano. Sul lato
  destro c'è un varco che lascia vedere il gazebo.
- **Spettatori**: 20 sagome, 12 in piedi alla transenna e 8 seduti sulla tribunetta. Sono tre InstancedMesh (`spettatori518`), che
  esultano nelle scene «arrivo» e «tifosi». **Non sono la folla dello stadio**: qui non c'è `buildStadium` e nessun lettore di `folla129`
  li conta. Ho scelto apposta un nome diverso per non mescolarli all'anagrafe della folla (invariante del giro 499).
- **Altri arredi**: tribunetta, transenna, gazebo nei colori del club, due panchine, tavolo con 8 borracce e un preparatore in tuta grigia.
  Il preparatore è senza nome, quindi niente figurina: non rientra nella regola del giro 240.
- **Copyright**: `_auditCopyright` ora controlla anche `CARTELLI518` e `RITIRO_SPONSOR` (una riga in `src/09`). Esito verde.

### (c) Niente scorrimento — `src/18`
- La tela 3D cede altezza (`flexShrink`, fino a un minimo di 96 px) invece di far scorrere la scheda. La scheda non ha più un tetto di
  altezza.
- Ho compattato un po' i margini (padding della pagina con la safe area, scheda 14 px, scelte 9 px). Le scelte restano a 44 px.
  Nessun testo e nessuna scelta tolti.

### Rosso e strumenti di prova
- `window.__CPM_NO_G518` riporta tutto al giro 489: stessa corsetta, nessun arredo, impaginazione di prima.
- Testimone `window.__CPM_R518`, attivo in entrambi i bracci. Contiene:
  - la scena e la **firma misurata** (zona del gruppo · repertorio delle clip · attori visibili · oggetti di scena);
  - il conteggio degli arredi e quanti ne stanno nel quadro.
- `__CPM_R518_FORZA` forza le scene per pagina. Funziona solo sul banco (`_CPM_TEST`).

## Dopo (misurato)

| pagina | scena | firma | margine sotto (412x838) |
|---|---|---|---|
| 1 Destinazione | arrivo | sx · idle,walk · 13 | 151 |
| 2 Decisione staff | mister | c · idle · 13 | 161 |
| 3 Vita del ritiro | tifosi | sx · idle,walk · 13 · striscione | 109 |
| 4 Gerarchie | tiri | c · gk-dive,idle,penalty · palloni | 127 |
| 5 Amichevole 1 | partitella | c · gk-ready,idle,running · porticine | 182 |
| 6 Amichevole 2 | scatti | c · gk-ready,idle,running,walk · corsie | 182 |
| 7 Amichevole 3 | stretching | c · idle,look-over-shoulder · 13 | 182 |
| 8 Foto | foto | invariata | 136 |
| 9 La tua risposta | riposo | dx · idle,look-over-shoulder,sit-to-stand,walk | 103 |

- **Firme**: le 10 scene più la foto hanno 11 firme diverse.
- **Nel quadro**: cartelloni visibili su 5 pagine su 8 del campo vivo, spettatori su 5.
- **Scorrimento**:
  - zero a 412x838, 375x762 e 360x780;
  - 375x667 (misura dichiarata, non giudicata) non scorre più. La pagina più stretta è «La tua risposta», con 33 px di margine;
    prima la scheda scorreva.
- **Peso della tela** (`renderer.info`, stesse pagine):

  |  | chiamate | triangoli |
  |---|---|---|
  | prima | 100-161 | 164-171 mila |
  | dopo | 118-148 | 175-183 mila |

  Il grosso dei triangoli in più viene dal corpo del preparatore. Su heap JS (113-238 MB prima, 120-219 MB dopo) e fps del banco
  (8-18 prima e dopo, rendering software) non vedo una differenza misurabile. Sul banco valgono solo come confronto fra i due bracci.

**Foto**: in `docs/collaudo-po/`, a 412x838 con GLB acceso, all'ora decisa dal seme del ritiro (sera, come nella foto del PO).
- `518-prima-1..9`: le pagine prima della modifica.
- `518-dopo-1..9`: le stesse pagine dopo.
- `518-forzate-1-corsa`, `518-forzate-2-coni`: le due scene che il racconto di prova non pesca.

## Guardiano

`npm run ritiro-518` gioca il racconto vero ed è nella riga della MAPPA esistente (`src/16` e `src/18`, accanto a `ritiro-489`).

- **VERDE**, 0 difetti. Controlla:
  - **S**: scene e firme diverse fra le pagine, e le 10 scene forzate con firme diverse;
  - **A**: arredi presenti e visibili nel quadro;
  - **N**: niente scorrimento alle tre misure giudicate e tasti di almeno 44 px;
  - **E**: zero errori di pagina.
- **ROSSO** (`__CPM_NO_G518`): cade su S (8 pagine con la stessa firma), su A (0 arredi) e su N (a 375x762 e 360x780 la scheda di
  «La tua risposta» scorre).

## Catena (sulla build finale, dentro il turno)

| controllo | esito |
|---|---|
| ritiro-518 verde · rosso | ✅ · ✅ (il rosso si vede) |
| ritiro-489 (rosso dichiarato) | **verde** (13 corpi, 12 figurine, 11 in moto, foto e cartolina). Non l'ho toccato: il PO valuti se toglierlo da `ROSSI-DICHIARATI` |
| spalle-146 | ❌ «verde con rilievi», **preesistente**: stessi rilievi su `main` 7.999.226 (premiazione/eroe: spalle/statura 0,29, omero, avambraccio, spalle protratte). In più, su questo ramo, «highlight/m0 −0,426» contro la soglia −0,43: scena di highlight, non toccata, a 0,004 dalla soglia. Nessun rilievo sul ritiro |
| pelle-240 | ✅ |
| memoria-275 | ✅ |
| griglia-mobile | ✅ (14 schermate × 5 larghezze; le foto che rigenera in `docs/collaudo-grafico` sono state ripristinate) |
| design-system | ✅ |
| career-critical | ✅ |
| test:logic | ✅ |
| save-compat | ✅ 12/12 |
| tools/audit-copyright.mjs | ✅ 0 riferimenti |
| mappa-unica | ✅ |

Il primo giro della catena è stato interrotto da un riavvio del contenitore, quindi non vale. Tutti i controlli della tabella sono
stati rifatti sulla build finale, con la riga di `src/09` già dentro.

## Fuori ambito, dichiarato

- **Teste**: non ho toccato il codice delle teste (giri 515/516). Nelle foto «dopo» non vedo teste nere. Se il PO ne vede, il difetto è
  il loro.
- **«110%» sul banco**: l'ho modellato con 375x762, come nel giro 509, non con lo zoom di testo vero del telefono.
- **Bozza dei tiri del giro 481**: resta spenta dietro `__CPM_RITIRO481`, con la sua tela a parte. È una cosa distinta dalla scena «tiri».
- **Collaudo sul telefono**: i movimenti (sfasamenti dello slalom, passaggi della partitella, tuffo del portiere) sono validati solo
  con foto e testimone. La resa dal vivo va vista sul telefono.
