/* 숲 탐험: 찾기 → 꾸미기 → 깨우기 → 뽑기 → 남기기.
   한 걸음에 질문 하나와 큰 버튼 하나만 보여 준다. 모든 도구는 「자유롭게 그리기」에 그대로 있다.
   mode: home(첫 화면) / trip(탐험) / free(모든 도구) */
window.Trip=(function(){
const q=s=>document.querySelector(s),STEP=['찾기','꾸미기','깨우기','뽑기','남기기'];
const TILE=[['flower','꽃'],['leaf','잎'],['tree','나무'],['bud','겨울눈'],['insect','곤충'],['birdy','새']];
const ASK={flower:'꽃잎은 모두 몇 장인가요?',leaf:'잎 가장자리는 매끈한가요, 톱니가 있나요?',tree:'껍질 무늬는 가로인가요, 세로인가요?',bud:'겨울눈은 통통한가요, 뾰족한가요?',insect:'그 곤충은 무엇을 하고 있었나요?',birdy:'그 새는 어떤 소리를 냈나요?'};
const HELP=[
 ['약 10분','“오늘 숲에서 가장 먼저 눈에 띈 것은 무엇이었나요?”','하나만 찾아도 다음으로 갈 수 있어요. 세 가지를 찾으면 그림에 숨은 손님이 와요. 곤충과 새는 만지거나 쫓지 말고 멀리서 봐요.'],
 ['약 5분','“이 잎은 어느 나무에서 떨어졌을까요?”','나무를 누르고 잎을 누르면 달려요. 시간이 없으면 「잎 전체 달기」를 눌러요. 계절을 가을에서 겨울로 바꾸면 잎이 땅에 떨어져요. 화면 밖으로 끌면 빠져요.'],
 ['약 3분','“겨울눈 속에는 무엇이 숨어 있을까요? 먼저 맞혀 봐요.”','답을 고른 다음에 장면이 펼쳐져요. 전자칠판에서는 손을 들어 다 함께 골라 보세요.'],
 ['약 3분','“옛사람은 나무를 어떻게 그렸을까요?”','마음에 드는 그림이 나올 때까지 다시 뽑아도 돼요. 원래 모습과 무엇이 달라졌는지 말해 봐요.'],
 ['약 5분','“오늘 만난 것 가운데 집에 가서도 생각날 것은 무엇인가요?”','시간이 없으면 카드가 가장 빨라요. 영상은 만드는 데 20초쯤 걸려요.']];
let mode='home',had=false,seenN=-1,last='',fresh=false;
const T=()=>st.trip,on=()=>mode==='trip'&&!!T(),go=m=>{mode=m;document.body.dataset.mode=m;drop();head();shelf()};

/* ---------- 찾은 것 ---------- */
const svgURL=k=>'data:image/svg+xml,'+encodeURIComponent(budSvg(k).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '));
const srcOf=(k,id,full)=>mine[id]?mine[id].src:k==='tree'?info(/^[tg]r:/.test(id)?id:'tr:'+id)[full?'src':'thumb']:k==='bud'?svgURL(id):k==='insect'||k==='birdy'?Stage.icon(id):info(id).src;
const deco=c=>!!(st.trip&&(st.trip.deco||[]).includes(c));
/* 견본에서 고른 것도 오늘 만난 것으로 일지와 카드에 적힌다. 꾸미려고 넣은 것과 숨은 손님은 적지 않는다 */
const got=()=>st.trip?st.trip.got.filter(g=>!(mine[g.id]&&mine[g.id].at>=dayStart())&&(mine[g.id]||g.sample)).map(g=>({n:g.n,k:g.k==='tree'?'나무':KN[g.k][0],src:srcOf(g.k,g.id,1),id:g.id,fill:!!(mine[g.id]&&mine[g.id].kind==='bark')})):[];
function found(k){const P=(k==='tree'?[...todayOf('tree'),...todayOf('bark')]:todayOf(k)).map(m=>m.src),G=T().got.filter(g=>g.k===k&&!(mine[g.id]&&mine[g.id].at>=dayStart())&&(mine[g.id]||g.sample)).map(g=>srcOf(g.k,g.id)),C=k==='insect'||k==='birdy'?picked(k).map(c=>Stage.icon(c)):[];return[...P,...G,...C]}
const kinds=()=>TILE.filter(([k])=>found(k).length).length;
function meet(c){if(st.trip&&st.trip.deco)st.trip.deco=st.trip.deco.filter(x=>x!==c)}
function addCrit(c,isDeco){const n=(st.crit||{})[c]||0;if(n>=MAXC)return say(`이 친구는 ${MAXC}마리까지 부를 수 있어요`);if(isDeco){if(!n)T().deco=[...T().deco,c]}else meet(c);change(()=>{st.crit={...(st.crit||{}),[c]:n+1}})}
function guest(){const t=T();if(t.guest||kinds()<3)return;const L=(st.season>4?['tit','magpie','wood','sparrow']:st.season>2?['dragon','tit','magpie','white']:['tiger','yellow','white','bee','tit']).filter(c=>!(st.crit||{})[c]);if(!L.length)return;t.guest=L[Math.random()*L.length|0];addCrit(t.guest,true);say(`세 가지를 찾았더니 ${CRIT[t.guest][0]} 손님이 왔어요!`,3600)}

/* 첫 나무는 그림의 큰 나무가 되고, 다음부터는 곁에 심는다. 무리 지어 사는 나무는 군락으로 자란다 */
function tree(id){id=id.replace(/^tr:/,'');const g=/^gr:(.+)/.exec(id),b=g?g[1]:id;if(!T().main&&BARK[b]){T().main=1;change(()=>{st.bark=st.sp=b});if(!g)return}put({id:g?id:'tr:'+id});if(g)say(GROVE[b].t[0],4200)}
function pick(k){
  const an=k==='insect'||k==='birdy',my=k==='tree'?[...mineOf('tree'),...mineOf('bark')]:mineOf(k).filter(m=>!m.char);
  const S=k==='flower'||k==='leaf'?SAMPLE.filter(f=>f.kind===k&&!f.sub).map(f=>[f.id,f.n]):k==='tree'?[...Object.keys(GROVE).map(i=>['gr:'+i,GROVE[i].n]),...Object.entries(BARK).map(([i,b])=>[i,b.n])]:k==='bud'?[['f','통통한 꽃눈'],['l','뾰족한 잎눈']]:ORDER2.filter(c=>(k==='birdy')===isBirdK(c)).map(c=>[c,CRIT[c][0]]);
  const hv=id=>k==='leaf'?(st.mlf===id?1:0)+st.wood.filter(o=>o.lf===id).length:0,cell=(id,n)=>`<button data-g="${id}" aria-pressed="false">${hv(id)?`<em>${hv(id)}그루</em>`:''}<i style="background-image:url('${srcOf(k,id)}')"></i>${esc(n)}</button>`;
  open(`<h2>${TILE.find(x=>x[0]===k)[1]} 찾기</h2><div class="wrap cam3"><button class="btn main" data-c="cam">${ic(I.cam)}${k==='tree'?'나무 전체':'사진 찍기'}</button>${k==='tree'?`<button class="btn main" data-c="cam" data-kd="bark">${ic(I.cam)}껍질</button>`:''}<button class="btn" data-c="gal">${ic(I.pic)}갤러리</button></div><details class="how"><summary>잘 찍는 방법</summary><p>${k==='leaf'?'떨어진 잎을 밝은 종이 위에 올리고 찍어 주세요. 잎 한 장마다 그 잎의 나무가 한 그루씩 생겨요.':KN[k][1]}</p></details>${my.length?`<h3>전에 찍은 사진</h3><div class="finds">${my.slice(0,12).map(m=>cell(m.id,m.n)).join('')}</div>`:''}${k==='tree'?`<h3>사진이 없으면 이름이나 만난 곳으로 찾아요</h3>${TreeBook.bar()}<div id="tbl"></div>`:`<h3>사진이 없으면 오늘 본 것과 닮은 것을 골라요. 여러 개를 골라도 돼요</h3><div class="finds">${S.map(x=>cell(...x)).join('')}</div>`}<div class="pgo"><button class="tnext" id="pgo" disabled>마음에 드는 것을 눌러 주세요</button></div>`);const on1=new Set();
  if(k==='tree')TreeBook.wire(q('#sheet'),()=>`<h3>한 그루씩 만난 나무</h3><div class="finds tr">${S.filter(x=>!/^gr:/.test(x[0])).map(x=>cell(...x)).join('')}</div><h3>무리 지어 사는 나무</h3><div class="finds tr">${S.filter(x=>/^gr:/.test(x[0])).map(x=>cell(...x)).join('')}</div>`,on1,1);
  q('#sheet').onclick=e=>{const c=e.target.closest('[data-c]'),g=e.target.closest('[data-g]');last=k;
    if(c){kind=c.dataset.kd||k;close();return q('#'+c.dataset.c).click()}
    if(g){const id=g.dataset.g,B=q('#pgo'),n=on1.has(id)?(on1.delete(id),0):on1.add(id);g.setAttribute('aria-pressed',on1.has(id));B.disabled=!on1.size;B.textContent=!on1.size?'마음에 드는 것을 눌러 주세요':k==='leaf'?`잎 ${on1.size}장으로 나무 ${on1.size}그루 심기`:`${on1.size}가지 그림에 넣기`;return}
    if(!e.target.closest('#pgo')||!on1.size)return;close();const p0=past.length,L=[...on1];
    for(const id of L){const m=mine[id];
      if(!m&&an){addCrit(id);continue}
      if(!T().got.some(x=>x.id===id&&x.k===k))T().got.push({k,id,n:m?m.n:(S.find(x=>x[0]===id)||[0,info(id).n])[1],sample:!m});
      if(k==='leaf')leafTree(id);else if(m)use(m);else if(k==='tree')tree(id);else if(k==='bud')for(let i=0;i<4;i++)put({k:id});else put({id})}
    past.length=Math.min(past.length,p0+1);if(k==='leaf')say(`나무가 ${L.length}그루 생겼어요. 다음 걸음에서 잎을 달아 줘요`,3200);
    save();shelf()}}

/* ---------- 걸음마다 보이는 것 ---------- */
const btn=(t,ok=true)=>`<button class="tnext" data-next ${ok?'':'disabled'}>${t}</button>`;
const top=(h,p)=>`<div class="thd"><span>${T().step+1}번째 걸음</span><button data-help>진행 도움말</button></div><h2>${h}</h2><p class="tp">${p}</p>`;
const SEA=()=>`<div class="tg s">${[[0,'봄'],[2,'여름'],[4,'가을'],[6,'겨울']].map(([i,n])=>`<button data-sea="${i}" aria-pressed="${st.season===i}">${n}</button>`).join('')}</div>`;
const V=[
 ()=>{guest();const n=kinds(),t=T();
  return top('오늘 숲에서 무엇을 만났나요?',n<3?`${n?`${["","한","두"][3-n]} 가지만 더 찾으면`:'세 가지를 찾으면'} 숨은 손님이 찾아와요`:t.guest?`숨은 손님은 ${CRIT[t.guest][0]}였어요. 그림에서 찾아보세요!`:'많이 찾았어요!')
  +`<div class="tt">${TILE.map(([k,n])=>{const L=found(k);return`<button data-find="${k}" class="${L.length?'has':''}${fresh&&k===last?' new':''}"><i${L.length?` style="background-image:url('${L[0]}')"`:''}>${L.length?'':ic(I.cam)}</i>${n}${L.length>1?`<em>${L.length}</em>`:''}</button>`}).join('')}</div>`
  +(last&&found(last).length?`<p class="tq"><b>숲 탐정 질문</b>${ASK[last]}</p>`:'')+btn(n?'그림 꾸미러 가기':'하나를 먼저 찾아 주세요',n>0)},
 ()=>{const F=[],put1=(k,id,n)=>F.some(f=>f[1]===id)||F.push([k,id,n]);const G=Object.keys(GROVE).map(k=>['tree','gr:'+k,GROVE[k].n]);['leaf','flower'].forEach(k=>{todayOf(k).forEach(m=>put1(k,m.id,m.n));T().got.filter(g=>g.k===k&&(mine[g.id]||g.sample)).forEach(g=>put1(k,g.id,g.n))});const mineN=F.length;SAMPLE.filter(f=>!f.sub).sort((a,b)=>(b.kind==='leaf')-(a.kind==='leaf')).forEach(f=>put1(f.kind,f.id,f.n));F.filter(f=>f[0]==='leaf').forEach(f=>Stage.warm(info(f[1])));
  const C=(st.season>4?['tit','magpie','wood','sparrow','duck']:['white','tiger','yellow','bee','lady','dragon','frog','tit','magpie']).map(c=>['crit',c,CRIT[c][0]]),A=Math.max(3,mineN),lv=F.filter(f=>f[0]==='leaf'),fl=F.filter(f=>f[0]!=='leaf');
  return top('마음대로 꾸며 볼까요?','그림 속 나무를 누르고 잎을 누르면 그 나무에 달려요.')
  +`<div class="ts"><button data-fillall class="fa"><i>${ic('M12 21v-8M12 13c-5 0-7-3-7-7 4 0 7 2 7 7zM12 11c0-4 2-7 7-7 0 5-3 7-7 7z')}</i>잎 전체 달기</button>${[...lv.slice(0,A),...fl.slice(0,1),...G.slice(0,1),...C.slice(0,2),...lv.slice(A),...G.slice(1),...fl.slice(1),...C.slice(2)].map(([k,id,n])=>`<button data-ti="${id}" data-tk="${k}"><i style="background-image:url('${k==='crit'?Stage.icon(id):srcOf(k,id)}')"></i>${esc(n)}</button>`).join('')}</div>`+SEA()+btn('겨울눈 깨우러 가기')},
 ()=>{const t=T();if(playing)return top('쉿, 겨울눈이 깨어나고 있어요','그림을 가만히 지켜보세요');
  if(!t.guess)return top('겨울눈 속에 무엇이 숨어 있을까요?','먼저 맞혀 보세요. 고르면 겨울이 봄으로 바뀌어요.')+`<div class="tg"><button data-guess="f">꽃</button><button data-guess="l">잎</button><button data-guess="b">꽃과 잎 둘 다</button></div><button class="tskip" data-next>그냥 넘어가기</button>`;
  return top({f:'맞아요! 꽃눈에는 꽃이 숨어 있어요',l:'맞아요! 잎눈에는 잎이 숨어 있어요',b:'맞아요! 둘 다 품은 눈도 있어요'}[t.guess],'꽃눈은 통통하고 잎눈은 뾰족한 것이 많아요. 둘 다 품은 눈은 섞임눈이라고 해요.')
  +SEA()+`<button class="tskip" data-again>한 번 더 깨우기</button>`+btn('그림 카드 뽑으러 가기')},
 ()=>{const t=T();if(!t.deal)deal();if(st.art&&t.drawn){const a=ART[st.art];return top(`${esc(a.n)}를 뽑았어요!`.replace(/([가-힣])를 뽑/,(m,c)=>c+((c.charCodeAt(0)-44032)%28?'을':'를')+' 뽑'),esc(a.t[Math.min(st.level,a.t.length-1)]))+`<div class="tg s two"><button data-redraw>다시 뽑기</button><button data-allart>모두 보고 고르기</button></div>`+btn('작품 남기러 가기')}
  return top('어떤 그림으로 바뀔까요?','카드를 한 장 뒤집으면 내 그림이 그 화풍으로 바뀌어요.')+`<div class="td">${t.deal.map(i=>`<button data-card="${i}" aria-label="카드 뒤집기"><span class="in"><span class="bk">?</span><span class="fr"><i style="background-image:url(bg/t-${ART[i].k}.jpg)"></i><b>${ART[i].n}</b></span></span></button>`).join('')}</div><button class="tskip" data-next>그냥 넘어가기</button>`},
 ()=>{const v=VT()&&Stage.canvas().captureStream;return top('오늘의 작품을 남겨요','하나만 골라도 되고, 모두 만들어도 돼요.')
  +`<div class="tk">${v?`<button data-mk="film">${ic('M8 5l11 7-11 7z')}<b>움직이는 그림</b>20초 영상</button>`:''}<button data-mk="card">${ic(I.pic)}<b>그림 카드</b>글을 적어 한 장으로</button><button data-mk="diary">${ic('M6 4h12v16H6zM9 9h6M9 13h6')}<b>관찰일지</b>찾은 것을 모아서</button></div><button class="tskip" data-more>계절과 화면 모양까지 자세히 고르기</button>`+btn('탐험 끝내기')}];
function deal(){const L=ART.map((_,i)=>i).filter(i=>i&&i!==st.art).sort(()=>Math.random()-.5).slice(0,3);T().deal=L;T().drawn=false;save()}

function head(){const p=q('#path');p.hidden=mode!=='trip';if(!on())return;const t=T(),n=kinds();p.innerHTML=STEP.map((s,i)=>`<button data-s="${i}" class="${t.done[i]?'ok':''}${t.stamp===i?' st':''}" ${i===t.step?'aria-current="step"':''} ${i&&!n?'disabled':''}><i>${t.done[i]?ic(I.ok):i+1}</i>${s}</button>`).join('');delete t.stamp}
function move(i){const t=T();if(playing)return;t.step=i;drop();save();head();shelf();q('#shelf').scrollTop=0}
function made(){if(!st.trip)return;st.trip.done[4]=1;st.trip.stamp=4;save();head()}
async function guess(g){T().guess=g;drop();change(()=>{st.tree={...fullTree(),...st.tree};if(st.mlf&&!st.leaf)st.leaf=st.mlf;st.wood.forEach(o=>{if(o.ln!==undefined)o.ln=99})});const w=wake();shelf();await w;shelf()}

function draw(el){
  el.className='shelf '+mode;
  if(mode==='home')return home(el);
  if(!on())return go('home');
  const n=kinds();fresh=seenN>=0&&n>seenN;el.innerHTML=V[T().step]();fresh=false;seenN=kinds();head();save()}
let allP=false,del=null;/* 지난 그림 골라 지우기 */
function erase(){const P=old(),L=P.filter(x=>del&&del.has(x.at));if(!L.length)return;open(`<h2>지난 그림 ${L.length}장을 지울까요?</h2><p>지우면 되살릴 수 없어요. 간직하고 싶은 그림은 먼저 열어서 작품으로 저장해 주세요.</p><div class="tpv">${L.slice(0,8).map(x=>`<img src="${x.th}" alt="">`).join('')}</div><div class="wrap"><button class="btn" data-dv="no">그대로 두기</button><button class="btn main" data-dv="yes">지우기</button></div>`);
  q('#sheet').onclick=async e=>{const b=e.target.closest('[data-dv]');if(!b)return;if(b.dataset.dv==='yes'){await store(old().filter(x=>!del.has(x.at)));say(`지난 그림 ${L.length}장을 지웠어요`);del=null}close();shelf()}}
/* 하려는 일 네 묶음. [이름, 설명, 그림, 빛깔, [누르면 할 일, 이름, 설명]...] */
const GR=[
  ['숲 꾸미기','꽃, 나무, 새, 바다','M12 21v-8M12 13C6 13 5 9 7 7c0-4 10-4 10 0 2 2 1 6-5 6z','#dfe7d3',[['free','자유롭게 그리기','꽃과 생물을 마음대로 놓아요','M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3'],['box','도감에서 데려오기','새, 곤충, 나무, 꽃을 이어서 놓아요','M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14'],['mine','나의 나무','같은 나무를 계절마다 찍어 모아요','M12 21v-8M12 13C6 13 5 9 7 7c0-4 10-4 10 0 2 2 1 6-5 6z'],['bud','겨울눈 놀이','겨울눈을 찾고 짝을 맞춰요','M12 21c-5-2-6-9 0-17 6 8 5 15 0 17M8 13l4-4 4 4M8 17l4-4 4 4'],['sea','바닷속 꾸미기','산호를 심고 물고기를 불러요','M12 21V11M12 14c-5 0-7-3-7-7 5 0 7 3 7 7M12 11c0-4 2-7 7-7 0 5-3 7-7 7']]],
  ['그림 살리기','친구, 그리기, 도감','M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3','#efdcd9',[]],
  ['함께 놀기','빙고, 수업, 전시회','M8 11a3 3 0 100-6 3 3 0 000 6M16 11a3 3 0 100-6 3 3 0 000 6M2 20c0-4 3-6 6-6s6 2 6 6M15 14c4 0 7 2 7 6','#f0e4c6',['숲에서 놀아요',['bg','숲 빙고','하나씩 찾아 한 줄을 채워요','M4 4h16v16H4zM4 9.300h16M4 14.600h16M9.300 4v16M14.600 4v16'],['snd','숲 소리 지도','들린 소리를 들린 쪽에 표시해요','M12 20a8 8 0 100-16 8 8 0 000 16M12 15a3 3 0 100-6 3 3 0 000 6'],['voi','목소리 쪽지','본 것을 1분까지 말로 남겨요','M9 4h6v9a3 3 0 01-6 0zM5 11a7 7 0 0014 0M12 18v3'],['rd','숲 수수께끼','작은 부분만 보고 맞혀요','M9 9a3 3 0 116 0c0 2-3 2-3 5M12 18v.5'],'여럿이 함께해요',['les','오늘의 수업','주제와 순서를 골라서 해요','M5 4h14v16H5zM8 9h8M8 13h8M8 17h5'],['pc','우리 반 숲','친구들 그림으로 숲을 만들어요','M8 11a3 3 0 100-6 3 3 0 000 6M16 11a3 3 0 100-6 3 3 0 000 6M2 20c0-4 3-6 6-6s6 2 6 6M15 14c4 0 7 2 7 6'],['pm','누가 누구를 만날까','먹이를 이어 그물을 만들어요','M5 7a2 2 0 100-4 2 2 0 000 4M19 7a2 2 0 100-4 2 2 0 000 4M12 21a2 2 0 100-4 2 2 0 000 4M6 7l5 10M18 7l-5 10M7 5h10'],['shw','숲 전시회','작품을 화면 가득 보여 줘요','M4 5h16v12H4zM9 21h6M12 17v4M7 14l4-4 3 3 2-2 2 3']]],
  ['인쇄와 보관','종이, 선물, 저장','M7 8V3h10v5M7 17H4V8h16v9h-3M7 14h10v7H7z','#d7e4ea',['종이로 뽑아요',['sheet','활동지 인쇄','관찰하고 색칠하는 종이','M7 8V3h10v5M7 17H4V8h16v9h-3M7 14h10v7H7z'],['pp','종이로 만나는 숲','접고 오려서 숲 친구를 만들어요','M4 4h11l5 5v11H4zM15 4v5h5M8 13h8M8 16h5'],['kit','카드 만들기','생태 카드와 색칠 카드','M4 5h9v14H4zM13 7h7v12h-7M6.500 9h4M6.500 12h4'],['cal','숲 달력','내 그림으로 2027년 달력','M5 4h14v16H5zM5 9h14M9 2v4M15 2v4'],'선물하고 불러요',['gift','숲 선물','상장, 이름표, 책갈피, 스티커','M4 10h16v10H4zM3 6h18v4H3zM12 6v14M12 6C8 6 7 2 10 2c2 0 2 4 2 4s0-4 2-4c3 0 2 4-2 4'],['ml','편지 꾸러미','카드와 스티커를 봉투에 담아요','M3 6h18v13H3zM3 7l9 7 9-7'],['inv','계절 초대장','내가 본 숲으로 만들어요','M4 9l8-6 8 6v11H4zM4 9l8 6 8-6'],'잃어버리지 않게 간직해요',['keep','기록 보관함','파일로 간직하고 다시 불러와요','M4 7h16v13H4zM3 4h18v3H3zM10 11h4'],['drv','드라이브에 저장','내 코드를 넣으면 내 폴더에 모여요','M7 18a4 4 0 010-8 6 6 0 0111-1 4.500 4.500 0 010 9zM12 19v-7M9 14l3-3 3 3']]]];
/* 도움 영상: claude.ai 안에서는 학생용 주소의 영상을 새 창으로 연다 */
const helpA=(k,c='btn')=>`<a class="${c}" href="${window.claude?'https://80gina.github.io/four-seasons-art/help/':'help/'}${k?'#'+k:''}"${window.claude?' target="_blank" rel="noopener"':''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18v14H3zM10 9l5 3-5 3z"/></svg>도움 영상</a>`;
function group(i){if(window.Klass&&Klass.on)return shelf();if(i===1)return act('wk');const[n,,,c,L]=GR[i];const cut=[];for(const x of L){if(typeof x==='string')cut.push([x]);else{if(!cut.length)cut.push(['']);cut[cut.length-1].push(x)}}open(`<h2>${n}</h2>${cut.map(([h,...A])=>`${h?`<h3 class="grh">${h}</h3>`:''}<div class="wkh ln">${A.map(([k,t,d,p])=>`<button data-h="${k}"><i style="--c:${c}">${ic(p)}</i><b>${t}</b><small>${k==='keep'&&window.Keep&&Keep.nudge()||d}</small></button>`).join('')}</div>`).join('')}${helpA(['trip','','les','sht'][i],'hvb')}`);q('#sheet').className='sheet wide';q('#sheet').onclick=e=>{const b=e.target.closest('[data-h]');if(!b)return;close();act(b.dataset.h)}}
/* 만들던 작품 셋. 첫 화면을 그릴 때마다 다시 살핀다 */
let rec=[],rs='';
async function recent(){if(!window.Works)return;const N=(await Works.all()).slice(0,3),k=N.map(o=>[o.id,o.at,o.n,o.src.length]).join();if(k===rs)return;rs=k;rec=N;if(mode==='home')shelf()}
function home(el){if(window.Klass&&Klass.on){el.innerHTML=Klass.home();return}recent();const t=st.trip,cont=t&&!t.end&&(t.got.length||kindsSafe()),P=old();
  const te=window.Trail&&Trail.teach;if(window.Trail&&Trail.joining()){el.innerHTML=Trail.who()+Klass.door();return}el.innerHTML=`${window.Trail?Trail.who():''}${te?`<h2>오늘의 수업을 준비해요</h2>${window.Lesson?Lesson.card():''}${Trail.desk()}`:`<h2>숲에서 만난 것이 <br>오늘의 그림이 돼요</h2><p class="tp">다섯 걸음이면 한 작품이 완성돼요.</p>${cont?`<button class="tnext" data-h="cont">이어서 하기<small>${t.step+1}번째 걸음, ${STEP[t.step]}</small></button><button class="tskip" data-h="new">새 탐험 시작하기</button>`:'<button class="tnext" data-h="new">숲 탐험 시작</button>'}${window.Trail?Trail.strip():''}${window.Lesson?Lesson.card():''}${rec.length?`<div class="hrc"><span>만들던 작품</span><div>${rec.map((o,i)=>`<button data-rc="${i}"><img src="${o.src}" alt=""><b>${esc(o.n||Works.KN[o.kind]||'작품')}</b><small>${Works.KN[o.kind]||'작품'}</small></button>`).join('')}</div></div>`:''}<div class="hgr">${GR.map(([n,d,p,c],i)=>`<button data-gr="${i}" ${i===3&&window.Keep&&Keep.nudge()?'class="on"':''}><i style="--c:${c}">${ic(p)}</i><b>${n}</b><small>${i===3&&window.Keep&&Keep.nudge()||d}</small></button>`).join('')}</div>`}${helpA('','hvb')}<div class="tl3" role="group" aria-label="이야기 수준"><span>누구와 하나요?</span>${['초등','중고등','성인'].map((n,i)=>`<button data-lv="${i}" aria-pressed="${st.level===i}">${n}</button>`).join('')}</div>${window.Drive&&Drive.on?`<button class="drh" data-h="drv">${esc(Drive.line())}</button>`:''}${P.length?`<div class="tpast${del?' del':''}"><div class="tph"><span>지난 그림 ${P.length}장</span>${del?`<button data-dall>${del.size===P.length?'모두 풀기':'모두 고르기'}</button><button data-dgo class="go" ${del.size?'':'disabled'}>${del.size?del.size+'장 ':''}지우기</button><button data-dno>그만</button>`:(P.length>12?`<button data-allp>${allP?'접기':'모두 보기'}</button>`:'')+'<button data-dno>골라 지우기</button>'}</div><div class="tpl${allP||del?' all':''}">${(allP||del?P:P.slice(0,12)).map((x,i)=>`<button data-old="${i}" ${del?`aria-pressed="${del.has(x.at)}"`:''}><img loading="lazy" src="${x.th}" alt="">${new Date(x.at).getMonth()+1}월 ${new Date(x.at).getDate()}일</button>`).join('')}</div></div>`:''}`}
const kindsSafe=()=>{try{return kinds()}catch(_){return 0}};

/* ---------- 지난 그림: 새 탐험을 시작해도 앞의 그림은 남는다 ---------- */
const KEY=['wood','hang','tree','crit','critM','critS','tr','leaf','mlf','flat','bark','sp','season','art','trip'];
const old=()=>Past.list();
const store=L=>Past.set(L);/* 뒤쪽 파일까지 다 받으면 진행 중인 수업 차례를 첫 화면에 보인다 */
if(window.appReady)appReady.then(()=>{if(mode==='home'&&(window.Lesson&&Lesson.card()||window.Drive&&Drive.on))shelf()});Past.ready.then(()=>{if(typeof shelf==='function'&&mode==='home')shelf()});
async function archive(L=old()){
  goto('today',st.place);const worth=st.trip?st.trip.got.length||kindsSafe()||st.wood.length||st.hang.length:had||past.length;if(!worth)return store(L);
  render();const th=await Stage.thumb(.7),s=Object.fromEntries(KEY.map(k=>[k,st[k]??null]));
  if(await store([{at:(st.trip&&st.trip.at)||Date.now(),th,s},...L]))return true;say('이 기기에 자리가 없어 지금 그림을 간직할 수 없어요. 먼저 작품으로 저장해 주세요',4500);return false}
function begin(s){past=[];sel=-1;Object.assign(st,s);save()}
let busy=false;
async function start(){if(busy)return;busy=true;try{if(!await archive())return;const n=nowSeason();begin({scene:'today',season:n,art:0,wood:[],hang:[],tree:n>4?{}:fullTree(),crit:{},critM:{},critS:{},tr:{},leaf:'',mlf:'',flat:false,bark:'cherry',sp:'cherry',trip:{at:Date.now(),step:0,got:[],deco:[],done:{}}});had=true;last='';seenN=-1;Stage.home();go('trip');render()}finally{busy=false}}
async function reopen(i){if(busy)return;busy=true;try{const L=old(),x=L.splice(i,1)[0];if(!x||!await archive(L))return;begin({...x.s,scene:'today'});tidyUp();dk='';go('free');render();say('지난 그림을 다시 폈어요. 앞의 그림도 지난 그림에 있어요',3200)}finally{busy=false}}
/* 나의 나무에서 온 그날의 모습을 새 그림으로 편다 */
async function paint(o){if(busy)return;busy=true;try{if(!await archive())return;const big=!!BARK[o.sp],sp=big?o.sp:'cherry';begin({scene:'today',season:o.season,art:0,wood:[],hang:[],tree:o.own||o.season>4?{}:fullTree(),crit:o.crit,critM:{},critS:{},tr:{},leaf:'',mlf:'',flat:false,bark:o.own||sp,sp,trip:null});had=true;Stage.home();dk='';go('free');render();if(!big&&!o.own)plant('tr:'+o.sp);say(o.msg,4200)}finally{busy=false}}
/* 나이 먹는 나무에서 고른 나무를 지금 그림에 심는다 */
function grow(id,s){if(st.scene!=='field'||inSea())goto('today',st.place);st.season=s;dk='';go('free');const L=st.scene==='today'?st.wood:st.field,q=[[-1.25,.5],[1.3,.35]].find(q=>L.every(o=>Math.hypot(o.x-q[0],o.z-q[1])>.8)),y=+id.split('.')[2]||20,z=y<4?.55:y<13?.8:y<50?1.05:1.2;plant(id,undefined,undefined,q?{x:q[0],z:q[1],s:z}:{s:z});say(`${info(id).n}를 심었어요. 눌러서 크기와 자리를 바꿔 보세요`.replace(/([가-힣])를 심/,(m,c)=>c+((c.charCodeAt(0)-44032)%28?'을':'를')+' 심'),3600)}
function free(){dk='';go('free');render();try{if(!localStorage.getItem('sagyeTip')){localStorage.setItem('sagyeTip','1');say('아래 네 칸을 차례로 눌러 보세요. 그림 속 꽃이나 새를 누르면 크기를 바꿀 수 있어요',5000)}}catch(_){}}
function finish(){const t=T();t.end=1;save();const L=finds();open(`<h2>오늘의 탐험을 마쳤어요</h2><p>${L.length?`오늘 만난 것은 ${esc([...new Set(L.map(f=>f.n))].slice(0,8).join(', '))}예요.`.replace(/([가-힣])예요/,(m,c)=>c+((c.charCodeAt(0)-44032)%28?'이에요':'예요')):''}</p><div class="tend">${STEP.map((s,i)=>`<span class="${t.done[i]?'ok':''}"><i>${t.done[i]?ic(I.ok):i+1}</i>${s}</span>`).join('')}</div>${t.done[4]?'':'<p class="sub">작품을 아직 남기지 않았어요. 돌아가서 카드 한 장이라도 만들어 보세요.</p>'}<div class="wrap"><button class="btn main" data-f="new">새 탐험 시작</button><button class="btn" data-f="free">이 그림 더 꾸미기</button><button class="btn" data-f="home">처음 화면으로</button></div>`);
  q('#sheet').onclick=e=>{const b=e.target.closest('[data-f]');if(!b)return;close();({new:start,free,home:()=>go('home')})[b.dataset.f]()}}

/* ---------- 누르기 ---------- */
const act=k=>{if(window.Klass&&!Klass.can(k))return;Works.from(null);return acts1(k)},by3=()=>Works.from(()=>group(3)),acts1=k=>({kl(){drop();Klass.enter()},klt(){drop();Klass.teach()},ws(){drop();Wash.open()},tr(){drop();Wood3.open()},box(){drop();free();Box.garden()},br(){drop();Birds.open()},ms(){drop();Masters.list()},pp(){drop();Papers2.open();by3()},fd(){drop();FoldBook.open(()=>group(3))},pf(){drop();Scent.open()},wo(){drop();Woods.open()},kit(){drop();Kit.open();by3()},tn(){drop();Toon.open()},ow(){drop();Owl.open()},md(){drop();Meadow.open()},mf(){drop();Atelier.open()},trl(){drop();Trail.hub('seal')},voi(){drop();Trail.voice()},qrs(){drop();Trail.qrs()},drv(){drop();Drive.hub()},rd(){drop();Riddle.hub()},gift(){drop();Gift.hub()},cal(){drop();Cal.hub()},snd(){drop();Listen.open()},bg(){drop();Bingo.open()},shw(){drop();Show.hub()},les(){drop();Lesson.hub()},new:start,sheet(){drop();Sheets.hub()},inv(){drop();Invite.hub()},keep(){drop();Keep.hub()},mine(){drop();MyTree.hub()},pg(){Play.open('grow','home')},pd(){Play.open('door','home')},ps(){Play.open('seed','home')},pc(){Class.open()},pm(){Meet.open()},wk(){drop();Works.hub()},rl(){drop();Reel.open()},wd(){drop();Word.open()},mo(){drop();Month.open()},lc(){drop();Lens.open()},at(){drop();Atlas.open()},rn(){drop();Dash.open()},ml(){drop();Parcel.open();by3()},mk(){drop();Wash.open(null,'ink')},hj(){drop();Hanji.open()},wy(){drop();Wash.open(null,'way')},cont:()=>{goto('today',st.place);seenN=-1;go('trip');render()},free,sea(){drop();if(!inSea())goto('field','sea');free();shelf();render();say('바닷속에 왔어요. 산호를 심고 물고기를 불러 봐요',3400)},bud(){drop();if(!treeish()){goto('today',st.place);render()}Buds.hub()}})[k]();
q('#shelf').addEventListener('pointerdown',e=>{const b=mode==='trip'&&e.target.closest('[data-ti]');if(!b)return;const k=b.dataset.tk,id=b.dataset.ti;pull(e,b,k==='crit'?{c:id}:{id},`<img src="${k==='crit'?Stage.icon(id):srcOf(k,id)}" alt="">`,96)});
q('#shelf').addEventListener('click',e=>{if(mode==='free'||playing)return;const a=s=>e.target.closest(`[data-${s}]`);let b;
  if(b=a('h'))return act(b.dataset.h);if(b=a('gr'))return group(+b.dataset.gr);if(b=a('rc')){drop();return Works.again(rec[+b.dataset.rc])}
  if(b=a('who'))return Trail.set(+b.dataset.who);if(b=a('lv')){st.level=+b.dataset.lv;save();return shelf()}
  if(a('allp')){allP=!allP;return shelf()}if(a('dno')){del=del?null:new Set();return shelf()}
  if(a('dall')){const P=old();del=del.size===P.length?new Set():new Set(P.map(x=>x.at));return shelf()}
  if(a('dgo'))return erase();
  if(b=a('old')){if(!del)return reopen(+b.dataset.old);const x=old()[+b.dataset.old];if(!x)return;del.has(x.at)?del.delete(x.at):del.add(x.at);const k=q('#shelf').scrollTop;shelf();return void(q('#shelf').scrollTop=k)}
  if(mode!=='trip')return;const t=T();
  if(a('help')){const h=HELP[t.step];return open(`<h2>${STEP[t.step]}, 이렇게 이끌어요</h2><p class="sub">${h[0]}</p><p><b>이렇게 말해 보세요</b><br>${h[1]}</p><p>${h[2]}</p>`)}
  if(a('fillall'))return fillAll();
  if(b=a('find'))return pick(b.dataset.find);
  if((b=a('ti'))&&e.detail===0)return put(b.dataset.tk==='crit'?{c:b.dataset.ti}:{id:b.dataset.ti});
  if(b=a('guess'))return guess(b.dataset.guess);if(a('again'))return guess(t.guess);
  if(b=a('sea')){st.season=+b.dataset.sea;render();return shelf()}
  if(b=a('card')){if(b.classList.contains('up'))return;q('#shelf').querySelectorAll('.td button').forEach(x=>x.disabled=true);b.classList.add('up');change(()=>{st.art=+b.dataset.card});t.drawn=true;save();return setTimeout(()=>{if(on()&&T().step===3)shelf()},1500)}
  if(a('redraw')){deal();return shelf()}
  if(a('allart'))return artSheet();
  if(b=a('mk')){const k=b.dataset.mk;if(k==='film')return drop(),Film.make({...fo,type:'pic',sn:'now',ratio:'view',art:st.art,len:20});made();return k==='card'?card():diary()}
  if(a('more'))return keep();
  if(b=a('next')){if(t.step===4)return finish();if(!b.matches('.tskip')){t.done[t.step]=1;t.stamp=t.step}return move(t.step+1)}});
q('#path').addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(b)move(+b.dataset.s)});
q('#homeBtn').addEventListener('click',()=>{if(mode==='home'||playing||(window.Film&&Film.on))return;go('home')});

/* 탐험에서는 고른 것에 꼭 필요한 다섯 가지만 */
function pill(){const P=q('#pill'),o=it(sel);P.className='pill'+(isC(sel)?' cri':'')+(o?' two2':'');P.hidden=!o||mode==='home';if(o)P.innerHTML=`<div class="r"><button data-a="less" aria-label="작게">${isTree(sel)?'−':'작게'}</button><button data-a="more" aria-label="크게">${isTree(sel)?'+':'크게'}</button><button data-a="why" class="go alt">궁금해요</button>${isTree(sel)&&!noLeaf(sel)?`<button data-a="full" class="go">${isFull(sel)?'잎 떼기':'전체 달기'}</button>`:''}${isTP(sel)&&canGrove(info(o.id))?`<button data-a="grove">${info(o.id).many?'한 그루':'군락'}</button>`:''}${sel===5000?'':`<button data-a="rm" aria-label="빼기">${ic(I.trash)}</button>`}<button data-a="done" aria-label="고르기 끝">${ic(I.ok)}</button></div>`}
return{act,group,GR,helpA,paint,grow,free,get mode(){return mode},get trip(){return mode==='trip'},shelf:draw,pill,got,deco,meet,addCrit:c=>addCrit(c,true),made,since:()=>on()?T().at:0,boot(h){had=h;document.body.dataset.mode=mode;if(st.trip)st.trip.deco=st.trip.deco||[]}}})();
