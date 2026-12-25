{
const C=[...window.CATALOG,...(window.INTERESTING||[])],app=document.getElementById('app'),dlg=document.getElementById('dlg'),q=document.getElementById('q')
const by=Object.fromEntries(C.map(x=>[x.id,x])),NOW=new Date().getFullYear()
// Личный раздел «Я смотрел». Файла watched.js может не быть, тогда раздел скрыт
const W=(window.WATCHED||[]).map(w=>w.c?by[w.id]:by[w.id]={id:w.id,u:'',t:w.k[0]=='s'?'S':'F',ru:w.ru,en:w.ru,y:w.y,sn:'Я смотрел',g:'',genre:w.g,d:'',p:w.p,img:'watched/'+w.id.slice(3)+'.jpg',k:w.k,mine:1})
const RATE=Object.fromEntries((window.WATCHED||[]).map(w=>[w.id,w.r]))
const T={F:'Фильм',S:'Сериал',A:'Мультфильм',T:'Мультсериал',X:'Спецвыпуск'}
const KIND={all:'Все форматы',film:'Только фильмы',show:'Только сериалы',anim:'Только анимация',kp:'Есть на Кинопоиске'}
const inKind={all:()=>1,film:x=>'FX'.includes(x.t),show:x=>x.t=='S',anim:x=>'AT'.includes(x.t),kp:x=>!!x.k}
const SORT={def:'По порядку выхода',new:'Сначала новые',abc:'По алфавиту'}
const TXT={marvel:['Marvel','Киновселенная, Люди Икс, Человек-паук, старые экранизации, сериалы и анимация.'],dc:['DC','Новая и прежняя киновселенные, Бэтмен, Супермен, «Стрела», Vertigo и анимация.'],int:['Интересные фильмы','Не только супергерои. Подборка собрана по высоким оценкам из раздела «Я смотрел»: гонки, Гай Ричи, Тарантино, загадки и реальные истории. Уже просмотренного здесь нет.']}
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const soon=x=>x.y>NOW
const plural=(n,a,b,c)=>n+' '+(n%10==1&&n%100!=11?a:n%10>1&&n%10<5&&(n%100<10||n%100>20)?b:c)

// Отметки хранятся в браузере
let mem={want:[],seen:[]}
try{mem={...mem,...JSON.parse(localStorage.getItem('kino')||'{}')}}catch{}
const has=(k,id)=>mem[k].includes(id)
const save=()=>{try{localStorage.setItem('kino',JSON.stringify(mem))}catch{}}
// На своём компьютере просмотренное на Кинопоиске один раз отмечается и в каталоге
if(W.length&&/^(file:|http:\/\/localhost)/.test(location.href)){const n=W.filter(x=>!x.mine&&!(mem.kp||[]).includes(x.id)).map(x=>x.id);if(n.length){mem.kp=[...(mem.kp||[]),...n];mem.seen=[...new Set([...mem.seen,...n])];save()}}
const toggle=(k,id)=>{mem[k]=has(k,id)?mem[k].filter(i=>i!=id):[...mem[k],id];if(k=='seen'&&has('seen',id))mem.want=mem.want.filter(i=>i!=id);save()}

const poster=(x,eager)=>x.p?`<img src="${x.img||`posters/${x.id}.jpg`}" alt="" width="500" height="750"${eager?'':' loading="lazy"'}>`:`<em class="${x.u}">${esc(x.ru)}</em>`
const tag=x=>has('seen',x.id)?'Просмотрено':soon(x)?'Выйдет в '+x.y:has('want',x.id)?'Буду смотреть':''
const card=(x,n,mine)=>`<button class="card${!mine&&has('seen',x.id)?' seen':''}" data-id="${x.id}"><span class="ph">${poster(x)}${n?`<span class="num">${n}</span>`:''}${mine?(RATE[x.id]?`<span class="rate">${RATE[x.id]}</span>`:''):tag(x)?`<span class="tag">${tag(x)}</span>`:''}</span><strong>${esc(x.ru)}</strong><small>${x.y}, ${x.genre?esc(x.genre)+(x.t=='S'?', сериал':''):T[x.t].toLowerCase()}</small></button>`
const cards=(l,num)=>l.map((x,i)=>card(x,num?i+1:0)).join('')
const rail=(cls,title,href,l)=>l.length?`<section class="band ${cls}"><div class="head"><h2>${title}</h2>${href?`<a href="${href}">Смотреть всё</a>`:''}</div><div class="rail">${cards(l)}</div></section>`:''
const opts=(o,v)=>Object.entries(o).map(([k,t])=>`<option value="${k}"${k==v?' selected':''}>${t}</option>`).join('')
const sec=s=>C.filter(x=>x.s==s)

const WALL={marvel:['avengers-endgame','spider-man-no-way-home','loki-tv-series','logan-film','deadpool-wolverine','black-panther-film','wandavision','guardians-of-the-galaxy-film','iron-man-2008-film','x-men-97','thor-ragnarok','spider-man-into-the-spider-verse'],dc:['the-dark-knight','superman-2025-film','joker-2019-film','the-batman-film','wonder-woman-2017-film','the-penguin-tv-series','batman-the-animated-series','the-suicide-squad-film','aquaman-film','watchmen-2009-film','peacemaker-tv-series','man-of-steel-film']}
const wall=u=>`<div class="wall" aria-hidden="true">${WALL[u].filter(i=>by[i]?.p).map(i=>poster(by[i],1)).join('')}</div>`
const count=u=>plural(C.filter(x=>x.u==u).length,'название','названия','названий')

function home(){
 const fresh=C.filter(x=>x.y==NOW||x.y==NOW-1).sort((a,b)=>b.y-a.y),next=C.filter(soon)
 app.innerHTML=`<div class="duo">
 <a class="half m" href="#/marvel">${wall('marvel')}<div><b class="big">Marvel</b><span>${count('marvel')}: фильмы, сериалы, анимация</span></div></a>
 <a class="half d" href="#/dc">${wall('dc')}<div><b class="big">DC</b><span>${count('dc')}: фильмы, сериалы, анимация</span></div></a></div>
 <section class="band pick"><div><h2>Не знаете, что включить?</h2><p>Выберите вселенную и формат, а каталог предложит то, что вы ещё не отметили просмотренным.</p></div>
 <div class="row"><select id="pu" aria-label="Вселенная"><option value="">Marvel и DC</option><option value="mcu">Только КВМ</option><option value="marvel">Весь Marvel</option><option value="dc">Весь DC</option><option value="int">Интересные фильмы</option></select>
 <select id="pk" aria-label="Формат">${opts(KIND,'all')}</select><button class="btn k" id="go">Выбрать за меня</button></div></section>
 ${rail('ink','Новинки','',fresh.filter(x=>!soon(x)))}
 ${rail('int','Интересные фильмы','#/int',['race','ritchie','war','mind','real','fear','show'].flatMap(k=>sec(k).slice(0,2)))}
 ${rail('marvel','Фильмы КВМ','#/marvel/mcu',sec('mcu').filter(x=>!soon(x)))}
 ${rail('marvel','Сериалы КВМ','#/marvel/mcus',sec('mcus'))}
 ${rail('dc','Киновселенные DC','#/dc/dcu',[...sec('dcu'),...sec('dceu')].filter(x=>!soon(x)))}
 ${rail('dc','Бэтмен и Джокер','#/dc/bat',sec('bat').filter(x=>!soon(x)))}
 ${rail('dc','Сериалы DC','#/dc/dctv',[...sec('arrow'),...sec('dctv')])}
 ${rail('ink','Скоро выйдут','',next)}`
}

let sort='def',kind='all'
const arrange=l=>sort=='new'?[...l].sort((a,b)=>b.y-a.y):sort=='abc'?[...l].sort((a,b)=>a.ru.localeCompare(b.ru,'ru')):[...l].sort((a,b)=>a.y-b.y)
function progress(l){const n=l.filter(x=>has('seen',x.id)).length;return`<div class="prog">Просмотрено ${n} из ${l.length}<i><b style="width:${n/l.length*100}%"></b></i></div>`}
function universe(u,s){
 const all=C.filter(x=>x.u==u),secs=[...new Map(all.map(x=>[x.s,x.sn]))]
 const tabs=[['','Всё'],...secs];if(u=='marvel')tabs.splice(3,0,['time','КВМ: хронология'])
 const cur=tabs.find(t=>t[0]==(s||''))||tabs[0];s=cur[0]
 let body=''
 if(s=='time'){const l=all.filter(x=>x.c&&inKind[kind](x)).sort((a,b)=>a.c-b.c)
  body=`<section class="sec"><div class="head"><p style="max-width:62ch">События идут от прошлого к будущему. Порядок приблизительный: сериалы часто охватывают несколько лет, а новинки 2026 года стоят по дате выхода.</p>${l.length?progress(l):''}</div><div class="grid">${cards(l,1)}</div></section>`}
 else for(const[k,name]of s?[cur]:secs){const l=all.filter(x=>x.s==k&&inKind[kind](x));if(!l.length)continue
  body+=`<section class="sec"><div class="head">${s?'':`<h2>${name}</h2>`}${progress(l)}</div>`
  if(sort=='def')for(const g of new Set(l.map(x=>x.g)))body+=(g?`<h3>${g}</h3>`:'')+`<div class="grid">${cards(l.filter(x=>x.g==g))}</div>`
  else body+=`<div class="grid">${cards(arrange(l))}</div>`
  body+='</section>'}
 app.innerHTML=`<div class="top"><h1>${s?cur[1]:TXT[u][0]}</h1>${s?'':`<p>${TXT[u][1]}</p>`}<div class="row"><select id="kind" aria-label="Формат">${opts(KIND,kind)}</select>${s=='time'?'':`<select id="sort" aria-label="Сортировка">${opts(SORT,sort)}</select>`}</div></div>
 <div class="bar"><div class="tabs">${tabs.map(t=>`<a href="#/${u}${t[0]?'/'+t[0]:''}"${t[0]==s?' aria-current="page"':''}>${t[1]}</a>`).join('')}</div></div>
 ${body||'<section class="sec"><p class="empty">В этом разделе ничего не подходит под фильтр. Выберите «Все форматы».</p></section>'}`
 const tb=app.querySelector('.tabs'),a=tb.querySelector('[aria-current]');if(a)tb.scrollLeft=a.offsetLeft-tb.offsetLeft-60
}
function list(){const w=C.filter(x=>has('want',x.id)),s=C.filter(x=>has('seen',x.id))
 app.innerHTML=`<div class="top"><h1>Мой список</h1></div>${w.length?`<section class="sec"><h2 style="margin-bottom:18px">Буду смотреть</h2><div class="grid">${cards(w)}</div></section>`:''}${s.length?`<section class="sec"><h2 style="margin-bottom:18px">Просмотрено</h2><div class="grid">${cards(s)}</div></section>`:''}${w.length+s.length?'':'<section class="sec"><p class="empty">Здесь пока пусто. Откройте любой фильм и нажмите «Буду смотреть» или «Просмотрено». Отметки сохранятся в этом браузере.</p></section>'}`}
const WK={all:'Всё просмотренное',film:'Только фильмы',show:'Только сериалы',rated:'С моей оценкой',none:'Без оценки'},WS={def:'Сначала последние',top:'Сначала лучшие',new:'Сначала новые',abc:'По алфавиту'}
let wk='all',ws='def'
function watched(){
 let l=W.filter(x=>wk=='all'||(wk=='film'?x.t!='S':wk=='show'?x.t=='S':wk=='rated'?RATE[x.id]:!RATE[x.id]))
 if(ws=='top')l.sort((a,b)=>RATE[b.id]-RATE[a.id]);if(ws=='new')l.sort((a,b)=>b.y-a.y);if(ws=='abc')l.sort((a,b)=>a.ru.localeCompare(b.ru,'ru'))
 const v=W.map(x=>RATE[x.id]).filter(Boolean),avg=(v.reduce((a,b)=>a+b,0)/v.length).toFixed(1).replace('.',',')
 app.innerHTML=`<div class="top"><h1>Я смотрел</h1><p>${plural(W.length,'название','названия','названий')} с моего Кинопоиска. Оценок ${v.length}, в среднем ${avg}.</p>
 <div class="row"><select id="wk" aria-label="Что показать">${opts(WK,wk)}</select><select id="ws" aria-label="Сортировка">${opts(WS,ws)}</select></div></div>
 <section class="sec"><div class="grid">${l.map(x=>card(x,0,1)).join('')}</div></section>`}
const norm=s=>s.toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я0-9]+/g,' ').trim()
function search(v){const n=norm(v).split(' '),l=[...C,...W.filter(x=>x.mine)].filter(x=>{const h=norm(x.ru+' '+x.en+' '+x.y+' '+x.sn);return n.every(w=>h.includes(w))})
 app.innerHTML=`<div class="top"><h1>Поиск</h1><p>${l.length?'Нашлось: '+plural(l.length,'название','названия','названий'):'Ничего не нашлось. Попробуйте часть названия на русском или английском.'}</p></div><section class="sec"><div class="grid">${cards(l)}</div></section>`}

function draw(keep){
 const y=scrollY,rails=[...document.querySelectorAll('.rail')].map(r=>r.scrollLeft),[,a='',b='']=(location.hash||'#/').split('/'),v=q.value.trim()
 document.body.className=!v&&TXT[a]?a:''
 if(norm(v))search(v);else if(TXT[a])universe(a,b);else if(a=='watched'&&W.length)watched();else if(a=='list')list();else home()
 document.querySelectorAll('nav a').forEach(l=>{const h=l.getAttribute('href');!v&&(h==location.hash||(h.split('/').length==2&&h=='#/'+a&&!['mcu','mcus'].includes(b)))?l.setAttribute('aria-current','page'):l.removeAttribute('aria-current')})
 if(keep){document.querySelectorAll('.rail').forEach((r,i)=>r.scrollLeft=rails[i]||0);scrollTo(0,y)}else scrollTo(0,0)
}

let order=[],cur='',lucky=false,dirty=false
function show(id){const x=by[id],rate=RATE[id]?`<p class="myrate"><b>${RATE[id]}</b> моя оценка</p>`:'';cur=id;dlg.className=x.u;const i=order.indexOf(id)
 dlg.innerHTML=`<button class="x" data-a="close" aria-label="Закрыть">×</button><div class="film"><span class="ph">${poster(x,1)}</span><div class="info">
 <h2 id="dt">${esc(x.ru)}</h2><p>${x.en!=x.ru?esc(x.en)+'<br>':''}${T[x.t]}${x.genre?', '+esc(x.genre):''}, ${soon(x)?'выйдет в '+x.y+' году':x.y+' год'}<br>${esc(x.sn)}${x.g?'. '+esc(x.g):''}</p>${x.d?`<p class="d">${esc(x.d)}</p>`:''}${rate}
 ${x.k?`<div class="row"><a class="btn kp" target="_blank" rel="noopener" href="https://www.kinopoisk.ru/${x.k}/">${x.mine?'Открыть':'Смотреть'} на Кинопоиске</a></div>`:''}
 ${x.mine?'':`<div class="row"><button class="btn" data-a="want" aria-pressed="${has('want',id)}">Буду смотреть</button>${soon(x)?'':`<button class="btn" data-a="seen" aria-pressed="${has('seen',id)}">Просмотрено</button>`}</div>`}
 <div class="row"><a class="ghost" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(x.ru+' '+x.y+' трейлер')}">Найти трейлер</a>${x.w?`<a class="ghost" target="_blank" rel="noopener" href="https://ru.wikipedia.org/wiki/${encodeURIComponent(x.w.replace(/ /g,'_'))}">Википедия</a>`:''}</div>
 <div class="row end">${lucky?'<button class="btn" data-a="again">Предложить другое</button>':`<button class="ghost" data-a="prev"${i>0?'':' disabled hidden'}>Предыдущий</button><button class="ghost" data-a="next"${i<order.length-1?'':' disabled hidden'}>Следующий</button>`}</div></div></div>`
 if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
function luck(){const u=document.getElementById('pu').value,k=document.getElementById('pk').value
 let l=C.filter(x=>!soon(x)&&!has('seen',x.id)&&inKind[k](x)&&(u?(u=='mcu'?x.s=='mcu'||x.s=='mcus':x.u==u):x.u!='int'));if(l.length>1)l=l.filter(x=>x.id!=cur)
 if(!l.length){document.querySelector('.pick p').textContent='Всё в этой подборке уже просмотрено. Попробуйте другую вселенную или формат.';if(dlg.open)dlg.close();return}
 lucky=true;show(l[Math.random()*l.length|0].id)}

document.addEventListener('click',e=>{const c=e.target.closest('.card');if(c){lucky=false;order=[...c.parentElement.children].map(n=>n.dataset.id);return show(c.dataset.id)}
 if(e.target.id=='go')return luck()
 if(e.target==dlg)return dlg.close()
 const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return
 if(a=='close')dlg.close();else if(a=='again')luck();else if(a=='prev'||a=='next')show(order[order.indexOf(cur)+(a=='next'?1:-1)])
 else{toggle(a,cur);dirty=true;show(cur);dlg.querySelector(`[data-a=${a}]`)?.focus()}})
dlg.addEventListener('close',()=>{if(dirty){dirty=false;const pu=document.getElementById('pu')?.value,pk=document.getElementById('pk')?.value;draw(true);if(pu!=null&&document.getElementById('pu')){document.getElementById('pu').value=pu;document.getElementById('pk').value=pk}}document.querySelector(`.card[data-id="${cur}"]`)?.focus({preventScroll:true})})
dlg.addEventListener('keydown',e=>{if(lucky)return;const s=e.key=='ArrowRight'?1:e.key=='ArrowLeft'?-1:0,n=order[order.indexOf(cur)+s];if(s&&n)show(n)})
document.addEventListener('change',e=>{if(e.target.id=='kind'){kind=e.target.value;draw(true)}if(e.target.id=='wk'){wk=e.target.value;draw(true)}if(e.target.id=='ws'){ws=e.target.value;draw(true)}if(e.target.id=='sort'){sort=e.target.value;draw(true)}})
q.addEventListener('input',()=>draw())
addEventListener('hashchange',()=>{q.value='';if(dlg.open)dlg.close();draw()})
if(W.length)document.querySelector('nav a[href="#/list"]').insertAdjacentHTML('beforebegin','<a href="#/watched">Я смотрел</a>')
draw()
}
