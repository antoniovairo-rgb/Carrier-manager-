# Giro 829 (PO-1072) — il rosso di stacco-807 torna a vedere il difetto

**Sintomo:** dopo il giro 811 il braccio rosso (`__CPM_NO_G807`) non perdeva più richieste: 0 su 18, 0 provocazioni.
**Causa misurata:** la provocazione (`__CPM_PROV807`) scattava solo se una richiesta arrivava con uno stacco ancora vivo (`cutOff807Ref`); dopo l'811 l'incontro non capita più nella sonda, quindi niente provocazione e niente rosso.
**Correzione (solo sonda, `src/15-live-match.jsx`, onCutNeeded):** senza stacco vivo la provocazione lo fa nascere lei: a 60 ms dal montaggio chiede un secondo stacco e fa scadere il primo nello stesso fotogramma (il caso del telefono, reso certo). Nessun cambio per il giocatore.
**Misure (4 corse, CPU 4x, `CPM_PROVOCA=1`):** verde 0 perse su 23 richieste, 8 provocazioni, uscita 0 · rosso 18 perse su 47, 20 provocazioni, scoperti 9, uscita 1.
**Guardiano:** `npm run stacco-807` (invariato; verde + rosso con `test $? -eq 1`).
**Non girato:** catena completa e trenino (restano al treno su GitHub Actions); GAME_VERSION non toccata.
