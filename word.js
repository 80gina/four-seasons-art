/* 낙서 친구의 한마디: 작업실에서 그린 친구 옆에 짧은 말을 쓴다. 여러 장을 넘겨 보고 영상, 카드, 그림으로 남긴다.
   한 묶음은 여덟 장까지. 작품 상자(sagyeWorks)에 남는다 */
window.Word=(function(){
const{cl,mk,img}=Works,W=1080,H=1440,MAX=8,INK='#3f372f',q=s=>Works.el&&Works.el.querySelector(s),BT='"Gowun Batang","Batang",serif';
const FONT=[['hand','손글씨'],['neat','또박또박']],FF={hand:'"Gaegu","Gowun Batang","Batang",serif',neat:BT},FZ={hand:128,neat:100};
const BG=[['cream','미색','#fffaf0'],['white','하양','#ffffff'],['green','연두','#e6efd6'],['sky','하늘','#dcebf2'],['pink','분홍','#f8e1e4'],['yellow','노랑','#fbeebd'],['woods','숲','bg/p-woods.jpg'],['stream','냇가','bg/p-stream.jpg'],['snow','겨울','bg/i-3.jpg']];
const POSE=[['idle','서 있기'],['wave','인사'],['jump','깡충'],['walk','걷기'],['run','달리기'],['dance','춤추기'],['look','둘러보기'],['fly','날기'],['sing','노래'],['eat','냠냠'],['sit','앉기'],['sleep','잠자기']];
const PEN=['#3f372f','#a3485f','#c9702f','#5f8246','#3f7391','#ffffff'];
const SAY=['천천히 걸으면 더 많이 보여','작은 씨앗도 숲을 품고 있어','쉬어 가도 숲은 기다려 줘','비가 온 뒤에는 초록이 짙어져','낙엽은 흙이 덮는 이불이야','겨울눈은 벌써 봄을 준비해','바람이 불면 같이 흔들려도 괜찮아','오늘 만난 새에게 인사했니?','모두 다른 잎이라서 숲이 예뻐','귀를 기울이면 숲이 말을 걸어'];
const DEF=['wave','look','jump','dance'],HINT=['숲에서 배운 것을 짧게 써요','친구에게 해 주고 싶은 말','오늘 숲에서 가장 좋았던 것','마지막으로 하고 싶은 말'];
let b=null,A={},P=0,Q=[],cv=null,cx=null,raf=0,t0=0,u0=0,tab='tx',on='t',read=false,flip=null,drag=null,saveT=0,dirty=false,lastD=0,col=PEN[0],box={},sayN=0,tok=0;
/* 뛰거나 나는 친구는 글에 닿지 않게 조금 작게 시작한다 */const UP={jump:.36,fly:.38,swim:.2},S0=k=>UP[k]?.52:.68;
const card=(f,k)=>({f,t:'',k:k||'idle',x:.5,y:.93,s:S0(k),tx:.5,ty:.2,ts:1,ink:[]}),has=c=>!!(c.t.trim()||c.ink.length),used=()=>b.c.map((c,i)=>i).filter(i=>has(b.c[i]));
/* 손글씨 모양은 이 화면을 열 때만 불러온다 */
let fl=0;function fonts(){if(!fl){fl=1;const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Gaegu:wght@700&display=swap';document.head.append(l)}}
const fontOk=()=>Promise.race([document.fonts.load(`700 80px ${b.font==='hand'?'Gaegu':'"Gowun Batang"'}`,b.c.map(c=>c.t).join('')||'가').catch(()=>{}),new Promise(r=>setTimeout(r,5000))]);

/* ---------- 한 장 그리기 ---------- */
const sheets={};function sheet(){const k=b.bg;if(sheets[k])return sheets[k];const o=BG.find(x=>x[0]===k),c=mk(W,H),g=c.getContext('2d');g.fillStyle=o[2][0]==='#'?o[2]:'#efe7d6';g.fillRect(0,0,W,H);sheets[k]=c;if(o[2][0]==='#'){g.globalCompositeOperation='multiply';g.globalAlpha=.7;g.drawImage(Film.paper(W,H),0,0)}else img(o[2]).then(i=>{if(!i)return;const z=Math.max(W/i.width,H/i.height);g.drawImage(i,(W-i.width*z)/2,(H-i.height*z)/2,i.width*z,i.height*z);g.fillStyle='rgba(255,250,240,.3)';g.fillRect(0,0,W,H)});return c}
const pict=()=>!BG.find(x=>x[0]===b.bg)[2].startsWith('#');
function wrap(g,t,w){const o=[];for(const l of t.split('\n')){let s='';for(const a of l.split(' ')){const n=s?s+' '+a:a;if(g.measureText(n).width<=w){s=n;continue}if(s)o.push(s);s=a;while(g.measureText(s).width>w){let i=s.length;while(i>1&&g.measureText(s.slice(0,i)).width>w)i--;o.push(s.slice(0,i));s=s.slice(i)}}o.push(s)}return o}
/* 글이 차지하는 자리. 줄 길이를 고르게 나누고, 종이 밖으로 나가지 않게 한다 */
function lay(g,c){const t=c.t.trim();if(!t)return null;const a=A[c.f],room=Math.max(.16*H,2*(.73*H-((a?a.top:1.2)+(UP[c.k]||0))*PX(c)-(b.bub?60:10)));let z=FZ[b.font],L;for(const z0=z;z>z0*.58;z*=.95){g.font=`700 ${z}px ${FF[b.font]}`;if(wrap(g,t,W*.82).length*z*1.28<room)break}for(z*=c.ts;;z*=.94){g.font=`700 ${z}px ${FF[b.font]}`;L=wrap(g,t,W*.82);if(L.length*z*1.28<H*.5||z<40)break}
  if(L.length>1&&!t.includes('\n'))for(let v=W*.78;v>W*.3;v-=W*.04){const N=wrap(g,t,v);if(N.length>L.length)break;L=N}
  const w=Math.max(...L.map(l=>g.measureText(l).width)),h=L.length*z*1.28,p=b.bub?z*.5:z*.16,x=cl(c.tx*W,w/2+p+14,W-w/2-p-14),y=cl(c.ty*H,h/2+p+14,H-h/2-p-14);return{L,z,w,h,x,y,p}}
const PX=c=>c.s*W;
function bubble(g,l,c,a){const x=l.x-l.w/2-l.p,y=l.y-l.h/2-l.p,w=l.w+l.p*2,h=l.h+l.p*2,r=Math.min(l.z*.7,h/2),top=a?a.top:1.2,hx=c.x*W,hy=c.y*H-top*PX(c)*.86,dn=c.y*H-top*PX(c)*.5>l.y,bx=cl(hx,x+r+34,x+w-r-34),ey=dn?Math.min(Math.max(hy-26,y+h+34),y+h+120):Math.max(Math.min(c.y*H+26,y-34),y-120),ex=bx+cl(hx-bx,-70,70)+(Math.abs(hx-bx)<20?22:0);
  g.beginPath();g.moveTo(x+r,y);if(!dn){g.lineTo(bx-30,y);g.lineTo(ex,ey);g.lineTo(bx+30,y)}g.lineTo(x+w-r,y);g.quadraticCurveTo(x+w,y,x+w,y+r);g.lineTo(x+w,y+h-r);g.quadraticCurveTo(x+w,y+h,x+w-r,y+h);if(dn){g.lineTo(bx+30,y+h);g.lineTo(ex,ey);g.lineTo(bx-30,y+h)}g.lineTo(x+r,y+h);g.quadraticCurveTo(x,y+h,x,y+h-r);g.lineTo(x,y+r);g.quadraticCurveTo(x,y,x+r,y);g.closePath();g.fillStyle='#fffefa';g.fill();g.lineWidth=7;g.lineJoin='round';g.strokeStyle=INK;g.stroke()}
function inks(g,L,part){let left=part===undefined?1e9:part*L.reduce((n,s)=>n+s.p.length/2,0);g.lineCap=g.lineJoin='round';for(const s of L){if(left<=0)break;const n=Math.min(s.p.length/2,Math.ceil(left));left-=n;g.strokeStyle=s.c;g.lineWidth=11;g.beginPath();g.moveTo(s.p[0],s.p[1]);if(n<2)g.lineTo(s.p[0]+.1,s.p[1]);for(let i=1;i<n-1;i++){const x=s.p[i*2],y=s.p[i*2+1];g.quadraticCurveTo(x,y,(x+s.p[i*2+2])/2,(y+s.p[i*2+3])/2)}if(n>1)g.lineTo(s.p[n*2-2],s.p[n*2-1]);g.stroke()}}
/* u는 이 장이 나온 뒤의 시간. 글자가 한 자씩 써진다 */
function page(g,i,t,u=99){const c=b.c[i],a=A[c.f],edit=!read;g.save();g.drawImage(sheet(),0,0);if(a)a.paint(g,c.x*W,c.y*H,PX(c),c.k,t);
  const l=lay(g,c);if(l){const n=l.L.join('').length,m=Math.floor(u*(n>24?16:11));if(b.bub){g.save();g.globalAlpha=cl(u*4);bubble(g,l,c,a);g.restore()}let left=m;g.font=`700 ${l.z}px ${FF[b.font]}`;g.textAlign='left';g.textBaseline='middle';g.lineJoin='round';
    l.L.forEach((s,j)=>{if(left<=0)return;const w=g.measureText(s).width,o=s.slice(0,left);left-=s.length;g.save();g.translate(l.x,l.y-l.h/2+l.z*1.28*(j+.5));if(b.font==='hand')g.rotate((j%2?-1:1)*.008);if(pict()&&!b.bub){g.lineWidth=l.z*.2;g.strokeStyle='rgba(255,252,244,.94)';g.strokeText(o,-w/2,0)}g.fillStyle=INK;g.fillText(o,-w/2,0);g.restore()})}
  else if(edit&&tab==='tx'){g.fillStyle=pict()?INK:'#968a7d';g.textAlign='center';g.textBaseline='middle';g.font=`700 58px ${FF[b.font]}`;g.fillText('여기에 한마디가 나와요',W/2,c.ty*H)}
  inks(g,c.ink,u<9?cl(u/1.8):undefined);
  if(edit){box={t:l?[l.x-l.w/2-l.p,l.y-l.h/2-l.p,l.w+l.p*2,l.h+l.p*2]:null,f:[c.x*W-PX(c)*.55,c.y*H-(a?a.top:1.2)*PX(c)*1.04,PX(c)*1.1,(a?a.top:1.2)*PX(c)*1.1]};if(on&&tab!=='pen')frame(g,box[on])}g.restore()}
function frame(g,r){if(!r)return;const[x,y,w,h]=r;g.save();g.lineWidth=9;g.strokeStyle='rgba(255,255,255,.95)';g.strokeRect(x,y,w,h);g.setLineDash([22,14]);g.lineWidth=5;g.strokeStyle='#a3485f';g.strokeRect(x,y,w,h);g.setLineDash([]);const[hx,hy]=knob(r);g.beginPath();g.arc(hx,hy,27,0,7);g.fillStyle='#a3485f';g.fill();g.lineWidth=7;g.strokeStyle='#fff';g.stroke();g.beginPath();g.moveTo(hx-9,hy-9);g.lineTo(hx+9,hy+9);g.stroke();g.restore()}
const knob=([x,y,w,h])=>[Math.min(W-34,x+w),Math.min(H-34,y+h)];
/* 넘기는 동안: 앞 장이 왼쪽으로 접히며 다음 장이 드러난다 */
const O=[mk(2,2),mk(2,2)];
function turn(g,a,c,k,t){const back=c<a,u=cl(back?1-k:k),lo=back?c:a,hi=back?a:c;for(const o of O)if(o.width!==W){o.width=W;o.height=H}page(O[0].getContext('2d'),lo,t);page(O[1].getContext('2d'),hi,t,back?99:0);const e=u,w=Math.cos(e*Math.PI/2);g.drawImage(O[1],0,0);g.fillStyle=`rgba(60,45,30,${.26*(1-e)})`;g.fillRect(0,0,W,H);if(w>.002){g.save();g.transform(w,-.05*e,0,1,0,0);g.drawImage(O[0],0,0);const s=g.createLinearGradient(0,0,W,0);s.addColorStop(0,`rgba(60,45,30,${.05*e})`);s.addColorStop(1,`rgba(60,45,30,${.4*e})`);g.fillStyle=s;g.fillRect(0,0,W,H);g.restore()}}

/* ---------- 화면 ---------- */
const ez=k=>{k=cl(k);return k*k*(3-2*k)};
function loop(){raf=requestAnimationFrame(loop);const n=performance.now();if(!cv||!cv.isConnected||Film.on||document.hidden||n-lastD<30)return;lastD=n;paint((n-t0)/1000)}
function paint(t){if(!b||!cv)return;if(flip){if(flip.at){const d=Math.abs(flip.to-flip.k)*520+60,k=(performance.now()-flip.at)/d;if(k>=1){const f=flip;flip=null;if(f.to)P=f.c;u0=f.to&&f.c>f.a?performance.now():0;ui();return page(cx,P,t,since())}return turn(cx,flip.a,flip.c,flip.k+(flip.to-flip.k)*ez(k),t)}return turn(cx,flip.a,flip.c,flip.k,t)}page(cx,P,t,read?since():99)}
const since=()=>u0?(performance.now()-u0)/1000:99,calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function go(d){if(flip)return;const i=Q.indexOf(P)+d;if(i<0||i>=Q.length)return;if(calm()){P=Q[i];u0=0;return ui()}flip={a:P,c:Q[i],k:0,to:1,at:performance.now()}}
const size=()=>{if(cv&&cv.isConnected)Works.fit(cv,W/H)};addEventListener('resize',()=>setTimeout(size,60));
const row=(L,v,a)=>`<div class="rw" role="group">${L.map(([k,n])=>`<button data-${a}="${k}" aria-pressed="${String(k)===String(v)}">${n}</button>`).join('')}</div>`;
function room(){Works.room(read?'넘겨 보기':'낙서 친구의 한마디',read?'<button class="btn" data-q="edit">고치기</button>':'');const E=Works.el;E.classList.add('rel','bk','wdr');E.classList.toggle('rd',read);E.querySelector('.mkc2').innerHTML=`<canvas width="${W}" height="${H}"></canvas>`;cv=E.querySelector('canvas');cx=cv.getContext('2d');E.onclick=click;E.oninput=input;E.onchange=()=>dirty&&keep(1);cv.onpointerdown=dn;cv.onpointermove=mv;cv.onpointerup=cv.onpointercancel=up;cv.addEventListener('wheel',e=>{if(read||!on||tab==='pen')return;e.preventDefault();zoom(Math.exp(-e.deltaY*.0012));keep()},{passive:false});ui();cancelAnimationFrame(raf);loop()}
function ui(){const m=q('.mkb2');if(!m||!b)return;const c=b.c[P],n=b.c.length,X=q('.rls')?q('.rls').scrollLeft:0,Y=[...m.querySelectorAll('.rw')].map(r=>r.scrollLeft);cv.setAttribute('aria-label',`${P+1}번째 장. ${c.t}`);
  if(read){const i=Q.indexOf(P);m.innerHTML=`<div class="bkn"><button class="btn" data-g="prev" ${i?'':'disabled'}>이전</button><span>${i+1} / ${Q.length}</span><button class="btn main" data-g="next">${i<Q.length-1?'다음':'처음부터'}</button></div><button class="btn go" data-g="film">영상으로 만들기, ${Math.round(total())}초</button><div class="tw"><button class="btn" data-g="save">이 장 그림 저장</button><button class="btn" data-g="print">카드로 인쇄</button></div>`;return size()}
  m.innerHTML=`<div class="rls">${b.c.map((o,i)=>`<button data-i="${i}" aria-pressed="${i===P}" aria-label="${i+1}번째 장${has(o)?'':', 비어 있어요'}"><img src="${b.F[o.f].src}" alt="" class="${has(o)?'':'no'}"><em>${i+1}</em></button>`).join('')}${n<MAX?`<button class="ad" data-g="add" aria-label="장 더하기">${ic('M12 5v14M5 12h14')}</button>`:''}</div>${row([['tx','글'],['fr','친구'],['pen','직접 쓰기'],['lk','모양']],tab,'t')}<div class="rbd">`+
  (tab==='tx'?`<textarea id="wtx" maxlength="60" rows="2" placeholder="${HINT[P%4]}" aria-label="${P+1}번째 장의 한마디">${esc(c.t)}</textarea><div class="bks"><label class="sl">글자 크기<input type="range" id="wts" min=".5" max="1.8" step=".02" value="${c.ts}"></label><button class="btn" data-g="hint">예시 보기</button></div>${order(n)}`:
   tab==='fr'?`${row(POSE,c.k,'k')}<div class="bks"><label class="sl">크기<input type="range" id="wfs" min=".2" max="1.1" step=".01" value="${c.s}"></label><button class="btn" data-g="who">친구 바꾸기</button></div>`:
   tab==='pen'?`<p class="tip2">종이 위에 손가락이나 펜으로 글자를 써요</p><div class="rw">${PEN.map(k=>`<button class="dot" data-c="${k}" aria-label="펜 색" aria-pressed="${k===col}"><i style="background:${k}"></i></button>`).join('')}</div><div class="tw"><button class="btn" data-g="undo" ${c.ink.length?'':'disabled'}>한 획 지우기</button><button class="btn" data-g="wipe" ${c.ink.length?'':'disabled'}>모두 지우기</button></div>`:
   `<div class="rlk"><span>글씨</span>${row(FONT,b.font,'f')}<span>말</span>${row([[0,'글만'],[1,'말풍선']],b.bub,'u')}<span>그림</span>${row(Toon.LOOK,b.look,'l')}<span>종이</span>${`<div class="rw">${BG.map(([k,n,v])=>v[0]==='#'?`<button class="dot" data-b="${k}" aria-label="${n}" aria-pressed="${k===b.bg}"><i style="background:${v}"></i></button>`:`<button data-b="${k}" aria-pressed="${k===b.bg}">${n}</button>`).join('')}</div>`}</div>`)+
  `</div><button class="btn go" data-g="read">넘겨 보기</button>`;
  m.querySelectorAll('.rw').forEach((r,i)=>{r.scrollLeft=Y[i]||0;const s=r.querySelector('[aria-pressed=true]');if(s){const x=s.offsetLeft-r.offsetLeft;if(x<r.scrollLeft||x+s.offsetWidth>r.scrollLeft+r.clientWidth)r.scrollLeft=x-60}});const r=q('.rls'),s=r.children[P];r.scrollLeft=X;if(s.offsetLeft<X||s.offsetLeft+s.offsetWidth>X+r.clientWidth)r.scrollLeft=s.offsetLeft-r.clientWidth/2+30;size()}
const order=n=>`<div class="tw th3"><button class="btn" data-g="l" ${P?'':'disabled'}>앞으로</button><button class="btn" data-g="r" ${P<n-1?'':'disabled'}>뒤로</button><button class="btn" data-g="del" ${n>1?'':'disabled'}>빼기</button></div>`;
function input(e){const t=e.target,c=b.c[P];if(t.id==='wtx'){c.t=t.value;on='t';q('.rls').children[P].firstChild.classList.toggle('no',!has(c))}else if(t.id==='wts'){c.ts=+t.value;on='t'}else if(t.id==='wfs'){c.s=+t.value;on='f'}else return;keep()}
function zoom(k){const c=b.c[P];if(on==='t')c.ts=cl(c.ts*k,.5,1.8);else c.s=cl(c.s*k,.2,1.1);const z=q(on==='t'?'#wts':'#wfs');if(z)z.value=on==='t'?c.ts:c.s}
const at=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]},pts=new Map(),inb=(p,r,m=24)=>r&&p[0]>r[0]-m&&p[0]<r[0]+r[2]+m&&p[1]>r[1]-m&&p[1]<r[1]+r[3]+m;
function dn(e){if(!b)return;try{cv.setPointerCapture(e.pointerId)}catch(_){}const p=at(e),c=b.c[P];pts.set(e.pointerId,p);document.activeElement?.blur?.();
  if(read){if(!flip&&pts.size===1)drag={x:p[0],m:false};return}
  if(tab==='pen'){if(pts.size>1)return;if(c.ink.reduce((n,s)=>n+s.p.length,0)>9000)return say('이 장에는 더 쓸 자리가 없어요. 새 장을 더해 주세요');drag={s:{c:col,p:[Math.round(p[0]),Math.round(p[1])]}};c.ink.push(drag.s);return}
  if(pts.size===2){const[a,d]=[...pts.values()];drag={z:Math.hypot(a[0]-d[0],a[1]-d[1]),v:on==='t'?c.ts:c.s};return}
  if(on&&box[on]){const k=knob(box[on]);if(Math.hypot(k[0]-p[0],k[1]-p[1])<70){const r=box[on],o=on==='t'?[r[0]+r[2]/2,r[1]+r[3]/2]:[c.x*W,c.y*H-r[3]*.4];drag={o,z:Math.max(40,Math.hypot(p[0]-o[0],p[1]-o[1])),v:on==='t'?c.ts:c.s};return}}
  const h=inb(p,box.t)?'t':inb(p,box.f)?'f':'';if(!h){drag=null;return}if(h!==on||tab==='lk'){on=h;const n=h==='t'?'tx':'fr';if(tab!==n){tab=n;ui()}}
  /* 가장자리에서 멈춘 글은 보이는 자리부터 끈다 */if(h==='t'){c.tx=(box.t[0]+box.t[2]/2)/W;c.ty=(box.t[1]+box.t[3]/2)/H}drag=h==='t'?{h,dx:c.tx-p[0]/W,dy:c.ty-p[1]/H}:{h,dx:c.x-p[0]/W,dy:c.y-p[1]/H}}
function mv(e){if(!pts.has(e.pointerId)||!drag)return;const p=at(e),c=b.c[P];pts.set(e.pointerId,p);
  if(read){const d=p[0]-drag.x;if(!drag.m&&Math.abs(d)<26)return;if(calm()){drag.m=true;drag.d=d;return}const i=Q.indexOf(P)+(d<0?1:-1);drag.m=true;if(i<0||i>=Q.length){flip=null;return}flip={a:P,c:Q[i],k:cl(Math.abs(d)/W*1.15,0,.98)};return}
  if(drag.s){for(const v of(e.getCoalescedEvents&&e.getCoalescedEvents().length?e.getCoalescedEvents():[e])){const z=at(v),s=drag.s.p,n=s.length;if(Math.hypot(z[0]-s[n-2],z[1]-s[n-1])>5)s.push(Math.round(z[0]),Math.round(z[1]))}return}
  if(drag.z){let d;if(drag.o)d=Math.hypot(p[0]-drag.o[0],p[1]-drag.o[1]);else if(pts.size===2){const[a,f]=[...pts.values()];d=Math.hypot(a[0]-f[0],a[1]-f[1])}else return;const v=drag.v*d/drag.z;zoom(v/(on==='t'?c.ts:c.s));return}
  if(drag.h==='t'){c.tx=cl(p[0]/W+drag.dx);c.ty=cl(p[1]/H+drag.dy)}else if(drag.h){c.x=cl(p[0]/W+drag.dx,.05,.95);c.y=cl(p[1]/H+drag.dy,.2,1)}}
function up(e){const p=pts.get(e.pointerId);pts.delete(e.pointerId);if(!drag)return;const d=drag;if(read){drag=null;if(!p||flip&&flip.at)return;if(flip){flip.to=e.type==='pointerup'&&flip.k>.2?1:0;flip.at=performance.now();return}if(!d.m)return go(p[0]<W*.33?-1:1);if(d.d)go(d.d<0?1:-1);return}
  if(!pts.size)drag=null;else if(d.z)drag={};if(d.s){keep();return ui()}if(d.h||d.z)keep()}
function click(e){const h=s=>e.target.closest(s),c=b&&b.c[P];if(!b)return;let k;if(k=h('[data-q]'))return k.dataset.q==='back'?read?edit():shut():edit();
  if(k=h('[data-i]')){P=+k.dataset.i;t0=performance.now();return ui()}if(k=h('[data-t]')){tab=k.dataset.t;on=tab==='tx'?'t':tab==='fr'?'f':'';return ui()}
  if(k=h('[data-k]')){if(c.s===S0(c.k))c.s=S0(k.dataset.k);c.k=k.dataset.k;t0=performance.now();keep();return ui()}if(k=h('[data-c]')){col=k.dataset.c;return ui()}
  if(k=h('[data-f]')){b.font=k.dataset.f;keep();return ui()}if(k=h('[data-u]')){b.bub=+k.dataset.u;keep();return ui()}if(k=h('[data-b]')){b.bg=k.dataset.b;keep();return ui()}
  if(k=h('[data-l]')){if(b.look===k.dataset.l)return;b.look=k.dataset.l;keep();ui();return cast()}
  if(!(k=h('[data-g]')))return;const g=k.dataset.g;
  if(g==='add'){const o=b.c[b.c.length-1];b.c.push({...card(o.f,DEF[b.c.length%4]),...(o.s===S0(o.k)?{}:{s:o.s}),x:o.x,y:o.y,tx:o.tx,ty:o.ty,ts:o.ts});P=b.c.length-1;tab='tx';on='t';keep();return ui()}
  if(g==='hint'){/* 다른 장에 이미 있는 말은 건너뛴다 */const L=SAY.filter(x=>!b.c.some(o=>o.t.trim()===x)),s=L[sayN++%L.length];if(c.t.trim()&&!SAY.includes(c.t.trim()))return say(`예) ${s}`,3600);c.t=s;on='t';keep();return ui()}
  if(g==='l'||g==='r'){const j=P+(g==='l'?-1:1);if(!b.c[j])return;[b.c[P],b.c[j]]=[b.c[j],b.c[P]];P=j;keep();return ui()}
  if(g==='del'){if(has(c)&&!k.dataset.y){k.dataset.y=1;k.textContent='정말 뺄까요?';return}b.c.splice(P,1);P=cl(P,0,b.c.length-1);keep();return ui()}
  if(g==='undo'){c.ink.pop();keep();return ui()}if(g==='wipe'){if(!k.dataset.y){k.dataset.y=1;k.textContent='정말 지울까요?';return}c.ink=[];keep();return ui()}
  if(g==='who')return who();if(g==='read')return start();if(g==='prev')return go(-1);if(g==='next'){if(Q.indexOf(P)<Q.length-1)return go(1);if(flip)return;P=Q[0];u0=performance.now();return ui()}
  if(g==='film')return film();if(g==='print')return print();if(g==='save')return fontOk().then(()=>b&&give(flat(P,1),`한마디-${Date.now()}.jpg`))}
function start(){Q=used();if(!Q.length)return say('먼저 한 장에라도 한마디를 써 주세요');if(dirty)keep(1);if(!Q.includes(P))P=Q[0];const at=Q.indexOf(P);P=Q[at===Q.length-1?0:at];read=true;flip=null;u0=t0=performance.now();room()}
function edit(){read=false;flip=drag=null;pts.clear();room()}
async function shut(){cancelAnimationFrame(raf);tok++;const S=dirty?save():null,a=A;cv=null;pts.clear();drag=null;Works.leave();if(S)await S;b=null;A={};Object.values(a).forEach(x=>x&&x.end());if(!Works.el)Works.hub()}

/* ---------- 친구들을 불러 모은다. 새 모습이 준비된 다음에 바꾼다 ---------- */
async function cast(){const k=++tok,N={},look=b.look;for(const f of new Set(b.c.map(c=>c.f))){try{N[f]=await Toon.actor({...b.F[f],style:look})}catch(e){console.error(e);N[f]=null}if(k!==tok){Object.values(N).forEach(x=>x&&x.end());return false}}const o=A;A=N;Object.values(o).forEach(x=>x&&x.end());return Object.values(N).some(Boolean)}
const toons=async()=>(await Works.all()).filter(w=>w.kind==='toon'&&w.ex&&w.ex.art),fr=w=>({n:w.n,src:w.src,art:w.ex.art,eye:w.ex.eye}),grid=(L,a)=>`<div class="wkb">${L.map((w,i)=>`<button data-${a}="${i}"><img src="${w.src}" alt=""><span>${esc(w.n)}</span></button>`).join('')}</div>`;
async function who(){const L=await toons();open(`<h2>누가 말할까요?</h2>${grid(L,'i')}<label class="kpc"><input type="checkbox" id="wal"> 모든 장을 이 친구로</label>${More.FROM}<button class="tnext" data-new>새 친구 그리기</button>`);
  $('#sheet').onclick=async e=>{const k=e.target.closest('[data-i]');if(e.target.closest('[data-fr]')){const a=$('#wal').checked,i=P,B=b;return More.from('word',()=>who(),async w=>{if(b!==B)return;use(b,w,i,a);keep();ui();await cast()})}if(e.target.closest('[data-new]')){close();const i=P,B=b;dirty=true;await save();return away(w=>{w?(use(B,w,i),resume(B,i)):resume(B,i)})}if(!k)return;const w=L[+k.dataset.i],all=$('#wal').checked;close();use(b,w,P,all);keep();ui();await cast()}}
function use(B,w,i,all){B.F[w.id]=fr(w);(all?B.c:[B.c[i]]).forEach(c=>c.f=w.id);const S=new Set(B.c.map(c=>c.f));for(const k in B.F)if(!S.has(k))delete B.F[k]}
/* 친구를 새로 그리고 돌아온다 */
function away(f){cancelAnimationFrame(raf);tok++;const a=A;A={};b=null;cv=null;Works.leave();Object.values(a).forEach(x=>x&&x.end());Toon.open(null,f)}
async function resume(B,i){await begin(B);if(b===B){P=i;tab='fr';on='f';keep();ui()}}

/* ---------- 간직하기 ---------- */
function keep(now){dirty=true;clearTimeout(saveT);saveT=setTimeout(save,now===1?60:1200)}
async function save(){clearTimeout(saveT);if(!b||!dirty)return;const U=used();if(!U.length&&!b.id){dirty=false;return}dirty=false;const B=b,r=read;let c;read=true;try{c=flat(U.length?U[0]:0,.5)}finally{read=r}const n=(B.c.find(x=>x.t.trim())||{t:'한마디'}).t.trim().replace(/\s+/g,' ').slice(0,24),o=await Works.put({id:B.id=B.id||'w'+Date.now().toString(36)+Math.random().toString(36).slice(2,8),at:B.at,kind:'word',n,src:c.toDataURL('image/jpeg',.82),ex:{F:B.F,c:B.c,look:B.look,font:B.font,bub:B.bub,bg:B.bg}});if(o)B.id=o.id;else if(b===B)dirty=true}
addEventListener('pagehide',()=>{if(b&&dirty)save()});

/* ---------- 영상, 그림, 카드 ---------- */
const FL=.8,hold=c=>cl(2.6+c.t.trim().length*.13+(c.ink.length?1:0),3.2,7.5),total=()=>Q.reduce((n,i)=>n+hold(b.c[i]),0)+(Q.length-1)*FL,STILL={jump:.42,run:.3,walk:.24,dance:.5,fly:1.1,look:.8};
function flat(i,k){const c=mk(W*k,H*k),g=c.getContext('2d'),r=read;g.scale(k,k);read=true;try{page(g,i,STILL[b.c[i].k]||1.2)}finally{read=r}return c}
async function film(){if(flip)return;await fontOk();if(!b||!read)return;const T=[];let t=0;Q.forEach(i=>{T.push(t);t+=hold(b.c[i])+FL});const len=t-FL;
  await Works.film({w:W,h:H,len,label:'낙서 친구의 한마디',again:film,draw:(g,x)=>{let i=0;while(i<Q.length-1&&x>=T[i+1])i++;g.setTransform(1,0,0,1,0,0);const h=hold(b.c[Q[i]]),u=x-T[i];if(u>h&&i<Q.length-1)turn(g,Q[i],Q[i+1],ez((u-h)/FL),x);else page(g,Q[i],x,u)}});t0=performance.now()}
async function print(){await fontOk();if(!b)return;const L=[];for(let n=0;n<Q.length;n+=4){const[c,g]=Sheets.page(210,297);Q.slice(n,n+4).forEach((i,j)=>{const x=10+(j%2)*97.5,y=18+(j/2|0)*132;g.drawImage(flat(i,.75),x,y,92.5,123.33);g.strokeStyle='rgba(120,105,90,.6)';g.lineWidth=.25;g.setLineDash([2,2]);g.strokeRect(x,y,92.5,123.33);g.setLineDash([])});L.push(c)}
  Sheets.show('한마디 카드',L,'한마디-카드',print,`A4 세로로 ${L.length}장 인쇄해요. 점선을 따라 자르면 카드 ${Q.length}장이 돼요. 한쪽을 묶으면 넘겨 보는 작은 책이 돼요.`)}

/* ---------- 열기 ---------- */
const num=(v,a,z,d)=>Number.isFinite(+v)&&v!==null&&v!==''?cl(+v,a,z):d,pick=(L,v)=>L.some(x=>x[0]===v)?v:L[0][0],pic=u=>typeof u==='string'&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(u);
/* 간직한 묶음은 모양을 보고 연다. 파일로 불러온 것일 수도 있다 */
function read1(o){const x=o.ex||{},F={},S=x.F&&typeof x.F==='object'?x.F:{};for(const k in S)if(/^w[a-z0-9]{5,30}$/.test(k)&&S[k]&&pic(S[k].art)&&pic(S[k].src))F[k]={n:String(S[k].n||'').slice(0,24),src:S[k].src,art:S[k].art,eye:S[k].eye};const c=(Array.isArray(x.c)?x.c:[]).filter(c=>c&&F[c.f]).slice(0,MAX).map(c=>({f:c.f,t:typeof c.t==='string'?c.t.slice(0,60):'',k:pick(POSE,c.k),x:num(c.x,.05,.95,.5),y:num(c.y,.2,1,.92),s:num(c.s,.2,1.1,.68),tx:num(c.tx,0,1,.5),ty:num(c.ty,0,1,.22),ts:num(c.ts,.5,1.8,1),ink:(Array.isArray(c.ink)?c.ink:[]).filter(s=>s&&Array.isArray(s.p)&&s.p.length>1&&s.p.length<9999&&s.p.every(Number.isFinite)).map(s=>({c:PEN.includes(s.c)?s.c:PEN[0],p:s.p}))}));
  return c.length?{id:o.id,at:o.at,F,c,look:pick(Toon.LOOK,x.look),font:pick(FONT,x.font),bub:x.bub?1:0,bg:pick(BG,x.bg)}:null}
const fresh=w=>begin({at:Date.now(),F:{[w.id]:fr(w)},c:DEF.map(k=>card(w.id,k)),look:w.nw?w.ex.style:'pen',font:'hand',bub:0,bg:'cream'});
async function open1(o){if(!window.THREE)return say(window.No3D||'입체 그림을 불러오지 못했어요. 인터넷을 확인하고 새로고침해 주세요',4500);if(o){const d=read1(o);return d?begin(d):say('이 묶음을 열지 못했어요')}
  const all=await Works.all(),D=all.filter(w=>w.kind==='word'),L=all.filter(w=>w.kind==='toon'&&w.ex&&w.ex.art);
  open(`<h2>낙서 친구의 한마디</h2><p>${L.length?'한마디를 들려줄 친구를 골라요.':'말할 친구를 도감에서 데려오거나 직접 그려요. 종이에 그린 그림을 찍어도 돼요.'}</p>${L.length?grid(L,'i'):''}${More.FROM}<button class="tnext" data-new>${L.length?'새 친구 그리기':'친구 그리러 가기'}</button>${D.length?`<h3>전에 쓴 한마디</h3>${grid(D,'d')}`:''}`);$('#sheet').className='sheet wide';backTo=Works.hub;
  $('#sheet').onclick=e=>{const k=e.target.closest('[data-i]'),d=e.target.closest('[data-d]');if(e.target.closest('[data-fr]'))return More.from('word',()=>open1(),fresh);if(k){close();return fresh(L[+k.dataset.i])}if(d){close();return open1(D[+d.dataset.d])}if(e.target.closest('[data-new]')){close();Toon.open(null,w=>w?fresh(w):Works.hub())}}}
async function begin(n){fonts();b=n;P=0;read=false;flip=drag=null;dirty=false;tab='tx';on='t';A={};room();t0=performance.now();const z=document.createElement('div');z.className='busy';z.textContent='친구를 부르고 있어요';q('.mkc2').append(z);await new Promise(r=>setTimeout(r,50));fontOk();const ok=b===n&&await cast();z.remove();if(b===n&&!ok){say('친구를 불러오지 못했어요',3000);shut()}}
return{open:open1,with:fresh,ok:o=>!!read1(o),_:{page,turn,flat,film,total,used,save,start,go,get b(){return b},get A(){return A},get P(){return P},get box(){return box},get flip(){return flip}}}})();
