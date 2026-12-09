# RAPPORTO giro 905 — PO-594 punto 3: «su tiro fallito il pallone esce di lato a fondo campo invece di fermarsi sulla linea»

Base `origin/main` 6bc514d (7.999.278 + governo). Ramo `sviluppo/giro905-tiro-fuori-fondo`.

## Esito: NON si riproduce sul gioco di oggi. Nessuna modifica al gioco.

Il mandato chiedeva di riprodurlo prima di correggere e di fermarsi se non si riproduce. Misura con la sonda nuova
`tests/visual/misura-905.mjs` (riusa `caso` di `misura-301.mjs`: corpi GLB accesi, pagina nuova per scena, fotogramma per
fotogramma fino a 1,2 s di scena dopo la fine di arco e post-arco).

### Gioco com'e' (20 tiri falliti: punizione del PO «Piazzato» a 83,8/36, tiri, teste; fuori · palo · fallito col tipo del gioco)
- Barriera del giro 301 (quella che tiene il pallone SULLA linea, x 48,55) intervenuta: **0 scene su 20**.
- Fotogrammi col pallone in rete: **0**.
- Tiri **fuori** (10 su 10): il pallone finisce a **x 48,5, |z| 4,36–5,15**, cioè oltre il palo (3,66), a fondo campo, di lato:
  e' gia' quello che il PO ha scelto. Lo fanno il blocco del giro 223/367 (bersaglio di lato) e `_z367` dopo il volo.
- Palo e «fallito» con respinta: il pallone torna in campo (x 39–43), come deve.

### Provocato (`__CPM_RETE301`: il collaudo mette il bersaglio dell'arco DENTRO la porta; il gioco da solo non lo fa) — 8 tiri
- La barriera interviene in 8 scene su 8, per **1–5 fotogrammi** (durante l'arco o la deviazione `deflect`), poi il pallone esce di lato:
  fuori/fallito finiscono a **x 48,5, |z| 3,73–5,01** (5 scene), parate respinte a x 39,1 (3 scene).
- Fermi sulla linea fra i pali a fine scena: **0**. Fotogrammi in rete: **0**.

Conclusione: il comportamento chiesto dal PO c'e' gia'. L'unico residuo e' nel caso PROVOCATO (che il gioco non produce):
1–5 fotogrammi col pallone tenuto sulla linea prima di uscire di lato. Non l'ho toccato, come da mandato.

## Guardiani
Nessun file del gioco cambiato: `tiri-367` e `outcome-not-goal` non sono stati rigirati (nessun diff su `src/` ne' sul ricomposto).
Aggiunta solo la sonda `tests/visual/misura-905.mjs` (nessuno script npm la nomina: neutra per il trenino, regola giro 328).

## Voce nuova (per il treno)
Voce nuova: (facoltativa, bassa priorita') allineare la barriera di ultima istanza del giro 301 alla scelta del PO: quando interviene,
spingere il pallone oltre il palo (z ±4,5 come il guardiano 7.530) invece di tenerlo a x 48,55; oggi si vede solo provocato
(`__CPM_RETE301`), per 1–5 fotogrammi. Da fare solo se il PO rivede il difetto in partita.

## Comandi
```
CPM_CHROME=/opt/pw-browsers/chromium CPM_NAT=1 CPM_SOLO_NAT=1 CPM_PAR=4 node misura-905.mjs   # gioco com'e'
CPM_CHROME=/opt/pw-browsers/chromium CPM_PAR=4 node misura-905.mjs                            # provocato
```
