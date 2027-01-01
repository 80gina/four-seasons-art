/* 도움 영상: 지금 하는 활동에 맞는 영상을 화면 오른쪽 아래 아이콘으로 연다.
   앱 위에 겹쳐 열어서 만들던 그림이 그대로 남는다 */
window.Tips=(function(){
const Q=s=>document.querySelector(s),E=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),SITE='https://80gina.github.io/four-seasons-art/help/',out=!!window.claude,PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18v14H3zM10 9l5 3-5 3z"/></svg>';
/* 그림판 이름과 창 제목으로 활동을 알아본다 */
const ROOM=[['mdw','mdw'],['owl','owl'],['atz','mtf'],['atl','atlas'],['lens','lens'],['mon','month'],['dsh','run'],['mail','parcel'],['wdr','word'],['bk','book'],['rel','reel'],['bg','bg'],['ls','snd']],
 NAME={'캐릭터 살리기':'toon','캐릭터 그리기':'toon','눈 붙이기':'toon','얼굴 꾸미기':'toon','3D 나무':'tree','나무 그리기':'tree','수채화':'wash','수채화 이야기':'wash','먹 이야기':'muk','물길 잇기':'way','한지 화실':'han'},
 SHEET=[[/^접어서/,'fold'],[/^나의 나무|^생태지도|한 해$|^사계절 영상/,'mine'],[/겨울눈/,'bud'],[/^오늘의 수업|^나만의 수업/,'les'],[/수수께끼/,'rdl'],[/빙고/,'bg'],[/소리 지도|^귀 기울이기/,'snd'],[/전시회|^이름표 쓰기/,'shw'],[/^활동지|^그림 카드|달력|^기념일/,'sht'],[/^숲 선물|^계절 초대장/,'gft'],[/^기록 보관함|^드라이브|^내 코드/,'kep'],[/^작품과 도감으로|^어떤 활동지로/,'sht'],[/^도감에서 숲으로|^숲에 온 친구|^창원천에서|^어떻게 세울까요/,'free'],[/^탐험 수첩|^목소리 쪽지|^이 목소리를|^활동 QR/,'trl'],[/편지 꾸러미/,'parcel'],[/카드 만들기|^무엇을 만들까요/,'kit'],[/장면 잇기/,'reel'],[/낙서 친구|^누가 말할까요/,'word'],[/모습이 바뀌는|^누가 달릴까요/,'run'],[/^누가 주인공/,'book'],[/이달의 생물/,'month'],[/^우리 새 도감/,'bird'],[/^종이로 만나는 숲|^편지 띠|편지 띠$|^활동지 묶는/,'ppr'],[/^꽃밭에 데려오기/,'mdw'],[/^무늬 친구/,'owl'],[/^나무도감 들고/,'fld'],[/^누구를 그릴까요|^스물일곱 가지 모습|^색칠 그림$/,'mtf'],[/^숲의 조향사|^나의 향수|^향기를 잃은/,'pf']];
/* 도움 영상을 아직 만들지 않은 활동. 영상을 올리면 여기서 뺀다 */const WAIT=['fold'];
let last=null,box=null,btn=null,key=null,D=null,want=0,tm=0;
const shown=s=>{const e=Q(s);return e&&!e.hidden?e:null};
/* [활동, 아이콘을 놓을 화면, 창인지] */
function where(){
  if(document.querySelector('#film,#ivw,#shw,#hvp,#aid')||shown('#edit'))return null;
  if(shown('#veil')){const s=Q('#sheet'),h=(s.querySelector('h2')||{}).textContent||'';if(s.querySelector('.hvb')||/지울까요/.test(h)){last=null;return null}const f=s.querySelector('.msl,.msp')?[0,'ms']:SHEET.find(x=>x[0].test(h.trim()));/* 「활동지 묶음」처럼 도감에서 연 인쇄 창은 그 도감의 영상을 그대로 권한다 */if(f&&!(f[1]==='sht'&&/^(ppr|fld|pf)$/.test(last)))last=f[1];else if(s.querySelector('.lsc'))last='les';return last?[last,s,1]:null}
  last=null;let e;
  if(e=Q('#rdl'))return['rdl',e];if(e=Q('#cls'))return[e.classList.contains('mt')?'meet':'cls',e];if(e=Q('#play'))return[Play.type,e];
  if(e=Q('#mkr')){const r=ROOM.find(x=>e.classList.contains(x[0])),k=r?r[1]:NAME[(e.querySelector('.mkt b')||{}).textContent];return k?[k,e]:null}
  const m=document.body.dataset.mode;return m==='trip'?['trip',Q('.app')]:m==='free'?[inSea()?'sea':'free',Q('.app')]:null}
/* 단추와 글을 가리지 않는 가장 아래 오른쪽 자리 */
const HARD='button,a,input,select,textarea,label,[data-h],.pill>*,.seal';
let RT=null;/* 지금 열린 방. 그 뒤에 가려진 단추는 세지 않는다 */
function free(x,y,z){for(const[a,b]of[[0,0],[.5,0],[1,0],[0,.5],[.5,.5],[1,.5],[0,1],[.5,1],[1,1]])for(const e of document.elementsFromPoint(x+a*z,y+b*z)){if(e===RT)break;if(btn.contains(e)||e.id==='say'||e.closest('#mu'))continue;if(e.closest(HARD)&&e.closest(HARD)!==btn)return false;if([...e.childNodes].some(n=>n.nodeType===3&&n.data.trim()))return false}return true}
function place(e,sheet){RT=e;const r=e.getBoundingClientRect(),z=btn.offsetWidth||46,x=Math.min(innerWidth,r.right)-z-10,b=Math.min(innerHeight,r.bottom)-z-10;let y=b,X=x;if(!sheet)scan:for(let q=x;q>r.left+r.width*.4;q-=14)for(let t=b;t>r.top+r.height*(q===x?.3:.6);t-=7)if(free(q,t,z)){y=t;X=q;break scan}btn.style.left=X+'px';btn.style.top=y+'px'}
function look(){tm=0;const w=where();tip(w);if(window.Bgm)note(w)}
/* 음표 단추는 도움 영상 아이콘 바로 위에, 창에서는 그 왼쪽에 둔다 */
function note(w){const m=Bgm.btn;if(!w&&!document.querySelector('#film,#ivw,#shw,#hvp,#mkr,#play,#cls,#rdl')&&!shown('#edit')&&!shown('#veil'))w=['trip',Q('.app'),0,1];Bgm.look(w);if(m.hidden)return;const r=w[1].getBoundingClientRect(),z=m.offsetWidth||46;if(btn.hidden||w[2]){w[2]&&w[1].classList.add('hvs');const x=Math.min(innerWidth,r.right)-z-10,y=Math.min(innerHeight,r.bottom)-z-10;if(w[2])return Bgm.put(btn.hidden?x:btn.offsetLeft-z-8,y);return spot(x,y,w[1],m)}spot(btn.offsetLeft,btn.offsetTop-z-8,w[1],m)}
function spot(x,y,e,m){RT=e;const r=e.getBoundingClientRect(),z=m.offsetWidth||46;for(let X=x;X>r.left+r.width*.4;X-=14)for(let t=y;t>r.top+r.height*(X===x?.25:.5);t-=7)if(!(Math.abs(X-btn.offsetLeft)<z+6&&Math.abs(t-btn.offsetTop)<z+6&&!btn.hidden)&&free(X,t,z))return Bgm.put(X,t);Bgm.put(x,y)}
function tip(w){document.querySelectorAll('.sheet.hvs').forEach(e=>{if(!w||w[1]!==e)e.classList.remove('hvs')});key=w&&w[0];if(!w||WAIT.includes(key)){key=null;btn.hidden=true;return}
  btn.hidden=false;if(w[2])w[1].classList.add('hvs');if(out)btn.href=SITE+'#'+key;place(w[1],w[2])}
const soon=(t=120)=>{if(!tm)tm=setTimeout(look,t)};
/* ---------- 영상 창 ---------- */
const full={};
async function whole(k){if(full[k])return full[k];const r=await fetch(`help/v/${k}.mp4`);if(!r.ok)throw 0;return full[k]=URL.createObjectURL(await r.blob())}
function shut(){if(!box)return;want++;const v=box.querySelector('video');v.pause();v.removeAttribute('src');v.load();box.remove();box=null;for(const k in full){URL.revokeObjectURL(full[k]);delete full[k]}look();btn.focus({preventScroll:true})}
async function show(k){if(box)return;const my=++want;box=document.createElement('div');box.id='hvp';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','도움 영상');
  box.innerHTML=`<div class="hvw"><div class="hvt"><b>도움 영상</b><button class="btn" data-hx>닫기</button></div><video controls playsinline preload="metadata" poster="help/img/${k}.jpg" src="help/v/${k}.mp4"></video><p class="hvm" role="status"></p><ol></ol><a class="btn" target="_blank" rel="noopener" href="help/#${k}">수업 방법까지 자세히 보기</a></div>`;document.body.append(box);btn.hidden=true;
  const v=box.querySelector('video'),msg=t=>{const m=box&&box.querySelector('.hvm');if(m)m.textContent=t};let d=null;
  const swap=async t=>{msg('영상을 받고 있어요. 잠시만 기다려 주세요');const u=await whole(k);if(my!==want)return;v.src=u;await new Promise(r=>v.addEventListener('loadedmetadata',r,{once:true}));v.currentTime=t;msg('');v.play().catch(()=>{})};
  let bad=0;v.addEventListener('error',()=>{if(my!==want||bad++)return;msg('영상을 불러오지 못했어요. 인터넷을 확인하고 다시 열어 주세요')});
  v.addEventListener('timeupdate',()=>{if(!d)return;let n=-1;d.steps.forEach((s,i)=>{if(v.currentTime>=2.4+s[0])n=i});box&&box.querySelectorAll('li').forEach((e,i)=>e.classList.toggle('on',i===n))});
  box.onclick=async e=>{if(e.target===box||e.target.closest('[data-hx]'))return shut();const b=e.target.closest('[data-i]');if(!b||!d)return;const t=2.75+d.steps[+b.dataset.i][0],g=++box._g||(box._g=1);box.scrollTo({top:0,behavior:'smooth'});box.firstChild.scrollTo({top:0,behavior:'smooth'});
    v.play().catch(()=>{});if(!v.readyState)await new Promise(r=>v.addEventListener('loadedmetadata',r,{once:true}));if(my!==want)return;v.currentTime=t;setTimeout(()=>{if(my===want&&box&&box._g===g&&v.currentTime<t-1)swap(t).catch(()=>msg('이 장면으로 바로 못 갔어요. 처음부터 봐 주세요'))},900)};
  box.querySelector('[data-hx]').focus({preventScroll:true});v.play().catch(()=>{});
  try{D=D||await fetch('help/data.json').then(r=>{if(!r.ok)throw 0;return r.json()});if(my!==want)return;d=D.find(x=>x.k===k);if(!d)return;box.querySelector('.hvt b').textContent=d.n;box.querySelector('ol').innerHTML=d.steps.map((s,i)=>`<li><button data-i="${i}"><i>${i+1}</i><span><b>${E(s[1])}</b>${E(s[2])}</span></button></li>`).join('')}catch(_){D=null}}
/* ---------- 아이콘 ---------- */
btn=document.createElement(out?'a':'button');btn.id='hv';btn.hidden=true;btn.setAttribute('aria-label','도움 영상 보기');btn.title='도움 영상';btn.innerHTML=PLAY;if(out){btn.target='_blank';btn.rel='noopener'}else btn.onclick=()=>key&&show(key);document.body.append(btn);
/* 그리는 동안에는 비켜 준다 */
addEventListener('pointerdown',e=>{if(e.target.tagName==='CANVAS'){btn.classList.add('off');window.Bgm&&Bgm.btn.classList.add('off')}},true);for(const n of['pointerup','pointercancel'])addEventListener(n,()=>{btn.classList.remove('off');window.Bgm&&Bgm.btn.classList.remove('off')},true);
addEventListener('keydown',e=>{if(!box)return;if(e.key==='Escape'){e.preventDefault();shut()}else if(e.key==='Tab'){const L=[...box.querySelectorAll('button,a,video')],i=L.indexOf(document.activeElement);if(e.shiftKey?i<=0:i===L.length-1){e.preventDefault();L[e.shiftKey?L.length-1:0].focus()}}e.stopPropagation()},true);
new MutationObserver(L=>{if(L.some(m=>!btn.contains(m.target)&&!m.target.closest?.('#mu,#mup')&&!(box&&box.contains(m.target))&&m.target.id!=='say'))soon()}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','data-mode','class']});
addEventListener('resize',()=>soon(160));document.fonts?.ready.then(()=>soon());soon();
return{show,shut,look,soon,get key(){return key}}})();
