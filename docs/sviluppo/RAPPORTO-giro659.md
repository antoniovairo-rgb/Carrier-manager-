# Rapporto giro 659 — PO-814, PO-815, PO-816, PO-817 (incongruenze della carriera)

Ramo `sviluppo/giro659-incongruenze-carriera`, da main 7.999.260 (883983d2). File toccato: `src/18-career-app.jsx`
(+ HTML ricomposto). Nessun tocco a src/12, GAME_VERSION, docs/governo.

## Misura del difetto su main (braccio rosso = codice di main, salvataggio sintetico)

Caso: Deutsche Liga (zona Europa = primi 7), club prestigio 70 → obiettivo «Finisci nei primi 6», 10 giornate, 7° posto
a −3 dal 6° e +1 sull'8°; patrimonio €52.000; compagno d'attacco con legame 40; popolarità 99; Coppa ai Quarti con gli Ottavi vinti.

| Voce | Main (rosso) | Giro 659 (verde) |
|---|---|---|
| 814 | Club: «7° · sotto l'obiettivo **+1 sulla zona Europa**» | «7° · sotto l'obiettivo **−3 dall'obiettivo**» |
| 815 | «Investi un quarto del patrimonio · **€10 mila**» = 19% | «**€13 mila**» = 25% |
| 816 asse | «in campo vi trovate **a memoria**…» con un Conoscente (legame 40) | «L'intesa con X: cominciate a cercarvi, l'intesa sta nascendo» |
| 816 curva | popolarità 99 (Idolo) → «**Uno di passaggio** (per ora)», punteggio 17 | «Beniamino della curva», punteggio 32 |
| 817 | Calendario «KCC · **Fase Eliminatoria**»; Coppe «**✅ QUARTI**» sul turno in corso | «KCC · **Quarti di Finale**»; «**⏳ Quarti di Finale**» |

Tutte e quattro riprodotte su main.

## Cause e correzioni

- **814** `rigaObiettivo298`: con obiettivo «primi N» ≤ zona Europa l'ambizione resta «europa» e la distanza si
  misurava sul 7° (`P(nAlta-1)`), mentre «in linea / sotto» accanto usa N. Ora, se N < posti europei, la riga misura
  il posto dell'obiettivo («±k dall'obiettivo / sull'obiettivo»), come già fa il caso «posto» del giro 530.
  L'«Ambizione del club» non cambia (resta «Qualificarsi in Europa»).
- **815** l'importo era `floor(25% / 10.000) × 10.000`: con €52 mila → €10 mila. Ora si arrotonda a mille euro
  (`quarto659`), scarto massimo sotto €1.000 (≥24% sopra la soglia di €40 mila, che non cambia). Stessa funzione
  per testo e pulsante.
- **816 asse** l'episodio nasceva solo dai risultati (2 vittorie e 2 gol nelle ultime 3), senza guardare il
  legame mostrato dal Club. Ora sotto 50 (Alleato) esce «L'intesa con X» senza «a memoria»; da 50 in su il testo
  di prima. Stessa chiave «asse», stessi effetti (+3 legame, +2 chimica, +1 morale).
- **816 curva** la popolarità pesava 0,15: 99 → 15 punti, contro i 32 di «Beniamino». Ora con popolarità 80+
  (gradino «Idolo» di `GRADINI`) il legame con la curva parte almeno da Beniamino; «L'idolo della Sud» resta
  riservato alla storia col club (stagioni, gol, fascia).
- **817** il Calendario scriveva sempre «Fase Eliminatoria» pur avendo in calendario `cupRoundName`/`euroPhase`;
  la scheda Coppe aveva le chiavi sbagliate (`quarters`/`semi` invece di `quarti`/`sf` → «QUARTI», «SF» grezzi)
  e metteva ✅ davanti al turno **in corso**. Ora un'unica tabella `KO_NOME659` (Ottavi/Quarti di Finale,
  Semifinale, Finale) per Calendario, scheda Coppe e riquadro europeo della Home (che non aveva i Quarti); il turno
  in corso ha ⏳, non ✅, e non va a capo (nowrap).

Rosso `__CPM_NO_G659` = tutto com'era.

## Cosa NON cambia

Regole della zona Europa e delle coppe (giri 530/763), obiettivi del club, soglia €40 mila, esiti dell'investimento,
effetti degli episodi dello spogliatoio, punteggio curva sotto popolarità 80, tabellone KO già giocato.
Nessun campo nuovo nel salvataggio.

## Controlli

- `npm run incongruenze-659` (nuovo): **verde** nessun difetto · **rosso** le quattro misure cadono tutte (8 rilievi).
  Riga nella MAPPA (`src/18-|src/10-`), `mappa-unica` verde.
- `club-337` verde + rosso · `europa-530` verde + rosso.
- `node ci-runner.mjs giro incongruenze-659` (guardiano + 17 sentinelle): vedi esito in fondo.
- Non girati: catena completa e treno (li fa il treno su `lavoro/**`).

## Foto (prima = main, dopo = giro 659)

`docs/sviluppo/giro659/659-{club,ufficio,calendario,coppe}-prima-dopo.jpg` — solo i riquadri, nessun nome del
giocatore.

## Aperto

- Non posso confermare che il salvataggio visto nella caccia del giro 634 avesse esattamente questi numeri: il caso
  è sintetico e riproduce le quattro frasi descritte nel backlog.
- Voce nuova: la frase della curva in «Voci dalla città» (Home) resta «Ti osservano ancora…» anche per un Beniamino
  (sopra 60 cambia, fra 32 e 59 no); da valutare una frase intermedia.
- Voce nuova: in src/18 c'è un secondo blocco della Coppa europea sotto `false&&` (Calendario, 7.84.0) ancora con
  la tabella dei turni vecchia: codice morto, da togliere in un giro di pulizia.

## Esito del giro

`node ci-runner.mjs giro incongruenze-659` sul build finale: **17/18 verdi**. L'unico rosso, `home-298`, era il suo
oracolo che pretendeva la vecchia frase («−10 dalla zona Europa» con obiettivo «primi 6» in Liga Ibérica: proprio il
difetto PO-814). Riallineato alla regola nuova (obiettivo piu' stretto della zona → «dall'obiettivo») e riconoscimento
della testata esteso a «obiettivo» (nessuna soglia abbassata): `npm run home-298` **verde + rosso** (21/21 righe
coerenti; rosso 63 rilievi). Il gioco non e' cambiato fra il giro e questa ripetuta (solo il file del guardiano).
Verdi nel giro: incongruenze-659, mappa-unica, test:logic, save-compat, replay, migrazione-194, design-system,
tema-unico, griglia-mobile, render-3d-023, tunnel-285, web-237, career-critical, battito-264, partita-vera,
gk-dive-sync, schermate-97.
