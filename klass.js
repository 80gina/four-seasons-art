/* 우리 반: 선생님은 반을 만들고 수업을 지정한다. 학생은 코드를 넣으면 자기 반의 수업만 보고 들어간다.
   반, 수업, 참여 기록은 선생님의 구글 시트에 있고(구글연결/Code.gs), 이 기기에는 마지막으로 받은 내 수업만 남는다.
   학생 기기는 한번 반에 들어가면 잠긴다. 푸는 것은 선생님 비밀번호로만 한다 */
window.Klass=(function(){
const q=s=>document.querySelector(s),KEY='sagyeKlass',TK='sagyeTKey',{AC,OUT,okMy,plan,rows,asMy,TH}=Lesson._;
const J=(s,k)=>{try{return JSON.parse(s.getItem(k))}catch(_){return null}};
/* K {on 잠김, code, room 반 이름, end, L 수업들, cur 들어가 있는 수업, Q 아직 못 보낸 참여 기록} */
let K=J(localStorage,KEY);K=K&&typeof K==='object'&&Array.isArray(K.L)?{Q:[],cur:'',room:'',...K}:{on:0,code:'',room:'',L:[],cur:'',Q:[]};
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(K))}catch(_){}};
const day=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,kd=s=>{const m=/^(\d+)-(\d+)-(\d+)/.exec(s||'');if(!m)return'';const t=new Date(+m[1],m[2]-1,+m[3]);return`${+m[1]===new Date().getFullYear()?'':m[1]+'년 '}${+m[2]}월 ${+m[3]}일 ${'일월화수목금토'[t.getDay()]}요일`};
/* 열림과 마침은 선생님이 정한 것이고, 비어 있으면 수업 날 하루 동안 저절로 열린다 */
const when=l=>l.s==='done'?'past':l.s==='open'?'now':l.d>day()?'next':l.d===day()?'now':'past';
const read=p=>{try{const o=JSON.parse(p),m=okMy(o);if(m)m.lv=[0,1,2].includes(o.lv)?o.lv:0;return m}catch(_){return null}};
const NET={net:'인터넷에 이어진 뒤 다시 눌러 주세요',busy:'구글 드라이브가 바빠요. 잠시 뒤 다시 눌러 주세요',wait:'여러 번 틀려서 잠시 쉬어야 해요. 10분 뒤에 다시 해 주세요'};

/* ---------- 학생이 할 수 있는 활동 ---------- */
const SAME={tn:'toon',cont:'new',free:'new'},ROOM={wash:'ws',muk:'mk',way:'wy',grow:'pg',door:'pd',seed:'ps',mdw:'md',mtf:'mf'},MORE={word:'wd',run:'rn',mtf:'mf',mdw:'md',wash:'ws',muk:'mk',grow:'pg',door:'pd',month:'mo',mail:'ml',lens:'lc',reel:'rl',bring:'new'},WORK={toon:['toon','ow'],tree:['tr'],book:['book'],word:['wd'],month:['mo'],lens:['lc'],atlas:['at'],run:['rn'],mail:['ml'],han:['hj'],bird:['br'],fld:['wo'],pf:['pf'],ppr:['pp'],mtf:['mf'],mdw:['md']};
const now=()=>K.L.find(l=>l.id===K.cur&&when(l)==='now'&&l.p)||null,mineA=()=>{const l=now(),p=l&&read(l.p);return p?p.A.map(a=>a[0]):[]};
const has=k=>!K.on||['drv','kl','klt'].includes(k)||mineA().includes(SAME[k]||k);
function can(k){if(has(k))return true;say(K.cur&&now()?'오늘 수업에 없는 활동이에요':'먼저 내 수업에 들어가 주세요');return false}
const canRoom=k=>has(ROOM[k]||k),canMore=k=>has(MORE[k]||k);
const canWork=o=>!K.on||(o.kind==='wash'?[{ink:'mk',way:'wy'}[o.ex&&o.ex.md]||'ws']:o.kind==='play'?['pg','pd','ps']:WORK[o.kind]||[]).some(has);

/* ---------- 구글에서 내 수업 받기 ---------- */
/* code는 물어볼 때의 코드. 반이 있으면 이 기기를 잠그고, 잠긴 기기는 반이 없는 코드로 바꾸어도 잠긴 채로 둔다 */
function take(code,r){if(!r||!r.ok||!r.v)return false;if(!r.room&&!K.on)return false;const same=K.code===code;
  K={on:1,code,room:r.room?String(r.room.n).slice(0,20):'',end:!!(r.room&&r.room.end),L:(Array.isArray(r.L)?r.L:[]).slice(0,300),cur:same?K.cur:'',Q:K.Q,at:Date.now(),stop:0};if(!now())K.cur='';key('');if(window.Trail&&Trail.teach)Trail.set(0);keep();return true}
let asking=null;
const fresh=()=>asking||(asking=(async()=>{const c=Drive.code;if(!Drive.on||!c)return'';await send();const r=await Drive.call({do:'check',code:c});if(c!==Drive.code)return'';if(r.ok){const n=JSON.stringify([K.on,K.L,K.room]);take(c,r);if(n!==JSON.stringify([K.on,K.L,K.room]))draw();return''}
  if(K.on&&(r.why==='off'||r.why==='code')){K.L=[];K.cur='';K.stop=1;keep();draw()}return r.why||'busy'})().finally(()=>asking=null));
const draw=()=>{if(Trip.mode==='home')shelf()};
/* 참여 기록은 먼저 적어 두고 보낸다. 숲에서 인터넷이 끊겨도 나중에 간다 */
function mark(l,k){K.Q.push({code:K.code,les:l.id,k,at:Date.now()});K.Q=K.Q.slice(-120);l.did=[...new Set([...(l.did||[]),...(k?[k]:[])])];keep();send()}
let going=null;
const send=()=>going||(going=(async()=>{while(Drive.on&&K.Q.length){const x=K.Q[0],r=await Drive.call({do:'did',...x});if(!r.ok&&['net','busy','wait'].includes(r.why))return;K.Q=K.Q.filter(y=>y!==x&&!(y.at===x.at&&y.k===x.k&&y.les===x.les));keep()}})().finally(()=>going=null));
addEventListener('online',()=>{fresh()});document.addEventListener('visibilitychange',()=>{if(!document.hidden&&K.on&&Date.now()-(K.at||0)>6e4)fresh()});

/* ---------- 학생의 첫 화면 ---------- */
let W=[],ws='';
async function works(){const A=(await Works.all()).filter(canWork).slice(0,3),k=A.map(o=>o.id+o.at+o.src.length).join();if(k===ws)return;ws=k;W=A;draw()}
const tick='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>';
function home(){const l=now();if(K.cur&&!l){K.cur='';keep()}let h;
  const foot=`<div class="klf"><button data-k="re">새로 보기</button><button data-k="code">내 코드</button>${window.Trail&&Trail.adm?'<button data-k="un">선생님 확인</button>':''}</div>`;
  if(l){const p=read(l.p),D=l.did||[];works();h=`<button class="klb" data-k="out">수업 목록으로</button><h2>${esc(l.n)}</h2>${p.g?`<p class="klg">${esc(p.g)}</p>`:''}${p.q?`<p class="klq"><small>함께 생각해요</small>${esc(p.q)}</p>`:''}<div class="kla">${p.A.map(([k])=>OUT[k]?`<div><b>${AC[k][0]}</b><small>${AC[k][1]}</small></div>`:`<button data-ka="${k}"><b>${AC[k][0]}</b><small>${AC[k][1]}</small>${D.includes(k)?`<i aria-label="해 봤어요">${tick}</i>`:''}</button>`).join('')}</div>${W.length?`<div class="hrc"><span>만들던 작품</span><div>${W.map((o,i)=>`<button data-kw="${i}"><img src="${o.src}" alt=""><b>${esc(o.n||Works.KN[o.kind]||'작품')}</b></button>`).join('')}</div></div>`:''}${p.e?`<p class="klq"><small>마치며 나눠요</small>${esc(p.e)}</p>`:''}${Drive.on?'<button class="drh" data-k="drv">사진과 작품 보내기</button>':''}`}
  else{const S=w=>K.L.filter(x=>when(x)===w),N=S('now'),X=S('next').sort((a,b)=>a.d<b.d?-1:1),P=S('past').sort((a,b)=>a.d<b.d?1:-1);
    h=`<h2>${esc(K.room||'아직 반이 없어요')}</h2>${N.length?N.map(x=>x.p?`<button class="tnext kln" data-kg="${x.id}">${esc(x.n)}<small>수업 들어가기</small></button>`:`<button class="tnext kln" data-k="re">${esc(x.n)}<small>눌러서 수업 받기</small></button>`).join(''):`<p class="kle">${K.stop?'지금은 쉬는 코드예요. 선생님께 물어보세요.':!K.room?'선생님께 반에 넣어 달라고 말해 주세요.':K.end?'이 반의 수업을 모두 마쳤어요.':'지금 열린 수업이 없어요. 선생님이 수업을 열면 여기에 보여요.'}</p>`}
    ${X.length?`<h3 class="klh">다음 수업</h3><ul class="klx">${X.slice(0,6).map(x=>`<li><b>${esc(x.n)}</b><small>${kd(x.d)}</small></li>`).join('')}</ul>`:''}${P.length?`<h3 class="klh">지난 수업</h3><div class="klp">${P.map(x=>`<button data-kp="${x.id}"><b>${esc(x.n)}</b><small>${kd(x.d)}${x.did?x.f.length?`, 작품 ${x.f.length}점`:', 함께했어요':''}</small></button>`).join('')}</div>`:''}`}
  return h+foot}
q('#shelf').addEventListener('click',async e=>{if(!K.on||Trip.mode!=='home')return;const b=e.target.closest('[data-k],[data-ka],[data-kw],[data-kg],[data-kp]');if(!b)return;const d=b.dataset,l=now();
  if(d.kg){const x=K.L.find(y=>y.id===d.kg),p=x&&read(x.p);if(!p)return say('수업을 읽지 못했어요. 새로 보기를 눌러 주세요');K.cur=x.id;st.level=p.lv;save();mark(x,'');ws='';W=[];shelf();q('#shelf').scrollTop=0;return}
  if(d.ka){if(!l){shelf();return say('이 수업은 끝났어요')}mark(l,d.ka);return play(d.ka)}
  if(d.kw){drop();return Works.again(W[+d.kw])}
  if(d.kp)return mineRec(d.kp);
  if(d.k==='out'){K.cur='';keep();return shelf()}if(d.k==='code'){V.m='';return open(door())}if(d.k==='drv')return Drive.hub();if(d.k==='un')return login(unlock);
  if(d.k==='re'){b.disabled=true;const w=await fresh();b.disabled=false;say(w?NET[w]||'이 코드로는 수업을 볼 수 없어요. 선생님께 물어보세요':'새로 받았어요')}});
const play=k=>k==='toon'?(drop(),Toon.open()):k==='book'?(drop(),Book.open()):Trip.act(k==='new'&&st.trip&&!st.trip.end&&st.trip.got.length?'cont':k);
function mineRec(id){const l=K.L.find(x=>x.id===id),p=l&&read(l.p);if(!l)return;const D=l.did||[];
  open(`<h2>${esc(l.n)}</h2><p class="sub">${kd(l.d)}</p>${p&&p.g?`<p>${esc(p.g)}</p>`:''}<h3 class="lmh">한 활동</h3>${p?`<ul class="klr">${p.A.map(([k])=>`<li class="${D.includes(k)?'ok':''}"><i>${D.includes(k)?tick:''}</i>${AC[k][0]}</li>`).join('')}</ul>`:''}<h3 class="lmh">내가 저장한 것</h3>${l.f.length?`<ul class="drl">${l.f.map(f=>`<li><span><b>${esc(f[1])}</b><small>${esc(f[0])}</small></span></li>`).join('')}</ul><p class="sub">선생님 드라이브의 내 폴더에 모여 있어요.</p>`:`<p class="sub">${l.did?'이 수업에서 저장한 작품은 없어요.':'이 수업에는 들어간 기록이 없어요.'}</p>`}`)}
/* ---------- 반 코드와 학생 코드로 들어가기. 첫 화면과 「내 코드」 창이 같은 칸을 쓴다 ---------- */
const V={r:'',c:'',m:'',go:0};
/* claude.ai에서는 구글로 보낼 수 없어, 넣은 코드를 가지고 학생용 주소로 건너간다 */
const away=!!window.claude&&/^https:\/\//.test(window.APP_URL||'');
const door=()=>`<h2>내 수업에 들어가요</h2><p class="tp">선생님이 준 카드를 보고 두 가지 코드를 넣어요.</p><form class="kdo" novalidate><label class="field"><span>반 코드</span><input name="r" maxlength="12" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="예) 함께" value="${esc(V.r)}"></label><label class="field"><span>학생 코드</span><input name="c" maxlength="30" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="예) 함께01" value="${esc(V.c)}"></label><p class="kdm" role="alert">${esc(V.m)}</p>${away?`<a class="tnext" href="${esc(window.APP_URL)}" target="_blank" rel="noopener">들어가기</a></form><p class="sub">학생용 주소가 새 창으로 열리고, 내 수업으로 바로 들어가요.</p>`:`<button class="tnext" ${V.go?'disabled':''}>${V.go?'확인하고 있어요':'들어가기'}</button></form><p class="sub">카드의 QR을 찍으면 바로 들어가요.</p>`}`;
const pair=f=>{const r=f.r.value.replace(/\s/g,''),c=f.c.value.replace(/\s/g,'');return[r,/^\d{1,2}$/.test(c)?r+c.padStart(2,'0'):c]},lack=(r,c)=>!r?'반 코드를 넣어 주세요':!c?'학생 코드를 넣어 주세요':'';
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('.kdo a');if(!a)return;const f=a.closest('form'),[r,c]=pair(f),m=V.m=lack(r,c);f.querySelector('.kdm').textContent=m;if(m){e.preventDefault();return(r?f.c:f.r).focus()}a.href=base()+'?go=kl#r='+encodeURIComponent(r)+'&c='+encodeURIComponent(c)},true);
document.addEventListener('keydown',e=>{const f=away&&e.key==='Enter'&&!e.isComposing&&e.target.closest&&e.target.closest('.kdo');if(f&&e.target.name){e.preventDefault();f.querySelector('a').click()}});
document.addEventListener('input',e=>{const f=e.target.closest&&e.target.closest('.kdo');if(f)V[e.target.name]=e.target.value});
document.addEventListener('submit',async e=>{const f=e.target;if(!f.matches('.kdo'))return;e.preventDefault();if(V.go)return;const show=()=>document.querySelectorAll('.kdo').forEach(x=>{x.querySelector('.kdm').textContent=V.m;const b=x.querySelector('button');b.disabled=!!V.go;b.textContent=V.go?'확인하고 있어요':'들어가기'});
  const[r,c]=pair(f);V.m=lack(r,c);if(V.m){show();return(r?f.c:f.r).focus()}
  V.go=1;show();if(document.activeElement)document.activeElement.blur();let m;try{m=await Drive.enter(c,r)}catch(x){console.error(x);m='잘 안 됐어요. 다시 눌러 주세요'}V.go=0;V.m=m;if(!m)V.r=V.c='';show()});
/* ---------- 학생마다 다른 링크. 코드는 # 뒤에 두어 서버로 보내지 않고, 읽은 다음 주소에서 지운다 ---------- */
const base=()=>/^https:\/\//.test(window.APP_URL||'')?window.APP_URL:location.origin+location.pathname,link=c=>base()+'?go=kl#c='+encodeURIComponent(c);
let want='',wr='';function grab(){const m=/^#(?:r=([^&]{1,200})&)?c=([^&]{2,300})$/.exec(location.hash);if(!m)return;try{const c=decodeURIComponent(m[2]),r=decodeURIComponent(m[1]||'');if(/^[\w가-힣]{2,30}$/.test(c)&&/^[\w가-힣]{0,12}$/.test(r)){want=c;wr=r}}catch(_){}try{history.replaceState(null,'',location.pathname+location.search)}catch(_){}}
grab();addEventListener('hashchange',()=>{grab();if(want)enter()});
/* 학생이 들어오는 창. 이 기기에 다른 코드가 있으면 바꿀지 먼저 묻는다 */
function enter(){const c=want,r=wr;want=wr='';if(!Drive.on)return Drive.hub();
  /* 반 코드와 함께 온 사람은 칸에 적어 두고 바로 확인한다 */const ask=x=>{if(!r)return Drive.ask(x);V.r=r;V.c=x;V.m='';open(door());q('#sheet .kdo').requestSubmit()};if(c&&c!==Drive.code){if(!Drive.code)return ask(c);open(`<h2>${esc(c)} 코드로 바꿀까요?</h2><p>이 기기에서는 지금 <b>${esc(Drive.code)}</b> 코드를 쓰고 있어요.</p><button class="tnext" data-k="go">${esc(c)} 코드로 들어가기</button><button class="tskip" data-k="no">그대로 두기</button>`);return on(k=>k==='go'?ask(c):close())}if(K.on){close();draw();return fresh()}Drive.ask(c)}
async function copy(t,m){let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(_){const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';q('#sheet').append(a);a.select();try{ok=document.execCommand('copy')}catch(_){}a.remove()}say(ok?m:'복사하지 못했어요. 코드를 알려 주세요',3200)}
function unlock(){K={on:0,code:'',room:'',L:[],cur:'',Q:K.Q};keep();Drive.clear();Trail.set(1);teach()}

/* ---------- 선생님: 들어오기 ---------- */
let key0='',A=null;try{key0=sessionStorage.getItem(TK)||''}catch(_){}
function key(k){key0=k;if(!k)A=null;try{k?sessionStorage.setItem(TK,k):sessionStorage.removeItem(TK)}catch(_){}}
const OLD='구글 쪽에 반 관리 기능이 아직 없어요. 연결방법 안내의 「반과 수업 켜기」를 먼저 해 주세요';
function login(then){if(!Drive.on)return Drive.hub();open(`<h2>선생님 확인</h2><p>선생님 비밀번호를 넣어 주세요.</p><label class="field"><span>비밀번호</span><input id="klw" type="password" maxlength="60" autocomplete="off"></label><div class="wrap"><button class="btn main" data-k="ok">확인</button></div><p class="sub">비밀번호는 드라이브의 「사계절 화첩 학생 코드」 시트, 「선생님」 탭에 있어요.</p>`);
  const i=q('#klw'),b=q('#sheet [data-k=ok]');i.focus();i.onkeydown=e=>{if(e.key==='Enter')b.click()};
  q('#sheet').onclick=async e=>{if(e.target!==b||b.disabled)return;if(!i.value.trim())return say('비밀번호를 넣어 주세요');b.disabled=true;b.textContent='확인하고 있어요';const r=await Drive.call({do:'login',pw:i.value});if(!b.isConnected)return;b.disabled=false;b.textContent='확인';
    if(!r.ok){if(r.why==='pass'){i.value='';i.focus()}return say(r.why==='pass'?'비밀번호가 달라요':NET[r.why]||OLD,r.why==='pass'?2400:5000)}key(String(r.key));then()}}
/* 선생님이 하는 일 하나. 끝나면 반과 수업을 통째로 새로 받는다 */
const WHY={dup:'다른 반이 쓰고 있는 반 코드예요. 다른 말을 적어 주세요',same:'같은 이름의 반이 있어요. 다른 이름을 적어 주세요',many:'더 만들 수 없어요',kept:'학생이 들어왔던 수업은 기록으로 남겨 두어요',bad:'저장하지 못했어요. 적은 것을 살펴봐 주세요'};
async function T(op,o={}){const r=await Drive.call({...o,do:'t',key:key0,op});if(r.ok){if(op!=='rec')A=r;return r}if(r.why==='login'){key('');login(()=>teach());say('다시 확인해 주세요');return null}say(WHY[r.why]||NET[r.why]||OLD,4000);return null}
let busy=false;
async function hold(b,f){if(busy)return;busy=true;b.disabled=true;const s=q('#sheet');s.classList.add('klz');try{return await f()}catch(e){console.error(e);say('잘 안 됐어요. 다시 눌러 주세요')}finally{busy=false;b.disabled=false;s.classList.remove('klz')}}
const on=f=>{q('#sheet').onclick=e=>{const b=e.target.closest('[data-k]');if(b&&!b.disabled)f(b.dataset.k,b,b.dataset.i)}};
async function teach(){if(away){open(`<h2>우리 반 관리</h2><p>반과 수업은 구글에 이어진 선생님 주소에서 관리해요. 새 창으로 열려요.</p><a class="tnext" href="${esc(base()+'?teacher')}" target="_blank" rel="noopener">선생님 주소 열기</a><p class="sub">${esc(base()+'?teacher')}</p>`);return}if(!Drive.on)return Drive.hub();if(!key0)return login(teach);if(!A){open('<h2>우리 반 관리</h2><p class="sub" id="klq">반과 수업을 불러오고 있어요.</p>');const r=await T('all');if(!r){const p=q('#klq');if(p)p.textContent='불러오지 못했어요. 닫고 다시 열어 주세요.';return}if(!q('#klq')||q('#veil').hidden)return}list()}
const kids=k=>A.S.filter(s=>s.k===k),less=k=>A.L.filter(l=>l.k===k),cl=k=>A.C.find(c=>c.id===k);
function list(){const C=A.C.filter(c=>!c.end),E=A.C.filter(c=>c.end),B=c=>{const n=less(c.id).filter(l=>!c.end&&when(l)==='now');return`<button data-k="c" data-i="${c.id}" style="--c:${n.length?'#f8e6ea':'#f4eee1'}"><b>${esc(c.n)}</b><small>학생 ${kids(c.id).length}명, 수업 ${less(c.id).length}번${n.length?`<br>지금 열린 수업: ${n.map(l=>esc(l.n)).join(', ')}`:''}</small></button>`};
  open(`<h2>우리 반 관리</h2><p>반을 만들고 수업을 지정하면, 학생은 자기 반의 수업만 들어와요.</p>${C.length?`<div class="hls">${C.map(B).join('')}</div>`:'<p class="kle">아직 반이 없어요. 첫 반을 만들어 볼까요?</p>'}<button class="tnext" data-k="new">새 반 만들기</button>${E.length?`<h3 class="lmh">마친 반</h3><div class="hls">${E.map(B).join('')}</div>`:''}<div class="wrap" style="margin-top:14px"><button class="btn" data-k="re">새로 보기</button><button class="btn" data-k="out">선생님 나가기</button></div>`);
  on((k,b,i)=>{if(k==='c')return room(i);if(k==='new')return name();if(k==='re')return hold(b,async()=>{if(await T('all'))list()});key('');close();Trail.set(0);say('선생님 화면을 닫았어요')})}
function name(c){open(`<h2>${c?'반 이름과 코드 바꾸기':'새 반 만들기'}</h2><label class="field"><span>반 이름</span><input id="kln" maxlength="20" autocomplete="off" placeholder="예: 2027 숲사랑 1반" value="${esc(c?c.n:'')}"></label><label class="field"><span>반 코드</span><input id="klr" maxlength="10" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="예: 함께" value="${esc(c&&c.code||'')}"></label><p class="sub" id="klv"></p>${c?'':'<label class="field"><span>학생은 몇 명인가요?</span><input id="klc" type="number" inputmode="numeric" min="0" max="40" value="20"></label><p class="sub">나중에 더하거나 뺄 수 있어요.</p>'}<button class="tnext" data-k="ok">${c?'저장':'만들기'}</button>`);backTo=c?()=>room(c.id):list;q('#kln').focus();
  /* 반 코드를 직접 적기 전에는 반 이름을 따라간다 */
  let own=!!c;const pl=s=>s.replace(/[^가-힣A-Za-z0-9]/g,'').slice(0,10),tell=()=>{const w=pl(q('#klr').value);q('#klv').textContent=w?`학생 코드는 ${w}01, ${w}02처럼 만들어져요.`:'한글, 영어, 숫자로 짧게 적어요.'};q('#kln').oninput=()=>{if(!own)q('#klr').value=pl(q('#kln').value);tell()};q('#klr').oninput=()=>{own=!!q('#klr').value;tell()};tell();
  on((k,b)=>{const n=q('#kln').value.trim(),m=c?0:Math.max(0,Math.min(40,+q('#klc').value|0));const w=pl(q('#klr').value);if(!n)return say('반 이름을 적어 주세요');if(!w)return say('반 코드를 적어 주세요');hold(b,async()=>{const O=new Set(A.C.map(x=>x.id));if(!await T('cls',{k:c?c.id:'',n,w}))return;const N=c?cl(c.id):A.C.find(x=>!O.has(x.id));if(m&&N)await T('new',{k:N.id,n:m});if(!A)return;if(N&&N.code!==w)say('반 코드를 바꾸지 못했어요. 구글 쪽에 최신 코드를 붙여 넣고 새 버전으로 배포해 주세요',6000);else say(c?'바꿨어요':'반을 만들었어요');N?room(N.id,c?0:1):list()})})}

/* ---------- 선생님: 반 하나 ---------- */
let side=0;const fit=(c,x)=>{const a=x.c.toLowerCase(),b=c.code.toLowerCase();return a.startsWith(b)&&/^\d{2,3}$/.test(a.slice(b.length))};
function room(id,s=side){side=s;const c=cl(id);if(!c)return list();const S=kids(id),L=less(id),w=x=>c.end?'past':when(x),G=n=>L.filter(x=>w(x)===n).sort((a,b)=>(a.d<b.d?-1:a.d>b.d?1:a.id-b.id)*(n==='past'?-1:1)),B=x=>`<button data-k="l" data-i="${x.id}"><b>${esc(x.n)}</b><small>${kd(x.d)}${x.c?`, ${x.c}명이 들어왔어요`:''}</small></button>`,sec=(h,X,e)=>X.length||e?`<h3 class="lmh">${h}</h3>${X.length?`<div class="klp${h==='지금 열린 수업'?' on':''}">${X.map(B).join('')}</div>`:`<p class="sub">${e}</p>`}`:'';
  open(`<h2>${esc(c.n)}</h2>${c.end?'':c.code?`<button class="klc" aria-label="반 코드 ${esc(c.code)} 복사"><span>반 코드</span><b>${esc(c.code)}</b><small>복사</small></button>`:'<p class="sub">구글 쪽 코드를 새 버전으로 배포하면 반 코드가 생겨요.</p>'}<div class="wktb kl2" role="group" aria-label="보기">${['수업',`학생 ${S.length}명`].map((n,i)=>`<button data-k="side" data-i="${i}" aria-pressed="${i===s}">${n}</button>`).join('')}</div>${s?`${!c.end&&c.code&&S.some(x=>!fit(c,x))?`<button class="btn kln2" data-k="num">학생 코드를 ${esc(c.code)}01, ${esc(c.code)}02로 바꾸기</button><p class="sub">별명, 기록, 작품은 그대로 따라와요. 카드와 링크는 새로 나누어 주세요.</p>`:''}${S.length?`<ul class="kls">${S.map(x=>`<li class="${x.on?'':'off'}"><button data-k="kid" data-i="${esc(x.c)}"><b>${esc(x.n||'별명 없음')}</b><small>${esc(x.c)}${x.on?'':', 쉬는 중'}</small></button>${c.end?'':`<button class="btn" data-k="ln" data-i="${esc(x.c)}" aria-label="${esc(x.n||x.c)} 링크 복사">링크 복사</button>`}</li>`).join('')}</ul>`:'<p class="kle">아직 학생이 없어요.</p>'}${c.end?'':`<div class="wrap" style="margin-top:14px"><button class="btn main" data-k="more">학생 더하기</button>${S.length?'<button class="btn" data-k="card">코드 카드 인쇄</button><button class="btn" data-k="lna">링크 모두 복사</button>':''}</div>${S.length?'<p class="sub">링크를 누르면 코드를 적지 않아도 그 학생으로 들어가요. 학생마다 다르니 본인에게만 보내 주세요.</p>':''}`}`
    :`${c.end?'<p class="sub">마친 반이에요. 지난 수업 기록은 그대로 볼 수 있어요.</p>':'<button class="tnext" data-k="add">새 수업 지정하기</button>'}${sec('지금 열린 수업',G('now'))}${sec('다음 수업',G('next'))}${sec('지난 수업',G('past'),L.length?'':'수업을 마치면 여기에 기록이 쌓여요.')}`}<div class="wrap" style="margin-top:18px"><button class="btn" data-k="nm">반 이름과 코드 바꾸기</button><button class="btn" data-k="end">${c.end?'반 다시 열기':'이 반 마치기'}</button></div>`);backTo=list;
  const rc=q('#sheet .klc');if(rc&&c.code)rc.onclick=()=>copy(c.code,'반 코드를 복사했어요');
  on((k,b,i)=>{if(k==='side')return room(id,+i);if(k==='add')return pick(id);if(k==='l')return rec(i);if(k==='nm')return name(c);if(k==='num'){if(!b.dataset.s){b.dataset.s=1;b.textContent='정말 바꿀까요? 전에 준 카드와 링크는 못 써요';return}return hold(b,async()=>{if(await T('num',{k:id})){say('학생 코드를 바꿨어요');room(id,1)}})}if(k==='more')return more(id);if(k==='card')return cards(c,S,b);if(k==='kid')return kid(id,i);if(k==='ln')return copy(link(i),`${i} 학생의 링크를 복사했어요`);if(k==='lna')return copy((c.code?`${c.n} 반 코드 ${c.code}\n\n`:'')+S.filter(x=>x.on).map(x=>`${x.n?`${x.n} (${x.c})`:x.c}\n${link(x.c)}`).join('\n\n'),'모든 학생의 링크를 복사했어요');
    if(k==='end'){if(!c.end&&!b.dataset.s){b.dataset.s=1;b.textContent='정말 마칠까요? 기록은 남아요';return}hold(b,async()=>{if(await T('end',{k:id,end:c.end?0:1}))room(id,0)})}})}
/* 학생 더하기: 새 코드를 만들거나, 이미 쓰던 코드를 데려온다 */
function more(id){const F=A.S.filter(s=>!s.k),sel=new Set();open(`<h2>학생 더하기</h2><label class="field"><span>새 코드 만들기</span><input id="klc" type="number" inputmode="numeric" min="1" max="40" value="5"></label><button class="tnext" data-k="new">코드 만들기</button>${F.length?`<h3 class="lmh">반이 없는 코드 데려오기</h3><div class="wrap klw">${F.map(s=>`<button class="btn" data-k="t" data-i="${esc(s.c)}" aria-pressed="false">${esc(s.n?`${s.n} (${s.c})`:s.c)}</button>`).join('')}</div><button class="tnext" data-k="put" style="margin-top:12px">고른 코드 넣기</button>`:''}`);backTo=()=>room(id,1);
  on((k,b,i)=>{if(k==='t'){sel.has(i)?sel.delete(i):sel.add(i);b.setAttribute('aria-pressed',sel.has(i));return}if(k==='new'){const n=+q('#klc').value|0;if(n<1||n>40)return say('1명부터 40명까지 적어 주세요');return hold(b,async()=>{if(await T('new',{k:id,n})){say(`${n}명을 더했어요`);room(id,1)}})}if(!sel.size)return say('코드를 골라 주세요');hold(b,async()=>{const C=[...sel];for(let j=0;j<C.length;j+=60)if(!await T('put',{k:id,codes:C.slice(j,j+60)}))return;say(`${C.length}명을 더했어요`);room(id,1)})})}
function kid(id,c){const s=A.S.find(x=>x.c===c);if(!s)return room(id,1);open(`<h2>${esc(s.c)}</h2><label class="field"><span>별명</span><input id="kln" maxlength="20" autocomplete="off" value="${esc(s.n)}" placeholder="이름보다 별명을 권해요"></label><button class="tnext" data-k="ok">저장</button><div class="wrap" style="margin-top:14px"><button class="btn" data-k="off">${s.on?'이 코드 쉬게 하기':'이 코드 다시 쓰기'}</button><button class="btn" data-k="rm">반에서 빼기</button></div><p class="sub">쉬게 하면 이 코드로 수업에 들어오거나 저장할 수 없어요. 반에서 빼도 작품과 기록은 남아요.</p>`);backTo=()=>room(id,1);
  on((k,b)=>{if(k==='rm'&&!b.dataset.s){b.dataset.s=1;b.textContent='정말 뺄까요?';return}hold(b,async()=>{if(await(k==='rm'?T('put',{k:'',codes:[c]}):T('kid',{c,n:k==='ok'?q('#kln').value:s.n,on:k==='off'?!s.on:s.on})))room(id,1)})})}
/* 학생에게 나누어 줄 카드. QR은 그 학생의 링크이고, 손으로 칠 주소도 함께 적는다 */
async function cards(c,S,b){await hold(b,async()=>{const s=Sheets,P=[],F='"Gowun Batang","Batang",serif';await s.fonts();for(let i=0;i<S.length;i+=10){const[v,g]=s.page(210,297);S.slice(i,i+10).forEach((x,j)=>{const X=12+(j%2)*94,Y=14+(j/2|0)*54;const M=QR.make(link(x.c));s.box(g,X,Y,92,52,0,'#cfc4b1',.3);if(M){const n=M.length,z=30/n;g.fillStyle='#1d1a17';M.forEach((r,a)=>r.forEach((d,e)=>{if(d)g.fillRect(X+56+e*z,Y+9+a*z,z+.02,z+.02)}))}s.T(g,c.n,X+7,Y+13,4,{c:'#a3485f',w:44});if(c.code)s.T(g,'반 코드  '+c.code,X+7,Y+22,5,{b:1,f:F});s.T(g,x.c,X+7,Y+32,Math.min(7.4,46/[...x.c].reduce((a,h)=>a+(h>'~'?1:.62),0)),{b:1,f:F});if(x.n)s.T(g,x.n,X+7,Y+40,4.2,{});s.T(g,'찍으면 바로 들어가요',X+71,Y+43.5,3.2,{a:'center',c:'#6f6559'});s.T(g,base().replace(/^https?:\/\/|\/$/g,''),X+7,Y+48.5,3.1,{c:'#6f6559'})});P.push(v)}s.show('코드 카드',P,'활동지-코드카드',()=>room(c.id,1),'점선을 따라 오려 한 장씩 나누어 주세요. 코드는 다른 사람에게 보이지 않게 해 주세요.'.replace('점선','선'))})}

/* ---------- 선생님: 수업 지정 ---------- */
let lv=0;
function pick(id,d=day()){const MY=Lesson._.MY,c=cl(id);open(`<h2>어떤 수업을 할까요?</h2><p>${esc(c.n)}에 지정해요. 고른 다음 이름, 날짜, 활동을 고칠 수 있어요.</p><div class="hls">${TH.map((h,i)=>`<button data-k="t" data-i="${i}" style="--c:${h.c}"><b>${h.n}</b><small>${h.a[1]}, ${h.b[1]}</small></button>`).join('')}</div>${MY.length?`<h3 class="lmh">나만의 수업</h3><div class="hls">${MY.map((o,i)=>`<button data-k="y" data-i="${i}" style="--c:#f8e6ea"><b>${esc(o.n)}</b><small>${o.A.map(a=>AC[a[0]][0]).join(', ')}</small></button>`).join('')}</div>`:''}<button class="tnext" data-k="new">활동을 직접 골라 만들기</button>`);backTo=()=>room(id,0);
  on((k,b,i)=>{const go=p=>form(id,{n:p.n,d,p:{...p,lv}});if(k==='new')return Lesson.edit(null,go,()=>pick(id,d));go(k==='t'?asMy(+i,lv):{...Lesson._.MY[+i]})})}
/* x {id, n, d, p} 고치는 중인 수업 */
function form(k,x){const save1=()=>{const n=q('#kln'),d=q('#kld');if(n){x.n=n.value.trim();x.d=d.value}};open(`<h2>${x.id?'수업 고치기':'수업 지정하기'}</h2><label class="field"><span>수업 이름</span><input id="kln" maxlength="24" autocomplete="off" value="${esc(x.n)}"></label><label class="field"><span>수업 날짜</span><input id="kld" type="date" value="${esc(x.d)}"></label><p class="sub">이 날 하루 동안 저절로 열려요. 지정한 뒤 바로 열거나 마칠 수도 있어요.</p><div class="tl3" role="group" aria-label="누구와 하나요"><span>누구와 하나요?</span>${['초등','중고등','성인'].map((n,i)=>`<button data-k="lv" data-i="${i}" aria-pressed="${x.p.lv===i}">${n}</button>`).join('')}</div>${rows(plan(x.p))}<button class="btn" data-k="ed">활동과 글 고치기</button><button class="tnext" data-k="ok" style="margin-top:12px">${x.id?'저장':'이 반에 지정하기'}</button>`);backTo=()=>x.id?rec(x.id):pick(k,x.d);
  on((a,b,i)=>{save1();if(a==='lv'){/* 아직 손대지 않은 질문은 수준에 맞게 바꾼다 */const t=TH.find(h=>h.n===x.p.n);lv=+i;if(t)for(const z of['q','e'])if(t[z].includes(x.p[z]))x.p[z]=t[z][lv];x.p.lv=lv;return form(k,x)}
    if(a==='ed')return Lesson.edit(x.p,p=>{const same=x.n===x.p.n;form(k,{...x,n:same?p.n:x.n,p:{...p,lv:x.p.lv}})},()=>form(k,x));
    if(!x.n)return say('수업 이름을 적어 주세요');if(!/^\d{4}-\d\d-\d\d$/.test(x.d))return say('수업 날짜를 골라 주세요');hold(b,async()=>{if(await T('les',{id:x.id||'',k,n:x.n,d:x.d,p:JSON.stringify(x.p)})){say(x.id?'고쳤어요':'수업을 지정했어요');x.id?rec(x.id):room(k,0)}})})}

/* ---------- 선생님: 수업 하나와 기록 ---------- */
async function rec(id){const l=A.L.find(x=>x.id===id);if(!l)return list();const c=cl(l.k),p=read(l.p),w=c.end?'past':when(l),n=kids(l.k).length;
  open(`<h2>${esc(l.n)}</h2><p class="sub">${esc(c.n)}, ${kd(l.d)}</p><p class="klt ${w}">${{now:'지금 열려 있어요. 학생이 들어올 수 있어요.',next:'아직 열리지 않았어요. 학생에게는 이름과 날짜만 보여요.',past:'마친 수업이에요. 학생은 지난 기록만 볼 수 있어요.'}[w]}</p>${c.end?'':`<button class="tnext" data-k="st" data-i="${w==='now'?'done':'open'}">${{now:'수업 마치기',next:'지금 열기',past:'다시 열기'}[w]}</button>`}
  <h3 class="lmh">들어온 학생</h3><div id="klj"><p class="sub">기록을 불러오고 있어요.</p></div><h3 class="lmh">선생님 메모</h3><textarea id="klm" class="klm" rows="4" maxlength="1000" placeholder="수업을 마치고 남길 것을 적어요. 학생에게는 보이지 않아요.">${esc(l.m)}</textarea><button class="btn" data-k="memo">메모 저장</button>
  <h3 class="lmh">수업 내용</h3>${p?`${p.g?`<p>${esc(p.g)}</p>`:''}${rows(plan(p))}`:'<p class="sub">내용을 읽지 못했어요.</p>'}<div class="wrap">${w==='past'||!p?'':'<button class="btn" data-k="ed">수업 고치기</button>'}${p&&!c.end?'<button class="btn" data-k="again">이 수업으로 새로 지정</button>':''}${l.c?'':'<button class="btn" data-k="del">지우기</button>'}</div>`);backTo=()=>room(l.k,0);
  on((k,b,i)=>{if(k==='ed')return form(l.k,{id,n:l.n,d:l.d,p});if(k==='again')return form(l.k,{n:l.n,d:day(),p});if(k==='kid')return b.parentNode.classList.toggle('op');
    if(k==='st')return hold(b,async()=>{if(await T('st',{id,s:i})){say(i==='open'?'수업을 열었어요':'수업을 마쳤어요. 기록은 지난 수업에 남아요',3200);rec(id)}});
    if(k==='memo')return hold(b,async()=>{if(await T('memo',{id,m:q('#klm').value}))say('메모를 저장했어요')});
    if(k==='del'){if(!b.dataset.s){b.dataset.s=1;b.textContent='정말 지울까요?';return}hold(b,async()=>{if(await T('del',{id}))room(l.k,0)})}});
  const box=q('#klj'),r=await Drive.call({do:'t',key:key0,op:'rec',id});if(!box.isConnected)return;if(!r.ok)return box.innerHTML='<p class="sub">기록을 불러오지 못했어요. 다시 열어 주세요.</p>';
  const M=new Map(r.J.map(j=>[j.c,{...j,F:[]}]));for(const f of r.F){if(!M.has(f.c)){const s=A.S.find(y=>y.c===f.c);M.set(f.c,{c:f.c,n:s?s.n:'',a:f.at,did:[],F:[]})}M.get(f.c).F.push(f)}
  const D=k=>AC[k]?AC[k][0]:'',no=kids(l.k).filter(s=>!M.has(s.c));
  box.innerHTML=M.size?`<p class="sub">${n?`${n}명 가운데 ${n-no.length}명이 들어왔고, `:''}작품 ${r.F.length}점이 모였어요.</p><ul class="klj">${[...M.values()].map(j=>`<li><button data-k="kid" aria-label="자세히 보기"><b>${esc(j.n||j.c)}</b><small>${j.did.map(D).filter(Boolean).join(', ')||'아직 시작한 활동이 없어요'}</small><em>작품 ${j.F.length}</em></button><div><small>${esc(j.c)}, ${esc(String(j.a).slice(5))}에 들어옴</small>${j.F.map(f=>/^https:\/\/drive\.google\.com\/file\/d\/[\w-]+\/view$/.test(f.u)?`<a href="${esc(f.u)}" target="_blank" rel="noopener">${esc(f.act)}: ${esc(f.n)}</a>`:`<span>${esc(f.act)}: ${esc(f.n)}</span>`).join('')}</div></li>`).join('')}</ul>${no.length&&w!=='next'?`<p class="sub">들어오지 않은 학생: ${no.map(s=>esc(s.n||s.c)).join(', ')}</p>`:''}`:`<p class="sub">${w==='next'?'수업이 열리면 들어온 학생이 보여요.':'아직 들어온 학생이 없어요.'}</p>`}

if(window.appReady)appReady.then(()=>{draw();if(Drive.on&&Drive.code)fresh()});
return{door,away,get on(){return!!K.on},get les(){const l=K.on&&now();return l?l.id:''},has,can,canRoom,canMore,canWork,take,fresh,home,enter,teach,list,_:{get K(){return K},get A(){return A},when,read}}})();
