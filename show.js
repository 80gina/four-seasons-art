/* 숲 전시회: 지난 그림과 작업실 작품을 골라 화면 가득 천천히 넘긴다. 이름표와 고른 것은 이 기기에만 남는다.
   차례는 여는 벽(0), 작품(1..n), 닫는 벽(n+1). 자리 p가 소수일 때는 벽을 따라 걸어가는 중이다 */
window.Show=(function(){
const{cl,mk,img}=Works,B='"Gowun Batang","Batang",serif',D='"Gowun Dodum","Malgun Gothic",sans-serif',INK='#3f372f',SOFT='#6f6559',q=s=>document.querySelector(s),MAX=20,HOLD=7,WALK=1.6,ez=x=>{x=cl(x);return x*x*(3-2*x)};
const KEY='sagyeShow',SE=['봄','초여름','한여름','초가을','가을','늦가을','겨울'];
let V={t:'',n:{},p:null};try{const x=JSON.parse(localStorage.getItem(KEY));if(x&&typeof x==='object')V={t:String(x.t||''),n:x.n&&typeof x.n==='object'?x.n:{},p:Array.isArray(x.p)?x.p:null}}catch(_){}
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(V))}catch(_){}};
const day=at=>{const d=new Date(at);return`${d.getFullYear()}년 ${d.getMonth()+1}월 ${d.getDate()}일`};
let L=[],R=[],memo={};
/* 전시할 수 있는 것 모두 */
async function list(){await Past.ready;const W=await Works.all(),o=[{k:'now',s:null,th:await Stage.thumb(),n:'지금 그림',at:Date.now(),sn:st.season}];
  for(const x of Past.list())if(x.s)o.push({k:'p'+x.at,s:x.s,th:x.th,n:`${SE[x.s.season]||''} 숲`.trim(),at:x.at,sn:x.s.season});
  for(const w of W)o.push({k:w.id,w,th:w.src,n:w.n||Works.KN[w.kind]||'작품',at:w.at,sn:w.kind==='tree'&&w.ex?[0,2,4,6][w.ex.season]:-1});
  return o.sort((a,b)=>b.at-a.at)}
const name=o=>(V.n[o.k]&&V.n[o.k][0])||o.n,who=o=>(V.n[o.k]&&V.n[o.k][1])||'';
const chosen=()=>L.filter(o=>V.p.includes(o.k)).sort((a,b)=>a.at-b.at);
async function hub(){L=await list();const S=new Set(L.map(o=>o.k));V.p=V.p?V.p.filter(k=>S.has(k)):[];if(!V.p.length)V.p=L.slice(0,8).map(o=>o.k);pick()}
function pick(y=0){const n=V.p.length;open(`<h2>숲 전시회</h2><p>보여 주고 싶은 작품을 골라요. ${MAX}점까지 걸 수 있어요.</p><label class="field"><span>전시회 이름</span><input id="sht" maxlength="20" value="${esc(V.t)}" placeholder="우리 숲 전시회"></label><div class="shp">${L.map((o,i)=>`<button data-i="${i}" aria-pressed="${V.p.includes(o.k)}"><img loading="lazy" src="${o.th}" alt=""><span>${esc(name(o))}</span></button>`).join('')}</div><div class="shg"><button class="tnext" data-s="go" ${n?'':'disabled'}>전시 시작<small>${n}점</small></button><button class="tskip" data-s="tag" ${n?'':'disabled'}>이름표 쓰기</button></div>`);const E=q('#sheet');E.scrollTop=y;
  q('#sht').oninput=e=>{V.t=e.target.value;keep()};
  E.onclick=e=>{const b=e.target.closest('[data-i]'),s=e.target.closest('[data-s]');if(b){const k=L[+b.dataset.i].k,i=V.p.indexOf(k);if(i>=0)V.p.splice(i,1);else{if(V.p.length>=MAX)return say(`${MAX}점까지 걸 수 있어요`);V.p.push(k)}keep();return pick(E.scrollTop)}if(s)s.dataset.s==='go'?start():tags()}}
function tags(){const C=chosen();open(`<h2>이름표 쓰기</h2><p>작품 제목과 만든 사람을 적어요. 별명으로 적어도 좋아요.</p><div class="shn">${C.map((o,i)=>`<div><img src="${o.th}" alt=""><input data-n="${i}" maxlength="20" value="${esc(name(o))}" aria-label="작품 제목"><input data-w="${i}" maxlength="14" value="${esc(who(o))}" placeholder="만든 사람" aria-label="만든 사람"></div>`).join('')}</div><button class="tnext" data-s="go">전시 시작</button>`);backTo=()=>pick();
  q('#sheet').oninput=e=>{const d=e.target.dataset,i=d.n??d.w;if(i===undefined)return;const o=C[+i],a=V.n[o.k]||['',''];a[d.n!==undefined?0:1]=e.target.value.trim();V.n[o.k]=a;keep()};
  q('#sheet').onclick=e=>{if(e.target.closest('[data-s]'))start()}}

/* 지난 그림을 큰 그림으로 다시 그린다. 지금 그림은 그대로 되돌린다 */
async function stills(C,tell){const s0=JSON.stringify(st),sel0=sel;let i=0;Film.swap=1;sel=-1;
  try{for(const o of C){tell(++i);if(o.w){if(o.w.kind==='toon')o.a=await Toon.actor(o.w.ex).catch(()=>null);o.im=await img(o.w.src);continue}
    if(o.k!=='now'&&memo[o.k]){o.im=memo[o.k];continue}
    const s=o.s?{...JSON.parse(s0),...JSON.parse(JSON.stringify(o.s)),scene:'today'}:JSON.parse(s0);Object.assign(st,s);
    try{Stage.build(st,info);await Stage.ready();await new Promise(r=>setTimeout(r,60));Stage.settle();const c=await Stage.artShot((ART[st.art]||ART[0]).k,1200,1000);o.im=mk(1200,1000);o.im.getContext('2d').drawImage(c,0,0,1200,1000);if(o.k!=='now')memo[o.k]=o.im}catch(x){console.error(x);o.im=await img(o.th)}}}
  finally{const s=JSON.parse(s0);for(const k in st)if(!(k in s))delete st[k];Object.assign(st,s);sel=sel0;Film.swap=0;Stage.build(st,info)}
  return C.filter(o=>o.im||o.a)}

/* ---------- 그리기 ---------- */
let wall=null;
function back(W,H){if(wall&&wall.width===W&&wall.height===H)return wall;const c=wall=mk(W,H),g=c.getContext('2d'),y=H*.88,l=g.createLinearGradient(0,0,0,y);l.addColorStop(0,'#d9d0c0');l.addColorStop(.5,'#ece5d8');l.addColorStop(1,'#e0d7c7');g.fillStyle=l;g.fillRect(0,0,W,y);const f=g.createLinearGradient(0,y,0,H);f.addColorStop(0,'#a98c6b');f.addColorStop(1,'#c2a683');g.fillStyle=f;g.fillRect(0,y,W,H-y);g.fillStyle='#f6f1e7';g.fillRect(0,y-H*.016,W,H*.016);g.fillStyle='rgba(70,50,30,.18)';g.fillRect(0,y,W,H*.004);return c}
const text=(g,t,x,y,z,o={})=>{g.font=`${o.b||400} ${z}px ${o.f||B}`;while(o.w&&z>14&&g.measureText(t).width>o.w)g.font=`${o.b||400} ${--z}px ${o.f||B}`;g.fillStyle=o.c||INK;g.textAlign=o.a||'center';g.fillText(t,x,y)};
const title=()=>V.t.trim()||'우리 숲 전시회';
function panel(g,W,H,i,t,x0){const n=R.length,wide=W>H,u=Math.min(W,H)/900;g.save();g.translate(x0,0);
  if(i===0){const k=ez(t/1.4);g.globalAlpha=k;text(g,title(),W/2,H*.4,88*u,{b:700,w:W*.86});text(g,day(Date.now()),W/2,H*.4+74*u,32*u,{f:D,c:SOFT});text(g,`작품 ${n}점`,W/2,H*.4+124*u,32*u,{f:D,c:SOFT})}
  else if(i===n+1){const co=wide?Math.min(7,Math.max(3,Math.ceil(Math.sqrt(n*1.7)))):n>9?4:n>1?3:2,ro=Math.ceil(n/co),cw=Math.min(W*.88/co,H*.56/ro),y0=H*.13+(H*.56-ro*cw)/2;R.forEach((o,j)=>{const r=j/co|0,m=Math.min(co,n-r*co),x=W/2+(j%co-(m-1)/2)*cw,y=y0+(r+.5)*cw,a=cl((t-j*.09)/.6),z=cw*.8*(.9+.1*ez(a));g.globalAlpha=a;g.fillStyle='#fffdf8';g.shadowColor='rgba(60,40,20,.3)';g.shadowBlur=12*u;g.shadowOffsetY=5*u;g.fillRect(x-z/2,y-z/2,z,z);g.shadowColor='transparent';pic(g,o,x-z*.45,y-z*.45,z*.9,z*.9,0,1)});g.globalAlpha=cl(t/1);text(g,'함께 만들어 주어 고마워요',W/2,H*.8,46*u,{b:700,w:W*.86})}
  else{const o=R[i-1],bk=o.w&&['book','word','month','lens','atlas','run','mail','mtf','mdw','han'].includes(o.w.kind),ar=bk?o.im.width/o.im.height:o.w?1:1.2;let h=H*(wide?.7:.56),w=h*ar;const mw=W*(wide?.6:.84);if(w>mw){w=mw;h=w/ar}const x=wide?W*.40-w/2:W/2-w/2,y=wide?H*.43-h/2:H*.36-h/2,f=22*u,m=o.w&&!bk?26*u:0;
    /* 위에서 비추는 불빛 */const q=g.createRadialGradient(x+w/2,y+h*.35,h*.1,x+w/2,y+h*.45,h*1.05);q.addColorStop(0,'rgba(255,250,232,.85)');q.addColorStop(1,'rgba(255,250,232,0)');g.fillStyle=q;g.fillRect(x-h*.7,0,w+h*1.4,H*.87);
    g.shadowColor='rgba(50,35,20,.42)';g.shadowBlur=34*u;g.shadowOffsetY=16*u;g.fillStyle='#6d4c33';g.fillRect(x-f,y-f,w+f*2,h+f*2);g.shadowColor='transparent';g.fillStyle='rgba(255,235,205,.28)';g.fillRect(x-f,y-f,w+f*2,4*u);g.fillStyle='rgba(30,18,8,.4)';g.fillRect(x-4*u,y-4*u,w+8*u,h+8*u);g.fillStyle=o.w?'#f7efde':'#fffdf6';g.fillRect(x,y,w,h);pic(g,o,x+m,y+m,w-m*2,h-m*2,t,0);
    const lw=wide?W*.24:w*.86,lh=(who(o)?208:152)*u,lx=wide?Math.min(W-lw-W*.035,x+w+f+W*.035):W/2-lw/2,ly=wide?H*.5-lh/2:y+h+f+44*u;g.shadowColor='rgba(50,35,20,.25)';g.shadowBlur=10*u;g.shadowOffsetY=4*u;g.fillStyle='#fffdf8';g.fillRect(lx,ly,lw,lh);g.shadowColor='transparent';const cx=lx+lw/2;text(g,name(o),cx,ly+70*u,52*u,{b:700,w:lw*.88});if(who(o))text(g,who(o),cx,ly+126*u,38*u,{f:D,w:lw*.88});text(g,day(o.at),cx,ly+lh-28*u,28*u,{f:D,c:SOFT,w:lw*.88})}
  g.restore()}
/* 액자 속 그림. 숲 그림은 천천히 다가가고, 캐릭터는 인사하며 움직인다 */
function pic(g,o,x,y,w,h,t,still){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
  if(o.a){g.fillStyle='#f3ead6';g.fillRect(x,y,w,h);g.fillStyle='#dfe4c8';g.beginPath();g.ellipse(x+w/2,y+h*1.02,w*.75,h*.24,0,0,7);g.fill();if(still){if(o.im)fitIn(g,o.im,x+w*.12,y+h*.1,w*.76,h*.8)}else o.a.paint(g,x+w/2,y+h*.9,w*.78,t<2.6?'wave':t<5.4?'dance':'idle',t)}
  else if(o.w)fitIn(g,o.im,x,y,w,h,(['book','word','month','lens','atlas','run','mail','mtf','mdw','han'].includes(o.w.kind)?1:.98)+.02*Math.sin(t*.8)*(still?0:1));
  else{const z=1.02+(still?0:.1*cl(t/HOLD)),W=o.im.width,H=o.im.height,k=Math.max(w/W,h/H)*z;g.drawImage(o.im,x+w/2-W*k/2,y+h*.55-H*k*.55,W*k,H*k);if(!still&&o.sn>=4){g.translate(x,y);Works.sky(g,w,h,t+3,o.sn===6?{snow:1}:{fall:1})}}
  g.restore()}
function fitIn(g,i,x,y,w,h,z=1){const k=Math.min(w/i.width,h/i.height)*z;g.drawImage(i,x+w/2-i.width*k/2,y+h/2-i.height*k/2,i.width*k,i.height*k)}
/* a에서 c로 k만큼 걸어간 장면 */
function scene(g,a,c,k,ta,tc){const W=g.canvas.width,H=g.canvas.height;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.drawImage(back(W,H),0,0);if(k<=0)return panel(g,W,H,a,ta,0);const e=ez(k),d=c>a?1:-1;panel(g,W,H,a,ta,-d*e*W);panel(g,W,H,c,tc,d*(1-e)*W)}

/* ---------- 전시 화면 ---------- */
let el=null,cv=null,raf=0,P=0,F=null,t=0,run=true,last=0,hide=0,ac=null,mt=0,wake=null;
async function start(){const C=chosen();if(!C.length)return;close();el=document.createElement('div');el.id='shw';el.innerHTML='<canvas></canvas><div class="busy">작품을 걸고 있어요</div>';document.body.append(el);cv=el.firstChild;
  try{el.requestFullscreen&&el.requestFullscreen({navigationUI:'hide'}).catch(()=>{})}catch(_){}
  await new Promise(r=>setTimeout(r,60));try{await document.fonts?.ready;R=await stills(C,i=>{const b=q('#shw .busy');if(b)b.textContent=`작품을 걸고 있어요 (${i}/${C.length})`})}catch(x){console.error(x);R=[]}
  if(!el)return;if(!R.length){end();return say('작품을 걸지 못했어요. 다시 눌러 주세요',3500)}
  Stage.sleep(1);q('#shw .busy').remove();P=0;F=null;t=0;run=true;last=performance.now();el.insertAdjacentHTML('beforeend','<div class="shb"></div>');bar();el.onclick=click;el.onpointermove=show;size();show();try{wake=await navigator.wakeLock?.request('screen')}catch(_){}loop()}
function bar(){const b=q('#shw .shb');if(b)b.innerHTML=[['x','나가기'],['prev','이전'],['run',run?'멈추기':'이어 보기'],['next','다음'],['mu',ac?'음악 끄기':'음악 켜기'],['film','영상 만들기']].map(([k,n])=>`<button class="btn" data-k="${k}">${n}</button>`).join('')}
function show(){if(!el)return;el.classList.remove('off');clearTimeout(hide);hide=setTimeout(()=>{if(el&&run)el.classList.add('off')},3500)}
function size(){if(!cv)return;const r=el.getBoundingClientRect(),k=Math.min(1600/Math.max(r.width,r.height),Math.max(1,devicePixelRatio||1)*1.5);cv.width=Math.round(r.width*k);cv.height=Math.round(r.height*k)}addEventListener('resize',()=>setTimeout(size,80));
function to(i){const n=R.length+2;i=(i+n)%n;if(i===P)return;if(F)P=F.c;if(i===P)return;F={c:i,k:0,d:0}}
function loop(){if(!el)return;raf=requestAnimationFrame(loop);const n=performance.now(),d=Math.min(.1,(n-last)/1000);if(d<.03)return;last=n;if(document.hidden||Film.on)return;t+=d;const g=cv.getContext('2d');
  if(F){F.k+=d/WALK;if(F.k>=1){P=F.c;t=F.d;F=null}else{F.d+=d*.4;return scene(g,P,F.c,F.k,t,F.d)}}
  scene(g,P,P,0,t,0);if(run&&t>(P===0?4:P===R.length+1?9:HOLD))to(P+1)}
function music(on){clearInterval(mt);if(ac){ac.close().catch(()=>{});ac=null}if(on)try{ac=new(window.AudioContext||window.webkitAudioContext)();ac.resume();const f=()=>ac&&Film.music(ac,ac.destination,120);f();mt=setInterval(f,118e3)}catch(_){ac=null}}
function click(e){const b=e.target.closest('[data-k]');if(!b){if(el.classList.contains('off'))return show();return}show();const k=b.dataset.k;if(k==='x')return end();if(k==='prev')to((F?F.c:P)-1);if(k==='next')to((F?F.c:P)+1);if(k==='run'){run=!run;last=performance.now()}if(k==='mu')music(!ac);if(k==='film')return film();bar()}
function end(){cancelAnimationFrame(raf);music(0);clearTimeout(hide);try{wake&&wake.release()}catch(_){}wake=null;if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});if(el)el.remove();el=cv=null;wall=null;Stage.sleep(0);render()}
document.addEventListener('keydown',e=>{if(!el||Film.on)return;const k={ArrowRight:'next',ArrowLeft:'prev',' ':'run',Escape:'x'}[e.key];if(!k)return;e.preventDefault();const b=el.querySelector(`[data-k=${k}]`);if(b)b.click()});
/* 영상은 열 점까지. 여는 벽 3초, 작품마다 4초와 걷기 1초, 닫는 벽 4초 */
async function film(){music(0);bar();const all=R,h0=wall;R=all.slice(0,10);if(all.length>10)say('영상에는 앞의 열 점이 들어가요',2600);const n=R.length,S=[3,...R.map(()=>4),4],W=1,A=[];let a=0;S.forEach(s=>{A.push(a);a+=s+W});const len=a-W,wide=innerWidth>innerHeight,r=[P,t];
  try{await Works.film({w:wide?1600:1080,h:wide?900:1600,len,label:title(),again:hub,draw:(g,x)=>{let i=0;while(i<n+1&&x>=A[i+1])i++;const u=x-A[i],k=(u-S[i])/W;v=i?u+.4:u+1.4;k>0&&i<n+1?scene(g,i,i+1,k,v,(u-S[i])*.4):scene(g,i,i,0,v,0)}})}
  finally{R=all;wall=null;[P,t]=r;last=performance.now()}if(q('#veil')&&!q('#veil').hidden)end()}
return{hub,_:{list,stills,scene,start,end,to,film,get R(){return R},get P(){return P},set run(v){run=v},V}}})();
