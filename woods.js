/* 우리 나무: 500종 도감, 3D 나무, 이름표 도감, 나의 나무를 위쪽 단추 네 개로 오간다.
   보고 있던 나무를 그대로 들고 다니고, 세 활동의 기능은 저마다 그대로 둔다 */
window.Woods=(()=>{
const SP=Wood3.SP,FB=FieldBook,W=TreeBook.WHEN,esc=Album.esc;
const TAB=[['find','500종 도감','M5 4h6a2 2 0 012 2v14a2 2 0 00-2-2H5zM21 4h-6a2 2 0 00-2 2v14a2 2 0 012-2h6z'],['stand','3D 나무','M12 21v-8M12 13C6 13 5 9 7 7c0-4 10-4 10 0 2 2 1 6-5 6z'],['line','이름표 도감','M12 3v4M6 7h12v13H6zM9 12h6M9 16h4'],['mine','나의 나무','M12 20C5 15 3 12 3 9a4 4 0 018-1 4 4 0 018 1c0 3-1 6-7 11z']];
let cur=null,ret=null,at='';
const bar=k=>{at=k;return`<div class="wdn" role="group" aria-label="우리 나무">${TAB.map(([i,n,p])=>`<button data-tr="${i}" aria-pressed="${i===k}">${ic(p)}<span>${n}</span></button>`).join('')}</div>`};
const room=k=>Works.el.querySelector('.mkt').insertAdjacentHTML('beforeend',bar(k));
/* 3D 틀 이름으로 500종에서 찾기 */
const byName=n=>{n=String(n||'').trim();return FB.by(n)||null},bySp=k=>SP[k]&&(byName(SP[k].n)||FB.L.find(t=>t.id===k))||null;
/* ---------- 500종을 3D로 세우는 틀 ---------- */
const OAK=/^(갈참|굴참|떡갈|졸참|신갈|상수리|루브라참)나무$/,MAP=/^(당단풍|섬단풍|고로쇠|신|시닥|산겨릅)나무$|^(우산고로쇠|은단풍|설탕단풍|꽃단풍|홍단풍)$/,WHT=/^(사스래|거제수)나무$/;
/* 떨기나무, 덩굴, 대나무, 땅 덮는 나무는 저마다의 뼈대(wood3.js)로 세운다 */
const can=()=>true;
function form(t){const k=Object.keys(SP).find(k=>SP[k].n===t.n);if(k)return[k,1];if(OAK.test(t.n))return['oak',1];if(MAP.test(t.n))return['maple',1];if(t.f==='W'||t.n==='버드나무')return['willow',1];if(WHT.test(t.n))return['birch',1];if(t.f==='S'&&/벚나무$/.test(t.n))return['cherry',1];
  if(t.f==='M')return[t.n==='오죽'?'ojuk':/조릿대|이대/.test(t.n)?'sasa':'bamboo',1];if(t.n==='겨우살이')return['mist',1];if(t.f==='N')return['vine',0];if(t.f==='D')return[/자금우|백량금|백정화|호자나무|층꽃|들쭉|월귤|백산차/.test(t.n)?'bush':'mat',0];if(t.f==='B')return['bush',0];
  if(t.l==='needle'&&t.ever)return[t.f==='P'?'pine':'fir',1];
  return[/[CL]/.test(t.f)?'fir':t.f==='P'?'pine':/[GQ]/.test(t.f)?'ginkgo':t.f==='S'?'maple':'zelkova',0]}
const seed=t=>77+[...t.n].reduce((a,c)=>(a*31+c.charCodeAt(0))%9973,7);
/* 그 나무의 잎을 계절마다 한 장씩. 도감의 잎 그림을 그대로 쓴다 */
const LF={};async function leaf(t){if(LF[t.id])return LF[t.id];const ims=[];for(const s of[0,2,4,6]){const i=await Works.img(FB.uri(FB.leafS(t,s)));if(!i)return null;const c=Works.mk(300,300);c.getContext('2d').drawImage(i,0,0,300,300);ims.push(Works.trim(c,256)||c)}/* 철에 맞는 꽃과 열매도 가지 끝에 함께 단다 */const xt=[null,null,null,null],to=s=>s===0?0:s<3?1:s<5?2:3,cut=async(f,z,m)=>{const i=await Works.img(FB.uri(FB.svg(f)));if(!i)return null;const c=Works.mk(300,300);c.getContext('2d').drawImage(i,0,0,300,300);return[Works.trim(c,160)||c,z,m]};if(t.u){const q=await cut(FB.fruit(t.u),/big|con/.test(t.u[0])?.34:.27,2);xt[t.u[2]===undefined?2:to(+t.u[2])]=q}if(t.b&&!/^cat$/.test(t.b[0])){const q=await cut(FB.flower(t.b),.36,2);xt[to(+t.b[2])]=q}
  return LF[t.id]={xt,id:'fb-'+t.id,n:t.n+' 잎',by:t.id,ever:!!t.ever,src:Works.url(ims[1]),ims,im:ims[1]}}
const ofId=id=>typeof id==='string'&&FB.L.find(t=>t.id===id)||null;
/* 이름표 도감의 돋보기에 넣을 그림: 잎, 꽃, 열매 */
const BT={};async function bits(t){if(BT[t.id])return BT[t.id];const A=[];for(const[n,s]of FB.bits(t)){const im=await Works.img(FB.uri(s));if(im)A.push([n,n==='잎'?t.ever?'겨울에도 푸르러요':'겨울에 져요':n==='열매'?`${t.u[2]===undefined?'가을':W[t.u[2]]}에 익어요`:`${W[t.b[2]]}에 피어요`,im])}return BT[t.id]=A}
/* ---------- 오가기 ---------- */
function leave(){if(!Works.el)return;if(at==='stand'){cur=byName(Wood3.now())||cur;Wood3.leave()}else if(at==='line'){const n=Atlas.now();cur=byName(n)||cur;Atlas.leave()}}
async function stand(t,back){ret=back||null;if(t)cur=t;close();if(!t||!can(t))return Wood3.open();const[sp,same]=form(t);await Wood3.open({n:t.n,ex:{sp,season:1,bg:'lab',seed:seed(t),...(same?{}:{leaf:{by:t.id}})}});if(!same&&Works.el)say(`모습은 ${SP[sp].n} 틀을 빌리고, 잎과 꽃과 열매는 ${t.n} 것을 달았어요`,4200)}
async function tag(t,back){cur=t;const L=(await Works.all()).filter(o=>o.kind==='atlas'&&Atlas.ok(o)).sort((a,b)=>b.at-a.at);ret=back||null;close();return Atlas.open(L[0]||null,t)}
function go(k){if(k===at&&(Works.el||k!=='find'&&k!=='mine'))return;ret=null;leave();
  if(k==='find')return cur?FB.one(cur):FB.open();if(k==='mine'){at='mine';return MyTree.hub(1)}
  if(k==='stand')return stand(cur&&can(cur)?cur:null);close();return Atlas.open()}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-tr]');if(!b)return;e.stopPropagation();e.preventDefault();go(b.dataset.tr)},true);
/* 3D 나무와 이름표 도감에서 돌아가기를 누르면 들어온 자리로 */
const out=()=>{const r=ret;ret=null;at='';r?r():Works.hub()};
return{open(){cur=null;ret=null;return FB.open()},bar,room,go,out,stand,tag,can,form,leaf,bits,ofId,seed,on(t){cur=t},bySp,esc,get cur(){return cur},get at(){return at}}})();
