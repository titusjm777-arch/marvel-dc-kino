// Раздел «Я смотрел»: скачивает постеры в watched/ и собирает watched.js из tools/watched.txt
// Запуск: node tools/watched.mjs путь/к/ffmpeg.exe
import fs from 'fs';import{execFile}from'child_process';import{fileURLToPath}from'url';import{get,pool}from'./lib.mjs'
const P=p=>fileURLToPath(new URL(p,import.meta.url)),FF=process.argv[2]
const kp=JSON.parse(fs.readFileSync(P('./kinopoisk.json'))).ids,cat={};for(const w in kp)cat[kp[w]]??=w.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
const l=fs.readFileSync(P('./watched.txt'),'utf8').trim().split('\n').map(s=>{const[k,ru,y,g,r,img]=s.split('~');const n=k.split('/')[1];return{k,n,ru,y:+y,g,r:+r||0,img,c:cat[n]}})
await pool(l.filter(x=>x.img&&!fs.existsSync(P('../watched/'+x.n+'.jpg'))),4,async x=>{const[t,p]=x.img.split(':'),base='https://avatars.mds.yandex.net/'+(t=='k'?'get-kinopoisk-image/':'get-ott/')+p
 const b=await get(base+'/600x900','buf')||await get(base+'/536x804','buf')||await get(base+'/268x402','buf');if(!b)return console.log('NO',x.ru)
 const tmp=P('../watched/'+x.n+'.tmp');fs.writeFileSync(tmp,b)
 await new Promise(r=>execFile(FF,['-v','error','-y','-i',tmp,'-frames:v','1','-vf','scale=500:750:force_original_aspect_ratio=increase:flags=lanczos,crop=500:750','-q:v','3',P('../watched/'+x.n+'.jpg')],e=>{if(e)console.log('CONV',x.ru,e.message.slice(0,100));fs.unlinkSync(tmp);r()}))})
fs.writeFileSync(P('../watched.js'),'window.WATCHED='+JSON.stringify(l.map(x=>({id:x.c||'kp-'+x.n,k:x.k,ru:x.ru,y:x.y,g:x.g,r:x.r,...(x.c?{c:1}:{p:fs.existsSync(P('../watched/'+x.n+'.jpg'))?1:0})}))).replace(/\},\{/g,'},\n{')+';\n')
console.log('total',l.length,'rated',l.filter(x=>x.r).length,'avg',(l.reduce((s,x)=>s+x.r,0)/l.filter(x=>x.r).length).toFixed(2),'in catalog',l.filter(x=>x.c).map(x=>x.ru+'='+x.c).join('; '),'posters',fs.readdirSync(P('../watched')).length)
