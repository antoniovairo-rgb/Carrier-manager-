# Rapporto giro 858 — PO-975 «Lo spogliatoio prima della partita» (pezzo 2)

Ramo `sviluppo/giro858-spogliatoio-2`, base `sviluppo/giro854-spogliatoio-1` (80c815f). GAME_VERSION e docs/governo non toccati.

## Cosa vedi adesso
- 0-3,5 s: la stanza. I due compagni chini stanno piegati verso gli scarpini.
- 3,5 s: parla il mister. I due chini **alzano la testa** per ascoltarlo (in 0,8 s), poi applaudono con gli altri a 6,4 s.
- 7,4-9,8 s: camera sull'eroe, che si alza.
- 9,9-14,4 s: **l'eroe cammina fino alla porta «TUNNEL ▸»** (5,9 m, passo 1,4 m/s), ripreso di tre quarti dal centro della stanza con la porta in quadro. Il nero arriva mentre lui ci entra (inizia a 13,5 s, con l'81% della strada fatta). Poi l'ingresso in campo, come prima.
- La scena dura 14,4 s (era 13): la voce chiedeva 10-15 s.

Foto GLB accesa, telefono 412x915: `docs/sviluppo/giro858/spogliatoio-2_5s.jpg` (stanza) · `-6_2s` (mister) · `-9s` (eroe che si alza) · `-11s` e `-12_6s` (camminata verso il tunnel).

## La pelle: causa misurata
Sonda `tests/visual/misura-858.mjs` (testimone 240, scena ferma a 6 s, CIE76 contro il viso della figurina, stesso metodo di pelle-240).
- **Compagno chino (17,6 nel rapporto 854, 40 nelle mie corse):** il primo piano del testimone non guardava un viso. Con la clip ferma a 0,62 s + busto 0,6 + collo 0,35 rad la testa stava a 0,62 m da terra fra le ginocchia, piegata oltre l'orizzontale; il primo piano finiva dietro la testa e leggeva i capelli (foto della sonda: la nuca). Nel gioco quel viso non si vede mai. Rimedio: i chini alzano la testa quando parla il mister (testa più bassa a 5-7 s: 1,10 m). Ora quel compagno (Greco) misura **11,4**.
- **Eroe 12,8:** luce dello spogliatoio ritarata per l'eroe (`RESA240.spogliatoio.eroe` 4,7/4,0/3,5 → 5,6/4,36/3,8): **9,5**. Mister ritarato anche lui (10,4 → **3,7**).

## Cosa resta fuori soglia (onesto)
Alzando la testa, il **secondo** compagno chino (Leone, il viso più scuro della rosa di prova) è diventato misurabile per la prima volta: **dE 26-28** (reso 91,68,40 contro 173,109,74 della figurina: esce circa il 55% più scuro). Non l'ho portato in soglia: la compensazione della scena è un moltiplicatore per ruolo, tarato su visi chiari (Conti 4,3, Riva 8,5, Sala 8,9), e su un viso scuro la resa non scala allo stesso modo. Prova: scambiando di posto Leone e Conti, Conti al posto di Leone misura 9,3, Leone al posto di Conti esce invece troppo chiaro (22,7), quindi non è solo la luce del posto. Non posso confermare la causa senza un altro giro. Totale: 7 visi, mediana 8,9, 86% entro soglia (era 6 visi, 67%).
Voce nuova: «Pelle dei visi scuri nello spogliatoio: un solo moltiplicatore per ruolo non basta (Leone dE 26-28)».

## Come è fatto
- `TEMPI858` (src/16) sostituisce `TEMPI854`; nuovo momento 3 = camminata, 4 = nero.
- Camminata: posizione in funzione dell'orologio della pagina (rampa 0,6 s, poi passo costante: su un telefono lento la scena non si allunga), rotazione verso la porta nei primi 0,6 s, clip `walk` col passo scalato sulla velocità vera (misurato con la sonda: il piede d'appoggio scorre a 1,83 m/s a velocità 1 su un corpo di 1,8 m), suola a terra a ogni fotogramma come prima, regola delle spalle dopo la clip.
- Testimoni nuovi in `window.__CPM_G854`: `cammina` (strada, distanza dalla porta, quota di strada al nero, velocità d'orologio) e `chini` (testa più bassa dei chini nel tempo, in tutti e due i bracci).
- Rosso `window.__CPM_NO_G858`: la scena del giro 854 com'era (taglio al nero, chini fino alla fine, luce di eroe e mister di prima, `RESA240_SPOG854`).
- Il testimone 240 condiviso NON è toccato (ho provato a correggerne il verso del primo piano per le teste piegate oltre l'orizzontale, poi l'ho tolto: fuori ambito, e il viso fra le ginocchia resta comunque coperto dalle gambe).
- Musica e voce: non aggiunte (scelta sobria: nessun file audio nuovo; la frase resta scritta).

## Guardiano `npm run spogliatoio-854` (stessa riga src/16 della MAPPA)
Tre bracci. Verde (ultima corsa, GLB acceso, foto):
| controllo | misura |
|---|---|
| CAMMINA | 5,93 m fatti, 0 m dalla porta a fine scena, nero con l'80% di strada, 1,41 m/s, clip walk |
| TESTE | testa più bassa dei chini a 5-7 s: 1,099 m |
| EROE | dE 9,5 (soglia 12) |
| PELLE | 7 visi, mediana 8,9, 86% entro soglia, massima 28,3 (Leone) |
| DURATA | 14,45 s di scena |
| ALZATA, TERRA, SPALLE, SALTA, SALTO, QUANDO, CORPI, MAGLIE, FRASE | verdi come nel 854 (terra: massima 1,1 m/s) |

Rosso `__CPM_NO_G854`: tutto rosso. Rosso `__CPM_NO_G858`: CAMMINA null, TESTE 0,624 m, EROE 12,8 → rosso. Esito: `PASS (verde VERDE · rosso ROSSO · rosso858 ROSSO su CAMMINA/TESTE/EROE)`, due corse di fila.

## Catena
- check-src: identico byte per byte. mappa-unica: verde. design-system: OK. test:logic 51/0. save-compat 15/0. typing-shortcuts: verde. audit-copyright: verde.
- NON girati qui (al trenino): validate-situations, replay, career-critical, partita-vera, test:vision, pelle-240. Ho toccato `resa240` solo nel ramo `spogliatoio` (le altre scene leggono gli stessi valori di prima), ma senza la corsa di pelle-240 non posso confermarlo.
- `CPM_VERA=1` (partita vera dal salvataggio) non rigirato: il percorso formazioni → spogliatoio → ingresso non è cambiato.

## Scelte notturne (la più sobria)
1. I chini alzano la testa alla voce del mister, invece di restare piegati: è anche ciò che fa una squadra quando il mister parla.
2. Cammina solo l'eroe; i compagni restano seduti ad applaudire.
3. Scena allungata a 14,4 s (dentro i 10-15 della voce), momenti precedenti anticipati di 0,5-1,2 s.
4. Niente musica né voce.

## Cosa resta aperto
- Pelle del viso scuro (sopra).
- Non provato su telefono vero.
- La stanza resta sobria (pareti lisce).
