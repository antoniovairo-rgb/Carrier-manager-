# Rapporto: salvataggio e ripresa dal background (12/12/2026)
Base: main 7.999.283 (811ea6c). Modello: Sonnet 5.5. Voce nuova: «Salvataggio veloce e ripresa nella stessa scheda e allo stesso punto».

## C — Salvataggio: MISURATO, nessuna correzione necessaria
Sonda `tests/visual/misura-salvataggio.mjs` (carriera simulata sugli handler veri, Chromium headless):
| tappa | save (KB) | stringify | parse | storage.save sincrono | save intero |
|---|---|---|---|---|---|
| avvio | 12,8 | 0,2 ms | 0,1 ms | ~0 ms | 0,4 ms |
| fine stagione 1 | 27,7 | 0,4 | 0,2 | ~0 | 0,9 |
| fine stagione 2 | 36,7 | 0,4 | 0,2 | 0,1 | 1,1 |
| fine stagione 3 | 45,6 | 0,3 | 0,3 | ~0 | 0,7 |
Crescita ~9 KB a stagione (diary, albo340, log); localStorage totale 91 KB con la riserva. Estrapolazione (STIMA, non misurata: la corsa a 10 stagioni è uscita dal tempo): ~110 KB a 10 stagioni, ~1-2 ms per salvataggio. Sul telefono 5-10x più lento resta sotto i 20 ms. Il salvataggio NON è la causa dei rallentamenti: la memoria 3D (giri B/A) lo è. Non ho toccato `storage.save` (coda, scarto, riserva PO-167 restano com'erano).

## D — Ripresa dal background: due correzioni
1. **Ingresso in carriera senza elencare gli slot** (src/19-app-root.jsx, boot): prima il boot leggeva e analizzava i TRE slot + scansione delle riserve, poi ricaricava lo slot attivo. Ora carica solo lo slot attivo, entra in carriera, e la lista slot si rifà 2,5 s dopo il primo disegno. Letture di slot prima dell'ingresso: **7 → 1**. Rosso `__CPM_NO_RIPRESA_VELOCE`.
2. **Posizione di scorrimento ricordata** (src/18-career-app.jsx): `cpm-active-scroll` {scheda, scrollTop, ora} scritto a pagehide/nascondimento; al rientro, solo se la scheda è la stessa e < 30 min, `.cpm-scroll` torna al punto. Prima la scheda era giusta ma ripartiva dalla cima. Misurato: y salvato 260 → ripristinato 262 (verde); dato di 40 min → 0 (non scorre); rosso `__CPM_NO_SCORRI_RIPRESA` → 0.
Guardiano nuovo: `npm run ripresa-background` (verde + vecchio + rosso). `twa-120` verde 12/12 dopo la modifica.

## Limite dichiarato
Se il SISTEMA chiude la WebView in background non c'è codice che la tenga viva: l'app ricarica e rientra da sola. Ora lo fa più in fretta e allo stesso punto. «15-20 minuti senza rinfrescare» dipende anche dalla memoria occupata (giri B/A). Non confermato sul telefono: serve il collaudo di Antonio. Non è stata persistita la sotto-scheda aperta dentro Stagione/Carriera (è nel `screen` già salvato come tab); modali e scene non si riaprono.

## Non girato
Gate completo, partita-vera, save-compat, career-critical (vanno al treno su GitHub Actions). Girati: ripresa-background, twa-120, build-src/check-src. Nessun pkill. Nessun bump di GAME_VERSION (lo fa il rilascio).
