/* [giro 744, PO-891] LA CELLA DEI RILIEVI DEL TRENO DICE PRIMA L'ESITO PER BRACCIO.
   Prima: la «coda» di un guardiano nel riepilogo del treno erano le ultime 3 righe dell'uscita, tagliate a 300 caratteri (160 nella
   tabella unica). Un guardiano a piu' bracci stampa il verdetto del braccio verde PRIMA dei bracci rossi, quindi la cella mostrava i
   rilievi ATTESI dell'ultimo braccio rosso e il rosso del braccio verde spariva (pulsante-477, treno grande del 05/12, giro 687).
   Ora la cella comincia con l'esito di ogni braccio («esiti: ✗ verde · ✓ rosso (…) · ✓ rosso (…)»), poi il verdetto dei bracci
   rossi con i loro rilievi, poi l'ultima riga; tetto 700 caratteri. Un braccio = riga a colonna 0 che comincia con ✓ ✗ ✅ ❌;
   un rilievo = riga rientrata «✗ <braccio> …». Senza righe di braccio resta la coda di prima (ultime 3 righe, 300).
   Rosso CPM_NO_G744=1: coda di prima. */
export const TETTO744 = 700;
const BRACCIO = /^(✓|✗|✅|❌)\s+(.+)$/u, RILIEVO = /^\s+(✗|❌)\s+(\S+)\s*(.*)$/u;
export function nuovoStato744() { return { resto: '', bracci: [], rilievi: [], ultime: [] }; }
export function accumula744(st, d) {
  const righe = (st.resto + String(d)).split('\n'); st.resto = righe.pop();
  for (const r of righe) metti(st, r);
  if (st.resto.length > 4000) { metti(st, st.resto); st.resto = ''; }
  return st;
}
function metti(st, r0) {
  const r = r0.replace(/\r$/, ''); if (!r.trim()) return;
  st.ultime.push(r.trim()); if (st.ultime.length > 3) st.ultime.shift();
  let m;
  if ((m = BRACCIO.exec(r))) { st.bracci.push({ ok: m[1] === '✓' || m[1] === '✅', testo: m[2].trim() }); if (st.bracci.length > 60) st.bracci.shift(); }
  else if ((m = RILIEVO.exec(r))) { st.rilievi.push({ tag: m[2].replace(/[:,]$/, ''), testo: r.trim() }); if (st.rilievi.length > 400) st.rilievi.shift(); }
}
const corto = (s, n) => s.length > n ? s.slice(0, n - 1) + '…' : s;
const etichetta = b => corto(b.testo.split(':')[0].trim(), 48);
export function coda744(st, { rosso = process.env.CPM_NO_G744 === '1' } = {}) {
  if (st.resto) { metti(st, st.resto); st.resto = ''; }
  const vecchia = st.ultime.join(' | ').slice(0, 300);
  if (rosso || !st.bracci.length) return vecchia;
  /* troppe righe a colonna 0 (guardiani che stampano un ✓ per controllo): prima i ✗, poi i ✓, nell'ordine in cui sono usciti */
  const scelti = st.bracci.length <= 8 ? st.bracci : [...st.bracci.filter(b => !b.ok).slice(0, 8), ...st.bracci.filter(b => b.ok)].slice(0, 8);
  const ordine = st.bracci.filter(b => scelti.includes(b));
  const parti = ['esiti: ' + ordine.map(b => (b.ok ? '✓ ' : '✗ ') + etichetta(b)).join(' · ') + (st.bracci.length > ordine.length ? ` · (+${st.bracci.length - ordine.length})` : '')];
  for (const b of st.bracci.filter(x => !x.ok).slice(0, 3)) {
    parti.push('✗ ' + corto(b.testo, 160));
    const tag = b.testo.split(/[\s:(]/)[0];
    for (const r of st.rilievi.filter(x => x.tag === tag).slice(0, 3)) parti.push(corto(r.testo, 160));
  }
  const ult = st.ultime[st.ultime.length - 1];
  if (ult && !parti.some(p => p.includes(ult.slice(0, 40)))) parti.push(corto(ult, 120));
  const out = []; let n = 0;
  for (const p of parti) { if (n + p.length + 3 > TETTO744) { out.push('…'); break; } out.push(p); n += p.length + 3; }
  return out.join(' ‖ ');
}
/* nella tabella del riepilogo (markdown) ogni pezzo della cella va a capo; il «|» non chiude la cella */
export const cella744 = s => String(s || '').replace(/\|/g, '/').replace(/ ‖ /g, process.env.CPM_NO_G744 === '1' ? ' ‖ ' : '<br>');
