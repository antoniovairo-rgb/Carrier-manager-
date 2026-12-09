# Giro 875 · PO-1006 «Le promesse del presidente» — pezzo 2 di 2

Ramo `sviluppo/giro875-promesse-presidente-2`, base `sviluppo/giro873-promesse-presidente-1` (76c4580). GAME_VERSION non toccata.

## Cosa c'era (sul ramo del giro 873)
Una promessa del presidente mancata dava morale −4, una riga rossa nella scheda Club e nient'altro: nessuna scelta.

## Cosa cambia
- La promessa mancata resta **da decidere** (campo `scelta` sulla stessa voce di `promPres873`; assente = da decidere; niente bump
  di SAVE_VERSION) e sale nel blocco **«Da decidere»** della Home (decisione PO del giro 199: le scelte stanno lì, nessuna finestra
  in più). Riquadro «Una promessa mancata» con tre tasti, ognuno con gli effetti scritti:
  - **Chiedi la cessione**: in lista trasferimenti (lo stesso flag che il mercato legge già: più offerte a mercato aperto, a mercato
    chiuso nessuna per il giro 635), fiducia del mister −8, popolarità −2, morale +3;
  - **Parlane in conferenza**: popolarità +4, morale +4, fiducia −3; **multa** del club una volta su due = metà dello stipendio
    settimanale, tolta dal saldo (mai sotto zero). Il tiro è seedato su stagione + settimana + club + nome: ricaricare non cambia la sorte;
  - **Resta a guidare la squadra**: fiducia +5, intesa con la squadra +4, morale −2.
- La riga della scheda Club dice la scelta: «Mancata · cessione chiesta / detto in conferenza / sei rimasto».
- Codice: `SCELTE875`, `multa875`, `daScegliere875`, `scegli875` in src/03 (puri); riquadro `_sc199.promessa` in src/18.
- Solo collaudo: `window.__CPM_MULTA875 = true/false` (sotto `?cpmtest=1`) forza la multa.
- Rosso `window.__CPM_NO_G875` = comportamento del giro 873.

## Scelte sobrie della notte (da rivedere se vuoi)
1. La scelta sta in «Da decidere» sulla Home, non in una finestra che si apre da sola: è la regola che hai dato per le scelte (giro 199).
   Il riquadro non usa la scritta «Le promesse del presidente», che resta solo nella scheda Club (controllo D del giro 873).
2. Multa = metà dello stipendio settimanale, come la multa del caso disciplinare già nel gioco; probabilità 50%.
3. La cessione mette in lista subito (come la scelta «Chiedi la cessione» della saga del rinnovo), senza le due settimane di attesa
   della richiesta dal menu Agente: la promessa mancata è già il motivo.
4. Se non scegli entro la fine della stagione, la scelta sparisce senza effetti.
5. Gli effetti sono fissi (nessun sorteggio tranne la multa) e scritti sul tasto.

## Cosa NON cambia
Nascita e verifica delle promesse (giro 873), morale −4 della promessa mancata, effetti degli eventi, mercato (probabilità offerte),
capitano tolto a chi è in lista (regola già esistente: vale anche qui), salvataggi esistenti.

## Controlli (banco locale)
| controllo | esito |
|---|---|
| `promesse-875` verde | ✅ A 1 · B 4 · C 1 · D 1 · E 1 (cessione −8/−2/+3 in lista; conferenza +4/+4/−3 con multa −15.551 € e senza 0; resta +5/+4/−2; multa 22/40 settimane, stessa sul salvataggio) |
| `promesse-875` rosso (`__CPM_NO_G875`) | ✅ riproduce A e B (ed E) |
| promesse-873 verde + rosso | ✅ |
| save-compat | ✅ 15 pass · 0 fail |
| career-critical | ✅ |
| test:logic | ✅ 51 pass · 0 fail |
| career-invariants · stab-nat-trigger · career-sim · tripath | ✅ tutti verdi |
| home-335 (verde + rosso) | ✅ |
| design-system | ✅ |
| mappa-unica | ✅ (riga in `src/18-|src/10-` e `src/03-`) |
| check-src | ✅ |

La catena completa (tocca economia e mercato) la gira il trenino su GitHub Actions al push: qui non l'ho eseguita.

## Foto (412 px, solo il blocco «Da decidere», senza nome del giocatore)
`docs/sviluppo/giro875/da-decidere-prima-412.png` (rosso) · `da-decidere-dopo-412.png` (verde).

## Resta aperto
- Collegamento col rapporto col presidente del giro 870 → PO-1091 (non su main).
- PO-1006 completa con questo pezzo, dopo l'unione dei giri 873 e 875.
