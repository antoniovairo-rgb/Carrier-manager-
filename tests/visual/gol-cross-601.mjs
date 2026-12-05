#!/usr/bin/env node
/* GUARDIANO giro 601 (PO-628, caso aperto del giro 574) — la scena di CROSS o PASSAGGIO che vale «Tuo gol».
   Scene provocate sul banco (?cpmtest=1): si forza la scena, si forza l'esito riuscito (__CPM_FORCE_OUTCOME='success') e si
   legge, per la stessa scena: la riga «X segna» (__CPM_CRO802), il momento chiave (__CPM_MOM437), il fatto del motore
   (__CPM_G437) e la pagella dell'eroe (gol prima e dopo la scena). Discordanza = il motore non scrive il gol, lo da' a un
   altro, o la pagella dell'eroe non sale di uno. DUE BRACCI nello stesso giro: verde (0 discordanze) e rosso `__CPM_NO_G601`
   (il motore torna a scrivere solo il cross: il difetto deve ricomparire). Meno di CPM_MIN gol provocati per braccio: NON
   GIUDICATO = rosso. La scena 152 («dai, ricevi, tira») fuori catena diventa «chance» (7.8.10): si gioca, non si conta.
   CPM_SCENE="57:2,152:0" (gi:k) · CPM_GIRI=2 (nomi diversi) · CPM_BRACCIO=verde|rosso. */
import { startServer, launchBrowser, installCdnRoutes, openMatch, forceSituation } from './lib/harness.mjs';
const SCENE = (process.env.CPM_SCENE || '57:2,152:0').split(',').map(x => x.split(':').map(Number));
const GIRI = +(process.env.CPM_GIRI || 2), MIN = +(process.env.CPM_MIN || 2);
const BRACCI = process.env.CPM_BRACCIO ? [process.env.CPM_BRACCIO] : ['verde', 'rosso'];
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const sleep = ms => new Promise(r => setTimeout(r, ms));
const esiti = {};
for (const br of BRACCI) {
const ROSSO = br === 'rosso'; let tot = 0, disc = 0;
console.log(`\n=== GOL-CROSS 601 · braccio ${br.toUpperCase()} ===`);
for (let i = 0; i < GIRI; i++) {
  const page = await b.newPage({ viewport: { width: 412, height: 915 } }); await installCdnRoutes(page);
  const errs = []; page.on('pageerror', e => errs.push(String(e.message).slice(0, 120)));
  await page.addInitScript(r => { window.__CPM_GLB = false; window.__CPM_REC = 1; window.__CPM_G437 = []; window.__CPM_MOM437 = []; if (r) window.__CPM_NO_G601 = 1; }, ROSSO);
  await openMatch(page, port, { skipLoadAll: true, name: 'Sonda' + (i * 19 + 7) });
  /* la partita vera parte (il motore nasce al calcio d'inizio), poi l'autoplay si spegne e le scene si forzano su di lei */
  await page.evaluate(s => window.__CPM_AUTOPLAY(true, { seed: s, policy: 'seeded', tickMs: 300 }), 5100 + i * 29);
  await page.waitForFunction(() => { const M = window.__CPM_MOTORE_OBJ && window.__CPM_MOTORE_OBJ(); return !!(M && M.risolviEroe); }, null, { timeout: 120000, polling: 300 });
  await page.evaluate(() => window.__CPM_AUTOPLAY(false));
  await sleep(800);
  for (const [gi, k] of SCENE) {
    await page.evaluate(() => { window.__CPM_G437 = []; window.__CPM_MOM437 = []; window.__CPM_CRO802 = []; window.__CPM_RES218 = []; });
    await page.evaluate(g => window.__CPM_FORCE_SIT(g, true), gi); await sleep(900);
    const pg0 = await page.evaluate(() => (() => { try { const M = window.__CPM_MOTORE_OBJ(); const e = M.pagelle().find(p => p.eroe); return e ? (e.gol | 0) : -1; } catch (e) { return -1; } })());
    await page.evaluate(() => { window.__CPM_FORCE_OUTCOME = 'success'; });
    await page.evaluate(kk => window.__CPM_RESOLVE(kk), k);
    await sleep(1600);
    const d = await page.evaluate(() => {
      const M = window.__CPM_MOTORE_OBJ && window.__CPM_MOTORE_OBJ();
      const nm = w => w ? (w.eroe ? '{EROE}' : w.nome) : null;
      const r = (window.__CPM_RES218 || []).slice(-1)[0] || null;
      return {
        dbg: { out: window.__CPM_OUTCOME ? String(window.__CPM_OUTCOME.text || '').slice(0, 50) : null, mot: !!M, risolvi: !!(M && M.risolviEroe), ph: window.__CPM_PHASE && window.__CPM_PHASE() },
        pg1: (() => { try { const M = window.__CPM_MOTORE_OBJ(); const e = M.pagelle().find(p => p.eroe); return e ? (e.gol | 0) : -1; } catch (e) { return -1; } })(),
        res: r && { key: r.key, ok: r.ok, tipo: r.tipo, variante: r.variante, ric: r.ric98, ev: r.ev },
        g437: window.__CPM_G437 || [], mom: (window.__CPM_MOM437 || []).filter(q => /player_goal|player_assist/.test(q.type)).map(q => q.type + ' · ' + q.txt),
        cro: (window.__CPM_CRO802 || []).filter(q => /segna/.test(q.txt)).map(q => q.txt),
        golMot: M && M._S && M._S.eventi ? M._S.eventi.filter(e => e.t === 'gol' && e.scena).slice(-1).map(e => ({ chi: nm(e.chi), assist: nm(e.assist) })) : null,
      };
    });
    const g = d.g437.slice(-1)[0], riga = d.cro.slice(-1)[0] || '';
    const mr = riga.match(/^⚽ (.+?) segna(?: su assist di (.+?))?! /);
    let motivo = null;
    if (d.res && d.res.key === 'goal' && d.res.ok) {
      tot++;
      const mot = g && g.gol;
      if (!mot) motivo = 'il motore non ha scritto il gol';
      else if (mot.chi !== '{EROE}') motivo = `il gioco dice «Tuo gol», il motore fa segnare ${mot.chi} (assist ${mot.assist})`;
      else if (d.pg1 !== pg0 + 1) motivo = `pagella dell'eroe: gol ${pg0} -> ${d.pg1} (atteso +1)`;
      else if (mr && !/^(Sonda|{EROE})/.test(mr[1])) motivo = `riga «${mr[1]} segna»`;
      if (motivo) disc++;
    }
    console.log(`giro ${i} · scena ${gi}:${k} · ${JSON.stringify(d.dbg)} · ${JSON.stringify(d.res)}\n   pagella eroe gol ${pg0} -> ${d.pg1} · motore ${JSON.stringify(d.golMot)} · g437 ${JSON.stringify(g || null)}\n   riga «${riga}» · momenti ${JSON.stringify(d.mom)}${motivo ? '\n   ✗ ' + motivo : ''}`);
  }
  if (errs.length) console.log('   errori pagina: ' + errs.slice(0, 3).join(' | '));
  await page.close();
}
esiti[br] = { tot, disc };
}
await b.close(); srv.close();
let codice = 0; const motivi = [];
for (const br of BRACCI) {
  const { tot, disc } = esiti[br];
  if (tot < MIN) { codice = 2; motivi.push(`${br}: NON GIUDICATO (${tot} gol provocati, servono ${MIN})`); }
  else if (br === 'verde' && disc) { codice = 2; motivi.push(`verde: ${disc} discordanze su ${tot} (attese 0)`); }
  else if (br === 'rosso' && !disc) { codice = 2; motivi.push(`rosso: 0 discordanze su ${tot} — __CPM_NO_G601 non fa ricomparire il difetto`); }
  else motivi.push(`${br}: ${disc} discordanze su ${tot}${br === 'rosso' ? ', come atteso' : ''}`);
}
console.log(`\n${codice ? '❌' : '✅'} gol-cross-601 [${BRACCI.join('+')}] — ${motivi.join(' · ')}`);
process.exit(codice);
