/* 오늘의 수업: 주제와 시간을 고르면 이미 있는 놀이를 순서대로 엮는다. 진행 중인 수업은 이 기기에만 남는다.
   L: {t 주제, m 전체 분, i 지금 차례, at 이 차례를 시작한 때} */
window.Lesson=(function(){
const KEY='sagyeLesson',LV=['초등','중고등','성인'],q=s=>document.querySelector(s);
/* 활동: [여는 놀이, 이름, 이렇게 해요]. q와 e는 수준별 여는 질문과 마무리 질문 */
const TH=[
 {n:'숲 탐험',d:'만난 것으로 그림 완성하기',c:'#dfe7d3',g:'숲에서 본 것을 기록하고 그림으로 나타내요.',p:'휴대폰이나 태블릿, 활동지, 색연필',
  a:['new','숲 탐험','꽃, 잎, 나무 가운데 세 가지를 찾아 찍고, 다섯 걸음을 따라 그림을 완성해요.'],b:['sheet','그림 카드 그리기','미리 인쇄한 그림 카드에 가장 마음에 든 것을 직접 그려요.'],
  q:['오늘 숲에서 가장 먼저 눈에 들어온 것은 무엇인가요?','같은 자리에서 서로 다른 잎을 몇 가지 찾을 수 있을까요?','이 숲에서 지금 계절을 가장 잘 보여 주는 것은 무엇인가요?'],
  e:['내 그림에서 가장 자랑하고 싶은 것은 무엇인가요?','오늘 본 것 가운데 다음 계절에 달라질 것은 무엇일까요?','오늘 기록한 장면을 한 문장으로 남긴다면 어떻게 쓰고 싶나요?']},
 {n:'꽃과 나비',d:'꽃이 피고 씨앗이 되기까지',c:'#efdcd9',g:'꽃과 곤충이 서로 돕는 것을 알고, 꽃이 씨앗이 되는 과정을 살펴요.',p:'휴대폰이나 태블릿, 있으면 민들레 씨앗',
  a:['pg','색연필로 피는 꽃','꽃과 봉오리를 그려 피우고, 나비를 그려 날려 보내요.'],b:['ps','꽃이 진 다음 이야기','꽃이 진 자리에서 씨앗을 날려 새 꽃밭을 만들어요.'],
  q:['나비는 왜 꽃을 찾아올까요?','꽃의 색과 향기는 누구에게 보내는 신호일까요?','움직이지 못하는 식물은 어떻게 자손을 멀리 보낼까요?'],
  e:['씨앗이 되어 날아간다면 어디로 가고 싶나요?','곤충이 줄어들면 꽃에게는 어떤 일이 생길까요?','꽃이 진 자리를 보는 마음이 어떻게 달라졌나요?']},
 {n:'나무와 겨울눈',d:'가지 끝에서 봄 찾기',c:'#d7e4ea',g:'겨울눈의 모양을 견주어 보고, 한 나무를 오래 지켜볼 준비를 해요.',p:'휴대폰이나 태블릿, 있으면 돋보기',
  a:['bud','겨울눈 놀이','겨울눈의 모양을 살펴보고 어느 나무의 것인지 짝을 맞춰요.'],b:['mine','나의 나무','밖에서 나무 한 그루를 골라 찍어요. 다음 계절에 같은 자리에서 또 찍어요.'],
  q:['겨울 나무는 자고 있을까요, 봄을 준비하고 있을까요?','겨울눈은 왜 비늘이나 털로 싸여 있을까요?','잎이 없는 나무는 무엇을 보고 알아볼 수 있을까요?'],
  e:['내 나무에게 이름을 지어 준다면 무엇이라고 할까요?','내가 고른 나무는 봄에 어떤 모습일까요?','한 나무를 일 년 동안 지켜본다면 무엇을 적어 두고 싶나요?']},
 {n:'먹이 그물',d:'서로 이어진 숲 만들기',c:'#f0e4c6',g:'숲의 생물이 먹이로 이어져 있음을 알고, 모두의 그림으로 숲을 만들어요.',p:'휴대폰이나 태블릿, 전자칠판, 종이와 색연필',
  a:['pm','누가 누구를 만날까','먹고 먹히는 생물끼리 선으로 이어 숲의 그물을 만들어요.'],b:['pc','우리 반 숲','저마다 그린 꽃과 생물을 모아 큰 화면에 우리 반 숲을 만들어요.'],
  q:['애벌레는 무엇을 먹고, 누가 애벌레를 먹을까요?','한 생물이 사라지면 누구에게 먼저 영향이 갈까요?','사람은 이 그물의 어디쯤에 있을까요?'],
  e:['우리 반 숲에서 내 그림은 누구와 친구가 되었나요?','그물의 선이 많은 숲과 적은 숲은 어떻게 다를까요?','이 숲을 지키기 위해 오늘 할 수 있는 일은 무엇일까요?']},
 {n:'이야기 짓기',d:'내가 그린 친구가 주인공',c:'#e6dcea',g:'숲 친구를 그리고, 계절의 변화를 이야기로 써요.',p:'휴대폰이나 태블릿, 책으로 만들려면 인쇄기와 가위',
  a:['toon','캐릭터 살리기','숲에서 만난 것으로 친구를 그려 움직이게 해요.'],b:['book','숲 그림책','그 친구가 사계절 숲을 지나는 이야기를 한 쪽에 한 줄씩 써요.'],
  q:['도토리가 말을 한다면 무슨 말을 할까요?','같은 숲에서 계절마다 달라지는 것은 무엇일까요?','어린 시절 숲에서의 기억이 있다면 어떤 장면인가요?'],
  e:['내 친구는 어느 계절을 가장 좋아하나요?','내 이야기에서 계절이 바뀌며 달라진 것은 무엇인가요?','이 책을 누구에게 읽어 주고 싶나요?']},
 {n:'찾고 듣기',d:'숲을 걸으며 눈과 귀 열기',c:'#d8e8e2',g:'숲을 천천히 걸으며 찾고, 멈추어 들으며 숲을 온몸으로 느껴요.',p:'휴대폰이나 태블릿, 모자라면 종이 빙고판과 종이 소리 지도, 연필',
  a:['bg','숲 빙고','숲을 걸으며 하나씩 찾아 한 줄을 채워요. 찾은 것은 그 자리에 그대로 두어요.'],b:['snd','숲 소리 지도','편한 곳에 앉아 말을 멈추고, 들린 소리를 들린 쪽에 표시해요.'],
  q:['눈을 감으면 무엇이 먼저 들리나요?','눈으로 찾는 것과 귀로 찾는 것은 어떻게 다를까요?','요즘 가장 오래 귀 기울여 들은 소리는 무엇인가요?'],
  e:['오늘 찾은 것 가운데 친구에게 꼭 보여 주고 싶은 것은 무엇인가요?','사람이 낸 소리와 숲의 소리 가운데 무엇이 더 많았나요?','다음 계절에 이 자리에 앉으면 어떤 소리가 들릴까요?']}];
/* 나만의 수업에서 고르는 놀이. [이름, 이렇게 해요, 준비물]. 열 놀이가 없으면 몸으로 하는 시간이다 */
const AC={};for(const h of TH)for(const x of[h.a,h.b])AC[x[0]]=[x[1],x[2],''];
AC.sheet[2]='활동지, 색연필';AC.bud[2]='돋보기';AC.pc[2]='전자칠판, 종이와 색연필';AC.book[2]='인쇄기, 가위';AC.bg[2]='종이 빙고판';AC.snd[2]='종이 소리 지도';
Object.assign(AC,{rd:['숲 수수께끼','작은 부분만 보고 무엇인지 맞혀요. 모둠끼리 의논해서 답을 골라요.','전자칠판'],pd:['연필 이야기','선을 따라 그리면 그림이 이야기로 이어져요.',''],sea:['바닷속 꾸미기','산호를 심고 물고기를 불러 바닷속을 만들어요.',''],inv:['계절 초대장','오늘 본 숲으로 초대장을 만들어 보내고 싶은 사람을 떠올려요.',''],walk:['숲 걷기','휴대폰을 넣어 두고 천천히 걸으며 숲을 느껴요.',''],hand:['자연물 놀이','떨어진 잎과 열매를 모아 바닥에 그림을 만들고, 끝나면 제자리에 두어요.',''],wd:['낙서 친구의 한마디','그린 친구 옆에 숲에서 배운 것을 짧게 쓰고 한 장씩 넘겨요.','검은 펜, 종이'],mo:['이달의 생물','생물 하나를 골라 여섯 장면과 자막으로 소개해요.','색종이, 가위, 풀'],hj:['한지 화실','잎에 물감을 묻혀 찍고, 먹 붓으로 가지를 그려 새를 앉혀요. 잎맥이 어떻게 뻗었는지 살펴봐요.','진짜 나뭇잎, 물감, 한지나 화선지'],mk:['먹 이야기','먹 붓으로 선을 그어 나무와 새를 살려 내고 글로 움직여요.','붓펜이나 먹, 화선지'],wy:['물길 잇기','물길을 그어 물고기가 연못까지 가게 하고, 물길이 끊기면 어떻게 될지 이야기해요.','파란 색연필, 종이'],ml:['편지 꾸러미','식물 그림 카드와 물감 색 카드에 편지를 써서 봉투에 담아요. 인쇄해 접고, 받을 사람을 떠올려요.','가위, 풀, 물감, 두꺼운 종이'],rn:['모습이 바뀌는 달리기','그린 친구가 달리며 연필, 찰흙, 종이로 바뀌어요. 곳마다 무슨 일이 생겼는지 한마디를 써요.','연필, 색연필, 찰흙, 종이'],at:['나무 도감','닮은 나무를 차례로 돌려 보고, 바늘잎 수와 껍질로 이름을 찾아요.','솔잎, 솔방울, 연필'],lc:['종이 카메라','종이에 창을 오려 숲을 보고, 창 안만 그림으로 바꿔요.','두꺼운 종이, 가위, 색연필'],rl:['장면 잇기','모둠이 찍은 짧은 영상에 자막을 달아 한 이야기로 이어요.','이야기 활동지'],md:['들꽃 꽃밭','들꽃을 골라 심고 바람과 햇살을 더해 꽃밭을 만들어요.',''],ow:['무늬 친구 만들기','눈과 무늬를 골라 새와 동물 친구를 만들어요.','색종이, 색연필'],ws:['수채화','그림이 물감으로 번지게 하고, 빛깔이 섞이는 것을 살펴봐요.','물감, 붓, 도화지'],mf:['숲 스타일 공방','숲 그림을 여러 가지 화풍으로 바꿔 보고 느낌을 견주어요.',''],tr:['3D 나무','나무를 그려 입체로 세우고 계절을 바꿔 봐요.',''],br:['우리 새 도감','사는 곳과 계절로 새를 찾고, 본 새를 표시해요.','쌍안경'],wo:['우리 나무','잎과 껍질을 보며 나무를 찾고, 만난 나무를 표시해요.','돋보기'],pf:['숲의 조향사','숲에서 맡은 냄새를 떠올려 나만의 향을 만들어요.',''],pp:['종이로 만나는 숲','종이를 접고 오려서 숲 친구를 만들어요.','색종이, 가위, 풀'],fd:['접어서 만나는 숲','차례를 보며 새와 나비를 접어요.','색종이'],ms:['명화 이야기','옛 그림 속 꽃과 새를 찾아 이야기를 나눠요.',''],rest:['쉬는 시간','물을 마시고 편하게 쉬어요.','마실 물']});
const OUT={walk:1,hand:1,rest:1},ORD=['new','bg','snd','rd','walk','hand','bud','mine','sheet','pg','ps','pd','toon','rn','wd','mo','lc','at','mk','wy','hj','rl','ml','book','pm','pc','sea','inv','md','ow','ws','mf','tr','br','wo','pf','pp','fd','ms','rest'],MYK='sagyeMyLesson',MAXA=5,MAXL=20;
/* 나만의 수업 {id, my:1, n 이름, g 목표, q 여는 질문, e 마무리 질문, w 여는 분, x 나누는 분, A:[[놀이, 분]]} */
const mn=v=>Math.max(5,Math.min(60,Math.round((+v||5)/5)*5)),tx=(v,k)=>typeof v==='string'?v.replace(/[<>]/g,'').trim().slice(0,k):'';
function okMy(o){if(!o||!Array.isArray(o.A)||!/^l[a-z0-9]{4,20}$/.test(o.id))return null;const A=o.A.filter(a=>Array.isArray(a)&&Object.hasOwn(AC,a[0])).slice(0,MAXA).map(a=>[a[0],mn(a[1])]);return A.length?{id:o.id,my:1,n:tx(o.n,16)||'나만의 수업',g:tx(o.g,60),q:tx(o.q,60),e:tx(o.e,60),w:mn(o.w),x:mn(o.x),A}:null}
let MY=[];try{const x=JSON.parse(localStorage.getItem(MYK));if(x&&Array.isArray(x.L))MY=x.L.map(okMy).filter(Boolean).slice(0,MAXL)}catch(_){}
const keepMy=()=>{try{localStorage.setItem(MYK,JSON.stringify({L:MY}));return true}catch(_){return false}};
const H=t=>typeof t==='number'?TH[t]:{n:t.n,c:'#f8e6ea',g:t.g||'숲에서 만난 것을 느끼고 나누어요.',p:[...new Set((t.A.some(a=>!OUT[a[0]])?['휴대폰이나 태블릿']:[]).concat(t.A.flatMap(a=>AC[a[0]][2].split(', ')).filter(Boolean)))].join(', ')||'편한 옷과 신발'},total=t=>t.w+t.x+t.A.reduce((a,b)=>a+b[1],0);
/* 나누는 시간. 20분은 활동 하나, 나머지는 둘 */
const MIN={20:[3,12,0,5],40:[5,15,15,5],80:[10,25,30,15]};
let L=null,tm=0,bell=0;try{const x=JSON.parse(localStorage.getItem(KEY));const c=x&&(typeof x.t==='number'?TH[x.t]&&MIN[x.m]?x.t:null:okMy(x.t));if(x&&c!==null&&Date.now()-x.at<432e5/* 열두 시간이 지난 수업은 잊는다 */)L={t:c,m:x.m,i:Math.max(0,x.i|0),at:x.at}}catch(_){}
const keep=()=>{try{L?localStorage.setItem(KEY,JSON.stringify(L)):localStorage.removeItem(KEY)}catch(_){}};
const plan=(t,m)=>{if(t.my)return[{m:t.w,n:'마음 열기',d:'둥글게 모여 이야기해요.',q:t.q||TH[0].q[st.level||0]},...t.A.map(([k,m])=>({m,k:OUT[k]?'':k,n:AC[k][0],d:AC[k][1]})),{m:t.x,n:'함께 나누기',d:'오늘 한 것을 서로 이야기해요.',q:t.e||'오늘 가장 기억에 남는 순간은 언제였나요?'}];const h=TH[t],v=st.level||0,M=MIN[m];return[{m:M[0],n:'마음 열기',d:'둥글게 모여 이야기해요.',q:h.q[v]},{m:M[1],k:h.a[0],n:h.a[1],d:h.a[2]},...(M[2]?[{m:M[2],k:h.b[0],n:h.b[1],d:h.b[2]}]:[]),{m:M[3],n:'함께 나누기',d:'만든 것을 서로 보여 주며 이야기해요.',q:h.e[v]}]};
const left=()=>{const p=plan(L.t,L.m)[L.i];return Math.ceil((L.at+p.m*6e4-Date.now())/6e4)},say1=n=>n>0?`${n}분 남았어요`:'시간이 다 됐어요';
/* 놀이를 하는 중이어도 시간이 되면 한 번 알려 준다 */
function ring(){clearTimeout(bell);if(!L)return;const P=plan(L.t,L.m);if(!P[L.i]){L=null;return keep()}const d=L.at+P[L.i].m*6e4-Date.now();if(d>0)bell=setTimeout(()=>say(P[L.i+1]?`「${P[L.i].n}」 시간이 다 됐어요. 첫 화면에서 다음 차례로 가요`:'수업 시간이 다 됐어요',6000),d)}
function step(i){L.i=i;L.at=Date.now();keep();ring();shelf();run()}
const LVB=()=>`<div class="tl3" role="group" aria-label="누구와 하나요"><span>누구와 하나요?</span>${LV.map((n,i)=>`<button data-lv="${i}" aria-pressed="${(st.level||0)===i}">${n}</button>`).join('')}</div>`;
let m=40;
function hub(){if(L)return run();open(`<h2>오늘의 수업</h2><p>시간과 주제를 고르면 놀이를 순서대로 이어 줘요.</p>${LVB()}<div class="tl3" role="group" aria-label="수업 시간"><span>얼마나 하나요?</span>${[20,40,80].map(n=>`<button data-m="${n}" aria-pressed="${m===n}">${n}분</button>`).join('')}</div><div class="hls">${TH.map((h,i)=>`<button data-t="${i}" style="--c:${h.c}"><b>${h.n}</b><small>${h.d}</small></button>`).join('')}</div><h3 class="lmh">나만의 수업</h3><div class="hls">${MY.map((o,i)=>`<button data-y="${i}" style="--c:#f8e6ea"><b>${esc(o.n)}</b><small>${total(o)}분, ${o.A.map(a=>AC[a[0]][0]).join(', ')}</small></button>`).join('')}<button data-new style="--c:#f4eee1"><b>새로 만들기</b><small>놀이와 시간을 직접 골라 순서를 정해요</small></button></div>`);
  q('#sheet').onclick=e=>{const a=s=>e.target.closest(`[data-${s}]`);let b;if(b=a('lv')){st.level=+b.dataset.lv;save();shelf();hub()}else if(b=a('m')){m=+b.dataset.m;hub()}else if(b=a('t'))look(+b.dataset.t);else if(b=a('y'))look(MY[+b.dataset.y]);else if(a('new'))edit(null)}}
const rows=(P,now=-1)=>`<ol class="lsn">${P.map((p,i)=>`<li class="${i===now?'on':i<now?'did':''}"><i>${p.m}분</i><div><b>${p.n}</b><small>${esc(p.q||p.d)}</small></div></li>`).join('')}</ol>`;
function look(t){const h=H(t),M=t.my?total(t):m;open(`<h2>${esc(h.n)}</h2><p>${esc(h.g)}</p>${rows(plan(t,m))}<p class="sub">준비물: ${h.p}</p><button class="tnext" data-l="go">수업 시작<small>${LV[st.level||0]}, ${M}분</small></button>${t.my?'<div class="wrap" style="margin-top:12px"><button class="btn" data-l="pdf">한 장 수업안 인쇄</button><button class="btn" data-l="edit">고치기</button><button class="btn" data-l="del">지우기</button></div>':'<button class="tskip" data-l="pdf">한 장 수업안 인쇄</button>'}`);backTo=hub;
  q('#sheet').onclick=e=>{const b=e.target.closest('[data-l]');if(!b)return;if(b.dataset.l==='pdf')return sheet(t,M,()=>look(t));if(b.dataset.l==='edit')return edit(t);if(b.dataset.l==='del'){if(b.dataset.s!=='1'){b.dataset.s='1';b.textContent='정말 지울까요?';return}MY=MY.filter(o=>o!==t);keepMy();return hub()}L={t,m:M,i:0,at:0};step(0)}}
function run(){const P=plan(L.t,L.m),p=P[L.i],n=P[L.i+1];open(`<h2>${esc(H(L.t).n)}</h2><div class="lsc"><span>${L.i+1}번째 차례 <em id="lsl">${say1(left())}</em></span><b>${p.n}</b><p>${p.d}</p>${p.q?`<q>${esc(p.q)}</q>`:''}</div>${p.k?`<button class="tnext" data-l="play">놀이 열기</button><button class="btn lsw" data-l="next">다음 차례: ${n.n}</button>`:`<button class="tnext" data-l="next">${n?`다음 차례: ${n.n}`:'수업 마치기'}</button>`}${rows(P,L.i)}<div class="wrap">${L.i?'<button class="btn" data-l="prev">앞 차례로</button>':''}<button class="btn" data-l="pdf">수업안 인쇄</button>${n?'<button class="btn" data-l="end">수업 그만하기</button>':'<button class="btn" data-l="show">숲 전시회 열기</button>'}</div>`);
  clearInterval(tm);tm=setInterval(()=>{const e=q('#lsl');if(!e||!L||q('#veil').hidden)return clearInterval(tm);e.textContent=say1(left())},5000);
  q('#sheet').onclick=e=>{const b=e.target.closest('[data-l]');if(!b)return;const k=b.dataset.l;if(k==='play'){close();shelf();return p.k==='toon'?Toon.open():p.k==='book'?Book.open():Trip.act(p.k)}if(k==='show'){close();return Trip.act('shw')}if(k==='prev')return step(L.i-1);if(k==='pdf')return sheet(L.t,L.m,run);if(k==='next'&&n)return step(L.i+1);
    L=null;keep();ring();close();shelf();if(k==='next')say('오늘 수업을 마쳤어요. 수고했어요!',3500)}}
/* 나만의 수업 짜기 */
function edit(o,done,quit){const E=o?JSON.parse(JSON.stringify(o)):{id:'l'+Date.now().toString(36),my:1,n:'',g:'',q:'',e:'',w:5,x:5,A:[]};
  const F=(k,l,ph,mx)=>`<label class="lmf"><span>${l}</span><input data-f="${k}" maxlength="${mx}" value="${esc(E[k])}" placeholder="${ph}"></label>`;
  open(`<h2>나만의 수업</h2>${F('n','수업 이름','예: 가을 숲 산책',16)}<div id="lme"></div><h3 class="lmh">글로 적기</h3><p class="sub">비워 두면 알맞은 말이 들어가요.</p>${F('g','목표','이 수업에서 바라는 것',60)}${F('q','여는 질문','처음에 나눌 이야기',60)}${F('e','마무리 질문','끝에 나눌 이야기',60)}<button class="tnext" data-e="ok" style="width:100%;margin-top:14px">수업 저장</button>`);backTo=quit||(()=>o?look(o):hub());
  const t3=(k,m,n)=>`<span class="lmt"><button data-e="dn" data-i="${k}" aria-label="${n} 5분 줄이기" ${m<=5?'disabled':''}>−</button><b>${m}분</b><button data-e="up" data-i="${k}" aria-label="${n} 5분 늘리기" ${m>=60?'disabled':''}>+</button></span>`;
  const ui=()=>{q('#lme').innerHTML=`<p class="lms">모두 <b>${total(E)}분</b></p><ol class="lml"><li><b>마음 열기</b>${t3('w',E.w,'마음 열기')}</li>${E.A.map(([k,m],i)=>`<li class="a"><b>${AC[k][0]}</b>${t3(i,m,AC[k][0])}<span class="lmo"><button data-e="mv" data-i="${i}" ${i?'':'disabled'}>위로</button><button data-e="rm" data-i="${i}">빼기</button></span></li>`).join('')}<li><b>함께 나누기</b>${t3('x',E.x,'함께 나누기')}</li></ol><h3 class="lmh">놀이 더하기</h3>${E.A.length<MAXA?`<div class="wrap">${ORD.map(k=>`<button class="btn" data-e="add" data-i="${k}">${AC[k][0]}</button>`).join('')}</div>`:`<p class="sub">놀이를 ${MAXA}가지까지 넣을 수 있어요. 바꾸려면 하나를 빼 주세요.</p>`}`};ui();
  q('#sheet').oninput=e=>{const f=e.target.dataset.f;if(f)E[f]=e.target.value};
  q('#sheet').onclick=e=>{const b=e.target.closest('[data-e]');if(!b)return;const k=b.dataset.e,i=b.dataset.i;if(k==='add')E.A.push([i,i==='rest'?5:15]);if(k==='rm')E.A.splice(+i,1);if(k==='mv')E.A.splice(+i-1,0,E.A.splice(+i,1)[0]);if(k==='up'||k==='dn'){const d=k==='up'?5:-5;if(i==='w'||i==='x')E[i]=mn(E[i]+d);else E.A[+i][1]=mn(E.A[+i][1]+d)}if(k!=='ok')return ui();
    const c=okMy(E);if(!c)return say('놀이를 하나 이상 골라 주세요');/* 우리 반에 지정할 수업을 짤 때 */if(done)return done(c);const old=MY,j=MY.findIndex(x=>x.id===c.id);if(j<0&&MY.length>=MAXL)return say(`수업은 ${MAXL}가지까지 간직할 수 있어요. 안 쓰는 수업을 지워 주세요`,3500);MY=j<0?[c,...MY]:MY.map((x,i)=>i===j?c:x);if(!keepMy()){MY=old;return say('저장할 자리가 모자라요',3000)}say('수업을 저장했어요');look(c)}}
/* 보관함에서 불러온 수업을 더한다. 이미 있는 것은 그대로 */
function join(A){const S=new Set(MY.map(o=>o.id)),N=A.map(okMy).filter(Boolean),F=N.filter(o=>!S.has(o.id)&&S.add(o.id)),T=F.slice(0,Math.max(0,MAXL-MY.length)),old=MY;if(T.length){MY=[...MY,...T];if(!keepMy()){MY=old;return{n:0,k:N.length-F.length,left:F.length}}}return{n:T.length,k:N.length-F.length,left:F.length-T.length}}
/* 한 장 수업안 */
async function sheet(t,m,back){const S=Sheets,h=H(t),P=plan(t,m),INK='#3f372f',SOFT='#6f6559',B='"Gowun Batang","Batang",serif';await S.fonts();const[c,g]=S.page(210,297),X=18,W=174;
  S.T(g,'사계절 화첩 수업안',105,20,3.8,{a:'center',c:'#a3485f'});S.T(g,h.n,105,32,10,{a:'center',b:1,f:B});S.orn(g,105,38,36);
  [['날짜',X],['장소',X+58],['인원',X+116]].forEach(([n,x])=>{S.T(g,n,x,50,4,{c:SOFT});S.ln(g,x+11,51,x+54,51)});
  let y=61;for(const[k,v]of[['대상과 시간',`${LV[st.level||0]}, ${m}분`],['목표',h.g],['준비물',h.p]]){S.T(g,k,X,y,4,{b:1});y=S.T(g,v,X+30,y,4,{w:W-30})+2.5}
  const N=P.length>5;/* 놀이가 많으면 촘촘히 */y+=N?0:3;for(const p of P){const y0=y;y+=N?6.5:8;S.T(g,p.m+'분',X+5,y,5,{b:1,f:B,c:'#a3485f'});S.T(g,p.n,X+26,y,5,{b:1,f:B});if(N&&p.q)y+=5.5;else y=S.T(g,p.d,X+26,y+(N?5.5:7),4,{w:W-32});if(p.q)y=S.T(g,`질문: ${p.q}`,X+26,y+(N?0:1),4,{w:W-32,c:'#6b2438'});y+=N?-3.5:1;S.box(g,X,y0,W,y-y0,3,'#cfc4b1',.3);y+=N?2.5:4}
  S.T(g,'안전 약속',X,y+5,4,{b:1});y=S.T(g,'꽃과 가지는 꺾지 않고 눈과 사진으로 담아요. 모르는 열매와 버섯은 만지거나 먹지 않아요. 벌을 만나면 손을 휘두르지 말고 천천히 물러나요.',X+30,y+5,4,{w:W-30})+5;
  S.T(g,'수업 뒤에 적기',X,y,4,{b:1});for(y+=9;y<282;y+=9)S.ln(g,X,y,X+W,y,'#cfc4b1');
  S.show('한 장 수업안',[c],`수업안-${h.n}-${m}분`,back)}
/* 첫 화면에 보이는 진행 중인 수업 */
const card=()=>{if(!L)return'';const p=plan(L.t,L.m)[L.i];return p?`<button class="lsh" data-h="les"><small>${esc(H(L.t).n).replace(/ ?수업$/,'')} 수업 ${L.i+1}번째 차례</small><b>${p.n}</b></button>`:''};
setTimeout(ring,0);
/* 주제를 나만의 수업 모양으로 */
const asMy=(i,v=0)=>{const h=TH[i],M=MIN[40];return{id:'l'+Date.now().toString(36),my:1,n:h.n,g:h.g,q:h.q[v],e:h.e[v],w:M[0],x:M[3],A:[[h.a[0],M[1]],[h.b[0],M[2]]]}};
return{hub,card,join,edit,_:{TH,AC,OUT,rows,asMy,ORD,okMy,edit,get MY(){return MY},MIN,plan,sheet,look,get L(){return L},set L(v){L=v;keep();ring()}}}})();
