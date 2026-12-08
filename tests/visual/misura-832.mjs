/* [giro 832 PO-1074, seguito del giro 752] Sonda: cosa costa il runner di GitHub rispetto a un'altra macchina. Solo misura, nessun guardiano.
   Quattro blocchi, ognuno stampa una riga «M832 <blocco> {json}»:
   host    modello CPU, nproc, quota cgroup, carico, rubato (steal) in 5 s, prova di CPU pura in node (ms per un lavoro fisso)
   micro   in una pagina vuota del browser: fotogramma rAF · WebGL software (swiftshader) a tre carichi di pixel · 2D canvas · bordo CSS inset animato
   gioco   la partita vera (openMatch) per DURATA_S secondi: fotogramma rAF mediano/p95, CPU per processo (renderer/gpu/browser) da /proc, rubato
   rete    richieste della pagina per host, servite dal banco o uscite, byte, tempi
   Uso: CPM_CHROME=... node misura-832.mjs [durata_s=40] [blocchi=host,micro,gioco] */
import fs from 'node:fs';
import { launchBrowser, startServer, installCdnRoutes, openMatch, sleep } from './lib/harness.mjs';
import { pidBrowser780 } from './lib/memoria-780.mjs';
const DUR = (+process.argv[2] || 40) * 1000;
const BLOCCHI = (process.argv[3] || 'host,micro,gioco').split(',');
const leggi = f => { try { return fs.readFileSync(f, 'utf8'); } catch (e) { return ''; } };
const med = a => { const b = [...a].sort((x, y) => x - y); return b.length ? b[Math.floor(b.length / 2)] : null; };
const p95 = a => { const b = [...a].sort((x, y) => x - y); return b.length ? b[Math.floor(b.length * 0.95)] : null; };
const r1 = x => x == null ? null : +x.toFixed(1);
const dire = (b, o) => console.log('M832 ' + b + ' ' + JSON.stringify(o));
/* /proc/stat: user nice system idle iowait irq softirq steal */
const cpuTot = () => { const v = leggi('/proc/stat').split('\n')[0].trim().split(/\s+/).slice(1).map(Number); return { tot: v.reduce((a, b) => a + b, 0), idle: v[3] + (v[4] || 0), steal: v[7] || 0 }; };
const HZ = 100;
function discendenti(radice) {
  const figli = new Map();
  for (const d of fs.readdirSync('/proc')) { if (!/^\d+$/.test(d)) continue; const st = leggi(`/proc/${d}/stat`); if (!st) continue; const pp = +st.slice(st.lastIndexOf(')') + 2).split(' ')[1]; (figli.get(pp) || figli.set(pp, []).get(pp)).push(+d); }
  const out = []; const pila = [radice]; while (pila.length) { const p = pila.pop(); out.push(p); for (const f of figli.get(p) || []) pila.push(f); } return out;
}
function filiGpu(radice) { /* thread del processo grafico: quanti sono e chi consuma (nome del thread, secondi di CPU) */
  for (const p of discendenti(radice)) { if (!/--type=gpu-process/.test(leggi(`/proc/${p}/cmdline`))) continue; const t = [];
    for (const d of fs.readdirSync(`/proc/${p}/task`)) { const st = leggi(`/proc/${p}/task/${d}/stat`); if (!st) continue; const v = st.slice(st.lastIndexOf(')') + 2).split(' '); t.push({ nome: leggi(`/proc/${p}/task/${d}/comm`).trim(), s: (+v[11] + +v[12]) / HZ }); }
    const per = {}; for (const x of t) { const o = per[x.nome] || (per[x.nome] = { n: 0, s: 0 }); o.n++; o.s += x.s; }
    return { thread: t.length, per: Object.entries(per).sort((a, b) => b[1].s - a[1].s).slice(0, 4).map(([k, o]) => `${k}×${o.n}:${o.s.toFixed(1)}s`) }; }
  return null; }
function cpuProcessi(radice) { /* secondi di CPU (utime+stime) per tipo di processo del browser */
  const o = { renderer: 0, gpu: 0, browser: 0, altri: 0 };
  for (const p of discendenti(radice)) { const st = leggi(`/proc/${p}/stat`); if (!st) continue; const v = st.slice(st.lastIndexOf(')') + 2).split(' '); const s = (+v[11] + +v[12]) / HZ;
    const t = (/--type=([\w-]+)/.exec(leggi(`/proc/${p}/cmdline`)) || [])[1] || 'browser'; o[t === 'renderer' ? 'renderer' : t === 'gpu-process' ? 'gpu' : t === 'browser' ? 'browser' : 'altri'] += s; }
  return o;
}
const RAF = `(() => { window.__f832 = []; let t0 = performance.now(); const g = () => { const t = performance.now(); window.__f832.push(t - t0); t0 = t; requestAnimationFrame(g); }; requestAnimationFrame(g); })()`;
async function fotogrammi(page, ms) { await page.evaluate(RAF); await sleep(ms); const f = await page.evaluate(() => { const a = window.__f832.slice(2); window.__f832 = []; return a; }); return { n: f.length, med: r1(med(f)), p95: r1(p95(f)), max: r1(Math.max(...f, 0)) }; }

if (BLOCCHI.includes('host')) {
  const m = /model name\s*:\s*(.+)/.exec(leggi('/proc/cpuinfo'));
  const s0 = cpuTot(); const t0 = Date.now();
  const lavoro = () => { let x = 0; for (let i = 0; i < 4e8; i++) x = (x + i * 3) % 1000003; return x; };
  const tc = Date.now(); lavoro(); const msCpu = Date.now() - tc;
  await sleep(Math.max(0, 5000 - (Date.now() - t0))); const s1 = cpuTot();
  dire('host', { modello: m && m[1], nproc: (await import('node:os')).cpus().length, cgroupCpuMax: leggi('/sys/fs/cgroup/cpu.max').trim(), carico: leggi('/proc/loadavg').trim(), memMB: Math.round((+(/MemTotal:\s+(\d+)/.exec(leggi('/proc/meminfo')) || [0, 0])[1]) / 1024), msCpuPura4e8: msCpu, stealPct: +(100 * (s1.steal - s0.steal) / Math.max(1, s1.tot - s0.tot)).toFixed(2), idlePct: +(100 * (s1.idle - s0.idle) / Math.max(1, s1.tot - s0.tot)).toFixed(1) });
}
if (BLOCCHI.includes('micro') || BLOCCHI.includes('gioco')) {
  const srv = await startServer(); const port = srv.address().port;
  const br = await launchBrowser({ args: (process.env.M832_ARGS || '').split(' ').filter(Boolean) }); const pidB = pidBrowser780()[0];
  if (BLOCCHI.includes('micro')) {
    const page = await br.newPage({ viewport: { width: 412, height: 915 } });
    await page.setContent('<body style="margin:0"><canvas id=c width=412 height=915></canvas><canvas id=d width=412 height=915></canvas></body>');
    const o = { vuota: await fotogrammi(page, 3000) };
    o.webgl = await page.evaluate(() => { const gl = document.getElementById('c').getContext('webgl'); return gl ? { renderer: (gl.getExtension('WEBGL_debug_renderer_info') ? gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL) : 'n.d.'), maxTex: gl.getParameter(gl.MAX_TEXTURE_SIZE) } : null; });
    for (const carico of [1, 4, 16]) { /* quad a tutto schermo con un fragment shader che costa: `carico` passate di pixel pieni per fotogramma */
      await page.evaluate((k) => { cancelAnimationFrame(window.__w); const c = document.getElementById('c'); const gl = c.getContext('webgl'); const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; };
        const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, 'precision mediump float;uniform float t;void main(){float a=0.;for(int i=0;i<24;i++)a+=sin(gl_FragCoord.x*.01+float(i)+t)*cos(gl_FragCoord.y*.01);gl_FragColor=vec4(a,.5,.5,1.);}')); gl.linkProgram(pr); gl.useProgram(pr);
        const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); const l = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
        const lt = gl.getUniformLocation(pr, 't'); let n = 0; const g = () => { for (let i = 0; i < k; i++) { gl.uniform1f(lt, n++ * .01); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } gl.finish(); window.__w = requestAnimationFrame(g); }; g(); }, carico);
      const c0 = cpuProcessi(pidB); const f = await fotogrammi(page, 3000); const c1 = cpuProcessi(pidB);
      o['webgl_x' + carico] = { ...f, cpuGpuS: r1(c1.gpu - c0.gpu), cpuRendererS: r1(c1.renderer - c0.renderer) };
    }
    o.fili = filiGpu(pidB); await page.evaluate(() => cancelAnimationFrame(window.__w));
    await page.evaluate(() => { const c = document.getElementById('d').getContext('2d'); const g = () => { for (let i = 0; i < 40; i++) { c.fillStyle = `hsl(${i * 9},60%,50%)`; c.fillRect(i * 9, i * 20, 200, 200); } window.__d = requestAnimationFrame(g); }; g(); });
    o.canvas2d = await fotogrammi(page, 3000); await page.evaluate(() => cancelAnimationFrame(window.__d));
    /* il meccanismo del giro 752: un velo DOM a tutto riquadro con box-shadow inset animato sopra una tela viva */
    await page.evaluate(() => { const v = document.createElement('div'); v.id = 'velo'; v.style.cssText = 'position:fixed;inset:0;pointer-events:none;box-shadow:inset 0 0 40px rgba(255,0,0,.16);animation:pb 2.8s ease-in-out infinite'; document.body.appendChild(v); const s = document.createElement('style'); s.textContent = '@keyframes pb{0%,100%{box-shadow:inset 0 0 30px rgba(255,0,0,.05)}50%{box-shadow:inset 0 0 60px rgba(255,0,0,.16)}}'; document.head.appendChild(s);
      const c = document.getElementById('d').getContext('2d'); const g = () => { for (let i = 0; i < 40; i++) { c.fillStyle = `hsl(${i * 9},60%,50%)`; c.fillRect(i * 9, i * 20, 200, 200); } window.__d = requestAnimationFrame(g); }; g(); });
    o.canvas2d_conVelo = await fotogrammi(page, 3000);
    dire('micro', o); await page.close();
  }
  if (BLOCCHI.includes('gioco')) {
    const page = await br.newPage({ viewport: { width: 412, height: 915 } });
    const rete = {}; const nota = (k, v) => { rete[k] = rete[k] || { n: 0, byte: 0 }; rete[k].n++; rete[k].byte += v || 0; };
    page.on('requestfinished', async r => { try { const u = new URL(r.url()); const s = await r.sizes(); nota(u.host || u.protocol, s.responseBodySize); } catch (e) {} });
    page.on('requestfailed', r => { try { nota('FALLITA:' + new URL(r.url()).host, 0); } catch (e) {} });
    await installCdnRoutes(page);
    const ta = Date.now(); let aperta = true; try { await openMatch(page, port, {}); } catch (e) { aperta = String(e.message).split('\n')[0].slice(0, 200); }
    const msApertura = Date.now() - ta;
    if (aperta === true) {
      const c0 = cpuProcessi(pidB); const s0 = cpuTot(); const w0 = Date.now();
      const tratti = []; const N = 4;
      for (let i = 0; i < N; i++) { const ph = await page.evaluate(() => (window.__CPM_PHASE ? window.__CPM_PHASE() : '?')).catch(() => '?'); const f = await fotogrammi(page, DUR / N); tratti.push({ fase: ph, ...f }); }
      const c1 = cpuProcessi(pidB); const s1 = cpuTot(); const sec = (Date.now() - w0) / 1000;
      dire('gioco', { msApertura, secondi: r1(sec), tratti, cpuS: { renderer: r1(c1.renderer - c0.renderer), gpu: r1(c1.gpu - c0.gpu), browser: r1(c1.browser - c0.browser), altri: r1(c1.altri - c0.altri) }, gpuFili: filiGpu(pidB), hwConc: await page.evaluate(() => navigator.hardwareConcurrency), cpuMacchinaPct: +(100 * (1 - (cpuTot().idle - s0.idle) / Math.max(1, s1.tot - s0.tot))).toFixed(1), stealPct: +(100 * (s1.steal - s0.steal) / Math.max(1, s1.tot - s0.tot)).toFixed(2) });
    } else dire('gioco', { msApertura, errore: aperta });
    dire('rete', rete); await page.close().catch(() => {});
  }
  await br.close().catch(() => {}); srv.close();
}
process.exit(0);
