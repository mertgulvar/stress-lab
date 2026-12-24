import {VOICES,render} from '../src/audio/synth.ts'
const sr=44100;let bad=0;const rows=[];const t0=performance.now()
for(const n of Object.keys(VOICES)){const a=render(n,1,sr),b=render(n,2,sr);let pk=0,e=0,d=0,zc=0,last=0,E=0;for(let i=0;i<a.length;i++){if(!isFinite(a[i]))bad++;pk=Math.max(pk,Math.abs(a[i]));e+=a[i]**2;if(i&&a[i]*a[i-1]<0)zc++;d+=Math.abs(a[i]-(b[i]??0))}
let c=0;for(let i=a.length-1;i>=0;i--){c+=a[i]**2;if(c>e*.01){last=i/sr;break}}let on=0;for(let i=0;i<a.length;i++)if(Math.abs(a[i])>pk*.3){on=i/sr*1000;break}
rows.push([n,'tepe '+pk.toFixed(2),'süre '+last.toFixed(2)+'s','başlangıç '+on.toFixed(1)+'ms','parlaklık '+Math.round(zc/2/(a.length/sr))+'Hz',d/a.length>1e-4?'farklı':'AYNI']);if(pk>.95||d/a.length<=1e-4)bad++}
rows.forEach(r=>console.log(r.join('  ')));console.log('ses sayısı',rows.length,'sorun',bad,'üretim ms',Math.round(performance.now()-t0))
