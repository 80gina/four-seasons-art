/* 숲 스타일 공방: 내 친구를 골라 넣으면 스물일곱 가지 스타일로 그려진다.
   스타일(motif.js의 짜임)과 재료(lens.js의 붓)를 섞고, 자라나는 영상과 색칠 그림으로 남긴다. 그림은 이 기기에만 둔다 */
window.Atelier=(function(){
const{cl,mk,img}=Works,M=Motif,W=M.W,H=M.H,q=s=>Works.el&&Works.el.querySelector(s),BT='"Gowun Batang",serif',INK='#43372d',SN=['봄','여름','가을','겨울'];
const wait=ms=>new Promise(r=>setTimeout(r,ms));
/* ---------- 숲 친구: 앉아 있는 온몸. 여기서 새로 그렸다 ---------- */
const AN={fox:['여우','#cf6b35','#fff3e2','#3b2d2a','tri','brush'],sq:['청설모','#6b5a55','#f5ece0','#3a302e','tuft','curl'],rab:['멧토끼','#b98d66','#f7ecdc','#5b4436','long','puff'],bear:['반달곰','#3f3a3d','#f3e6cc','#1f1c1e','round',''],deer:['고라니','#b57f4f','#f8ead4','#4a3328','leaf','puff'],rac:['너구리','#8c7a69','#efe3d0','#3b322d','round','brush']};
function animal(k){const[,f,b,d,ear,tail]=AN[k],hz=k==='deer'?.9:1,mix=(c,v)=>{const n=parseInt(c.slice(1),16),z=x=>Math.round(v<0?x*(1+v):x+(255-x)*v);return`rgb(${z(n>>16)},${z(n>>8&255)},${z(n&255)})`},L=mix(f,.22),D=mix(f,-.22),two=s=>s+`<g transform="matrix(-1 0 0 1 400 0)">${s}</g>`;
 const T={brush:`<path d="M262 420C360 430 392 340 356 262C340 228 318 236 316 262C312 320 290 350 252 372Z" fill="${f}"/><path d="M356 262C340 228 318 236 316 262C314 284 312 296 308 308C326 300 346 304 364 312C366 294 364 280 356 262Z" fill="${k==='rac'?d:b}"/>`,curl:`<path d="M250 430C372 440 396 320 372 226C356 152 292 138 272 178C258 210 300 214 304 250C310 306 292 356 244 380Z" fill="${f}"/><path d="M300 396C356 364 364 268 340 212M280 406C330 372 344 290 326 232" fill="none" stroke="${L}" stroke-width="7" stroke-linecap="round"/>`,puff:`<circle cx="290" cy="410" r="32" fill="${b}"/>`}[tail]||'';
 const E=two({tri:`<path d="M112 118L104 18Q150 32 182 86Z" fill="${f}"/><path d="M122 100L118 44Q146 56 164 86Z" fill="${d}"/>`,tuft:`<path d="M126 104C112 70 112 40 104 8C132 24 158 50 172 88Z" fill="${f}"/><path d="M116 54C112 36 110 22 104 8C118 16 128 26 138 38Z" fill="${d}"/>`,long:`<path d="M146 104C104 60 96 -12 124 -34C160 -40 182 30 184 96Z" fill="${f}"/><path d="M150 88C124 50 118 4 130 -14C150 -14 166 40 170 88Z" fill="#e8b3a2"/>`,round:`<circle cx="124" cy="80" r="38" fill="${k==='rac'?d:f}"/><circle cx="127" cy="84" r="20" fill="${k==='rac'?L:'#8a6f62'}"/>`,leaf:`<path d="M134 110C78 104 50 62 56 24C104 18 152 50 170 92Z" fill="${f}"/><path d="M134 94C98 88 76 62 76 42C106 44 138 62 152 86Z" fill="#f0cdb6"/>`}[ear]);
 const fl=Array.from({length:9},(_,i)=>`<path d="M${150+i%3*50-(i/3|0)%2*14} ${300+(i/3|0)*34}q7 9 14 0" stroke="${mix(b,-.14)}" stroke-width="4" fill="none" stroke-linecap="round"/>`).join('');
 return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="20 -50 380 530" width="760" height="1060">${T}<path d="M200 190C276 190 304 290 300 380C298 448 262 462 200 462C138 462 102 448 100 380C96 290 124 190 200 190Z" fill="${f}"/><path d="M200 236C246 236 260 310 256 376C252 424 232 434 200 434C168 434 148 424 144 376C140 310 154 236 200 236Z" fill="${b}"/>${fl}${k==='bear'?`<path d="M140 226Q200 284 260 226Q246 278 200 280Q154 278 140 226Z" fill="${b}"/>`:''}${two(`<path d="M108 300C92 330 104 372 136 384C150 384 154 370 144 358C130 344 134 316 138 300Z" fill="${D}"/><path d="M92 452C88 420 126 404 156 420C178 432 176 462 156 464L108 464Q94 464 92 452Z" fill="${k==='fox'||k==='deer'?d:D}"/><path d="M116 462V448M134 464V448" stroke="${b}" stroke-width="4" stroke-linecap="round"/>`)}${E}
 <g transform="translate(${200*(1-hz)} 0) scale(${hz} 1)"><path d="M200 56C276 56 304 112 296 158C288 210 240 232 200 232C160 232 112 210 104 158C96 112 124 56 200 56Z" fill="${f}"/>${two(k==='rac'?`<path d="M110 158C120 128 160 122 180 148C178 178 142 196 112 180Z" fill="${d}"/><path d="M116 124Q146 104 178 122" stroke="${b}" stroke-width="13" fill="none" stroke-linecap="round"/>`:`<path d="M108 168C130 156 168 166 196 190V232C156 232 116 212 108 168Z" fill="${b}"/>`)}<path d="M200 156C228 156 242 178 236 198C230 218 214 224 200 224C186 224 170 218 164 198C158 178 172 156 200 156Z" fill="${b}"/>${two(`<circle cx="154" cy="146" r="15" fill="#211b1a"/><circle cx="159" cy="140" r="5" fill="#fff"/><ellipse cx="130" cy="184" rx="14" ry="8" fill="#e58f7c" opacity=".55"/><path d="M176 74l7 14M160 82l7 12" stroke="${L}" stroke-width="5" stroke-linecap="round"/>`)}<path d="M184 172Q200 164 216 172Q212 188 200 190Q188 188 184 172Z" fill="#2c2322"/><path d="M200 190V200M200 200Q190 210 180 204M200 200Q210 210 220 204" stroke="#2c2322" stroke-width="4" fill="none" stroke-linecap="round"/></g></svg>`}
const uri=s=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);
/* 고를 수 있는 숲 친구 */
const BD=['박새','물총새','오색딱따구리','동고비','수리부엉이','꾀꼬리'].filter(n=>Birds.by(n)),PP=['청개구리','호랑나비','제비','하늘다람쥐'].filter(n=>Papers2.by(n));
const STOCK=[...Object.keys(AN).map(k=>({k:'a-'+k,n:AN[k][0],src:()=>uri(animal(k))})),...BD.map(n=>({k:'b-'+n,n,src:()=>Birds.src(Birds.by(n))})),...PP.map(n=>({k:'p-'+n,n,src:()=>Papers2.src(Papers2.by(n),undefined,700)}))];
const KIND=['toon','tree','bird','ppr','fld'];

/* ---------- 지금 만들고 있는 것. b.f는 친구 그림, F는 펼친 그림 ---------- */
let b=null,F=[],cv=null,cx=null,tab='st',dirty=false,saveT=0,tok=0,raf=0,mode='edit',u0=0,AR=null,run=0;
const B={};/* 영상에서 이어 그릴 판 */
const LEN=13,PRE=1.1,GROW=8.4,MA=[['','그대로','none'],...Lens._.ART],MK=MA.map(a=>a[0]);
/* 스타일 묶음 */
const GR=[['숲 풍경',['look','rings','rows','paper','birch','swirl','field','under']],['꽃과 잎',['leafin','spiral','meadow','strokes','books','leaftree','finger','dande']],['변신',['suit','fur','leafbird','lines']],['손공예',['stamp','cards','life','quilt','twig','blue','ink']]],grOf=k=>Math.max(0,GR.findIndex(g=>g[1].includes(k)));let gr=0;
const fresh=()=>1+Math.floor(Math.random()*9999);
/* 친구 그림을 알맞은 크기로 줄여 둘레를 잘라 낸다 */
async function pull(src,str){const i=await img(src);if(!i||!i.width)return null;const z=Math.min(1,760/Math.max(i.width,i.height)),c=mk(i.width*z,i.height*z);c.getContext('2d').drawImage(i,0,0,c.width,c.height);if(str)unhang(c);return Works.trim(c,620,4)}
/* 종이 친구를 매단 실은 지운다: 맨 위에서 가느다란 줄만 이어지는 곳 */
function unhang(c){const g=c.getContext('2d',{willReadFrequently:true}),w=c.width,h=c.height,d=g.getImageData(0,0,w,h).data;let a=-1,y=0;for(;y<h*.4;y++){let n=0,x0=w,x1=0;for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>40){n++;x0=Math.min(x0,x);x1=x}if(n){if(a<0)a=y;if(x1-x0>w*.03)break}}if(a>=0&&y-a>h*.03)g.clearRect(0,0,w,y)}
const keyOf=()=>[b.k,b.s,b.no,b.f.map(x=>x.id).join()].join('|');
/* 재료를 입힌다. 짜임 그림 c를 받아 같은 크기로 돌려준다 */
function coat(c,m=b.m){if(!m)return c;try{const G=Lens._.brush();if(!G)throw Error('webgl');return G.run(c,m,c.width,c.height,.6)}catch(e){console.error(e);if(b&&b.m){b.m='';say('이 기기에서는 재료를 바꾸지 못했어요. 스타일은 그대로 쓸 수 있어요',4000)}return c}}
/* 이름표 */
function label(g){const t=b&&b.t;if(!t)return;g.save();g.font=`700 46px ${BT}`;g.textAlign='center';g.textBaseline='middle';const w=Math.min(W*.8,g.measureText(t).width+90),y=H-74;g.fillStyle='rgba(255,252,243,.94)';g.shadowColor='rgba(60,40,20,.3)';g.shadowBlur=14;g.shadowOffsetY=5;g.beginPath();g.roundRect(W/2-w/2,y-42,w,84,42);g.fill();g.shadowColor='transparent';g.fillStyle=INK;g.fillText(t,W/2,y+3,w-60);g.restore()}
let BASE=null,BK='';
function base(){const k=keyOf();if(k!==BK){BASE=M.draw(b.k,b.s,b.no,F);BK=k}return BASE}
function paint(){if(!b||!F.length)return;const c=coat(base());if(!AR)AR=mk(W,H);AR.getContext('2d').drawImage(c,0,0);show()}
function show(){if(!cx||!AR)return;cx.globalAlpha=1;cx.drawImage(AR,0,0,W,H);label(cx)}
const flat=()=>{const c=mk(W,H),g=c.getContext('2d');g.drawImage(AR,0,0);label(g);return c};
/* ---------- 차례로 자라나는 영상 ---------- */
/* 맨 앞에는 완성한 모습을 잠깐 보여 준다. 영상의 첫 그림이 비어 있지 않게 */
function grow(g,t0){const t=Math.max(0,t0-PRE);if(t0<PRE-.35){B.q=null;g.globalAlpha=1;g.drawImage(AR,0,0,W,H);label(g);return}
 if(!B.q||B.key!==keyOf()+b.m||t<B.t){B.key=keyOf()+b.m;B.q=M.build(b.k,b.s,b.no,F);B.c=mk(W,H);B.g=B.c.getContext('2d');B.i=0;B.g.fillStyle='#fbf5e8';B.g.fillRect(0,0,W,H);B.done=null}B.t=t;
 const x=cl(t/GROW),n=Math.min(B.q.n,Math.ceil(B.q.n*(x<1?x*x*(3-2*x)*.55+x*.45:1))+1);while(B.i<n)B.q.step(B.g,B.i++);const end=B.i>=B.q.n;if(end&&!B.done){B.done=mk(W,H);B.done.getContext('2d').drawImage(coat(B.c),0,0)}
 const k=cl((t-GROW)/(LEN-PRE-GROW)),z=1.07-.07*cl(t/(LEN-PRE))*(2-cl(t/(LEN-PRE)));g.save();g.translate(W/2,H/2);g.scale(z,z);g.drawImage(B.done||coat(B.c),-W/2,-H/2);g.restore();
 if(t0<PRE){g.globalAlpha=(PRE-t0)/.35;g.drawImage(AR,0,0,W,H);label(g);g.globalAlpha=1}if(k>0){const a=cl(k*3);Works.sky(g,W,H,t,b.s===3?{snow:a*.9}:b.s===1?{}:{fall:a*.9,petal:b.s===0});g.globalAlpha=a;label(g);g.globalAlpha=1}}
function loop(){cancelAnimationFrame(raf);if(mode!=='play'||!cv)return;const t=(performance.now()-u0)/1000;grow(cx,Math.min(t,LEN));const p=q('.mpb i');if(p)p.style.width=cl(t/LEN)*100+'%';if(t>=LEN){mode='edit';ui();return paint()}raf=requestAnimationFrame(loop)}

/* ---------- 스타일마다 내 친구를 넣은 작은 그림 ---------- */
const TH={};
const thKey=k=>k+'|'+b.s+'|'+b.f.map(x=>x.id).join(),maKey=m=>m+'|'+keyOf();
function keepTh(k,v){const A=Object.keys(TH);if(A.length>90)A.slice(0,40).forEach(x=>delete TH[x]);return TH[k]=v}
const small=c=>{const s=mk(180,240),g=s.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(c,0,0,180,240);return s.toDataURL('image/jpeg',.84)};
async function thumbs(){const my=++run;await wait(90);if(my!==run||!cv||mode!=='edit')return;const now=(a,k)=>{const e=Works.el&&Works.el.querySelector(`[data-${a}="${k}"] img`);return e};
 if(tab==='st')for(const k of GR[gr][1]){const y=thKey(k);if(!TH[y]){const c=M.draw(k,b.s,7,F);keepTh(y,small(c));await wait(24)}if(my!==run||!cv)return;const e=now('k',k);if(e)e.src=TH[y]}
 if(tab==='ma')for(const m of MK){const y=maKey(m);if(!TH[y]){const c=mk(W/2,H/2);c.getContext('2d').drawImage(base(),0,0,W/2,H/2);keepTh(y,small(coat(c,m)));await wait(20)}if(my!==run||!cv)return;const e=now('m',m);if(e)e.src=TH[y]}}

/* ---------- 화면 ---------- */
const rw=(L,v,a,c='')=>`<div class="rw ${c}" role="group">${L.map(([k,n])=>`<button data-${a}="${k}" aria-pressed="${String(k)===String(v)}">${n}</button>`).join('')}</div>`,NO='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
const nameOf=()=>`${b.f[0]?b.f[0].n+', ':''}${M.KINDS.find(x=>x[0]===b.k)[1]}`;
function ui(){const m=q('.mkb2');if(!m||!b)return;const T=m.dataset.on,X=[...m.querySelectorAll('.rw')].map(r=>r.scrollLeft),Y=(q('.rbd')||{}).scrollTop||0;
 if(mode==='play'){m.dataset.on='';m.innerHTML=`<div class="mpb"><i></i></div><p class="tip2">그림이 차례로 자라나요</p><button class="btn" data-g="stop" style="justify-content:center;min-height:52px">그만 보기</button>`;return size()}
 const K=M.KINDS.find(x=>x[0]===b.k);
 m.innerHTML=rw([['st','스타일'],['fr','친구'],['sn','계절'],['ma','재료'],['sv','남기기']],tab,'t','lt')+'<div class="rbd">'+
 (tab==='st'?rw(GR.map((x,i)=>[i,x[0]]),gr,'v','atg')+`<div class="rw lns atk">${GR[gr][1].map(k=>M.KINDS.find(x=>x[0]===k)).map(([k,n])=>`<button data-k="${k}" aria-pressed="${b.k===k}"><img src="${TH[thKey(k)]||NO}" alt=""><span>${n}</span></button>`).join('')}</div><p class="tip2">${GR[gr][1].includes(b.k)?K[2]:`지금 그림은 「${K[1]}」이에요`}</p>`:
  tab==='fr'?`<div class="atf">${b.f.map((x,i)=>`<div><img src="${x.src}" alt="${esc(x.n)}"><button data-r="${i}" aria-label="${esc(x.n)} 빼기"${b.f.length<2?' disabled':''}>${ic('M6 6l12 12M18 6L6 18')}</button><span>${esc(x.n)}</span></div>`).join('')}${b.f.length<3?`<button class="ad" data-g="add">${ic('M12 5v14M5 12h14')}<span>친구 넣기</span></button>`:''}</div><p class="tip2">셋까지 함께 들어가요. 누구를 넣느냐에 따라 그림이 달라져요</p>`:
  tab==='sn'?`<div class="tw ats">${SN.map((n,i)=>`<button class="btn" data-s="${i}" aria-pressed="${b.s===i}"><i style="background:linear-gradient(90deg,${M.PAL[i].t.slice(0,4).join()})"></i>${n}</button>`).join('')}</div><p class="tip2">계절을 바꾸면 잎과 꽃, 하늘의 색이 함께 바뀌어요</p>`:
  tab==='ma'?`<div class="rw lns atk">${MA.map(([k,n])=>`<button data-m="${k}" aria-pressed="${b.m===k}"><img src="${TH[maKey(k)]||NO}" alt=""><span>${n}</span></button>`).join('')}</div><p class="tip2">같은 그림을 다른 재료로 다시 그려요</p>`:
  `<label class="mil"><span>제목</span><input id="att" maxlength="16" value="${esc(b.t)}" placeholder="그림 아래 이름표로 나와요"></label><div class="tw"><button class="btn" data-g="save">그림 저장</button><button class="btn" data-g="print">색칠 그림 인쇄</button></div><button class="btn rfl" data-g="all">스물일곱 가지를 한 장에 모아 보기</button><p class="tip2">${Drive.note('그림은 작품 상자에 저절로 들어가요','저장하면 선생님 드라이브에도 들어가요')}</p>`)+'</div>'+
 `<div class="tw"><button class="btn" data-g="re">다르게 그리기</button><button class="btn go" data-g="play">자라나는 그림</button></div>`+(tab==='sv'?'<button class="btn go" data-g="film">영상 만들기</button>':'');
 m.dataset.on=tab;if(T===tab){m.querySelectorAll('.rw').forEach((r,i)=>{r.scrollLeft=X[i]||0});const r=q('.rbd');if(r)r.scrollTop=Y}m.querySelectorAll('.rw').forEach(r=>{const s=r.querySelector('[aria-pressed=true]');if(s){const x=s.offsetLeft-r.offsetLeft;if(x<r.scrollLeft||x+s.offsetWidth>r.scrollLeft+r.clientWidth)r.scrollLeft=x-60}});size();thumbs()}
const size=()=>{if(cv&&cv.isConnected)Works.fit(cv,W/H)};addEventListener('resize',()=>setTimeout(size,60));
function room(){Works.room('숲 스타일 공방');const E=Works.el;E.classList.add('rel','bk','atz');E.querySelector('.mkc2').innerHTML=`<canvas width="${W}" height="${H}" aria-label="스타일 그림"></canvas>`;cv=E.querySelector('canvas');cx=cv.getContext('2d');cx.fillStyle='#fbf5e8';cx.fillRect(0,0,W,H);E.onclick=click;E.oninput=e=>{if(e.target.id==='att'){b.t=e.target.value;show();keep()}};ui()}
/* 바뀐 그림을 그린다. 단추가 먼저 눌려 보이도록 한 박자 늦춘다 */
async function redo(){const k=++tok;run++;await wait(30);if(k!==tok||!b||!cv)return;paint();ui();keep()}
function stop(){cancelAnimationFrame(raf);mode='edit';B.q=null}
function click(e){const h=s=>e.target.closest(s);if(!b)return;let k;if(h('[data-q]')){if(mode==='play'){stop();paint();return ui()}return shut()}
 if(k=h('[data-t]')){tab=k.dataset.t;gr=grOf(b.k);return ui()}if(k=h('[data-v]')){gr=+k.dataset.v;ui();const r=q('.atk');if(r&&!GR[gr][1].includes(b.k))r.scrollLeft=0;return}if(k=h('[data-k]')){if(b.k===k.dataset.k)return again();b.k=k.dataset.k;mark(k);return redo()}if(k=h('[data-s]')){b.s=+k.dataset.s;mark(k);return redo()}if(k=h('[data-m]')){b.m=k.dataset.m;mark(k);return redo()}
 if(k=h('[data-r]')){const i=+k.dataset.r;if(b.f.length>1){b.f.splice(i,1);F.splice(i,1);redo()}return}
 if(!(k=h('[data-g]')))return;({re:again,add:()=>pick(),play(){if(!AR)return;mode='play';B.q=null;u0=performance.now();ui();loop()},stop(){stop();paint();ui()},save:save1,print,film,all})[k.dataset.g]()}
const mark=k=>k.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===k));
function again(){b.no=fresh();redo()}
/* ---------- 누구를 그릴까 ---------- */
async function pick(first){const A=(await Works.all()).filter(o=>KIND.includes(o.kind)).slice(0,60),P=Object.values(mine).filter(m=>m.src&&!m.work&&!m.sample&&!SAMPLE.some(s=>s.id===m.id||s.src===m.src)).sort((x,y)=>(y.at||0)-(x.at||0)).slice(0,60),G=[['숲 친구',STOCK.map(s=>({id:s.k,n:s.n,src:s.src(),str:s.k[0]==='p'}))],['작품 상자',A.map(o=>({id:o.id,n:o.n,src:o.src,str:o.kind==='ppr'}))],['내가 찍은 사진',P.map(m=>({id:m.id,n:m.n||'내가 찍은 것',src:m.src}))]];
 return new Promise(ok=>{let did=false;open(`<h2>누구를 그릴까요?</h2><p>고른 친구가 스물일곱 가지 스타일 속으로 들어가요.</p><button class="tskip" data-new>내 친구 새로 그리기</button>${[1,2,0].filter(i=>G[i][1].length).map(i=>`<h3>${G[i][0]}</h3><div class="wkb">${G[i][1].map((x,j)=>`<button data-i="${i}" data-j="${j}"><img loading="lazy" src="${x.src}" alt=""><span>${esc(x.n)}</span></button>`).join('')}</div>`).join('')}`);const S=$('#sheet');S.className='sheet wide';
  S.onclick=async e=>{if(e.target.closest('[data-new]')){close();if(Works.el)await shut(true);return Toon.open()}const t=e.target.closest('[data-i]');if(!t||did)return;did=true;const x=G[+t.dataset.i][1][+t.dataset.j],c=await pull(x.src,x.str);if(!c){did=false;return say('이 그림은 읽지 못했어요. 다른 친구를 골라 주세요')}close();const o={id:x.id+'-'+c.width+'x'+c.height,n:String(x.n).slice(0,16),src:c.toDataURL('image/png')};if(first)return ok([o,c]);if(!b||!cv||b.f.length>=3)return;b.f.push(o);F.push(c);redo();ok()}})}

/* ---------- 남기기 ---------- */
const fontOk=()=>Promise.race([document.fonts.load('700 46px "Gowun Batang"',(b.t||'')+'숲').catch(()=>{}),wait(4000)]);
async function film(){if(!AR)return;const X=b;await fontOk();if(b!==X||!cv)return;B.q=null;await Works.film({w:W,h:H,len:LEN,label:'숲 스타일 공방',again:film,draw:grow});B.q=null}
async function save1(){if(!AR)return;await fontOk();if(b)give(flat(),`숲스타일-${Date.now()}.jpg`)}
const tx=(g,t,x,y,z,w=700)=>{g.font=`${w} ${z}px ${BT}`;g.fillStyle=INK;g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y)};
async function print(){if(!AR)return;say('색칠 그림을 그리고 있어요',1500);await fontOk();await wait(40);if(!b)return;const T=b.t||nameOf(),P=[],w=180,h=240,x=15,L=M.draw(b.k,b.s,b.no,F,true);
 {const[c,g]=Sheets.page(210,297);tx(g,T,105,18,8.5);g.imageSmoothingQuality='high';g.drawImage(L,x,30,w,h);g.strokeStyle='#8a7b6a';g.lineWidth=.3;g.strokeRect(x,30,w,h);tx(g,'이름:                                        색칠한 날:                                   ',105,283,4.6,400);P.push(c)}
 {const[c,g]=Sheets.page(210,297);tx(g,T,105,18,8.5);g.imageSmoothingQuality='high';g.drawImage(AR,x,30,w,h);P.push(c)}
 Sheets.show('색칠 그림',P,'숲스타일-색칠그림',close,'A4 세로로 인쇄해요. 1쪽은 색칠할 그림, 2쪽은 완성 그림이에요. 본보기를 보지 않고 내 색으로 칠해도 좋아요.')}
/* 같은 친구, 스물일곱 가지 스타일 한 장 */
async function all(){if(!AR)return;say('스물일곱 가지를 그리고 있어요. 조금만 기다려 주세요',5000);await fontOk();await wait(40);if(!b)return;const X=b,c=mk(1900,2230),g=c.getContext('2d');g.fillStyle='#fbf5e8';g.fillRect(0,0,1900,2230);{const T=b.t||`${b.f.map(x=>x.n).join(', ')}의`;let z=66;g.font=`700 ${z}px ${BT}`;z=Math.max(26,Math.min(z,z*820/g.measureText(T).width));tx(g,T,490,220,z)};tx(g,'스물일곱 가지 모습',490,310,58);g.imageSmoothingQuality='high';
 const KS=GR.flatMap(x=>x[1]);for(let i=0;i<KS.length;i++){const k=KS[i],d=M.draw(k,b.s,b.no,F),j=i+3,x=50+(j%6)*305,y=20+(j/6|0)*435;const e=coat(d);g.save();g.shadowColor='rgba(70,50,30,.3)';g.shadowBlur=14;g.shadowOffsetY=6;g.drawImage(e,x,y+16,275,367);g.restore();tx(g,M.KINDS.find(x=>x[0]===k)[1],x+137,y+410,28);await wait(10);if(b!==X)return}
 open(`<h2>스물일곱 가지 모습</h2><div class="wko atw"><img src="${c.toDataURL('image/jpeg',.9)}" alt="스물일곱 가지 스타일로 그린 그림"></div><div class="wrap"><button class="btn main" data-g="sv">그림 저장</button></div>`);$('#sheet').className='sheet wide';$('#sheet').onclick=e=>{if(e.target.closest('[data-g]'))give(c,`숲스타일모음-${Date.now()}.jpg`)}}

/* ---------- 간직하고 다시 열기 ---------- */
function keep(now){dirty=true;clearTimeout(saveT);saveT=setTimeout(save,now?80:1500)}
async function save(){clearTimeout(saveT);if(!b||!dirty||!AR)return;dirty=false;const X=b;X.id=X.id||Works.uid();const s=mk(540,720),g=s.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(flat(),0,0,540,720);const o=await Works.put({id:X.id,at:X.at,kind:'mtf',n:(X.t||nameOf()).slice(0,24),src:s.toDataURL('image/jpeg',.85),ex:{k:X.k,s:X.s,no:X.no,m:X.m,t:X.t,f:X.f}});if(!o&&b===X)dirty=true}
addEventListener('pagehide',()=>{if(b&&dirty)save()});
const int=(v,a,z,d)=>Number.isInteger(v)?cl(v,a,z):d;
/* 파일로 불러온 작품일 수도 있으니 모양을 보고 연다 */
function read1(o){const x=o&&o.ex;if(!x||typeof x!=='object'||!M.KK.includes(x.k)||!Array.isArray(x.f)||!x.f.length||x.f.length>3||!x.f.every(f=>f&&typeof f.src==='string'&&/^data:image\/(png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(f.src)))return null;return{id:o.id,at:o.at,k:x.k,s:int(x.s,0,3,0),no:int(x.no,1,9999,1),m:MK.includes(x.m)?x.m:'',t:typeof x.t==='string'?x.t.slice(0,16):'',f:x.f.map((f,i)=>({id:String(f.id||i).slice(0,60),n:String(f.n||'친구').slice(0,16),src:f.src}))}}
async function open1(o){if(!o){const r=await pick(true);if(!r)return;return begin({at:Date.now(),k:'leafin',s:[3,3,0,0,0,1,1,1,2,2,2,3][new Date().getMonth()],no:fresh(),m:'',t:'',f:[r[0]]},[r[1]],true)}
 const d=read1(o);if(!d)return say('이 작품을 열지 못했어요');const L=await Promise.all(d.f.map(f=>img(f.src)));if(L.some(i=>!i||!i.width))return say('이 작품을 열지 못했어요');return begin(d,L)}
function begin(d,L,nw){b=d;F=L;gr=grOf(d.k);tab='st';mode='edit';dirty=false;AR=null;BK='';document.fonts?.load('700 46px "Gowun Batang"','숲').catch(()=>{});room();return wait(40).then(()=>{if(b!==d)return;paint();if(nw)keep()})}
async function shut(quiet){cancelAnimationFrame(raf);tok++;run++;const s=dirty?save():null;clearTimeout(saveT);cv=cx=null;mode='edit';B.q=B.c=B.g=B.done=null;Works.leave();if(s)await s;b=null;F=[];AR=BASE=null;BK='';try{const G=Lens._.brush();if(G)G.end()}catch(_){}if(!quiet&&!Works.el)Works.hub()}
return{open:open1,ok:o=>!!read1(o),line:async o=>{const d=read1(o);if(!d)return null;const L=await Promise.all(d.f.map(f=>img(f.src)));if(L.some(i=>!i||!i.width))return null;return M.draw(d.k,d.s,d.no,L,true)},with:async o=>{const c=await pull(o.src,o.kind==='ppr');if(!c)return say('이 그림은 읽지 못했어요');return begin({at:Date.now(),k:'leafin',s:0,no:fresh(),m:'',t:'',f:[{id:o.id,n:String(o.n).slice(0,16),src:c.toDataURL('image/png')}]},[c],true)},_:{animal,uri,AN,STOCK,pull,grow,flat,paint,film,MA,LEN,get b(){return b},get AR(){return AR},get mode(){return mode}}}})();
