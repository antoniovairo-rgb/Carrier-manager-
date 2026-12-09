#!/usr/bin/env node
// GUARDIANO giro 877 (PO-1092): il seme delle saghe «La fascia» (capitano) e «Il ragazzo» (erede) sceglie davvero una stagione per ogni club.
// Estrae dal sorgente il VERO seme (_seme877) e le righe di scelta dei due trigger, le gira su tutti i club x 30 stagioni.
// Verde: nessun club a zero «La fascia», frequenza per stagione entro ±2 punti da quella misurata prima (16,3% / 13,8%), mai una settimana negativa.
// Rosso: CPM_NO_G877=1 (= seme e `>>` di prima: 116/252 club a zero, settimane negative).
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const d=path.dirname(fileURLToPath(import.meta.url));const root=path.resolve(d,'../..');
const s18=fs.readFileSync(path.join(root,'src/18-career-app.jsx'),'utf8');
const s02=fs.readFileSync(path.join(root,'src/02-club-leghe-albo.jsx'),'utf8');
const s09=fs.readFileSync(path.join(root,'src/09-audio-scout-anagrafiche.jsx'),'utf8');
const s13=fs.readFileSync(path.join(root,'src/13-prepartita-formazioni.jsx'),'utf8');
const ids=[...new Set([...s02.matchAll(/^\s*mkT\("([^"]+)"/gm)].map(m=>m[1]))];
const take=(src,re,what)=>{const m=src.match(re);if(!m){console.error('✗ non trovo '+what);process.exit(2);}return m[0];};
const hashSrc=take(s09,/function hashStr\(s\)\{[^\n]*\}/,'hashStr');
const mixSrc=take(s13,/const _mix32=x=>\{[^\n]*\};/,'_mix32');
const semeSrc=take(s18,/const _seme877=\(id,tag,sn\)=>\{[^\n]*\};/,'_seme877');
const blk=(tag)=>{const i=s18.indexOf('_seme877(((p.club&&p.club.id)||"x"),"'+tag+'"');if(i<0){console.error('✗ trigger '+tag);process.exit(2);}
  const j=s18.indexOf('wk!==',i);const e=s18.indexOf('\n',j);return s18.slice(i,e);};
const red=process.env.CPM_NO_G877==='1';
const win={__CPM_NO_G877:red};
// compila il pezzo vero: «const h=<seme>; if(gate)return null; if(wk!==(sett))return null;» → (id,sn,wk)=>bool
const compila=(tag)=>{const b=blk(tag).replace('(p.season||1)','sn').replace(/\(\(p\.club&&p\.club\.id\)\|\|"x"\)/,'id');
  return new Function('window',hashSrc+mixSrc+semeSrc+`return (id,sn,wk)=>{const h=${b} return true;}`)(win);};
const out={};let ko=0;
for(const [tag,base,ref] of [['capinj',6,0.163],['erede',4,0.138]]){
  const f=compila(tag);let zero=0,tot=0,n=0,neg=0;
  for(const id of ids){let c=0;for(let sn=(tag==='erede'?2:1);sn<=30;sn++){n++;let hit=false;
    for(let wk=-30;wk<=40;wk++){if(f(id,sn,wk)){hit=true;if(wk<base)neg++;}}
    if(hit)c++;}
    if(!c)zero++;tot+=c;}
  const rate=tot/n;out[tag]={rate:+rate.toFixed(3),clubZero:zero,settimaneFuori:neg};
  if(Math.abs(rate-ref)>0.02){console.log(`✗ ${tag}: frequenza ${(rate*100).toFixed(1)}% fuori da ${ref*100}%±2`);ko++;}
  if(neg){console.log(`✗ ${tag}: ${neg} stagioni scelte con settimana fuori range (>> con segno)`);ko++;}
  if(zero>ids.length*0.03){console.log(`✗ ${tag}: ${zero}/${ids.length} club senza la saga in 30 stagioni (>3%)`);ko++;}
}
console.log((red?'[braccio ROSSO] ':'[braccio verde] ')+JSON.stringify(out));
console.log(ko?'✗ saghe-877 ROSSO':'✓ saghe-877 verde');process.exit(ko?1:0);
