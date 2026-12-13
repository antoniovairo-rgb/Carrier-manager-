/* guardiano albo-mix (statico, no browser): i vincitori derivati delle coppe europee non fanno strisce della stessa nazione.
   VERDE = formula di oggi (_mix32): serie piu' lunga <= 3 per ogni coppa su 40 stagioni e >= 4 nazioni diverse.
   ROSSO (CPM_ROSSO=1) = vecchio indice Math.abs(hashStr): deve far fallire (UEL/UECL con strisce francesi). */
import fs from 'node:fs';
const R=new URL('../../src/',import.meta.url).pathname;
const s2=fs.readFileSync(R+'02-club-leghe-albo.jsx','utf8');
const C=[...s2.matchAll(/mkT\("([^"]+)",[^\n]*?,(\d+),"#[0-9a-fA-F]+","#[0-9a-fA-F]+","([^"]+)","([^"]+)"\)/g)].map(m=>({id:m[1],p:+m[2],nat:m[3]}));
if(C.length<200){console.log('NON GIUDICATO: censimento club',C.length);process.exit(1);}
const hs=s=>{let h=5381;for(let i=0;i<s.length;i++){h=((h<<5)+h)^s.charCodeAt(i);h=h>>>0;}return h;};
const mix=x=>{x=x>>>0;x^=x>>>16;x=Math.imul(x,0x7feb352d);x^=x>>>15;x=Math.imul(x,0x846ca68b);x^=x>>>16;return x>>>0;};
const rosso=!!process.env.CPM_ROSSO;
const band={UCL:[84,99],UEL:[72,86],UECL:[62,78]};let ko=[];
for(const ec in band){const pool=C.filter(c=>c.p>=band[ec][0]&&c.p<=band[ec][1]);let run=0,max=0,prev=null;const nats=new Set();
 for(let s=1;s<=40;s++){const h=hs(ec+'|albo|'+s);const w=pool[(rosso?Math.abs(h):mix(h))%pool.length];nats.add(w.nat);run=(w.nat===prev)?run+1:1;prev=w.nat;max=Math.max(max,run);}
 console.log(ec,'pool',pool.length,'serie max',max,'nazioni',nats.size);
 if(max>3||nats.size<4)ko.push(ec);}
console.log(ko.length?'ROSSO: '+ko.join(','):'VERDE');process.exit(ko.length?1:0);
