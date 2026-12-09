# Rapporto giro 852 — PO-1081 + PO-1082 «Il figlio d'arte», pezzo 2 (giornali e padre)

Ramo `sviluppo/giro852-figlio-arte-2`, base `sviluppo/giro850-figlio-arte-1` (da091b6, a sua volta su main 0b8071b, 7.999.278).
Toccati: `src/09` (funzioni del padre + rassegna), `src/13` (pre-partita e rassegna della carriera), `src/15` (pre-partita,
rassegna di fine partita, spalti del campo 2D), `src/17` (tabella del padre per età all'addio), `src/18` (passa il paragone alla
rassegna), HTML ricomposto, guardiano nuovo, script npm e riga di MAPPA. GAME_VERSION e docs/governo non toccati.

## Com'era (braccio rosso `__CPM_NO_G852`, misurato)
Il padre salvato dal giro 850 in `player.famiglia.padre` non lo leggeva nessuno: rassegna senza paragone (testata dei numeri
«Analisi: una rete e posizionamento premiato nel 2-0»), pre-partita senza padre, spalti senza padre.

## Cosa cambia
- **Tabella del padre per età:** all'addio `famigliaDaPadre850` salva anche `padre.eta852 = [[età, gol cumulati, presenze
  cumulate], …]`, una riga per stagione dallo storico (età della stagione = età all'addio − stagioni mancanti all'addio).
  Sulla fixture del guardiano: 11 righe, l'ultima a 383 gol = la somma dello storico.
- **I giornali paragonano:** la testata dei numeri della rassegna (la quarta, «Sport in Rete», visibile fra «Dalle altre
  testate») diventa il paragone alla stessa età: «Sulle orme del padre: a 22 anni Marco Ferrante era a 70 gol, Luca è a 12»,
  oppure «Come il padre…» / «Meglio del padre…», oppure «A 25 anni Marco Ferrante aveva già smesso…». Sotto, una riga
  «👨‍👦 Alla tua età (22 anni) tuo padre: 70 gol in 180 presenze · tu: 12 in 31». Vale per la rassegna di fine partita e per
  quella della carriera. I numeri del figlio vengono dalla stessa sorgente di quelli del padre (storico + stagione in corso +
  la partita appena giocata). Titolo vinto e rigori hanno la precedenza (come prima).
- **Il padre parla nei momenti chiave:** nella pre-partita una riga «👨 In tribuna c'è tuo padre · «consiglio»». Momenti chiave:
  provino (solo il consiglio, «Tuo padre ti scrive»), finale, Nazionale, derby, coppa europea, big match (peso ≥ 7: la stessa
  tabella dell'ingresso in campo, `tipoIngresso206` diverso da «normale») e il vecchio club del padre. Tre frasi brevi per
  momento, scelte con un seme (stessa partita, stessa frase). Nelle partite normali niente.
- **Il padre in tribuna:** nelle stesse partite importanti, sugli spalti del campo 2D (quello che si vede fra un highlight e
  l'altro) il posto del padre si accende nei colori di casa con un anello dorato e la scritta «Papà» accanto. Il posto è il più
  centrale della Tribuna Ovest (dove nel 3D c'è il palco VIP); sul telefono il campo verticale a tutta larghezza non lascia
  posti sulle tribune laterali, quindi passa alla Est e poi alla curva di casa (nella prova: curva di casa, foto).
- **Salvataggio:** nessun campo nuovo obbligatorio (`eta852` è dentro `famiglia`, facoltativo). Niente SAVE_VERSION.

## Scelte notturne (la più sobria, da confermare quando vuoi)
1. **«Alla stessa età»** = numeri del padre a FINE della stagione di quell'età, contro quelli del figlio fino ad oggi. Così a
   inizio stagione il figlio sembra indietro; l'alternativa (padre a metà stagione) richiederebbe lo storico partita per partita,
   che non esiste.
2. **Salvataggi del giro 850 senza tabella** (il 850 non è ancora uscito, quindi in pratica nessuno): paragone coi numeri di
   fine carriera del padre, dichiarato come tale.
3. **Tribuna solo in 2D:** il padre in tribuna l'ho messo sugli spalti del campo 2D (la scena del pubblico che si vede di più).
   Nel 3D la camera degli highlight non inquadra mai il palco VIP: metterci un corpo senza un'inquadratura apposta non si
   vedrebbe. Resta una voce nuova (sotto).
4. **Consigli solo nella pre-partita** (non come messaggio settimanale): è il momento chiave, e non aggiunge riquadri alla Home.

## Controlli
- `npm run figlio-852` (nuovo): **verde 10/10, rosso bocciato su 8 controlli.** Numeri del verde: paragoni 10 vs 6 (sotto),
  10 vs 10 (pari), 22 vs 30 (sopra), «già smesso» a 25 anni; pre-partita del derby forzato con «In tribuna c'è tuo padre ·
  «Non rispondere alle provocazioni: rispondi col pallone.»»; posto del padre dentro la tela (x 203, y 139 su 410×810);
  partita giocata fino al 96', rassegna con «70 gol in 180 presenze · tu: 12 in 31»; 0 errori di pagina in entrambi i bracci.
- `npm run save-compat`: 15 pass · 0 fail.
- `npm run career-critical`: verde (ultimo passo stampato «✅ PASS»).
- `npm run mappa-unica`: verde (figlio-852 nella riga `src/1[17]`).
- `node tools/check-src.mjs`: identico byte per byte.
- Non girati qui (al trenino): catena completa, gate 14/14, partita-vera. Il motore di partita non è toccato: cambiano solo
  la tela di sfondo del campo 2D (disegnata una volta) e testi.

## Foto (412 px, ritagliate, nessuna figurina del padre)
`docs/sviluppo/giro852/`: `verde-prepartita-412.png` / `rosso-prepartita-412.png`, `verde-campo2d-412.png` /
`rosso-campo2d-412.png`, `verde-rassegna-412.png` / `rosso-rassegna-412.png`. Nome del padre inventato («Marco Ferrante»).

## Cosa resta aperto
- Voce nuova: il padre in tribuna anche nel 3D (un corpo del pubblico nel palco VIP + un'inquadratura breve all'ingresso in
  campo delle partite importanti).
- Voce nuova: nell'albo e nel profilo le statistiche del padre come «la famiglia» (e gli avi) — già annunciata dal giro 850.
- Voce nuova: la Home e lo slot dicono «figlio di …» — già annunciata dal giro 850.
