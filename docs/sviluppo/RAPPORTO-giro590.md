# Giro 590 — volti neri all'ingresso in campo (PO-736)

Data: 04/12/2026. Ramo: `sviluppo/giro590-volti-neri` (da `main` 0067f94, 7.999.249). Non toccati: `GAME_VERSION`, `main`,
`docs/governo`, `ROSSI-DICHIARATI`. Toccato: `src/16-scene-3d-cerimonie.jsx` (+ ricomposto `CARRIER-MANAGER-AV.html`).

## 1. Esito in una riga

**Sul banco il difetto continua a non nascere da solo** (come nei giri 515 e 520). Questo giro ha trovato **un buco nella difesa del
520**: se la trama della testa si perde **sulla scheda grafica** mentre la tela da cui nasce resta sana, il 520 non se ne accorge e
la testa resta nera per sempre (misurato: 25 teste nere su 25, 0 recuperate). Ora c'è un controllo che legge la trama **dalla scheda
grafica** e la ricarica: con la stessa perdita provocata, 0 teste nere su 19 dopo 14 s. È una **difesa**, non una cura dimostrata:
non posso confermare che sia questa la causa sul telefono del PO.

## 2. Cosa dice la foto 226 (misurato sulla foto e confrontato col banco)

- Le sagome nere sono teste intere con il bordo in alto irregolare. Sono nere sui giocatori della fila davanti e anche su due o tre
  della seconda fila; i compagni lontani hanno il volto normale.
- Ho provocato sul banco quattro guasti diversi e fotografato la fila alla distanza della foto (sonda `misura-590.mjs`):
  ricci con alfa persa, ricci tolti, trama della testa nera (rosso del 515), trama **incompleta** (quella che la scheda grafica
  restituisce quando il caricamento è fallito: legge (0,0,0,1)). La trama incompleta e la trama nera danno **lo stesso aspetto
  della foto** (testa nera, ricci neri col bordo irregolare). I ricci con alfa persa da soli no (non cambia niente di visibile).
- Quindi il difetto è «la testa legge nero dalla sua trama». Le strade sono due: la **tela** si svuota (il 520 la copre) oppure la
  **trama sulla scheda** si perde con la tela sana (memoria della scheda finita, caricamento fallito). La seconda il 520 non la
  vedeva: guarda solo la tela e se l'oggetto trama esiste (`gl.isTexture`), e un caricamento fallito lascia l'oggetto valido.

## 3. Riproduzione (prima della correzione)

Percorso vero carriera → prepartita → ingresso, notte, corpi accesi, 412×915. A ingresso +1 s la sonda scrive nero (alfa 1)
**direttamente nella trama sulla scheda grafica** di ogni testa e nell'atlante dei ricci, senza toccare le tele.

| Momento | Teste lette dalla scheda | Nere | Difesa 520 |
|---|---|---|---|
| prima della perdita | 16-20 | 0 | — |
| +14 s, senza 590 (`__CPM_NO_G590`) | 19-20 | **18-19** (atlante dei ricci perso) | perse 0 · ricotte 0 |
| +40 s, senza 590 | 25 | **20-25** | perse 0 |

## 4. Cosa cambia

`src/16`, funzione nuova `gpu590(rn, trama)` chiamata da `difesa520` (stesso giro di ~1,5 s nel ciclo della partita):
- aggancia il livello 0 della trama a un framebuffer, legge **una riga** (quella di mezzo) e la confronta in 9 punti con la tela;
- «persa» = framebuffer incompleto, oppure il 60% dei punti confrontabili diverso (somma delle differenze > 60; un punto
  trasparente sulla tela conta se la scheda dice alfa > 128 — è il caso dei ricci che diventano quadratini neri);
- persa → ricarica subito (`needsUpdate` + `renderer.initTexture`: una testa che in quel momento non si disegna altrimenti non si
  ricaricherebbe — misurato: senza `initTexture` restavano 18 nere su 25); dopo 2 ricariche che non bastano → testa nativa e
  ricottura (strada del 520, motivo `gpu`);
- 3 trame per giro a rotazione, l'atlante dei ricci un giro su quattro;
- testimone del taccuino (riga `TESTE520`): per ogni testa in quadro `tr.gpu` = {st, conf, div, nero, px}, per i ricci
  `ricci.gpu`, contatori `dif.gpuC` (controlli) e `dif.gpuR` (ricariche). Se ricapita sul telefono, la nota dice se la trama
  sulla scheda era diversa dalla tela;
- interruttore da indirizzo `?no590=1` (non si salva); rosso `__CPM_NO_G590`.

## 5. Cosa NON cambia

Cottura delle teste, tele, memoria su disco 502, rilascio 508, attributi del 520, cerimonie con renderer proprio (la difesa gira solo
nella scena della partita, come il 520). Nessun salvataggio toccato.

**Costo misurato sul banco:** 1,1 ms per trama (mediana su 90 letture, p95 1,6, massimo 2,0), quindi ~3,3 ms ogni 1,5 s. Sul telefono
una lettura dalla scheda aspetta che la scheda finisca: **non posso confermare** quanto costi lì. Zero falsi allarmi sul banco:
91 + 43 + 70 controlli su teste sane, 0 ricariche.

## 6. Guardiano `npm run volti-gpu-590`

Verde: nessuna testa diversa prima della perdita, 0 ricariche a vuoto, dopo la perdita provocata 0 teste nere e atlante sano a +14 s.
Rosso `__CPM_NO_G590`: almeno metà delle teste nere e atlante perso. Meno di 10 trame lette = NON GIUDICATO (rosso).
Riga della MAPPA: `src/16-` in `ci-runner.mjs`.

## 7. Catena del giro

| Passo | Esito |
|---|---|
| `volti-gpu-590` verde / rosso | ✅ 0/19 nere · ✅ rosso visto 18/19 nere, atlante perso |
| `volti-difesa-520` (verde M+T) | ✅ 0 cadute / 0 cadute, interruttori ok |
| `memoria-275` | ✅ scene 1 · renderer 2→2 · heap dopo GC 319 MB |
| `mappa-unica` | ✅ |
| `test:logic` | ✅ 51/51 |
| `save-compat` | ✅ 15/15 |
| rossi M/T di `volti-difesa-520`, `volti-neri-515`, `teste-470`, `teste-502`, `volti-507`, `tocco3d-219`, gate 14/14 | **non eseguiti** in questo giro (tempo): da girare nel treno. Il codice nuovo gira dentro `difesa520`, che `volti-difesa-520` ha esercitato |

## 8. Foto (banco, nessun nome)

`docs/collaudo-po/590-volti-gpu-prima-dopo.jpg` (anche in `/mnt/project-files/giro590/`): a sinistra la perdita sulla scheda appena
provocata (teste nere come nella foto 226), al centro +14 s senza difesa (ancora nere), a destra +14 s con la difesa 590 (volti normali).

## 9. Cosa resta al PO

- Riprovare sul telefono. Se le teste nere tornano: ⚠️ e nota. Nella riga `TESTE520` guardare `tr.gpu.div` (trama diversa sulla
  scheda) e `dif.gpuR` (ricariche fatte). Poi la stessa partita con `?no590=1` per sapere se la difesa interviene.
- Se la nota dice trama sana sulla scheda e testa nera lo stesso, la causa è un'altra (per esempio nel programma della testa) e
  questa difesa non la tocca.
