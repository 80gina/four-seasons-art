/* 이 그림으로 더 하기: 다 만든 그림 한 점을 다른 활동으로 바로 이어 준다.
   도감과 사진도 같은 모양(자료 상자의 한 칸)이라 어느 것이든 주인공이 될 수 있다 */
window.More=(()=>{
const{mk,url,img}=Works,$=s=>document.querySelector(s);
/* 네 귀가 비어 있으면 오려 낸 그림, 차 있으면 네모난 장면이다 */
const cutout=c=>{const g=c.getContext('2d',{willReadFrequently:true}),w=c.width-1,h=c.height-1;return[[1,1],[w-1,1],[1,h-1],[w-1,h-1]].filter(([x,y])=>g.getImageData(Math.max(0,x),Math.max(0,y),1,1).data[3]<40).length>2};
/* 눈이 이미 있는 그림에는 눈을 더 붙이지 않는다 */
const EYED=/^(bird|bug|toon|ppr|animal)$/,STY={book:'water',word:'crayon'};
async function hero(x,to){if(x.o&&x.o.kind==='toon'&&x.o.ex&&x.o.ex.art)return x.o;const c=await x.big();if(!c)return null;const s=Restyle.make(c,STY[to],620),t=Works.trim(s,620,4)||s;return{id:Works.uid(),at:Date.now(),nw:1,kind:'toon',n:String(x.n||'친구').slice(0,16),src:url(t),ex:{art:url(t),style:{book:'aqua',word:'aqua'}[to]||'clay',...(EYED.test(x.k)?{eye:null}:{})}}}
const flat=c=>{const z=Math.min(1,1280/Math.max(c.width,c.height)),o=mk(c.width*z,c.height*z),g=o.getContext('2d');g.fillStyle='#fffdf8';g.fillRect(0,0,o.width,o.height);g.drawImage(c,0,0,o.width,o.height);return o};
/* 하던 활동을 잘 닫고 나온다. 저절로 저장하는 활동은 이때 저장된다 */
async function leave(){unbar();if(window.Reel&&Reel.leave)Reel.leave();if(window.Play&&Play.on)Play.leave();if(Works.el){Works.quiet(900);for(let i=0;i<3&&Works.el;i++){const b=Works.el.querySelector('[data-q="back"],[data-r="back"]');if(!b)break;b.click();await new Promise(r=>setTimeout(r,60))}}backTo=null;close()}
const T={book:['그림책 주인공으로','사계절 이야기를 이끌어요','c',async x=>{const h=await hero(x,'book');return h&&Book.with(h)}],
 word:['한마디 쓰기','그림 옆에 짧은 말을 써요','c',async x=>{const h=await hero(x,'word');return h&&Word.with(h)}],
 run:['달리기 시키기','연필, 찰흙, 종이로 바뀌며 달려요','c',async x=>{const h=await hero(x);return h&&Dash.with(h)}],
 toon:['캐릭터로 살리기','입체가 되어 걷고 춤춰요','c',async x=>{const h=await hero(x);return h&&Toon.open(h)}],
 mtf:['스물일곱 가지 스타일로','잎 속 숲, 생명의 나무가 돼요','c',async x=>{const c=await x.big();return c&&Atelier.with({id:x.id||Works.uid(),kind:'cut',n:x.n,src:url(c)})}],
 mdw:['들꽃 꽃밭에 놓기','수채화 들꽃 사이에 서요','c',x=>Meadow.with(x)],
 wash:['수채화 이야기에 넣기','물감으로 바뀌어 종이에 앉아요','c',x=>Wash.with(x)],
 muk:['먹 이야기에 넣기','먹빛으로 바뀌어요','c',x=>Wash.with(x,'ink')],
 grow:['색연필로 피는 꽃에','색연필 그림으로 바뀌어요','i',x=>Play.with(x,'grow')],
 door:['연필 이야기에','연필 그림으로 바뀌어요','i',x=>Play.with(x,'door')],
 month:['이달의 생물로 소개하기','여섯 장면과 자막이 만들어져요','l',x=>Month.with(x)],
 mail:['편지 꾸러미에 담기','카드와 스티커가 돼요','p',x=>Parcel.from(x)],
 lens:['종이 카메라로 보기','오린 창 속 그림이 돼요','s',async x=>{const c=await x.big();return c&&Lens.with(url1(c))}],
 reel:['장면 잇기에 담기','자막을 달아 영상으로 이어요','a',async x=>{const c=await x.big();if(!c)return;const q=await new Promise(r=>flat(c).toBlob(r,'image/jpeg',.92));if(await Reel.pic(q,x.n))return Reel.open();return 1}],
 sheet:['활동지로 만들기','색칠, 퍼즐, 글쓰기 여덟 가지','a',(x,b)=>Box.make([x],b)],
 kit:['카드로 만들기','생태 카드와 색칠 카드','a',async x=>{if(x.o)return Kit.open(x.o.id);if(x.m)return Kit.open('m'+x.m.id);return Kit.with(x)}],
 bring:['내 숲 그림에 놓기','지금 그림 속 숲으로 가요','b',(x,b)=>x.put?x.put(b):Box.stand(x)]};
const url1=c=>flat(c).toDataURL('image/jpeg',.88),ORDER=['book','word','run','toon','mdw','mtf','wash','muk','grow','door','month','mail','lens','reel','sheet','kit','bring'];
function fits(k,x,cut){const w=T[k][2];if(x.o&&x.o.kind===({wash:'wash',muk:'wash',grow:'play',door:'play'}[k]||k))return false;if(x.o&&k==='kit'&&!Kit.can(x.o))return false;return w==='a'||w==='b'||(w==='c'?cut:w==='s'?!cut:w==='i'?cut&&/^[abtilspmw]:/.test(x.id||''):w==='l'?cut&&/^(bird|bug|toon|animal)$/.test(x.k):cut&&/^(tree|leaf|flower|fld|bark)$/.test(x.k))}
/* x는 자료 상자의 한 칸 {id,n,k,big,put,o 작품,m 사진}. back은 돌아갈 자리 */
async function open1(x,back){const c=await x.big();if(!c)return say('이 그림은 읽지 못했어요');const cut=cutout(c),L=ORDER.filter(k=>fits(k,x,cut)&&(!window.Klass||Klass.canMore(k))),again=()=>open1(x,back),z=Math.min(1,520/Math.max(c.width,c.height)),p=mk(c.width*z,c.height*z);p.getContext('2d').drawImage(c,0,0,p.width,p.height);
  open(`<h2>이 그림으로 더 하기</h2><div class="wko mro"><img src="${p.toDataURL('image/png')}" alt="${esc(x.n||'내 그림')}"></div><div class="mrg">${L.map(k=>`<button data-k="${k}"><b>${T[k][0]}</b><small>${T[k][1]}</small></button>`).join('')}</div>`);$('#sheet').className='sheet wide';backTo=back||null;
  $('#sheet').onclick=async e=>{const b=e.target.closest('[data-k]');if(!b||b.disabled)return;const k=b.dataset.k;b.disabled=true;try{if(k==='sheet'||k==='bring'){if(k==='bring')await leave();return await T[k][3](x,again)}say('그림을 옮기고 있어요',1600);await leave();const r=await T[k][3](x,again);if(r===null||r===false)say('이 그림은 옮기지 못했어요. 다른 활동을 골라 주세요',3000)}catch(err){console.error(err);say('이 활동은 열지 못했어요. 다시 눌러 주세요',3000)}finally{b.disabled=false}}}
/* 다른 활동의 고르기 창에서 부른다: 도감, 오늘 만난 생물, 사진, 작품에서 하나를 골라 그 활동의 결로 바꾸어 돌려준다 */
const WHO=['b','i','a','t','l','s','p','w','m'],from=(to,back,done,o={})=>Box.choose({only:o.only||WHO,t:o.t||'도감에서 데려오기',lead:o.lead||'새, 나비, 나무, 꽃과 오늘 만난 생물, 내 작품에서 골라요. 이 활동의 그림으로 바꾸어 데려와요.',back,next:async x=>{if(o.raw)return done(x);const c=await x.big();if(!c)return say('이 그림은 읽지 못했어요');if(!cutout(c))return say('네모난 그림은 주인공이 될 수 없어요. 오려 낸 그림을 골라 주세요',3200);say('그림을 옮기고 있어요',1600);await new Promise(r=>setTimeout(r,30));const h=await hero(x,to);if(!h)return say('이 그림은 읽지 못했어요');close();return done(h)}});
/* 네모난 장면 고르기: 작품과 사진을 바탕 그림으로 */
const scene=(back,done,t)=>Box.choose({only:['w','m'],t,lead:'내 작품이나 사진을 골라요.',back,next:async x=>{const c=await x.big();if(!c)return say('이 그림은 읽지 못했어요');close();return done(url1(c),x)}});
const FROM='<button class="tnext" data-fr>도감과 사진에서 데려오기</button>';
/* 그려진 화면 한 장을 재료로 */
let n0=0;const ofCanvas=(c,n,k='pic')=>({id:'x'+(++n0)+Date.now(),n:n||'내 그림',k,big:async()=>c});
/* 저장한 바로 그때, 아래에 잠깐 띄우는 띠 */
let bar=null,bt=0;const unbar=()=>{clearTimeout(bt);if(bar)bar.remove();bar=null};
function offer(x){if(!Works.el&&!document.querySelector('#mkr')&&!(window.Play&&Play.on))return;unbar();bar=document.createElement('div');bar.className='mrb';bar.innerHTML='<button class="btn main">이 그림으로 더 하기</button><button class="btn" aria-label="닫기">닫기</button>';document.body.append(bar);const[a,b]=bar.children,X=x.getContext?ofCanvas(x,'내 그림'):x;a.onclick=()=>{unbar();const v=$('#veil');if(window.Play&&Play.on)v.style.zIndex=72;open1(X,()=>{close();if(window.Play&&Play.on)v.style.zIndex=''})};b.onclick=unbar;bt=setTimeout(unbar,9000)}
return{open:open1,from,scene,FROM,url1,offer,ofCanvas,hero,leave,cutout,unbar,_:{T,fits}}})();
