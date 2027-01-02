/* 드라이브에 저장: 학생 코드를 넣으면 저장하는 작품을 선생님의 구글 드라이브에도 보낸다.
   인터넷이 끊기면 이 기기에 모아 두었다가(sagyeDrive) 이어지면 보낸다. claude.ai 안에서는 다른 서버로 보낼 수 없어 꺼져 있다 */
window.Drive=(function(){
const q=s=>document.querySelector(s),URL_=/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(window.DRIVE_URL||'')||/^http:\/\/(127\.0\.0\.1|localhost):\d+\//.test(window.DRIVE_URL||'')&&/(^|\.)localhost$|^127\.0\.0\.1$/.test(location.hostname)?window.DRIVE_URL:'';
const inClaude=!!window.claude,on=!inClaude&&!!URL_,KEY='sagyeDrv',MB=1048576,PART=6*MB,ONE=30*MB,MAX=500*MB,esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const EXT=/\.(jpe?g|png|webp|gif|heic|heif|mp4|webm|mov|m4v|mp3|m4a|wav|pdf|json|txt|hwpx?|docx?|pptx?|xlsx?)$/i;
const ACT=['숲 탐험','나의 나무','겨울눈 놀이','바닷속 꾸미기','색연필로 피는 꽃','연필 이야기','꽃이 진 다음 이야기','움직이는 캐릭터','낙서 친구의 한마디','숲 그림책','무늬 친구 만들기','들꽃 꽃밭','수채화','먹 이야기','한지 화실','물길 잇기','3D 나무','나무 도감','이달의 생물','종이 카메라','모습이 바뀌는 달리기','장면 잇기','편지 꾸러미','우리 반 숲','누가 누구를 만날까','숲 빙고','숲 소리 지도','숲 전시회','활동지와 인쇄','숲 달력','숲 선물','계절 초대장','기록 보관함','그 밖의 작품'];
/* 파일 이름의 앞말이나 영상 이름을 활동 이름으로 */
const MAP={꽃밭:'들꽃 꽃밭',들꽃꽃밭:'들꽃 꽃밭',무늬친구:'무늬 친구 만들기',종이로만나는숲:'활동지와 인쇄',한지화실:'한지 화실',연필이야기:'연필 이야기',색연필꽃:'색연필로 피는 꽃',겨울눈이야기:'겨울눈 놀이','겨울눈 이야기':'겨울눈 놀이',겨울눈친구:'겨울눈 놀이',생태그림:'숲 탐험',생태카드:'숲 탐험',생태탐방일지:'숲 탐험',사계절화첩:'숲 탐험',관찰일지:'숲 탐험',관찰일지카드:'숲 탐험',나무도감:'나무 도감',나무:'3D 나무','자라는 나무':'3D 나무',숲빙고:'숲 빙고',우리반숲:'우리 반 숲',우리반숲카드:'우리 반 숲','우리 반 숲의 사계절':'우리 반 숲',달리기:'모습이 바뀌는 달리기',생태지도:'나의 나무','사계절 영상':'나의 나무',나의나무:'나의 나무',종이카메라:'종이 카메라',창속그림:'종이 카메라',소리지도:'숲 소리 지도',숲소리지도:'숲 소리 지도',먹이그물:'누가 누구를 만날까',이달의생물:'이달의 생물',편지꾸러미:'편지 꾸러미',캐릭터:'움직이는 캐릭터','수채화 이야기':'수채화',한마디:'낙서 친구의 한마디','이어 만든 영상':'장면 잇기',초대장:'계절 초대장',숲선물:'숲 선물','이달의-생물':'이달의 생물','종이-카메라':'종이 카메라','한마디-카드':'낙서 친구의 한마디','먹-이야기':'먹 이야기','물길-잇기':'물길 잇기','이달의 생물 포스터':'이달의 생물','한마디 카드':'낙서 친구의 한마디','종이 카메라 인쇄':'종이 카메라','접는 작은 책':'숲 그림책','붙여 만드는 큰 책':'숲 그림책','도감 인쇄':'나무 도감','이름표 인쇄':'나무 도감','한 장 달력':'숲 달력','열두 달 달력':'숲 달력'};
const known=s=>ACT.includes(s)?s:MAP[s];
function actOf(name,label){const b=String(name||'').replace(/\.\w+$/,''),p=b.split('-');return known(label)||known(p.slice(0,2).join('-'))||known(p[0])||label||'그 밖의 작품'}

/* ---------- 내 코드 ---------- */
let code='';try{code=localStorage.getItem(KEY)||''}catch(_){}
const setCode=c=>{code=c;try{c?localStorage.setItem(KEY,c):localStorage.removeItem(KEY)}catch(_){}};
const WHY={code:'이 코드를 찾지 못했어요. 선생님이 준 코드를 그대로 넣어 주세요',off:'지금은 쓰지 않는 코드예요. 선생님께 물어보세요',wait:'잠시 쉬어야 해요. 10분 뒤에 다시 해 주세요',type:'이 종류의 파일은 보낼 수 없어요',big:'파일이 너무 커요. 500MB까지 보낼 수 있어요',api:'30MB가 넘는 파일은 선생님이 드라이브 설정을 하나 더 켜야 보낼 수 있어요',many:'오늘 보낼 수 있는 만큼 다 보냈어요. 내일 다시 보내 주세요',net:'인터넷이 이어지면 저절로 보내요',busy:'구글 드라이브가 바빠요. 조금 뒤 저절로 다시 보내요',room:'이 기기에 자리가 없어 앱을 닫으면 사라져요. 다 보낼 때까지 열어 두세요'};
const STOP=new Set(['code','off','type','big','api','many','bad']);
async function call(o){let r;const c=new AbortController(),t=setTimeout(()=>c.abort(),180000);try{r=await fetch(URL_,{method:'POST',body:JSON.stringify(o),signal:c.signal,redirect:'follow'});return await r.json()}catch(_){return{ok:false,why:r?'busy':'net'}}finally{clearTimeout(t)}}

/* ---------- 보낼 것 모아 두기 ---------- */
let db;const ready=new Promise(ok=>{if(!on)return ok(null);try{const r=indexedDB.open('sagyeDrive',1);r.onupgradeneeded=()=>r.result.createObjectStore('q',{keyPath:'id'});r.onsuccess=()=>ok(db=r.result);r.onerror=r.onblocked=()=>ok(null)}catch(_){ok(null)}});
const run=async(m,f)=>{await ready;if(!db)return null;return new Promise(ok=>{try{const t=db.transaction('q',m),r=f(t.objectStore('q'));t.oncomplete=()=>ok(r&&r.result!==undefined?r.result:true);t.onerror=t.onabort=()=>ok(null)}catch(_){ok(null)}})};
let Q=[],now=null,sent=0,timer=0,pumping=false;const seen=new Set();
const loaded=ready.then(()=>run('readonly',s=>s.getAll())).then(L=>{if(Array.isArray(L)){const h=new Set(Q.map(x=>x.id));Q=[...L.filter(x=>!h.has(x.id)).sort((a,b)=>a.at-b.at),...Q]}chip();pump()});
const newId=()=>{const a=new Uint8Array(16);crypto.getRandomValues(a);return[...a].map(b=>b.toString(16).padStart(2,'0')).join('')};
async function add(blob,name,act){if(!code)return'code';if(!EXT.test(name))return'type';if(blob.size>MAX)return'big';const k=[code,act,name,blob.size].join('|');if(seen.has(k))return'';seen.add(k);
  const x={id:newId(),code,les:window.Klass?Klass.les:'',act,name,type:(blob.type||'').split(';')[0],size:blob.size,blob,at:Date.now(),why:''};Q.push(x);if(await run('readwrite',s=>{s.put(x)})!==true)x.why='room';chip();list();pump();return''}
const keep=x=>run('readwrite',s=>{s.put(x)}),drop=x=>{Q=Q.filter(y=>y!==x);return run('readwrite',s=>{s.delete(x.id)})};
/* 저장 단추를 누르면 부른다. 코드를 넣지 않았으면 아무 일도 하지 않는다 */
function save(blob,name,label){if(!on||!code||!blob)return;add(blob,name,actOf(name,label)).then(w=>w&&say(WHY[w],3600)).catch(e=>console.error(e))}

/* ---------- 보내기 ---------- */
const b64=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]||'');r.onerror=no;r.readAsDataURL(b)});
async function send(x){const base={code:x.code,les:x.les||'',id:x.id,act:x.act,name:x.name,type:x.type,size:x.size},whole=async()=>call({do:'one',...base,data:await b64(x.blob)});
  if(x.size<=PART)return whole();
  let r=await call({do:'start',...base});if(r.why==='api'&&x.size<=ONE)return whole();
  for(let bad=0;r.ok&&!r.done;){const at=+r.at||0;x.p=at/x.size;chip();list();const n=await call({do:'part',code:x.code,id:x.id,at,data:await b64(x.blob.slice(at,at+PART))});if(n.ok&&(n.done||+n.at>at)){bad=0;r=n;continue}if(!n.ok&&(STOP.has(n.why)||n.why==='lost'||n.why==='net'))return n;if(++bad>3)return{ok:false,why:'busy'};await new Promise(k=>setTimeout(k,1500*bad))}
  return r}
async function pump(){if(!on||pumping)return;pumping=true;clearTimeout(timer);await loadedSafe();
  try{for(;;){const x=Q.find(y=>!STOP.has(y.why)&&!y.late);if(!x)break;now=x;x.p=0;chip();list();let r;try{r=await send(x)}catch(e){console.error(e);r={ok:false,why:'busy'}}now=null;if(!Q.includes(x))continue;
      if(r.ok&&r.done){await drop(x);sent++;chip();list();continue}
      x.why=r.why==='lost'?'busy':r.why||'busy';if(STOP.has(x.why)){await keep(x);seen.clear();list();continue}
      x.late=1;list();if(x.why==='net')break}}
  finally{now=null;pumping=false;Q.forEach(x=>x.late=0);chip();list();if(Q.some(x=>!STOP.has(x.why)))timer=setTimeout(pump,45000)}}
const loadedSafe=()=>loaded.catch?loaded.catch(()=>{}):loaded;
addEventListener('online',()=>pump());document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Q.length)pump()});

/* ---------- 아래에 뜨는 알림 ---------- */
let bar=null,hideT=0;
function chip(){if(!on)return;const bad=Q.filter(x=>STOP.has(x.why)).length,n=Q.length-bad;if(!Q.length&&!sent){if(bar)bar.hidden=true;return}
  if(!bar){bar=document.createElement('button');bar.id='drv';bar.onclick=()=>hub();document.body.append(bar)}clearTimeout(hideT);bar.hidden=false;bar.className=bad?'bad':'';
  bar.textContent=now?`드라이브로 보내는 중${now.p?` ${Math.round(now.p*100)}%`:''}${n>1?`, ${n}개 남음`:''}`:n?`${n}개가 기다리고 있어요. 인터넷이 이어지면 보내요`:bad?`${bad}개를 보내지 못했어요. 눌러서 확인하기`:'드라이브에 저장했어요';
  if(!Q.length)hideT=setTimeout(()=>{bar.hidden=true;sent=0},3500)}

/* ---------- 창 ---------- */
let pickAct='',back=0;
const row=x=>`<li><span><b>${esc(x.name)}</b><small>${esc(x.act)} · ${(x.size/MB).toFixed(1)}MB${x.code!==code?` · ${esc(x.code)}`:''}<br>${x===now?`보내는 중 ${Math.round((x.p||0)*100)}%`:esc(WHY[x.why]||'차례를 기다려요')}</small></span>${x===now?'':`${STOP.has(x.why)?`<button class="btn" data-dr="again" data-i="${x.id}">다시</button>`:''}<button class="btn" data-dr="del" data-i="${x.id}">빼기</button>`}</li>`;
function list(){const l=q('#drl');if(l)l.innerHTML=Q.map(row).join('')||(sent?`<li><span><b>${sent}개를 드라이브에 저장했어요</b></span></li>`:'')}
function hub(){
  if(inClaude){const u=/^https:\/\//.test(window.APP_URL||'')?window.APP_URL:'';open(`<h2>드라이브에 저장</h2><p>이 주소에서는 구글 드라이브로 보낼 수 없어요. ${u?'아래 주소에서 열면 내 코드로 저장할 수 있어요.':'선생님이 준비한 새 주소에서 열어 주세요.'}</p>${u?`<div class="wrap"><a class="btn main" href="${esc(u)}" target="_blank" rel="noopener">새 주소로 열기</a></div>`:''}`);return}
  if(!on){open('<h2>드라이브에 저장</h2><p>아직 선생님의 구글 드라이브와 이어지지 않았어요. 선생님이 처음 한 번 연결하면 쓸 수 있어요.</p>');return}
  if(!code)return ask();
  open(`<h2>드라이브에 저장</h2><p>지금 코드는 <b>${esc(code)}</b>예요. 앱에서 저장을 누르면 이 기기와 선생님 드라이브에 함께 저장돼요.</p><label class="field"><span>어떤 활동인가요?</span><select id="dra">${ACT.map(a=>`<option ${a===pickAct?'selected':''}>${a}</option>`).join('')}</select></label><button class="tnext drp" data-dr="pick">사진, 영상, 파일 보내기<small>여러 개를 한 번에 고를 수 있어요</small></button><ul class="drl" id="drl"></ul><div class="wrap"><button class="btn" data-dr="out">다른 코드로 바꾸기</button></div>`);list();
  q('#sheet').onclick=async e=>{const b=e.target.closest('[data-dr]');if(!b)return;const k=b.dataset.dr,x=Q.find(y=>y.id===b.dataset.i);
    if(k==='pick'){pickAct=q('#dra').value;return inp.click()}if(k==='out')return ask();if(!x||x===now)return;
    if(k==='again'){if(['code','off'].includes(x.why))x.code=code;x.why='';await keep(x);list();return pump()}
    if(k==='del'){if(!b.dataset.ok){b.dataset.ok=1;b.textContent='정말 뺄까요?';return}await drop(x);seen.clear();chip();list()}}}
/* 코드 확인하고 들어가기. room은 반 코드(없어도 된다). 안 되면 까닭을 글로 돌려준다 */
async function enter(c,room){const r=await call({do:'check',code:c,...(room?{room}:{})});
  if(!r.ok)return r.why==='net'?'인터넷에 이어진 뒤 코드를 넣어 주세요':r.why==='busy'?'드라이브에 닿지 못했어요. 잠시 뒤 다시 해 주세요':r.why==='cls'?'반 코드가 이 학생 코드의 반과 달라요. 카드를 다시 봐 주세요':r.why==='none'?'이 학생 코드는 아직 반에 들어 있지 않아요. 선생님께 물어보세요':WHY[r.why]||'다시 해 주세요';
  setCode(c);seen.clear();if(window.Klass&&Klass.take(c,r)){close();leaveHome();say('내 수업이 여기에 있어요',2800);return''}shelf();hub();say('이제 작품이 내 폴더에 모여요',2800);return''}
/* pre: 링크로 가져온 코드. 바로 확인까지 누른다 */
function ask(pre=''){open(`<h2>내 코드 넣기</h2><p>선생님이 준 코드를 넣으면 내 수업에 들어가고, 내 작품이 내 폴더에 모여요.</p><label class="field"><span>코드</span><input id="drc" maxlength="30" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="예) 함께01" value="${esc(pre)}"></label><div class="wrap"><button class="btn main" data-dr="ok">확인</button>${code&&!(window.Klass&&Klass.on)?'<button class="btn" data-dr="none">코드 빼기</button>':''}</div>`);
  const i=q('#drc');i.focus();i.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)q('[data-dr=ok]').click()};
  q('#sheet').onclick=async e=>{const b=e.target.closest('[data-dr]');if(!b)return;if(b.dataset.dr==='none'){setCode('');close();shelf();return say('코드를 뺐어요. 이제 이 기기에만 저장돼요',3200)}
    const c=i.value.replace(/\s/g,'');if(!c)return say('코드를 적어 주세요');b.disabled=true;b.textContent='확인하고 있어요';const m=await enter(c);if(!b.isConnected)return;b.disabled=false;b.textContent='확인';if(m){q('#sheet h2+p').textContent=m;say(m,3800)}};if(pre)q('[data-dr=ok]').click()}
const inp=document.createElement('input');inp.type='file';inp.multiple=true;inp.accept='image/*,video/*,audio/*,.pdf,.hwp,.hwpx,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.json';inp.hidden=true;document.body.append(inp);
inp.onchange=async()=>{const F=[...inp.files];inp.value='';let n=0,w='';for(const f of F){const r=await add(f,f.name,pickAct||ACT[0]);if(r)w=r;else n++}say(w?`${n?n+'개를 보내요. ':''}${WHY[w]}`:`${n}개를 보내고 있어요`,w?4200:2400)};
/* 반에 들어가면 하던 것을 두고 내 수업 화면으로 간다 */const leaveHome=()=>{if(Trip.mode!=='home')q('#homeBtn').click();else shelf()};
const line=()=>on?(code?`${code} 코드로 저장해요`:'내 코드 넣고 드라이브에 저장'):'';
/* 안내 글: 코드를 넣은 기기에서는 저장이 드라이브로도 가므로 말을 다르게 한다 */
const note=(alone,both)=>on&&code?both:alone;
return{hub,ask,enter,call,save,line,note,clear(){setCode('');seen.clear()},get code(){return code},get on(){return on},_:{actOf,known,get Q(){return Q},add,pump}}})();
