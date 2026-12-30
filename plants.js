/* 식물 만들기: 종류마다 다른 줄기, 잎맥, 잎 모양, 봉오리와 나무 여섯 가지의 생김새 */
(function(){
const T=THREE,PI=Math.PI,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
const tex=c=>{const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;return t};
const lin=c=>new T.Color(c).convertSRGBToLinear(),std=o=>new T.MeshStandardMaterial({roughness:.75,metalness:0,...o});
const sph=new T.SphereGeometry(1,14,10),mats={},shared=new Set([sph]);
const mat=(c,r=.8)=>mats[c+r]||(mats[c+r]=std({color:lin(c),roughness:r}));

/* 여러 조각을 한 덩어리로 묶어 빨리 그린다. 무늬 없는 조각은 색을 점마다 담아 하나로 합친다. */
const small=new T.SphereGeometry(1,7,5);shared.add(small);
const vcol=std({vertexColors:true,side:T.DoubleSide,roughness:.7}),_n=new T.Matrix3(),_v=V();
function fuse(g){g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),B=new Map();
  g.traverse(m=>{if(!m.isMesh)return;const k=m.material.map?m.material:vcol;if(!B.has(k))B.set(k,[]);B.get(k).push(m)});
  const out=new T.Group();B.forEach((L,M)=>{let nv=0,ni=0;L.forEach(m=>{nv+=m.geometry.attributes.position.count;ni+=m.geometry.index.count});const P=new Float32Array(nv*3),N=new Float32Array(nv*3),U=M===vcol?null:new Float32Array(nv*2),C=M===vcol?new Float32Array(nv*3):null,I=nv>65535?new Uint32Array(ni):new Uint16Array(ni),J=new Float32Array(nv);let v=0,q=0,gi=0;/* 수술처럼 아주 작은 조각은 한 번호로 묶어 선이 뭉치지 않게 한다 */const rad=L.map(m=>{const ge=m.geometry;if(!ge.boundingSphere)ge.computeBoundingSphere();return ge.boundingSphere.radius*inv.clone().multiply(m.matrixWorld).getMaxScaleOnAxis()}),big=Math.max(...rad)*.24;
    L.forEach((m,mi)=>{const x=inv.clone().multiply(m.matrixWorld),ge=m.geometry,p=ge.attributes.position,n=ge.attributes.normal,uv=ge.attributes.uv,co=ge.attributes.color,c=m.material.color,ix=ge.index,flip=x.determinant()<0;gi++;J.fill(rad[mi]<big&&L.length>3?900:gi,v,v+p.count);_n.getNormalMatrix(x);
      for(let i=0;i<p.count;i++){const j=(v+i)*3;_v.fromBufferAttribute(p,i).applyMatrix4(x);P[j]=_v.x;P[j+1]=_v.y;P[j+2]=_v.z;_v.fromBufferAttribute(n,i).applyMatrix3(_n).normalize();N[j]=_v.x;N[j+1]=_v.y;N[j+2]=_v.z;if(U){U[(v+i)*2]=uv.getX(i);U[(v+i)*2+1]=uv.getY(i)}if(C){C[j]=co?co.getX(i):c.r;C[j+1]=co?co.getY(i):c.g;C[j+2]=co?co.getZ(i):c.b}}
      for(let i=0;i<ix.count;i+=3){I[q++]=v+ix.getX(i);I[q++]=v+ix.getX(flip?i+2:i+1);I[q++]=v+ix.getX(flip?i+1:i+2)}v+=p.count;if(!shared.has(ge))ge.dispose()});
    const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(P,3));G.setAttribute('normal',new T.BufferAttribute(N,3));if(U)G.setAttribute('uv',new T.BufferAttribute(U,2));if(C)G.setAttribute('color',new T.BufferAttribute(C,3));G.setAttribute('gid',new T.BufferAttribute(J,1));G.setIndex(new T.BufferAttribute(I,1));out.add(new T.Mesh(G,M))});return out}

/* ---------- 잎 ---------- */
const leafT={};
function leafTex(k){
  if(leafT[k])return leafT[k];const wide=['palm','maple','ginkgo','needle','pinn','tri','scale'].includes(k),W=wide?512:256,[c,g]=cv(W,512),r=rng(7);g.translate(W/2,508);g.lineCap=g.lineJoin='round';
  const vein=(pts,w,a)=>{for(const[dx,col]of[[2.5,`rgba(0,0,0,${a*.35})`],[0,`rgba(255,255,255,${a})`]]){g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(pts[0]+dx,pts[1]);g.quadraticCurveTo(pts[2]+dx,pts[3],pts[4]+dx,pts[5]);g.stroke()}};
  const paint=()=>{const q=g.createLinearGradient(-W/2,0,W/2,0);q.addColorStop(0,'#c2c2c2');q.addColorStop(.48,'#e8e8e8');q.addColorStop(.52,'#b6b6b6');q.addColorStop(1,'#dedede');g.fillStyle=q;g.fill();g.save();g.clip();for(let i=0;i<700;i++){g.fillStyle=r()>.5?'rgba(255,255,255,.07)':'rgba(0,0,0,.05)';g.beginPath();g.arc((r()-.5)*W,-r()*512,2+r()*9,0,7);g.fill()}};
  if(k==='feather'){g.strokeStyle='#fff';const th=(x,y,a,l,w)=>{g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.sin(a)*l*.5+Math.sign(a)*4,y-Math.cos(a)*l*.4,x+Math.sin(a)*l,y-Math.cos(a)*l);g.stroke()};th(0,0,.001,490,13);
    for(let i=1;i<13;i++){const y=-i*37,l=118*Math.sin(PI*Math.min(1,.25+i/16));for(const s of[-1,1]){th(0,y,s*.85,l,10);for(let j=1;j<4;j++){const f=j/4;th(s*Math.sin(.85)*l*f,y-Math.cos(.85)*l*f,s*.25,l*.32*(1.1-f),8);th(s*Math.sin(.85)*l*f,y-Math.cos(.85)*l*f,s*1.5,l*.28*(1.1-f),8)}}}}
  else if(k==='needle'){for(let i=0;i<90;i++){const a=(r()-.5)*2.7,l=300+r()*190;g.strokeStyle=r()>.4?'#e9e9e9':'#9c9c9c';g.lineWidth=5+r()*3;g.beginPath();g.moveTo((r()-.5)*24,-r()*40);g.quadraticCurveTo(Math.sin(a)*l*.5,-Math.cos(a)*l*.55,Math.sin(a)*l*.52,-Math.cos(a)*l*.98);g.stroke()}}
  else if(k==='ginkgo'){g.beginPath();g.moveTo(-5,0);g.lineTo(-5,-130);for(let i=0;i<=40;i++){const t=i/40,a=-1.12+2.24*t,n=Math.exp(-((t-.5)**2)/.0016)*120,R=352+Math.sin(t*34)*8-n;g.lineTo(Math.sin(a)*R*.7,-130-Math.cos(a)*R)}g.lineTo(5,-130);g.lineTo(5,0);g.closePath();paint();for(let i=0;i<34;i++){const a=-1.1+2.2*i/33;vein([0,-120,Math.sin(a)*90,-200-Math.cos(a)*30,Math.sin(a)*262,-130-Math.cos(a)*365],2,.4)}g.restore()}
  else if(k==='palm'||k==='maple'){const L=k==='palm'?[[-1.75,.5],[-.85,.8],[0,1],[.85,.8],[1.75,.5]]:[[-2,.42],[-1.35,.72],[-.68,.93],[0,1],[.68,.93],[1.35,.72],[2,.42]],by=k==='palm'?-150:-140,R=k==='palm'?330:350,sn=k==='palm'?.5:.36,wd=k==='palm'?.3:.17,P=(a,q)=>[Math.sin(a)*q*R*.72,by-Math.cos(a)*q*R];
    g.beginPath();g.moveTo(-4,0);g.lineTo(-4,by+30);L.forEach(([a,l],i)=>{const t=P(a,l),b1=P(a-wd,l*.66),b2=P(a+wd,l*.66);if(i){const s=P((a+L[i-1][0])/2,sn);g.lineTo(...s)}for(const[p,q]of[[b1,t],[t,b2]]){for(let j=0;j<=6;j++){const f=j/6,z=j%2&&j<6?(k==='palm'?5:11):0,x=p[0]+(q[0]-p[0])*f,y=p[1]+(q[1]-p[1])*f,m=Math.hypot(x,y-by)||1;g.lineTo(x+x/m*z,y+(y-by)/m*z)}}});g.lineTo(4,by+30);g.lineTo(4,0);g.closePath();paint();
    L.forEach(([a,l])=>{const t=P(a,l*.95);vein([0,by,t[0]*.5,by+(t[1]-by)*.5,...t],6,.75);for(let j=2;j<6;j++)for(const s of[-1,1]){const q=P(a,l*j/6.5),e=P(a+s*.2,l*(j/6.5+.17));vein([...q,(q[0]+e[0])/2,(q[1]+e[1])/2,...e],2,.45)}});g.restore()}
  else if(k==='scale'){g.strokeStyle='#e4e4e4';const br=(x,y,a,l,w,n)=>{const X=x+Math.sin(a)*l,Y=y-Math.cos(a)*l;g.lineWidth=w;g.strokeStyle=n%2?'#dcdcdc':'#bdbdbd';g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke();if(n<3)for(let i=1;i<7;i++)for(const s of[-1,1]){const f=i/7;br(x+(X-x)*f,y+(Y-y)*f,a+s*(.62-.1*n),l*.42*(1.15-f*.7),w*.86,n+1)}};br(0,0,0,440,22,1)}
  else if(k==='pinn'||k==='tri'){/* 작은 잎이 여럿 모인 겹잎 */const E=(x,y,a,l,w)=>{const d=[Math.sin(a),-Math.cos(a)],q=[Math.cos(a),Math.sin(a)];g.moveTo(x,y);g.quadraticCurveTo(x+d[0]*l*.42+q[0]*w,y+d[1]*l*.42+q[1]*w,x+d[0]*l,y+d[1]*l);g.quadraticCurveTo(x+d[0]*l*.42-q[0]*w,y+d[1]*l*.42-q[1]*w,x,y)},P=k==='tri'?[[0,-190,0,300,150],[0,-185,-1.25,230,120],[0,-185,1.25,230,120]]:[[0,-395,0,105,62]];if(k==='pinn')for(let i=0;i<6;i++)for(const s of[-1,1])P.push([0,-70-i*62,s*1.12,205-Math.abs(i-2.5)*14,56]);
    g.beginPath();P.forEach(q=>E(...q));paint();P.forEach(([x,y,a,l])=>vein([x,y,x+Math.sin(a)*l*.5,y-Math.cos(a)*l*.5,x+Math.sin(a)*l*.94,y-Math.cos(a)*l*.94],4,.6));g.restore();g.strokeStyle='#cfcfcf';g.lineWidth=9;g.beginPath();g.moveTo(0,0);g.lineTo(0,k==='tri'?-190:-400);g.stroke()}
  else{const half={heart:t=>116*Math.pow(Math.sin(PI*Math.pow(t,.46)),.72),lance:t=>46*Math.pow(Math.sin(PI*Math.pow(t,.8)),.9),lobe:t=>t>.93?0:112*Math.pow(Math.sin(PI*Math.pow(t*.93,.62)),.62),obo:t=>94*Math.pow(Math.sin(PI*Math.pow(t,1.25)),.75),ovate:t=>100*Math.pow(Math.sin(PI*Math.pow(t,.62)),.85),cherry:t=>86*Math.pow(Math.sin(PI*Math.pow(t,.82)),.85)*(t>.86?.86:1)}[k],saw=k==='ovate'?.1:k==='cherry'?.05:0,N=k==='ovate'?44:72;
    const edge=s=>{for(let i=0;i<=N;i++){const t=s>0?i/N:1-i/N;g.lineTo(s*half(t)*(1+saw*((i%2)?1:-.4)),-t*500)}};g.beginPath();g.moveTo(0,0);edge(1);if(k==='lobe')g.lineTo(0,-365);edge(-1);g.closePath();paint();
    if(k==='lobe')for(let i=-4;i<=4;i++)vein([0,-8,i*30,-190,i*25+Math.sign(i)*8,-445+Math.abs(i)*22],i?3:5,.6);
    else{vein([0,0,2,-250,0,-490],7,.85);const n=k==='lance'?16:11;for(let i=1;i<n;i++)for(const s of[-1,1]){const y=-i*480/n,w=half(i/n)*1.02;vein([0,y,s*w*.6,y-w*.3,s*w,y-w*.75],2.6,.55);if(k!=='lance')for(let j=1;j<4;j++){const x=s*w*j/4;vein([x,y-w*.16*j,x+s*6,y-w*.16*j-16,x+s*2,y-w*.16*j-34],1.1,.3)}}}g.restore()}
  return leafT[k]=tex(c)}
const bend=(w,h,cup,arc)=>{const g=new T.PlaneGeometry(w,h,6,12),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i)+h/2,t=y/h;p.setXYZ(i,x,y*(1-.12*arc*t),Math.abs(x)*cup-h*arc*t*t+Math.sin(t*9+x*4)*.012)}g.computeVertexNormals();shared.add(g);return g};
const LG={feather:bend(.62,1.15,.1,.35),lance:bend(.46,1,.35,.5),ovate:bend(.78,1,.3,.3),lobe:bend(.8,.8,.22,.2),palm:bend(1.15,1.05,.16,.22),obo:bend(.62,1,.25,.3),cherry:bend(.6,1,.28,.35),maple:bend(1.1,1,.14,.25),ginkgo:bend(1,.95,.12,.15),needle:bend(1,.95,.05,.1),heart:bend(.92,1,.26,.3),pinn:bend(.95,1.1,.12,.45),tri:bend(1.05,1,.16,.3),scale:bend(.95,1,.08,.25)};
function leafMat(k,c){const id='L'+k+c;return mats[id]||(mats[id]=std({map:leafTex(k),bumpMap:leafTex(k),bumpScale:.012,color:lin(c),alphaTest:k==='feather'||k==='needle'||k==='scale'?.18:.42,side:T.DoubleSide,alphaToCoverage:true,roughness:.6}))}
const leaf=(k,c,s)=>{const m=new T.Mesh(LG[k],leafMat(k,c));m.scale.setScalar(s);return m};

/* ---------- 민화처럼: 사진의 색을 고르게 펴고 꽃잎과 잎맥을 먹선으로 딴다 ---------- */
function blur(a,w,h,r){const t=new Float32Array(a.length),o=new Float32Array(a.length),n=2*r+1;for(let y=0;y<h;y++){let s=0;for(let x=-r;x<=r;x++)s+=a[y*w+Math.max(0,Math.min(w-1,x))];for(let x=0;x<w;x++){t[y*w+x]=s/n;s+=a[y*w+Math.min(w-1,x+r+1)]-a[y*w+Math.max(0,x-r)]}}
  for(let x=0;x<w;x++){let s=0;for(let y=-r;y<=r;y++)s+=t[Math.max(0,Math.min(h-1,y))*w+x];for(let y=0;y<h;y++){o[y*w+x]=s/n;s+=t[Math.min(h-1,y+r+1)*w+x]-t[Math.max(0,y-r)*w+x]}}return o}
function folk(im){const z=Math.min(1,560/Math.max(im.width,im.height)),w=Math.max(8,im.width*z|0),h=Math.max(8,im.height*z|0),[c,g]=cv(w,h);g.drawImage(im,0,0,w,h);const D=g.getImageData(0,0,w,h),d=D.data,N=w*h,A=new Float32Array(N),ch=[0,1,2].map(()=>new Float32Array(N));for(let i=0;i<N;i++){const a=A[i]=d[i*4+3]/255;for(let k=0;k<3;k++)ch[k][i]=d[i*4+k]/255*a}
  const u=Math.max(1,Math.round(Math.max(w,h)/280)),wb=r=>{const a=blur(blur(A,w,h,r),w,h,r);return q=>{const o=blur(blur(q,w,h,r),w,h,r);for(let i=0;i<N;i++)o[i]/=Math.max(.02,a[i]);return o}},s1=wb(u),s2=wb(u*3),s3=wb(u*2),L=new Float32Array(N);for(let i=0;i<N;i++)L[i]=ch[0][i]*.35+ch[1][i]*.5+ch[2][i]*.15;const a1=s1(L),a2=s2(L),C=ch.map(s3);
  for(let i=0;i<N;i++){if(!A[i])continue;let r=C[0][i],G=C[1][i],b=C[2][i];const y=r*.35+G*.5+b*.15,k=1.34;r=y+(r-y)*k;G=y+(G-y)*k;b=y+(b-y)*k;const l=1+(a1[i]-a2[i])*1.4,e=Math.max(0,Math.min(1,(a2[i]-a1[i]-.011)*30))*.86;r=r*l*1.05+.02;G=G*l*1.05+.02;b=b*l*1.05+.01;d[i*4]=255*(r*(1-e)+.2*e);d[i*4+1]=255*(G*(1-e)+.08*e);d[i*4+2]=255*(b*(1-e)+.07*e)}g.putImageData(D,0,0);return c}
const FK={};let folkOn=false;function folkTex(src,ready){if(FK[src])return FK[src];const t=FK[src]=new T.Texture(),im=new Image();t.encoding=T.sRGBEncoding;t.anisotropy=8;im.onload=()=>{t.image=folk(im);t.needsUpdate=true;ready&&ready()};im.src=src;return t}

/* 찍은 잎: 사진을 그대로 휘어진 잎으로 만든다 (아래쪽이 잎자루) */
const PL={},LT=new T.TextureLoader();let onTex=()=>{};
const SEASON_TINT=['#efffd0','#ffffff','#e9f3df','#fff0c8','#ffb676','#c79a78'];
/* 가을에 주운 잎도 봄과 여름에는 푸르다: 붉고 노란 잎은 푸른 빛으로 바꿔 쓴다 */
const GT={},TONE={},GREEN={};function greenTex(src){if(GT[src])return GT[src];const t=GT[src]=new T.Texture(),im=new Image();im.onload=()=>{const z=Math.min(1,512/Math.max(im.width,im.height)),[c,g]=cv(Math.max(2,im.width*z|0),Math.max(2,im.height*z|0));g.drawImage(im,0,0,c.width,c.height);const d=g.getImageData(0,0,c.width,c.height),q=d.data;let R=0,G=0,n=0;for(let i=0;i<q.length;i+=4)if(q[i+3]>128){R+=q[i];G+=q[i+1];n++}TONE[src]=R>G*1.04?'fall':'green';
    if(TONE[src]==='fall'){const L0=(R*.45+G*.55)/Math.max(1,n);for(let i=0;i<q.length;i+=4){const l=Math.min(1.9,(q[i]*.45+q[i+1]*.55)/L0);q[i]=78*l;q[i+1]=126*l;q[i+2]=56*l}g.putImageData(d,0,0);GREEN[src]=c.toDataURL()}t.image=c;t.needsUpdate=true;onTex()};im.src=src;return t}
const leafReady=(m,s)=>(s>2||m.ever||(greenTex(m.src),!!TONE[m.src]))&&!!photoLeaf(m,1,s).material.map.image;
function photoLeaf(m,s=1,season=1){if(m.ever)season=1;const a=m.ar||.7,id=m.src.length+m.id+season+(folkOn?'F'+(season<=2?TONE[m.src]||'':''):'');let q=PL[id];if(!q){const t=folkOn?folkTex(season<=2&&!m.ever&&(greenTex(m.src),GREEN[m.src])||m.src,()=>onTex()):season<=2&&!m.ever?greenTex(m.src):LT.load(m.src,()=>onTex());t.encoding=T.sRGBEncoding;t.anisotropy=4;const g=bend(a>1?1:a,a>1?1/a:1,.12,.22);shared.add(g);q=PL[id]={g,m:std({map:t,color:lin(SEASON_TINT[Math.min(5,season)]),alphaTest:.45,side:T.DoubleSide,alphaToCoverage:true,roughness:.7})}}const x=new T.Mesh(q.g,q.m);x.scale.setScalar(s);return x}

/* ---------- 굵기가 변하는 관 ---------- */
function tube(curve,n,rad,sides,vs=1,wob=0,rib=0){
  const F=curve.computeFrenetFrames(n,false),pos=[],nor=[],uv=[],ix=[],len=curve.getLength(),p=V(),q=V();
  for(let i=0;i<=n;i++){const t=i/n;curve.getPointAt(t,p);const r=rad(t);for(let j=0;j<=sides;j++){const a=j/sides*PI*2;q.copy(F.normals[i]).multiplyScalar(Math.cos(a)).addScaledVector(F.binormals[i],Math.sin(a));const w=r*(1+wob*Math.sin(a*3+t*9)*.5+wob*Math.sin(a*7+t*4)*.4+(j%2?rib:0));pos.push(p.x+q.x*w,p.y+q.y*w,p.z+q.z*w);nor.push(q.x,q.y,q.z);uv.push(j/sides,t*len*vs)}}
  for(let i=0;i<n;i++)for(let j=0;j<sides;j++){const a=i*(sides+1)+j,b=a+sides+1;ix.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);return g}
let sMap;function stemMat(c,hair){if(!sMap){const[k,g]=cv(64,256),r=rng(3);g.fillStyle='#d8d8d8';g.fillRect(0,0,64,256);for(let i=0;i<260;i++){g.fillStyle=r()>.5?'rgba(255,255,255,.2)':'rgba(60,40,20,.13)';g.fillRect(r()*64,r()*256,1+r()*2,10+r()*50)}sMap=tex(k);sMap.wrapS=sMap.wrapT=T.RepeatWrapping}const id='S'+c;return mats[id]||(mats[id]=std({map:sMap,color:lin(c),roughness:.6}))}

/* ---------- 꽃줄기: 식물마다 다른 짜임 ---------- */
// pair: 마주나기 / 아니면 어긋나기, pet: 잎자루 길이, rib: 줄기의 모난 정도
const LOOKS={
 feather:{leaf:'feather',lc:'#5d8a45',stem:'#7a9a50',rad:.025,n:3,pair:1,sz:.82,bud:'daisy',rib:.12,tilt:.6},
 lance:{leaf:'lance',lc:'#437a3a',stem:'#6f9148',rad:.024,n:5,pair:1,sz:.6,bud:'round',tilt:.1,pet:.05},
 lobe:{leaf:'lobe',lc:'#649a45',stem:'#87805a',rad:.031,n:7,sz:.46,bud:'slim',tilt:.35,pet:.16},
 ovate:{leaf:'ovate',lc:'#2f6b30',stem:'#7b7450',rad:.036,n:6,sz:.6,bud:'spiral',tilt:.45,pet:.15},
 palm:{leaf:'palm',lc:'#4f8240',stem:'#829a55',rad:.047,n:4,sz:.72,bud:'cone',tilt:.35,pet:.34,rib:.05},
 bare:{leaf:null,stem:'#93a763',rad:.05,n:0},
 mine:{leaf:'ovate',lc:'#4c7f3c',stem:'#6b8d49',rad:.033,n:6,sz:.55,bud:'round',tilt:.45,pet:.1}};
function budOf(kind,col,g,at,dir,s=1){ // 봉오리도 종류마다 다르게
  const b=new T.Group(),G='#6f9450',add=(ge,m,x,y,z,sx,sy,sz)=>{const q=new T.Mesh(ge,m);q.position.set(x,y,z);q.scale.set(sx,sy,sz);b.add(q);return q},br=(n,len,r,out,y0=0)=>{for(let i=0;i<n;i++){const a=i/n*6.28,q=add(sph,mat(G),Math.cos(a)*r,y0+len*.4,Math.sin(a)*r,.011,len*.5,.011);q.rotation.set(Math.sin(a)*out,0,-Math.cos(a)*out)}};
  if(kind==='daisy'){add(sph,mat(G),0,.02,0,.052,.034,.052);add(sph,mat(col,.55),0,.05,0,.043,.036,.043);br(8,.09,.058,.9)}
  else if(kind==='spiral'){add(sph,mat(G),0,.02,0,.05,.05,.05);add(sph,mat(col,.5),0,.12,0,.046,.12,.046);const h=[];for(let i=0;i<26;i++){const t=i/25,q=.047*Math.sin(PI*(.1+t*.86));h.push(V(Math.cos(t*8)*q,.01+t*.225,Math.sin(t*8)*q))}b.add(new T.Mesh(tube(new T.CatmullRomCurve3(h),26,()=>.008,5),mat('#d9a24a',.5)));br(6,.1,.055,.35)}
  else if(kind==='slim'){add(sph,mat(G),0,.02,0,.026,.045,.026);add(sph,mat(col,.5),0,.1,0,.029,.1,.029)}
  else if(kind==='cone'){add(sph,mat(G),0,.03,0,.05,.055,.05);const q=add(new T.ConeGeometry(1,1,12),mat(col,.5),0,.12,0,.045,.17,.045);q.castShadow=false;br(9,.13,.05,.5)}
  else{add(sph,mat(G),0,.01,0,.045,.036,.045);add(sph,mat(col,.5),0,.05,0,.043,.053,.043)}
  b.position.copy(at);b.quaternion.setFromUnitVectors(V(0,1,0),dir.clone().normalize());b.scale.setScalar(s*1.15);g.add(b)}
function dress(out,curve,info,seed,from,to,k=1){const g=new T.Group(),PH=info.kind==='leaf'?info:null;
  const L=PH?{leaf:null,stem:'#7a8a50',rad:.022,n:0}:LOOKS[info.look]||LOOKS.mine,r=rng(seed),up=V(0,1,0),rad=L.rad*k;
  g.add(new T.Mesh(tube(curve,36,t=>rad*(1.3-.5*t),10,1.4,0,L.rib||0),stemMat(L.stem)));
  const put=(t,a)=>{const p=curve.getPointAt(t),d=curve.getTangentAt(t),o=V(Math.cos(a),0,Math.sin(a)*.8).addScaledVector(d,L.tilt).normalize(),s=L.sz*(1.1-.45*(t-from)/(to-from))*(.85+r()*.3)*Math.sqrt(k);let base=p;
    if(L.pet){base=p.clone().addScaledVector(o,L.pet*s*1.6).add(V(0,.05*s,0));g.add(new T.Mesh(tube(new T.QuadraticBezierCurve3(p,p.clone().lerp(base,.5).add(V(0,.04,0)),base),6,()=>rad*.36,6),stemMat(L.stem)))}
    const m=PH?photoLeaf(PH,s):leaf(L.leaf,L.lc,s),z=V().crossVectors(o,V().crossVectors(up,o)).normalize(),x=V().crossVectors(o,z).normalize();m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,o,V().crossVectors(x,o)));m.position.copy(base);g.add(m)};
  for(let i=0;i<L.n;i++){const t=from+(to-from)*(i+.35+r()*.3)/L.n;if(L.pair){const a=i*1.57+.4+r()*.3;put(t,a);put(t+.004,a+PI)}else put(t,i*2.4+r()*.6)}
  if(L.bud){const n=1+(r()>.45?1:0);for(let i=0;i<n;i++){const t=.6+r()*.2,p=curve.getPointAt(t),a=r()*6.28,e=p.clone().add(V(Math.cos(a)*.25,.24+r()*.14,Math.sin(a)*.2)),c=new T.QuadraticBezierCurve3(p,p.clone().lerp(e,.5).add(V(Math.cos(a)*.07,-.03,0)),e);g.add(new T.Mesh(tube(c,8,()=>rad*.42,6),stemMat(L.stem)));budOf(L.bud,info.bud||'#e7c9d6',g,e,c.getTangentAt(1),.9+r()*.35)}}
  out.add(fuse(g))}

/* ---------- 나무 ---------- */
const SHR={form:'open',trunk:.26,rad:.07,n:9,spread:.9,up:.62,crook:.2,l:[.62,.42,.3],twig:.009,fruit:[-1]};
const TREES={
 hydrangea:{...SHR,seed:71,leaf:'ovate',ls:.4,lc:['#a9cf69','#6fa851','#4d8743','#a8a04a','#b98f45','#98734d'],bloom:'hydrangea'},
 gardenia:{...SHR,seed:88,leaf:'obo',ls:.34,lc:Array(6).fill('#2f6a35'),bloom:'gardenia',green:1},
 cherry:{form:'open',trunk:1.7,rad:.27,n:6,spread:1.15,up:.12,crook:.12,l:[1.75,1.05,.72],seed:23,twig:.013,leaf:'cherry',ls:.52,lc:['#b0c667','#6fae4c','#3f7f3c','#a9963e','#cf5f2c','#9a6a48'],bloom:'cherry',fruit:[1,'#7c1630',.07]},
 plum:{form:'open',x:-.6,trunk:1.2,rad:.25,n:5,spread:1.1,up:.12,crook:.62,l:[1.45,1.0,.95],seed:41,twig:.016,leaf:'cherry',ls:.4,lc:['#a9cf69','#74ad4e','#4c8440','#b5a43f','#c98f35','#98734d'],bloom:'plum',fruit:[1,'#93ad45',.1]},
 magnolia:{form:'open',trunk:1.15,rad:.22,n:7,spread:.72,up:.62,crook:.14,l:[1.95,1.15,.7],seed:12,twig:.024,leaf:'obo',ls:.72,lc:['#b7d077','#7db455','#4a8a43','#9f9d45','#b98a3a','#8d6a48'],bloom:'magnolia',fruit:[3,'#c4453b',.085]},
 maple:{form:'open',trunk:1.05,rad:.2,n:7,spread:1.25,up:.16,crook:.2,l:[1.6,1.1,.8],seed:77,twig:.011,leaf:'maple',ls:.5,lc:['#b9cf72','#77ad50','#4d8a43','#c08a36','#c8321f','#8f4a35'],bloom:'maple',fruit:[-1]},
 ginkgo:{form:'tall',trunk:4.7,rad:.23,n:17,spread:.9,up:.55,crook:.03,len:1.75,seed:8,twig:.018,leaf:'ginkgo',ls:.42,lc:['#b8d36e','#83b653','#5b9a48','#c9bd45','#f0be2a','#b98f3c'],bloom:'ginkgo',fruit:[3,'#e0a94a',.075]},
 pine:{form:'tall',trunk:4.2,rad:.26,n:13,spread:1.15,up:.08,crook:.42,len:1.9,seed:31,twig:.022,leaf:'needle',ls:.5,lc:Array(6).fill('#4b7742'),bloom:'pine',fruit:[2,'#7b5a3c',.11],ever:1},
 birch:{form:'tall',trunk:5,rad:.17,n:16,spread:.7,up:.6,crook:.07,len:1.35,seed:19,twig:.012,leaf:'ovate',ls:.36,lc:['#b9d873','#8dbd58','#5f9c4a','#c6c04a','#eec03c','#a98a4a'],bloom:'birch',fruit:[-1]},
 oak:{form:'open',trunk:1.35,rad:.3,n:6,spread:1.2,up:.24,crook:.3,l:[1.7,1.1,.75],seed:52,twig:.016,leaf:'obo',ls:.56,lc:['#b5c868','#7ba74c','#4a803e','#a9953f','#a8682f','#8a6239'],bloom:'oak',fruit:[3,'#9a6a35',.075]},
 azalea:{form:'open',trunk:.3,rad:.075,n:8,spread:.95,up:.5,crook:.22,l:[.75,.5,.36],seed:64,twig:.009,leaf:'obo',ls:.27,lc:['#a9cf69','#74ad4e','#4c8440','#a89a42','#c9662f','#98734d'],bloom:'azalea',fruit:[-1]}};
const shapes={};
function shape(k){ // 수종마다 실제 자라는 모양(수형)을 따른다
  if(shapes[k])return shapes[k];const S=TREES[k],r=rng(S.seed),limbs=[],nodes=[],C=S.crook;
  const line=(p,d,len,bendUp)=>{const a=[p.clone()],q=p.clone(),n=C>.3?4:2,e=d.clone();for(let i=0;i<n;i++){e.add(V((r()-.5)*C*1.7,bendUp/n+(r()-.5)*C*.7,(r()-.5)*C)).normalize();q.addScaledVector(e,len/n);a.push(q.clone())}return[new T.CatmullRomCurve3(a,false,'centripetal'),e]};
  const limb=(c,r0,r1,lv)=>limbs.push({c,r0,r1,lv}),tip=(c,e)=>{nodes.push([c.getPointAt(1),e.clone()]);nodes.push([c.getPointAt(.55),V(e.z+.3*(r()-.5),.75,-e.x).normalize()])};
  if(S.form==='cone'){/* 고깔: 곧은 줄기에 가지가 층층이 */const tr=new T.CatmullRomCurve3([V(0,.2,0),V((r()-.5)*.06,S.trunk*.5,0),V(0,.2+S.trunk,0)]);limb(tr,S.rad,.02,0);nodes.push([tr.getPointAt(1),V(0,1,0)]);for(let i=0;i<S.n;i++){const t=.1+.86*i/(S.n-1),a=i*2.4+r()*.3,L=S.len*(S.lift?Math.sin(PI*(.16+.78*t)):Math.pow(1-t,.8)+.09),d=V(Math.cos(a),S.lift?1.5:.02+t*.35,Math.sin(a)*.55).normalize(),[c,e]=line(tr.getPointAt(t),d,L,S.lift?.3:-.1);limb(c,S.rad*(1-t)*.3+.014,S.twig,2);nodes.push([c.getPointAt(1),e.clone()]);const m=Math.max(1,Math.round(L*3.4));for(let j=0;j<m;j++)nodes.push([c.getPointAt((j+.4)/m),V(e.x*.6,.6,e.z*.6+.3).normalize()])}}
  else if(S.form==='weep'){const tr=new T.CatmullRomCurve3([V(0,.2,0),V(.1,S.trunk*.55,0),V(-.04,S.trunk,0)]);limb(tr,S.rad,S.rad*.6,0);for(let i=0;i<S.n;i++){const a=i*2.4+r()*.4,b=tr.getPointAt(.72+.28*i/(S.n-1)),q=V(Math.cos(a)*S.spread,0,Math.sin(a)*S.spread*.55),L=S.l[0]*(.75+r()*.5),top=b.clone().add(q.clone().multiplyScalar(L*.55)).add(V(0,1.25+r()*.75,0)),c=new T.QuadraticBezierCurve3(b,b.clone().lerp(top,.5).add(V(0,.35,0)),top);limb(c,S.rad*.42,.035,1);
      for(let j=0;j<7;j++){const p=c.getPointAt(.38+.62*j/6),w=(r()-.5)*.9,len=Math.min(p.y-.35,S.len*(.62+r()*.5)),o=p.clone().add(q.clone().multiplyScalar(.18+r()*.4)).add(V(w*.5,.22,r()*.3)),h=new T.CatmullRomCurve3([p,o,o.clone().add(V(w*.16+q.x*.12,-len*.5,.05)),o.clone().add(V(w*.2+q.x*.14,-len,.08))]);limb(h,.022,S.twig*.6,3);for(let m=1;m<6;m++)nodes.push([h.getPointAt(m/5.02+.0),V((m%2?.7:-.7),-.8,.35).normalize()])}}}
  else if(S.form==='vine'){/* 덩굴: 버팀 나무를 감고 오른다 */const po=new T.LineCurve3(V(0,.1,0),V(0,.2+S.trunk,0));limb(po,S.rad*1.9,S.rad*1.5,0);for(let i=0;i<S.n;i++){const P=[],a0=i/S.n*6.28,tw=(i%2?1:-1)*(1.3+r()*.7),R=.2+r()*.12,H=S.trunk*(.72+r()*.34);for(let j=0;j<=9;j++){const t=j/9,a=a0+tw*t*4;P.push(V(Math.cos(a)*(R+t*.12),.12+H*t,Math.sin(a)*(R+t*.1)))}const c=new T.CatmullRomCurve3(P);limb(c,S.rad*.42,S.twig,2);for(let j=0;j<9;j++){const p=c.getPointAt(.16+.84*j/8),s=j%2?1:-1,L=.35+r()*.55,e=p.clone().add(V(s*L,.12-r()*.5,.25+r()*.2)),h=new T.QuadraticBezierCurve3(p,p.clone().lerp(e,.5).add(V(0,.22,.05)),e);limb(h,.018,S.twig*.6,3);tip(h,V(s*.6,-.2,.6).normalize())}}}
  else if(S.form==='open'){const grow=(p,d,len,rad,lv)=>{const[c,e]=line(p.clone().addScaledVector(d,-rad*.4),d,len,lv?.3+S.up*.4:.05);limb(c,rad,lv>=3?S.twig:rad*.55,lv);if(lv>=3)return tip(c,e);
      const n=lv?3:S.n;for(let i=0;i<n;i++){const last=i===n-1,a=lv?(i/n)*6.28+lv*1.3+r()*.9:i*2.4+.2+r()*.3,s=last?.22:lv?S.spread*.8:S.spread,nd=e.clone().multiplyScalar(lv?.8:.62).add(V(Math.cos(a)*s,S.up+r()*.2,Math.sin(a)*s*.55)).normalize();grow(c.getPointAt(lv?(.42+.58*(i+1)/n):(.6+.4*(i+1)/n)),nd,S.l[lv]*(.82+r()*.36),rad*(lv?.55:.5),lv+1)}};grow(V(S.x||0,.2,0),V(.04,1,0),S.trunk,S.rad,0)}
  else{const pine=S.pine||k==='pine',pts=[V(0,.2,0)];for(let i=1;i<=6;i++)pts.push(V(pine?Math.sin(i*1.15)*.3+.04*i:(r()-.5)*.05,.2+S.trunk*i/6,pine?Math.cos(i*1.7)*.12:0));const tr=new T.CatmullRomCurve3(pts);limb(tr,S.rad,.035,0);nodes.push([tr.getPointAt(1),V(0,1,0)]);
    for(let i=0;i<S.n;i++){const t=(pine?.42:.26)+(pine?.55:.7)*i/(S.n-1),a=i*2.4+r()*.4,L=S.len*(pine?1-.55*Math.pow((t-.42)/.58,2):Math.sin(PI*(.22+.74*Math.pow((t-.2)/.8,.8)))),d=V(Math.cos(a)*S.spread,S.up+(pine?-.05:0),Math.sin(a)*S.spread*.55).normalize(),p=tr.getPointAt(t),rd=S.rad*(1-t)*.42+.03,[c,e]=line(p,d,L,pine?.18:.35);limb(c,rd,S.twig,2);tip(c,e);
      for(let j=0;j<(pine?5:4);j++){const u=.32+.62*j/4,b=(j%2?1:-1),dd=e.clone().multiplyScalar(.6).add(V(-d.z*b*.8+d.x*.2,pine?.3:.45,d.x*b*.7)).normalize(),[c2,e2]=line(c.getPointAt(u),dd,L*(.42-.05*j),.2);limb(c2,rd*.45,S.twig*.7,3);tip(c2,e2)}}}
  nodes.sort((a,b)=>b[0].z-a[0].z);const vis=[];nodes.forEach(n=>{if(vis.every(v=>Math.hypot(v[0].x-n[0].x,v[0].y-n[0].y)>.27))vis.push(n)});const h=v=>((v[0].x*7.3+v[0].y*3.1)%1+1)%1;vis.sort((a,b)=>h(a)-h(b));
  return shapes[k]={limbs,nodes:vis.slice(0,S.form==='weep'||S.form==='vine'?90:60),all:nodes}}

const barkT={};
function barkTex(k,src,ready){k=TREES[k]&&TREES[k].bk||k;
  const id=src||k;if(barkT[id])return barkT[id];const[c,g]=cv(512,512);let t;
  if(src){t=tex(c);const im=new Image();im.onload=()=>{const s=Math.min(im.width,im.height);g.drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,512,512);t.needsUpdate=true;t.ok=1;ready&&ready()};im.src=src;t.wrapS=t.wrapT=T.MirroredRepeatWrapping}
  else{const r=rng(11);g.fillStyle={cherry:'#7b625a',plum:'#6b5d52',magnolia:'#a39d94',maple:'#8b8574',ginkgo:'#8f8271',pine:'#3d2a22',birch:'#e9e5da',oak:'#776c5f',azalea:'#8a7768',patch:'#b9a98f',green:'#7f946a',birch2:'#8b8a80'}[k]||'#7b625a';g.fillRect(0,0,512,512);
    const wrap=f=>{for(const dx of[-512,0,512])for(const dy of[-512,0,512]){g.save();g.translate(dx,dy);f();g.restore()}},deep=k==='plum'||k==='ginkgo'||k==='oak';
    if(k==='pine')for(let i=0;i<150;i++){const x=(i%10)*51+((i/10|0)%2)*26+(r()-.5)*16,y=(i/10|0)*34+(r()-.5)*10,w=22+r()*9,h=14+r()*6,L=r();wrap(()=>{g.fillStyle=`hsl(${14+L*8},${34+L*12}%,${34+L*16}%)`;g.beginPath();for(let a=0;a<9;a++){const q=a/9*6.28,z=.82+((i*7+a*13)%10)/28;g.lineTo(x+Math.cos(q)*w*z,y+Math.sin(q)*h*z)}g.fill()})}
    for(let i=0;i<1300;i++){const x=r()*512,y=r()*512,w=2+r()*(k==='cherry'?34:9),h=deep?8+r()*36:1+r()*7,a=.04+r()*.1,l=r()>.5;g.fillStyle=l?`rgba(255,240,225,${a})`:`rgba(25,12,8,${a*1.5})`;wrap(()=>g.fillRect(x,y,w,h))}
    if(k==='cherry')for(let i=0;i<46;i++){const x=r()*512,y=r()*512,w=30+r()*90;wrap(()=>{g.fillStyle='rgba(45,25,20,.55)';g.beginPath();g.ellipse(x,y+3,w/2,5,0,0,7);g.fill();g.fillStyle='rgba(205,175,155,.75)';g.beginPath();g.ellipse(x,y,w/2,3.4,0,0,7);g.fill()})}
    if(k==='birch')for(let i=0;i<70;i++){const x=r()*512,y=r()*512,w=14+r()*(i%6?46:120);wrap(()=>{g.fillStyle=i%6?'rgba(60,52,46,.62)':'rgba(40,34,30,.8)';g.beginPath();g.ellipse(x,y,w/2,i%6?2.4:6,0,0,7);g.fill()})}
    if(deep||k==='maple')for(let i=0;i<(k==='maple'?16:44);i++){let x=r()*512,y=r()*512;const pts=[[x,y]];for(let j=0;j<7;j++){x+=(r()-.5)*34;y+=24+r()*22;pts.push([x,y])}wrap(()=>{for(const[o,cc,w]of[[4,'rgba(205,190,170,.4)',5],[0,k==='maple'?'rgba(50,45,32,.45)':'rgba(22,14,10,.75)',k==='maple'?2.5:5+i%6]]){g.strokeStyle=cc;g.lineWidth=w;g.lineJoin='round';g.beginPath();pts.forEach(p=>g.lineTo(p[0]+o,p[1]));g.stroke()}})}
    if(k==='patch'||k==='birch2')for(let i=0;i<70;i++){const x=r()*512,y=r()*512,q=12+r()*34;wrap(()=>{g.fillStyle=(k==='patch'?['rgba(214,204,180,.85)','rgba(134,120,92,.7)','rgba(150,150,112,.7)']:['rgba(226,226,216,.7)','rgba(108,108,98,.35)','rgba(200,200,190,.5)'])[i%3];g.beginPath();for(let a=0;a<8;a++){const z=q*(.62+((i*5+a*11)%9)/16);g.lineTo(x+Math.cos(a*.785)*z,y+Math.sin(a*.785)*z*1.35)}g.fill()})}
    if(k==='magnolia'||k==='green')for(let i=0;i<90;i++){const x=r()*512,y=r()*512,q=3+r()*22;wrap(()=>{g.fillStyle=i%3?'rgba(225,222,212,.2)':'rgba(70,66,60,.25)';g.beginPath();g.ellipse(x,y,q,q*.6,r(),0,7);g.fill()})}
    t=tex(c);t.wrapS=t.wrapT=T.RepeatWrapping}
  t.repeat.set(1,.55);return barkT[id]=t}

/* ---------- 나무 꽃과 겨울눈 ---------- */
const petal=(notch,wd)=>{const g=new T.PlaneGeometry(1,1,8,8),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)*2,v=p.getY(i)+.5,w=Math.pow(Math.sin(PI*Math.pow(v*.94+.03,.75)),.7)*wd;p.setXYZ(i,u*w*.9,v-(notch&&v>.85?(1-Math.abs(u))*.17*((v-.85)/.15):0),.25*v*v+.16*u*u*w)}g.computeVertexNormals();shared.add(g);return g},PN=petal(1,.46),PR=petal(0,.56),PM=petal(0,.4);
const pm=(c,e=.06)=>mats['P'+c]||(mats['P'+c]=std({color:lin(c),side:T.DoubleSide,roughness:.7,emissive:new T.Color(c),emissiveIntensity:e}));
const ball=(g,c,x,y,z,s,r=.6)=>{const q=new T.Mesh((typeof s==='number'?s:s[0])<.06?small:sph,mat(c,r));q.position.set(x,y,z);typeof s==='number'?q.scale.setScalar(s):q.scale.set(...s);g.add(q);return q};
const BC={};function blossom(k,size,seed=0){const id=k+(k==='plum'?seed%4?1:0:'');if(!BC[id]){BC[id]=fuse(blossom0(k,1,seed)).children[0].geometry;shared.add(BC[id])}const m=new T.Mesh(BC[id],vcol);m.scale.setScalar(size);return m}
function blossom0(k,size,seed=0){const g=new T.Group(),ring=(n,ge,m,rx,s=1,off=0)=>{for(let i=0;i<n;i++){const q=new T.Mesh(ge,m),h=new T.Group();q.rotation.x=rx;q.scale.setScalar(s);h.rotation.z=i/n*PI*2+off;h.add(q);g.add(h)}},st=(n,R,c,z)=>{for(let i=0;i<n;i++){const a=i*2.4,q=R*(.6+.4*((i*37)%10)/10),l=new T.Mesh(tube(new T.LineCurve3(V(),V(Math.cos(a)*q,Math.sin(a)*q,z)),1,()=>.012,4),mat('#f7e3cf'));g.add(l);ball(g,c,Math.cos(a)*q,Math.sin(a)*q,z,.036)}};
  if(k==='cherry'){ring(5,PN,pm('#fbd0dc'),.12);ball(g,'#c94f74',0,0,.04,[.12,.12,.07]);st(9,.34,'#f0c050',.24)}
  if(k==='plum'){ring(5,PR,pm(seed%4?'#fff8f1':'#f6b3c4'),.18,.92);ball(g,'#b3414d',0,0,-.04,[.2,.2,.08]);ball(g,'#b9c46a',0,0,.05,[.07,.07,.09]);st(16,.44,'#e2a62f',.3)}
  if(k==='hydrangea'){ring(4,PR,pm('#dfe6ff'),.14,1.15);ball(g,'#8fa0e0',0,0,.04,.1)}
  if(k==='gardenia'){ring(6,PR,pm('#fffdf4'),.2,1.05);ring(3,PR,pm('#fff8e6'),.7,.6,.4);ball(g,'#e8cf7a',0,0,.12,[.06,.06,.12])}
  if(k==='azalea'){ring(5,PR,pm('#e07fbd'),.3,1.05);ball(g,'#c2559b',0,0,.02,[.09,.09,.07]);st(8,.5,'#b0488c',.34)}
  if(k==='magnolia'){ring(6,PM,pm('#fffdf4'),.62,1);ring(3,PM,pm('#fff9ea'),1,.85,.5);ball(g,'#b8a34f',0,0,.17,[.08,.08,.2])}
  g.scale.setScalar(size);return g}
const WB={};function winterBud(k,sp){sp=TREES[sp]&&TREES[sp].wb||sp;const id=k+sp;if(!WB[id]){WB[id]=fuse(bud0(k,sp)).children[0].geometry;shared.add(WB[id])}const g=new T.Group();g.add(new T.Mesh(WB[id],vcol));return g}
function bud0(k,sp){const g=new T.Group(),f=k==='f';
  if(sp==='pine'){const n=6;for(let i=0;i<n;i++){const t=i/n;ball(g,i%2?'#a8633f':'#c08a5c',Math.cos(i*2.4)*.012,t*.2,Math.sin(i*2.4)*.012,[.04*(1.1-t*.7),.045,.04*(1.1-t*.7)],.85)}return g}
  const c=sp==='magnolia'&&f?['#9a9480','#b1aa94']:sp==='maple'?['#93362c','#b04c3c']:sp==='ginkgo'?['#8f6b46','#a98458']:f?['#8d5b44','#a97558']:['#7f7347','#998b58'],n=sp==='ginkgo'?4:f?7:6,wide=(f?.085:.045)*(sp==='maple'?.6:sp==='magnolia'&&f?1.15:sp==='ginkgo'?.85:sp==='plum'?.8:1),tall=(f?.2:.26)*(sp==='ginkgo'?.45:sp==='maple'?.6:sp==='magnolia'&&f?1.45:sp==='plum'?.65:1);
  for(let i=0;i<n;i++){const t=i/n,w=wide*Math.sin(PI*(.32+t*.6));ball(g,c[i%2],Math.cos(i*2.4)*w*.22,.03+t*tall,Math.sin(i*2.4)*w*.22,[w,tall*.3,w],.85)}
  if(sp==='maple'&&f){const q=g.clone();q.position.x=.06;const h=new T.Group();g.position.x=-.03;h.add(g,q);return h}return g}
/* ---------- 나무 도감의 꽃과 열매: 생김새와 빛깔을 받아 그린다 ---------- */
const FV={};function flowerV(kind,c,size){const id=kind+c;if(!FV[id]){const g=new T.Group(),ring=(n,ge,rx,s=1,off=0)=>{for(let i=0;i<n;i++){const q=new T.Mesh(ge,pm(c)),h=new T.Group();q.rotation.x=rx;q.scale.setScalar(s);h.rotation.z=i/n*PI*2+off;h.add(q);g.add(h)}};
    if(kind==='cup'){ring(6,PM,.62);ring(3,PM,1,.85,.5);ball(g,'#c9b45f',0,0,.17,[.08,.08,.2])}
    else if(kind==='star'){ring(4,PM,.1,1.1);ball(g,'#c8c66a',0,0,.06,[.13,.13,.1])}
    else if(kind==='trum'){ring(5,PR,.75,.72);const q=new T.Mesh(new T.ConeGeometry(.17,.6,10,1,true),pm(c));q.rotation.x=-PI/2;q.position.z=-.12;g.add(q);ball(g,'#f3dc8a',0,0,.12,.07)}
    else if(kind==='bell'){for(let i=0;i<5;i++){const q=new T.Mesh(PM,pm(c)),h=new T.Group();q.rotation.x=1.15;q.scale.setScalar(.8);h.rotation.z=i/5*PI*2;h.add(q);g.add(h)}ball(g,'#8aa055',0,0,-.02,[.12,.12,.08]);ball(g,'#ecc65a',0,0,.5,.07)}
    else{ring(5,PR,.16,1.04);ball(g,c==='#f1cf4a'?'#d99a2e':'#e6bd4e',0,0,.05,[.12,.12,.08])}FV[id]=fuse(g).children[0].geometry;shared.add(FV[id])}const m=new T.Mesh(FV[id],vcol);m.scale.setScalar(size);return m}
const shadeC=(c,k)=>'#'+new T.Color(c).lerp(new T.Color(k<0?'#3a2a20':'#fffdf0'),Math.abs(k)).getHexString();
function bloomV(g,kind,c,z,r,i){const c2=shadeC(c,.35),c3=shadeC(c,-.18),B=(x,y,w,s,q)=>ball(g,q,x*z,y*z,.09+w,typeof s==='number'?s*z:s.map(v=>v*z)),turn=(f,a=.8)=>f.rotation.set((r()-.5)*a,(r()-.5)*a,r()*6);
  if(kind==='five')for(let j=0;j<3;j++){const f=flowerV('five',c,.17*z*(.85+r()*.35));f.position.set(j?Math.cos(j*2.6+i)*.16:0,j?Math.sin(j*2.6+i)*.13:.02,.1+j*.025);turn(f);g.add(f)}
  else if(kind==='cup'||kind==='star'){const f=flowerV(kind,c,(kind==='cup'?.34:.25)*z);f.position.set(0,.05,.1);f.rotation.set(-.7+r()*.6,(r()-.5)*.6,r()*6);g.add(f)}
  else if(kind==='trum')for(let j=0;j<2;j++){const f=flowerV('trum',c,.22*z);f.position.set(j*.17-.06,j*.1-.03,.13+j*.03);turn(f,1);g.add(f)}
  else if(kind==='bell')for(let j=0;j<4;j++){const f=flowerV('bell',c,.17*z);f.position.set((j-1.5)*.095*z,-.08-(j%2)*.06,.15);f.rotation.set(PI/2+.25,(r()-.5)*.4,0);g.add(f)}
  else if(kind==='flat')for(let j=0;j<26;j++){const a=j*2.4,q=.052*Math.sqrt(j);B(Math.cos(a)*q,.1+Math.sin(a)*q*.62,.09+Math.sin(a)*.04,.037+(j%3)*.005,j%4?c:c2)}
  else if(kind==='ball')for(let j=0;j<44;j++){const y=1-2*(j+.5)/44,q=Math.sqrt(1-y*y),a=j*2.4;B(Math.cos(a)*q*.15,.05+y*.14,Math.sin(a)*q*.13+.05,.036,j%3?c:c2)}
  else if(kind==='cone')for(let j=0;j<40;j++){const t=j/40,a=j*2.4,q=.15*(1-t)+.014;B(Math.cos(a)*q,.02+t*.46,.07+Math.sin(a)*q,.04*(1.15-t*.5),j%3?c:c2)}
  else if(kind==='rac')for(let k=0;k<2;k++)for(let j=0;j<22;j++){const t=j/22,a=j*2.4,q=.07*(1-t*.75);B((k-.5)*.19+Math.cos(a)*q,-.02-t*.42,.09+Math.sin(a)*q,.038*(1.1-t*.5),j%3?c:c2)}
  else if(kind==='cat')for(let k=0;k<4;k++){const a=k*1.6+r();for(let j=0;j<9;j++)B(Math.cos(a)*(.04+j*.004),-.01-j*.027,Math.sin(a)*.03,[.017,.02,.017],j%2?c:c3)}
  else if(kind==='paw')for(let k=0;k<3;k++)B((k-1)*.1,.07+(k%2)*.04,0,[.034,.075,.034],k%2?c:c2);
  else if(kind==='umb')for(let k=0;k<3;k++)for(let j=0;j<11;j++){const y=1-2*(j+.5)/11,q=Math.sqrt(1-y*y),a=j*2.4;B((k-1)*.13+Math.cos(a)*q*.055,.05+(k%2)*.06+y*.055,Math.sin(a)*q*.05,.019,j%2?c:c2)}
  else if(kind==='puff')for(let j=0;j<30;j++){const a=-.3+3.7*(j/29),l=.17+r()*.09,e=V(Math.cos(a)*l*z,(Math.sin(a)*l+.04)*z,.09+(r()-.5)*.12);g.add(new T.Mesh(tube(new T.LineCurve3(V(0,.02,.08),e),1,()=>.005,3),mat(j%3?c:c2)))}
  else for(let j=0;j<16;j++)B((r()-.5)*.24,(r()-.3)*.2,r()*.05+.05,.032+r()*.014,j%3?c:c2)}
function fruitV(g,kind,c,z,r){const S=(x,y,s,q,w=.07,ro=.35)=>ball(g,q,x*z,y*z,w,typeof s==='number'?s*z:s.map(v=>v*z),ro),d=shadeC(c,-.25);
  if(kind==='ber')for(let j=0;j<9;j++){const a=j*2.4,q=.035*Math.sqrt(j);S(Math.cos(a)*q*1.2,-.06+Math.sin(a)*q,.032,j%3?c:d,.08+(j%2)*.02)}
  else if(kind==='big'){S(0,-.14,.105,c);S(0,-.045,[.05,.014,.05],'#6d7a3c')}
  else if(kind==='nut')for(let j=0;j<2;j++){S(j*.12-.06,-.07,[.042,.062,.042],c);S(j*.12-.06,-.03,[.05,.026,.05],'#7a6a4a',.07,.9)}
  else if(kind==='bur'){S(0,-.11,.07,c,.07,.9);for(let j=0;j<26;j++){const y=1-2*(j+.5)/26,q=Math.sqrt(1-y*y),a=j*2.4;S(Math.cos(a)*q*.082,-.11+y*.082,.013,shadeC(c,.3),.07+Math.sin(a)*q*.07,.9)}}
  else if(kind==='pod')for(let j=0;j<3;j++)S((j-1)*.07,-.14-(j%2)*.03,[.017,.12,.009],j%2?c:d,.07+j*.01,.7);
  else if(kind==='key')for(let j=0;j<5;j++){const f=(j-2)*.07;S(f,-.07-(j%2)*.05,[.016,.05,.006],j%2?c:shadeC(c,.3),.08,.8)}
  else for(let j=0;j<18;j++){const t=j/18,q=.062*Math.sin(PI*(.22+t*.7));S(Math.cos(j*2.4)*q,-.03-t*.2,[.03,.018,.03],j%3?'#7b5a3c':'#94714c',.05+Math.sin(j*2.4)*q*z,.9)}}
function springV(o,i,s,S,own){const g=new T.Group(),r=rng(i*7+S.seed),z=o.s,f=o.k==='f',q=Math.min(s,4),LF=(c,k)=>own?photoLeaf(own,k*1.15,q):leaf(S.leaf,c,k),B=S.b&&+S.b[2],on=S.b&&(s===B||(B===5||B===6)&&(s===6||B===6&&s===0)),us=S.u&&(S.u[2]===undefined?3:+S.u[2]),fr=S.u&&(s===us||s===us+1||us===5&&s===6);
  if(S.ever){if(f&&fr)fruitV(g,S.u[0],S.uc,z,r);else if(s===0)for(let j=0;j<3;j++)ball(g,'#a7bd62',(j-1)*.05,.12,.04,[.02,.1*z,.02]);return fuse(g)}
  if(on&&(f||B===0&&i%2)){const k=S.low?.8:1;bloomV(g,S.b[0],S.bc,z*k,r,i)}else if(f&&fr)fruitV(g,S.u[0],S.uc,z*(S.low?.8:1),r);
  /* 봄꽃이 먼저인 나무는 어린잎이 작고 적다 */const full=[5,9,11,10,8][q]*(S.leaf==='lance'?2.6:1)*(f?.6:1)*(on?.7:1),sz=S.ls*z*(S.green?1:[.5,.88,1,1,.92][q]),n=Math.max(2,Math.round(full*(S.leaf==='pinn'||S.leaf==='palm'?.62:1)));if(!(on&&B===0&&f&&!S.green))for(let j=0;j<n;j++){const m=LF(q===4&&j%4===0?S.lc[3]:S.lc[q],sz*(.78+r()*.44));m.rotation.set(.25+r()*.7+(q===4?.3:0),r()*1.6-.8,(S.form==='weep'?PI:0)+(S.form==='weep'&&S.aged?.38:1)*(-1.7+3.4*(j+.5)/n)+(r()-.5)*.5);m.position.set((r()-.5)*(S.low?.22:.34)*(q||S.green?1:.3),(r()-.5)*(S.low?.2:.3)*(q||S.green?1:.3),-.02+j*.01);g.add(m)}
  return fuse(g)}
/* 계절이 만든 모습: s=0 봄 … 4 늦가을 */
function spring(o,i,s,sp,own){if(TREES[sp].v)return springV(o,i,s,TREES[sp],own);const S=TREES[sp];sp=S.of||sp;const LF=(k,c,z)=>own?photoLeaf(own,z*1.15,s):leaf(k,c,z),g=new T.Group(),r=rng(i*7+40),z=o.s;
  if(sp==='hydrangea'||sp==='gardenia'){ // 키 작은 나무: 초여름에 꽃이 핀다
    if(s===1&&o.k==='f'){if(sp==='gardenia'){const f=blossom('gardenia',.24*z);f.position.set(0,.06,.16);f.rotation.set((r()-.5)*.6,(r()-.5)*.6,r()*6);g.add(f)}
      else{for(let j=0;j<16;j++){const a=j*2.4,q=.032*Math.sqrt(j);ball(g,j%3?'#7d8fd6':'#a9b4ea',Math.cos(a)*q*z,Math.sin(a)*q*z+.06,.2,.026*z)}for(let j=0;j<6;j++){const f=blossom('hydrangea',.085*z);f.position.set(Math.cos(j*1.05)*.21*z,Math.sin(j*1.05)*.19*z+.06,.19);f.rotation.set((r()-.5)*.6,(r()-.5)*.6,r());g.add(f)}}}
    const N=[6,10,12,10,8][s],q=S.ls*z*[.65,.9,1,1,.92][s];for(let j=0;j<N;j++){const m=LF(S.leaf,S.lc[s],q*(.8+r()*.4));m.rotation.set(.25+r()*.7,r()*1.4-.7,-1.7+3.4*(j+.5)/N+(r()-.5)*.4);m.position.set((r()-.5)*.24,(r()-.5)*.2,j*.012);g.add(m)}return fuse(g)}
  if(o.k==='f'||(sp==='azalea'&&s===0)){
    if(s===0){if(sp==='azalea')for(let j=0;j<4;j++){const f=blossom('azalea',.17*z*(.85+r()*.3));f.position.set(j?Math.cos(j*2.1+i)*.15:0,j?Math.sin(j*2.1+i)*.12:.03,.05+j*.025);f.rotation.set((r()-.5)*.9,(r()-.5)*.9,r()*6);g.add(f)}
      else if(sp==='cherry')for(let j=0;j<5;j++){const e=V(j?Math.cos(j*1.7+i)*.2:0,(j?Math.sin(j*1.7+i)*.17:.02)-.02,.1+j*.025),f=blossom('cherry',.19*z*(.85+r()*.3));f.position.copy(e).multiplyScalar(z);f.rotation.set((r()-.5)*.8,(r()-.5)*.8,r()*6);g.add(f);g.add(new T.Mesh(tube(new T.QuadraticBezierCurve3(V(),V(e.x*.3,e.y*.6-.03,.03),e.multiplyScalar(z)),5,()=>.008,5),mat('#8a9a55')))}
      else if(sp==='plum')for(let j=0;j<2+(i%2);j++){const f=blossom('plum',.17*z*(.85+r()*.35),i);f.position.set(j?(r()-.5)*.3:0,j?(r()-.5)*.26:.02,.07+j*.03);f.rotation.set((r()-.5)*.6,(r()-.5)*.6,r()*6);g.add(f)}
      else if(sp==='magnolia'){const f=blossom('magnolia',.36*z);f.position.y=.05;f.rotation.set(-.95+r()*.4,(r()-.5)*.6,0);g.add(f)}
      else if(sp==='maple')for(let j=0;j<7;j++){const a=j*.9,e=V(Math.sin(a)*.12*z,-.1-r()*.12,.05+Math.cos(a)*.05);g.add(new T.Mesh(tube(new T.QuadraticBezierCurve3(V(),V(e.x*.6,-.03,.04),e),4,()=>.007,4),mat('#a6a24e')));ball(g,j%2?'#c4513f':'#d8b04a',e.x,e.y,e.z,.026*z)}
      else if(sp==='birch'||sp==='oak')for(let j=0;j<5;j++){const a=j*1.26+r(),n=6+(r()*4|0),c=j%2?'#cdb863':'#b9c06a';for(let q=0;q<n;q++){const t=q/n;ball(g,c,(Math.cos(a)*(.03+t*.05)+Math.sin(t*3+a)*.012)*z,(-.01-q*.026)*z,.06+Math.sin(a)*.05,[.017*z,.02*z,.017*z])}}
      else if(sp==='ginkgo')for(let j=0;j<4;j++)for(let q=0;q<6;q++)ball(g,'#cfcf72',(j-1.5)*.07+q*.004,-.02-q*.035,.06,.021*z);
      else for(let j=0;j<4;j++){const h=.2+r()*.16;ball(g,'#c9b45c',(j-1.5)*.05,h*.5,.04,[.021,h*.55*z,.021]);}}
    else if(S.fruit[0]>=0&&(sp==='pine'?s>=2:sp==='ginkgo'?s>=3:s===S.fruit[0])){const q=S.fruit[2]*1.2*z;if(sp==='pine'){for(let j=0;j<22;j++){const t=j/22;ball(g,j%3?'#7b5a3c':'#94714c',Math.cos(j*2.4)*q*.62*Math.sin(PI*(.25+t*.7)),-.05-t*q*2,.05+Math.sin(j*2.4)*q*.62*Math.sin(PI*(.25+t*.7)),[q*.34,q*.2,q*.34],.9)}}
      else for(let j=0;j<(sp==='cherry'?3:sp==='ginkgo'?2:1);j++){const e=sp==='magnolia'?V(0,.1,.05):V((j-1)*.12,-.27-(j%2)*.06,.05);if(sp==='magnolia')for(let m=0;m<9;m++)ball(g,m%2?'#c4453b':'#d9695a',Math.cos(m*2.4)*.04,.02+m*.025,.05+Math.sin(m*2.4)*.04,.042*z);else{ball(g,S.fruit[1],e.x,e.y,e.z,q,.3);g.add(new T.Mesh(tube(new T.QuadraticBezierCurve3(V(),V(e.x*.4,-.08,.04),e),6,()=>.01,5),mat('#7a8a45')))}}}
    else if(s>=2){const m=winterBud('f',sp);m.scale.setScalar(.6*z);g.add(m)}
    if(s>=1&&s<=4&&!S.ever)for(let j=0;j<(sp==='azalea'?6:3);j++){const m=LF(S.leaf,S.lc[s],S.ls*z*.8);m.rotation.set(.4+r()*.5,r()-.5,-1.3+1.3*j);g.add(m)}}
  else if(!S.ever){const N=[4,8,11,10,8][s],q=[.55,.85,1,1,.92][s]*S.ls*z;for(let j=0;j<N;j++){const m=LF(S.leaf,s===4&&j%4===0?S.lc[3]:S.lc[s],q*(.78+r()*.44));m.rotation.set(.25+r()*.7+(s===4?.3:0),r()*1.6-.8,-1.7+3.4*(j+.5)/N+(r()-.5)*.5);m.position.set((r()-.5)*.34*(s?1:.3),(r()-.5)*.3*(s?1:.3),j*.014);g.add(m)}}
  else if(s===0)for(let j=0;j<3;j++)ball(g,'#a7bd62',(j-1)*.05,.14,.04,[.024,.14*z,.024]);
  return fuse(g)}
window.Plants={folkTex,setFolk:v=>{folkOn=v},photoLeaf,leafReady,tone:s=>(greenTex(s),TONE[s]),texDone:f=>{onTex=f},T,V,rng,cv,tex,lin,std,mat,sph,tube,leaf,leafMat,LG,fuse,stemMat,dress,LOOKS,TREES,shape,putShape:(k,s)=>{if(s)shapes[k]=s;else delete shapes[k]},barkTex,winterBud,spring,ball,shared};
})();
