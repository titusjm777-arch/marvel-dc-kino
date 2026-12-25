// Скачивает постеры в raw/ и приводит к 500x750. Повторный запуск докачивает недостающее.
import fs from 'fs';import{execFile}from'child_process';import{UA,sleep}from'./lib.mjs'
const FF=process.argv[2],T0=Date.now(),LIM=+(process.argv[3]||60)*1e3,U=p=>new URL(p,import.meta.url)
const m=JSON.parse(fs.readFileSync(U('./meta.json'))),tv=JSON.parse(fs.readFileSync(U('./tvmaze.json')))
fs.mkdirSync(U('./raw/'),{recursive:true})
export const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
const jobs=m.map(x=>{const w=x.wiki=='Batman: The Dark Knight Returns (film)'?x.enImg:x.ruImg||x.enImg;const t=tv[x.wiki]?.img;const u='ST'.includes(x.t)&&t?t:w?.source;return{id:slug(x.wiki),u:u?.split('?')[0]}})
console.log('no source:',jobs.filter(j=>!j.u).map(j=>j.id).join(', ')||'-')
const conv=j=>new Promise(r=>execFile(FF,['-v','error','-y','-i',fsPath('./raw/'+j.id),'-frames:v','1','-filter_complex',"[0]format=rgb24,split[a][b];[a]scale=500:750:force_original_aspect_ratio=increase,crop=500:750,boxblur=24[bg];[b]scale=w='if(between(a,.6,.76),if(gt(a,2/3),-2,500),if(gt(a,2/3),500,-2))':h='if(between(a,.6,.76),if(gt(a,2/3),750,-2),if(gt(a,2/3),-2,750))':flags=lanczos[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2",'-q:v','3',fsPath('../posters/'+j.id+'.jpg')],(e,so,se)=>{if(e)console.log('CONV',j.id,se.slice(0,150));r()}))
import{fileURLToPath}from'url';function fsPath(p){return fileURLToPath(U(p))}
let left=0,bad=[]
async function run(list,n,gap){let i=0;await Promise.all(Array.from({length:n},async()=>{while(i<list.length){const j=list[i++];if(Date.now()-T0>LIM){left++;continue}
 const raw=U('./raw/'+j.id);try{if(!fs.existsSync(raw)){for(;;){const r=await fetch(j.u,{headers:UA,signal:AbortSignal.timeout(25000)});if(r.status==429){const w=(+r.headers.get('retry-after')||5)+1;if(Date.now()-T0+w*1e3>LIM)throw'wait '+w;await sleep(w*1e3);continue}
  if(!r.ok)throw r.status;fs.writeFileSync(raw,Buffer.from(await r.arrayBuffer()));break}await sleep(gap)}
  await conv(j)}catch(e){left++;bad.push(j.id+' '+(e.message||e))}}}))}
const todo=jobs.filter(j=>j.u&&!fs.existsSync(U('../posters/'+j.id+'.jpg')))
await Promise.all([run(todo.filter(j=>j.u.includes('tvmaze')),4,100),run(todo.filter(j=>!j.u.includes('tvmaze')),2,250)])
console.log('done',jobs.filter(j=>fs.existsSync(U('../posters/'+j.id+'.jpg'))).length,'/',jobs.length,'left',left,bad.slice(0,12))
