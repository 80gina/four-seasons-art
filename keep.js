/* 기록 보관함: 이 기기에만 있는 사진·일지·그림·숲을 파일 하나로 간직하고, 다른 기기에서 다시 합친다.
   불러올 때 이미 있는 기록은 지우거나 바꾸지 않는다. 파일은 학생 코드를 넣은 기기에서만 드라이브로도 보낸다.
   파일 {app:'sagye-all', v:1, at, ls:{저장 이름:값}, now:지금 그림, garden:꽃밭·꽃다발, mine:[사진], trees:[나무], visits:[방문]} */
window.Keep=(function(){
const q=s=>document.querySelector(s),DAY=864e5,MAXOLD=1000,LS=/^sagye(Birds|Trees|Scent|Paper|Past|Play|Class|Inv|Place|Who|Qr|BudFilm|BudChar|Bingo|Sound|MyLesson|Cal|(Diary|Cards)[A-Z][a-z]{2} [A-Z][a-z]{2} \d{2} \d{4})$/;
const PK=['wood','hang','tree','crit','critM','critS','tr','leaf','mlf','flat','bark','sp','season','art','trip'],KIND=['flower','bark','bud','leaf','tree','animal'];
const J=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(_){return d}},raw=k=>{try{return localStorage.getItem(k)}catch(_){return null}},put=(k,v)=>{try{localStorage.setItem(k,typeof v==='string'?v:JSON.stringify(v));return true}catch(_){return false}};
const obj=v=>!!v&&typeof v==='object'&&!Array.isArray(v),arr=v=>Array.isArray(v)?v:[],day=at=>{const d=new Date(at);return`${d.getFullYear()}년 ${d.getMonth()+1}월 ${d.getDate()}일`};
const pic=s=>typeof s==='string'&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s);
/* 파일에서 온 글이 화면의 코드로 읽히지 않게 씻는다 */
const wash=(v,n=0)=>{if(typeof v==='string')return pic(v)?v:v.slice(0,2e4).replace(/[<>"'`\\]/g,c=>({'<':'＜','>':'＞','"':'”',"'":'’','`':'’','\\':'＼'})[c]);if(typeof v==='number')return Number.isFinite(v)?v:0;if(typeof v==='boolean'||v===null)return v;if(n>14||typeof v!=='object')return null;if(Array.isArray(v))return v.map(x=>wash(x,n+1));const o={};for(const k of Object.keys(v))if(/^[\w.:~\-가-힣]{1,60}$/.test(k)&&!/^(__proto__|constructor|prototype)$/.test(k))o[k]=wash(v[k],n+1);return o};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),sig=L=>JSON.stringify(arr(L).map(o=>[o.id,o.seed]));
const ST0={wood:sig(st0().wood),field:sig(st0().field),bouquet:sig(st0().bouquet)};
function st0(){return{bouquet:['purplecosmos','mallow','lime','whitecosmos','hibiscus'].map((id,i)=>({id,seed:i*7+3})),field:['purplecosmos','whitecosmos','mallow','purplecosmos','whitecosmos'].map((id,i)=>({id,seed:i*5+2})),wood:['whitecosmos','purplecosmos','mallow','purplecosmos'].map((id,i)=>({id,seed:i*9+4}))}}
const plainF=(p,L)=>!arr(L).length||(p==='field'&&sig(L)===ST0.field)||sig(L)===sig((START[p]||[]).map(([id],i)=>({id,seed:i*11+3})));

/* ---------- 모으기 ---------- */
const gardens=()=>({...(st.places||{}),[st.place]:st.field});
async function gather(){
  const had=await dbDo('readonly',s=>s.getAll()),tv=await MyTree.all();if(!Array.isArray(had)||!tv)return null;/* 읽지 못했으면 빈 파일을 만들지 않는다 */
  const M={};had.forEach(m=>M[m.id]=m);Object.values(mine).forEach(m=>{if(m&&m.id)M[m.id]=m});
  const ls={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!LS.test(k))continue;const s=raw(k);try{ls[k]=/(Place|Who|Qr)$/.test(k)&&k.length<11?s:JSON.parse(s)}catch(_){}}
  await Past.ready;ls.sagyePast=Past.list();const works=await Works.all(),voices=window.Trail?await Trail.pack():[],cls=arr(await Class.pics());const t=st.trip,worth=sig(st.wood)!==ST0.wood||st.hang.length||Object.keys(st.crit||{}).length||(t&&t.got.length);let now=null;
  if(worth){const a=[st.scene,st.place];goto('today',st.place);render();const th=await Stage.thumb(.7);now={at:(t&&t.at)||Date.now(),th,s:JSON.parse(JSON.stringify(Object.fromEntries(PK.map(k=>[k,st[k]??null]))))};goto(...a);render()}
  return{ls,now,garden:{f:gardens(),b:st.bouquet,tie:st.tie},mine:Object.values(M),trees:tv[0],visits:tv[1],works,voices,cls}}
/* 사진이 많아도 버티도록 조각을 이어 붙인다 */
function blobOf(o){const A=[`{"app":"sagye-all","v":1,"at":${Date.now()},"ls":${JSON.stringify(o.ls)},"now":${JSON.stringify(o.now)},"garden":${JSON.stringify(o.garden)}`];
  for(const k of['mine','trees','visits','works','voices','cls']){A.push(`,"${k}":[`);o[k].forEach((x,i)=>A.push((i?',':'')+JSON.stringify(x)));A.push(']')}A.push('}');return new Blob(A,{type:'application/json'})}
const found=b=>obj(b)&&arr(b.c).some(c=>c&&c.d);
function count(o){const L=o.ls||{},c=k=>Object.keys(L).filter(x=>x.startsWith(k)).length,P=L.sagyePlay||{};return[['찍은 사진',arr(o.mine).filter(m=>!/^mt/.test(m&&m.id)).length,'장'],['나의 나무',arr(o.trees).length,'그루'],['나무를 만난 날',arr(o.visits).length,'번'],['그림 살리기 작품',arr(o.works).length,'점'],['목소리 쪽지',arr(o.voices).length,'개'],['지난 그림',arr(L.sagyePast).length+(o.now?1:0),'장'],['관찰일지',c('sagyeDiary'),'일'],['관찰 카드',c('sagyeCards'),'일'],['우리 반 숲 그림',arr((L.sagyeClass||{}).L).length,'장'],...[['Birds','도감에서 만난 새','종'],['Trees','도감에서 만난 나무','종'],['Scent','만난 향','가지'],['Paper','만난 종이 친구','가지']].map(([k,n,u])=>[n,Object.keys(L['sagye'+k]||{}).length,u]),['손으로 그린 놀이',Object.values(P).filter(x=>x&&arr(x.L).length).length,'가지'],['소리 지도',arr((L.sagyeSound||{}).L).length,'장'],['빙고판',found(L.sagyeBingo)?1:0,'개'],['나만의 수업',arr((L.sagyeMyLesson||{}).L).length,'가지'],['초대장',L.sagyeInv?1:0,'장'],['겨울눈 캐릭터',L.sagyeBudChar?1:0,'개'],['숲 달력',L.sagyeCal?1:0,'개']].filter(x=>x[1])}
const list=C=>`<div class="kpl">${C.map(([n,c,u])=>`<span><b>${c}${u}</b>${n}</span>`).join('')}</div>`,mb=n=>n<1e6?Math.max(1,Math.round(n/1e3))+'KB':(n/1e6).toFixed(1)+'MB';

/* ---------- 간직하기 ---------- */
let busy=false;
async function hub(){open('<h2>기록 보관함</h2><p id="kpw">이 기기의 기록을 모으고 있어요.</p>');let o=null;try{o=await gather()}catch(e){console.error(e)}if(!q('#kpw')||q('#veil').hidden)return;
  const RN=await Reel.count().catch(()=>0),C=o?count(o):[],K=J('sagyeKept',null),b=o&&C.length?blobOf(o):null;
  open(`<h2>기록 보관함</h2><p>${Drive.note('기록은 지금 쓰는 이 기기 안에만 있어요.','기록은 지금 쓰는 이 기기 안에 있어요. 선생님 드라이브에는 저장을 누른 것만 모여요.')} 휴대폰을 바꾸거나 인터넷 기록을 지우면 사라질 수 있으니 파일로 간직해 주세요.</p>${!o?'<p class="kpe">사진을 읽지 못해서 파일을 만들지 않았어요. 화면을 새로고침하고 다시 열어 주세요.</p>':C.length?list(C):'<p class="kpe">아직 간직할 기록이 없어요. 숲에서 만난 것을 먼저 담아 볼까요?</p>'}${b?`<button class="tnext" data-kp="out">모두 간직하기<small>파일 하나, 약 ${mb(b.size)}</small></button>`:''}<button class="btn kpi" data-kp="in">간직한 파일 불러오기</button><p class="sub">${K&&K.at?`마지막으로 간직한 날은 ${day(K.at)}이에요. `:''}파일에는 찍은 사진과 적은 이름, 글이 들어 있어요. ${Drive.note('인터넷으로 보내지 않아요.','「모두 간직하기」를 누르면 이 파일이 선생님 드라이브의 내 폴더에도 저장돼요.')}${RN?' 「장면 잇기」에 담은 영상은 커서 들어가지 않으니, 이어 만든 영상을 따로 저장해 주세요.':''}</p>`);
  q('#sheet').onclick=async e=>{const x=e.target.closest('[data-kp]');if(!x||busy)return;if(x.dataset.kp==='in')return inp.click();busy=true;try{await out(b)}finally{busy=false}}}
async function out(b){const d=new Date(),n=`사계절화첩-기록-${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}.json`;
  window.Drive&&Drive.save(b,n,'기록 보관함');
  try{if(dl)await dl.save({filename:n,data:b});else if(window.claude)return say('여기서는 파일로 간직할 수 없어요. Claude에 로그인하고 열면 돼요',4500);else{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3e4)}}
  catch(e){const c=e&&e.code;if(c==='declined')return;return say(c==='host_unavailable'?'이 앱에서는 저장할 수 없어요. 크롬이나 컴퓨터에서 열어 주세요':c==='too_large'?'사진이 많아 이 기기에서는 저장할 수 없어요. 컴퓨터에서 열어 주세요':'파일로 간직하지 못했어요. 잠시 뒤 다시 눌러 주세요',4500)}
  put('sagyeKept',{at:Date.now()});say('모두 간직했어요. 파일을 내 컴퓨터나 드라이브에도 옮겨 두세요',4500);if(!q('#veil').hidden)hub();shelf()}

/* ---------- 불러오기 ---------- */
const inp=document.createElement('input');inp.type='file';inp.accept='.json,application/json';inp.hidden=true;inp.onchange=()=>{const f=inp.files[0];inp.value='';if(f)pick(f)};document.body.append(inp);
async function pick(f){let o=null;try{o=JSON.parse(await f.text())}catch(_){}
  if(o&&o.app==='sagye-tree')return MyTree.bring(f);
  if(!o||o.app!=='sagye-all'||!obj(o.ls))return say('사계절 화첩에서 간직한 파일이 아니에요',3500);
  if(o.v!==1)return say('더 새로운 화첩에서 만든 파일이에요. 화면을 새로고침하고 다시 해 주세요',4500);
  const C=count(o);open(`<h2>이 기록을 불러올까요?</h2><p>${Number.isFinite(o.at)?day(o.at)+'에 간직한 파일이에요. ':''}지금 이 기기에 있는 기록은 지우지 않고, 없는 것만 더해요.</p>${list(C)}<button class="tnext" data-kp="go">불러와서 합치기</button><button class="tskip" data-kp="no">그만두기</button>`);
  q('#sheet').onclick=async e=>{const x=e.target.closest('[data-kp]');if(!x||busy)return;if(x.dataset.kp==='no')return hub();busy=true;x.disabled=true;x.textContent='합치고 있어요';try{const r=await merge(o);busy=false;done(r)}catch(err){console.error(err);say('불러오다가 멈췄어요. 이미 있던 기록은 그대로예요',4500)}finally{busy=false}}}
/* 지난 그림 한 장이 망가진 채로 들어오지 않게 모양을 본다 */
const okPast=x=>{if(!obj(x)||!Number.isFinite(x.at)||!pic(x.th)||!obj(x.s))return null;const w=wash(x.s),s={};for(const k of PK)s[k]=w[k]??null;for(const k of['wood','hang']){if(s[k]&&!Array.isArray(s[k]))return null;s[k]=arr(s[k]).filter(o=>obj(o)&&typeof o.id==='string')}for(const k of['tree','critM','critS','tr'])if(!obj(s[k]))s[k]={};if(!obj(s.crit))s.crit=null;for(const k of['leaf','mlf'])s[k]=typeof s[k]==='string'?s[k]:'';for(const k of['bark','sp'])if(typeof s[k]!=='string')s[k]='cherry';s.flat=!!s.flat;s.season=SEASON[s.season]?s.season:0;s.art=ART[s.art]?s.art:0;
  if(s.trip)s.trip=obj(s.trip)&&Array.isArray(s.trip.got)?{...s.trip,got:s.trip.got.filter(obj),deco:arr(s.trip.deco),done:obj(s.trip.done)?s.trip.done:{},step:Math.max(0,Math.min(4,s.trip.step|0))}:null;return{at:x.at,th:x.th,s}};
async function merge(o){const R={add:[],keep:0,miss:[]},plus=(n,c,u)=>{if(c)R.add.push([n,c,u])};let n=0,full=false;
  for(const m0 of arr(o.mine)){if(!obj(m0)||!/^m[a-z0-9]{5,40}$/.test(m0.id)||!KIND.includes(m0.kind)||!pic(m0.src)||(m0.photo&&!pic(m0.photo)))continue;if(mine[m0.id]){R.keep++;continue}const m=wash(m0);if(!await dbDo('readwrite',s=>s.put(m))){full=true;break}mine[m.id]=m;if(!/^mt/.test(m.id))n++}plus('찍은 사진',n,'장');
  if(!full){let a=0,b=0;for(const t of arr(o.trees)){const r=await MyTree.join(t,arr(o.visits).filter(v=>v&&t&&v.tree===t.id));if(!r)continue;a+=r.t;b+=r.n;R.keep+=r.k;if(r.full){full=true;break}}plus('나의 나무',a,'그루');plus('나무를 만난 날',b,'번')}
  if(full)R.miss.push('이 기기에 자리가 모자라 사진을 다 담지 못했어요. 자리를 비우고 같은 파일을 다시 불러오면 이어서 담아요.');
  {let c=0;const H=new Set((await Works.all()).map(x=>x.id));for(const w0 of arr(o.works)){if(!obj(w0)||!/^w[a-z0-9]{5,30}$/.test(w0.id)||!['toon','tree','wash','book','word','month','lens','atlas','run','mail','han','bird','fld','pf','ppr','mtf','mdw','play'].includes(w0.kind)||w0.kind==='mdw'&&!Meadow.ok(w0)||!pic(w0.src)||w0.kind==='word'&&!Word.ok(w0)||w0.kind==='month'&&!Month.ok(w0)||w0.kind==='lens'&&!Lens.ok(w0)||w0.kind==='atlas'&&!Atlas.ok(w0)||w0.kind==='run'&&!Dash.ok(w0)||w0.kind==='mail'&&!Parcel.ok(w0)||w0.kind==='han'&&!Hanji.ok(w0)||w0.kind==='pf'&&!Scent.ok(w0)||w0.kind==='mtf'&&!Atelier.ok(w0)||w0.kind==='play'&&!Play.ok(w0))continue;if(H.has(w0.id)){R.keep++;continue}const w=wash(w0);if(!await Works.put({id:w.id,at:w.at,kind:w.kind,n:String(w.n||'작품').slice(0,24),src:w.src,ex:obj(w.ex)?w.ex:null}))break;c++}plus('그림 살리기 작품',c,'점')}
  if(window.Trail&&arr(o.voices).length){const r=await Trail.join(o.voices);plus('목소리 쪽지',r.n,'개');R.keep+=r.k;if(r.full)R.miss.push('자리가 모자라 목소리를 다 담지 못했어요.')}
  if(arr(o.cls).length){const r=await Class.join(o.cls);if(r.full)R.miss.push('자리가 모자라 우리 반 숲의 그림을 다 담지 못했어요.')}
  const L=o.ls,fail=()=>{const s='저장할 자리가 모자라 담지 못한 기록이 있어요.';if(!R.miss.includes(s))R.miss.push(s)};
  /* 지난 그림: 지금 있는 것이 먼저, 남은 자리에 새것부터 */
  {await Past.ready;const P=Past.list(),seen=new Set(P.map(x=>x.at));if(st.trip)seen.add(st.trip.at);const N=[];for(const x0 of[o.now,...arr(L.sagyePast)]){if(!x0)continue;const x=okPast(x0);if(!x)continue;if(seen.has(x.at)){R.keep++;continue}seen.add(x.at);N.push(x)}N.sort((a,b)=>b.at-a.at);const T=N.slice(0,Math.max(0,MAXOLD-P.length));if(T.length){if(await Past.set([...P,...T].sort((a,b)=>b.at-a.at)))plus('지난 그림',T.length,'장');else fail()}if(T.length<N.length)R.miss.push(`지난 그림은 ${MAXOLD}장까지 담을 수 있어 ${N.length-T.length}장은 담지 못했어요.`)}
  {let c=0;const S=obj(L.sagyeClass)?arr(L.sagyeClass.L):[],H=arr(J('sagyeClass',{}).L),r=S.filter(s=>typeof s==='string'&&/^[A-Za-z0-9+/=]{4,4000}$/.test(s)&&Class.ok(s)),N=[...new Set(r)].filter(s=>!H.includes(s)),T=N.slice(0,Math.max(0,60-H.length));R.keep+=r.length-N.length;if(T.length){if(put('sagyeClass',{L:[...H,...T]}))c=T.length;else fail()}plus('우리 반 숲 그림',c,'장');if(T.length<N.length)R.miss.push(`숲에는 그림이 60장까지 들어가 ${N.length-T.length}장은 담지 못했어요.`)}
  {let c=0;const H=J('sagyePlay',{}),S=obj(L.sagyePlay)?L.sagyePlay:{};for(const k of['grow','door','seed']){const x=S[k];if(!obj(x)||!arr(x.L).length)continue;if(H[k]&&arr(H[k].L).length){if(!same(H[k],x)&&!same(H[k],wash(x)))R.miss.push(`${{grow:'색연필로 피는 꽃',door:'연필 이야기',seed:'꽃이 진 다음 이야기'}[k]}에는 이 기기의 그림이 있어 그대로 두었어요.`);else R.keep++;continue}const w=wash(x);w.L=w.L.filter(e=>obj(e)&&typeof e.a==='string');H[k]=w;c++}if(c)put('sagyePlay',H)?plus('손으로 그린 놀이',c,'가지'):fail()}
  /* 일지와 카드는 날마다 하나. 같은 날이면 빈칸만 채운다 */
  {let d=0,c=0;for(const k in L){const m=/^sagye(Diary|Cards)/.exec(k);if(!m||!LS.test(k)||!obj(L[k]))continue;const w=wash(L[k]),h=J(k,null);if(!obj(h)){if(put(k,w))m[1]==='Diary'?d++:c++;else fail();continue}let f=0;for(const i in w)if(h[i]===undefined||h[i]===''){if(w[i]!==''){h[i]=w[i];f=1}}if(f){if(put(k,h))m[1]==='Diary'?d++:c++;else fail()}else R.keep++}plus('관찰일지',d,'일');plus('관찰 카드',c,'일')}
  if(obj(L.sagyeSound)){const r=Listen.join(arr(L.sagyeSound.L));plus('소리 지도',r.n,'장');R.keep+=r.k;if(r.left)R.miss.push(`소리 지도 ${r.left}장은 자리가 모자라 담지 못했어요.`)}
  if(obj(L.sagyeMyLesson)){const r=Lesson.join(arr(L.sagyeMyLesson.L));plus('나만의 수업',r.n,'가지');R.keep+=r.k;if(r.left)R.miss.push(`나만의 수업 ${r.left}가지는 자리가 모자라 담지 못했어요.`)}
  if(found(L.sagyeBingo)){const w=wash(L.sagyeBingo),h=J('sagyeBingo',null);if(found(h)){if(same(h,w)||same(h,L.sagyeBingo))R.keep++;else R.miss.push('빙고판은 이 기기에 있던 것을 그대로 두었어요.')}else if(put('sagyeBingo',w)){Bingo.load();plus('빙고판',1,'개')}else fail()}
  for(const[k,n]of[['sagyeInv','초대장'],['sagyeBudChar','겨울눈 캐릭터'],['sagyeCal','숲 달력'],['sagyeBudFilm','']]){if(!obj(L[k]))continue;const w=wash(L[k]);if(k==='sagyeInv'&&!/^https:\/\//.test(w.link||''))w.link='';if(raw(k)){if(!n)continue;if(same(J(k,0),w)||same(J(k,0),L[k]))R.keep++;else R.miss.push(`${n}은 이 기기에 있던 것을 그대로 두었어요.`.replace('캐릭터은','캐릭터는'));continue}if(put(k,w))n&&plus(n,1,k==='sagyeInv'?'장':'개');else fail()}
  if(obj(L.sagyeBirds)){const n=Birds.join(L.sagyeBirds);if(n<0)fail();else plus('만난 새',n,'종')}
  if(obj(L.sagyeTrees)){const n=FieldBook.join(L.sagyeTrees);if(n<0)fail();else plus('도감에서 만난 나무',n,'종')}
  if(obj(L.sagyeScent)){const n=Scent.join(L.sagyeScent);if(n<0)fail();else plus('만난 향',n,'가지')}
  if(obj(L.sagyePaper)){const n=Papers2.join(L.sagyePaper);if(n<0)fail();else plus('만난 종이 친구',n,'가지')}
  for(const k of['sagyePlace','sagyeWho'])if(typeof L[k]==='string'&&L[k]&&!raw(k))put(k,wash(L[k]).slice(0,60));if(typeof L.sagyeQr==='string'&&!raw('sagyeQr')){const u=QR.link(L.sagyeQr);if(u)put('sagyeQr',u)}
  /* 꽃밭과 꽃다발: 이 기기에서 아직 꾸미지 않은 곳에만 */
  {const G=obj(o.garden)?o.garden:{},H=gardens(),good=A=>wash(arr(A)).filter(x=>obj(x)&&typeof x.id==='string'&&okId(x.id)&&['x','z','s'].every(k=>Number.isFinite(x[k])));let c=0,left=0;for(const p in obj(G.f)?G.f:{}){if(p!=='field'&&!START[p])continue;const A=good(G.f[p]);if(plainF(p,A))continue;if(!plainF(p,H[p])){if(!same(H[p],G.f[p]))left++;continue}if(p===st.place)st.field=A;else st.places={...(st.places||{}),[p]:A};c++}plus('꽃밭과 바다',c,'곳');const B=good(G.b);if(B.length&&sig(B)!==ST0.bouquet){if(sig(st.bouquet)===ST0.bouquet||!st.bouquet.length){st.bouquet=B;if(typeof G.tie==='string'&&!st.tie)st.tie=wash(G.tie).slice(0,20);plus('꽃다발',1,'개')}else if(!same(st.bouquet,G.b))left++}if(left)R.miss.push('꽃밭이나 꽃다발은 이 기기에서 꾸민 것을 그대로 두었어요.')}
  Invite.fresh();Buds.fresh();tidyUp();save();shelf();render();return R}
function done(R){open(`<h2>${R.add.length?'기록을 불러왔어요':R.miss.length?'새로 더한 기록이 없어요':'이미 모두 있는 기록이에요'}</h2>${R.add.length?list(R.add):''}${R.keep?`<p>${R.keep}가지는 이미 이 기기에 있어서 그대로 두었어요.</p>`:''}${R.miss.map(s=>`<p class="kpe">${esc(s)}</p>`).join('')}<div class="wrap"><button class="btn main" data-kp="ok">처음 화면으로</button></div>`);q('#sheet').onclick=e=>{if(e.target.closest('[data-kp]')){close();shelf()}}}

/* ---------- 알림: 새 기록이 있는데 간직한 지 오래됐을 때만 ---------- */
function nudge(){const at=[...Object.values(mine).map(m=>+m.at||0),...MyTree.visits().map(v=>+v.at||0),...Past.list().map(x=>+x.at||0)].filter(Boolean);if(!at.length)return'';const K=J('sagyeKept',null),k=K&&+K.at||0,N=at.filter(a=>a>k);if(!N.length)return'';const d=Math.floor((Date.now()-(k||Math.min(...N)))/DAY);return k?d>=30?`간직한 지 ${d}일 됐어요. 새 기록이 있어요`:'':d>=7?'아직 간직하지 않은 기록이 있어요':''}
return{hub,nudge,_:{gather,blobOf,merge,pick,count,wash}}})();
