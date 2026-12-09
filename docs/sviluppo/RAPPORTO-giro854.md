# Rapporto giro 854 — PO-975 «Lo spogliatoio prima della partita» (pezzo 1 di 2-3)

Ramo `sviluppo/giro854-spogliatoio-1`, base main 0b8071b (7.999.278). GAME_VERSION e docs/governo non toccati.

## Cosa vedi
Nelle partite che contano, dopo le formazioni, «Ingresso in campo» apre prima lo spogliatoio (13 s, poi nero e si passa all'ingresso, che parte dal tunnel):
- 0-4 s: carrellata sulla stanza. Panca lunga davanti a 9 armadietti (+2 sul fianco), targhette con numero e cognome degli 11 titolari, maglie appese col numero e il cognome (quelle dei titolari che non sono in quadro), fascia col colore del club, plafoniere, lavagna tattica, porta «TUNNEL ▸». Cinque compagni seduti: due chini sugli scarpini, tre seduti.
- 4-8,6 s: il mister in giacca, in piedi al centro, ripreso dal basso fra i compagni. Sotto, il suo nome e la frase di carica. Batte le mani una volta. Alla fine i compagni seduti applaudono.
- 8,6-12 s: la camera passa all'eroe, che si alza (clip `sit-to-stand`), poi resta in piedi.
- 12-13 s: dissolvenza al nero, poi l'ingresso in campo.
- «Salta ⏭» sempre in alto a destra (44 px di altezza minima). Anche Invio salta.

Foto (GLB acceso, telefono 412x915): `docs/sviluppo/giro854/spogliatoio-2_5s.jpg` (stanza), `-6_2s` (mister e frase), `-9_8s` (eroe che si alza), `-11_6s` (eroe in piedi).

## Quando parte
`contaSpogliatoio854` (src/16): finale, Nazionale, derby (dal tipo dell'ingresso del giro 206), oppure il debutto in carriera (`totalMatches` 0 e storico vuoto). Mai nel provino. Una volta per partita. «Salta l'ingresso» sulle formazioni va dritto alla partita, senza spogliatoio.

## La frase del mister
24 frasi scritte, 6 stili del mister (Offensivo, Difensivo, Bilanciato, Pressing, Contropiede, Possesso Palla) per 4 tipi di partita. In Nazionale parla il CT (`misterInPartita`). Nomi tutti inventati, `audit-copyright` verde.

## Come è fatto (invarianti rispettate)
- Corpi: gli stessi del ritiro (corpoCG23 lod1, maglie della partita kitCG489 col numero, statura dalla figurina 412/431, giacca del mister del giro 573). Nessun asset nuovo: la stanza è fatta di scatole e tele disegnate.
- Spalle (146): `_spalle146` dopo la clip, su ogni corpo, ogni fotogramma.
- Pelle (240): `figurina240` su tutti i corpi con nome, `rifaiPelle240` periodico, testimone `misuraPelle240`, compensazione MISURATA in `RESA240.spogliatoio` (una per ruolo).
- Tocco (213/219): il tasto prende lo strato `tocco213` come gli altri; il ciclo 3D cede il fotogramma quando `__CPM_TOCCO219` lo chiede.
- Piedi a terra: le clip hanno il bacino inchiodato (misurato con `misura-854.mjs`: `sit-to-stand` a t=0 piedi a 0,708 m e bacino a 1,099; in piedi piedi a 0,126). Ogni corpo tiene la suola a terra a ogni fotogramma: seduto il bacino scende sulla panca, alzandosi sale.
- Il busto chino dei due compagni viene riscritto in assoluto dalla posa della clip ferma (giro 261), mai sommato.
- La cronologia va sull'orologio della pagina: su un telefono lento la scena dura 13 s comunque (in headless 5 fps: 13,0-13,3 s di scena).
- Sotto `?cpmtest=1` la scena è spenta salvo `window.__CPM_SPOG854`: gate e guardiani che passano dalle formazioni non cambiano.

## Guardiano `npm run spogliatoio-854` (riga src/16 della MAPPA)
Verde (ultimo giro, GLB acceso):
| controllo | misura |
|---|---|
| QUANDO | derby/finale/nazionale/debutto sì, partita normale e provino no |
| CORPI | 7 corpi, 7 figurine |
| MAGLIE | 5 maglie appese (1, 2, 7, 11, 10), 11 targhette |
| FRASE | frase del mister visibile mentre parla |
| ALZATA | bacino dell'eroe seduto 0,514 m, in piedi 1,087 m |
| TERRA | 0 scatti oltre 1,5 m/s (massima 1,03 m/s) |
| SPALLE | 833 chiamate |
| SALTA | visibile in 27 campioni su 27 |
| DURATA | fine da sola a 13,29 s di scena |
| SALTO | dal tocco alla fine: 1 ms |
| PELLE | 6 visi, mediana dE 8,9 (soglia 12), 67% entro soglia, massima 17,6 |
| PARTITA VERA (`CPM_VERA=1`) | salvataggio save-190, derby forzato: formazioni → «Ingresso in campo» → spogliatoio → «Salta» → ingresso (walkout) |

Rosso `__CPM_NO_G854`: tutto rosso (banco chiuso, nessun tipo di partita accettato). Esito: `PASS (verde VERDE · rosso ROSSO)`.

## Catena (completa richiesta: tocco partita, src/15)
- check-src: identico byte per byte.
- mappa-unica: verde.
- design-system: OK. test:logic: 51/0. save-compat: 15/0. typing-shortcuts: verde. audit-copyright: verde.
- NON girati qui (al trenino): validate-situations, replay, career-critical, partita-vera, test:vision. La scena è spenta sotto `?cpmtest=1`, quindi non mi aspetto effetti sul gate, ma non posso confermarlo senza la corsa.

## Scelte notturne (la più sobria, da confermare)
1. «Debutto» = prima partita della carriera. Non il debutto con un club nuovo, né il primo gettone in Nazionale (la Nazionale conta già sempre).
2. I compagni «si allacciano gli scarpini» con la clip `sit-to-stand` ferma a 0,6 s più il busto chino di 0,6 rad: non esiste una clip di allacciatura. Si legge come «chino sugli scarpini», le mani non arrivano ai lacci.
3. I giocatori in quadro sono già in divisa; le maglie appese sono quelle dei titolari che non sono in quadro.
4. Il tipo di partita viene dall'ingresso del giro 206: la «big match» (peso ≥ 7) e le coppe europee non finali NON aprono lo spogliatoio.
5. Applausi e gesti del mister: clip esistenti (`rohr-clap-twice-hand-up`, `sit-clap`).

## Cosa resta aperto (pezzi 2-3)
- Pelle: due visi fuori soglia (un compagno chino 17,6, l'eroe 12,8 a scena ferma a 6 s). Mediana dentro, non tutti dentro.
- Nessuna musica né voce del mister.
- La stanza è sobria (pareti lisce, niente docce né panchina a ferro di cavallo).
- Il passaggio dallo spogliatoio al tunnel è un taglio al nero, non una camminata.
- Non provato su telefono vero: i tempi sono sull'orologio, ma la fluidità reale non posso confermarla.
- PO-1008 (spogliatoio dopo una sconfitta pesante) potrà riusare questa stanza.

Voce nuova: nessuna.
