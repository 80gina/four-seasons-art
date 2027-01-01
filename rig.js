/* 팔다리 자리: 앱이 짐작한 목, 팔, 다리 자리를 그림 위에서 손으로 고친다.
   값 {n 목 높이, a [팔이 붙는 너비, 높이] 또는 0, l [다리가 갈라지는 곳, 높이] 또는 0}. 몸 크기를 1로 본 자리다 */
window.Rig=(function(){
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),num=Number.isFinite;
function clean(r){if(!r||typeof r!=='object'||!num(r.n))return null;const two=p=>Array.isArray(p)&&num(p[0])&&num(p[1])?[cl(p[0],-1.5,1.5),cl(p[1],0,1.5)]:0;return{n:cl(r.n,.05,1.5),a:two(r.a),l:two(r.l)}}
const from=S=>({n:S.neck,a:S.arm?[S.tor,S.sh]:0,l:S.legs?[S.split,S.hip]:0});
/* 몸 읽은 값에 덮어쓴다. 다리가 없으면 아래쪽이 휘지 않게 자리를 몸 밖에 둔다 */
function on(S,r){S.r0=S.r0||{neck:S.neck,arm:S.arm,tor:S.tor,sh:S.sh,legs:S.legs,split:S.split,hip:S.hip};r=clean(r);Object.assign(S,S.r0);if(!r)return null;S.neck=r.n;S.arm=!!r.a;if(r.a){S.tor=Math.max(.03,Math.abs(r.a[0]));S.sh=r.a[1]}S.legs=!!r.l;if(r.l){S.split=r.l[0];S.hip=r.l[1]}else S.hip=-1;return r}
const wear=(c,r)=>{c.rig=on(c.S,r);const U=c.U,S=c.S;U.neck.value=S.neck;U.tor.value=S.arm?S.tor:9;U.sh.value=S.sh;U.split.value=S.split;U.hip.value=S.hip;c.tip=null};
/* 그리는 화면. api: {room, fit, move 한 걸음 움직이기, end 돌아가기} */
const P=[['l','다리','다리가 갈라지는 곳으로 점을 옮겨요','walk'],['a','팔과 날개','점을 팔이나 날개가 몸에 붙는 곳으로 옮겨요','wave'],['n','목','목이 돌아갈 높이로 선을 옮겨요','look']];
function page(c,api){const was=c.rig||null,S=c.S,W=900,AH=840,H=1180;let v=clean(c.rig)||from(S),part='l',raf=0,last=performance.now(),hold=null,live=true;const E=api.room('팔다리 자리');
  E.querySelector('.mkc2').innerHTML=`<canvas width="${W}" height="${H}" aria-label="목, 팔, 다리 자리 정하기. 위에서 점을 끌면 아래에서 움직여요"></canvas>`;const cv=E.querySelector('canvas'),g=cv.getContext('2d'),art=c.art,z=Math.min(W*.8/art.width,AH*.84/art.height),ox=(W-art.width*z)/2,oy=(AH-art.height*z)/2,px=X=>ox+((X/S.S+S.cx-4)/S.k)*z,py=Y=>oy+((S.y1-Y/S.S-4)/S.k)*z,ux=x=>(((x-ox)/z)*S.k+4-S.cx)*S.S,uy=y=>(S.y1-((y-oy)/z)*S.k-4)*S.S;
  const dot=(x,y,on)=>{g.beginPath();g.arc(x,y,on?27:17,0,7);g.fillStyle=on?'#6b2438':'#fffdf8';g.fill();g.lineWidth=7;g.strokeStyle=on?'#fffdf8':'#6b2438';g.stroke()},line=(a,b,d)=>{for(const[w,k]of[[13,'#fffdf8'],[6,'#6b2438']]){g.lineWidth=w;g.strokeStyle=k;g.setLineDash(d||[]);g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()}g.setLineDash([])};
  function paint(){g.fillStyle='#fffdf8';g.fillRect(0,0,W,AH);g.fillStyle='#e9efdf';g.fillRect(0,AH,W,H-AH);g.fillStyle='#cfdabb';g.beginPath();g.ellipse(W/2,H-34,210,22,0,0,7);g.fill();g.imageSmoothingQuality='high';g.globalAlpha=.9;g.drawImage(art,ox,oy,art.width*z,art.height*z);g.globalAlpha=1;g.lineCap='round';const l=px(S.left)-20,r=px(S.right)+20,on=k=>part===k;
    g.globalAlpha=on('n')?1:.45;line([l,py(v.n)],[r,py(v.n)],[2,20]);dot(r,py(v.n),on('n'));if(v.a){g.globalAlpha=on('a')?1:.45;for(const s of[-1,1]){const x=px(s*Math.abs(v.a[0])),y=py(v.a[1]);line([x,y],[x+s*70,y+46]);dot(x,y,on('a'))}}
    if(v.l){g.globalAlpha=on('l')?1:.45;const x=px(v.l[0]),y=py(v.l[1]);line([x,y],[x-46,y+74]);line([x,y],[x+46,y+74]);dot(x,y,on('l'))}g.globalAlpha=1;
    const u=300/Math.max(.9,S.top),d=u*1.9;g.drawImage(c.draw(),W/2-d/2,H-36-c.jy*u-d*(1.5/1.9),d,d)}
  const face=()=>{const d=P.find(p=>p[0]===part),has=part==='n'||!!v[part];E.querySelector('.mkb2').innerHTML=`<div class="rw" role="group" aria-label="고칠 곳">${P.map(([k,n])=>`<button data-rp="${k}" aria-pressed="${k===part}">${n}</button>`).join('')}</div><p class="tip2">${has?d[2]:`이 친구는 ${part==='l'?'다리':'팔과 날개'}가 없어요`}</p><div class="tw">${part==='n'?'':`<button class="btn" data-rn>${has?(part==='l'?'다리 없음':'팔 없음'):(part==='l'?'다리 있음':'팔 있음')}</button>`}<button class="btn" data-r0>처음 짐작으로</button></div><button class="btn go" data-rk style="min-height:54px;font-size:18px;justify-content:center">이대로 살려 내기</button>`;api.fit(cv,W/H)};
  const act=()=>{c.do=P.find(p=>p[0]===part)[3];c.to=null;c.end0=1e12;api.start(c)},set=()=>wear(c,v);
  function loop(){if(!live||!cv.isConnected)return;raf=requestAnimationFrame(loop);const n=performance.now(),d=Math.min(.05,(n-last)/1000);last=n;c.end0=1e12;c.face=c.do==='walk'?.5:0;api.move(c,d);paint()}
  const at=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]};
  cv.onpointerdown=e=>{const p=at(e);if(p[1]>AH)return;const near=[['n',Math.min(Math.abs(p[1]-py(v.n))+30,Math.hypot(p[0]-px(S.right)-20,p[1]-py(v.n)))],...(v.a?[['a',Math.min(...[-1,1].map(s=>Math.hypot(p[0]-px(s*Math.abs(v.a[0])),p[1]-py(v.a[1]))))]]:[]),...(v.l?[['l',Math.hypot(p[0]-px(v.l[0]),p[1]-py(v.l[1]))]]:[])].sort((a,b)=>a[1]-b[1])[0];if(near[1]<62&&near[0]!==part){part=near[0];act();face()}if(part!=='n'&&!v[part])return;hold=e.pointerId;try{cv.setPointerCapture(hold)}catch(_){}to(p)};
  const to=p=>{const x=ux(p[0]),y=cl(uy(p[1]),0,S.top);if(part==='n')v.n=cl(y,.1,S.top);else if(part==='a')v.a=[cl(Math.abs(x),.03,S.right),Math.min(y,S.top)];else v.l=[cl(x,S.left,S.right),cl(y,.03,S.top*.8)];set()};
  cv.onpointermove=e=>{if(e.pointerId===hold)to(at(e))};cv.onpointerup=cv.onpointercancel=()=>hold=null;
  const quit=ok=>{live=false;cancelAnimationFrame(raf);if(!ok)wear(c,was);api.end(ok)};
  E.oninput=E.onkeydown=null;E.onclick=e=>{const h=s=>e.target.closest(s);let b;if(h('[data-q]'))return quit(false);if(b=h('[data-rp]')){part=b.dataset.rp;act();return face()}if(h('[data-rn]')){v[part]=v[part]?0:part==='l'?[0,S.top*.25]:[S.right*.55,Math.min(v.n*.9,S.top*.6)];set();return face()}if(h('[data-r0]')){Object.assign(S,S.r0||{});v=from(S);set();return face()}if(h('[data-rk]'))quit(true)};
  set();act();face();loop()}
return{clean,on,wear,page,from}})();
