/* [giro 542 PO-529] Un braccio di misura della rete del browser: provino aperto (openMatch) + `sec` secondi di partita.
   host DEL GIOCO = richieste della pagina (page.on('request')); host DEL BROWSER = host nel NetLog che la pagina non ha chiesto,
   tolto il loopback. Usato dalla sonda misura-542.mjs e dal guardiano privacy-542.mjs. */
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep } from './harness.mjs';
const LOOP = h => /^(localhost|127\.\d+\.\d+\.\d+|\[::1\]|::1|0\.0\.0\.0)$/.test(h);
const hostDi = v => { let h = String(v); try { if (/^[a-z][a-z0-9+.-]*:\/\//i.test(h)) return new URL(h).hostname; } catch {}
  return h.replace(/^\[?([^\]]+?)\]?(:\d+)?$/, '$1'); };

export function leggiNetLog(file) {
  const txt = fs.readFileSync(file, 'utf8'); let j;
  try { j = JSON.parse(txt); } catch { j = JSON.parse(txt.replace(/,\s*$/, '') + ']}'); }/* chiusura mancante se il browser muore */
  const tipi = Object.fromEntries(Object.entries(j.constants.logEventTypes).map(([k, v]) => [v, k]));
  const hosts = new Map(), ev = j.events || [];
  for (const e of ev) { const p = e.params || {};
    for (const k of ['url', 'original_url', 'host', 'host_port', 'address', 'origin']) if (typeof p[k] === 'string' && p[k]) {
      const h = hostDi(p[k]); if (!h || h === 'null') continue; const t = tipi[e.type] || e.type;
      const r = hosts.get(h) || { n: 0, tipi: new Set() }; r.n++; r.tipi.add(t); hosts.set(h, r); } }
  return { eventi: ev.length, hosts };
}

export async function braccioRete542(nome, { sec = 25, privacy = true } = {}) {
  const log = path.join(os.tmpdir(), `netlog-542-${process.pid}-${nome.replace(/\W+/g, '_')}.json`);
  const srv = await startServer(); const port = srv.address().port;
  const b = await launchBrowser({ args: [`--log-net-log=${log}`, '--net-log-capture-mode=Default'], privacy542: privacy });
  const pg = await b.newPage(); const delGioco = new Set(); pg.on('request', r => { try { delGioco.add(new URL(r.url()).hostname); } catch {} });
  await installCdnRoutes(pg);
  let inPartita = false; try { await openMatch(pg, port, { skipLoadAll: true }); inPartita = true; } catch (e) { console.log(`   [${nome}] openMatch: ${e.message}`); }
  await sleep(sec * 1000);
  await b.close(); srv.close();
  let nl = { eventi: 0, hosts: new Map() }; try { nl = leggiNetLog(log); } catch (e) { console.log(`   [${nome}] NetLog illeggibile: ${e.message}`); }
  try { fs.unlinkSync(log); } catch {}
  const browser = [...nl.hosts].filter(([h]) => !LOOP(h) && !delGioco.has(h));
  console.log(`── ${nome}: ${nl.eventi} eventi di rete · host del gioco: ${[...delGioco].join(', ') || '—'}`);
  if (browser.length) for (const [h, r] of browser) console.log(`   host del BROWSER: ${h} ×${r.n} (${[...r.tipi].slice(0, 4).join(', ')})`);
  else console.log('   host del browser: nessuno');
  return { giudicato: inPartita && nl.eventi > 0, browser: browser.map(([h]) => h) };
}
