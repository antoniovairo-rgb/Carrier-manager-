/* [giro 563, ripresa del giro 396 mai arrivato su main] REGOLA UNICA «registro gol del motore» per gol-eroe-154 e per la sua sonda.
   Il registro _S._golLog nasce al primo gol (src/14, case 'gol'): su uno 0-0 non esiste e gol-eroe-154 dichiarava la partita «non
   valida (dato mancante)» (k7 verde, treno 45787013506, due tentativi su due). Registro assente vale «nessun gol» ([]) SOLO se il
   motore e' vivo e il suo tabellone dice 0 gol per entrambe le squadre; altrimenti resta null (dato mancante = non valida).
   no563 = true (CPM_NO_G563=1): il comportamento di prima, assente = null (braccio rosso).
   La funzione gira DENTRO la pagina (page.evaluate): deve restare autosufficiente, niente riferimenti esterni. */
export function leggiRegistro563(no563) {
  const M = window.__CPM_MOTORE_OBJ && window.__CPM_MOTORE_OBJ();
  const S = M && M._S; const T = S && S.tab;
  const zero = !!(T && T.home && T.away && ((T.home.gol | 0) + (T.away.gol | 0)) === 0);
  const haLog = !!(S && S._golLog);
  const log = haLog ? S._golLog : ((!no563 && zero) ? [] : null);
  return { motore: !!S, tab: T ? [T.home && T.home.gol, T.away && T.away.gol] : null, haLog, zero, log, vuoto: !haLog && zero && !no563 };
}
