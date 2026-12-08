/* [giro 733 PO-881, estratto dal giro 684 PO-745] IL BIG MATCH DERIVATO DAL SALVATAGGIO DEI CONTROLLI.
   Una sola sorgente per due guardiani: big-match-684 (il peso arriva in partita) e festa-537 (scenario «b:N», la festa del big match).
   Il salvataggio fixtures/save-c177-s5w20.json da' calcMatchWeight = 1 (valore giusto per quella partita); qui lo si DERIVA in memoria:
     A «importante»: giornata 37, tutte le partite prima giocate, Frankfurt seconda a 2 punti dalla vetta → corsa al titolo +3, finale di
       stagione +3 → mw 7.
     B «bigwin»: come A, e il rivale di sempre e' passato all'avversario della giornata → +2 → mw 9.
   Torna { S (chiavi di localStorage), opp (id dell'avversario della giornata 37) }. Nessun file nuovo da tenere allineato. */
import fs from 'node:fs';
const base = JSON.parse(fs.readFileSync(new URL('./fixtures/save-c177-s5w20.json', import.meta.url)));
const GIORNATA = 37;

/* deriva il salvataggio: tutte le giornate prima della 37 giocate (risultati simulati), classifica allineata alle partite giocate */
export function derivaBigMatch(scenario, n) {
  const S = JSON.parse(JSON.stringify(base)); const v = JSON.parse(S['cpm-v3']); const pl = v.player;
  pl.name = pl.name + ' B' + n; pl.week = GIORNATA; pl.weekLived = false;
  let gioc = 0;
  for (const m of pl.calendar) {
    if (m.week < GIORNATA && !m.played) {
      m.played = true; const casa = !!m.isHome; const hs = casa ? 2 : 1, as = casa ? 1 : 2;
      m.result = { won: true, drew: false, homeScore: hs, awayScore: as, simulated: true };
    }
    if (!m.type && m.played) gioc++;
  }
  /* classifica: ogni squadra a `gioc` partite, punti scalati sulle giornate (ordine invariato), poi Frankfurt a -2 dalla vetta */
  const k = gioc / 17; const st = pl.standings;
  for (const r of st) {
    const pts = Math.round((r.pts || 0) * k); const w = Math.floor(pts / 3), d = pts - w * 3;
    const l = Math.max(0, gioc - w - d);
    Object.assign(r, { played: gioc, wins: w, draws: d, losses: l, pts: w * 3 + d, gf: Math.round((r.gf || 0) * k), ga: Math.round((r.ga || 0) * k) });
    r.gd = r.gf - r.ga;
  }
  const top = st.reduce((a, r) => Math.max(a, r.pts), 0); const me = st.find(r => r.id === pl.club.id);
  if (me) { me.pts = top - 2; me.draws = 1; me.wins = Math.floor((me.pts - 1) / 3); me.draws = me.pts - me.wins * 3; me.losses = Math.max(0, gioc - me.wins - me.draws); }
  const prossima = pl.calendar.find(m => m.week === GIORNATA && !m.type);
  if (scenario === 'B') {
    const opp = st.find(r => r.id === prossima.opponentId) || { id: prossima.opponentId, n: prossima.opponentName };
    pl.rival = { ...(pl.rival || {}), club: { n: opp.n, id: opp.id, p: opp.p, lg: pl.club.lg, c: opp.c } };
  }
  S['cpm-v3'] = JSON.stringify(v);
  return { S, opp: prossima.opponentId };
}

