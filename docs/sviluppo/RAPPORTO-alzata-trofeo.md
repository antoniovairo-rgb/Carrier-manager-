# Rapporto — presa del trofeo sulla parata

**Voce nuova:** collaudo PO 08/12 21:33 (foto della parata «CAMPIONI!», FC Partenope, piatto alzato sul pullman) —
«Le braccia e le mani non sono perfette all'alzata del trofeo». Numero di giro e PO: da assegnare dal treno.

## Causa misurata
Sonda sul banco (`__CPM_PARATA198_C`, primo piano `__CPM_PARCAM192`, corpi CGTrader accesi):
- la clip `mx-victory` ferma all'apice tiene le braccia **tese** (gomiti 177,6 gradi) e le mani vicine davanti al centro;
- il trofeo veniva messo nel **punto medio delle mani**: le mani stavano appoggiate sulla faccia del piatto
  (o sul corpo della coppa), mai sul bordo ne' sui manici. Misurato dal guardiano: palmo a 8-9 cm dal bordo
  e **dentro il disco** (0,48-0,54 del raggio), braccio a 6,7 cm dalla testa.

## Correzione (src/16, `alzataTrofeo` + `alzataRipristina`, chiamate da `ParataBus3D`)
- Il trofeo si mette dove le braccia arrivano con i gomiti appena piegati (polso a 0,965 della lunghezza del braccio,
  tre passi di aggiustamento), sopra la testa con il viso libero.
- Le mani vanno sul **bordo** del piatto (in basso ai lati, 25 gradi sotto l'orizzontale) o sulla parte bassa-esterna dei
  **manici** della coppa; IK a due ossa con i gomiti in fuori; palmo verso il bordo, dita lungo il bordo e chiuse.
- La posa si riscrive in assoluto a ogni fotogramma (`alzataRipristina` prima della clip): clip in pausa e `_corrPostura23`
  non vedono mai l'uscita dell'IK come ingresso (invariante del giro 261). Misurato: la posa non deriva in 3 s.
- Rosso: `window.__CPM_NO_ALZATA` = presa di prima.

## Misure (guardiano `npm run alzata-trofeo`, verde + rosso)
| braccio | presa L/R (m) | gomiti | palmo fuori dal trofeo | braccio-testa | trofeo-viso |
|---|---|---|---|---|---|
| piatto | 0,029 / 0,029 | 150,4 / 148,5 | 1,10 del raggio | 0,105 | +0,18 |
| coppa | 0,029 / 0,029 | 150,2 / 148,8 | +0,094 | 0,103 | +0,04 |
| rosso (prima) | 0,077 / 0,094 | 177,6 / 177,6 | 0,54 / 0,48 (dentro) | 0,067 | +0,005 |

Compagni sul tetto (esultanze Rohr): nessun braccio nella propria testa, margine minimo 9,3 cm in 3 s di campioni.
Non ho trovato difetti da correggere sui compagni.

## Guardiani girati sul banco
- `alzata-trofeo` verde (rosso come deve).
- `cerimonie-192` verde (alla prima taratura, gomiti 139,8 contro la sua soglia 140: ritarato il braccio a 0,965, ora 145,2).
- `parata-705` verde. `mappa-unica` verde. `check-src` ok.
- Non girati qui (al trenino su GitHub Actions): gate completo e resto della riga src/16.

## Foto
- `alzata-trofeo/alzata-prima-dopo-vicino.jpg` (piatto e coppa, prima/dopo)
- `alzata-trofeo/alzata-prima-dopo-412.jpg` (primo piano a 412 px) · `alzata-prima-dopo-412-regia.jpg` (inquadratura del gioco)

## Fuori ambito
Il podio della premiazione e il trofeo in partita (src/12, `presaCoppa192`) non sono stati toccati: stessa regola di presa
per punto medio, da guardare in una voce a parte se il PO lo vede.
