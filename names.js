/* 생물 이름표: 사진, 작품, 도감 기록, 나의 나무에 저마다 적힌 이름을 하나의 생물로 맞춘다.
   이름표는 따로 저장하지 않고 적힌 이름에서 그때그때 찾으므로, 전에 만든 작품과 사진도 함께 묶인다 */
window.Names=(()=>{
const $=s=>document.querySelector(s),ALIAS={흰나비:'배추흰나비',부전나비:'남방부전나비',갈매기류:'괭이갈매기',백로:'쇠백로',할미새:'알락할미새',물떼새:'꼬마물떼새',벚꽃:'벚나무',매화:'매실나무',매화나무:'매실나무',목련꽃:'목련',진달래꽃:'진달래',잠자리:'고추잠자리',매미:'참매미',사슴벌레:'넓적사슴벌레'};
/* 띄어쓰기, 괄호, 날짜, 「무리」 같은 덧말을 걷어 낸다 */
const key=n=>String(n||'').replace(/[(（].*?[)）]/g,'').replace(/\s*\d{1,4}([./-]\d{1,2})+\.?\s*$/,'').replace(/[「」'"]/g,'').replace(/딱따구리/g,'딱다구리').replace(/\s*(무리|군락|숲|한 그루)$/,'').replace(/\s/g,'').replace(/^내가(찍은|그린)/,'');
/* 도감 네 곳의 이름을 한 번에 모은다. 같은 이름이면 한 생물이다 */
let M=null,LONG=[];function map(){if(M)return M;M=new Map();const add=(n,id)=>{const k=key(n);if(k.length<1)return;const o=M.get(k)||{k,n,ids:[]};o.ids.push(id);M.set(k,o)};
  for(const b of Birds.L)add(b.n,'b:'+b.n);for(const b of Bugs.L)add(b.n,'i:'+b.n);for(const[,n]of Bugs.MORE)add(n,'i:'+n);for(const t of FieldBook.L)add(t.n,'t:'+t.id);for(const s of Scent.L)add(s.n,'s:'+s.n);for(const e of Bloom.ALL)if(!e.mine&&!Scent.by(e.name))add(e.name,'f:'+e.id);LONG=[...M.keys()].filter(k=>k.length>1).sort((a,b)=>b.length-a.length);return M}
/* 이름 하나를 생물로. 「우리 학교 느티나무」처럼 앞에 붙은 말이 있어도 찾는다 */
const memo=new Map();function sp(n){const a=key(n);if(!a)return null;if(memo.has(a))return memo.get(a);const Q=map(),f=k=>Q.get(ALIAS[k]||k)||null;let o=f(a);if(!o)for(const c of[a.replace(/(잎|꽃|열매|껍질|나무껍질|겨울눈|그림)$/,''),a+'나무'])if(c&&c!==a&&(o=f(c)))break;
  if(!o){const c=a.replace(/(잎|꽃|열매|껍질|겨울눈)$/,''),k=LONG.find(k=>k.length>2&&(a.endsWith(k)||c.endsWith(k)))||Object.keys(ALIAS).find(k=>k.length>2&&a.endsWith(k));if(k)o=f(k)}memo.set(a,o);return o}
const byId=id=>{const k=String(id)[0],v=String(id).slice(2);if(k==='f'){const e=Bloom.BY[v];return e?sp(e.name):null}if(k==='t'||k==='l'){const t=FieldBook.L.find(t=>t.id===v);return t?sp(t.n):null}return/[bis]/.test(k)?sp(v):null};
/* 작품 속에 든 생물들 */
function inWork(o){const S=new Map(),put=q=>q&&S.set(q.k,q);put(sp(o.n));const x=o.ex;if(x&&typeof x==='object'){if(o.kind==='tree'&&window.Wood3&&Wood3.SP[x.sp]&&!x.pic)put(sp(Wood3.SP[x.sp].n));if(o.kind==='mdw'&&Array.isArray(x.it))for(const k of new Set(x.it.map(i=>i.k))){const f=Flora.BY[k];if(f&&k!=='grass')put(sp(f.n))}if(o.kind==='month'&&CRIT[x.k])put(sp(CRIT[x.k][0]));
    const walk=(v,d)=>{if(d>6||!v)return;if(typeof v==='string'){if(v.length<40&&/^[btils]:./.test(v))put(byId(v));return}if(Array.isArray(v)){if(typeof v[0]==='number')return;v.slice(0,200).forEach(w=>walk(w,d+1));return}if(typeof v==='object'){if(typeof v.sp==='string'&&v.sp.length<20)put(sp(v.sp));if(typeof v.n==='string'&&v.n.length<24&&d)put(sp(v.n));if(v.a==='n'&&typeof v.k==='string')put(sp(v.k));if(v.a==='fly'&&CRIT[v.c])put(sp(CRIT[v.c][0]));for(const k in v)if(!/^(src|art|p|im|th|bg)$/.test(k))walk(v[k],d+1)}};walk(x,0)}return[...S.values()]}
/* 도감마다 적어 둔 「만났어요」 */
const met=()=>{const A=[];for(const[B,t]of[[Birds,'새 도감'],[FieldBook,'나무 도감'],[Scent,'숲의 조향사'],[Papers2,'종이로 만나는 숲']]){let s={};try{s=B.seen()||{}}catch(_){}for(const n in s){const v=s[n],at=Number.isFinite(v)?v:v&&v.at;if(at)A.push({n,at,t,m:v&&typeof v.m==='string'?v.m:''})}}return A};
/* 지금까지 만난 모든 생물: {k,n,ids,ph 사진,wk 작품,nt 기록,tr 나의 나무,at 가장 최근} */
async function all(){const S=new Map(),g=(q,at)=>{let o=S.get(q.k);if(!o)S.set(q.k,o={...q,ph:[],wk:[],nt:[],tr:[],at:0});o.at=Math.max(o.at,at||0);return o};
  for(const m of Object.values(mine)){if(!m.src||m.toon||m.scent||m.work)continue;/* 도감에 없는 이름도 그 이름끼리 묶는다 */const q=sp(m.n)||(m.n&&!/^내가|이름/.test(m.n)?{k:key(m.n),n:m.n,ids:[]}:null);if(q&&q.k)g(q,m.at).ph.push(m)}
  for(const o of await Works.all())for(const q of inWork(o))g(q,o.at).wk.push(o);for(const v of met()){const q=sp(v.n);if(q)g(q,v.at).nt.push(v)}
  try{const A=await MyTree.all();for(const t of(Array.isArray(A)?A:A&&A.trees)||[]){const q=sp(t.n);if(q)g(q,t.at||t.made).tr.push(t)}}catch(_){}
  for(const o of S.values())for(const k of['ph','wk','nt'])o[k].sort((a,b)=>(b.at||0)-(a.at||0));return[...S.values()].sort((a,b)=>b.at-a.at)}
/* 오늘 만난 생물: 오늘 찍은 사진, 숲 탐험에서 만난 생물, 도감에 표시한 것 */
async function today(){const t0=dayStart(),Q=new Map(),ph=[],put=q=>q&&Q.set(q.k,q);for(const m of Object.values(mine))if(m.at>=t0&&m.src&&!m.toon&&!m.scent&&!m.work&&!m.sample){ph.push(m);put(sp(m.n))}
  /* 숲에 처음부터 나와 있던 나비와 벌은 만난 것이 아니다. 숲 탐험에서 만난 것만 넣는다 */for(const g of Trip.got())put(sp(g.n));for(const v of met())if(v.at>=t0)put(sp(v.n));return{ph:ph.sort((a,b)=>b.at-a.at),sp:[...Q.values()]}}
const day=t=>{const d=new Date(t);return`${d.getMonth()+1}월 ${d.getDate()}일`},pic=async q=>{for(const id of q.ids){const x=await Box.find(id);if(x)return x}return null};
const paint=async(E,L)=>{for(const[b,q]of L){if(!b.isConnected)return;const s=q.ph[0]?q.ph[0].src:null;try{b.querySelector('img').src=s||await(await pic(q)).th()}catch(_){}}};
/* ---------- 생물별로 보기 ---------- */
async function open1(back){const L=await all(),again=()=>open1(back);open(`<h2>생물별로 보기</h2><p>${L.length?'사진, 작품, 도감 기록을 같은 생물끼리 묶었어요. 누르면 지금까지 남긴 것이 한곳에 나와요.':'숲에서 찍은 사진이나 작품에 생물 이름이 적히면 여기에 저절로 묶여요.'}</p>${L.length?`<div class="wkb">${L.map((q,i)=>`<button data-i="${i}"><img alt=""><span>${esc(q.n)}<small>${q.ph.length+q.wk.length+q.nt.length+q.tr.length}가지</small></span></button>`).join('')}</div>`:''}`);$('#sheet').className='sheet wide';backTo=back||Works.hub;
  const B=[...$('#sheet').querySelectorAll('[data-i]')];paint(0,B.map(b=>[b,L[+b.dataset.i]]));$('#sheet').onclick=e=>{const b=e.target.closest('[data-i]');if(b)one(L[+b.dataset.i],again)}}
async function one(q,back){if(!q)return;if(!q.ph)q=(await all()).find(x=>x.k===q.k)||{...q,ph:[],wk:[],nt:[],tr:[]};const again=()=>one({k:q.k,n:q.n,ids:q.ids},back),x=await pic(q);
  open(`<h2>${esc(q.n)}</h2>${x?'<div class="wko nmo"><img alt=""></div>':''}${q.ids.length?'<button class="btn main nmb" data-g="more">이 생물로 만들기</button>':''}${q.ph.length?`<h3>내가 찍은 사진</h3><div class="wkb">${q.ph.slice(0,24).map(m=>`<button data-p="${esc(m.id)}"><img loading="lazy" src="${m.src}" alt=""><span>${m.at?day(m.at):esc(m.n)}</span></button>`).join('')}</div>`:''}${q.wk.length?`<h3>이 생물이 나오는 작품</h3><div class="wkb">${q.wk.slice(0,36).map(o=>`<button data-o="${esc(o.id)}"><img loading="lazy" src="${o.src}" alt=""><span>${esc(o.n)}</span></button>`).join('')}</div>`:''}${q.tr.length?`<h3>나의 나무</h3><div class="wrap">${q.tr.map((t,i)=>`<button class="btn" data-t="${i}">${esc(t.n)} 보러 가기</button>`).join('')}</div>`:''}${q.nt.length?`<h3>도감에 남긴 기록</h3><ul class="nml">${q.nt.map(v=>`<li>${day(v.at)}, ${v.t}${v.m?`<br>${esc(v.m)}`:''}</li>`).join('')}</ul>`:''}`);$('#sheet').className='sheet wide';backTo=back||open1;
  if(x)x.th().then(u=>{const i=$('#sheet .nmo img');if(i&&u)i.src=u}).catch(()=>{});
  $('#sheet').onclick=async e=>{const h=s=>e.target.closest(s);let b;if(h('[data-g]'))return x&&More.open(x,again);if(b=h('[data-o]')){const o=q.wk.find(o=>o.id===b.dataset.o);return o&&Works.one(o,again)}if(b=h('[data-p]')){const m=mine[b.dataset.p];return m&&More.open(await Box.find('m:'+m.id)||Box.photo(m),again)}if(h('[data-t]'))return MyTree.hub()}}
return{key,sp,byId,inWork,all,today,open:open1,one,_:{map,met}}})();
