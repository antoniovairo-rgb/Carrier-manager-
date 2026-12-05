import { startServer } from './lib/harness.mjs';
import { tiro, misura } from './misura-367.mjs';
const N = +(process.env.N || 5), sc = { gi: '62', ai: '1', fam: 'di-prima' };
const srv = await startServer(); const port = srv.address().port;
const lav = []; for (let k = 0; k < N; k++) { lav.push(false); lav.push(true); }
let nx = 0; const out = { con: [], senza: [] };
await Promise.all(Array.from({ length: 3 }, async () => { while (nx < lav.length) { const no = lav[nx++];
  const o = await tiro(null, port, sc, { pz: 11, no393: no }); const m = misura(o);
  const v = m.nonGiud ? 'NG:'+m.nonGiud : m.lato == null ? 'nl' : m.lato.toFixed(2) + '@' + (m.dist||0).toFixed(0);
  (no ? out.senza : out.con).push(v); console.log(no ? 'senza393' : 'con393', v); } }));
console.log('CON 393 :', out.con.join(' · ')); console.log('SENZA 393:', out.senza.join(' · '));
srv.close(); process.exit(0);
