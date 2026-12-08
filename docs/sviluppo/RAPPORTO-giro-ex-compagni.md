# Rapporto — «L'ex compagno che chiama è un compagno vero»

**Voce nuova:** collaudo PO 08/12 (St. 6, Sett. 3, FC Partenope): «Ti chiama Olcan Yuksel, tuo ex compagno: al FC Alanya lo hanno messo fuori rosa…» — «Mai avuto un compagno con questo nome». Numero di giro e PO li assegna il treno.

## Causa misurata
La telefonata del «mondo fuori» (`worldTouch`, src/18, evento `exMate`) pescava il nome fra i **23 della rosa intera** del vecchio club, ricostruita alla sua ultima stagione con l'eroe. Riprodotto con la sonda: con l'Alanya nelle stagioni 1-3 e il Partenope alla stagione 6, la pesca dà **«Olcan Yuksel», slot 19 = centravanti di riserva**. Era in rosa, ma è uno che il gioco non ha mai messo davanti al giocatore (non è nello spogliatoio, e da riserva quasi mai nominato). Non è un club sbagliato né un nome a caso: è la scelta del candidato che era troppo larga.

## Cosa cambia
- L'ex compagno ora è uno dei **tre compagni dello spogliatoio** di quel club nell'ultima stagione insieme, ricostruiti come li mostra la carriera (`syncTeammateNames`: rosa club+stagione, stesso rimescolamento). Per l'Alanya S3: Ferdi Tosun, Orkun Kabakci, Mehmet Tore → esce «Mehmet Tore».
- Mai un compagno attuale né l'eroe; se non resta nessun candidato **la telefonata non parte** (prima ripiegava sulla rosa intera).
- Nessun campo nuovo nel salvataggio: i salvataggi vecchi funzionano (anche storico senza stagione).

## Cosa NON cambia
Testi delle telefonate, anni contati dall'ultima stagione, scelta del club. Gli altri eventi con «ex compagno» (`wi_ex_compagno_cena`, `wi_ex_club` in src/03) **non nominano nessuno** e hanno già la condizione su un ex club: controllati, non toccati.

## Controlli
- `npm run ex-compagni-veri` (nuovo, riga MAPPA src/18|src/10): verde A «Mehmet Tore» · B 40/40 telefonate col compagno dello spogliatoio · C non parte senza candidati · D storico vecchio ok · 0 errori. **Rosso `__CPM_NO_GEXC`**: A «Olcan Yuksel», B 4/40, C parte → cade (39 difetti).
- `chiamanti-709` verde (rosso cade) · `test:logic` verde · `save-compat` 15/15 · `mappa-unica` verde · build-src + check-src ok.
- Non girati qui (al trenino su GitHub Actions): catena carriera completa, career-critical.

## Aperto
Il tuo salvataggio di oggi mostrerà alla prossima telefonata uno dei tre dello spogliatoio dell'Alanya; la telefonata già letta non torna.
