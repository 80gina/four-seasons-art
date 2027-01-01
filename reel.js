/* 장면 잇기: 앱에서 찍은 짧은 영상, 갤러리의 영상과 사진, 글을 자막과 함께 한 영상으로 잇는다.
   담은 영상은 이 기기의 sagyeReel 저장소에만 남는다. 이을 때는 차례로 틀면서 새로 담는다 */
window.Reel=(function(){
const{cl,mk,img}=Works,B='"Gowun Batang","Batang",serif',INK='#4b423a',MAX=12,LONG=180,q=s=>el&&el.querySelector(s),ez=k=>{k=cl(k);return k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2};
/* ---------- 저장소 ---------- */
let db;const ready=new Promise(ok=>{try{const r=indexedDB.open('sagyeReel',1);r.onupgradeneeded=()=>{r.result.createObjectStore('clip',{keyPath:'id'});r.result.createObjectStore('reel',{keyPath:'id'})};r.onsuccess=()=>ok(db=r.result);r.onerror=r.onblocked=()=>ok(null)}catch(_){ok(null)}});
const run=async(n,m,f)=>{await ready;if(!db)return null;return new Promise(ok=>{try{const t=db.transaction(n,m),r=f(t.objectStore(n));t.oncomplete=()=>ok(r&&r.result!==undefined?r.result:true);t.onerror=t.onabort=()=>ok(null)}catch(_){ok(null)}})};
const RATIO=[['tall','세로로 길게',1080,1920],['book','그림책',1080,1440],['wide','가로로 넓게',1920,1080]],TR=[['fade','스르르'],['page','종이 넘기기'],['cut','바로']],CAP=[['paper','종이 띠'],['clear','또렷한 글자']],SND=[['music','음악'],['scene','장면 소리'],['both','둘 다'],['none','소리 없이']],POS=[['b','아래'],['m','가운데'],['t','위']];
const NEW=()=>({id:'now',title:'',end:'',ratio:'tall',tr:'fade',cap:'paper',snd:'music',tpl:'',S:[]});
let P=null,el=null,cv=null,cx=null,sel=0,tab='sc',want=null,under=null,E=null,raf=0,saveT=0,tok=0;
async function load(){if(P)return P;const o=await run('reel','readonly',s=>s.get('now'));P=o&&Array.isArray(o.S)?{...NEW(),...o}:NEW();return P}
const save=()=>{clearTimeout(saveT);saveT=0;return P&&run('reel','readwrite',s=>{s.put(P)})},later=()=>{clearTimeout(saveT);saveT=setTimeout(save,400)};
addEventListener('pagehide',()=>saveT&&save());
/* 어느 장면에도 쓰이지 않는 영상만 지운다 */
const sweep=ids=>{const use=new Set(P.S.map(s=>s.clip));ids=ids.filter(i=>i&&!use.has(i));return ids.length&&run('clip','readwrite',s=>{ids.forEach(i=>s.delete(i))})};

/* ---------- 이야기 틀: 활동지의 장면 순서와 같다. c 자막, h 채울 거리, m 만들 곳 ---------- */
const TPL={
 ink:['먹 붓이 그린 숲','선 하나가 나무가 되고 손님이 찾아와요','wash',[['붓으로 선 하나를 그었어요'],['선은 나무가 되었어요'],['첫 손님이 찾아왔어요'],['비가 내리자'],['잎이 우거지고'],['무지개가 떴어요']]],
 water:['물길을 이어 주는 붓','물고기가 집으로 돌아가요','wash',[['물고기 한 마리가 연못에 있어요'],['집에 가고 싶은데 길이 없어요'],['붓으로 물길을 이어 주었어요'],['물고기가 헤엄쳐 가요'],['드디어 집에 왔어요']]],
 word:['낙서 친구의 한마디','짧은 말 네 장','toon',[['','예) 빨리 가고 싶으면 천천히 걸어 봐'],['','예) 가끔은 아무것도 하지 않아도 돼'],['','예) 한 걸음도 앞으로 간 거야'],['','예) 얼마나 왔는지 한번 돌아봐']]],
 trees:['나무 도감','닮은 나무 세 그루 견주기','tree',[['','첫째 나무의 이름과 특징'],['','둘째 나무의 이름과 특징'],['','셋째 나무의 이름과 특징']]],
 run:['모습이 바뀌는 달리기','곳마다 다른 재료로 변신해요','run',[['종이 위에서 뛰어나왔어요'],['찰흙 위에서는 찰흙 인형'],['접힌 종이에서는 종이 인형'],['물속에서는 번지는 먹'],['불빛 앞에서는 반짝이는 선'],['문을 열고 집으로 돌아가요']]],
 bio:['이달의 생물','한 생물을 소개해요','month',[['','안녕, 내 이름은…'],['','이렇게 생겼어요'],['','이렇게 먹고 살아요'],['','계절마다 이렇게 지내요'],['','이런 일이 힘들어요'],['','함께 지켜 주세요']]],
 four:['한 나무의 사계절','같은 자리에서 본 네 계절','tree',[['봄, 새잎이 났어요'],['여름, 그늘이 깊어요'],['가을, 잎이 물들어요'],['겨울, 봄을 품고 있어요']]]};
function useTpl(k){const D=TPL[k][3],old=P.S,N=D.map(([c,h],i)=>{const o=old[i],mine=o&&o.cap&&!o.auto;return{...(o||blank()),cap:mine?o.cap:c,auto:!mine,hint:h||'',make:TPL[k][2]}});for(const o of old.slice(D.length))if(o.clip||o.cap&&!o.auto)N.push(o);P.S=N.slice(0,MAX);P.tpl=k;if(!P.title||P.tauto){P.title=TPL[k][0];P.tauto=true}sel=0;tab='sc';save();ui();rest()}
const blank=()=>({id:Works.uid(),clip:'',kind:'',cap:'',pos:'b',len:0,from:0,hint:'',make:''});

/* ---------- 담기 ---------- */
const ev=(o,n,ms)=>new Promise((ok,no)=>{const t=setTimeout(()=>end(no),ms),end=f=>{clearTimeout(t);o.removeEventListener(n,y);o.removeEventListener('error',x);f()},y=()=>end(ok),x=()=>end(no);o.addEventListener(n,y);o.addEventListener('error',x)});
const vid=src=>{const v=document.createElement('video');v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';v.src=src;v.load();return v};
/* 새로 담은 영상은 길이가 없거나 짧게 적혀 있어, 늘 끝까지 가 보고 안다 */
/* 자리를 옮긴 바로 뒤에는 그림이 아직 풀리지 않아 초록 칸이 나올 때가 있다. 진짜 그림이 나올 때까지 잠깐 기다린다 */
const green=c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,n=d.length/4,s=Math.max(1,n/40|0);for(let i=0;i<n;i+=s){const p=i*4;if(d[p]>12||d[p+2]>12||d[p+1]<60||d[p+1]>160)return false}return true};
async function snap(v,w,h){const c=mk(w,h),g=c.getContext('2d');for(let i=0;i<12;i++){g.drawImage(v,0,0,w,h);if(v.readyState>1&&!green(c))break;await new Promise(r=>setTimeout(r,90))}return c}
async function look(blob){const u=URL.createObjectURL(blob),v=vid(u);try{if(v.readyState<1)await ev(v,'loadedmetadata',12000);let d=0;for(let i=0;i<6;i++){const e=ev(v,'seeked',9000);v.currentTime=1e7;await e;await new Promise(r=>setTimeout(r,60));const n=Number.isFinite(v.duration)?v.duration:v.currentTime;if(n&&Math.abs(n-d)<.05)break;d=n}if(!v.videoWidth||d<.2)throw 0;
    const s=ev(v,'seeked',8000);v.currentTime=Math.min(d*.5,2);await s;const k=320/Math.max(v.videoWidth,v.videoHeight),c=await snap(v,Math.round(v.videoWidth*k),Math.round(v.videoHeight*k));return{dur:d,w:v.videoWidth,h:v.videoHeight,th:c.toDataURL('image/jpeg',.8)}}finally{v.removeAttribute('src');v.load();URL.revokeObjectURL(u)}}
async function lookPic(blob,alpha){const u=URL.createObjectURL(blob);try{const i=await img(u);if(!i||!i.width)throw 0;const z=Math.min(1,1920/Math.max(i.width,i.height)),c=mk(i.width*z,i.height*z);c.getContext('2d').drawImage(i,0,0,c.width,c.height);const b=await new Promise(r=>c.toBlob(r,alpha?'image/png':'image/jpeg',.9)),k=320/Math.max(c.width,c.height),s=mk(c.width*k,c.height*k);s.getContext('2d').drawImage(c,0,0,s.width,s.height);return{blob:b,w:c.width,h:c.height,th:s.toDataURL(alpha?'image/png':'image/jpeg',.8)}}finally{URL.revokeObjectURL(u)}}
/* 자리를 정했으면 그 자리에, 아니면 틀의 첫 빈자리에, 아니면 맨 뒤에 */
async function put(blob,n,kind,alpha){await load();const w=want&&P.S.find(s=>s.id===want&&!s.clip),t=w||P.S.find(s=>!s.clip&&s.make);if(!t&&P.S.length>=MAX){say(`장면은 ${MAX}개까지 이을 수 있어요. 안 쓰는 장면을 빼 주세요`,3600);return false}
  let i;try{i=kind==='pic'?await lookPic(blob,alpha):await look(blob)}catch(_){say(kind==='pic'?'이 사진을 열지 못했어요':'이 영상은 이 기기에서 열 수 없어요. 다른 영상을 골라 주세요',4000);return false}
  const id=Works.uid();if(!await run('clip','readwrite',s=>{s.put({id,blob:i.blob||blob})})){say('이 기기에 자리가 없어 담지 못했어요. 안 쓰는 장면을 빼고 다시 해 주세요',4500);return false}try{navigator.storage?.persist?.().catch(()=>{})}catch(_){}
  const o={clip:id,kind,n,w:i.w,h:i.h,th:i.th,alpha:alpha?1:0,dur:i.dur||0,from:0,len:kind==='pic'?4:i.dur>14?8:0};let s=t;if(s)Object.assign(s,o);else{s={...blank(),...o};P.S.push(s)}want=null;sel=P.S.indexOf(s);await save();return true}
const add=(blob,n)=>put(blob,n,'video');
async function files(F){let ok=0;for(const f of F){const v=f.type.startsWith('video/')||/\.(mp4|mov|webm|m4v)$/i.test(f.name);say('담고 있어요',9000);if(await put(f,v?'갤러리 영상':'갤러리 사진',v?'video':'pic',false))ok++;else break}if(ok){say(ok>1?`장면 ${ok}개를 담았어요`:'장면을 담았어요');close()}ui();rest()}
const pick=(()=>{const i=document.createElement('input');i.type='file';i.accept='video/*,image/*';i.multiple=true;i.hidden=true;i.onchange=()=>{const F=[...i.files].slice(0,MAX);i.value='';if(F.length)files(F)};document.body.append(i);return i})();

/* ---------- 차례와 길이 ---------- */
const dur=s=>!s.clip?Math.max(2.6,1.6+s.cap.length*.09):s.kind==='pic'?s.len||4:Math.max(.8,Math.min(s.len||60,s.dur-(s.from||0)));
function plan(only){const L=[];if(only)L.push({k:'sc',s:only,d:dur(only)});else{if(P.title.trim())L.push({k:'title',t:P.title.trim(),d:2.8});for(const s of P.S)if(s.clip||s.cap.trim())L.push({k:'sc',s,d:dur(s)});if(P.end.trim())L.push({k:'end',t:P.end.trim(),d:2.8})}
  const x=P.tr==='cut'?0:.6;let t=0;L.forEach((g,i)=>{g.at=t;t+=g.d-(i<L.length-1?Math.min(x,g.d*.3):0);g.x=i?Math.min(x,L[i-1].d*.3):0});return{L,len:L.length?L[L.length-1].at+L[L.length-1].d:0}}

/* ---------- 그리기 ---------- */
const papers={},paper=(w,h)=>papers[w+'x'+h]||(papers[w+'x'+h]=Film.paper(w,h));
function wrap(g,t,w){const out=[];for(const p of t.split('\n')){let l='';for(let a of p.split(' ')){while(g.measureText(a).width>w){if(l){out.push(l);l=''}let n=a.length;while(n>1&&g.measureText(a.slice(0,n)).width>w)n--;out.push(a.slice(0,n));a=a.slice(n)}const m=l?l+' '+a:a;if(l&&g.measureText(m).width>w){out.push(l);l=a}else l=m}out.push(l)}return out}
function caption(g,t,W,y,a,k){if(a<=0||!t)return;g.save();g.globalAlpha=a;g.textAlign='center';g.textBaseline='middle';let z=68*k,L;for(;;z*=.9){g.font=`700 ${z}px ${B}`;L=wrap(g,t,W*.8);if(L.length<=3||z<34*k)break}const lh=z*1.42,h=L.length*lh,Y=y+(1-a)*14*k;
  if(P.cap==='paper'){const w=Math.max(...L.map(l=>g.measureText(l).width))+z*1.5,x=W/2-w/2,yy=Y-h/2-z*.42,H=h+z*.84;g.shadowColor='rgba(60,45,30,.28)';g.shadowBlur=22*k;g.shadowOffsetY=5*k;g.fillStyle='rgba(255,251,241,.95)';g.beginPath();if(g.roundRect)g.roundRect(x,yy,w,H,z*.34);else g.rect(x,yy,w,H);g.fill();g.shadowColor='transparent';g.fillStyle=INK}
  L.forEach((l,i)=>{const yy=Y-h/2+lh*(i+.5);if(P.cap!=='paper'){g.lineJoin='round';g.lineWidth=z*.2;g.strokeStyle='rgba(45,35,26,.82)';g.strokeText(l,W/2,yy);g.fillStyle='#fffdf6'}g.fillText(l,W/2,yy)});g.restore()}
const blur=mk(18,18),bg2=blur.getContext('2d');
function back(g,im,W,H){bg2.imageSmoothingQuality='high';bg2.drawImage(im,0,0,18,18);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';const m=W*.06;g.drawImage(blur,1,1,16,16,-m,-m,W+m*2,H+m*2);g.fillStyle='rgba(251,246,234,.34)';g.fillRect(0,0,W,H)}
/* 한 토막. im은 지금 보이는 영상이나 사진, u는 토막 안의 시간 */
function part(g,G,u,im,W,H){const k=Math.min(W,H)/1080;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;
  if(G.k!=='sc'){g.drawImage(paper(W,H),0,0);const a=cl(u/.9);g.save();g.textAlign='center';g.textBaseline='middle';g.fillStyle='#6b2438';let z=(G.k==='title'?104:76)*k,L;for(;;z*=.92){g.font=`700 ${z}px ${B}`;L=wrap(g,G.t,W*.8);if(L.length<=3||z<40*k)break}g.globalAlpha=a;L.forEach((l,i)=>g.fillText(l,W/2,H*.48+(i-(L.length-1)/2)*z*1.4+(1-a)*16*k));g.restore();return}
  const s=G.s,cap=s.cap.trim();if(!s.clip||!im){g.drawImage(paper(W,H),0,0);if(cap){g.save();g.textAlign='center';g.textBaseline='middle';g.fillStyle=INK;let z=82*k,L;for(;;z*=.92){g.font=`700 ${z}px ${B}`;L=wrap(g,cap,W*.78);if(L.length<=5||z<36*k)break}const a=cl(u/.7);g.globalAlpha=a;L.forEach((l,i)=>g.fillText(l,W/2,H/2+(i-(L.length-1)/2)*z*1.5));g.restore()}return}
  const w=s.w,h=s.h,pad=s.alpha?.84:1;let z=Math.min(W/w,H/h)*pad;/* 조금만 남으면 꽉 채운다 */const full=Math.max(W/w,H/h);if(!s.alpha&&full/z<1.09)z=full;if(s.kind==='pic')z*=1+.045*cl(u/G.d);const ww=w*z,hh=h*z,free=Math.max(0,H-hh),y=free*(cap&&s.pos==='b'?.24:cap&&s.pos==='t'?.76:.5);
  if(s.alpha)g.drawImage(paper(W,H),0,0);else if(ww<W-2||hh<H-2)back(g,im,W,H);
  g.imageSmoothingQuality='high';g.drawImage(im,W/2-ww/2,hh>H?H/2-hh/2:y,ww,hh);
  if(cap){const band=free*.76,a=Math.min(cl((u-.35)/.5),cl((G.d-u)/.25));caption(g,cap,W,s.pos==='m'?H/2:s.pos==='t'?(band>200*k?band/2:H*.12):(band>200*k?H-band/2:H*.88),G.still?1:a,k)}}

/* ---------- 틀기: 지금 것과 다음 것만 열어 둔다 ---------- */
function engine(R,snd){const M=new Map();let A=null,dead=false,off=mk(2,2);
  const drop=i=>{const o=M.get(i);if(!o)return;M.delete(i);o.gone=true;if(o.v){o.v.pause();o.v.removeAttribute('src');o.v.load()}if(o.u)URL.revokeObjectURL(o.u)};
  function need(i){const G=R.L[i];if(!G||dead)return null;let o=M.get(i);if(o)return o.p;o={th:null,im:null};M.set(i,o);const s=G.s;if(!s||!s.clip)return o.p=Promise.resolve();
    return o.p=(async()=>{o.th=await img(s.th);const c=await run('clip','readonly',q=>q.get(s.clip));if(o.gone||!c||!c.blob)return;o.u=URL.createObjectURL(c.blob);if(s.kind==='pic'){o.im=await img(o.u);return}
      const v=o.v=vid(o.u);v.muted=!snd;try{if(v.readyState<2)await ev(v,'loadeddata',12000);const f=s.from||0;if(f>.05){const e=ev(v,'seeked',8000);v.currentTime=f;await e}await snap(v,160,160);if(!o.gone)o.im=v}catch(_){}})()}
  function play(o,G){if(!o||!o.v||!o.im||o.on)return;o.on=true;if(A&&snd&&!o.src)try{o.src=A.ac.createMediaElementSource(o.v);const g=A.ac.createGain(),t=A.ac.currentTime;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+.3);g.gain.setValueAtTime(1,t+Math.max(.4,G.d-.6));g.gain.linearRampToValueAtTime(0,t+Math.max(.7,G.d-.05));o.src.connect(g);g.connect(A.dest)}catch(_){}o.v.play().catch(()=>{if(o.gone)return;o.v.muted=true;o.v.play().catch(()=>{})})}
  const vis=()=>{for(const o of M.values())if(o.v&&o.on)document.hidden?o.v.pause():!o.v.ended&&o.v.play().catch(()=>{})};document.addEventListener('visibilitychange',vis);
  function frame(g,t){const W=g.canvas.width,H=g.canvas.height;let i=0;while(i<R.L.length-1&&t>=R.L[i+1].at)i++;const G=R.L[i],p=i&&t<G.at+G.x?i-1:-1;need(i);need(i+1);for(const j of[...M.keys()])if(j<(p<0?i:p)||j>i+1)drop(j);
    const pic=j=>{const o=M.get(j);if(!o)return null;play(o,R.L[j]);return o.im||o.th};if(p<0)return part(g,G,t-G.at,pic(i),W,H);
    const O=R.L[p],k=ez((t-G.at)/G.x);part(g,O,t-O.at,pic(p),W,H);if(off.width!==W||off.height!==H){off.width=W;off.height=H}part(off.getContext('2d'),G,t-G.at,pic(i),W,H);g.setTransform(1,0,0,1,0,0);
    if(P.tr==='page'){const x=(1-k)*W;g.fillStyle=`rgba(50,38,26,${.25*k})`;g.fillRect(0,0,W,H);const s=g.createLinearGradient(x-W*.05,0,x,0);s.addColorStop(0,'rgba(50,38,26,0)');s.addColorStop(1,'rgba(50,38,26,.3)');g.fillStyle=s;g.fillRect(x-W*.05,0,W*.05,H);g.drawImage(off,x,0)}else{g.globalAlpha=k;g.drawImage(off,0,0);g.globalAlpha=1}}
  return{need,frame,sound:(ac,dest)=>{A={ac,dest}},stop(){dead=true;document.removeEventListener('visibilitychange',vis);for(const j of[...M.keys()])drop(j)}}}

/* ---------- 화면 ---------- */
const total=()=>plan().len,sec=n=>{n=Math.round(n);return n<60?n+'초':`${n/60|0}분${n%60?' '+n%60+'초':''}`};
async function open1(){await load();close();if(el)return ui();under=Works.el&&Works.el.isConnected?Works.el:null;if(under)under.remove();else Stage.sleep(1);
  el=document.createElement('div');el.id='mkr';el.className='rel';el.innerHTML=`<div class="mkt"><button class="btn" data-r="back">${ic(I.back)}돌아가기</button><b>장면 잇기</b><span></span></div><div class="mkc2"><canvas aria-label="이어 붙인 영상 미리보기"></canvas><button class="rpl" data-r="play"></button></div><div class="mkb2"></div>`;document.body.append(el);cv=q('canvas');cx=cv.getContext('2d');sel=cl(sel,0,Math.max(0,P.S.length-1));tab='sc';
  el.onclick=click;el.oninput=typed;el.onchange=e=>{if(e.target.id==='rfr'){save();rest()}};shape();ui();rest()}
function shut(){if(!el)return;stop();if(saveT)save();el.remove();el=cv=null;tok++;if(under){document.body.append(under);under=null;dispatchEvent(new Event('resize'))}else{Stage.sleep(0);render()}}
function leaveAll(){const u=under;shut();if(u){Works.quiet(700);/* 넘겨 보던 중이면 두 번 돌아가야 나온다 */for(let i=0;i<2&&Works.el;i++){const b=Works.el.querySelector('[data-q="back"]');if(b)b.click()}close()}}
function shape(){const r=RATIO.find(x=>x[0]===P.ratio);cv.width=r[2]/2;cv.height=r[3]/2;size()}
const size=()=>{if(cv&&cv.isConnected){const r=RATIO.find(x=>x[0]===P.ratio);Works.fit(cv,r[2]/r[3])}};addEventListener('resize',()=>setTimeout(size,60));
const row=(L,v,a)=>`<div class="rw" role="group">${L.map(([k,n])=>`<button data-${a}="${k}" aria-pressed="${String(k)===String(v)}">${n}</button>`).join('')}</div>`;
const MK={toon:'캐릭터 살리기',mtf:'숲 스타일 공방',mdw:'들꽃 꽃밭',han:'한지 화실',wash:'수채화 이야기',muk:'먹 이야기',way:'물길 잇기',tree:'3D 나무',run:'모습이 바뀌는 달리기',mail:'편지 꾸러미',word:'낙서 친구의 한마디',month:'이달의 생물',lens:'종이 카메라',atlas:'나무 도감'};
function ui(){const b=q('.mkb2');if(!b)return;const s=P.S[sel],Y=q('.rls')?q('.rls').scrollLeft:0,n=P.S.length;
  b.innerHTML=`<div class="rls">${P.S.map((o,i)=>`<button data-i="${i}" aria-pressed="${i===sel}" aria-label="${i+1}번째 장면${o.clip?'':', 비어 있어요'}">${o.th?`<img src="${o.th}" alt="">`:`<u>${o.cap?'글':'빈칸'}</u>`}<em>${i+1}</em></button>`).join('')}${n<MAX?`<button class="ad" data-r="add" aria-label="장면 더하기">${ic('M12 5v14M5 12h14')}</button>`:''}</div>${row([['sc','장면'],['tp','이야기 틀'],['lk','모양'],['sd','제목과 소리']],tab,'t')}<div class="rbd">`+
  (tab==='sc'?!s?`<p class="tip2">짧은 영상과 사진을 차례로 담고 자막을 쓰면 한 영상이 돼요</p><div class="tw"><button class="btn main" data-r="add">장면 더하기</button><button class="btn main" data-t="tp">이야기 틀 고르기</button></div>`:
    `<div class="act"><input id="rcp" maxlength="60" value="${esc(s.cap)}" placeholder="${esc(s.hint||'이 장면의 자막을 써요')}" aria-label="${sel+1}번째 장면 자막"></div>${s.clip?`${row(POS,s.pos,'p')}${row(s.kind==='pic'?[[3,'3초'],[4,'4초'],[6,'6초']]:[[0,'끝까지'],...[3,5,8,12].filter(x=>x<s.dur-.3).map(x=>[x,x+'초'])],s.len,'l')}${s.kind==='video'&&s.len&&s.dur-s.len>.3?`<label class="sl">어디부터<input type="range" id="rfr" min="0" max="${(s.dur-s.len).toFixed(1)}" step=".1" value="${s.from}"></label>`:''}`:`<button class="btn main rfl" data-r="fill">영상이나 사진 넣기</button>`}<div class="tw th3"><button class="btn" data-r="l"${sel?'':' disabled'}>앞으로</button><button class="btn" data-r="r"${sel<n-1?'':' disabled'}>뒤로</button><button class="btn" data-r="del">빼기</button></div>`:
   tab==='tp'?`<div class="rtp">${Object.entries(TPL).map(([k,t])=>`<button data-k="${k}" aria-pressed="${P.tpl===k}"><b>${t[0]}</b><small>${t[1]}, 장면 ${t[3].length}개</small></button>`).join('')}</div>`:
   tab==='lk'?`<div class="rlk"><span>크기</span>${row(RATIO,P.ratio,'z')}<span>넘김</span>${row(TR,P.tr,'x')}<span>자막</span>${row(CAP,P.cap,'c')}</div>`:
   `<div class="act"><input id="rti" maxlength="30" value="${esc(P.title)}" placeholder="처음에 나올 제목" aria-label="처음에 나올 제목"></div><div class="act"><input id="ren" maxlength="40" value="${esc(P.end)}" placeholder="마지막에 나올 말. 예) 만든 사람" aria-label="마지막에 나올 말"></div><div class="rlk"><span>소리</span>${row(SND,P.snd,'s')}</div>${n?'<button class="btn rfl" data-r="new">모두 비우고 새로 시작</button>':''}`)
  +`</div><button class="btn go" data-r="film" style="min-height:54px;font-size:18px;justify-content:center"${plan().L.length?'':' disabled'}>한 영상으로 만들기${total()?`, ${sec(total())}`:''}</button>`;
  const r=q('.rls');r.scrollLeft=Y;const c=r.children[sel];if(c&&(c.offsetLeft<r.scrollLeft||c.offsetLeft+c.offsetWidth>r.scrollLeft+r.clientWidth))r.scrollLeft=c.offsetLeft-r.clientWidth/2+c.offsetWidth/2;for(const y of el.querySelectorAll('.rw [aria-pressed=true]'))y.parentNode.scrollLeft=Math.max(0,y.offsetLeft+y.offsetWidth-y.parentNode.clientWidth+30);btn();size()}
const btn=()=>{const b=q('.rpl');if(!b)return;b.hidden=!plan().L.length;b.classList.toggle('on',!!raf);b.setAttribute('aria-label',raf?'멈추기':'미리보기');b.innerHTML=raf?'':ic('M8 5l11 7-11 7z')};
/* 멈춰 있을 때는 고른 장면의 한 순간 */
async function rest(){if(!cv||raf)return;const k=++tok,s=P.S[sel],W=cv.width,H=cv.height;if(!s){part(cx,{k:P.title?'title':'end',t:P.title||'짧은 장면을 모아 이야기를 만들어요',d:3},3,null,W,H);return}
  const G={k:'sc',s,d:dur(s),still:1};const th=s.th&&await img(s.th);if(k!==tok||!cv)return;part(cx,G,1.5,th||null,W,H);if(!s.clip)return;
  const c=await run('clip','readonly',o=>o.get(s.clip));if(k!==tok||!cv||!c||!c.blob)return;const u=URL.createObjectURL(c.blob);let v=null;try{let im;if(s.kind==='pic')im=await img(u);else{v=vid(u);if(v.readyState<2)await ev(v,'loadeddata',9000);const e=ev(v,'seeked',6000);v.currentTime=Math.min(s.dur-.1,(s.from||0)+Math.min(1,dur(s)/2));await e;im=await snap(v,v.videoWidth,v.videoHeight)}if(k===tok&&cv&&!raf&&im){LA=im;LS=s.id;part(cx,G,1.5,LA,W,H)}}catch(_){}finally{if(v){v.removeAttribute('src');v.load()}URL.revokeObjectURL(u)}}
let LA=null,LS='';const again=()=>{const s=P.S[sel];if(!cv||raf)return;if(s&&s.clip&&LS===s.id)part(cx,{k:'sc',s,d:dur(s),still:1},1.5,LA,cv.width,cv.height);else rest()};
function stop(){if(raf)cancelAnimationFrame(raf);raf=0;if(E){E.stop();E=null}}
async function play(){if(raf){stop();btn();return rest()}const R=plan();if(!R.L.length)return;tok++;document.activeElement?.blur?.();raf=-1;btn();const e=E=engine(R,P.snd==='scene'||P.snd==='both');await e.need(0);if(E!==e||!cv)return;let last=performance.now(),t=0;
  const f=()=>{if(E!==e||!cv)return;const n=performance.now();if(!document.hidden)t+=Math.min(.12,(n-last)/1000);last=n;if(t>=R.len){stop();btn();return rest()}e.frame(cx,t);raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
async function film(){stop();btn();const R=plan(),r=RATIO.find(x=>x[0]===P.ratio);if(!R.L.length)return;if(R.len>LONG)return say(`한 영상은 ${sec(LONG)}까지예요. 장면 길이를 줄여 주세요`,3800);await save();const sc=P.snd==='scene'||P.snd==='both',e=engine(R,sc);say('장면을 준비하고 있어요');await Promise.all([e.need(0),e.need(1)]);if(!el){e.stop();return}
  try{await Works.film({w:r[2],h:r[3],len:R.len,label:DONE,again:film,sound:P.snd!=='none',tune:P.snd==='music'?undefined:(ac,dest)=>{if(P.snd==='both'){const g=ac.createGain();g.gain.value=.4;g.connect(dest);Film.music(ac,g,R.len)}if(sc)e.sound(ac,dest)},draw:(g,t)=>e.frame(g,t)})}finally{e.stop();rest()}}
const DONE='이어 만든 영상';
function typed(e){const i=e.target.id,v=e.target.value,s=P.S[sel];if(i==='rcp'&&s){s.cap=v;s.auto=false;again();later();const g=q('[data-r="film"]');g.disabled=!plan().L.length;q('.rpl').hidden=g.disabled}if(i==='rti'){P.title=v;P.tauto=false;later()}if(i==='ren'){P.end=v;later()}if(i==='rfr'&&s){s.from=+v;later()}}
async function click(e){const b=e.target.closest('button');if(!b){if(e.target===cv&&raf)play();return}const d=b.dataset,s=P.S[sel];if(raf&&d.r!=='play'&&d.r!=='film'&&d.r!=='back'){stop();btn()}
  if(d.i!==undefined){sel=+d.i;tab='sc';ui();return rest()}if(d.t){tab=d.t;return ui()}if(d.k){useTpl(d.k);return say('장면마다 영상이나 사진을 넣고 자막을 고쳐 보세요',3400)}
  if(d.z){P.ratio=d.z;shape();save();ui();return rest()}if(d.x){P.tr=d.x;save();return ui()}if(d.c){P.cap=d.c;save();ui();return again()}if(d.s){P.snd=d.s;save();return ui()}
  if(d.p&&s){s.pos=d.p;save();ui();return again()}if(d.l!==undefined&&s){s.len=+d.l;s.from=s.len?cl(s.from,0,Math.max(0,s.dur-s.len)):0;save();ui();return rest()}
  if(d.r==='back'){const u=under;shut();if(!u)Works.hub();return}if(d.r==='play')return play();if(d.r==='film')return film();if(d.r==='add'){want=null;return more()}if(d.r==='fill'){want=s.id;return more()}
  if(d.r==='l'||d.r==='r'){const j=sel+(d.r==='l'?-1:1);if(!P.S[j])return;[P.S[sel],P.S[j]]=[P.S[j],P.S[sel]];sel=j;save();return ui()}
  if(d.r==='del'||d.r==='new'){if(!d.y){d.y=1;b.textContent=d.r==='del'?'정말 뺄까요?':'담은 장면이 모두 지워져요. 한 번 더 누르기';return}const ids=d.r==='del'?[s.clip]:P.S.map(x=>x.clip);if(d.r==='del'){P.S.splice(sel,1);sel=cl(sel,0,Math.max(0,P.S.length-1))}else{P=NEW();sel=0;tab='sc';shape()}await save();await sweep(ids);ui();rest()}}
/* 무엇을 담을까 */
async function more(){const W=(await Works.all()).slice(0,24),t=want&&P.S.find(s=>s.id===want);
  open(`<h2>${t?`${P.S.indexOf(t)+1}번째 장면 채우기`:'장면 더하기'}</h2><div class="rtp"><button data-m="file"><b>갤러리에서 고르기</b><small>찍어 둔 영상과 사진</small></button>${t?'':'<button data-m="text"><b>글만 있는 장면</b><small>종이 위에 글이 나와요</small></button>'}</div><h3>새로 찍어 오기</h3><p class="sub">영상을 찍고 「장면으로 담기」를 누르면 여기에 들어와요.</p><div class="wrap">${Object.entries(MK).map(([k,n])=>`<button class="btn${t&&t.make===k?' main':''}" data-g="${k}">${n}</button>`).join('')}</div>${W.length?`<h3>작품 상자</h3><div class="wkb">${W.map((o,i)=>`<button data-w="${i}"><img loading="lazy" src="${o.src}" alt=""><span>${esc(o.n)}</span></button>`).join('')}</div>`:''}`);
  $('#sheet').className='sheet wide';$('#sheet').onclick=async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.m==='file')return pick.click();if(d.m==='text'){P.S.push({...blank()});sel=P.S.length-1;tab='sc';save();close();ui();rest();return q('#rcp')?.focus()}
    if(d.g){const w=want;leaveAll();close();want=w;return({toon:()=>Toon.open(),mtf:()=>Atelier.open(),mdw:()=>Meadow.open(),han:()=>Hanji.open(),wash:()=>Wash.open(),muk:()=>Wash.open(null,'ink'),way:()=>Wash.open(null,'way'),tree:()=>Wood3.open(),word:()=>Word.open(),month:()=>Month.open(),lens:()=>Lens.open(),atlas:()=>Atlas.open(),run:()=>Dash.open(),mail:()=>Parcel.open()})[d.g]()}
    if(d.w!==undefined){const o=W[+d.w];b.disabled=true;let r=null;try{const[h,x]=o.src.split(','),y=atob(x);r=new Blob([Uint8Array.from(y,c=>c.charCodeAt(0))],{type:h.slice(5).split(';')[0]})}catch(_){}if(r&&await put(r,o.n,'pic',true)){close();say('장면을 담았어요')}else b.disabled=false;ui();rest()}}}
return{open:open1,add,leave:()=>el&&leaveAll(),pic:(q,n)=>put(q,n,'pic',false),DONE,count:async()=>(await load()).S.filter(s=>s.clip).length,_:{plan,part,put,look,engine,get P(){return P},get el(){return el},get raf(){return raf},ui,rest}}})();
