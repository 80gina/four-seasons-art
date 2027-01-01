/* 관찰일지 카드: 만난 생물 하나에 카드 한 장. 고르지 않은 칸도 카드에 남아서 인쇄해 손으로 동그라미를 칠 수 있다 */
const OBK={flower:'꽃',leaf:'잎',tree:'나무',bark:'수피',bud:'겨울눈',insect:'곤충',birdy:'새',animal:'동물',sea:'바다 식구'};
const BIG=['크기',['손톱만큼','손가락만큼','손바닥만큼','더 커요']];
const OBQ={flower:[['색',['하양','노랑','분홍','빨강','보라']],['꽃잎',['3장','4장','5장','6장','아주 많아요']],['향기',['나요','안 나요','모르겠어요']]],
leaf:[['가장자리',['매끈해요','톱니','갈라졌어요']],['촉감',['매끈','까끌','도톰','보들']],BIG],
tree:[['모양',['둥글어요','뾰족해요','넓게 퍼져요','늘어져요']],['굵기',['한 뼘','안으면 닿아요','안아도 안 닿아요']],['잎',['있어요','떨어졌어요','새잎이 나요']]],
bark:[['무늬',['가로줄','세로로 갈라짐','조각조각','매끈해요']],['촉감',['거칠어요','매끈해요','폭신해요']],['느낌',['차가워요','따뜻해요','축축해요']]],
bud:[['모양',['통통해요','뾰족해요']],['겉',['털','비늘','끈적끈적','매끈']],['붙은 자리',['가지 끝','가지 옆','둘 다']]],
insect:[['하던 일',['날기','먹기','쉬기','기어가기']],['있던 곳',['꽃','잎','줄기','땅','물가']],BIG],
birdy:[['하던 일',['날기','먹기','쉬기','울기','걷기']],['있던 곳',['가지','땅','물가','하늘']],['수',['한 마리','두 마리','여러 마리']]],
sea:[['모양',['가지 모양','둥근 모양','잎 모양']],['느낌',['단단해 보여요','말랑해 보여요','미끌해 보여요']],['둘레에',['물고기가 있어요','모래가 있어요','바위가 있어요']]],
animal:[['하던 일',['움직이기','먹기','쉬기','울기']],['있던 곳',['풀','땅','물가','나무']],BIG]};
const obKey=()=>'sagyeCards'+new Date().toDateString(),obLoad=()=>{try{return JSON.parse(localStorage.getItem(obKey())||'{}')}catch(_){return{}}};
/* 오늘 찍은 것과 지금 그림에 있는 것을 모은다 */
function obList(){const L=[],has={},add=(id,o)=>{if(!has[id]){has[id]=1;L.push({id,...o})}};
  const own=m=>add(m.id,{n:m.n,sci:m.sci,t:m.kind==='animal'?(m.bird?'birdy':'insect'):m.kind,photo:m.photo||(m.kind==='bark'?m.src:''),cut:m.src,place:m.place,fill:m.kind==='bark'});
  NOTE.forEach(([k])=>todayOf(k).forEach(own));
  const S=treeish()?[...(st.scene==='today'?st.wood:[]),...st.hang]:st[st.scene];
  S.forEach(o=>{if(mine[o.id])return own(mine[o.id]);let f=info(o.id);if(f.sub)f=info(f.sub);add(f.id,{n:f.n,sci:f.sci,t:f.kind,photo:f.photo,cut:f.src})});
  if(treeish()){if(mine[st.bark])own(mine[st.bark]);else add(st.bark,{n:BARK[st.bark].n,t:'tree',photo:'',cut:barkPic[st.bark]||(barkPic[st.bark]=Stage.barkURL(st.bark)),fill:true})}
  const C=Stage.critNow()||{};Object.keys(C).forEach(k=>{if(!(+C[k]>0))return;if(mine[k])return mine[k].char?0:own(mine[k]);if(CRIT[k])add(k,{n:CRIT[k][0],sci:(guideOf(k)||{}).sci,t:k==='frog'||k==='crab'||Sea.by[k]?'animal':isBirdK(k)?'birdy':'insect',photo:'',cut:Sea.by[k]?Sea.by[k].src:Stage.icon(k,300)})});return L}
const obImg={},obPic=u=>!u?Promise.resolve(null):obImg[u]||(obImg[u]=new Promise(q=>{const i=new Image();i.onload=()=>q(i);i.onerror=()=>q(null);i.src=u}));
async function obDraw(f,r,v,scene){
  const[ph,ct]=await Promise.all([obPic(f.photo),obPic(f.cut)]),c=document.createElement('canvas'),W=1080,H=1480;c.width=W;c.height=H;const g=c.getContext('2d'),B='"Gowun Batang",serif',Q='"Gowun Dodum",sans-serif',d=new Date();
  const rr=(x,y,w,h,k)=>{g.beginPath();g.moveTo(x+k,y);g.arcTo(x+w,y,x+w,y+h,k);g.arcTo(x+w,y+h,x,y+h,k);g.arcTo(x,y+h,x,y,k);g.arcTo(x,y,x+w,y,k);g.closePath()};
  const fill=(m,x,y,w,h)=>{const z=Math.max(w/m.width,h/m.height),a=w/z,b=h/z;g.save();rr(x,y,w,h,18);g.clip();g.drawImage(m,(m.width-a)/2,(m.height-b)/2,a,b,x,y,w,h);g.restore()};
  const cutTo=(t,w)=>{t=String(t);if(g.measureText(t).width<=w)return t;while(t.length>1&&g.measureText(t+'…').width>w)t=t.slice(0,-1);return t+'…'};
  g.fillStyle='#fffdf8';g.fillRect(0,0,W,H);g.strokeStyle='#d9ccb2';g.lineWidth=3;g.strokeRect(26,26,W-52,H-52);
  g.textBaseline='alphabetic';g.textAlign='left';g.fillStyle='#a3485f';g.font=`700 34px ${B}`;g.fillText('관찰일지 카드',60,92);
  g.font=`400 26px ${Q}`;const tw=g.measureText(OBK[f.t]).width+44;g.fillStyle='#6b2438';rr(W-60-tw,58,tw,46,23);g.fill();g.fillStyle='#fff';g.textAlign='center';g.fillText(OBK[f.t],W-60-tw/2,90);
  fill(ph||scene,60,128,430,560);g.fillStyle='#f5eedd';rr(510,128,510,560,18);g.fill();
  if(ct){if(f.fill)fill(ct,510,128,510,560);else{const z=Math.min(430/ct.width,470/ct.height),w=ct.width*z,h=ct.height*z;g.drawImage(ct,765-w/2,408-h/2,w,h)}}
  g.textAlign='left';g.fillStyle='#4b423a';g.font=`700 54px ${B}`;g.fillText(cutTo(f.n,960),60,768);
  g.fillStyle='#857a6d';g.font=`400 26px ${Q}`;g.fillText(cutTo([f.sci,`${d.getFullYear()}. ${d.getMonth()+1}. ${d.getDate()}.`,v.w,f.place||v.place,v.who].filter(Boolean).join('   ·   '),960),60,814);
  let y=850;OBQ[f.t].forEach(([h,O],i)=>{g.textAlign='left';g.fillStyle='#a3485f';g.font=`700 27px ${B}`;g.fillText(h,60,y+39);let x=200;g.font=`400 26px ${Q}`;O.forEach((o,j)=>{const w=g.measureText(o).width+40,on=r.c&&r.c[i]===j;rr(x,y+4,w,52,26);if(on){g.fillStyle='#6b2438';g.fill()}else{g.strokeStyle='#d9ccb2';g.lineWidth=2.5;g.stroke()}g.fillStyle=on?'#fff':'#857a6d';g.textAlign='center';g.fillText(o,x+w/2,y+39);x+=w+12});y+=70});
  y+=30;for(const[k,h,m]of[['see','내가 본 모습',3],['ask','더 알고 싶은 것',2]]){g.textAlign='left';g.fillStyle='#a3485f';g.font=`700 27px ${B}`;g.fillText(h,60,y+16);g.font=`400 30px ${Q}`;const T=[];String(r[k]||'').split('\n').forEach(p=>{let l='';for(const ch of p){if(g.measureText(l+ch).width>940){T.push(l);l=''}l+=ch}T.push(l)});for(let i=0;i<m;i++){const Y=y+62+i*50;g.strokeStyle='#e3d8c3';g.lineWidth=2;g.beginPath();g.moveTo(60,Y+12);g.lineTo(1020,Y+12);g.stroke();if(T[i]){g.fillStyle='#4b423a';g.fillText(T[i],66,Y)}}y+=62+m*50}
  return c}
let obAt='';
async function obs(id){drop();const L=obList();if(!L.length)return say('먼저 꽃이나 새를 그림에 넣어 주세요');
  await Promise.all([document.fonts?.ready,Stage.ready()]);if(id&&mine[id]===undefined&&SAMPLE.some(f=>f.id===id&&f.sub))id=info(id).sub;
  let om=false,f=L.find(x=>x.id===(id||obAt))||L[0],run=0,C=null,t;const R=obLoad(),v=diaryData(),scene=Stage.shot(860,1120),rec=()=>R[f.id]||(R[f.id]={c:[],see:'',ask:''}),day=new Date();
  const keepR=()=>{try{localStorage.setItem(obKey(),JSON.stringify(R));localStorage.setItem('sagyeWho',v.who);localStorage.setItem('sagyePlace',v.place);localStorage.setItem('sagyeDiary'+day.toDateString(),JSON.stringify(v))}catch(_){}};
  const make=async()=>{const n=++run,c=await obDraw(f,rec(),v,scene);if(n!==run||!$('#oi'))return;C=c;$('#oi').src=c.toDataURL('image/jpeg',.92)};
  const draw=()=>{obAt=f.id;const r=rec(),g=guideOf(f.id);open(`<h2>관찰일지 카드</h2><p class="sub">만난 생물마다 한 장씩 만들어요. 아래에서 골라 보세요.</p><div class="obl">${L.map(x=>`<button data-ob="${esc(x.id)}" aria-pressed="${x===f}"><i style="background-image:url(${x.cut})"${x.fill?' class="fl"':''}></i>${esc(x.n)}</button>`).join('')}</div><div class="obw${om?' m':''}"><div class="card"><img id="oi" alt="${esc(f.n)} 관찰일지 카드"></div><div class="fmw"><button class="hb" data-om aria-expanded="${om}" aria-label="${OBQ[f.t].map(q=>q[0]).join(', ')} 고르기">${ic(om?I.x:I.menu)}</button>${om?`<div class="fmp">${OBQ[f.t].map(([h,O],i)=>`<b>${h}</b><div class="fo2">${O.map((o,j)=>`<button class="btn${r.c[i]===j?' on':''}" data-oq="${i}" data-oj="${j}">${o}</button>`).join('')}</div>`).join('')}</div>`:OBQ[f.t].map(([h,O],i)=>`<small>${h}<br><b>${r.c[i]>=0&&r.c[i]!==null?O[r.c[i]]:'고르기'}</b></small>`).join('')}</div></div><label class="field"><span>내가 본 모습</span><textarea id="o-see" rows="2" maxlength="90" placeholder="무엇을 하고 있었나요? 어떻게 생겼나요?">${esc(r.see)}</textarea></label><label class="field"><span>더 알고 싶은 것</span><textarea id="o-ask" rows="2" maxlength="60" placeholder="${esc(g?g.q:'궁금한 점을 적어 보세요')}">${esc(r.ask)}</textarea></label><div class="two"><label class="field"><span>이름</span><input id="o-who" maxlength="16" value="${esc(v.who)}"></label><label class="field"><span>찾은 곳</span><input id="o-place" maxlength="20" value="${esc(v.place)}"></label></div>${aiBtn()}<div class="wrap last2"><button class="btn main" id="os">이 카드 저장</button>${L.length>1?`<button class="btn" id="oa">${Math.min(12,L.length)}장 모아서 저장</button>`:''}</div>`);
    make();const b=document.querySelector('.obl [aria-pressed=true]');if(b)b.parentNode.scrollLeft=b.offsetLeft-120;
    $('#sheet').oninput=e=>{const k=e.target.id;if(!k.startsWith('o-'))return;const q=k.slice(2);if(q==='see'||q==='ask')rec()[q]=e.target.value;else v[q]=e.target.value;keepR();clearTimeout(t);t=setTimeout(make,250)};
    $('#sheet').onclick=async e=>{const q=s=>e.target.closest(s);let b;if(b=q('[data-ob]')){f=L.find(x=>x.id===b.dataset.ob);return draw()}
      if(b=q('[data-oq]')){const i=+b.dataset.oq,j=+b.dataset.oj,c=rec().c;c[i]=c[i]===j?null:j;b.parentNode.querySelectorAll('button').forEach((x,n)=>x.classList.toggle('on',n===c[i]));keepR();return make()}
      if(q('[data-om]')){om=!om;const y=$('#sheet').scrollTop;draw();$('#sheet').scrollTop=y;return}
      if(b=q('[data-ai]')){const r=rec();return tidy(b,`관찰한 것: ${f.n}(${OBK[f.t]}). 고른 항목: ${OBQ[f.t].map(([h,O],i)=>r.c[i]>=0&&r.c[i]!==null?h+' '+O[r.c[i]]:'').filter(Boolean).join(', ')||'없음'}.`,[['see','내가 본 모습',85,r.see],['ask','더 알고 싶은 것',55,r.ask]],T=>{for(const k in T){r[k]=T[k];$('#o-'+k).value=T[k]}keepR();make()},[{n:f.n,k:OBK[f.t]}])}
      if(q('#os')){clearTimeout(t);await make();return give(C,`관찰일지카드-${f.n}-${Date.now()}.jpg`)}
      if(b=q('#oa')){b.disabled=true;const A=L.slice(0,12),n=A.length<5?2:3,k=document.createElement('canvas'),w=620,h=850;k.width=n*(w+24)+24;k.height=Math.ceil(A.length/n)*(h+24)+24;const g=k.getContext('2d');g.fillStyle='#efeae1';g.fillRect(0,0,k.width,k.height);g.imageSmoothingQuality='high';for(let i=0;i<A.length;i++)g.drawImage(await obDraw(A[i],R[A[i].id]||{},v,scene),24+(i%n)*(w+24),24+(i/n|0)*(h+24),w,h);await give(k,`관찰일지카드-모음-${Date.now()}.jpg`);b.disabled=false}}};
  draw()}
