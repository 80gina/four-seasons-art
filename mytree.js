/* 나의 나무: 같은 나무를 봄 여름 가을 겨울에 다시 찾아가 같은 자리에서 찍고, 그날 만난 새와 곤충을 함께 적는다.
   사진과 기록은 이 기기의 sagyeTree 저장소에만 남는다.
   tree {id, n 이름, sp 나무 종류, place 장소, spot 서는 자리, at} / visit {id, tree, at, src, th, note, crit:[{c,n}]} */
window.MyTree=(function(){
const S=['봄','여름','가을','겨울'],ST=[0,2,4,6],FW=900,FH=1200,DAY=864e5;
const seaOf=at=>[3,3,0,0,0,1,1,1,2,2,2,3][new Date(at).getMonth()],day=at=>{const d=new Date(at);return`${d.getFullYear()}년 ${d.getMonth()+1}월 ${d.getDate()}일`},iso=at=>{const d=new Date(at),p=n=>String(n).padStart(2,'0');return`${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`};
const LOOK=['어떤 겨울눈이 먼저 열렸나요? 꽃과 잎 가운데 무엇이 먼저 나왔나요?','잎은 얼마나 짙어졌나요? 나무 그늘에는 누가 쉬고 있나요?','잎은 어디부터 물들었나요? 떨어진 잎과 열매도 살펴보세요.','가지 끝 겨울눈은 어떻게 생겼나요? 잎에 가려졌던 둥지가 보이나요?'];
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7),$q=s=>document.querySelector(s);

/* ---------- 저장 ---------- */
let trees=[],visits=[],ready=null,here=false;
const DBT=()=>new Promise(ok=>{try{const r=indexedDB.open('sagyeTree',1);r.onupgradeneeded=()=>{r.result.createObjectStore('tree',{keyPath:'id'});r.result.createObjectStore('visit',{keyPath:'id'})};r.onsuccess=()=>ok(r.result);r.onerror=()=>ok(null)}catch(_){ok(null)}});
let db=null;
const run=(name,m,f)=>new Promise(ok=>{if(!db)return ok(null);try{const t=db.transaction(name,m),q=f(t.objectStore(name));t.oncomplete=()=>ok(q.result??true);t.onerror=t.onabort=()=>ok(null)}catch(_){ok(null)}});
const load=()=>ready||(ready=(async()=>{db=await DBT();trees=await run('tree','readonly',s=>s.getAll())||[];visits=await run('visit','readonly',s=>s.getAll())||[];if(!Array.isArray(trees))trees=[];if(!Array.isArray(visits))visits=[];here=true})());
const keepIt=async(name,o)=>{const ok=await run(name,'readwrite',s=>s.put(o));if(!ok){say('이 기기에 자리가 없어 간직하지 못했어요. 자리를 비우고 다시 눌러 주세요',4500);return false}const L=name==='tree'?trees:visits,i=L.findIndex(x=>x.id===o.id);i<0?L.push(o):L[i]=o;return true};
const of=t=>visits.filter(v=>v.tree===t.id).sort((a,b)=>a.at-b.at);
const four=t=>{const V=of(t);return S.map((_,i)=>V.filter(v=>seaOf(v.at)===i).pop())};

/* ---------- 창 ---------- */
function page(html,back,wide){open(html);backTo=back;if(wide)$q('#sheet').className='sheet wide'}
const on=f=>{$q('#sheet').onclick=e=>{const b=e.target.closest('[data-m]');if(b)f(b.dataset.m,b.dataset.v,b)}};
const ring=(t,sm)=>{const F=four(t),now=seaOf(Date.now());return`<div class="mts${sm?' sm':''}">${S.map((n,i)=>{const v=F[i];return sm?`<i class="${v?'':'no'}">${v?`<img src="${v.th}" alt="">`:n[0]}</i>`:`<button data-m="${v?'visit':'shoot'}" data-v="${v?v.id:i}" class="s${i}${v?'':i===now?' now':' no'}">${v?`<img src="${v.th}" alt="${n} 모습">`:`<i>${i===now?ic(I.cam):''}</i>`}<b>${n}</b><small>${v?day(v.at).replace(/^\d+년 /,''):i===now?'지금 찍어요':'기다려요'}</small>${v&&v.crit.length?`<em>${v.crit.length}</em>`:''}</button>`}).join('')}</div>`};

async function hub(bar){if(!here){page('<h2>나의 나무</h2><p id="mload">기록을 불러오고 있어요.</p>',null);await load();if(!$q('#mload')||$q('#veil').hidden)return}
  page(`<h2>나의 나무</h2>${bar===1?Woods.bar("mine"):""}<p>한 그루를 정해 봄, 여름, 가을, 겨울에 다시 찾아가요. 같은 자리에서 찍고, 그날 만난 새와 곤충도 적어요.</p>
  ${trees.length?`<div class="mtl">${trees.map(t=>`<button data-m="tree" data-v="${esc(t.id)}"><b>${esc(t.n)}</b><small>${esc(t.place||'')}</small>${ring(t,1)}</button>`).join('')}</div>`:''}
  <button class="tnext" data-m="new">${trees.length?'나무 한 그루 더 정하기':'나의 나무 정하기'}</button><div class="kinds mtk">${trees.length?'<button data-m="map"><b>생태지도</b>나무와 이웃을 한눈에</button>':''}<button data-m="grow"><b>나이 먹는 나무</b>한 살에서 백 살까지</button></div><button class="tskip" data-m="load">간직한 파일 불러오기</button>`,null);
  on((m,v)=>m==='tree'?tree(v):m==='new'?form():m==='map'?EcoMap.page(hub):m==='grow'?Grow.page('',hub):inFile.click())}

/* 나무 정하기. 이름에 나무 이름이 들어 있으면 종류를 알아서 고른다 */
const guess=n=>{const L=TreeBook.ALL.filter(t=>n.replace(/\s/g,'').includes(t.n)).sort((a,b)=>b.n.length-a.n.length)[0];return L?L.id:''};
const spName=sp=>sp?(TreeBook.by[sp]||BARK[sp]||{}).n||'':'';
function form(t,d){d=d||(t?{...t}:{n:'',place:'',spot:'',sp:'',own:false});
  page(`<h2>${t?'나무 정보 고치기':'나의 나무 정하기'}</h2>
  <label class="field"><span>나무 이름</span><input id="mn" maxlength="24" placeholder="창원천 버드나무" value="${esc(d.n)}"></label>
  <label class="field"><span>어디에 있나요?</span><input id="mp" maxlength="40" placeholder="창원천 둘째 다리 옆" value="${esc(d.place)}"></label>
  <label class="field"><span>어디에 서서 찍나요?</span><input id="mt" maxlength="60" placeholder="긴 의자 앞, 다리를 등지고" value="${esc(d.spot)}"></label>
  <div class="msp"><span>나무 종류</span><b id="ms">${esc(spName(d.sp))||'아직 몰라요'}</b><button class="btn" data-m="sp">고르기</button></div>
  <button class="tnext" data-m="ok">${t?'고쳤어요':'이 나무로 정하기'}</button>${t?'<button class="tskip" data-m="del">이 나무와 기록 지우기</button>':''}`,t?()=>tree(t.id):hub);
  const read=()=>{d.n=$q('#mn').value.trim();d.place=$q('#mp').value.trim();d.spot=$q('#mt').value.trim()};
  $q('#sheet').oninput=e=>{if(e.target.id!=='mn'||d.own)return;d.sp=guess(e.target.value);$q('#ms').textContent=spName(d.sp)||'아직 몰라요'};
  on(async m=>{read();if(m==='sp')return species(id=>{if(id){d.sp=id;d.own=true}form(t,d)});
    if(m==='del')return erase(t);
    if(!d.n){say('나무 이름을 먼저 지어 주세요');return $q('#mn').focus()}
    const o={id:t?t.id:uid(),at:t?t.at:Date.now(),n:d.n,place:d.place,spot:d.spot,sp:d.sp};if(!await keepIt('tree',o))return;
    try{navigator.storage?.persist?.().catch(()=>{})}catch(_){}
    tree(o.id);if(!t)say(`${o.n}, 이제 나의 나무예요`)})}
function species(done){page(`<h2>나무 종류</h2>${TreeBook.bar()}<div id="tbl"></div>`,()=>done());
  TreeBook.wire($q('#sheet'),()=>`<div class="finds tr">${Object.keys(BARK).map(k=>`<button data-g="tr:${k}"><i style="background-image:url('${info('tr:'+k).thumb}')"></i>${esc(BARK[k].n)}</button>`).join('')}</div>`);
  $q('#sheet').onclick=e=>{const b=e.target.closest('[data-g]');if(b)done(b.dataset.g.replace(/^[tg]r:/,''))}}
/* 지운 기록의 나무는, 어느 그림에도 쓰이지 않으면 화첩에서도 지운다 */
function forget(id){const k='mt'+id;if(!mine[k]||JSON.stringify(st).includes(k)||JSON.stringify(Past.list().map(x=>x.s)).includes(k))return;delete mine[k];dbDo('readwrite',s=>s.delete(k))}
function erase(t){const n=of(t).length;page(`<h2>${esc(t.n)}</h2><p>이 나무와 기록 ${n}개를 이 기기에서 지울까요? 지우면 되살릴 수 없어요.</p><div class="wrap"><button class="btn" data-m="no">그대로 둘래요</button><button class="btn main" data-m="yes">지우기</button></div>`,()=>form(t));
  on(async m=>{if(m==='no')return tree(t.id);for(const v of of(t)){await run('visit','readwrite',s=>s.delete(v.id));forget(v.id)}await run('tree','readwrite',s=>s.delete(t.id));visits=visits.filter(v=>v.tree!==t.id);trees=trees.filter(x=>x.id!==t.id);hub()})}

/* 한 나무의 네 계절 */
function tree(id){const t=trees.find(x=>x.id===id);if(!t)return hub();const V=of(t),n=four(t).filter(Boolean).length,now=seaOf(Date.now()),C=[...new Set(V.flatMap(v=>v.crit.map(c=>c.n)))];
  page(`<h2>${esc(t.n)}</h2><p class="sub">${esc([spName(t.sp)===t.n?'':spName(t.sp),t.place].filter(Boolean).join(' · '))}</p>${ring(t)}
  <p>${n===4?'네 계절을 모두 만났어요!':V.length?`네 계절 가운데 ${n}계절을 만났어요.`:'첫 사진을 찍으면 이 나무의 한 해가 시작돼요.'}${C.length?` 이웃은 ${esc(C.slice(0,6).join(', '))}${C.length>6?` 등 ${C.length}종이에요`:''}.`:''}</p>
  <button class="tnext" data-m="shoot">${ic(I.cam)} 오늘 ${S[now]} 모습 찍기</button>
  <div class="kinds mtk"><button data-m="map"><b>생태지도</b>나무와 이웃을 한눈에</button>${V.length?'<button data-m="year"><b>사계절 영상</b>사진이 그림으로 번져요</button>':''}${V.length>1?'<button data-m="play"><b>한 해 넘겨 보기</b>같은 자리의 사진만</button>':''}<button data-m="grow"><b>나이 먹는 나무</b>이 나무의 한 살과 백 살</button></div>
  ${V.length?`<h3>모든 기록 ${V.length}번</h3><div class="mta">${V.slice().reverse().map(v=>`<button data-m="visit" data-v="${esc(v.id)}"><img src="${v.th}" alt="">${day(v.at)}</button>`).join('')}</div>`:''}
  <div class="wrap mtb">${V.length?'<button class="btn" data-m="file">파일로 간직하기</button>':''}<button class="btn" data-m="edit">나무 정보</button></div>${V.length?`<p class="sub">${Drive.note('사진은 이 기기에만 있어요.','사진은 이 기기에 있어요. 저장하거나 파일로 간직하면 선생님 드라이브에도 들어가요.')} 계절마다 파일로도 간직해 두세요.</p>`:''}`,hub,1);
  on((m,v)=>({visit:()=>visit(v),shoot:()=>shoot(t),play:()=>play(t),map:()=>EcoMap.page(()=>tree(t.id),t.id),year:()=>year(t),grow:()=>Grow.page(t.sp,()=>tree(t.id)),file:()=>out(t),edit:()=>form(t)})[m]())}

/* ---------- 찍기: 첫 사진과 같은 자리에서 ---------- */
let cur=null;const mkIn=(a,f)=>{const i=document.createElement('input');i.type='file';i.hidden=true;Object.assign(i,a);i.onchange=()=>{const x=i.files[0];i.value='';if(x)f(x)};document.body.append(i);return i};
const cam=mkIn({accept:'image/*'},f=>take(f,0)),gal=mkIn({accept:'image/*'},f=>take(f,1)),inFile=mkIn({accept:'.json,application/json'},f=>bring(f));cam.setAttribute('capture','environment');
function shoot(t){cur=t;const g=of(t)[0];
  page(`<h2>${g?'같은 자리에서 찍어요':'첫 사진을 찍어요'}</h2>${g?`<div class="mtg"><img src="${g.src}" alt="첫 사진"><div><b>첫 사진</b><small>${day(g.at)}</small><p>${t.spot?esc(t.spot):'이 사진과 같은 자리에 서 주세요.'}</p><p class="sub">나무 밑동과 굵은 가지가 비슷한 자리에 오면 돼요. 조금 어긋나도 찍은 뒤에 맞출 수 있어요.</p></div></div>`:`<p>나무 전체가 다 들어오게 떨어져서, 휴대폰을 세워 찍어 주세요. 다음 계절에도 이 자리에서 찍어요.</p>${t.spot?`<p class="sub">서는 자리: ${esc(t.spot)}</p>`:''}`}
  <button class="tnext" data-m="cam">${ic(I.cam)} 카메라로 찍기</button><button class="tskip" data-m="gal">예전에 찍은 사진 고르기</button>`,()=>tree(t.id));on(m=>(m==='cam'?cam:gal).click())}
async function take(f,old){const t=cur,u=URL.createObjectURL(f),im=new Image();im.src=u;try{await im.decode()}catch(_){URL.revokeObjectURL(u);return say('이 사진은 열 수 없어요. JPG나 PNG 사진으로 골라 주세요',3500)}
  const k=Math.min(1,2000/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);
  const at=old&&f.lastModified&&f.lastModified<Date.now()-DAY?f.lastModified:Date.now();align(t,c,at,old)}

/* 첫 사진을 비쳐 놓고 새 사진을 옮기고 키우고 돌려 맞춘다 */
async function align(t,ph,at,old){const g=of(t)[0],E=$q('#edit');let gi=null;if(g){gi=new Image();gi.src=g.src;try{await gi.decode()}catch(_){gi=null}}
  const base=Math.max(FW/ph.width,FH/ph.height),v={x:0,y:0,s:1,r:0};let a=gi?.5:0;
  close();E.hidden=false;E.innerHTML=`<div class="top">${gi?'첫 사진이 비쳐 보여요. 밑동과 굵은 가지를 겹쳐 주세요':'나무가 가운데 오도록 옮겨 주세요'}</div><div class="mid"><canvas width="${FW}" height="${FH}" aria-label="사진 맞추기"></canvas></div><div class="bot mal">${gi?'<label><span>첫 사진</span><input type="range" id="ma" min="0" max="1" step=".05" value=".5"></label>':''}<label><span>크기</span><input type="range" id="mz" min=".5" max="3" step=".01" value="1"></label><div class="two"><button class="btn" data-m="no">다시 찍기</button><button class="btn main" data-m="ok">${gi?'맞췄어요':'좋아요'}</button></div></div>`;
  const cv=E.querySelector('canvas'),x=cv.getContext('2d'),tiny=document.createElement('canvas');tiny.width=9;tiny.height=12;tiny.getContext('2d').drawImage(ph,0,0,9,12);
  const draw=ghost=>{x.globalAlpha=1;x.imageSmoothingQuality='high';x.drawImage(tiny,0,0,FW,FH);x.save();x.translate(FW/2+v.x,FH/2+v.y);x.rotate(v.r);x.scale(base*v.s,base*v.s);x.drawImage(ph,-ph.width/2,-ph.height/2);x.restore();if(ghost&&gi&&a){x.globalAlpha=a;x.drawImage(gi,0,0,FW,FH);x.globalAlpha=1}};
  const lim=()=>{v.s=Math.max(.5,Math.min(3,v.s));v.x=Math.max(-FW,Math.min(FW,v.x));v.y=Math.max(-FH,Math.min(FH,v.y))},pts=new Map(),loc=e=>{const r=cv.getBoundingClientRect(),k=FW/r.width;return[(e.clientX-r.left)*k-FW/2,(e.clientY-r.top)*k-FH/2]};
  const about=(fx,fy,z,d)=>{const s0=v.s;v.s*=z;lim();z=v.s/s0;const dx=v.x-fx,dy=v.y-fy,c=Math.cos(d)*z,s=Math.sin(d)*z;v.x=fx+dx*c-dy*s;v.y=fy+dx*s+dy*c;v.r+=d;$q('#mz').value=v.s};
  cv.onpointerdown=e=>{try{cv.setPointerCapture(e.pointerId)}catch(_){}pts.set(e.pointerId,loc(e))};
  cv.onpointermove=e=>{if(!pts.has(e.pointerId))return;const p=pts.get(e.pointerId),q=loc(e);if(pts.size===1){v.x+=q[0]-p[0];v.y+=q[1]-p[1]}else if(pts.size===2){const o=[...pts.entries()].find(([k])=>k!==e.pointerId)[1],d0=Math.hypot(p[0]-o[0],p[1]-o[1]),d1=Math.hypot(q[0]-o[0],q[1]-o[1]);if(d0>8)about(o[0],o[1],d1/d0,Math.atan2(q[1]-o[1],q[0]-o[0])-Math.atan2(p[1]-o[1],p[0]-o[0]))}pts.set(e.pointerId,q);lim();draw(1)};
  cv.onpointerup=cv.onpointercancel=e=>pts.delete(e.pointerId);cv.onwheel=e=>{e.preventDefault();const[p,q]=loc(e);about(p,q,Math.exp(-e.deltaY*.0012),0);draw(1)};
  E.oninput=e=>{if(e.target.id==='ma')a=+e.target.value;if(e.target.id==='mz')about(0,0,+e.target.value/v.s,0);draw(1)};draw(1);
  const done=()=>{E.hidden=true;E.innerHTML='';E.oninput=E.onclick=null};
  E.onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;if(b.dataset.m==='no'){done();return shoot(t)}draw(0);const src=cv.toDataURL('image/jpeg',.85),th=document.createElement('canvas');th.width=240;th.height=320;const y=th.getContext('2d');y.imageSmoothingQuality='high';y.drawImage(cv,0,0,240,320);done();const nv={id:uid(),tree:t.id,at,src,th:th.toDataURL('image/jpeg',.8),note:'',crit:[]};Tree3D.edit(cv,{bare:seaOf(at)===3,skip:'사진만 쓰기'},r=>note(t,{...nv,...(r||{})},1,old))}}

/* ---------- 그날의 이웃과 한 줄 ---------- */
function note(t,v,fresh,old){const d={...v,crit:v.crit.slice()};
  const cell=(c,n,src)=>`<button data-m="c" data-v="${esc(c)}" aria-pressed="${d.crit.some(x=>x.c===c)}"><img src="${src}" alt="">${esc(n)}</button>`;
  const inS=c=>{const g=GUIDE.sp.find(g=>g.k===c);return!!(g&&g.s[S[seaOf(d.at)]])},list=()=>{const own=Object.values(mine).filter(m=>m.kind==='animal').sort((a,b)=>b.at-a.at),L=ORDER2.slice().sort((a,b)=>inS(b)-inS(a));return`${own.map(m=>cell(m.id,m.n,m.src)).join('')}${L.map(c=>cell(c,CRIT[c][0],Stage.icon(c))).join('')}`};
  page(`<h2>${fresh?'그날 누구를 만났나요?':'기록 고치기'}</h2><div class="mtn"><img src="${d.th}" alt=""><div><label class="field"><span>찍은 날</span><input type="date" id="md" max="${iso(Date.now())}" value="${iso(d.at)}"></label><p id="mq"></p></div></div>
  <h3>만난 이웃을 눌러 주세요</h3><div class="mtc" id="mc">${list()}</div><label class="field"><span>한 줄 기록</span><textarea id="mw" rows="2" maxlength="140" placeholder="작년보다 가지가 길어졌어요">${esc(d.note)}</textarea></label><div class="pgo"><button class="tnext" data-m="ok">간직하기</button></div>`,()=>fresh?shoot(t):visit(v.id));
  const q=()=>{$q('#mq').innerHTML=`<b>${S[seaOf(d.at)]}</b> ${LOOK[seaOf(d.at)]}`};q();if(old)say('언제 찍은 사진인지 날짜를 확인해 주세요',3200);
  $q('#md').onchange=e=>{const p=e.target.value.split('-').map(Number);if(p.length<3||!p[0])return;const x=new Date(p[0],p[1]-1,p[2],12).getTime();if(x>Date.now()+DAY)return;d.at=x;q();$q('#mc').innerHTML=list()};
  on(async(m,c,b)=>{if(m==='c'){const i=d.crit.findIndex(x=>x.c===c);if(i<0)d.crit.push({c,n:b.innerText.trim()});else d.crit.splice(i,1);return b.setAttribute('aria-pressed',i<0)}
    b.disabled=true;d.note=$q('#mw').value.trim();if(!await keepIt('visit',d)){b.disabled=false;return}tree(t.id);const n=four(t).filter(Boolean).length;say(n===4?'네 계절이 모두 모였어요!':`${S[seaOf(d.at)]} 모습을 간직했어요`,3000)})}
const face=(c,D)=>CRIT[c.c]?Stage.icon(c.c,D):mine[c.c]?mine[c.c].src:'';
/* 사진, 종이 그림, 돌려 보는 나무 */
let vm='3',vx=null;const pics=new Map(),cutPic=async v=>{if(pics.has(v.cut))return pics.get(v.cut);const i=new Image();i.src=v.cut;await i.decode();if(pics.size>6)pics.clear();pics.set(v.cut,i);return i};
async function show(t,v){if(vx){vx.end();vx=null}const B=$q('.vwb'),m=v.cut?vm:'p',tip=$q('#vt');if(m==='p'){B.innerHTML=`<img src="${v.src}" alt="${esc(t.n)}의 ${S[seaOf(v.at)]} 모습">`;tip.textContent='';return}
  let im;try{im=await cutPic(v)}catch(_){vm='p';return show(t,v)}if(!B.isConnected||vm!==m||vx)return;B.innerHTML=`<canvas width="810" height="1080" class="${m==='3'?'d3':''}" role="img" aria-label="${esc(t.n)} ${m==='3'?'입체 나무':'종이 그림'}"></canvas>`;const c=B.firstChild;tip.textContent=m==='3'?'손가락으로 돌려 보세요. 두 손가락으로 벌리면 커져요.':'';
  if(m==='3'){try{vx=Tree3D.spin(c,im,{key:v.id+v.cut.length,bare:!!v.bare})}catch(e){console.error(e);vm='2';say('이 기기에서는 3D를 보여 줄 수 없어 2D로 보여 드려요',3000);return show(t,v)}return}
  await document.fonts?.ready;const d=Tree3D.flat(c,im,seaOf(v.at)),still=matchMedia('(prefers-reduced-motion:reduce)').matches;let live=1;vx={end(){live=0}};const f=n=>{if(!live||!c.isConnected)return;d(still?0:n/1000);if(!still)requestAnimationFrame(f)};requestAnimationFrame(f)}
function snapIt(t,v){const c=$q('.vwb canvas'),k=document.createElement('canvas');k.width=810;k.height=1080;const g=k.getContext('2d');if(!c){const i=$q('.vwb img');k.width=i.naturalWidth;k.height=i.naturalHeight;g.drawImage(i,0,0)}else{g.fillStyle=$q('.vwb').style.background;g.fillRect(0,0,810,1080);g.drawImage(c,0,0)}give(k,`${t.n.replace(/[^\w가-힣]+/g,'')||'나의나무'}-${S[seaOf(v.at)]}.jpg`,'나의 나무')}
async function recut(t,v){const i=new Image();i.src=v.src;try{await i.decode()}catch(_){return say('사진을 열지 못했어요')}const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;c.getContext('2d').drawImage(i,0,0);if(vx){vx.end();vx=null}close();Tree3D.edit(c,{bare:v.cut?v.bare:seaOf(v.at)===3},async r=>{if(r&&await keepIt('visit',{...v,...r})){vm='3';const id='mt'+v.id;if(mine[id]){await own({...v,...r},t,1);render()}say('나무만 오려 냈어요')}visit(v.id)})}
/* 오린 나무를 그림에 넣을 수 있게 화첩에도 둔다 */
function asPic(v,t,i){const id='mt'+v.id,c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;c.getContext('2d').drawImage(i,0,0);const q=readTree(c),m={id,kind:'tree',at:v.at,n:t.n,place:t.place||'',sci:'',note:'',s:1,src:v.cut,ar:c.width/c.height,nodes:q.nodes,tk:q.tk,snow:q.snow,photo:v.src,b:v.box||[0,0,1,1],bare:v.bare||0,d3:1};return m}
async function own(v,t,again){const id='mt'+v.id;if(mine[id]&&!again)return id;const m=asPic(v,t,await cutPic(v));mine[id]=m;await dbDo('readwrite',s=>s.put(m));return id}
function visit(id){const v=visits.find(x=>x.id===id),t=v&&trees.find(x=>x.id===v.tree);if(!t)return hub();const V=of(t),i=V.indexOf(v);
  page(`<h2>${S[seaOf(v.at)]}, ${day(v.at)}</h2>${v.cut?`<div class="vw" role="group" aria-label="보는 방법">${[['p','사진'],['2','2D 그림'],['3','3D 나무']].map(x=>`<button data-m="vw" data-v="${x[0]}" aria-pressed="${x[0]===vm}">${x[1]}</button>`).join('')}</div>`:''}<div class="vwb" style="background:${['#fbeef0','#eaf3e4','#fbeedb','#e9eff6'][seaOf(v.at)]}"></div><p class="sub" id="vt"></p><div class="mtnv"><button class="btn" data-m="go" data-v="-1"${i?'':' disabled'}>앞 기록</button><button class="btn" data-m="go" data-v="1"${i<V.length-1?'':' disabled'}>다음 기록</button></div>
  ${v.crit.length?`<div class="mtw">${v.crit.map(c=>`<span>${face(c)?`<img src="${face(c)}" alt="">`:''}${esc(c.n)}</span>`).join('')}</div>`:''}${v.note?`<p class="mtq">${esc(v.note)}</p>`:''}
  <button class="tnext" data-m="paint">이 모습 그림으로 그리기</button><div class="wrap mtb"><button class="btn${v.cut?'':' main'}" data-m="cut">${v.cut?'다시 오리기, 꾸미기':'나무만 오려 2D, 3D로 보기'}</button>${v.cut?'<button class="btn main" data-m="wood">가지와 잎까지 3D로 세우기</button>':''}${v.cut?'<button class="btn" data-m="save">보이는 모습 저장</button>':''}<button class="btn" data-m="edit">기록 고치기</button><button class="btn" data-m="del">지우기</button></div>`,()=>tree(t.id));
  show(t,v);
  on((m,n,b)=>{if(m==='vw'){vm=n;b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));return show(t,v)}if(m==='cut')return recut(t,v);if(m==='save')return snapIt(t,v);if(m==='wood'){if(vx){vx.end();vx=null}close();return Wood3.open(null,{n:t.n,src:v.cut,bare:v.bare,at:v.at})}if(m==='go')return visit(V[i+ +n].id);if(m==='edit')return note(t,v);if(m==='paint')return paint(t,v);
    page(`<h2>이 기록을 지울까요?</h2><p>${day(v.at)} 사진과 글이 이 기기에서 지워져요. 지우면 되살릴 수 없어요.</p><div class="wrap"><button class="btn" data-m="no">그대로 둘래요</button><button class="btn main" data-m="yes">지우기</button></div>`,()=>visit(id));
    on(async k=>{if(k==='no')return visit(id);if(!await run('visit','readwrite',s=>s.delete(id)))return say('지우지 못했어요. 다시 눌러 주세요');visits=visits.filter(x=>x.id!==id);forget(id);tree(t.id)})})}
/* 그날의 나무와 이웃이 그대로 그림이 된다 */
async function paint(t,v){let o='';if(v.cut)try{o=await own(v,t)}catch(e){console.error(e)}if(!o&&!t.sp)return species(async id=>{if(!id)return visit(v.id);if(await keepIt('tree',{...t,sp:id}))paint(trees.find(x=>x.id===t.id),v)});
  const crit={};v.crit.forEach(c=>{if(CRIT[c.c]||mine[c.c])crit[c.c]=1});close();Trip.paint({sp:t.sp,own:o,season:o&&LKS[v.look]!==undefined?LKS[v.look]:ST[seaOf(v.at)],crit,msg:`${t.n}의 ${S[o&&LKS[v.look]!==undefined?{0:0,2:1,4:2,6:3}[LKS[v.look]]:seaOf(v.at)]}이에요. ${o?'빈 곳을 끌면 나무가 돌아가요. 평면으로도 바꿀 수 있어요':'꾸미고 남겨 보세요'}`.replace(/([가-힣])이에요/,(m,c)=>c+((c.charCodeAt(0)-44032)%28?'이에요':'예요'))})}

/* 한 해 넘겨 보기: 같은 자리의 사진이 천천히 바뀐다 */
function play(t){const V=of(t);let i=0,go=true,tm;page(`<h2>${esc(t.n)}의 한 해</h2><button class="mtp" data-m="stop" aria-label="멈추기와 다시 보기">${V.map((v,k)=>`<img src="${v.src}" alt="" class="${k?'':'on'}">`).join('')}</button><div class="mtd"><b></b><span></span></div><input type="range" id="mr" min="0" max="${V.length-1}" step="1" value="0" aria-label="기록 넘기기">`,()=>tree(t.id));
  const L=$q('.mtp'),show=k=>{i=k;[...L.children].forEach((x,n)=>x.classList.toggle('on',n===k));$q('.mtd b').textContent=S[seaOf(V[k].at)];$q('.mtd span').textContent=[day(V[k].at),V[k].crit.map(c=>c.n).join(', ')].filter(Boolean).join(' · ');$q('#mr').value=k};
  const next=()=>{clearTimeout(tm);if(!L.isConnected||$q('#veil').hidden)return;tm=setTimeout(()=>{if(!L.isConnected||$q('#veil').hidden)return;if(go)show((i+1)%V.length);next()},2600)};show(0);next();
  on(()=>{go=!go;say(go?'다시 넘겨요':'멈췄어요. 한 번 더 누르면 넘어가요',1500)});$q('#sheet').oninput=e=>{if(e.target.id==='mr'){go=false;show(+e.target.value)}}}

/* 사계절 영상 만들기: 화풍을 고르면 미리보기가 바뀐다 */
const yo={art:0,len:40,sound:true};
function year(t){const F=four(t),ok=VT()&&Stage.canvas().captureStream,i=F.findIndex(Boolean);let n=0,q=Promise.resolve();
  page(`<h2>사계절 영상</h2><p>같은 자리의 사진이 먹처럼 번져 그 계절의 그림이 돼요. ${F.every(Boolean)?'':'아직 못 만난 계절은 그림으로만 나와요.'}</p><div class="mtyp"><img src="${F[i].src}" alt="${S[i]} 사진"><canvas id="yp" width="540" height="720" class="wait" aria-label="그림 미리보기"></canvas></div><h3>화풍</h3><div class="arts pickart">${ART.map((a,k)=>`${Styles.head(k)}<button data-m="art" data-v="${k}" aria-pressed="${k===yo.art}"><i style="background-image:url(bg/t-${a.k}.jpg)"></i>${a.n}</button>`).join('')}</div><div class="wrap mtb"><button class="btn${yo.sound?' on':''}" data-m="snd" aria-pressed="${yo.sound}">음악과 새소리</button></div>${ok?'<div class="last2"><div class="ln"><button class="btn main" data-m="go" data-v="40">영상 만들기<small>40초, 생태지도까지</small></button><button class="btn main" data-m="go" data-v="20">영상 만들기<small>20초</small></button></div></div>':'<p class="sub">이 기기의 브라우저는 영상을 만들 수 없어요. 크롬이나 사파리 최신판으로 열어 주세요.</p>'}`,()=>tree(t.id),1);
  const look=()=>{const k=++n,c=$q('#yp');c.classList.add('wait');q=q.then(async()=>{if(k!==n||!c.isConnected)return;const cr={};F[i].crit.slice(0,6).forEach(x=>{if(CRIT[x.c]||mine[x.c])cr[x.c]=1});const s=await Film.peek(t,i,yo.art,cr);if(k!==n||!c.isConnected)return;c.getContext('2d').drawImage(s,0,0,540,720);c.classList.remove('wait')}).catch(e=>console.error(e))};look();
  on(async(m,v,b)=>{if(m==='art'){yo.art=+v;$q('#sheet').querySelectorAll('[data-m=art]').forEach(x=>x.setAttribute('aria-pressed',x===b));return look()}if(m==='snd'){yo.sound=!yo.sound;b.classList.toggle('on',yo.sound);return b.setAttribute('aria-pressed',yo.sound)}if(m==='go'){n++;close();await q;Film.year(t,{...yo,len:+v},()=>year(t))}})}

/* ---------- 파일로 간직하고 불러오기 ---------- */
async function out(t){const b=new Blob([JSON.stringify({app:'sagye-tree',v:1,tree:t,visits:of(t)})],{type:'application/json'}),n=`나의나무-${t.n.replace(/[^\w가-힣]+/g,'')||'기록'}-${iso(Date.now())}.json`;
  window.Drive&&Drive.save(b,n,'나의 나무');try{if(dl)await dl.save({filename:n,data:b});else if(window.claude)return say('여기서는 파일로 간직할 수 없어요. Claude에 로그인하고 열면 돼요',4200);else{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9e3)}say('파일로 간직했어요')}catch(e){if(e&&e.code==='declined')return;say('파일로 간직하지 못했어요. 컴퓨터에서 다시 해 보세요',3600)}}
const pic=s=>typeof s==='string'&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s),txt=(s,n)=>String(s??'').slice(0,n),okI=s=>typeof s==='string'&&/^[a-z0-9]{6,24}$/.test(s);
/* 나무 한 그루와 그 방문을 더한다. 이미 있는 것은 그대로 둔다. {t 더한 나무, n 더한 방문, k 이미 있던 것, full 자리 모자람} */
async function join(t,V){await load();if(!t||!okI(t.id))return null;const L=(Array.isArray(V)?V:[]).filter(v=>v&&okI(v.id)&&pic(v.src)&&pic(v.th)&&Number.isFinite(v.at)),r={t:0,n:0,k:0,full:false};
  if(!trees.some(x=>x.id===t.id)){if(!await keepIt('tree',{id:t.id,at:+t.at||Date.now(),n:txt(t.n,24)||'나의 나무',place:txt(t.place,40),spot:txt(t.spot,60),sp:TreeBook.by[t.sp]||BARK[t.sp]?t.sp:'',...(t.mx>=0&&t.mx<=1&&t.my>=0&&t.my<=1?{mx:+t.mx,my:+t.my}:{})})){r.full=true;return r}r.t=1}
  for(const v of L){if(visits.some(x=>x.id===v.id)){r.k++;continue}if(!await keepIt('visit',{id:v.id,tree:t.id,at:v.at,src:v.src,th:v.th,...(pic(v.cut)?{cut:v.cut,look:txt(v.look,8),bare:v.bare?1:0,box:Array.isArray(v.box)&&v.box.length===4?v.box.map(Number):[0,0,1,1]}:{}),note:txt(v.note,140),crit:(Array.isArray(v.crit)?v.crit:[]).slice(0,40).map(c=>({c:txt(c&&c.c,30),n:txt(c&&c.n,24)}))})){r.full=true;break}r.n++}return r}
async function bring(f){let o;try{o=JSON.parse(await f.text())}catch(_){}
  if(!o||o.app!=='sagye-tree'||!o.tree||!okI(o.tree.id)||!Array.isArray(o.visits))return say(o&&o.app==='sagye-all'?'모든 기록을 담은 파일이에요. 첫 화면의 기록 보관함에서 불러와 주세요':'나의 나무에서 간직한 파일이 아니에요',4200);
  const r=await join(o.tree,o.visits);if(!r||r.full&&!r.t&&!r.n)return;tree(o.tree.id);say(r.n?`기록 ${r.n}개를 불러왔어요`:'이미 모두 있는 기록이에요',3000)}
/* 보관함이 쓸 모든 기록. 읽지 못했으면 null */
async function all(){await load();if(!db)return[trees,visits];const a=await run('tree','readonly',s=>s.getAll()),b=await run('visit','readonly',s=>s.getAll());return Array.isArray(a)&&Array.isArray(b)?[a,b]:null}
const api={trees:()=>trees,of,four,seaOf,day,face,page,on,species,form,tree,keepIt};
setTimeout(load,600);
return{hub,load,all,join,bring,api,visits:()=>visits,cutPic,asPic,_take:(t,f)=>{cur=trees.find(x=>x.id===t);return take(f,1)}}})();
