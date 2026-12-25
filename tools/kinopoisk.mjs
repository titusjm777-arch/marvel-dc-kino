// Берёт ID Кинопоиска (P2603) из Викиданных и сохраняет в kinopoisk.json
import fs from 'fs';import{UA,sleep}from'./lib.mjs'
const U=p=>new URL(p,import.meta.url),m=JSON.parse(fs.readFileSync(U('./meta.json'))),out={},T0=Date.now()
const qs=[...new Set(m.map(x=>x.q).filter(Boolean))]
for(let i=0;i<qs.length;i+=50){for(;;){const r=await fetch('https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=claims&ids='+qs.slice(i,i+50).join('|'),{headers:UA,signal:AbortSignal.timeout(20000)})
 if(r.status==429){const w=(+r.headers.get('retry-after')||10)+1;console.log('wait',w);if(Date.now()-T0+w*1e3>9e4){console.log('STOP');process.exit(2)}await sleep(w*1e3);continue}
 const e=(await r.json()).entities;for(const x of m)if(e[x.q]){const v=(e[x.q].claims?.P2603||[]).filter(s=>s.rank!='deprecated').map(s=>s.mainsnak.datavalue?.value).filter(Boolean);if(v.length)out[x.wiki]=v}break}await sleep(800)}
const old=JSON.parse(fs.readFileSync(U('./kinopoisk.json')));const flat=Object.fromEntries(Object.entries(out).map(([k,v])=>[k,v[0]]));fs.writeFileSync(U('./kinopoisk.json'),JSON.stringify({...old,ids:{...flat,...old.ids}},null,1))
console.log('with id',Object.keys(out).length,'/',m.length);console.log('MULTI',Object.entries(out).filter(([k,v])=>v.length>1).map(([k,v])=>k+' '+v).join('; '))
const c={};for(const[k,v]of Object.entries(out))(c[v[0]]??=[]).push(k);console.log('SHARED',Object.entries(c).filter(([,v])=>v.length>1).map(([k,v])=>k+': '+v.join(' + ')).join('; '))
console.log('NONE',m.filter(x=>!out[x.wiki]).map(x=>x.wiki+' '+x.y).join('; '))
