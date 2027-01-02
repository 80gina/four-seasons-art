/* 메뉴와 화면 넓히기: 오른쪽 위 ☰ 하나에 도움 영상, 음악, 크게 보기, 다른 활동을 모은다.
   숲 그림판에는 위아래로 옮기기, 다 보이게 맞추기, 끌어서 여러 개 고르기를 더한다 */
window.Menu=(()=>{
const $=s=>document.querySelector(s),D=document.body,vis=e=>e&&!e.hidden&&e.isConnected,svg=p=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`;
const P={menu:'M4 7h16M4 12h16M4 17h16',up:'M6 14l6-6 6 6',dn:'M6 10l6 6 6-6',all:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',pick:'M4 4h3M10 4h4M17 4h3v3M20 10v4M20 17v3h-3M14 20h-4M7 20H4v-3M4 14v-4M4 7V4M9 12l2 2 4-4',play:'M3 5h18v14H3zM10 9l5 3-5 3z',mus:'M9 18V6l10-2v11M9 18a2.500 2.500 0 11-5 0 2.500 2.500 0 015 0M19 15a2.500 2.500 0 11-5 0 2.500 2.500 0 015 0',home:'M4 11l8-7 8 7M6 10v10h12V10',big:'M4 4h16v16H4zM4 15h16M9 11l3-3 3 3',sml:'M4 4h16v16H4zM4 15h16M9 8l3 3 3-3',full:'M8 3H3v5M16 3h5v5M21 16v5h-5M3 16v5h5',x:'M6 6l12 12M18 6L6 18'};
const app=$('.app'),stage=$('#stage'),gl=$('#gl');
/* ---------- 지금 맨 앞에 있는 화면 ---------- */
const top=()=>$('#rdl')||$('#cls')||$('#play')||$('#mkr')||app;
const room=()=>{const t=top();return t.id==='mkr'?t:null};
function bar(t){return t===app?$('.app header'):t.querySelector('.mkt span,.ptop')}
function put(){const t=top(),b=bar(t);if(b&&!b.querySelector('.mnb')){const m=document.createElement('button');m.type='button';m.className='mnb';m.setAttribute('aria-label','메뉴 열기');m.setAttribute('aria-haspopup','dialog');m.innerHTML=svg(P.menu);m.onclick=e=>{e.stopPropagation();show()};b.append(m)}
  const over=vis($('#veil'))||vis($('#edit'))||$('#film')||$('#ivw')||$('#shw')||$('#hvp');D.classList.toggle('mnu',!!b&&!over);stage.classList.toggle('vw',t===app&&Trip.mode!=='home')}
let q=0;let wasT=null,wasM='';const turn=()=>{const t=top(),m=D.dataset.mode;if(t!==wasT||m!==wasM){wasT=t;wasM=m;if(D.classList.contains('big'))big(false);shut()}};
const soon=()=>{if(!q){q=1;requestAnimationFrame(()=>{q=0;turn();put()})}};
new MutationObserver(soon).observe(D,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','data-mode']});

/* ---------- 메뉴 ---------- */
let box=null,back=null;
function shut(){if(!box)return;box.remove();box=null;if(back&&back.isConnected)back.focus({preventScroll:true})}
const nap=t=>new Promise(r=>setTimeout(r,t));
/* 만들던 것을 저장하고 나간 뒤 다른 활동으로 */
async function leave(){drop();const r=room();if(r){const b=r.querySelector('[data-q=back]');for(let i=0;i<3&&room();i++){const c=room().querySelector('[data-q=back]');if(c)c.click();await nap(260)}for(let i=0;i<12&&!vis($('#veil'));i++)await nap(60);if(vis($('#veil')))close();return!room()}return true}
async function to(i){if(!await leave())return say('지금 하던 것을 먼저 마쳐 주세요');if(Trip.mode!=='home')$('#homeBtn').click();await nap(60);if(i>=0)Trip.group(i)}
function show(){if(box)return;back=document.activeElement;const t=top(),free=t===app&&Trip.mode!=='home',can=t===app||!!t.querySelector('.mkb2'),B=D.classList.contains('big'),key=window.Tips&&Tips.key,T=(k,p,n)=>`<button data-m="${k}">${svg(p)}<span>${n}</span></button>`;
  const fs=document.documentElement.requestFullscreen&&document.fullscreenEnabled;
  box=document.createElement('div');box.id='mnp';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','메뉴');
  box.innerHTML=`<div class="mnw"><div class="mnh"><b>메뉴</b><button data-m="x" aria-label="메뉴 닫기">${svg(P.x)}</button></div><div class="mng">${key?T('tip',P.play,'도움 영상'):''}${window.Bgm?T('mus',P.mus,'음악'):''}${can?T('big',B?P.sml:P.big,B?'도구 보이기':'그림 크게 보기'):''}${fs?T('full',P.full,document.fullscreenElement?'전체 화면 끄기':'전체 화면'):''}${free?T('fit',P.all,'그림 다 보이게')+T('pick',P.pick,'골라서 지우기'):''}</div>${t===app||t.id==='mkr'?`<h3>${window.Klass&&Klass.on?'돌아가기':'다른 활동으로'}</h3><div class="mnl">${(window.Klass&&Klass.on?[]:Trip.GR).map(([n,d,p,c],i)=>`<button data-g="${i}"><i style="--c:${c}">${svg(p)}</i><span><b>${n}</b><small>${d}</small></span></button>`).join('')}<button data-g="-1"><i style="--c:#ece3d2">${svg(P.home)}</i><span><b>${window.Klass&&Klass.on?'내 수업 화면':'처음 화면'}</b><small>만들던 것은 저장돼요</small></span></button></div>`:''}</div>`;
  D.append(box);box.querySelector('[data-m]').focus({preventScroll:true});
  box.onclick=e=>{const m=e.target.closest('[data-m]'),g=e.target.closest('[data-g]');if(e.target===box)return shut();if(g){shut();return void to(+g.dataset.g)}if(!m)return;const k=m.dataset.m;shut();({x(){},tip:()=>Tips.show(key),mus:()=>Bgm.show(),big:()=>big(),full(){const d=document;(d.fullscreenElement?d.exitFullscreen():d.documentElement.requestFullscreen()).catch(()=>say('이 기기에서는 전체 화면을 켤 수 없어요'))},fit:()=>fit(1),pick:()=>pick()})[k]()}}
addEventListener('keydown',e=>{if(!box)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();shut()}else if(e.key==='Tab'){const L=[...box.querySelectorAll('button')],i=L.indexOf(document.activeElement);if(e.shiftKey?i<=0:i===L.length-1){e.preventDefault();L[e.shiftKey?L.length-1:0].focus()}}},true);

/* ---------- 그림 크게 보기 ---------- */
function big(on=!D.classList.contains('big')){D.classList.toggle('big',on);app.style.removeProperty('--sh');app.classList.remove('dragd');grab.setAttribute('aria-expanded',!on);grab.setAttribute('aria-label',on?'도구 보이기':'그림 크게 보기');dispatchEvent(new Event('resize'));if(on)say('그림을 크게 펼쳤어요. 손잡이나 메뉴에서 도구를 다시 꺼내요',2600)}
/* 그림판 아래 손잡이: 누르면 접히고, 위아래로 끌면 도구 칸의 높이가 바뀐다 */
const grab=document.createElement('button');grab.id='grb';grab.type='button';grab.setAttribute('aria-label','그림 크게 보기');grab.setAttribute('aria-expanded','true');stage.append(grab);
const side=()=>getComputedStyle(app).gridTemplateColumns.split(' ').length>1;
let gd=null;grab.onpointerdown=e=>{e.stopPropagation();try{grab.setPointerCapture(e.pointerId)}catch(_){}const s=$('#shelf'),B=D.classList.contains('big');if(B)D.classList.remove('big');const mx=[...s.children].reduce((a,c)=>a+Math.max(c.offsetHeight,c.scrollHeight)+4,24);if(B)D.classList.add('big');gd={y:e.clientY,h:B?0:s.offsetHeight,mx,m:0}};
grab.onpointermove=e=>{if(!gd||side())return;const d=gd.y-e.clientY;if(!gd.m&&Math.abs(d)<7)return;gd.m=1;const h=Math.max(0,Math.min(innerHeight*.66,gd.mx,gd.h+d));D.classList.toggle('big',h<46);app.classList.toggle('dragd',h>=46);app.style.setProperty('--sh',Math.round(h)+'px')};
grab.onpointerup=grab.onpointercancel=()=>{if(!gd)return;const m=gd.m;gd=null;if(m){grab.dataset.m=1;grab.setAttribute('aria-expanded',!D.classList.contains('big'))}};
grab.onclick=e=>{e.stopPropagation();if(grab.dataset.m){delete grab.dataset.m;return}big()};

/* ---------- 위아래로 옮기기와 다 보이게 ---------- */
const view=document.createElement('div');view.id='vwc';view.setAttribute('role','group');view.setAttribute('aria-label','그림 움직이기');view.innerHTML=`<button data-v="1" aria-label="위쪽 보기">${svg(P.up)}</button><button data-v="0" aria-label="그림 다 보이게">${svg(P.all)}</button><button data-v="-1" aria-label="아래쪽 보기">${svg(P.dn)}</button>`;stage.append(view);
let hold=0;const halt=()=>{cancelAnimationFrame(hold);hold=0};
view.addEventListener('pointerdown',e=>{e.stopPropagation();const b=e.target.closest('[data-v]'),v=b&&+b.dataset.v;if(!v)return;halt();let l=performance.now();const go=n=>{const d=Math.min(40,n-l);l=n;Stage.pan(0,v*d*.28);hold=requestAnimationFrame(go)};Stage.pan(0,v*14);hold=requestAnimationFrame(go)});
for(const k of['pointerup','pointercancel','blur'])addEventListener(k,halt);
view.onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;if(b.dataset.v==='0')return fit(1);/* 자판으로 눌렀을 때 */if(e.detail===0)Stage.pan(0,+b.dataset.v*50)};
const ids=()=>{const L=[];const A=st.scene==='today'?st.wood:st.scene==='tree'?[]:st[st.scene];if(Array.isArray(A))A.forEach((_,i)=>L.push(i));if(treeish())for(const k in st.tree||{})if(st.tree[k])L.push(+k+(st.scene==='today'?1000:0));(st.hang||[]).forEach((_,i)=>L.push(2000+i));return L};
const edge=L=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const i of L){const q=Stage.box(i);if(!q)continue;const s=Math.abs(Math.sin(q.a||0)),k=Math.abs(Math.cos(q.a||0)),w=(q.w*k+q.h*s)/2,h=(q.w*s+q.h*k)/2;a=Math.min(a,q.x-w);b=Math.max(b,q.x+w);c=Math.min(c,q.y-h);d=Math.max(d,q.y+h)}return b<a?null:[a,c,b,d]};
/* 심은 것이 모두 들어오게 뒤로 물러난다. 이미 다 보이면 처음 자리 그대로 둔다 */
function fit(tell){if(window.No3D||!Stage.box)return;Stage.home();const L=ids();if(treeish())L.push(5000);const W=gl.clientWidth,H=gl.clientHeight;if(!L.length||W<50||H<50)return;const p=$('#pill'),pd=Math.min(14,H*.06),pl=stage.classList.contains('vw')?58:pd,t=pd,b=H-pd-(vis(p)&&p.offsetHeight?Math.min(p.offsetHeight+16,H*.3):0);
  for(let i=0;i<4;i++){const e=edge(L);if(!e)return;const z=Math.min(1,(W-pd-pl)/(e[2]-e[0]),(b-t)/(e[3]-e[1]));const out=e[0]<pl-1||e[2]>W-pd+1||e[1]<t-1||e[3]>b+1;if(!out)break;if(z<.995)Stage.zoom(z*.99,W/2,H/2);const f=edge(L);let dx=0,dy=0;if(f[0]<pl)dx=pl-f[0];else if(f[2]>W-pd)dx=W-pd-f[2];if(f[1]<t)dy=t-f[1];else if(f[3]>b)dy=b-f[3];if(dx||dy)Stage.pan(dx,dy)}
  drawBox();if(tell)say('심은 그림이 모두 보이게 맞췄어요',1500)}
/* 첫 화면은 언제나, 꾸미기 화면은 들어올 때 한 번 맞춘다 */
let mine1='',ft=0;const auto=()=>{clearTimeout(ft);ft=setTimeout(()=>{if(playing||top()!==app||sel!==-1)return;const k=Trip.mode+st.scene+(Trip.mode==='home'?gl.clientWidth+'x'+gl.clientHeight:'');if(k===mine1&&Trip.mode!=='home')return;mine1=k;fit()},140)};
const B0=Stage.build;Stage.build=function(...a){const r=B0.apply(this,a);auto();return r};
new ResizeObserver(()=>{if(Trip.mode==='home')auto()}).observe(stage);new MutationObserver(auto).observe(D,{attributes:true,attributeFilter:['data-mode']});

/* ---------- 끌어서 여러 개 고르기 ---------- */
let pk=null;const S=new Set(),/* 나무에 본디 핀 꽃과 겨울눈은 빼고, 내가 놓은 것만 */all=()=>[...ids().filter(i=>!isBud(i)),...Stage.critIds()];
const bt=document.createElement('button');bt.id='pkb';bt.type='button';bt.className='chip';bt.innerHTML=svg(P.pick)+'골라서 지우기';bt.onclick=()=>pick();stage.append(bt);
function pick(){if(pk)return end();if(!all().length)return say('아직 놓은 그림이 없어요');drop();pk=document.createElement('div');pk.id='pk';pk.innerHTML='<div class="pkl"></div><i class="pkr" hidden></i><div class="pkt" role="group" aria-label="고른 그림"></div>';stage.append(pk);D.classList.add('pkn');S.clear();Stage.hold(true);tools();marks();say('빈 곳에서 끌어 네모로 감싸거나, 하나씩 눌러 골라요',3600)}
function end(){if(!pk)return;pk.remove();pk=null;S.clear();D.classList.remove('pkn');Stage.hold(false)}
function tools(){const n=S.size;pk.querySelector('.pkt').innerHTML=`<b role="status">${n?`${n}개 골랐어요`:'지울 그림을 골라요'}</b><button data-k="all">${n&&n===all().length?'모두 풀기':'모두 고르기'}</button><button data-k="rm" class="go" ${n?'':'disabled'}>지우기</button><button data-k="x" class="alt">닫기</button>`}
function marks(){if(!pk)return;const A=all();for(const i of[...S])if(!A.includes(i))S.delete(i);pk.querySelector('.pkl').innerHTML=[...S].map(i=>{const b=Stage.box(i);if(!b)return'';const w=Math.max(34,b.w)+8,h=Math.max(34,b.h)+8;return`<i style="width:${w}px;height:${h}px;transform:translate(${b.x-w/2}px,${b.y-h/2}px) rotate(${b.a||0}rad)"></i>`}).join('')}
const at=e=>{const r=stage.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};let dr=null;
stage.addEventListener('pointerdown',e=>{if(!pk||!pk.contains(e.target)||e.target.closest('.pkt'))return;e.stopPropagation();if(dr)return;const[x,y]=at(e),h=Stage.hits(x,y).find(i=>i!==5000&&all().includes(i));try{pk.setPointerCapture(e.pointerId)}catch(_){}dr={id:e.pointerId,x,y,h,m:0,was:[...S],mv:h!==undefined&&S.has(h)?1:0};if(dr.mv)dr.A=[...S].map(i=>[i,Stage.anchor(i)]).filter(q=>q[1])});
stage.addEventListener('pointermove',e=>{if(!dr||e.pointerId!==dr.id||!pk)return;const[x,y]=at(e);if(!dr.m&&Math.hypot(x-dr.x,y-dr.y)<7)return;if(!dr.m){dr.m=1;if(dr.mv)past.push(snap())}
  if(dr.mv){for(const[i,a]of dr.A){const s0=sel;sel=i;moveTo(i,a[0]+x-dr.x,a[1]+y-dr.y);apply();sel=s0}marks();return}
  const X=Math.min(x,dr.x),Y=Math.min(y,dr.y),w=Math.abs(x-dr.x),h=Math.abs(y-dr.y),r=pk.querySelector('.pkr');r.hidden=false;r.style.cssText=`left:${X}px;top:${Y}px;width:${w}px;height:${h}px`;S.clear();dr.was.forEach(i=>S.add(i));for(const i of all()){const b=Stage.box(i);if(b&&b.x>X&&b.x<X+w&&b.y>Y&&b.y<Y+h)S.add(i)}marks();tools()});
const drOff=e=>{if(!dr||e.pointerId!==dr.id)return;const d=dr;dr=null;if(!pk)return;pk.querySelector('.pkr').hidden=true;if(!d.m&&d.h!==undefined){if(S.has(d.h))S.delete(d.h);else S.add(d.h)}if(d.m&&d.mv)save();marks();tools()};stage.addEventListener('pointerup',drOff);stage.addEventListener('pointercancel',drOff);
/* 한꺼번에 지운다. 되돌리기 한 번이면 모두 돌아온다 */
function wipe(){const L=[...S],n=L.length;if(!n)return;past.push(snap());if(past.length>50)past.shift();
  const C=L.filter(isC).sort((a,b)=>+b.split('#')[1]-+a.split('#')[1]),N=L.filter(i=>!isC(i)),H=new Set(N.filter(i=>i>=2000).map(i=>i-2000)),F=new Set(N.filter(i=>i<2000));
  const now=C.length?{...Stage.critNow()}:null;for(const i of C){const[k,m]=i.split('#'),M={};now[k]=(+now[k]||1)-1;if(!now[k])delete now[k];for(const q in st.critM){const[a,b]=q.split('#');if(a!==k||+b<+m)M[q]=st.critM[q];else if(+b>+m)M[k+'#'+(b-1)]=st.critM[q]}Stage.dropCrit(i);st.critM=M}if(now)st.crit=now;
  if(H.size)st.hang=st.hang.filter((_,i)=>!H.has(i));if(F.size){const k=st.scene==='today'?'wood':st.scene;st[k]=st[k].filter((_,i)=>!F.has(i))}
  S.clear();render();shelf();save();say(`그림 ${n}개를 지웠어요. 되돌리기를 누르면 모두 돌아와요`,3200);if(!all().length)return end();marks();tools()}
stage.addEventListener('click',e=>{const b=pk&&e.target.closest('.pkt [data-k]');if(!b)return;e.stopPropagation();const k=b.dataset.k;if(k==='x')return end();if(k==='rm')return wipe();const A=all();if(S.size===A.length)S.clear();else A.forEach(i=>S.add(i));marks();tools()});
/* 되돌리기를 누르거나 화면이 바뀌면 표시도 맞춘다 */
$('#undo').addEventListener('click',()=>pk&&setTimeout(()=>{marks();tools()},30));new MutationObserver(()=>{if(pk&&Trip.mode==='home')end()}).observe(D,{attributes:true,attributeFilter:['data-mode']});let sc=st.scene;const tick=()=>{if(pk){if(sc!==st.scene||playing)end();else if([...S].some(isC)||pk.dataset.v!==JSON.stringify(Stage.view)){pk.dataset.v=JSON.stringify(Stage.view);marks()}}sc=st.scene;setTimeout(tick,120)};tick();
put();auto();
return{show,shut,big,fit,pick,end,get picks(){return[...S]},get open(){return!!box}}})();
