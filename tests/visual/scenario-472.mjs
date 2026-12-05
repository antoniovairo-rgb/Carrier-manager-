/* [giro 472] LO SCENARIO FISSO della partita di prova delle rassegne (rassegna-202, rassegna-224, misura-472).
   Il seme della partita contiene il NOME dell'avversario (src/15: bgSimSeedRef, selectContextualSituations, sim209 usano
   opponent.n). Il giro 453 ha rinominato un club e la partita del seme 7304 e' passata da 1-1 a 3-1 con altre righe nel riquadro:
   il guardiano misurava un caso diverso senza dirlo. Qui:
   (1) fissaAvversario472: PRIMA del fischio d'inizio l'avversario che il calendario serve questa settimana prende un nome e una
       sigla scritti qui (inventati), quindi una rinomina in src/02 non cambia piu' la partita;
   (2) leggiScenario472: dopo il fischio legge punteggio e righe del riquadro del risultato;
   (3) SCENARIO472: lo scenario atteso (il caso peggiore misurato dal giro 472: 3-1, «Sostituito al 92'», «Fuochi d'artificio»).
       Se la partita non lo produce piu', il guardiano dice «scenario cambiato» e boccia (non giudicato = rosso): mai misurare in
       silenzio un altro caso. */
/* [giro 625 PO-800] dalla 7.999.250 «FC Rheinbogen» col seme 7304 finisce 1-1 (scenario cambiato: rassegna-202/224 non giudicati sul
   treno grande del 5/12). Lo scenario resta quello del giro 472; cambia solo l'avversario che lo produce oggi, trovato con
   cerca-scenario-625.mjs (16 nomi inventati provati, seme 7304: «FC Moselfurt» → 3-1, «Sostituito al 92'», «Fuochi»). */
export const AVV472 = { n: 'FC Moselfurt', a: 'MOS' };
export const SCENARIO472 = { mio: 3, loro: 1, min: /Sostituito al 92'/, festa: /Fuochi d'artificio/ };

export async function fissaAvversario472(page, avv = AVV472) {/* [giro 625] avv: solo per la sonda cerca-scenario-625 */
  return page.evaluate((A) => {
    try {
      const md = window.__CPM_CAREER.thisWeekMd(); if (!md || typeof CLUBS === 'undefined') return { ok: false, perche: 'nessuna gara o CLUBS assente' };
      const c = CLUBS.find(x => x.id === md.oppId); if (!c) return { ok: false, perche: "avversario " + md.oppId + " non in CLUBS" };
      const prima = c.n; c.n = A.n; c.a = A.a;
      return { ok: true, id: c.id, prima, dopo: c.n };
    } catch (e) { return { ok: false, perche: String(e && e.message) }; }
  }, avv);
}

export async function leggiScenario472(page) {
  return page.evaluate(() => {
    const sc = window.__CPM_SCORE ? window.__CPM_SCORE() : null;
    const box = document.querySelector('[data-cpm="post-v2"]');
    const t = box ? box.innerText : '';
    const r = document.querySelector('[data-cpm="post-risultato-v2"]');
    const cifre = r ? (r.innerText.match(/\d+/g) || []).map(Number) : [];
    return { score: sc, mio: cifre[0], loro: cifre[1], testo: t.replace(/\s+/g, ' ').slice(0, 400) };
  });
}
export function scenarioOk472(s) {
  return !!s && s.mio === SCENARIO472.mio && s.loro === SCENARIO472.loro && SCENARIO472.min.test(s.testo) && SCENARIO472.festa.test(s.testo);
}
