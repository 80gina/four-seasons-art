/* 탐험 수첩: 이미 남긴 기록을 읽어 도장을 찍고, 다음에 할 일 하나와 달마다의 발자취를 보여 준다.
   목소리 쪽지: 숲에서 말로 남긴 기록. 소리는 이 기기 안(sagyeVoice)에만 두고, 학생 코드를 넣은 기기에서만 드라이브로도 보낸다.
   쪽지 {id, at, n 제목, pic 사진 번호, len 초, b Blob}
   선생님 화면과 활동 QR: 주소 뒤에 ?go=활동 을 붙이면 그 활동이 바로 열린다. */
window.Trail=(function(){
const q=s=>document.querySelector(s),B='"Gowun Batang","Batang",serif',D='"Gowun Dodum","Malgun Gothic",sans-serif',J=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(_){return d}},day=a=>{const d=new Date(a);return`${d.getMonth()+1}월 ${d.getDate()}일`},sea=a=>{const m=new Date(a).getMonth();return m<2||m>10?3:m<5?0:m<8?1:2};

/* ---------- 목소리 자리 ---------- */
let db=null;const opening=new Promise(ok=>{try{const r=indexedDB.open('sagyeVoice',1);r.onupgradeneeded=()=>r.result.createObjectStore('v',{keyPath:'id'});r.onsuccess=()=>ok(db=r.result);r.onerror=r.onblocked=()=>ok(null)}catch(_){ok(null)}});
const run=async(m,f)=>{await opening;if(!db)return null;return new Promise(ok=>{try{const t=db.transaction('v',m),r=f(t.objectStore('v'));t.oncomplete=()=>ok(r.result??true);t.onerror=t.onabort=()=>ok(null)}catch(_){ok(null)}})};
const voices=async()=>{const L=await run('readonly',s=>s.getAll());return Array.isArray(L)?L.sort((a,b)=>b.at-a.at):[]};

/* ---------- 도장: [이름, 할 일, 모두 몇, 지금 몇, 누르면 할 일, 그림, 빛깔] ---------- */
async function read(){
  await Past.ready;const V=await voices(),W=(await Works.all()),T=await MyTree.all(),vis=Array.isArray(T)?T[1]:[],ph=Object.values(mine).filter(m=>m&&m.at&&!/^mt/.test(m.id)),past=Past.list();
  const di=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i),m=/^sagyeDiary(.+)$/.exec(k);if(!m)continue;const v=J(k,null),at=Date.parse(m[1]);if(v&&at&&(v.title||v.see||v.feel||v.ask))di.push({at:at+432e5,v})}}catch(_){}
  const by={};vis.forEach(v=>(by[v.tree]=by[v.tree]||new Set()).add(sea(v.at)));const sn=new Set([...ph,...vis,...V,...di].map(o=>sea(o.at)));
  const snd=(J('sagyeSound',{}).L||[]).length,bd=Object.keys(J('sagyeBirds',{})||{}).length,st0=W.filter(w=>['book','word','month','run'].includes(w.kind)).length;
  return{V,W,vis,ph,past,di,L:[
    ['첫 발견','만난 것 하나를 사진으로 찍어요',1,ph.length,'new','M12 21v-9M12 12C6 12 5 8 5 5c5 0 7 3 7 7zM12 10c0-4 2-6 7-6 0 4-2 7-7 7','#6b8a2f'],
    ['목소리 기록','본 것을 말로 남겨요',1,V.length,'voi','M9 5a3 3 0 016 0v6a3 3 0 01-6 0zM6 11a6 6 0 0012 0M12 17v4','#b5566f'],
    ['나무 친구','나무 한 그루를 정해 이름을 지어 줘요',1,vis.length,'mine','M12 21v-7M12 14a5 5 0 01-4-8 4 4 0 018 0 5 5 0 01-4 8','#3f8060'],
    ['소리 탐정','눈을 감고 들린 소리를 지도에 남겨요',1,snd,'snd','M4 10v4h3l5 4V6l-5 4zM15 9a4 4 0 010 6M18 6a8 8 0 010 12','#4b7f9c'],
    ['새 관찰가','도감에서 만난 새 다섯 종을 표시해요',5,bd,'bird','M4 13c3 5 11 5 13-2l4-2-4-1c-2-4-7-3-7 1zM10 17l-1 4M13 16v5','#a2643a'],
    ['숲 기록가','관찰일지를 사흘 써요',3,di.length,'diary','M6 4h11l2 2v14H6zM9 9h6M9 13h6M9 17h3','#7a5f9a'],
    ['숲 화가','그림 살리기에서 작품 세 점을 만들어요',3,W.length,'wk','M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3','#c05a4a'],
    ['이야기꾼','그림책이나 짧은 이야기를 만들어요',1,st0,'book','M4 5c4-1 6 0 8 2 2-2 4-3 8-2v13c-4-1-6 0-8 2-2-2-4-3-8-2zM12 7v13','#b98a2f'],
    ['시간 여행자','같은 나무를 다른 계절에 다시 만나요',2,Math.max(0,...Object.values(by).map(s=>s.size)),'mine','M12 3a9 9 0 100 18 9 9 0 000-18M12 7v5l4 2','#5d6f92'],
    ['사계절 탐험가','네 계절을 모두 기록해요',4,sn.size,'new','M12 3v18M3 12h18M6 6l12 12M18 6L6 18','#6b2438']]}}
const done=b=>b[3]>=b[2],seal=(b,z=1)=>`<svg viewBox="0 0 60 60" aria-hidden="true" class="${done(b)?'ok':''}" style="--k:${b[6]}"><circle cx="30" cy="30" r="27"/><circle cx="30" cy="30" r="23" class="in"/><path transform="translate(15.6 15.6) scale(1.2)" d="${b[5]}"/></svg>`;
const todo=k=>{close();if(k==='voi')return voice();if(k==='bird')return Birds.open();if(k==='book')return Book.open();if(k==='diary')return diary();Trip.act(k)};
let tab='seal',R=null,fast=null;
async function hub(t){if(t)tab=t;open('<h2>탐험 수첩</h2><p class="sub" id="trw">기록을 읽고 있어요.</p>');R=await read();const was=fast&&fast.map(b=>b[3]).join();fast=R.L;if(was!==fast.map(b=>b[3]).join()&&Trip.mode==='home')shelf();if(!q('#trw')||q('#veil').hidden)return;draw()}
function draw(){const L=R.L,n=L.filter(done).length,x=L.find(b=>!done(b));
  open(`<h2>탐험 수첩</h2><div class="trt" role="group">${[['seal',`도장 ${n}/${L.length}`],['way','내 발자취'],['voi',`목소리${R.V.length?' '+R.V.length:''}`]].map(([k,t])=>`<button data-tt="${k}" aria-pressed="${k===tab}">${t}</button>`).join('')}</div>`+(tab==='seal'?
   (x?`<button class="trn" data-do="${x[4]}"><small>다음 탐험</small><b>${x[1]}</b><span>${x[2]>1?`지금 ${x[3]} / ${x[2]}`:'하러 가기'}</span></button>`:'<p class="trn all"><b>도장을 모두 모았어요</b></p>')+`<div class="trg">${L.map(b=>`<button data-do="${b[4]}" aria-label="${b[0]}, ${b[1]}, ${done(b)?'받았어요':`${b[2]} 가운데 ${b[3]}`}">${seal(b)}<b>${b[0]}</b><small>${done(b)?'받았어요':b[2]>1?`${b[3]} / ${b[2]}`:b[1]}</small></button>`).join('')}</div>${n?'<button class="tnext" data-save>수첩 그림으로 저장</button>':''}`
   :tab==='way'?way():voiceList()));
  q('#sheet').onclick=click}
/* ---------- 내 발자취: 달마다 묶는다 ---------- */
function way(){const M={},add=(at,o)=>{const d=new Date(at),k=d.getFullYear()*12+d.getMonth();(M[k]=M[k]||{s:sea(at),I:[],c:{},t:[]});if(o.src)M[k].I.push({at,...o});if(o.c)M[k].c[o.c]=(M[k].c[o.c]||0)+1;if(o.t)M[k].t.push([at,o.t])};
  R.ph.forEach(m=>add(m.at,{src:m.src,n:m.n,c:'사진'}));R.W.forEach((w,i)=>add(w.at,{src:w.src,n:w.n||Works.KN[w.kind],c:'작품',w:i}));R.past.forEach(p=>add(p.at,{src:p.th,n:'숲 그림',c:'숲 그림'}));R.vis.forEach(v=>add(v.at,{c:'나무 만난 날'}));R.V.forEach(v=>add(v.at,{c:'목소리'}));R.di.forEach(d=>add(d.at,{c:'일지',t:d.v.title||d.v.see||d.v.feel||d.v.ask}));
  const K=Object.keys(M).map(Number).sort((a,b)=>b-a);if(!K.length)return'<p class="trz">아직 남긴 기록이 없어요. 숲에서 하나만 찍어도 첫 발자국이 생겨요.</p><button class="tnext" data-do="new">숲 탐험 시작</button>';
  return K.map(k=>{const m=M[k];return`<section class="trm s${m.s}"><h3>${Math.floor(k/12)}년 ${k%12+1}월</h3><p>${Object.entries(m.c).map(([n,c])=>`${n} ${c}`).join(', ')}</p>${m.I.length?`<div>${m.I.sort((a,b)=>b.at-a.at).slice(0,8).map(o=>o.w===undefined?`<span><img loading="lazy" src="${o.src}" alt="${esc(o.n||'')}"></span>`:`<button data-wk="${o.w}" aria-label="${esc(o.n||'작품')} 다시 열기"><img loading="lazy" src="${o.src}" alt=""></button>`).join('')}</div>`:''}${m.t.slice(-2).map(([a,t])=>`<q>${esc(String(t).slice(0,80))}<small>${day(a)} 일지</small></q>`).join('')}</section>`}).join('')}
/* ---------- 목소리 쪽지 ---------- */
let rec=null,snd=null,pick='',URLS=[];const MAX=60,mm=s=>`${s/60|0}:${String(Math.round(s)%60).padStart(2,'0')}`;
function voiceList(){return`<button class="tnext" data-vr>새로 말하기</button>${R.V.length?`<div class="trv">${R.V.map((v,i)=>{const m=mine[v.pic];return`<div><button class="trp" data-vp="${i}" aria-label="${esc(v.n)} 듣기">${m?`<img src="${m.src}" alt="">`:''}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg></button><span><b>${esc(v.n)}</b><small>${day(v.at)}, ${mm(v.len)}</small></span><button class="btn" data-vs="${i}">파일</button><button class="btn" data-vd="${i}" aria-label="${esc(v.n)} 지우기">${ic(I.trash)}</button></div>`}).join('')}</div>`:'<p class="trz">글을 쓰지 않아도 돼요. 숲에서 본 것을 1분까지 말로 남겨요.</p>'}<p class="sub">${Drive.note('목소리는 이 기기 안에만 있어요.','목소리는 이 기기와 선생님 드라이브에 저장돼요.')}</p>`}
function voice(){hush();pick='';const P=Object.values(mine).filter(m=>m&&m.at&&!/^mt/.test(m.id)).sort((a,b)=>b.at-a.at).slice(0,12);
  open(`<h2>목소리 쪽지</h2><p class="sub">무엇을 보았나요? 색, 모양, 소리, 느낌을 말해 보세요.</p>${P.length?`<div class="trc" role="group" aria-label="사진 고르기">${P.map(m=>`<button data-vi="${m.id}" aria-pressed="false" aria-label="${esc(m.n||'사진')}"><img src="${m.src}" alt=""></button>`).join('')}</div>`:''}<label class="field"><span>제목</span><input id="vn" maxlength="20" placeholder="${day(Date.now())}의 숲"></label><button class="trr" data-vg><i></i><b>말하기 시작</b><small>1분까지</small></button><button class="tskip" data-vl>남긴 목소리 듣기</button>`);q('#sheet').onclick=click}
async function begin(){if(rec)return rec.stop();const btn=q('[data-vg]');if(!btn)return;if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)return say('이 화면에서는 녹음할 수 없어요. 크롬이나 사파리에서 열어 주세요',4200);
  btn.disabled=true;let s;try{s=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){btn.disabled=false;return say(e&&e.name==='NotFoundError'?'마이크를 찾지 못했어요':'마이크를 쓸 수 없어요. 주소창 옆 설정에서 마이크를 허용해 주세요',4500)}
  btn.disabled=false;if(!btn.isConnected||q('#veil').hidden)return s.getTracks().forEach(t=>t.stop());
  const ty=['audio/webm;codecs=opus','audio/mp4','audio/webm'].find(t=>MediaRecorder.isTypeSupported(t)),C=[];let m;try{m=new MediaRecorder(s,{...(ty?{mimeType:ty}:{}),audioBitsPerSecond:32000})}catch(_){s.getTracks().forEach(t=>t.stop());return say('이 기기에서는 녹음할 수 없어요',3600)}
  const t0=performance.now();let n='';const me={stop(){if(m.state!=='inactive')m.stop()}};rec=me;m.ondataavailable=e=>e.data.size&&C.push(e.data);
  /* 창을 닫으면 거기까지 간직한다 */
  const tick=setInterval(()=>{const u=(performance.now()-t0)/1000,i=q('#vn');if(i)n=i.value;if(!btn.isConnected||q('#veil').hidden||u>=MAX)return me.stop();btn.querySelector('small').textContent=mm(u)+' / 1:00'},200);
  m.onstop=async()=>{clearInterval(tick);s.getTracks().forEach(t=>t.stop());rec=null;const len=Math.min(MAX,(performance.now()-t0)/1000),b=new Blob(C,{type:(m.mimeType||ty||'audio/webm').split(';')[0]}),here=btn.isConnected&&!q('#veil').hidden,i=q('#vn');if(here&&i)n=i.value;if(len<.8||!b.size){if(here)voice();return say('너무 짧아요. 조금 더 길게 말해 주세요')}
    const o={id:'v'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),at:Date.now(),n:n.replace(/[<>]/g,'').trim()||day(Date.now())+'의 숲',pic:pick,len,b};if(!await run('readwrite',st=>st.put(o)))return say('이 기기에 자리가 없어 간직하지 못했어요',4200);Drive.save(b,file(o),'목소리 쪽지');say('목소리를 간직했어요');fast=null;if(here)hub('voi')};
  m.start(1000);btn.classList.add('on');btn.querySelector('b').textContent='다 말했어요'}
const ext=b=>/mp4|aac/.test(b.type)?'m4a':/ogg/.test(b.type)?'ogg':'webm',file=v=>`목소리-${v.n.replace(/[\\/:*?"<>|.]/g,'')}-${new Date(v.at).toISOString().slice(0,10)}.${ext(v.b)}`;
function hush(){if(snd){snd.pause();URL.revokeObjectURL(snd.src);snd=null}document.querySelectorAll('.trp.on').forEach(b=>b.classList.remove('on'))}
function hear(v,b){const was=b.classList.contains('on');hush();if(was)return;const a=snd=new Audio(URL.createObjectURL(v.b));b.classList.add('on');a.onended=hush;a.onerror=()=>{if(snd!==a)return;hush();say('이 기기에서는 이 소리를 들을 수 없어요')};a.play().catch(()=>{});const w=setInterval(()=>{if(snd!==a)return clearInterval(w);if(!b.isConnected||q('#veil').hidden){clearInterval(w);hush()}},300)}
async function keepFile(v){try{if(dl)await dl.save({filename:file(v),data:v.b});else if(window.claude)return say('여기서는 파일로 저장할 수 없어요');else{const a=document.createElement('a');a.href=URL.createObjectURL(v.b);a.download=file(v);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3e4)}say('저장했어요')}catch(_){say('저장하지 못했어요')}}
function click(e){const h=s=>e.target.closest(s);let b;
  if(b=h('[data-tt]')){hush();tab=b.dataset.tt;return draw()}if(b=h('[data-do]')){hush();return todo(b.dataset.do)}
  if(b=h('[data-wk]')){close();return Works.again(R.W[+b.dataset.wk])}if(h('[data-save]'))return picture();
  if(h('[data-vr]'))return voice();if(h('[data-vg]'))return begin();if(h('[data-vl]')){if(rec)return rec.stop();return hub('voi')}
  if(b=h('[data-vi]')){pick=pick===b.dataset.vi?'':b.dataset.vi;return document.querySelectorAll('[data-vi]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.vi===pick))}
  if(b=h('[data-vp]'))return hear(R.V[+b.dataset.vp],b);if(b=h('[data-vs]'))return keepFile(R.V[+b.dataset.vs]);
  if(b=h('[data-vd]')){const v=R.V[+b.dataset.vd];hush();open(`<h2>이 목소리를 지울까요?</h2><p>「${esc(v.n)}」을 지우면 되살릴 수 없어요.</p><div class="wrap"><button class="btn" data-no>그대로 두기</button><button class="btn main" data-yes>지우기</button></div>`);q('#sheet').onclick=async e=>{if(e.target.closest('[data-no]'))return hub('voi');if(!e.target.closest('[data-yes]'))return;await run('readwrite',s=>s.delete(v.id));fast=null;hub('voi')}}}
/* 수첩 한 장 */
async function picture(){const L=R.L;await Promise.race([Promise.all([document.fonts.load(`700 40px ${B}`,'탐험수첩'+L.map(b=>b[0]).join('')),document.fonts.load(`400 28px ${D}`,'받았어요년월일개')]).catch(()=>{}),new Promise(r=>setTimeout(r,4000))]);
  const c=document.createElement('canvas'),g=c.getContext('2d');c.width=1400;c.height=1060;g.fillStyle='#f6efe0';g.fillRect(0,0,1400,1060);g.fillStyle='#fffdf8';g.fillRect(44,44,1312,972);g.textAlign='center';g.fillStyle='#6b2438';g.font=`700 62px ${B}`;g.fillText('나의 탐험 수첩',700,158);const d=new Date();g.fillStyle='#6d6358';g.font=`400 30px ${D}`;g.fillText(`${d.getFullYear()}년 ${d.getMonth()+1}월 ${d.getDate()}일, 도장 ${L.filter(done).length}개`,700,212);
  L.forEach((b,i)=>{const x=180+(i%5)*260,y=390+(i/5|0)*330,k=done(b);g.save();g.translate(x,y);g.globalAlpha=k?1:.28;g.strokeStyle=k?b[6]:'#8d8478';g.fillStyle=k?b[6]+'1c':'#f3eee4';g.lineWidth=7;g.beginPath();g.arc(0,0,94,0,7);g.fill();g.stroke();g.lineWidth=2.5;g.beginPath();g.arc(0,0,80,0,7);g.stroke();g.scale(4.2,4.2);g.translate(-12,-12);g.lineWidth=1.7;g.lineCap=g.lineJoin='round';g.stroke(new Path2D(b[5]));g.restore();g.fillStyle=k?'#3f372f':'#a79d90';g.font=`700 32px ${B}`;g.fillText(b[0],x,y+148)});
  give(c,`탐험수첩-${Date.now()}.jpg`,'탐험 수첩')}

/* ---------- 첫 화면 한 줄 ---------- */
let busy=false;async function refresh(){if(busy)return;busy=true;try{const o=await read(),k=o.L.map(b=>b[3]).join();if(!fast||k!==fast.map(b=>b[3]).join()){fast=o.L;if(Trip.mode==='home')shelf()}}catch(e){console.error(e)}finally{busy=false}}
function strip(){setTimeout(refresh,60);if(!fast)return'';const n=fast.filter(done).length,x=fast.find(b=>!done(b));return`<button class="trs" data-h="trl"><em>${n}<small>/${fast.length}</small></em><span><b>탐험 수첩</b><small>${x?x[1]:'도장을 모두 모았어요'}</small></span></button>`}

/* ---------- 선생님 화면 ---------- */
/* 첫 화면의 세 갈래: 수업 들어가기(반 코드와 학생 코드), 둘러보기, 선생님. 수업 들어가기는 구글에 이어진 주소에서만 나온다 */
/* 학생이 여는 주소에는 선생님 화면이 나오지 않는다. 주소 뒤에 ?teacher 를 붙여 연 선생님 주소와 claude.ai에서만 나온다 */
const inC=!!window.claude,adm=inC||new URLSearchParams(location.search).has('teacher');let teach=adm&&!inC,inn=null;if(inC)try{teach=localStorage.getItem('sagyeTeach')==='1'}catch(_){}
/* 하던 탐험이 있으면 둘러보기부터 보여 준다 */const canIn=()=>!!(window.Klass&&window.Drive&&(Drive.on||Klass.away)),joining=()=>{if(inn===null)inn=!inC&&!(st.trip&&!st.trip.end&&st.trip.got.length);return!teach&&inn&&canIn()};
const who=()=>`<div class="trw" role="group" aria-label="누가 쓰나요">${[[2,'수업 들어가기'],[0,'둘러보기'],[1,'선생님']].filter(x=>x[0]===1?adm:x[0]<2||canIn()).map(([i,n])=>`<button data-who="${i}" aria-pressed="${(teach?1:joining()?2:0)===i}">${n}</button>`).join('')}</div>`;
const TE=[['les','수업 순서 짜기','주제와 시간을 골라요','M5 4h14v16H5zM8 9h8M8 13h8M8 17h5','#dfe7d3'],['qrs','활동 QR','학생이 찍으면 그 활동이 열려요','M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM18 14h2M14 18h2','#efdcd9'],['sheet','활동지 인쇄','관찰하고 색칠하는 종이','M7 8V3h10v5M7 17H4V8h16v9h-3M7 14h10v7H7z','#f0e4c6'],['pc','우리 반 숲','그림을 모아 숲을 만들어요','M8 11a3 3 0 100-6 3 3 0 000 6M16 11a3 3 0 100-6 3 3 0 000 6M2 20c0-4 3-6 6-6s6 2 6 6M15 14c4 0 7 2 7 6','#d7e4ea'],['shw','숲 전시회','큰 화면에 작품을 걸어요','M4 5h16v12H4zM9 21h6M12 17v4M7 14l4-4 3 3 2-2 2 3','#e6dcea'],['keep','기록 보관함','파일로 간직하고 옮겨요','M4 7h16v13H4zM3 4h18v3H3zM10 11h4','#d8e8e2']];
const desk=()=>`<button class="tnext" data-h="klt">우리 반 관리<small>반을 만들고 수업을 지정해요</small></button><div class="hgr">${TE.map(([k,n,d,p,c])=>`<button data-h="${k}"><i style="--c:${c}">${ic(p)}</i><b>${n}</b><small>${d}</small></button>`).join('')}</div>`;
function set(i){teach=adm&&i===1;inn=i===2;try{localStorage.setItem('sagyeTeach',teach?'1':'0')}catch(_){}shelf();q('#shelf').scrollTop=0}

/* ---------- 활동 QR ---------- */
const GO=[['new','숲 탐험'],['bg','숲 빙고'],['snd','숲 소리 지도'],['voi','목소리 쪽지'],['rd','숲 수수께끼'],['bud','겨울눈 놀이'],['mine','나의 나무'],['pg','색연필로 피는 꽃'],['pd','연필 이야기'],['ps','꽃이 진 다음 이야기'],['pm','누가 누구를 만날까'],['wk','그림 살리기'],['hj','한지 화실'],['mk','먹 이야기'],['ow','무늬 친구 만들기'],['tn','캐릭터 살리기'],['md','들꽃 꽃밭'],['br','우리 새 도감'],['ms','명화 이야기'],['mo','이달의 생물'],['wo','우리 나무'],['pp','종이로 만나는 숲'],['fd','접어서 만나는 숲'],['box','도감에서 데려오기'],['sea','바닷속 꾸미기'],['trl','탐험 수첩']],okGo=k=>GO.some(g=>g[0]===k),base=()=>/^https:\/\//.test(window.APP_URL||'')?window.APP_URL:location.origin+location.pathname,link=k=>base()+'?go='+k;
let qk='new';
function qrs(){open(`<h2>활동 QR</h2><p class="sub">학생이 휴대폰으로 찍으면 고른 활동이 바로 열려요.</p><div class="trq"><canvas width="900" height="1060" aria-label="활동 QR 그림"></canvas></div><div class="trl" role="group" aria-label="활동 고르기">${GO.map(([k,n])=>`<button data-qk="${k}" aria-pressed="${k===qk}">${n}</button>`).join('')}</div><button class="tnext" data-qs>QR 그림 저장</button>`);
  const c=q('.trq canvas'),paint=()=>{const g=c.getContext('2d'),n=GO.find(x=>x[0]===qk)[1],M=QR.make(link(qk));g.fillStyle='#fff';g.fillRect(0,0,900,1060);if(!M)return;const N=M.length+8,z=Math.floor(900/N),o=(900-N*z)/2;g.fillStyle='#1d1a17';M.forEach((r,j)=>r.forEach((d,i)=>{if(d)g.fillRect(o+(i+4)*z,o+(j+4)*z,z,z)}));g.textAlign='center';g.font=`700 64px ${B}`;g.fillText(n,450,942);g.font=`400 30px ${D}`;g.fillStyle='#6d6358';g.fillText('사계절 화첩',450,1000)};
  paint();document.fonts.load(`700 60px ${B}`,GO.map(x=>x[1]).join('')).then(()=>c.isConnected&&paint()).catch(()=>{});
  q('#sheet').onclick=e=>{const b=e.target.closest('[data-qk]');if(b){qk=b.dataset.qk;q('#sheet').querySelectorAll('[data-qk]').forEach(x=>x.setAttribute('aria-pressed',x===b));return paint()}if(e.target.closest('[data-qs]'))give(c,`사계절화첩-QR-${GO.find(x=>x[0]===qk)[1]}.jpg`,'활동 QR')}}
/* 찍고 들어온 사람에게는 첫 화면 대신 그 활동을 연다. 진행 중인 탐험은 지우지 않고 이어 준다 */
if(window.appReady)appReady.then(()=>{const u=new URLSearchParams(location.search),k=u.get('go');if(!k)return;u.delete('go');try{history.replaceState(null,'',location.pathname+(u.size?'?'+u:'')+location.hash)}catch(_){}if(okGo(k)||k==='kl')setTimeout(()=>Trip.act(k==='new'&&st.trip&&!st.trip.end&&st.trip.got.length?'cont':k),300)});

/* 이 파일을 다 받으면 첫 화면에 수첩과 선생님 단추를 보인다 */if(window.appReady)appReady.then(()=>{if(Trip.mode==='home')shelf()});

/* ---------- 기록 보관함과 주고받기 ---------- */
const AU=/^data:audio\/(webm|mp4|ogg|aac|mpeg);base64,[A-Za-z0-9+/=]+$/;
const pack=async()=>Promise.all((await voices()).map(v=>new Promise(r=>{const f=new FileReader();f.onload=()=>r({id:v.id,at:v.at,n:v.n,pic:v.pic,len:v.len,b:f.result});f.onerror=()=>r(null);f.readAsDataURL(v.b)}))).then(L=>L.filter(Boolean));
async function join(A){const H=new Set((await voices()).map(v=>v.id)),o={n:0,k:0,full:false};for(const v of Array.isArray(A)?A:[]){if(!v||!/^v[a-z0-9]{6,30}$/.test(v.id)||!Number.isFinite(v.at)||typeof v.b!=='string'||v.b.length>4e6||!AU.test(v.b))continue;if(H.has(v.id)){o.k++;continue}const[h,d]=v.b.split(','),s=atob(d),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
    if(!await run('readwrite',t=>t.put({id:v.id,at:v.at,n:String(v.n||'목소리').replace(/[<>"'`\\]/g,'').slice(0,20),pic:/^m[a-z0-9]{5,40}$/.test(v.pic)?v.pic:'',len:Math.max(0,Math.min(MAX,+v.len||0)),b:new Blob([u],{type:/data:([^;]+)/.exec(h)[1]})}))){o.full=true;break}o.n++}fast=null;return o}
return{hub,voice,qrs,strip,who,joining,adm,desk,set,get teach(){return teach},pack,join,_:{read,voices,GO,link,run}}})();
