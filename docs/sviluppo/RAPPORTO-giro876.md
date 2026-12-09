# Rapporto giro 876 · PO-1007 «Il mister a bordo campo prima del big match» — pezzo 1 di 2

Richiesta (questionario idee, Antonio 08/12 07:50 «Sì, in coda», versione completa): nella settimana del big match una scena 3D di 6-8 s al
centro sportivo; il mister ti prende da parte vicino alla panchina e ti dà un compito per la partita; se lo rispetti sale la fiducia.
Questo giro fa il **pezzo 1: scena e compito**. Il pezzo 2 (verifica in partita ed effetto sulla fiducia) resta da fare.

Ramo `sviluppo/giro876-mister-bordocampo-1`, creato da `sviluppo/giro869-ufficio-posa` (che contiene anche il giro 862): la scena riusa
lo stesso corpo del mister, la figurina, la posa `idle` e lo sguardo alzato del giro 869. **Va unito dopo i giri 862 e 869.**

## Cosa c'era prima (misurato sul codice)

- Il «big match» esisteva solo come cartello nella pre-partita (`calcMatchWeight` ≥ 6, src/13) e come luce/ingresso diversi in partita.
  Nessun momento col mister prima della gara, nessun compito.

## Cosa cambia

1. **Quando**: all'arrivo in una settimana la cui gara (`getThisWeekMatchday`) ha peso ≥ 6 — la stessa soglia del cartello «Big match» —
   da professionista, con un club, non infortunato, settimana non ancora vissuta. Una volta per settimana. Vale per tutti i percorsi
   (Avanza, Simula, partita giocata): è un effetto sul cambio di settimana, non dentro un solo percorso.
2. **Il compito** (`compito876`, src/16): uno fra cinque, deterministico sul seme stagione + settimana + avversario, pesato sulle
   statistiche (chi tira bene riceve più spesso «segna», chi passa bene «assist»):
   «Segna almeno un gol» · «Fai almeno un assist» · «Segna o fai un assist» · «Voto almeno 6,5» · «Voto almeno 7».
   Ognuno porta già il criterio per il pezzo 2 (`ver`: gol / assist / gol+assist / voto), misurabile sulla `matchHistory` (gol, assist, voto).
   Salvato in `player.compito876` (campo additivo, **nessun SAVE bump**) con una riga nel registro.
3. **La scena** (`BordoCampoStage876` + cornice `BordoCampo876`, src/16): schermo pieno; sopra (46%) il campo d'allenamento procedurale
   — prato a strisce, linea laterale, **panchina** col guscio trasparente e i sedili nel colore del club, recinzione, alberi, palazzina,
   coni e palloni — e il **mister** davanti alla panchina, girato verso di te. Camera dal punto di vista del giocatore che si avvicina per
   **7 s** e si ferma. Sotto: «Settimana del big match · contro …», le parole del mister, il riquadro «Il tuo compito per la partita» e il
   tasto **«Ricevuto, mister»**. «Salta ›» toglie la scena e lascia la stessa scheda in una finestra normale. La scena aspetta che nessun'altra
   finestra sia aperta (offerte, rinnovo, settimana, intervista, verifica, momento, procuratore, «il mister ti cerca», prompt partita).
4. **La pre-partita** di quella gara mostra «Il compito del mister · 🎯 …» sotto il cartello del big match (src/13 + prop da src/15).
5. **Pelle del mister**: luci copiate dal campo del ritiro di giorno (giro 489); con la compensazione `ritiro-day` il viso usciva **13,6**
   dal ritratto (soglia 12) perché il mister è a 3-5 m dalla camera col pannello frontale pieno. Ritarata col metro di pelle-240
   (`RESA240.bordocampo876`): `[2.60,1.09,1.04]` → 6,8 · **`[2.22,1.00,1.04]` → 4,8** (tenuta). Il rimbalzo del prato (D532) è quello del ritiro.

Foto: `docs/sviluppo/giro876/bordocampo-scena.png` (scena) e `bordocampo-senza-scena.png` (dopo «Salta»).

## Cosa NON cambia

- La fiducia del mister: **nessun effetto** in questo pezzo, e la scheda non promette niente («se lo rispetti sale la fiducia» arriva col pezzo 2).
- Partita, motore, ritiro, ufficio, colloqui esistenti. GAME_VERSION non toccato. docs/governo non toccato.

## Scelte notturne (prudenti, da confermare se vuoi)

- **Tuta, non giacca**: al centro sportivo il mister veste la tuta del club, come al ritiro (tua decisione 04/12 «tuta in ritiro», giro 573).
  Posa, figurina e sguardo sono quelli dell'ufficio (869). Se lo preferisci in giacca è una parola da cambiare.
- **Solo il mister in scena**, inquadrato dal tuo punto di vista (come l'ufficio): mettere anche il tuo giocatore di spalle chiede la resa
  dell'avatar dell'eroe in una scena nuova, che non ho voluto fare senza misura.
- **Sotto il banco di prova (`?cpmtest=1`) tutto spento** salvo `window.__CPM_BC876=1`: il salvataggio S12 usato da molte sonde della carriera
  è proprio in una settimana di big match (peso 8), e una finestra in più avrebbe bloccato i loro clic.
- **Compiti solo su gol, assist e voto**: sono i soli dati sicuri che ogni partita (giocata o simulata) scrive nella `matchHistory`;
  compiti più fini (contrasti, tiri in porta) chiederebbero dati che la partita simulata non produce.
- Soglia del big match = 6 come il cartello della pre-partita (non 7 dell'ingresso scenico): così vedi il compito ogni volta che vedi «Big match».

## Controlli

| Controllo | Esito |
|---|---|
| `npm run bordocampo-876` (nuovo, corpi accesi, telefono) | **VERDE 11/11**: compito assegnato da solo (S.12 W.38, «Voto almeno 6,5»), scena pronta (1 corpo, figurina, tuta, idle, campo, panchina, regia ferma a ~7,9 s), «Ricevuto» e «Salta» dentro lo schermo, pelle 4,8 (soglia 12), sguardo 4,4° su mira 3,7°, «Salta» → finestra normale, «Ricevuto» → visto nel salvataggio, stesso seme stesso compito, 0 errori di pagina |
| rosso `__CPM_NO_G876` | nessun compito, nessuna scena → visto |
| rosso `__CPM_NO_G684` (peso sempre 1) | nessun compito → la soglia del big match decide davvero |
| `node tools/check-src.mjs` | IDENTICO byte per byte |
| `npm run mappa-unica` | verde (riga su src/16) |
| `npm run test:logic` | verde |
| `npm run design-system` | SISTEMA GRAFICO OK |
| `npm run save-compat` | 15 pass · 0 fail |
| `npm run career-critical` | verde (catena in && fino a `coppa-intera`, ultimo passo PASS) |

Non girati qui (prove pesanti: al trenino su GitHub Actions): gate 14/14, `partita-vera`, `griglia-mobile`, `ufficio-862`.
La riga del compito nella pre-partita **non è misurata** da un guardiano (non posso confermarlo a schermo: serve aprire una gara vera).

## Voci nuove

- Voce nuova: pezzo 2 di PO-1007 — a fine gara controllare `player.compito876.ver` sulla voce della `matchHistory` della stessa
  settimana/avversario, dirlo al giocatore e muovere la fiducia (quanto? da decidere con te).
- Voce nuova: il mister in tuta o in giacca a bordo campo (scelta notturna, da confermare).
