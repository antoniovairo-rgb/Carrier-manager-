# Rapporto giro 891 — PO-1099 «nello spogliatoio il capitano che parla alza lo sguardo verso i compagni»

Ramo `sviluppo/giro891-sguardo-capitano`, base `sviluppo/giro884-gesti-parlato` (e7b635d). GAME_VERSION e docs/governo non toccati.

## Cosa vedi
Nello spogliatoio dopo la sconfitta pesante, mentre il capitano parla (beat «Capitano · nome») e gesticola (giro 884), **alza la testa e guarda i compagni seduti**, uno alla volta: cambia compagno ogni 1,7 s seguendo una sequenza fissa e ci arriva in circa 0,3 s. Lo sguardo sale in 0,5 s quando comincia a parlare e torna alla posa di idle in 0,6 s quando la camera passa a te.

Foto (corpi accesi, 412x915 a 2x, banco): `docs/sviluppo/giro891/891-sguardo-prima-dopo.jpg` — a sinistra il capitano del 884 (gesticola guardando in basso), a destra con lo sguardo sui compagni.

## Come (src/16)
- `_sguardo891(av)`: collo (40%) e testa (il resto) ruotano perché lo sguardo arrivi alla testa del compagno; rotazione totale al massimo 0,8 rad (46°).
- Lo sguardo si misura **sulle ossa**, con lo stesso metodo di `sguardo564` (src/12): il davanti del corpo portato nello spazio della testa in legame e riportato fuori con la rotazione attuale della testa.
- **Invariante 261**: collo e testa si riscrivono in assoluto a ogni fotogramma. Se il mixer non li ha riscritti (l'osso vale ancora quanto scritto da noi) si riparte dalla base salvata; altrimenti la base è la posa nuova della clip. Misurato: il mixer di idle li riscrive sempre (`rip` 0), quindi nessun accumulo possibile.
- Ordine nel fotogramma: mixer → braccia (884) → **sguardo (891)** → `terra()` → `_spalle146` (che legge il collo ma non lo scrive). Nessun Math.random.
- Rosso `window.__CPM_NO_G891`: testa di idle, come il 884.

## Misure (guardiano `npm run sguardo-891`, riga src/16 della MAPPA prima di gesti-884)
Esito: `PASS (verde VERDE · rosso ROSSO)`, due corse su due.

| controllo | verde misurato | soglia |
|---|---|---|
| ALZA | sguardo da **34,2° sotto l'orizzonte** (idle) a **7,5°**; il bersaglio (testa del compagno seduto) sta a 7,5° | sale ≥ 8°, ≤ 6° sotto il bersaglio |
| MIRA | errore sguardo↔testa del compagno da 27,2° a **0,3°**, massimo 1,2° a peso pieno (36 campioni) | ≤ 8° |
| SPAZIA | 3 compagni guardati, la testa gira di 38° di lato (131,6° → 169,3°) | ≥ 3 e ≥ 15° |
| ASSOLUTO | peso 1, 3,6 s di sguardo | ≥ 1,5 s |
| GESTO | le braccia del 884 restano (peso 1, mani +0,19/+0,32 m sopra il bacino) | ≥ 0,12 |
| CALO | peso dello sguardo a 0 dopo la scelta | 0 |

Rosso: `G.sguardo891` assente, gesto del 884 verde.

## Catena
check-src identico · mappa-unica verde · design-system OK · test:logic 51/0 · save-compat 15/0 · typing-shortcuts verde · gesti-884 PASS · spogliatoio-879 PASS · sguardo-891 PASS.
**NON girati qui (al trenino su GitHub Actions)**: spogliatoio-854, pelle-240, career-critical, validate-situations, replay, partita-vera. Il codice nuovo è tutto sotto la prop `dopo` del 879 e sotto `_g891()`.

## Scelte notturne (la più prudente)
1. Il capitano guarda un compagno alla volta (sequenza fissa) invece di tenere lo sguardo fermo al centro della panca: è il modo in cui parla chi si rivolge a un gruppo.
2. Rotazione limitata a 46° e divisa fra collo e testa: niente torsioni innaturali.
3. Lo sguardo vale solo mentre parla il capitano; dopo torna alla testa di idle (come le braccia del 884).
4. Il ramo «il mixer non ha riscritto l'osso» non è mai scattato in misura (rip 0): c'è per sicurezza, non è provato su una clip in pausa.

## Cosa resta aperto
- Non provato su telefono vero.
- Gli occhi non hanno ossa proprie: gira la testa, non le pupille.
- Voce nuova: «Riusare `_sguardo891` per chi parla nelle altre scene (mister dell'ufficio, conferenze, discorsi)».
