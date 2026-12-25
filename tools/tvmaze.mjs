// Ищет сериалы в TVmaze по названию и году (лимит API: 20 запросов за 10 секунд)
import fs from 'fs';import{load,UA,sleep}from'./lib.mjs'
const F=new URL('./tvmaze.json',import.meta.url),db=fs.existsSync(F)?JSON.parse(fs.readFileSync(F)):{},T0=Date.now()
const l=load().filter(x=>'STX'.includes(x.t)&&!db[x.wiki]);let left=0
await Promise.all([0,1,2].map(async w=>{for(let i=w;i<l.length;i+=3){const x=l[i];if(Date.now()-T0>65e3){left++;continue}
 const q=x.wiki.startsWith('X-Men: The An')?'X-Men':x.wiki.replace(/ \(.*\)/,'').replace(/^Marvel's /,'');const t=Date.now()
 try{const r=await fetch('https://api.tvmaze.com/search/shows?q='+encodeURIComponent(q),{headers:UA,signal:AbortSignal.timeout(15000)})
 if(r.status==429){await sleep(5000);i-=3;continue}
 const s=(await r.json()).map(a=>a.show),y=a=>+(a.premiered||'0').slice(0,4)
 const m=s.find(a=>y(a)==x.y)||s.find(a=>Math.abs(y(a)-x.y)==1);db[x.wiki]=m?{name:m.name,y:y(m),img:m.image?.original,end:m.ended,status:m.status}:{none:s.slice(0,3).map(a=>a.name+' '+y(a))}}catch(e){left++}
 await sleep(Math.max(0,1650-(Date.now()-t)))}}))
fs.writeFileSync(F,JSON.stringify(db,null,1));console.log('left',left)
for(const[k,v]of Object.entries(db))console.log(k,'=>',v.none?'NONE '+v.none:v.name+' '+v.y+(v.img?'':' NOIMG'))
