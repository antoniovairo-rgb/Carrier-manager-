# Rapporto giro 792 (PO-1021) — la camera aspetta il nero VERO dello stacco

Ramo `sviluppo/giro792-camera-attesa-opacita`, da main 724bf265 (7.999.275). Tocca `src/12-three-match-view.jsx` (ricomposto in
`CARRIER-MANAGER-AV.html`), una sonda-guardiano (`tests/visual/misura-792.mjs`), uno script npm e una riga della MAPPA.
GAME_VERSION, main e docs/governo non toccati.

## 1. La domanda (voce del giro 758)
Lo scatto della camera che chiede lo stacco nero (7.471) aspettava **120 ms di orologio di parete dalla richiesta** e poi saltava.
Sui fotogrammi lenti l'animazione CSS dello stacco (`blackCut`) parte solo quando il browser ricalcola gli stili, dopo il commit
React: il salto poteva cadere prima del nero pieno.

## 2. Misura (opacita' vera, non orologio)
- Testimone nuovo `__CPM_CAM792` (solo sonde, scrive in entrambi i bracci): per ogni scatto che segue un'attesa registra
  l'opacita' VERA dello stacco (`getComputedStyle` sull'elemento `data-cut758`) nel fotogramma dello scatto, il tempo
  dell'animazione (`getAnimations().currentTime`), l'attesa in ms, le richieste e se lo scatto e' stato forzato.
- Le scene che armano l'attesa: stacco d'esito su tiro sbagliato/parato/murato (11 scene su 40 forzate con esito fallito,
  censite una per una). Gol e scene non di tiro non la armano. Nelle partite vere capita ~1 volta ogni 3-4 scene.
- **main (braccio rosso `CPM_NO_G792=1`), 22 scene forzate, CPU 4x: 14 scatti su 14 a nero 0.** In 11 l'animazione era a
  0 ms (lo stacco montato ma non ancora partito), in 3 lo stacco non era ancora nemmeno nel DOM. Attesa 124-192 ms, fotogrammi
  63-89 ms. Cioe' il salto di 6,6-22 u della camera era sempre a vista, non «a volte».
- Prima misura con corpi accesi e CPU 3x (partite vere): 2 su 2 a nero 0; con le scene forzate e corpi accesi il caso compare
  di rado (1 su 11) e la sonda costa 6 min: il guardiano gira a corpi spenti e CPU 4x (`CPM_GLB=1` li riaccende).

## 3. Cosa cambia (src/12, blocco dello scatto 7.471)
- L'attesa non conta piu' 120 ms: finisce nel **primo fotogramma in cui il nero vero e' opaco** fino al dipinto di quel
  fotogramma (tempo dell'animazione fra il 18% e il 52% della durata, meno un fotogramma).
- Lo stacco chiesto contiene almeno due fotogrammi del dispositivo: `D = 8 fotogrammi` fra 340 e 1200 ms (stessa regola del
  giro 758). **A 30-60 fps resta 340 ms, come prima.**
- Nero mancato (gia' in dissolvenza d'uscita) o richiesta persa (nessun commit entro max(400 ms, 4 fotogrammi)): si richiede,
  al piu' 2 volte, poi si scatta comunque. Tetto 2,5 s. La richiesta persa e' stata vista una volta (2,5 s senza nero, poi
  scatto a nero 0) e non riprodotta; con la rete nuova 2 scatti su 11 hanno usato la seconda richiesta e sono a nero 1.
- Durante l'attesa la camera resta ferma come prima (`kp=kl=0`).
- Rosso `__CPM_NO_G792` = attesa di 120 ms di parete (7.471).

## 4. Cosa NON cambia
Lo scatto immediato quando c'e' gia' un nero vivo (maschera di parete `max(300, durata)`), la prima apertura dopo la
sospensione (giro 40), il ri-taglio di staging (giro 758), lo stacco d'esito corto sotto 6 u (giro 42), la firma golden
(gli scatti con attesa sono in `hl_result` o fuori dalla scena forzata del gate), le soglie di ogni altro guardiano.

## 5. Esiti (sessione cloud)
| Controllo | Esito |
|---|---|
| `misura-792` rosso (main), 22 scene, CPU 4x | ❌ atteso: 14 scoperti su 14, tutti a nero 0 |
| `misura-792` verde, 22 scene, CPU 4x | ✅ 11 su 11 a nero 1 (animazione 117-200 ms su 483-758) · attese 269-681 ms |
| `misura-792` verde, prima stesura (senza rete per la richiesta persa), 11 scene | ❌ 5 su 6 (gi6: nessun nero in 2,5 s, scatto forzato) |
| `npm run camera-nero-792` (verde + rosso) | ✅ (le due corse qui sopra: uscita 0 e 1) |
| `camera-cut-mask` (guardiano 7.471), 12 scene | ✅ 11 snap oltre soglia, 0 nudi |
| `test:logic` | ✅ 51/51 |
| `mappa-unica` | ✅ verde |
| catena completa / gate 14/14 | ⏳ non girati qui: li fa il trenino su GitHub Actions |

Foto: `docs/sviluppo/foto-giro792/792-opacita-prima-dopo.png` (opacita' per scatto, prima e dopo) e le uscite delle due corse.

## 6. Limiti
- Sul banco i fotogrammi durano 54-93 ms e lo stacco chiesto 483-758 ms. Su un telefono a 30-60 fps lo stacco resta 340 ms e
  l'attesa dovrebbe essere di pochi fotogrammi (61-177 ms di animazione piu' l'avvio CSS), ma non l'ho misurato su un
  dispositivo: non posso confermarlo.
- L'attesa ora e' piu' lunga di 120 ms (sul banco 270-680 ms): la camera resta ferma un po' di piu' prima dello stacco.
  E' visibile? Non lo so: va guardato sul telefono.
- Il caso «richiesta di stacco persa» l'ho visto una volta sola e non ne conosco la causa.

## 7. Aperto
- Voce nuova: lo scatto immediato «sotto un nero vivo» usa ancora la maschera di parete `max(300, durata)`, che conta come
  coperta anche la dissolvenza d'uscita e i primi ms prima che l'animazione parta: da misurare con l'opacita' vera
  (`camera-cut-mask` oggi la giudica con la maschera, non col nero).
- Voce nuova: una richiesta di stacco (`onCutNeeded`) che non arriva mai a schermo per 2,5 s: vista una volta su gi6, causa
  non trovata.
