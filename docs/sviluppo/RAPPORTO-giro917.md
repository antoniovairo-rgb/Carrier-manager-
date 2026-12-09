# Giro 917 · PO-1116 — testi della pre-partita quando entri dalla panchina

**Modello:** Sonnet 5.5 (solo testi, nessuna logica del motore).

## Sintomo
Entrando dalla panchina la pre-partita diceva comunque «Vedi le formazioni, entri in campo e giochi tutti i 90 minuti.» sotto «Gioca la partita», e sotto «Gioca solo i momenti salienti» «Giochi solo le tue azioni, il resto della partita scorre veloce».

## Cosa cambia
- `src/13-prepartita-formazioni.jsx`: nuova `_testi917(dallaPanchina)` (due coppie di testi) e prop `benchMin` di `MatchdayCard`; le 4 copie del testo dei salienti e la nota di «Gioca la partita» passano da lì.
- `src/15-live-match.jsx` (1 punto): `MatchdayCard` riceve `benchMin={benchStart?benchMinute:null}`.
- Da titolare i testi sono identici a prima.
- Dalla panchina: «Parti dalla panchina: vedi le formazioni, guardi la gara e giochi dal momento in cui il mister ti chiama in campo.» e «Parti dalla panchina: la gara scorre veloce fino al tuo ingresso, poi giochi solo le tue azioni. Il risultato lo decide la stessa partita.»

## Dubbio e strada prudente
La richiesta diceva «il testo deve dire da quando entri». Ma la decisione del PO nel 7.140.0 («non indicare da nessuna parte il minuto in cui entrerà l'eroe dalla panchina», commento in `calcCoachDecision`, src/08) vieta di scrivere il minuto. Ho scelto la strada prudente: i testi dicono che si parte dalla panchina e si entra a partita in corso, **senza il minuto**. Se il PO vuole il minuto in chiaro, serve una decisione che revochi la 7.140.0: la modifica è una riga (`benchMin` è già passato al componente).

## Prova fotografica 412x915
`/mnt/project-files/giri/917-prepartita-panchina-prima-dopo.jpg` (sinistra prima = main, destra dopo). Scena provocata dalla sonda: salvataggio ovr93 con fiducia 20 e stanchezza 85, che il gioco manda in panchina.

## Verifica (catena grafica, nessuna modifica a motore/carriera)
test:logic 51/51 · design-system verde · griglia-mobile uscita 0 (14 schermate × 5 larghezze) · save-compat 15/15. `build-src`/`check-src` identici. Non girati qui: career-critical e le prove pesanti (al trenino su GitHub Actions). Nessun bump di GAME_VERSION (lo fa il rilascio automatico).

Voce nuova: se si vuole il minuto d'ingresso nel testo, revocare la decisione 7.140.0 (da chiedere al PO).
