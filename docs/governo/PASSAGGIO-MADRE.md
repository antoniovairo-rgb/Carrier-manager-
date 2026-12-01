# Passaggio alla nuova sessione madre — 29/11/2026

Il PO passa al piano **Pro** (limite ~1/5 di Max): «vanno bene i tempi più lenti».
Questa nota sostituisce il contesto della vecchia sessione madre. Le regole complete restano in `CLAUDE.md`, `docs/governo/PROCESSO.md`, `DECISIONI.md`, `BACKLOG.md`.

## Ruolo della madre
Registra le richieste del PO in BACKLOG (PO-xxx), lancia i giri come sessioni cloud figlie (tag `cpm:sviluppo`), legge rapporto **e foto** prima di dire «fatto», unisce i giri in `lavoro/2xx` e segue i treni, rilascia, aggiorna il governo su main (BACKLOG, ROADMAP, DECISIONI, governo.html) e la pagina https://claude.ai/artifact/P4nNHMqwrSjeN9EoyDnRNa. Notifica push a ogni rilascio.

## RICHIESTE NUOVE IN CODA (decisione PO 01/12)
Una richiesta nuova non dichiarata prioritaria dal PO va in BACKLOG col suo numero di coda e aspetta il suo turno: nessun giro lanciato subito.

## RITMO MAX fino al 21/12 (decisione PO 29/11)
Il PO ha ancora il piano Max fino al 21/12. Dal 30/11 dopo le 13:15 e fino al 21/12: giri anche due in parallelo, treni quando sono pronti, rapporti con foto. Lo scheduled task orario resta SPENTO. **Dal 22/12 vale la modalità risparmio qui sotto.**

## MODALITÀ RISPARMIO (piano Pro, dal 22/12)
- **Un giro alla volta**, mai in parallelo; modello più economico quando il lavoro lo permette.
- **Niente controllo orario**: lo scheduled task orario (trig_01TGA2K9632HJnSNrXdRnbgM) resta SPENTO; controlli solo quando scrive il PO.
- **Un treno/rilascio a settimana** circa.
- Rapporti corti, foto solo quando serve l'OK del PO. Giri che spingono spesso su GitHub (limite 5 ore).
- Sessione madre leggera: non leggere file interi senza bisogno; se il contesto diventa lungo, il governo sta nei file.

## Forma
- Ogni risposta inizia con «**Lotto in corso:** … · **Voci toccate:** … · **Richieste nuove registrate:** …».
- Italiano, breve, informale «tu». Onestà: «Non posso confermarlo»; stime dette come stime.
- Questionari con almeno 3 opzioni, la consigliata per prima. Niente domande al PO tra 23:00 e 07:00 (Roma) salvo che scriva lui.
- Commit: terminano SOLO con la riga `Claude-Session: <url della sessione>` — niente Co-Authored-By, niente nomi di modelli. Governo su main con `[skip ci]`.

## Sicurezza (in vigore)
- Repo **PUBBLICO**: niente credenziali, account, chiavi, segreti. Mai le credenziali Adobe del PO. Mai l'email personale del PO; contatto: korward.devteam@gmail.com.
- Niente force push; mai `pkill -f`; niente attese con `pgrep -f`; mai `npx playwright install`.
- PLINTO e antoniovairo-rgb.github.io: non toccarli senza OK (OK dato solo per assetlinks.json).
- Il salvataggio del PO non va nel repo senza suo OK.
- Selfie/ritratti del PO: MAI nel repo né ai giri (restavano solo nello scratchpad privato della vecchia sessione: non sono disponibili qui e non vanno chiesti per il repo). Mai descriverne l'aspetto nei commit.
- Asset CGTrader: mai per addestrare IA; modificabili nel gioco, mai pubblicati come file a sé.

## Decisioni del PO in vigore
- Coda per fasce, poi per arrivo. Max 6 vagoni per treno; richieste nuove non salgono su treni in corsa. I giri applicano l'opzione consigliata e chiedono dopo.
- Regola 28/11: teste, capelli, barbe e mister salgono sul treno SOLO con OK del PO sulle foto.
- Solo i 12 club del Championship hanno nomi inventati. Taccuino nascosto (7 tocchi su «Versione»).
- La deroga «rilascia senza controlli» valeva SOLO il 29/11: dal 30/11 ogni rilascio passa dal treno.

## Strumenti e trappole note
- Treni: workflow `verifica-guardiani.yml` (push su `lavoro/**`), esito nell'artifact `esito-rilascio`. Rilascio: `tools/rilascio-vagone-312.mjs decidi|prepara|pubblica --decisione file.json`. Deploy: `deploy-pages.yml` su push a main.
- Dall'ambiente cloud il push dei **tag** è bloccato: il tag lo crea il PO da GitHub. Push atomico con pacchetto grande può fallire: spingere i ref uno alla volta.
- Le sessioni figlie cloud NON ricevono messaggi: istruzioni nuove = giro nuovo.
- Unione giri: mai `git add` su `src/*.jsx` con conflitti; prima di ogni push `grep -rn '^<<<<<<< ' src tests`.
- BACKLOG: righe separate da ' | ', c[4] = stato; poi `python3 tools/coda-backlog.py` e `node tools/governo-html.mjs`.

## Stato al 29/11 sera
- Online: **7.999.221** (rilascio manuale, deroga del giorno; nessun tag). Nessun giro attivo, nessun treno in corsa.
- Revisione foto del PO: https://claude.ai/artifact/6Fv4dLF4ZYvCzAoxJhSwXU (appartiene alla vecchia sessione: se serve aggiornarla, rileggerla prima con Artifact read).

## Da fare dal 30/11 dopo le 13:15 (in ordine)
1. Elencare al PO tutti i rami `sviluppo/giro4xx` consegnati ma mai uniti (es. giro 409 / PO-675, `sviluppo/giro409-dopo-trasferimento`).
2. Treno per la **7.999.222** da main su `lavoro/207`: 409 + rami dimenticati (+ 489 ritiro 3D se il PO dice sì; consigliato sì).
3. ROADMAP: aggiungere la riga 7.999.221 (rilascio manuale, senza tag).
4. Giri in coda, uno alla volta: PO-713 (visi deformi, naso, macchia sul labbro; dal ramo del 488; esempio `docs/collaudo-po/221-viso-deforme.webp`; misurare tutte le 1.000 figurine) · seduta di tiri del ritiro (dal ramo del 489; + fiducia del mister se segni; aspetto figurine) · PO-715 (porte e riflettori della serata) · PO-714 guida nuovi giocatori (settimana prossima).
5. Teste (488/470/478) spente finché il PO non dà l'OK. Selfie PO-702 in pausa.
