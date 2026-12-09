# Rapporto giro 882 — PO-1009 «La festa nello spogliatoio»

Ramo `sviluppo/giro882-festa-spogliatoio`, base `sviluppo/giro879-spogliatoio-sconfitta` (2985e34, stessa stanza dei giri 854/858/861/879). GAME_VERSION e docs/governo non toccati.

## Cosa vedi
Dopo una partita **giocata** e **vinta** in Coppa Nazionale, in una coppa europea (girone o eliminazione) o in un **derby** di campionato, da professionista, il primo «Torna alla dashboard» del post-partita apre la stanza dello spogliatoio per **7,8 s**:
- 0-2,4 s: musica e compagni in piedi che ballano (quattro clip di festa del pacchetto rohr, sfasate). In alto «Festa · Coppa 2-1» (o il nome del derby).
- 2,4-4,9 s: **gavettone**. Un compagno alle spalle del protagonista del gol decisivo alza un secchio con tutte e due le mani, lo rovescia: l'acqua (170 gocce) gli cade sulla testa e fa la pozza a terra. Sotto: «💦 Gavettone a te · gol decisivo al 78'» (o al compagno, col suo nome).
- 4,9-6,3 s: il **mister ride**: applaude annuendo, testa all'indietro a scatti, e una sua frase («Il secchio stasera lo pago io!», 5 frasi).
- 6,3-7,1 s: flash e **polaroid** con lo scatto fatto durante il gavettone, «📸 Foto nel diario». Poi nero e carriera.
- «Salta ⏭» sempre visibile.

Nel **diario** (Profilo · Diario di Carriera) compare la voce 🎉 «Festa nello spogliatoio» con testo («Coppa: vittoria 2-1 contro FC Tyneside. Gavettone a Carter Spencer per il gol decisivo al 90', e Mister Tarantola rideva.» — misurato in partita vera) e **la foto** sotto il testo.

Foto (GLB acceso, 412x915 a 2x, banco, nomi di prova): `docs/sviluppo/giro882/882-tu-1-ballo.jpg`, `-2-gavettone`, `-3-mister`, `-4-foto`; `882-compagno-*` con il gol decisivo di un compagno.

## Il gol decisivo
Dai MOMENTI CHIAVE della partita (`matchEvents`, la stessa lista del post-partita): i gol tuoi sono «Tuo gol», «Gol di X» e «Assist per X». Decisivo = il gol dei tuoi numero «gol avversari + 1» (quello che ti ha messo avanti per sempre). Il compagno si ritrova nella rosa dal cognome. Se la cronaca non dà un nome riconoscibile («un compagno»), il secchio va a un compagno senza nome e la riga dice «Gavettone al marcatore»: mai a te per un gol non tuo.

## Musica
Brano CC0 «429-b-elettronica» (giro 429, già nel registro LICENZE fra gli «altri», mai usato), in loop sul bus della musica con dissolvenza; caricato **solo alla prima festa** (800 KB: non entra nel precaricamento). Rispetta muto e cursore Musica. Funzione nuova `AudioMgr.festa882(on)` (src/09), indipendente dalla musica delle cerimonie (che dentro la partita non può suonare).

## Foto e salvataggio
Lo scatto è un JPEG 240x180 (~8-10 KB) preso subito dopo il disegno del fotogramma. Per non gonfiare il salvataggio **restano solo le ultime 4 foto**: le feste più vecchie tengono la voce senza foto (`capFoto882`). Nessun bump del salvataggio (campo facoltativo `foto` sulla voce del diario).

## Cosa NON cambia
Partite simulate (non passano da LiveMatch: controllo STATICO, `contaFesta882` si chiama solo dal «Torna» di LiveMatch), Nazionale, provini, Primavera, pareggi (anche una coppa vinta ai rigori: il punteggio è pari, nessuna festa), sconfitte (lì resta lo spogliatoio del 879), lo spogliatoio prepartita del 854 (tutto il nuovo sta sotto la prop `festa`). Sotto `?cpmtest=1` la scena è spenta salvo `window.__CPM_FESTA882`: gate e guardiani che chiudono il post-partita non cambiano.

## «Le pose ferme passano da _aTerra366»
`_aTerra366` è una funzione interna di ThreeMatchView (src/12), non raggiungibile da src/16. La stanza ha già la sua regola equivalente, `terra()` del giro 854: a ogni fotogramma la suola più bassa torna sul pavimento, col testimone della velocità di correzione. Misurato nella festa: **0 correzioni oltre 1,5 m/s, massima 0,02 m/s**; corpi inchiodati al loro punto (deriva 0). Nessuna clip con salti (le esultanze `mx-victory-jump` e le corse `rohr-goal-celebration` non sono usate).

## Guardiano `npm run festa-882` (riga src/16 della MAPPA, prima di spogliatoio-879)
Esito (due corse complete): `PASS (verde VERDE · rosso ROSSO su QUANDO/CORPI/SECCHIO/FOTO · partita vera VERDE)`.
| controllo | verde |
|---|---|
| QUANDO | coppa 2-1, coppa europea 0-3 fuori, derby vero dal registro DERBIES sì; campionato non derby, coppa pari/persa, Nazionale, provino, Primavera no |
| DECISIVO | 3-1 [compagno, avversario, tu, compagno] → il tuo al 55'; 1-0 su tuo assist → «Conti» al 64' |
| DATI | compagno ritrovato in rosa (Davide Conti, n° 4); nome non riconosciuto → compagno senza nome, non tu |
| DIARIO | voce festa882 con avversario, minuto, nome e foto; su 6 feste restano le ultime 4 foto |
| STATICO | una sola chiamata, dentro `handleEnd` di LiveMatch |
| CORPI | 8 corpi, deriva 0 |
| BALLO | 5 e 4 compagni con la clip di ballo in corsa |
| SECCHIO | bocca 0,21-0,30 m sopra la testa del marcatore, 170/170 gocce sulla testa, pozza 0,6 m |
| MISTER | testa all'indietro 0,28 rad, riga «ride» visibile |
| FOTO | 9,5-10 KB, luminanza 83, polaroid mostrata |
| DURATA | momenti 0-1-2-3-4 (testimone in pagina), fine da sola a 7,8 s, «Salta» visibile in ogni campione |
| SALTA | fine «salta» 0-1,03 s dopo il clic (ora del clic presa dalla pagina) |
| TERRA | 0 scatti (max 0,02 m/s), spalle 146 attive |
| MUSICA | la scena chiede la musica (testimone `__CPM_FES882A`) |
| PARTITA VERA | save-190, partita giocata dal pilota, punteggio e competizione della scena forzati a 2-1 in coppa (`__CPM_SC882F`, solo banco): festa, fine, in carriera voce festa882 con foto 8,2-8,4 KB |

Rosso `window.__CPM_NO_G882`: nessuna scena (il banco mostra lo spogliatoio del 854), nessuna voce, nessuna musica.

## Catena
check-src identico · mappa-unica verde · design-system OK · test:logic 51/0 · save-compat 15/0 · typing-shortcuts verde · tripath-chokepoint verde · audit-copyright verde.
**Non girati qui (al trenino su GitHub Actions)**: pelle-240, audio-161, cerimonie, spogliatoio-854, spogliatoio-879, career-critical, validate-situations, replay, partita-vera. Su questi non posso confermare l'esito finché la corsa non torna.

## Scelte notturne (la più prudente)
1. Solo partite giocate e vinte nel punteggio; coppa vinta ai rigori esclusa (il risultato registrato non porta i rigori).
2. «Coppa» = Coppa Nazionale e coppe europee (girone compreso); derby solo di campionato e solo quelli del registro del gioco.
3. Solo da professionista, come il 879.
4. Nome del marcatore non riconosciuto → «al marcatore», mai l'eroe.
5. Musica caricata solo al bisogno; foto massimo 4.
6. Nessuna clip con salti o corse (terra).

## Cosa resta aperto
- Il gol decisivo dipende da cosa entra nei MOMENTI CHIAVE: in una corsa della partita vera il punteggio forzato 2-1 non aveva gol nella lista e la riga è uscita «al marcatore». Con una vittoria vera i gol ci sono, ma non ho misurato ogni percorso di gol (piazzati, gol del compagno in scena senza assist): non posso confermarlo per tutti.
- Il secchio è tenuto dalla clip «mani in alto» (mani a ~0,75 m): letto da vicino è credibile, non è una presa vera.
- Non provato su telefono vero; volume della musica non tarato a orecchio.
- Voce nuova: «Coppa vinta ai rigori: anche lei apre la festa (serve il vincitore dei rigori nel risultato della partita)».
- Voce nuova: «Una clip di gavettone vera (secchio in mano e reazione bagnata) per la festa nello spogliatoio».
