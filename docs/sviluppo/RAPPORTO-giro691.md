# Rapporto giro 691 (PO-831) — salti veri del pallone o velocità × intervallo

Ramo `sviluppo/giro691-salti-veri`, da main 5b8061b8. Tocca solo la sonda `tests/visual/ball-jump-census.mjs`, uno script
npm e una riga della MAPPA. Il gioco (src/, HTML) non è toccato.

## 1. La domanda
Il giro 632 ha lasciato una voce: l'elenco «salti (>=6u in un fotogramma)» che il censimento legge dall'anello del testimone
conta 26 voci da 8 a 24 u in 83-403 ms. Possono essere velocità × intervallo (la trappola del 7.360), da confrontare coi
salti attribuiti dal varco `__CPM_BJ478`.

## 2. Causa misurata
**Non sono velocità × intervallo: sono tutti salti veri, e tutti dentro lo stacco nero.** Censimento completo (26/26 scene,
5 partite, GLB acceso, 2x, 1081 s):

| | valore |
|---|---|
| coppie dell'anello >= 6 u | 25 |
| abbinate al varco dello stesso fotogramma | **25/25**, stessa distanza (scarto < 0,3 u) |
| scrittore | 15 `scena` · 6 `consegna` · 4 `avvicinamento` (riposizionamento d'apertura) |
| fase | 25/25 `hl_intro` |
| tempo di SCENA del fotogramma | 50 ms in tutte e 25 (il tetto: il pallone vive su quello, non sui 55-466 ms di parete) |
| velocità di scena che servirebbe | 142-658 u/s, contro un passo massimo di 1,7 u per fotogramma degli scrittori continui |
| dentro lo stacco | **25/25** (bit 16 dell'anello e maschera del varco) |
| velocità × intervallo | **0** · salti veri scoperti: **0** · non giudicate: **0** |

Il varco conta 30 salti (15 scena · 11 consegna · 4 avvicinamento, 0 scoperti): i 5 in più sono consegne in fotogrammi che
l'anello non mette in nessuna scena letta (chiave di scena diversa o gruppo sotto 8 campioni). Non li ho inseguiti oltre.

Perché la velocità × intervallo non c'è: col tetto di 0,05 s di scena per fotogramma, gli archi degli highlight fanno
0,6-3 u per fotogramma (misurato, anche con la CPU rallentata 3x) e l'inseguitore al massimo 34 u/s × 0,05 = 1,7 u. Nessuno
scrittore continuo arriva a 6 u da solo. La trappola del 7.360 nasceva dall'anello che dimezzava la risoluzione, cosa che
non fa più dal 7.360 (anello circolare, un campione per fotogramma).

## 3. Due difetti della sonda trovati per strada (corretti)
- **L'anello leggeva la scena sbagliata.** Prendeva «la chiave di scena più alta»; ma gli highlight si incatenano in meno di
  1,5 s, e quando la sonda leggeva, la chiave più alta era spesso già la scena DOPO: guardava i suoi primi 3-4 s (30 campioni),
  cioè l'apertura, e la scena appena giocata non la guardava nessuno (misurato tracciando le finestre lette: scena 1 letta
  72,9-76,3 s mentre il salto provocato era a 61,2 s nella scena 0). Ecco perché l'elenco era fatto quasi solo di aperture.
  Ora ogni scena chiusa si legge una volta, intera; l'ultima prima di riaprire e alla fine.
- **Il bit dello stacco non si stampava.** L'elenco diceva «in-scena» anche per i salti dentro lo stacco (bit 16, 7.528).

## 4. Cosa cambia (solo la sonda)
- Ogni coppia porta il tempo: parete (ta→tb) e, dal varco dello stesso fotogramma (t in [ta, tb)), il tempo di scena, lo
  scrittore, lo stato dell'arco e lo stacco. Il varco si svuota a ogni lettura (tetto 300 voci per pagina) e si abbina in node.
- Classi: **vero coperto** (dentro lo stacco) · **velocità** (scrittore continuo, distanza <= 1,5 × passo + 0,5 u, dove il passo
  è lunghezza/durata dell'arco × tempo di scena, o 34 u/s per gli altri continui) · **vero scoperto** · **non giudicato**
  (manca il varco del fotogramma).
- **Il censimento ora esce rosso (1)** se trova un salto vero scoperto >= 6 u o una coppia non giudicata. Prima non giudicava i
  salti (giro 632: «esce rosso solo se è cieco o non ha coperto»).
- Guardiano `npm run salti-691` (4 scene, ~140 s) con due provocazioni sulla stessa partita:
  `__CPM_SALTO274` (teletrasporto vero di 25 u a metà arco, senza stacco) e CPU 3x + `__CPM_DTREAL` + soglia 2 u (moto vero
  campionato a intervalli lunghi). Passa se ogni salto vero scoperto viene dalla prova, la prova è vista, e ci sono almeno 5
  coppie di velocità. Rosso `CPM_NO_G691=1` = lettura di prima (ogni coppia è un salto). Riga nella MAPPA accanto a
  `ball-jump-census`.

## 5. Cosa NON cambia
Il gioco. Come si gioca la partita del censimento (GLB, 2x, tasto 0, tetto 30 min, pavimento 26). Il varco e la sua soglia di
6 u nel braccio normale. Le soglie di altri guardiani.

## 6. Esiti (sessione cloud, una corsa per braccio, in sequenza)
| Braccio | Scene | Coppie | vero coperto | vero scoperto | velocità | non giud. | Esito |
|---|---|---|---|---|---|---|---|
| censimento completo (verde) | 26/26 | 25 | 25 | 0 | 0 | 0 | ✅ uscita 0, 1081 s |
| `salti-691` verde (provocato) | 4/4 | 46 | 13 | 9 (tutti dalla prova: 8 viste) | 24 | 0 | ✅ uscita 0, 134 s |
| `salti-691` rosso `CPM_NO_G691=1` | 4/4 | 40 | 0 | 40 | 0 | 0 | ❌ uscita 1 (atteso) |

Nelle prove a soglia 2 u ci sono anche piccoli salti veri sotto i 6 u: l'arco che si arma con la sorgente a ~2 u dal pallone
(es. 2,1 u con `aT` -0,24). Si stampano, non si giudicano (sotto la soglia del censimento). `npm run mappa-unica`: verde.
Nessun pageerror.

## 7. Cosa non ho girato
- Catena completa e `node ci-runner.mjs giro salti-691`: il gioco non è toccato, cambia solo la sonda.
- Una corsa per braccio: le scene giocate variano fra corse; non posso confermare la stabilità su runner più lenti.

## 8. Aperto
- Voce nuova: `docs/governo/DURATE-GUARDIANI.json` con `salti-691` ≈ 140 s e `ball-jump-census` ≈ 1100 s (governo, alla madre).
- Voce nuova: 5 consegne d'apertura del varco non compaiono in nessuna scena letta dall'anello (chiave di scena diversa fra
  anello e varco o scena troppo corta): da capire se è una finestra dell'anello o un fotogramma senza chiave.
- Voce nuova: all'armo di un arco la sorgente dell'arco sta a ~2 u dal pallone (piccolo salto vero, sotto soglia, scoperto).
