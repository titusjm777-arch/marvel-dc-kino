import fs from 'fs'
export const UA={'User-Agent':'PosterCatalog/1.0 (personal offline catalog)'}
export const sleep=ms=>new Promise(r=>setTimeout(r,ms))
export function load(){let h;const o=[];for(const l of fs.readFileSync(new URL('./catalog.txt',import.meta.url),'utf8').split('\n')){if(!l.trim())continue
 if(l[0]=='#'){h=l.slice(2).split('|');continue}
 const[t,en,y,d]=l.split('|');o.push({u:h[0],s:h[1],sn:h[2],g:h[3]||'',t,wiki:en,y:+y,d})}return o}
export async function get(u,kind='json'){for(let i=0;i<5;i++){try{const r=await fetch(u,{headers:UA,signal:AbortSignal.timeout(20000)});if(r.status==429||r.status>=500){await sleep(1500*(i+1));continue}if(!r.ok)return null;return kind=='json'?await r.json():Buffer.from(await r.arrayBuffer())}catch{await sleep(800)}}return null}
export async function pool(a,n,f){let i=0;await Promise.all(Array.from({length:n},async()=>{while(i<a.length){const k=i++;await f(a[k],k)}}))}
