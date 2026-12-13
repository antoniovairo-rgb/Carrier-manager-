# Coppe vinte solo da francesi (albo derivato)
Voce nuova: albo delle coppe europee con vincitori in serie della stessa nazione.
Causa (misurata): il vincitore derivato era `pool[Math.abs(hashStr(ec+"|albo|"+s)) % N]`. hashStr (djb2 con xor finale) su chiavi che differiscono solo per l'ultima cifra della stagione dà hash vicini, quindi mod N cade su club ADIACENTI nella lista (stessa nazione). Prima: UEL stagioni 2-7 tutte francesi, UECL 8-11 francesi, UCL serie di 5 inglesi/italiane.
Correzione: `_idxAlbo` (src/17) passa dal mixer `_mix32`; usato dai due punti (vincitoreEuro340 e lista 'Ultimi vincitori', src/18). Rosso `__CPM_NO_G_ALBOMIX`.
Misura (40 stagioni, `npm run albo-mix`): serie max UCL 5→3, UEL 7→3, UECL 6→3; nazioni 6-8→7-9. Verde corrente, rosso con CPM_ROSSO=1.
Non girati: gate, catena, partita-vera. Effetto: gli albi già derivati (non salvati) cambiano vincitori; quelli salvati in alboCoppe340 no.
