# Rapporto giro 857 — PO-1083 + PO-1084 «Il figlio d'arte», pezzo 3 (la famiglia fuori dalla creazione)

Ramo `sviluppo/giro857-figlio-arte-3`, base `sviluppo/giro852-figlio-arte-2` (df0d361: contiene i giri 850 e 852, su main 0b8071b,
7.999.278). Toccati: `src/08` (scheda del salvataggio legge il padre), `src/17` (componente «La famiglia», scheda del salvataggio,
pagina dell'addio), `src/18` (Home e Profilo), HTML ricomposto, guardiano nuovo, script npm e riga di MAPPA. GAME_VERSION e
docs/governo non toccati.

## Com'era (braccio rosso `__CPM_NO_G857`, misurato)
Il padre salvato dal giro 850 in `player.famiglia` compariva solo nella creazione, nei giornali e nella pre-partita (giro 852).
Home, Profilo, pagina dell'addio e scheda del salvataggio non lo nominavano: nel rosso del guardiano tutti e cinque i controlli
sul padre falliscono (nessun «Figlio di…», nessuna «La famiglia»).

## Cosa cambia
- **«La famiglia» (PO-1083):** una fisarmonica «👨‍👦 La famiglia» con una riga per generazione, dalla più vecchia: Trisnonno,
  Bisnonno, Nonno (da `famiglia.avi`), Padre, e in fondo «Tu». Per ognuno: gol · assist · presenze · stagioni · trofei e, per gli
  avi, l'ultimo club. «Tu» usa i numeri di carriera di oggi (`totalGoals`, `totalAssists`, `totalMatches`, stagioni dallo storico,
  trofei). Sta in due posti:
  - **Profilo**, gruppo «Storia», subito dopo «Biografia» (dove c'era l'Albo d'oro personale prima del 7.999.49);
  - **pagina dell'addio**, subito dopo «🏆 Albo d'Oro».
- **«Figlio di …» (PO-1084):**
  - **Home** (figurina in alto col nome): una riga dorata «👨‍👦 Figlio di Marco Ferrante» sotto nazione · ruolo · età;
  - **scheda del salvataggio** nel menu iniziale: la stessa riga sotto il nome. `storage.listSlots` aggiunge `figlioDi` letto da
    `famiglia.padre.nome` (solo lettura).
- **Salvataggio:** nessun campo nuovo; si legge solo ciò che scrive il giro 850. Niente SAVE_VERSION.

## Scelte notturne (la più sobria, da confermare quando vuoi)
1. **Quale «albo».** Nel gioco l'«Albo d'Oro» personale sta solo nella pagina dell'addio (nel Profilo è stato tolto dal
   7.999.49 perché ripeteva la Bacheca trofei). Ho messo «La famiglia» in entrambi: accanto all'Albo d'Oro dell'addio e nel
   Profilo, gruppo «Storia». Non l'ho messa negli albi delle leghe (campioni per stagione), dove il padre non c'entra.
2. **Niente confronto «chi è meglio»** in questa scheda: i numeri stanno uno sotto l'altro; il paragone alla stessa età lo fanno già
   i giornali (giro 852).
3. **Avi oltre il nonno:** si chiamano Bisnonno e Trisnonno (il giro 850 ne tiene al massimo 3).
4. Nella scheda del salvataggio la riga «Figlio di…» c'è anche a carriera conclusa.

## Controlli
- `npm run figlio-857` (nuovo): **verde 6/6, rosso bocciato su 5 controlli.** Numeri del verde: Home «👨‍👦 Figlio di Marco
  Ferrante»; Profilo con 2 righe di famiglia («Nonno Giorgio Ferrante 88 gol · 40 assist · 310 presenze · 12 stagioni», «Padre
  Marco Ferrante 431 gol · 120 assist · 600 presenze · 16 stagioni · 3 trofei · ultimo club FC Partenope») + «Tu Luca Ferrante
  0 gol · 0 assist · 0 presenze» (= `totalGoals`/`totalMatches` della fixture); pagina dell'addio con le stesse 2 righe; scheda del
  salvataggio dopo una riapertura «Figlio di Marco Ferrante»; 0 errori di pagina in entrambi i bracci.
- `npm run save-compat`: 15 pass · 0 fail.
- `npm run career-critical`: verde (uscita 0, ultimo passo «✅ PASS»).
- `npm run design-system`: «✅ SISTEMA GRAFICO OK».
- `npm run test:logic`: 51 pass · 0 fail.
- `npm run mappa-unica`: verde (figlio-857 nella riga `src/1[17]`).
- `node tools/check-src.mjs`: HTML ricomposto dai frammenti.
- Non girati qui (al trenino): `griglia-mobile`, catena completa, gate 14/14, partita-vera. Il motore di partita non è toccato:
  solo testi e una fisarmonica in schermate di carriera e menu.

## Foto (412 px, ritagliate; nomi inventati, «Marco Ferrante» è un nome di prova)
`docs/sviluppo/giro857/`: `verde-home-412.png` / `rosso-home-412.png`, `verde-profilo-412.png`, `verde-addio-412.png`,
`verde-slot-412.png` / `rosso-slot-412.png` (tagliata a sinistra, senza il volto della figurina). Nel rosso Profilo e addio
non hanno la sezione, quindi non c'è foto.
⚠️ Sul banco l'emoji 👨‍👦 esce come un solo segno (font del banco); sul telefono non posso confermarlo, è la stessa emoji del giro 850.

## Cosa resta aperto
- Voce nuova (dal giro 852, non toccata qui): il padre in tribuna anche nel 3D.
- Non posso confermare l'aspetto della riga «Figlio di…» in Home con nomi di padre molto lunghi oltre i 22 caratteri: va a capo
  (`overflowWrap:anywhere`), non tronca. Nella scheda del salvataggio tronca coi puntini.
