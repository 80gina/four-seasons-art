/* 숲 그림책: 작업실에서 그린 친구가 주인공. 내 숲의 사계절을 지나며 한 쪽에 한 줄씩 쓴다.
   여덟 쪽(표지, 주인공, 봄, 여름, 가을, 겨울, 맺음, 뒤표지)이라 A4 한 장을 접으면 작은 책이 된다. */
window.Book=(function(){
const{cl,mk,img}=Works,W=840,H=1192,B='"Gowun Batang","Batang",serif',D='"Gowun Dodum","Malgun Gothic",sans-serif',INK='#3f372f',SOFT='#6f6559',ROSE='#a3485f',$=s=>document.querySelector(s);
const NM=['표지','주인공','봄','여름','가을','겨울','맺음','뒤표지'],SN=[0,-1,0,2,4,6,1,-1],TINT=['','#f3e2d6','#f6e6e4','#e4ecd8','#f3e3cc','#e3e9ee','#f5ecd2','#e9e2d0'];
const HINT=['','어떤 친구인가요? 무엇을 좋아하나요?','봄 숲에서 무엇을 만났나요? 예) 나비를 보고 손을 흔들었어요','여름 숲에서는 어떤 소리가 났나요? 예) 비가 와서 깡충 뛰었어요','가을 숲에서 무엇을 주웠나요? 예) 낙엽이 떨어져서 춤을 췄어요','겨울 숲에서는 어떻게 지냈나요? 예) 눈이 펑펑 와서 잠이 들었어요','친구의 이야기는 어떻게 끝날까요? 예) 다시 봄이 오면 만나요',''];
const POSE=[['','글대로'],['idle','서 있기'],['walk','걷기'],['run','달리기'],['jump','깡충'],['wave','인사'],['dance','춤추기'],['look','둘러보기'],['fly','날기'],['sing','노래'],['eat','먹기'],['sit','앉기'],['sleep','잠자기']];
const DEF=['wave','wave','look','jump','dance','walk','wave','sleep'],AT=[[.5,.93,.5],[.5,.78,.62],[.27,.92,.4],[.72,.92,.4],[.28,.93,.4],[.71,.92,.4],[.5,.93,.42],[.5,.52,.34]];
const PIC=[['bg/p-woods.jpg','숲'],['bg/p-stream.jpg','냇가'],['bg/p-pond.jpg','연못'],['bg/none.jpg','들판'],['bg/i-3.jpg','겨울']];
let b=null,A=null,I=[],P=0,cv=null,cx=null,raf=0,t0=0,read=false,flip=null,drag=null,saveT=0,dirty=false,lastD=0;

/* ---------- 글에서 움직임과 날씨 읽기. 나비나 꽃이 하는 일은 주인공이 따라 하지 않는다 ---------- */
const OK=new Set(POSE.map(p=>p[0]).filter(Boolean)),AL={come:'walk',leave:'walk',swim:'swim'};
function act(i){const p=b.p[i],L=Works.read(p.t||''),sky={};let k='';for(const e of L){if(Works.SKYS.includes(e.do)){sky[e.do]=1;continue}const d=AL[e.do]||e.do;/* 「나비를 보고 손을 흔들었어요」는 마지막 움직임을 따른다 */if(!(e.w&&['fly','bird','fish','rabbit'].includes(e.who))&&(OK.has(d)||d==='swim'))k=d}return{k:p.k||k||DEF[i],sky}}

/* ---------- 내 숲을 그 계절로 잠깐 바꾸어 그린다. 지금 그림은 그대로 되돌린다 ---------- */
const S4=[0,1,1,1,2,2,3];
/* 내 나무는 벚나무 꽃을 다는 대신 그 나무의 모양 그대로 네 계절을 난다 */
async function trees(L){const m=mine[st.bark];if(!m||m.kind!=='tree')return null;const e=m.work?((await Works.all()).find(w=>w.id===m.work)||{}).ex:null,U=[...new Set(L.map(s=>S4[s]))],T={};let C=null;try{C=await Wood3.year(m,e,U)}catch(x){console.error(x)}if(!C)return null;
  U.forEach((s,i)=>{const c=C[i],q=readTree(c),ever=e?(Wood3.SP[e.sp]||{}).ever||e.leaf:0;T[s]={...m,id:m.id+'y'+s+Date.now().toString(36),src:c.toDataURL('image/png'),ar:c.width/c.height,nodes:q.nodes,tk:q.tk,snow:q.snow,bare:s===3&&!ever?1:0,b:[0,0,1,1],d3:1}});return T}
async function forest(L){const Y=await trees(L),s0=JSON.stringify(st),o=[];Film.swap=1;sel=-1;if(Y)Object.values(Y).forEach(m=>{mine[m.id]=m});
  try{for(const sn of L){const s=JSON.parse(s0),win=sn===6,own=mine[s.bark],C={};Object.entries(s.crit||{}).forEach(([k,v])=>{if(+v>0&&!(mine[k]&&mine[k].char)&&(!win||isBirdK(k)||mine[k]&&mine[k].bird))C[k]=Math.min(2,v)});
    Object.assign(st,s,{scene:'today',place:s.place==='sea'?'field':s.place,season:sn,crit:Object.keys(C).length?C:null,critM:{},/* 견본 꽃 사진은 빼고 직접 찍은 것만 넣는다. 책은 인쇄해 나누어 줄 수 있어서 */wood:s.wood.filter(x=>/^[tg]r:/.test(x.id)||!win&&mine[x.id]),tree:win||own&&own.kind==='tree'?{}:Object.keys(s.tree||{}).length?s.tree:fullTree(),flat:false,...(Y?{bark:Y[S4[sn]].id,hang:s.season===sn?s.hang:[]}:{})});
    Stage.build(st,info);await Stage.ready();await new Promise(r=>setTimeout(r,60));if(Stage.settle)Stage.settle();const c=await Stage.artShot(ART[st.art].k,900,950);o.push(c.toDataURL('image/jpeg',.86))}}
  finally{const s=JSON.parse(s0);for(const k in st)if(!(k in s))delete st[k];Object.assign(st,s);if(Y)Object.values(Y).forEach(m=>{delete mine[m.id]});Film.swap=0;Stage.build(st,info)}
  return o}

/* ---------- 한 쪽 그리기 ---------- */
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function wrap(g,t,w){const o=[];for(const l of String(t).split('\n')){let s='';for(const q of l.split(' ')){const n=s?s+' '+q:q;if(g.measureText(n).width<=w){s=n;continue}if(s)o.push(s);s=q;while(g.measureText(s).width>w){let i=s.length;while(i>1&&g.measureText(s.slice(0,i)).width>w)i--;o.push(s.slice(0,i));s=s.slice(i)}}o.push(s)}return o}
function words(g,t,x,y,w,h,z,o={}){let L,k=z;do{g.font=`${o.b||400} ${k}px ${o.f||B}`;L=wrap(g,t,w);k-=2}while(L.length*(k+2)*1.5>h&&k>20);k+=2;/* 한 낱말만 다음 줄에 남지 않게 줄 길이를 고르게 */if(L.length>1&&!String(t).includes('\n'))for(let v=w*.95;v>w*.45;v-=w*.05){const N=wrap(g,t,v);if(N.length>L.length)break;L=N}g.fillStyle=o.c||INK;g.textAlign='center';g.textBaseline='middle';const s=k*1.5,y0=y+(h-L.length*s)/2+s/2;L.forEach((l,i)=>g.fillText(l,x,y0+i*s));g.textBaseline='alphabetic'}
const cover=(g,i,x,y,w,h)=>{const z=Math.max(w/i.width,h/i.height),a=w/z,c=h/z;g.drawImage(i,(i.width-a)/2,(i.height-c)*.6,a,c,x,y,w,h)};
const box=i=>i===0?[0,0,W,H]:i===1||i===7?[0,0,W,H]:[40,40,W-80,800];
function hero(g,i,t){const p=b.p[i],[x,y,w,h]=box(i),a=act(i);A.paint(g,x+p.x*w,y+p.y*h,p.s*w*1.1,a.k,t);return a}
function page(g,i,t){const p=b.p[i];g.save();g.fillStyle='#fffdf6';g.fillRect(0,0,W,H);
  if(i===0){if(I[0])cover(g,I[0],0,0,W,H);const q=g.createLinearGradient(0,0,0,420);q.addColorStop(0,'rgba(255,251,240,.93)');q.addColorStop(.7,'rgba(255,251,240,.72)');q.addColorStop(1,'rgba(255,251,240,0)');g.fillStyle=q;g.fillRect(0,0,W,420);const a=hero(g,0,t);
    words(g,b.title||(read?'숲 그림책':'제목을 지어 주세요'),W/2,70,W-120,210,76,{b:700,c:b.title||read?INK:'#857a6d'});if(b.who){g.font=`400 32px ${D}`;const w=g.measureText('글·그림 '+b.who).width+48;g.fillStyle='rgba(255,253,246,.9)';rr(g,W/2-w/2,H-84,w,54,27);g.fill();g.fillStyle=INK;g.textAlign='center';g.fillText('글·그림 '+b.who,W/2,H-46)}}
  else if(i===1){g.fillStyle=TINT[1];g.beginPath();g.ellipse(W/2,560,330,330,0,0,7);g.fill();words(g,b.name,W/2,60,W-120,130,60,{b:700});hero(g,1,t);text(g,1,968,170)}
  else if(i===7){g.fillStyle=TINT[7];g.fillRect(0,0,W,H);g.fillStyle='#fffdf6';g.beginPath();g.ellipse(W/2,470,250,250,0,0,7);g.fill();hero(g,7,t);const d=new Date(b.at);words(g,b.title||'숲 그림책',W/2,790,W-160,90,40,{b:700});words(g,[b.who&&'글·그림 '+b.who,`${d.getFullYear()}년 ${d.getMonth()+1}월 ${d.getDate()}일`].filter(Boolean).join('\n'),W/2,890,W-160,120,30,{f:D,c:SOFT});words(g,'사계절 화첩에서 만든 숲 그림책',W/2,1090,W-160,50,25,{f:D,c:SOFT})}
  else{const[x,y,w,h]=box(i);g.save();rr(g,x,y,w,h,22);g.clip();if(I[i])cover(g,I[i],x,y,w,h);else{g.fillStyle=TINT[i];g.fillRect(x,y,w,h)}const a=hero(g,i,t);g.translate(x,y);Works.sky(g,w,h,t,a.sky);g.restore();text(g,i,862,256);g.fillStyle='#a3978a';g.font=`400 24px ${D}`;g.textAlign='center';g.fillText(String(i),W/2,H-30)}
  g.restore()}
function text(g,i,y,h){const t=b.p[i].t.trim();if(t)words(g,t,W/2,y,W-140,h,46);else if(!read)words(g,'여기에 글이 들어가요',W/2,y,W-140,h,34,{c:'#b5aa9c'})}
/* 넘기는 동안: 앞 쪽이 왼쪽으로 접히며 다음 쪽이 드러난다 */
const O=[mk(W,H),mk(W,H)];
function turn(g,a,c,k,t){const back=c<a,u=back?1-k:k,lo=back?c:a,hi=back?a:c,g0=O[0].getContext('2d'),g1=O[1].getContext('2d');page(g0,lo,t);page(g1,hi,t);const e=u*u*(3-2*u),w=W*Math.cos(e*Math.PI/2);g.drawImage(O[1],0,0);g.fillStyle=`rgba(60,45,30,${.28*(1-e)})`;g.fillRect(0,0,W,H);if(w>1){g.save();g.transform(w/W,-.05*e,0,1,0,0);g.drawImage(O[0],0,0);const q=g.createLinearGradient(0,0,W,0);q.addColorStop(0,`rgba(60,45,30,${.05*e})`);q.addColorStop(1,`rgba(60,45,30,${.4*e})`);g.fillStyle=q;g.fillRect(0,0,W,H);g.restore()}}

/* ---------- 화면 ---------- */
function loop(){raf=requestAnimationFrame(loop);const n=performance.now();if(!cv||!cv.isConnected||Film.on||document.hidden||n-lastD<32)return;lastD=n;paint((n-t0)/1000)}
function paint(t){if(!b||!A)return;if(flip){const k=(performance.now()-flip.at)/650;if(k<1)return turn(cx,flip.a,flip.c,k,t);flip=null}page(cx,P,t)}
function go(i){i=cl(i,0,7);if(i===P)return;hush();if(read&&!matchMedia('(prefers-reduced-motion:reduce)').matches)flip={a:P,c:i,at:performance.now()};P=i;t0=performance.now();ui()}
const size=()=>{if(cv&&cv.isConnected)Works.fit(cv,W/H)};addEventListener('resize',()=>setTimeout(size,60));
function room(){Works.room(read?esc(b.title||'숲 그림책'):'숲 그림책',read?'<button class="btn" data-q="edit">고치기</button>':'<button class="btn" data-q="read">책 보기</button>');const E=Works.el;E.classList.add('bk');E.classList.toggle('rd',read);E.querySelector('.mkc2').innerHTML=`<canvas width="${W}" height="${H}"></canvas>`;cv=E.querySelector('canvas');cx=cv.getContext('2d');E.onclick=click;E.oninput=input;E.onchange=()=>keep(1);cv.onpointerdown=dn;cv.onpointermove=mv;cv.onpointerup=cv.onpointercancel=up;cv.addEventListener('wheel',e=>{if(read)return;e.preventDefault();const p=b.p[P];p.s=cl(p.s*Math.exp(-e.deltaY*.0012),.14,1.1);const z=$('#bz');if(z)z.value=p.s;keep()},{passive:false});ui();cancelAnimationFrame(raf);loop()}
function ui(){const m=$('.mkb2');if(!m||!b)return;const y=m.querySelectorAll('.rw'),Y=[...y].map(r=>r.scrollLeft);cv.setAttribute('aria-label',`${NM[P]}. ${P?b.p[P].t:b.title}`);
  if(read)m.innerHTML=`<div class="bkn"><button class="btn" data-g="prev" ${P?'':'disabled'}>이전</button><span>${P+1} / 8</span><button class="btn main" data-g="next">${P<7?'다음':'처음부터'}</button></div>${voice()?'<button class="btn" data-g="say" style="justify-content:center">이 쪽 읽어 주기</button>':''}<div class="tw"><button class="btn go" data-g="film">영상 만들기</button><button class="btn go" data-g="print">책으로 인쇄</button></div>`;
  else{const p=b.p[P];m.innerHTML=`<div class="rw pg">${NM.map((n,i)=>`<button data-i="${i}" aria-pressed="${i===P}">${n}</button>`).join('')}</div>${P===0?`<div class="act"><input id="bt" maxlength="24" value="${esc(b.title)}" placeholder="책 제목" aria-label="책 제목"><input id="bw" maxlength="12" value="${esc(b.who)}" placeholder="지은이" aria-label="지은이" style="flex:.6"></div>`:P===7?'<p class="tip2">책이 완성됐어요. 「책 보기」를 눌러 넘겨 보세요.</p>':`<textarea id="bx" maxlength="80" rows="2" placeholder="${HINT[P]}" aria-label="${NM[P]} 글">${esc(b.p[P].t)}</textarea>`}
    <div class="rw" role="group" aria-label="움직임">${POSE.map(([k,n])=>`<button data-k="${k}" aria-pressed="${k===p.k}">${n}</button>`).join('')}</div><div class="bks"><label class="sl">크기<input type="range" id="bz" min=".14" max="1.1" step=".01" value="${p.s}"></label>${SN[P]<0?'':'<button class="btn" data-g="bg">배경</button>'}</div><button class="btn go" data-g="step">${P<7?'다음 쪽':'책 보기'}</button>`}
  m.querySelectorAll('.rw').forEach((r,i)=>{r.scrollLeft=Y[i]||0});const s=m.querySelector('.pg [aria-pressed=true]');if(s){const r=s.parentNode,x=s.offsetLeft-r.offsetLeft;if(x<r.scrollLeft||x+s.offsetWidth>r.scrollLeft+r.clientWidth)r.scrollLeft=x-60}size()}
function input(e){const t=e.target;if(t.id==='bt')b.title=t.value;else if(t.id==='bw')b.who=t.value;else if(t.id==='bx')b.p[P].t=t.value;else if(t.id==='bz')b.p[P].s=+t.value;else return;keep()}
const at=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]},pts=new Map();
function dn(e){try{cv.setPointerCapture(e.pointerId)}catch(_){}const q=at(e),p=b.p[P];pts.set(e.pointerId,q);if(read){drag={x:q[0]};return}if(pts.size===2){const[a,c]=[...pts.values()];drag={z:Math.hypot(a[0]-c[0],a[1]-c[1]),s:p.s}}else{const[x,y,w,h]=box(P);drag={dx:p.x-(q[0]-x)/w,dy:p.y-(q[1]-y)/h}}}
function mv(e){if(!pts.has(e.pointerId)||!drag)return;const q=at(e),p=b.p[P];pts.set(e.pointerId,q);if(read)return;if(drag.z&&pts.size===2){const[a,c]=[...pts.values()];p.s=cl(drag.s*Math.hypot(a[0]-c[0],a[1]-c[1])/drag.z,.14,1.1);const z=$('#bz');if(z)z.value=p.s}else if(drag.dx!==undefined){const[x,y,w,h]=box(P);p.x=cl((q[0]-x)/w+drag.dx,.05,.95);p.y=cl((q[1]-y)/h+drag.dy,.25,.99)}}
function up(e){const q=pts.get(e.pointerId);pts.delete(e.pointerId);if(!drag)return;const d=drag;if(read){drag=null;if(!q)return;const v=q[0]-d.x;return go(P+(v>40?-1:v<-40?1:q[0]<W*.35?-1:1))}if(!pts.size)drag=null;keep()}
function click(e){const h=s=>e.target.closest(s);let k;if(k=h('[data-q]'))return({back(){if(read){read=false;hush();return room()}shut()},read(){start(0)},edit(){read=false;hush();room()}})[k.dataset.q]();
  if(k=h('[data-i]'))return go(+k.dataset.i);if(k=h('[data-k]')){b.p[P].k=k.dataset.k;t0=performance.now();keep();return ui()}
  if(k=h('[data-g]'))({prev:()=>go(P-1),next:()=>go(P<7?P+1:0),step(){P<7?go(P+1):start(0)},say:speak,film,print,bg:bgs})[k.dataset.g]()}
function start(i){if(dirty)keep(1);read=true;P=i;flip=null;t0=performance.now();room()}
async function shut(){hush();cancelAnimationFrame(raf);const S=dirty?save():null;const a=A;cv=null;Works.leave();if(S)await S;b=null;A=null;if(a)a.end();if(!Works.el)Works.hub()}

/* ---------- 간직하기: 고칠 때마다 작품 상자에 ---------- */
function keep(now){dirty=true;clearTimeout(saveT);saveT=setTimeout(save,now===1?60:1200)}
async function save(){clearTimeout(saveT);if(!b||!A||!dirty)return;dirty=false;const c=mk(W/2,H/2),g=c.getContext('2d'),r=read;g.scale(.5,.5);read=true;page(g,0,.6);read=r;const B0=b,o=await Works.put({...(b.id?{id:b.id}:{}),at:b.at,kind:'book',n:(b.title.trim()||'숲 그림책').slice(0,24),src:c.toDataURL('image/jpeg',.8),ex:{title:b.title,who:b.who,name:b.name,hero:b.hero,p:b.p,bg:b.bg}});if(o)B0.id=o.id;else dirty=true}

/* ---------- 배경 바꾸기 ---------- */
async function setBg(i,u){b.bg[i]=u;I[i]=u?await img(u):null;keep()}
function bgs(){const i=P;open(`<h2>${NM[i]} 배경</h2><div class="wrap"><button class="btn main" data-b="now">지금 내 숲으로</button><button class="btn" data-b="cam">사진 찍기</button><button class="btn" data-b="gal">갤러리</button><button class="btn" data-b="box">내 작품</button></div><div class="wkb bkb">${PIC.map(([u,n],j)=>`<button data-j="${j}"><img src="${u.replace('bg/p-','bg/t-p-').replace('bg/none','bg/t-none')}" alt=""><span>${n}</span></button>`).join('')}</div>`);
  $('#sheet').onclick=async e=>{let k;if(k=e.target.closest('[data-j]')){close();return setBg(i,PIC[+k.dataset.j][0])}if(!(k=e.target.closest('[data-b]')))return;const v=k.dataset.b;if(v==='box')return More.scene(()=>bgs(),u=>setBg(i,u),'배경이 될 그림 고르기');if(v!=='now')return pickIn(v==='cam',i);close();const z=busy('내 숲을 그리고 있어요');await new Promise(r=>setTimeout(r,50));try{await setBg(i,(await forest([SN[i]]))[0])}catch(x){console.error(x);say('숲을 그리지 못했어요. 다시 눌러 주세요')}finally{z.remove()}}}
function pickIn(cam,i){const f=document.createElement('input');f.type='file';f.accept='image/*';if(cam)f.setAttribute('capture','environment');f.onchange=async()=>{const x=f.files[0];if(!x)return;const u=URL.createObjectURL(x),m=await img(u);URL.revokeObjectURL(u);if(!m)return say('이 사진은 열 수 없어요',3000);close();const z=Math.min(1,1100/Math.max(m.width,m.height)),c=mk(m.width*z,m.height*z);c.getContext('2d').drawImage(m,0,0,c.width,c.height);setBg(i,c.toDataURL('image/jpeg',.85))};f.click()}
function busy(t){const d=document.createElement('div');d.className='busy';d.textContent=t;Works.el.querySelector('.mkc2').append(d);return d}

/* ---------- 읽어 주기: 이 기기 안에 있는 목소리만 쓴다 ---------- */
const voice=()=>window.speechSynthesis&&speechSynthesis.getVoices().find(v=>/^ko/i.test(v.lang)&&v.localService);if(window.speechSynthesis)speechSynthesis.getVoices();
const hush=()=>{if(window.speechSynthesis)speechSynthesis.cancel()};
function speak(){hush();const t=P===0?[b.title,b.who&&'글 그림 '+b.who].filter(Boolean).join('. '):P===7?'끝':P===1?b.name+'. '+b.p[1].t:b.p[P].t;if(!t.trim())return say('이 쪽에는 아직 글이 없어요');const u=new SpeechSynthesisUtterance(t);u.lang='ko-KR';u.voice=voice();u.rate=.9;speechSynthesis.speak(u)}

/* ---------- 영상 ---------- */
const PG=4.4,FL=.75;
async function film(){hush();await document.fonts?.ready;const n=8,len=PG*(n-1)+3;flip=null;await Works.film({w:1080,h:1532,len,label:'숲 그림책',again:film,draw:(g,t)=>{const i=Math.min(n-1,Math.floor(t/PG)),u=t-i*PG;g.setTransform(1080/W,0,0,1532/H,0,0);if(i<n-1&&u>PG-FL)turn(g,i,i+1,(u-PG+FL)/FL,t);else page(g,i,t)}});t0=performance.now()}

/* ---------- 인쇄 ---------- */
const STILL={jump:.42,run:.3,walk:.24,dance:.5,fly:1.1,look:.8};
function flat(i,k){const c=mk(W*k,H*k),g=c.getContext('2d');g.scale(k,k);page(g,i,STILL[act(i).k]||1.2);return c}
function print(){hush();open('<h2>책으로 인쇄</h2><div class="kinds"><button data-a="mini"><b>한 장으로 접는 작은 책</b>A4 1장. 접고 한 번만 자르면 여덟 쪽 책이 돼요</button><button data-a="big"><b>붙여 만드는 큰 책</b>A4 4장. 반으로 접어 등끼리 붙여요</button></div>');
  $('#sheet').onclick=async e=>{const k=e.target.closest('[data-a]');if(!k)return;await document.fonts?.ready;const r=read;read=true;try{k.dataset.a==='mini'?mini():big()}finally{read=r}}}
const nm=()=>(b.title.trim()||'숲 그림책').replace(/[\\/:*?"<>|]/g,'');
function dash(g,L,c,w){g.strokeStyle=c;g.lineWidth=w;g.setLineDash([2,2]);g.beginPath();L.forEach(([x,y,X,Y])=>{g.moveTo(x,y);g.lineTo(X,Y)});g.stroke();g.setLineDash([])}
/* 위 줄은 거꾸로 5 4 3 2, 아래 줄은 6 7 8 1. 가운데 두 칸 사이만 자른다 */
function mini(){const[c,g]=Sheets.page(297,210),w=74.25,h=105;[5,4,3,2].forEach((n,i)=>{g.save();g.translate((i+1)*w,h);g.rotate(Math.PI);g.drawImage(flat(n-1,.75),0,0,w,h);g.restore()});[6,7,8,1].forEach((n,i)=>g.drawImage(flat(n-1,.75),i*w,h,w,h));
  dash(g,[[w,0,w,210],[2*w,0,2*w,210],[3*w,0,3*w,210],[0,h,w,h],[3*w,h,297,h]],'rgba(120,105,90,.45)',.2);dash(g,[[w,h,3*w,h]],ROSE,.6);
  Sheets.show('접는 작은 책',[c],nm()+'-작은책',print,'A4 가로로 1장 인쇄해요. <b>1</b> 옅은 점선을 모두 접었다 펴요. <b>2</b> 짧은 쪽끼리 맞대어 반으로 접고, 접힌 쪽에서 붉은 점선만 잘라요. <b>3</b> 펴서 긴 쪽으로 반을 접고, 양 끝을 가운데로 밀면 가운데가 벌어져요. <b>4</b> 표지가 앞으로 오게 감아 접으면 완성이에요.')}
function big(){const L=[[8,1],[2,3],[4,5],[6,7]].map(([x,y])=>{const[c,g]=Sheets.page(297,210);g.drawImage(flat(x-1,1.4),0,0,148.5,210);g.drawImage(flat(y-1,1.4),148.5,0,148.5,210);dash(g,[[148.5,0,148.5,4],[148.5,206,148.5,210]],'rgba(120,105,90,.6)',.25);return c});
  Sheets.show('붙여 만드는 큰 책',L,nm()+'-큰책',print,'A4 가로로 4장 인쇄해요. 안쪽 3장은 그림이 안으로 가게 반으로 접어 등끼리 풀로 붙이고, 표지로 감싸 붙이면 완성이에요.')}

/* ---------- 열기 ---------- */
const num=(v,a,z,d)=>Number.isFinite(+v)&&v!==null&&v!==''?cl(+v,a,z):d,str=(v,n)=>typeof v==='string'?v.slice(0,n):'';
const okU=u=>typeof u==='string'&&(/^data:image\/(jpeg|png|webp);base64,/.test(u)||PIC.some(p=>p[0]===u))?u:'';
async function open1(o){if(!window.THREE)return say(window.No3D||'입체 그림을 불러오지 못했어요. 인터넷을 확인하고 새로고침해 주세요',4500);
  if(o&&o.ex){const x=o.ex;return begin({id:o.id,at:o.at,title:str(x.title,24),who:str(x.who,12),name:str(x.name,24)||'친구',hero:x.hero||{},p:NM.map((_,i)=>{const q=(Array.isArray(x.p)&&x.p[i])||{},a=AT[i];return{t:str(q.t,80),k:OK.has(q.k)?q.k:'',x:num(q.x,.05,.95,a[0]),y:num(q.y,.25,.99,a[1]),s:num(q.s,.14,1.1,a[2])}}),bg:NM.map((_,i)=>okU((Array.isArray(x.bg)&&x.bg[i])||''))})}
  const L=(await Works.all()).filter(w=>w.kind==='toon'&&w.ex&&w.ex.art);
  open(`<h2>누가 주인공인가요?</h2><p>${L.length?'내가 그린 친구를 골라 주세요.':'그림책에는 주인공이 필요해요. 도감에서 데려오거나 친구를 하나 그려 주세요.'}</p>${L.length?`<div class="wkb">${L.map((w,i)=>`<button data-i="${i}"><img src="${w.src}" alt=""><span>${esc(w.n)}</span></button>`).join('')}</div>`:''}${More.FROM}<button class="tnext" data-new>${L.length?'새 친구 그리기':'친구 그리러 가기'}</button>`);backTo=Works.hub;
  $('#sheet').onclick=e=>{const k=e.target.closest('[data-i]');if(e.target.closest('[data-fr]'))return More.from('book',()=>open1(),fresh);if(k){close();return fresh(L[+k.dataset.i])}if(e.target.closest('[data-new]')){close();Toon.open()}}}
function fresh(w){let who='';try{who=(localStorage.getItem('sagyeWho')||'').slice(0,12)}catch(_){}return begin({at:Date.now(),title:'',who,name:w.n,hero:{art:w.ex.art,style:w.ex.style,eye:w.ex.eye},p:AT.map(([x,y,s])=>({t:'',k:'',x,y,s})),bg:null})}
async function begin(n){b=n;P=0;read=false;flip=null;dirty=false;I=[];A=null;const nb=!b.bg;if(nb)b.bg=NM.map(()=>'');room();const z=busy(nb?'내 숲의 사계절을 그리고 있어요':'책을 펴고 있어요');await new Promise(r=>setTimeout(r,60));
  try{const a=await Toon.actor(b.hero);if(!a){z.remove();cv=null;b=null;cancelAnimationFrame(raf);Works.leave();say('주인공을 불러오지 못했어요',3000);return Works.hub()}
    if(nb){const[s0,s2,s4,s6,s1]=await forest([0,2,4,6,1]);b.bg=[s0,'',s0,s2,s4,s6,s1,'']}I=await Promise.all(b.bg.map(u=>u?img(u):null));await document.fonts?.ready;A=a;t0=performance.now()}
  catch(e){console.error(e);say('그림책을 준비하지 못했어요. 다시 눌러 주세요',3600)}finally{z.remove()}}
return{open:open1,with:fresh,_:{page,turn,paint,go,start,mini,big,flat,forest,act,save,film,get b(){return b},get A(){return A},get I(){return I},get P(){return P}}}})();
