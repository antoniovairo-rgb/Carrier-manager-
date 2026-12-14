# Rapporto giro 853 · PO-956 «I tuoi seguaci sui social» (pezzo 1 di 2)

Ramo `sviluppo/giro853-seguaci-1`, base main 0b8071b (7.999.278). GAME_VERSION non toccata, docs/governo non toccato.

## Cosa c'è adesso
- **Contatore dei seguaci nel Profilo** (scheda Carriera, sotto «Gol per stagione»), riquadro `data-cpm="social853"`.
  Punto di partenza dalla popolarità (`300 + pop² × 30`: popolarità 20 → 12,3 mila, 100 → 300 mila).
- **Si muove con**:
  - **partite** (giocate, simulate, avanzate): base 0,2% + gol 1,2% + assist 0,6% + voto oltre 6,5 + vittoria; voto sotto 5,5 fa perdere;
    partita importante ×1,6, simulata ×0,6;
  - **eventi**: ogni cambio di popolarità (che è ciò che gli eventi della settimana muovono) sposta i seguaci dello 0,4% per punto;
  - **trasferimenti**: +4% più un premio se il club nuovo ha più prestigio.
  - Tetto morbido legato alla popolarità (20 → circa 2,6 mln, 100 → circa 60 mln): oltre, la crescita rallenta.
  - Le ultime tre variazioni si vedono sotto il contatore, col motivo.
- **Post dopo le partite importanti** (coppa, coppa europea, almeno 2 gol o voto almeno 8): avviso «nel Profilo puoi scrivere un post»,
  poi nel Profilo tre toni + «Non pubblico niente». Il post resta aperto tre settimane, poi scade; una nuova partita importante lo sostituisce.
  - **Polemico**: seguaci ×2,2, fiducia del mister −4, spogliatoio −4.
  - **Carico**: seguaci ×1,3, morale +3.
  - **Umile**: seguaci ×0,7, valore +0,05 («la società apprezza»), spogliatoio +1.
  - Testo del post e **tre commenti di tifosi** inventati (nomi tipo «@curva_sud_88», «@nonna_tifosa»), scelti con seme (niente Math.random).
  - Gli effetti si vedono solo dopo aver pubblicato (direttiva 6.5.4).

## Come è fatto
- Un solo punto: `allinea853(p)` (src/07) chiamato da un `useEffect` di `CareerApp` (src/18) quando cambiano matchHistory, popolarità,
  club o stagione. Così i tre percorsi della settimana (vivi, simula, avanza) passano tutti da lì senza toccarli. È idempotente.
- Campo nuovo `player.social` riempito da solo: **nessun bump di SAVE_VERSION**. Su un salvataggio vecchio il primo passaggio
  non riconta le partite già giocate della stagione (parte dalla popolarità).
- Interfaccia `SocialProfilo853` (src/17), solo token del tema (TINTE/FS/FW/RAD).
- Rosso `__CPM_NO_G853` = il gioco di prima (niente contatore, niente post).

## Scelte notturne (la più sobria, da confermare se vuoi)
1. **Dove si scrive il post**: nel Profilo, non in una finestra che si apre da sola dopo la partita. Motivo: dopo la partita c'è già
   l'intervista e la corsa «Vai al prossimo momento»; una seconda finestra avrebbe potuto fermarla. Al suo posto un avviso.
2. **«L'umile piace al club»**: nel gioco non c'è un rapporto col club/dirigenza; ho usato il **valore** (+0,05), lo stesso campo
   che le interviste sul contratto usano per lo stesso scopo, e spogliatoio +1.
3. **Partita importante** = coppa, coppa europea, almeno 2 gol o voto almeno 8. Le partite della Nazionale non sono in matchHistory:
   contano solo attraverso la popolarità.
4. Gli **sponsor** che guardano i seguaci restano al pezzo 2 (voce nuova da registrare: «PO-956 pezzo 2: sponsor legati ai seguaci»).

## Controlli (tutti su questo ramo, build ricomposta, check-src identico)
| controllo | esito |
|---|---|
| `npm run seguaci-853` (nuovo, verde + rosso) | VERDE OK · ROSSO ATTESO OK |
| save-compat | 15 pass · 0 fail |
| career-critical (11 suite) | PASS (5 min 20 s) |
| design-system | OK |
| test:logic | 51 pass · 0 fail |
| griglia-mobile | uscita 0 (14 schermate × 5 larghezze) |
| tripath-chokepoint | PASS |
| career-invariants | PASS |
| audit-copyright | OK, nessun riferimento al mondo reale |
| mappa-unica | verde col verde, rosso con la mappa vecchia |

Non girati qui (prove pesanti al trenino): gate validate-situations, replay, partita-vera, catena completa.

Numeri del guardiano (verde): partenza 12,3 mila; quattro passi veri del gioco (vivi + simula ×2) → 12.396, `visti` = 2 = partite;
partita importante → post polemico +417 seguaci, fiducia 60→56, spogliatoio 58→54, 3 commenti in vista; seconda partita importante →
umile +146 (1,0% contro 3,1% del polemico), valore +0,05, spogliatoio +1; popolarità +10 → +586; trasferimento a club da 88 → +1.707;
ri-render senza cambi → contatore fermo.

## Foto (412 px, solo il riquadro, senza nome del giocatore)
- `docs/sviluppo/giro853/seguaci-post-da-scrivere-412.png` — il post da scrivere con i tre toni.
- `docs/sviluppo/giro853/seguaci-post-polemico-412.png` — il post polemico pubblicato coi tre commenti e gli effetti.

## Aperto
- Pezzo 2 (sponsor legati ai seguaci): voce nuova.
- Nella foto si vede un avviso di prova con un nome di club della partita di prova («FC Stuttgart»): è il calendario del salvataggio
  sintetico del banco, non viene da questo giro; l'audit del copyright è verde.
- Non posso confermare dal vivo sul telefono il ritmo di crescita su una carriera lunga: è tarato a tavolino (vedi formule sopra).
