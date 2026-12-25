// Сбор данных из Википедии и Викиданных. Ответы кешируются, повторный запуск продолжает с места остановки.
import fs from 'fs';import crypto from 'crypto';import{load,UA,sleep}from'./lib.mjs'
const T0=Date.now(),LIMIT=55e3,dir=new URL('./cache/',import.meta.url);fs.mkdirSync(dir,{recursive:true})
const c=load(),e=encodeURIComponent,chunk=(a,n)=>Array.from({length:Math.ceil(a.length/n)},(_,i)=>a.slice(i*n,i*n+n))
const chain={}
function get(u){const host=new URL(u).host,f=new URL(crypto.createHash('md5').update(u).digest('hex')+'.json',dir)
 if(fs.existsSync(f))return JSON.parse(fs.readFileSync(f))
 const run=async()=>{for(;;){if(Date.now()-T0>LIMIT)throw'TIME';const r=await fetch(u,{headers:UA,signal:AbortSignal.timeout(20000)})
  if(r.status==429){const w=(+r.headers.get('retry-after')||10)+1;console.log(host,'wait',w);if(Date.now()-T0+w*1e3>LIMIT)throw'TIME (wait '+w+'s)';await sleep(w*1e3);continue}
  if(!r.ok)throw host+' '+r.status;const j=await r.json();if(j.error)throw JSON.stringify(j.error);fs.writeFileSync(f,JSON.stringify(j));await sleep(1000);return j}}
 return chain[host]=(chain[host]||Promise.resolve()).then(run)}
const resolve=(q,t)=>{for(const k of['normalized','redirects'])for(const r of q[k]||[])if(r.from==t)t=r.to;return q.pages.find(p=>p.title==t)}
try{
for(const b of chunk(c,50)){let cont='',acc=null
 for(;;){const j=await get('https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&redirects=1&prop=pageimages|langlinks|pageprops&ppprop=wikibase_item|disambiguation&lllang=ru&lllimit=max&piprop=original&pilimit=50&pilicense=any&titles='+e(b.map(x=>x.wiki).join('|'))+cont)
  if(!acc)acc=j.query;else for(const p of j.query.pages)Object.assign(acc.pages.find(q=>q.title==p.title)||{},p)
  if(!j.continue)break;cont='&'+new URLSearchParams(j.continue)}
 for(const x of b){const p=resolve(acc,x.wiki);x.miss=!p||p.missing||p.pageprops?.disambiguation!==undefined;x.enTitle=p?.title;x.enImg=p?.original;x.ru=p?.langlinks?.[0]?.title;x.q=p?.pageprops?.wikibase_item}}
const ov=JSON.parse(fs.readFileSync(new URL('./overrides.json',import.meta.url)));for(const x of c)if(ov.wikiFile[x.wiki])x.ru=ov.wikiFile[x.wiki]
await Promise.all([(async()=>{for(const b of chunk(c.filter(x=>x.ru),50)){const j=await get('https://ru.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&redirects=1&prop=pageimages&piprop=original&pilimit=50&pilicense=any&titles='+e(b.map(x=>x.ru).join('|')));for(const x of b)x.ruImg=resolve(j.query,x.ru)?.original}})(),
(async()=>{for(const b of chunk(c.filter(x=>x.q),50)){const j=await get('https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=claims&ids='+[...new Set(b.map(x=>x.q))].join('|'))
 for(const x of b){const cl=j.entities[x.q]?.claims||{};const ys=['P577','P580'].flatMap(k=>(cl[k]||[]).map(s=>s.mainsnak.datavalue?.value.time.slice(1,11)).filter(Boolean)).sort();x.wd=ys[0];x.imdb=cl.P345?.[0]?.mainsnak.datavalue?.value}}})()])
}catch(x){console.log('STOP',x,'- запустите ещё раз');process.exit(2)}
fs.writeFileSync(new URL('./meta.json',import.meta.url),JSON.stringify(c,null,1))
const L=(n,a)=>console.log('\n'+n,a.length,a.join('; '))
L('total',[c.length])
L('MISSING',c.filter(x=>x.miss).map(x=>x.wiki))
L('REDIR',c.filter(x=>!x.miss&&x.enTitle!=x.wiki).map(x=>x.wiki+' -> '+x.enTitle))
L('YEAR',c.filter(x=>x.wd&&+x.wd.slice(0,4)!=x.y).map(x=>x.wiki+' '+x.y+' vs '+x.wd))
L('NODATE',c.filter(x=>!x.wd).map(x=>x.wiki))
L('NORU',c.filter(x=>!x.ru).map(x=>x.wiki))
L('NORUIMG',c.filter(x=>x.ru&&!x.ruImg).map(x=>x.wiki))
L('LANDSCAPE F/A',c.filter(x=>x.ruImg&&x.ruImg.width/x.ruImg.height>.8&&'FA'.includes(x.t)).map(x=>x.wiki+' '+x.ruImg.width+'x'+x.ruImg.height))
L('2026+',c.filter(x=>x.y>=2026).map(x=>x.wiki+' '+x.wd))
L('RU',c.map(x=>x.ru||'-'))
