/* 글 도움: AI 없이 앱 안에서만 돕는다. 특징을 골라 이름 찾기, 문장 틀, 카드 글, 더 물어볼 것 */
window.Aid=(()=>{
const pick=(A,n)=>{const B=A.slice();for(let i=B.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[B[i],B[j]]=[B[j],B[i]]}return B.slice(0,n)};
/* 받침에 맞는 조사 */
const end=w=>{const c=String(w).trim().replace(/[)\]}'"」』]+$/,'').slice(-1).charCodeAt(0)-44032;return c>=0&&c<11172?c%28:0},jo=(w,a,b)=>w+(end(w)?a:b),ro=w=>w+(end(w)&&end(w)!==8?'으로':'로');
const SN=()=>['봄','초여름','한여름','초가을','늦가을','초겨울','겨울'][st.season],nice=L=>[...new Set(L.map(x=>x.n||x))].filter(n=>n&&!/^(내가|이름)/.test(n));

/* ---------- 카드 글 ---------- */
const LINE=[['{a} 만난 날, {s} 숲이 조금 더 가까워졌어요.','오늘 나는 {b} 오래 바라보았어요.','{c} 안녕! 다음에 또 만나러 올게요.','{s} 숲에서 찾은 나의 친구, {n}.','{b} 보니 마음이 천천히 걸어요.','작은 {n}에게도 하루가 있어요.'],
['{s} 숲에서 {b} 만나, 잠시 걸음을 멈추었어요.','자세히 보니 {c} 어제와 다른 모습이었어요.','{a} 나눈 조용한 {s} 오후를 보내요.','{n}, 오늘 숲이 들려준 첫 이야기예요.','지나치던 길에서 {b} 처음 알아보았어요.'],
['{s} 숲길에서 {b} 만나고 돌아왔습니다.','{n} 곁에 머문 시간을 이 그림에 담아 보냅니다.','바쁜 하루에 {s} 숲 한 자락을 건넵니다.','{b} 오래 바라본 날, 마음이 가벼워졌습니다.','계절은 {n}에게도 어김없이 찾아왔습니다.']],
PLAIN=['{s} 숲에서 인사를 보내요.','오늘 걸은 {s} 숲길을 그림에 담았어요.','바람과 햇살을 조금 나누어 보내요.','{s} 숲은 지금도 자라고 있어요.','다음에는 함께 걸어요.'];
function lines(names){const L=nice(names),s=SN();if(!L.length)return pick(PLAIN,3).map(t=>t.replace('{s}',s));const P=pick(L,3);return pick(LINE[st.level],3).map((t,i)=>{const n=P[i%P.length];return t.replace('{s}',s).replace('{a}',jo(n,'과','와')).replace('{b}',jo(n,'을','를')).replace('{c}',jo(n,'은','는')).replace('{n}',n)})}

/* ---------- 더 물어볼 것 ---------- */
const ASK={나무:['{c} 겨울에 어떤 모습일까요?','{n} 곁에는 누가 찾아올까요?','{n} 열매는 어떻게 멀리 갈까요?','{n} 껍질은 왜 이런 모양일까요?'],꽃:['{c} 누구를 부르려고 피었을까요?','{n} 씨앗은 어떻게 여행할까요?','{c} 밤에도 꽃잎을 열고 있을까요?'],새:['{c} 지금 누구에게 말하는 걸까요?','{c} 어디에서 잠을 잘까요?','{c} 부리로 무엇을 먹을까요?'],벌레:['{c} 어릴 때 어떤 모습이었을까요?','{c} 겨울을 어떻게 날까요?','{c} 어떤 식물을 좋아할까요?'],물:['{c} 물속에서 무엇을 할까요?','물이 줄어들면 {c} 어디로 갈까요?'],그밖:['{c} 내일도 같은 자리에 있을까요?','{c} 누구와 이어져 있을까요?']},ANY=['이곳은 다음 계절에 어떻게 달라질까요?','오늘 가장 작은 생물은 무엇이었을까요?','내가 오기 전에 여기 누가 다녀갔을까요?'];
const grp=k=>/나무|껍질|수피|겨울눈|잎/.test(k||'')?'나무':/꽃|풀/.test(k||'')?'꽃':/새/.test(k||'')?'새':/곤충|나비|벌레/.test(k||'')?'벌레':/물|바다/.test(k||'')?'물':'그밖';
function asks(L){const A=(L||[]).filter(x=>nice([x]).length);if(!A.length)return pick(ANY,3);const P=pick(A,3),O=P.map(x=>pick(ASK[grp(x.k)],1)[0].replace('{c}',jo(x.n,'은','는')).replace('{n}',x.n));while(O.length<3){const q=pick(ANY,1)[0];if(!O.includes(q))O.push(q)}return O}

/* ---------- 문장 다듬기 ---------- */
const FIX=[[/됬/g,'됐'],[/되요/g,'돼요'],[/안돼/g,'안 돼'],[/이뻤/g,'예뻤'],[/이쁜/g,'예쁜'],[/이뻐/g,'예뻐'],[/몇일/g,'며칠'],[/오랫만/g,'오랜만'],[/어떻해/g,'어떡해'],[/왠지모르/g,'왠지 모르'],[/할려고/g,'하려고'],[/볼려고/g,'보려고'],[/([가-힣]{2,}) 이 있/g,'$1이 있'],[/([가-힣])을수/g,'$1을 수'],[/할수/g,'할 수'],[/볼수/g,'볼 수'],[/것같/g,'것 같'],[/거같/g,'거 같'],[/가질수/g,'가질 수'],[/([.!?,])(?=[가-힣])/g,'$1 '],[/\s+([.!?,])/g,'$1'],[/[ \t]{2,}/g,' '],[/([!?])\1{2,}/g,'$1']];
const neat=(s,ask)=>{let t=String(s||'').trim();if(!t)return'';for(const[a,b]of FIX)t=t.replace(a,b);return/[가-힣]$/.test(t)?t+(ask||/(까|나요|가요|ㄹ까요|을까|은가|니)$/.test(t)?'?':'.'):t};
const SEE=n=>[`${jo(n,'을','를')} 보았어요. 색은 `,`${jo(n,'은','는')} 가까이에서 보니 `,`크기는 내 손과 견주면 `,'만져 보니(귀를 기울이니) '],FEEL=n=>[`가장 기억에 남는 것은 ${end(n)?n+'이에':n+'예'}요. `,'처음에는 몰랐는데, ','다음에 오면 '],
TITLE=(n,p)=>[`${SN()}에 만난 ${n}`,p?`${p}에서 보낸 하루`:`${SN()} 숲 산책`,`${jo(n,'과','와')} 나`];
/* F: [열쇠, 이름, 글자 수, 지금 글]. 다듬은 글과 이어 쓸 문장 틀을 함께 보여 준다 */
function help(R,F,L,put,place){const n=nice(L)[0]||'숲',Z={};F.forEach(f=>{if(f[0]==='title')return;const t=neat(f[3],f[0]==='ask').slice(0,f[2]+5);if(t&&t!==(f[3]||'').trim())Z[f[0]]=t});
  const P=f=>f[0]==='title'?TITLE(n,place):f[0]==='see'?SEE(n):f[0]==='feel'?FEEL(n):asks(L);
  R.innerHTML=`${Object.keys(Z).length?`<p class="sub">이렇게 다듬었어요. 마음에 들면 바꾸세요.</p>${F.filter(f=>Z[f[0]]).map(f=>`<div><b>${f[1]}</b>${esc(Z[f[0]])}</div>`).join('')}<div class="wrap"><button class="btn main" data-ay>이 글로 바꾸기</button></div>`:''}<p class="sub">막힐 때는 첫마디를 골라 이어 써 보세요.</p>${F.map(f=>`<div class="aif"><b>${f[1]}</b>${P(f).map(t=>`<button class="btn" data-af="${f[0]}">${esc(t.trim())}</button>`).join('')}</div>`).join('')}`;
  R.onclick=e=>{const b=e.target.closest('[data-af]');if(e.target.closest('[data-ay]')){put(Z);R.innerHTML='';return say('글을 바꿨어요. 더 고쳐도 돼요')}
    if(b){const k=b.dataset.af,E=document.querySelector(`#d-${k},#o-${k}`),old=E?E.value.trim():'',t=b.textContent,mx=+((E||{}).maxLength>0?E.maxLength:140),v=k==='title'||k==='ask'||!old?t:old+' '+t;if(v.length>mx)return say('칸이 가득 찼어요. 글을 조금 줄여 주세요');put({[k]:v});if(E){E.focus();E.setSelectionRange(v.length,v.length)}}}}

/* ---------- 겨울눈 친구 이름 ---------- */
const B1=['보송','포근','꼬물','말랑','동글','뾰족','새싹','소복','꾸벅','반짝'],B2=['이','콩이','잠보','대장','친구','할배','도령','꼬마'],B3=['봄까지 코 자는 중이에요','눈 이불은 따뜻해요','곧 깜짝 놀랄 거예요','바람아, 살살 불어 줘','나는 벌써 봄을 품었어요','조금만 더 기다려 줘요','햇살 한 모금만 주세요'];
const buddy=()=>{const a=pick(B1,3),b=pick(B2,3),c=pick(B3,3);return a.map((x,i)=>({n:x+b[i],s:c[i]}))};

/* ---------- 특징으로 이름 찾기 ---------- */
const CN={w:['하양','#fffdf6'],y:['노랑','#f1cf4a'],p:['분홍','#eda3bf'],r:['빨강','#cf3f38'],o:['주황','#e8883a'],v:['보라','#9a76bd'],b:['파랑','#5a78bd'],g:['풀빛','#9db95f'],n:['갈색','#8f6238'],k:['검정','#2f2734'],s:['잿빛','#a4a39d']};
const hue=h=>{const n=parseInt(h.slice(1),16),r=n>>16,g=n>>8&255,b=n&255,M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m;if(M<85)return'k';if(d<34)return M>205?'w':'s';if(M>238&&m>205)return'w';let H=M===r?(g-b)/d:M===g?2+(b-r)/d:4+(r-g)/d;H=(H*60+360)%360;if(H>310||H<18)return m>120?'p':H>310&&H<340?'p':'r';if(H<40)return M<165?'n':'o';if(H<68)return'y';if(H<165)return'g';return H<235?'b':'v'};
const SHP=[['bl','넓은 잎','ovate'],['to','톱니 잎','cherry'],['lb','위가 넓은 잎','obo'],['ha','손바닥 모양','maple'],['tr','세모난 잎','tri'],['he','하트 모양','heart'],['na','길고 좁은 잎','lance'],['pi','여러 장이 깃털처럼','pinn'],['pa','여러 장이 둥글게','palm'],['ne','바늘 잎','needle'],['sc','비늘 잎','scale'],['fa','부채 모양','fan']],SH1={ovate:'bl',cherry:'to',oak:'lb',obo:'lb',maple:'ha',tri:'tr',heart:'he',lance:'na',pinn:'pi',palm:'pa',needle:'ne',pine:'ne',scale:'sc',fan:'fa'};
const treeQ=()=>({t:'어떤 나무일까요?',L:FieldBook.L.map(t=>({n:t.n,v:{l:SH1[t.l],e:t.ever?'y':'n',b:t.b?t.b[1]:'-',u:t.u?t.u[1]:'-',h:t.f==='N'?'n':t.f==='B'||t.f==='S'?'b':'t'},o:t,pic:()=>FieldBook.uri(FieldBook.leafS(t,2)),why:FieldBook.bits?FieldBook.L&&LEAFW[t.l]:''})),
 Q:[['l','잎 모양',SHP.map(([k,n,l])=>[k,n,FieldBook.uri(FieldBook.leafS({l,a:'y',id:'x',ever:false},2))])],['e','겨울에도 잎이 있나요?',[['y','늘 푸르러요'],['n','잎이 져요']]],['h','전체 모습',[['t','키 큰 나무'],['b','낮은 떨기나무'],['n','덩굴']]],['b','꽃 색',['w','y','p','r','v','g','b','o'].map(c=>[c,CN[c][0],0,CN[c][1]])],['u','열매 색',['r','k','n','y','g','b','o','p'].map(c=>[c,CN[c][0],0,CN[c][1]])]]});
const LEAFW={ovate:'잎이 달걀처럼 둥글고 끝이 뾰족해요',lance:'잎이 길고 좁아요',obo:'잎의 위쪽이 더 넓어요',cherry:'잎 가장자리에 톱니가 있어요',tri:'잎이 세모나거나 세 갈래예요',heart:'잎이 하트 모양이에요',maple:'잎이 손바닥처럼 갈라져요',pinn:'작은 잎이 깃털처럼 모여요',palm:'작은 잎이 둥글게 모여요',needle:'잎이 바늘처럼 가늘어요',pine:'바늘잎이 묶음으로 나요',scale:'잎이 비늘처럼 포개져요',oak:'잎 가장자리가 물결 같아요',fan:'잎이 부채처럼 펼쳐져요'};
const flowQ=()=>({t:'어떤 꽃일까요?',L:Bloom.ALL.map(e=>({n:e.name,v:{c:hue(e.c),s:String(e.s),w:e.wd?'y':'n'},pic:()=>Bloom.icon(e),why:e.t})),Q:[['c','꽃 색',['w','y','p','r','o','v','b','g','n'].map(c=>[c,CN[c][0],0,CN[c][1]])],['s','언제 피었나요?',Bloom.SN.map((n,i)=>[String(i),n])],['w','어디에 피었나요?',[['y','나무에'],['n','풀에']]]]});
const BC={w:'w',y:'y',p:'p',r:'r',R:'r',o:'o',v:'g',V:'g',u:'b',T:'b',t:'n',b:'n',B:'n',c:'n',n:'n',k:'k',K:'k',g:'s',G:'s',s:'s'},birdQ=()=>({t:'어떤 새일까요?',L:Birds.L.map(b=>({n:b.n,v:{c:[...new Set([...b.c].slice(0,5).map(x=>BC[x]).filter(Boolean))],z:b.cm<17?'1':b.cm<30?'2':b.cm<50?'3':'4',h:b.h.split('')},pic:()=>Birds.src(b),why:b.t})),Q:[['z','얼마나 컸나요?',[['1','참새만 해요'],['2','직박구리만 해요'],['3','까치만 해요'],['4','까치보다 커요']]],['c','눈에 띈 색',['k','w','n','s','y','r','o','b','g'].map(c=>[c,CN[c][0],0,CN[c][1]])],['h','어디에서 보았나요?',Birds.HAB.map(([k,n])=>[k,n])]]});
const bugQ=()=>({t:'어떤 곤충일까요?',L:[...Bugs.L.map(b=>({n:b.n,v:{k:'f',c:[...new Set([hue(b.a),hue(b.b)])]},pic:()=>Bugs.src(b),why:b.t})),...Object.keys(CRIT).filter(k=>Stage.icon(k)&&!mine[k]&&!Sea.by[k]&&!isBirdK(k)&&!['frog','crab','tiger'].includes(k)&&Array.isArray(CRIT[k][1])&&!/새|오리|백로|개구리|게$|다람쥐|물범|해달/.test(CRIT[k][0])&&!Bugs.by(CRIT[k][0])).map(k=>({n:CRIT[k][0],v:{k:'o',c:[]},pic:()=>Stage.icon(k),why:CRIT[k][1][0]}))],Q:[['k','어떤 무리인가요?',[['f','나비'],['o','그 밖의 곤충']]],['c','날개 색(나비)',['w','y','o','b','v','k','n'].map(c=>[c,CN[c][0],0,CN[c][1]])]]});
const KIND={tree:treeQ,leaf:treeQ,bark:treeQ,bud:treeQ,flower:flowQ,birdy:birdQ,insect:bugQ},MAX=24;
/* 고르면 done(이름, 까닭). 어느 화면 위에서나 뜨도록 따로 만든 창을 쓴다 */
function find(kind,done){const K=(KIND[kind]||treeQ)(),S={};let w='';document.querySelector('#aid')?.remove();const el=document.createElement('div');el.id='aid';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');document.body.append(el);
  const ok=x=>Object.entries(S).every(([k,v])=>{const a=x.v[k];return Array.isArray(a)?a.includes(v):a===v})&&(!w||x.n.includes(w));
  el.innerHTML=`<div class="aib2"><div class="aih"><h2>${K.t}</h2><button class="x" data-no>${ic(I.back)}돌아가기</button></div><p class="sub">본 것만 골라요. 모르는 칸은 비워 두세요.</p>${K.Q.map(([k,n,O])=>`<h3>${n}</h3><div class="aio${O[0][2]?' pc':''}" role="group" aria-label="${n}">${O.map(([v,t,im,c])=>`<button data-k="${k}" data-v="${v}" aria-pressed="false">${im?`<img src="${im}" alt="">`:c?`<i style="background:${c}"></i>`:''}${t}</button>`).join('')}</div>`).join('')}<div class="act"><input id="aiq" maxlength="12" placeholder="이름으로 찾기" aria-label="이름으로 찾기" autocomplete="off"></div><p class="sub" id="ain" role="status"></p><div class="air2"></div></div>`;
  let R=[];const list=()=>{R=K.L.filter(ok);const any=w||Object.keys(S).length;el.querySelector('#ain').textContent=!any?'특징을 고르면 여기에 후보가 나와요.':!R.length?'맞는 것이 없어요. 고른 것을 하나 지워 보세요.':R.length>MAX?`${R.length}가지 가운데 ${MAX}가지예요. 하나 더 고르면 줄어들어요.`:`${R.length}가지를 찾았어요. 닮은 것을 눌러 주세요.`;el.querySelector('.air2').innerHTML=any?R.slice(0,MAX).map((x,i)=>{let u='';try{u=x.pic()||''}catch(_){}return`<button data-i="${i}"><img src="${u}" alt=""><b>${esc(x.n)}</b></button>`}).join(''):''};list();
  const shut=()=>{el.remove();document.removeEventListener('keydown',key,true)},key=e=>{if(e.key==='Escape'){e.stopPropagation();shut()}};document.addEventListener('keydown',key,true);el.querySelector('#aiq').oninput=e=>{w=e.target.value.trim();list()};
  el.onclick=e=>{let b;if(e.target.closest('[data-no]')||e.target===el)return shut();if(b=e.target.closest('[data-k]')){const{k,v}=b.dataset,on=S[k]===v;if(on)delete S[k];else S[k]=v;b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b&&!on));return list()}
    if(b=e.target.closest('[data-i]')){const x=R[+b.dataset.i];shut();done(x.n,x.why||'')}}}
return{lines,asks,neat,help,buddy,find,jo,pick,nice,hue}})();
