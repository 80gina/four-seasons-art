/* 캐릭터 살리기의 빛과 질감 열 가지. 그림을 덧씌우지 않고 땅·빛·물이 있는 무대에서 실제로 계산한다.
   화면의 (x, y)를 땅 위의 자리로 바꾸는 식은 toon.js의 scaleAt과 같은 원근이라, 켜고 꺼도 친구의 자리와 크기가 그대로다 */
window.ToonFX=(function(){
const LIST=[['disp','울퉁불퉁','Displacement','몸 표면이 정말로 솟고 패여요'],['sss','속 비침','Subsurface scattering','얇은 곳으로 빛이 비쳐 나와요'],['proc','무늬','Procedural textures','자연의 무늬가 몸에 생겨요'],['refl','물에 비침','Planar reflection','발밑에 물이 고이고 모습이 비쳐요'],['leaf','풀숲','Alpha-cut foliage','풀과 고사리가 자라 바람에 흔들려요'],['nrm','물결빛','Animated normals','물결 같은 빛이 몸과 땅에 일렁여요'],['many','흩날리기','Instancing','잎 수백 장이 한꺼번에 날려요'],['fog','안개와 빛줄기','Volumetric fog','안개 사이로 햇살이 내려와요'],['soft','부드러운 그림자','Soft shadows','움직임을 따라 그림자가 져요'],['glow','빛 번짐','Emissive + bloom','둘레가 어두워지고 몸에서 빛이 나요']];
const KINDS={proc:[['0','나뭇결'],['1','이끼'],['2','돌'],['3','비늘']],many:[['0','꽃잎'],['1','단풍잎'],['2','은행잎']]};
const PRE=[['none','안 넣기',{}],['dawn','숲속 아침',{fog:.7,leaf:.55,soft:.7,sss:.45}],['rain','비 갠 뒤',{refl:.85,nrm:.5,soft:.5,leaf:.35}],['wind','가을바람',{many:.7,manyK:1,soft:.65,sss:.5,fog:.25}],['moss','이끼 요정',{proc:.85,procK:1,disp:.55,leaf:.7,fog:.4,soft:.6}],['night','빛나는 밤',{glow:.9,refl:.65,nrm:.4,fog:.4,soft:.4}]];
const K=LIST.map(l=>l[0]),clean=f=>{const o={};for(const k of K){const v=+(f&&f[k]);o[k]=v>0?Math.min(1,v):0}o.procK=Math.max(0,Math.min(3,f&&f.procK|0));o.manyK=Math.max(0,Math.min(2,f&&f.manyK|0));return o},on=f=>!!f&&K.some(k=>f[k]>0);

/* ---------- 셰이더 조각 ---------- */
const YH=-.0583,FO=2.8125,FAR=12;/* 지평선(화면 높이의 비), 렌즈 길이(화면 높이의 몇 배), 가장 먼 곳 */
const NOI=`float q3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float v3n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(q3(i),q3(i+vec3(1,0,0)),f.x),mix(q3(i+vec3(0,1,0)),q3(i+vec3(1,1,0)),f.x),f.y),mix(mix(q3(i+vec3(0,0,1)),q3(i+vec3(1,0,1)),f.x),mix(q3(i+vec3(0,1,1)),q3(i+1.),f.x),f.y),f.z);}`;
/* 무대의 자리 P=(좌우, 높이, 눈에서 떨어진 거리). 눈높이가 1 */
const PROJ=`uniform float stg,pas,asp;uniform mat4 lm;uniform vec3 cm;
vec4 place(vec3 P){if(pas>1.5&&pas<2.5){vec4 q=lm*vec4(P,1.);return vec4(q.xyz*2.-1.,1.);}if(pas>2.5)P.y=-P.y;return vec4((vec2(2.*${FO}/asp*P.x,(1.-2.*(${YH}))*P.z-2.*${FO}*(1.-P.y))-(cm.xy*2.-1.)*P.z)*cm.z,P.z*1.3762-4.5149,P.z);}`;
/* 끝에 쓰는 값: 그냥 그릴 때는 색, 그림자 때는 빛에서 잰 거리, 빛 번짐 때는 스스로 내는 빛만 */
const OUTF=`vec4 fin(vec3 c,vec3 e,float d,float lz){if(stg<.5)return vec4(c+e*.7,1.);if(pas>1.5&&pas<2.5){float a=clamp(lz,0.,.9999)*255.;return vec4(floor(a)/255.,fract(a),0.,1.);}if(pas>.5&&pas<1.5)return vec4(e,1.);return vec4(c+e*.7,pas>2.5?1.:clamp(d/${FAR}.,0.,.97));}`;
/* 친구 몸: toon.js의 셰이더에 끼운다 */
const V={dec:`uniform vec4 org,fa;uniform float ey;varying vec3 op;varying float vd,vl;${NOI}${PROJ}

#ifdef F_DISP
float bmp(vec3 p){float a=v3n(p*8.+3.),b=1.-abs(v3n(p*17.+9.)*2.-1.),c=v3n(p*36.);return a*.8+b*b*.22+c*.05-.45;}
#endif
`,
 bump:`vec3 P0=position,nn=normal;op=position;
#ifdef F_DISP
if(fa.x>0.){vec3 dn=normal;dn.z*=smoothstep(0.,.03,abs(position.z));if(ey>.5)P0.z+=sign(normal.z)*fa.x*.05;else{float b0=bmp(position);vec3 gr=vec3(bmp(position+vec3(.012,0,0)),bmp(position+vec3(0,.012,0)),bmp(position+vec3(0,0,.012)))-b0;P0+=dn*b0*fa.x*.085;nn=normalize(normal-(gr-normal*dot(gr,normal))*fa.x*7.);}}
#endif
`,
 out:`vd=0.;vl=0.;if(stg>.5){vec3 P=vec3(org.x+p.x*org.w,org.y+p.y*org.w,org.z-p.z*org.w);vd=P.z;vl=(lm*vec4(P,1.)).z;gl_Position=place(P);}else gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);`};
const F={dec:`uniform vec4 fa,org;uniform float gw,pk,stg,pas;varying vec3 op;varying float vd,vl;${NOI}${OUTF}
#ifdef F_PROC
vec2 cell(vec2 p){vec2 i=floor(p);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=i+vec2(x,y);float d=length(g+.5+.32*(vec2(q3(vec3(g,1.)),q3(vec3(g,7.)))-.5)-p);if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec2(a,b-a);}
vec3 pat(vec3 c,vec3 p,out float hi){float l=dot(c,vec3(.3,.59,.11)),n=v3n(p*6.)*.6+v3n(p*15.)*.28+v3n(p*40.)*.12;hi=0.;
 if(pk<.5){float r=length(p.xz*vec2(1.,1.4)+vec2(.35,.1))*22.+v3n(p*vec3(5.,1.3,5.))*7.,k=abs(fract(r*.5)-.5)*2.,g=v3n(p*vec3(120.,9.,120.));hi=k*.6+g*.4;return mix(vec3(.36,.2,.1),vec3(.86,.62,.38),smoothstep(.05,.8,k)*.75+g*.3)*(.2+1.15*l);}
 if(pk<1.5){float g=v3n(p*70.)*.6+v3n(p*150.)*.4,m=smoothstep(.3,.55,n+p.y*.18);hi=g*m;return mix(mix(c,vec3(.36,.31,.25)*(.6+.8*n),.55),mix(vec3(.12,.22,.06),vec3(.55,.68,.2),g*.75+n*.3)*(.55+.7*l),m);}
 if(pk<2.5){float v=abs(v3n(p*4.+v3n(p*9.)*2.2)*2.-1.),s=v3n(p*95.);hi=n*.5+s*.3;return mix(vec3(.9,.89,.86),vec3(.5,.51,.54),n*1.1)*(.4+.75*l)*(.86+.24*s)-vec3(.34,.33,.3)*smoothstep(.12,.0,v);}
 vec2 q=p.xy*vec2(26.,30.);float ro=floor(q.y);q.x+=mod(ro,2.)*.5;vec2 f=vec2(fract(q.x)-.5,fract(q.y));float e=length(vec2(f.x*1.15,f.y-1.))-.62,sh=smoothstep(.0,.42,abs(e));hi=sh;float id=q3(vec3(floor(q.x),ro,2.));return mix(c*1.05,mix(vec3(.16,.5,.56),vec3(.5,.75,.42),id),.55)*(.55+.62*sh)+vec3(.18,.2,.16)*smoothstep(.35,.0,abs(f.y-.35)+abs(f.x)*.6);}
#endif
#ifdef F_NRM
float rip(vec3 p,float t){return v3n(vec3(p.xy*9.+vec2(t*.55,-t*.35),p.z*9.+t*.5))+.5*v3n(vec3(p.xy*19.-vec2(t*.5,t*.7),p.z*19.));}
#endif
vec3 body(vec3 c,vec3 al,vec3 N,float t,out vec3 em){vec3 L=normalize(vec3(-.45,.75,.62));float w=dot(N,L)*.5+.5,rim=1.-abs(N.z);em=vec3(0.);
#ifdef F_PROC
 if(fa.z>0.){float hi;vec3 p=pat(al,op,hi),e=vec3(.006,0.,0.);float h2x,h2y;pat(al,op+e,h2x);pat(al,op+e.yxy,h2y);vec3 M=normalize(N+vec3(hi-h2x,hi-h2y,0.)*(pk<1.5&&pk>.5?1.6:.9));float q=dot(M,L)*.5+.5;c=mix(c,p*(.42+.74*q),fa.z);N=mix(N,M,fa.z);}
#endif
#ifdef F_DISP
 if(fa.x>0.){float b=v3n(op*36.)*.5+v3n(op*17.+9.)*.5;c*=1.-fa.x*.3*smoothstep(.55,.2,b);}
#endif
#ifdef F_SSS
 if(fa.y>0.){float th=abs(op.z),tr=exp(-th*7.),wr=smoothstep(.62,.3,w)*smoothstep(.0,.35,w);float mx=max(al.r,max(al.g,al.b))+.02;vec3 sat=pow(al/mx,vec3(2.1))*(mx*.6+.4);vec3 warm=mix(sat,vec3(1.,.42,.22),.28);
  c=mix(c,al*mix(vec3(.62,.42,.38),vec3(1.02),smoothstep(.12,.8,w)),fa.y*.6);c+=warm*(tr*tr*(.5+.5*smoothstep(.8,.15,w))+wr*.16)*fa.y*.9;c+=vec3(1.,.93,.82)*pow(rim,3.)*fa.y*.2;}
#endif
#ifdef F_NRM
 if(fa.w>0.){float a=rip(op,t),x=rip(op+vec3(.012,0,0),t),y=rip(op+vec3(0,.012,0),t);vec3 M=normalize(N+vec3(a-x,a-y,0.)*3.2*fa.w);float s=pow(max(0.,dot(normalize(L+vec3(0,0,1)),M)),60.),ca=pow(1.-abs(fract(a*1.35)-.5)*2.,7.);c*=mix(1.,.72+.5*(dot(M,L)*.5+.5),fa.w);c+=(vec3(1.,.98,.9)*s*.34+vec3(.72,.95,1.)*ca*.2*(.35+w))*fa.w;}
#endif
#ifdef F_GLOW
 if(gw>0.){float mx=max(al.r,max(al.g,al.b)),mn=min(al.r,min(al.g,al.b));vec3 h=mix(vec3(1.,.74,.36),al/max(mx,.05),smoothstep(.12,.4,mx-mn));em=h*(pow(rim,2.)*.75+smoothstep(.35,.95,mx)*.12+pow(v3n(op*13.+vec3(0.,-t*.5,0.)),5.)*1.3)*gw*(.86+.14*sin(t*2.1));c*=1.-gw*.42*stg;}
#endif
 return c;}`};

/* ---------- 무대 ---------- */
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const SH={};/* 모든 재질이 함께 보는 값 */
function share(){if(!SH.pas){for(const[k,v]of[['stg',0],['pas',0],['asp',.75],['lm',new THREE.Matrix4()],/* 카메라: 가운데와 당김 */['cm',new THREE.Vector3(.5,.5,1)]])SH[k]={value:v}}return SH}
const uni=()=>({...share(),org:{value:new THREE.Vector4(0,0,3,1)},fa:{value:new THREE.Vector4()},gw:{value:0},pk:{value:0},ey:{value:0}});
/* 친구 하나의 몸 값 */
function dress(U,f){f=clean(f);U.fa.value.set(f.disp,f.sss,f.proc,f.nrm);U.gw.value=f.glow;U.pk.value=f.procK}
/* 켠 효과의 셈만 준비한다. 다 준비하면 처음 여는 기기에서 몇 초씩 멈춘다 */const defs=f=>{f=clean(f);const o={};for(const k of['disp','sss','proc','nrm','glow'])if(f[k]>0)o['F_'+k.toUpperCase()]=1;return o};

/* 풀과 잎 그림: 테두리를 또렷이 오려 쓰는 네 칸 */
function plants(){const N=512,c=mk(N*2,N*2),g=c.getContext('2d');const R=(i,k)=>{const v=Math.sin(i*127.1+k*311.7)*43758.5453;return v-Math.floor(v)};
  const blade=(x,y,h,b,w,col)=>{g.fillStyle=col;g.beginPath();g.moveTo(x-w,y);g.quadraticCurveTo(x-w+b*.3,y-h*.6,x+b,y-h);g.quadraticCurveTo(x+w+b*.3,y-h*.55,x+w,y);g.fill()};
  /* 풀 */for(let i=0;i<34;i++){const l=26+R(i,1)*20;blade(120+R(i,2)*272,N-2,180+R(i,3)*290,(R(i,4)-.5)*230,6+R(i,5)*7,`hsl(${78+R(i,6)*32} ${38+R(i,7)*18}% ${l}%)`)}
  /* 고사리 */g.save();g.translate(N,0);for(let f=0;f<5;f++){const a=(f-2)*.42+(R(f,9)-.5)*.12,L=330+R(f,8)*110;let x=256,y=N-2,d=-Math.PI/2+a*.6;g.strokeStyle='#4c5a24';g.lineWidth=5;const P=[];for(let s=0;s<40;s++){P.push([x,y,d]);x+=Math.cos(d)*L/40;y+=Math.sin(d)*L/40;d+=a*.028}g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();P.forEach((p,i)=>{if(i<4)return;const q=Math.sin(Math.min(1,(i-3)/9)*1.57)*(1-i/41)*96+5;for(const s of[-1,1]){g.save();g.translate(p[0],p[1]);g.rotate(p[2]+s*1.12);g.fillStyle=`hsl(${88+R(i,f)*22} ${42+R(f,i)*12}% ${25+f*3+R(i,f+9)*9}%)`;g.beginPath();g.moveTo(0,-1);g.quadraticCurveTo(q*.4,-7.5,q,0);g.quadraticCurveTo(q*.4,7.5,0,1);g.fill();g.restore()}})}g.restore();
  /* 들꽃 */g.save();g.translate(0,N);for(let i=0;i<14;i++)blade(170+R(i,12)*172,N-2,120+R(i,13)*170,(R(i,14)-.5)*170,5+R(i,15)*6,`hsl(${84+R(i,16)*24} 40% ${27+R(i,17)*14}%)`);for(let i=0;i<7;i++){const x=256+(i-3)*20,X=70+i*62+R(i,18)*18,Y=60+R(i,19)*210;g.strokeStyle='#5d7a34';g.lineWidth=5;g.beginPath();g.moveTo(x,N);g.quadraticCurveTo(x,Y+150,X,Y);g.stroke();const r=27+R(i,20)*11;for(let p=0;p<9;p++){g.save();g.translate(X,Y);g.rotate(p/9*6.283+i);g.fillStyle=i%3===1?'#f3e6f2':i%3?'#fbf8ee':'#e9c6dc';g.beginPath();g.ellipse(r*.72,0,r*.52,r*.25,0,0,7);g.fill();g.restore()}g.fillStyle='#e2a92e';g.beginPath();g.arc(X,Y,r*.32,0,7);g.fill()}g.restore();
  /* 넓은 잎 */g.save();g.translate(N,N);for(let i=0;i<11;i++){const a=(i-5)*.25+(R(i,21)-.5)*.14,L=190+R(i,22)*220,w=30+R(i,23)*18;g.save();g.translate(256+(i-5)*7,N-2);g.rotate(a);const l=g.createLinearGradient(-w,0,w,0),h=92+R(i,24)*26,t=25+R(i,25)*12;l.addColorStop(0,`hsl(${h} 40% ${t}%)`);l.addColorStop(.49,`hsl(${h} 42% ${t+8}%)`);l.addColorStop(.51,`hsl(${h} 42% ${t-3}%)`);l.addColorStop(1,`hsl(${h} 44% ${t+4}%)`);g.fillStyle=l;g.beginPath();g.moveTo(-4,0);g.lineTo(-3,-L*.3);g.bezierCurveTo(-w*1.3,-L*.5,-w*.8,-L*.85,0,-L);g.bezierCurveTo(w*.8,-L*.85,w*1.3,-L*.5,3,-L*.3);g.lineTo(4,0);g.fill();g.strokeStyle=`hsl(${h} 34% ${t+18}%)`;g.lineWidth=2;g.beginPath();g.moveTo(0,-L*.28);g.lineTo(0,-L*.96);g.stroke();g.restore()}g.restore();return c}
/* 흩날리는 잎 세 칸: 꽃잎은 그리고, 단풍과 은행은 앱에 있는 진짜 잎 사진을 쓴다 */
function flakes(t){const N=256,c=mk(N*4,N),g=c.getContext('2d'),l=g.createRadialGradient(128,214,8,128,120,130);l.addColorStop(0,'#e58fb0');l.addColorStop(.45,'#f7cfdd');l.addColorStop(1,'#fdeef3');g.fillStyle=l;g.beginPath();g.moveTo(128,236);g.bezierCurveTo(18,180,34,40,104,24);g.lineTo(128,48);g.lineTo(152,24);g.bezierCurveTo(222,40,238,180,128,236);g.fill();
  ['maple','ginkgo'].forEach((n,i)=>{const m=new Image();m.onload=()=>{const k=236/Math.max(m.width,m.height);g.imageSmoothingQuality='high';g.drawImage(m,N*(i+1)+128-m.width*k/2,128-m.height*k/2,m.width*k,m.height*k);t.needsUpdate=true};m.src='leaves/'+n+'.webp'});return c}

let S=null;
function make(R,W,H){const T=THREE,A=W/H,gl2=R.capabilities.isWebGL2,rt=(w,h,o={})=>new(o.ms&&gl2?T.WebGLMultisampleRenderTarget:T.WebGLRenderTarget)(Math.round(w),Math.round(h),{minFilter:o.n?T.NearestFilter:T.LinearFilter,magFilter:o.n?T.NearestFilter:T.LinearFilter,format:T.RGBAFormat,generateMipmaps:false,depthBuffer:!!o.d,stencilBuffer:false});
  const s={R,W,H,k:1,bv:null,slow:0,n:0};s.bt=new T.CanvasTexture(mk(4,4));s.bt.generateMipmaps=false;s.bt.minFilter=T.LinearFilter;
  s.targets=k=>{(s.T||[]).forEach(t=>t.dispose());const w=W*k,h=H*k;s.k=k;s.main=rt(w,h,{d:1,ms:1});s.ref=rt(w*.55,h*.55,{d:1});s.fog=rt(w*.5,h*.5);s.em=rt(w*.25,h*.25,{d:1});s.b=[.25,.125,.0625].map(z=>[rt(w*z,h*z),rt(w*z,h*z)]);s.T=[s.main,s.ref,s.fog,s.em,...s.b.flat()]};s.targets(1);s.sh=rt(1024,1024,{d:1,n:1});
  share().asp.value=A;const col=c=>new T.Vector3(...c);
  /* 햇빛은 왼쪽 뒤 위에서 온다. 그림자는 보는 쪽 오른편으로 진다 */
  const L=new T.Vector3(-.52,.8,.36).normalize(),u=new T.Vector3(0,1,0).cross(L).normalize(),v=L.clone().cross(u);let a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];for(const d of[2.5,5])for(const x of[-1,1])for(const y of[0,.55]){const p=new T.Vector3(x*A/2*d/FO*1.12,y,d),q=[p.dot(u),p.dot(v),-p.dot(L)];q.forEach((z,i)=>{a[i]=Math.min(a[i],z);b[i]=Math.max(b[i],z)})}
  const r=(w,i,sg)=>[sg*w.x,sg*w.y,sg*w.z].map(z=>z/(b[i]-a[i])).concat(-a[i]/(b[i]-a[i]));SH.lm.value.set(...r(u,0,1),...r(v,1,1),...r(L,2,-1),0,0,0,1);s.L=L;
  s.U={...share(),t:{value:0},tB:{value:s.bt},tR:{value:s.ref.texture},tS:{value:s.sh.texture},wat:{value:0},wav:{value:0},soft:{value:0},dim:{value:1},cn:{value:0},ch:{value:[0,1,2,3].map(()=>new T.Vector4())},gl:{value:[0,1,2,3].map(()=>new T.Vector3())},sun:{value:col([1,.95,.84])},res:{value:new T.Vector2(W,H)}};
  const SHD=`uniform sampler2D tS;uniform mat4 lm;float ld(vec2 q){vec4 c=texture2D(tS,q);return (c.r*255.+c.g)/255.;}`,FQ='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,.9999,1.);}';
  /* 배경과 땅: 물, 그림자, 비치는 빛 */
  s.ground=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:s.U,depthWrite:false,vertexShader:FQ.replace('varying','uniform vec3 cm;varying').replace('v=uv','v=(uv-.5)/cm.z+cm.xy'),fragmentShader:`precision highp float;varying vec2 v;uniform vec3 cm;uniform sampler2D tB,tR;uniform float t,wat,wav,soft,dim,cn,asp,pas;uniform vec4 ch[4];uniform vec3 gl[4],sun;uniform vec2 res;${NOI}${SHD}
float wh(vec2 p){return v3n(vec3(p*vec2(7.,3.6)+vec2(t*.12,-t*.3),t*.35))+.5*v3n(vec3(p*vec2(17.,8.)-vec2(t*.3,t*.2),t*.5+5.));}
void main(){if(pas>.5){gl_FragColor=vec4(0.,0.,0.,1.);return;}
 float sy=1.-v.y,g=smoothstep(.47,.6,sy),d=${FO}/(sy-(${YH}));vec2 P=vec2((v.x-.5)*asp*d/${FO},d);vec3 c=texture2D(tB,v).rgb*dim*mix(vec3(1.),vec3(.7,.95,1.35),1.-dim);
 if(g>0.){float wm=0.;vec2 rp=vec2(0.);float ds=1.;
  if(wat>0.||wav>0.){float a=wh(P),x=wh(P+vec2(.01,0.)),y=wh(P+vec2(0.,.01));rp=vec2(a-x,a-y)*(.16+1.5*wav)*mix(1.,.3,smoothstep(2.9,4.6,d));
   for(int i=0;i<4;i++){if(float(i)>=cn)break;vec2 q=(P-ch[i].xy)*vec2(1.,1.);float r=length(q),w=ch[i].z;rp+=normalize(q+1e-4)*sin(r*95.-t*7.)*.045*exp(-r/(w*1.1+.01))*smoothstep(w*.25,w*.7,r)*ch[i].w;}
   if(wat>0.){float n=v3n(vec3(P*vec2(3.2,1.5)+4.,1.))*.65+v3n(vec3(P*vec2(9.,4.5),3.))*.35,nr=0.;for(int i=0;i<4;i++){if(float(i)>=cn)break;nr=max(nr,1.-smoothstep(.0,1.,length((P-ch[i].xy)*vec2(1.,.55))/(ch[i].z*2.4+.05)));}float h=1.02-wat*.9;wm=smoothstep(h,h+.07,n+nr*.5)*g;}
   vec2 uv=v+rp*vec2(.55,.9);vec4 m=texture2D(tR,(uv-cm.xy)*cm.z+.5);vec3 b=texture2D(tB,vec2(uv.x,clamp(2.*.47-uv.y+.0,.02,.98))).rgb*dim,wc=mix(b*.8+vec3(.02,.04,.05),m.rgb*.9,m.a);float sp=pow(clamp(rp.y*9.+.18,0.,1.),5.);wc+=sun*sp*.55*dim*(.35+wav);
   vec3 bed=c*mix(vec3(1.),vec3(.55,.62,.62),wm);float fr=mix(.62,.86,smoothstep(1.,.55,sy));c=mix(c,mix(bed,wc,fr),wm);
   if(wav>0.){float ca=pow(1.-abs(fract(a*1.6)-.5)*2.,3.)*.6+pow(1.-abs(fract(a*1.6)-.5)*2.,14.)*.4;c+=c*sun*ca*.62*wav*g*dim*(1.-wm*.7);}}
  if(soft>0.){/* 가리는 것과의 거리를 재어, 멀수록 넓게 흐린다 */vec4 q=lm*vec4(P.x,0.,P.y,1.);float an=q3(vec3(floor(v*res),1.))*6.283,z=q.z-.004,bz=0.,bn=0.;for(int i=0;i<10;i++){float r=sqrt((float(i)+.5)/10.)*(.006+.03*soft),a=an+float(i)*2.4;float e=ld(q.xy+vec2(cos(a),sin(a))*r);if(e<z){bz+=e;bn+=1.;}}
   if(bn>0.){float pr=clamp((z-bz/bn)*.42*(.25+1.6*soft),.0016,.05),s=0.;for(int i=0;i<20;i++){float r=sqrt((float(i)+.5)/20.)*pr,a=an+float(i)*2.4;s+=step(ld(q.xy+vec2(cos(a),sin(a))*r),z);}ds=1.-s/20.*min(1.,soft*2.5)*.62*g*(1.-wm*.5);}}
  for(int i=0;i<4;i++){if(float(i)>=cn)break;vec2 q=(P-ch[i].xy)*vec2(1.,.8);float r=length(q)/(ch[i].z*1.25);ds*=1.-(.62-.1*min(1.,soft*3.))*ch[i].w*pow(max(0.,1.-r),1.5)*(1.-wm*.6);c+=gl[i]*(c*.9+.12)*.8*exp(-dot(q,q)/(ch[i].z*ch[i].z*5.+.004));}
  c*=mix(vec3(ds),vec3(1.),vec3(.0,.03,.08)*(1.-ds));}
 gl_FragColor=vec4(c,clamp(mix(9.,min(d,9.),g)/${FAR}.,0.,1.));}`}));s.ground.frustumCulled=false;s.ground.renderOrder=-9;
  /* 풀숲: 한 장을 수백 번 찍는다 */
  const ats=(c,m)=>{const t=new T.CanvasTexture(c);t.anisotropy=4;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;return t};
  const hs=(i,k)=>{const x=Math.sin(i*91.7+k*47.3)*43758.5453;return x-Math.floor(x)};
  {const g=new T.InstancedBufferGeometry(),p=[],uv=[],ix=[];let n=0;for(const an of[-.35,.75])for(let j=0;j<=4;j++){for(const x of[-.5,.5]){p.push(x*Math.cos(an),j/4,x*Math.sin(an));uv.push(x+.5,j/4)}if(j)ix.push(n+j*2-2,n+j*2-1,n+j*2,n+j*2,n+j*2-1,n+j*2+1);if(j===4)n+=10}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);
   const N=230,I=[],J=[];for(let i=0;i<N;i++){/* 앞줄, 양옆, 먼 뒤에 심고 가운데는 비워 친구가 보이게 한다 */const k=i%5,front=k===0||k===3,back=k===2;let d=front?2.6+hs(i,1)*.12:back?3.75+hs(i,1)*.32:2.72+hs(i,1)*1.05,hw=A/2*d/FO,x=front||back?(hs(i,2)*2-1)*hw*1.08:(hs(i,2)<.5?-1:1)*hw*(.62+hs(i,3)*.5);const sz=(front?.075+.07*hs(i,4)*(.5+Math.abs(x/hw)):back?.028+.03*hs(i,4):.075+.075*hs(i,4));I.push(x,d,sz,hs(i,5));J.push([0,0,1,3,0,2,1,0][hs(i,6)*8|0],hs(i,7)<.5?-1:1,.72+.5*hs(i,8),i/N)}
   g.setAttribute('aI',new T.InstancedBufferAttribute(new Float32Array(I),4));g.setAttribute('aJ',new T.InstancedBufferAttribute(new Float32Array(J),4));g.instanceCount=N;s.gN=N;
   s.grass=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...s.U,map:{value:ats(plants())},amt:{value:0},tone:{value:new T.Vector3(1,1,1)}},vertexShader:`attribute vec4 aI,aJ;varying vec2 u;varying vec3 k;varying float vd,vl;uniform float t,amt,cn;uniform vec4 ch[4];${PROJ}
void main(){float gr=smoothstep(aJ.w,aJ.w+.12,amt*1.12);vec3 p=position*aI.z*(.55+.6*amt)*gr;p.x*=aJ.y;vec3 P=vec3(aI.x+p.x,p.y,aI.y-p.z);float y=position.y*position.y*aI.z;P.x+=y*(.2*sin(t*1.5+aI.x*6.+aI.y*2.)+.08*sin(t*3.7+aI.w*20.)+.08);
 /* 친구가 지나가면 풀이 비켜 눕는다 */for(int i=0;i<4;i++){if(float(i)>=cn)break;vec2 q=vec2(aI.x,aI.y)-ch[i].xy;float r=length(q*vec2(1.,.7));P.x+=sign(q.x+.0001)*y*1.1*exp(-r*r/(ch[i].z*ch[i].z*1.6+.0004));}
 u=(vec2(mod(aJ.x,2.),1.-floor(aJ.x/2.))+vec2(uv.x,uv.y*.985+.004))*.5;k=vec3(aJ.z*(.5+.62*position.y));k*=mix(vec3(1.),vec3(1.12,1.04,.8),aI.w);vd=P.z;vl=(lm*vec4(P,1.)).z;gl_Position=place(P);}`,fragmentShader:`precision highp float;uniform sampler2D map;uniform float stg,pas,dim;uniform vec3 tone;varying vec2 u;varying vec3 k;varying float vd,vl;${OUTF}
void main(){vec4 m=texture2D(map,u);if(m.a<.42)discard;vec3 c=m.rgb/max(m.a,.42)*k;c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.78)*tone;float th=gl_FrontFacing?1.:1.12;gl_FragColor=fin(c*th*dim,vec3(0.),vd,vl);}`}));s.grass.frustumCulled=false}
  /* 흩날리는 잎 */
  {const g=new T.InstancedBufferGeometry(),b=new T.PlaneGeometry(1,1,4,4);g.index=b.index;g.attributes.position=b.attributes.position;g.attributes.uv=b.attributes.uv;const N=520,I=[];for(let i=0;i<N;i++)I.push(hs(i,11),hs(i,12),hs(i,13),hs(i,14));g.setAttribute('aI',new T.InstancedBufferAttribute(new Float32Array(I),4));g.instanceCount=N;s.fN=N;const ft=ats(mk(4,4));ft.image=flakes(ft);ft.needsUpdate=true;
   s.flake=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...s.U,map:{value:ft},kd:{value:0}},vertexShader:`attribute vec4 aI;varying vec2 u;varying float vd,vl,sh;varying vec3 tn;uniform float t,kd;${PROJ}
void main(){float d=2.35+aI.z*2.9,top=1.05,sp=.05+.045*aI.w,y=mod(aI.y*top-t*sp,top),hw=asp*.5*d/${FO}*1.25,x=mod(aI.x*2.*hw+t*(.035+.03*aI.w)+sin(t*.9+aI.w*40.)*.05,2.*hw)-hw;
 float a=t*(1.1+aI.x*1.7)+aI.y*30.,b=t*(.8+aI.w)+aI.x*30.;/* 땅에 닿으면 잠깐 누워 있다 */float ly=smoothstep(.05,.0,y);a=mix(a,1.45,ly);vec3 p=vec3(position.xy,0.);p.z=(p.x*p.x+p.y*p.y*.4)*.55*sin(b);p*=(kd<.5?.021:.034)*(.55+.95*aI.w*aI.w);
 float c=cos(b),s=sin(b);p.xy=vec2(p.x*c-p.y*s,p.x*s+p.y*c);c=cos(a);s=sin(a);p.yz=vec2(p.y*c-p.z*s,p.y*s+p.z*c);vec3 P=vec3(x+p.x,max(.004,y+p.y),d-p.z);sh=.8+.34*abs(c);tn=mix(vec3(1.),vec3(1.1,.93,.8),aI.w);u=vec2((uv.x+kd)*.25,uv.y);vd=P.z;vl=(lm*vec4(P,1.)).z;gl_Position=place(P);}`,fragmentShader:`precision highp float;uniform sampler2D map;uniform float stg,pas,dim,kd;varying vec2 u;varying float vd,vl,sh;varying vec3 tn;${OUTF}
void main(){vec4 m=texture2D(map,u);if(m.a<.45)discard;vec3 c=m.rgb/m.a;if(kd>.5&&kd<1.5)c.g+=c.r*.5*(1.1-tn.z)*2.2;gl_FragColor=fin(min(c*sh*tn,vec3(1.))*mix(.35,1.,dim),vec3(0.),vd,vl);}`}));s.flake.frustumCulled=false}
  s.sc=new T.Scene();s.sc.autoUpdate=false;s.sc.add(s.ground,s.grass,s.flake);s.cam=new T.OrthographicCamera(-1,1,1,-1,0,1);
  /* 화면 전체에 거는 것 */
  s.qs=new T.Scene();s.q=new T.Mesh(new T.PlaneGeometry(2,2),null);s.q.frustumCulled=false;s.qs.add(s.q);const fs=(f,u)=>new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:FQ,fragmentShader:'precision highp float;varying vec2 v;'+f});
  s.mFog=fs(`uniform vec3 cm;uniform sampler2D tC;uniform float t,den,asp,cn;uniform vec4 ch[4];uniform vec3 gl[4],sun,fc;uniform vec2 res;${NOI}${SHD}
void main(){vec2 w=(v-.5)/cm.z+cm.xy;float D=min(texture2D(tC,v).a*${FAR}.,8.),sy=1.-w.y,n0=2.1,ds=(D-n0)/14.;float jt=fract(52.9829189*fract(dot(floor(v*res*.5),vec2(.06711056,.00583715))));vec3 S=vec3(0.);float T=1.;
 for(int i=0;i<14;i++){float d=n0+(float(i)+jt)*ds;vec3 P=vec3((w.x-.5)*asp*d/${FO},1.-(sy-(${YH}))*d/${FO},d);float n=v3n(P*vec3(5.,8.,3.)+vec3(-t*.16,t*.03,t*.07))*.62+v3n(P*vec3(13.,17.,8.)+vec3(-t*.3,0.,0.))*.38;float de=den*(exp(-max(P.y,0.)*4.2)*smoothstep(.22,.72,n)*.8+.07+.05*n);
  vec4 q=lm*vec4(P,1.);float s=1.;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)s=step(q.z-.006,ld(q.xy));/* 나뭇잎 사이로 새는 햇살 */float sl=P.x+P.y*.62,go=v3n(vec3(sl*16.+t*.05,d*.35,t*.1))*.66+v3n(vec3(sl*34.-t*.04,d*.5,t*.16+4.))*.34;go=smoothstep(.36,.72,go);vec3 li=fc*(.88+.12*n)+sun*s*go*(.45+.75*smoothstep(-.05,.8,P.y));
  for(int k=0;k<4;k++){if(float(k)>=cn)break;vec3 e=vec3(ch[k].x,ch[k].z*1.2,ch[k].y)-P;li+=gl[k]*.05/(dot(e,e)+.035);}
  float a=exp(-de*ds);S+=T*(1.-a)*li;T*=a;}gl_FragColor=vec4(S,T);}`,{...s.U,tC:{value:null},den:{value:0},fc:{value:col([.8,.84,.86])}});
  s.mBlur=fs('uniform sampler2D tC;uniform vec2 px;void main(){vec3 c=texture2D(tC,v).rgb*.196;c+=(texture2D(tC,v+px*1.41).rgb+texture2D(tC,v-px*1.41).rgb)*.297;c+=(texture2D(tC,v+px*3.29).rgb+texture2D(tC,v-px*3.29).rgb)*.0945;c+=(texture2D(tC,v+px*5.2).rgb+texture2D(tC,v-px*5.2).rgb)*.0105;gl_FragColor=vec4(c,1.);}',{tC:{value:null},px:{value:new T.Vector2()}});
  s.mEnd=fs(`uniform sampler2D tC,tF,b0,b1,b2;uniform float fg,bl;uniform vec2 fp;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec3 c=texture2D(tC,v).rgb;if(fg>0.){vec4 f=(texture2D(tF,v+fp*vec2(.5,1.))+texture2D(tF,v+fp*vec2(-1.,.5))+texture2D(tF,v+fp*vec2(-.5,-1.))+texture2D(tF,v+fp*vec2(1.,-.5)))*.25;c=c*f.a+f.rgb;}if(bl>0.){vec3 b=(texture2D(b0,v).rgb*.55+texture2D(b1,v).rgb*.8+texture2D(b2,v).rgb*1.1)*bl;c=c+b*(1.-c*.45);}gl_FragColor=vec4(c+(h(gl_FragCoord.xy)-.5)*.008,1.);}`,{tC:{value:null},tF:{value:null},b0:{value:null},b1:{value:null},b2:{value:null},fg:{value:0},bl:{value:0},fp:{value:new T.Vector2()}});
  return s}
function free(){if(!S)return;S.T.forEach(t=>t.dispose());S.sh.dispose();S.bt.dispose();for(const m of[S.ground,S.grass,S.flake]){m.geometry.dispose();const x=m.material.uniforms.map;if(x)x.value.dispose();m.material.dispose()}[S.mFog,S.mBlur,S.mEnd].forEach(m=>m.dispose());S.q.geometry.dispose();S=null}
const quad=(m,to)=>{S.q.material=m;S.R.setRenderTarget(to);S.R.render(S.qs,S.cam)};
/* 한 장면. bg(g, 바뀌었나): 배경을 그려 넣는다. 돌려주는 것은 다 그린 캔버스 */
function paint(R,W,H,L,f,now,bg,air,cm){f=clean(f);if(!S||S.R!==R){free();S=make(R,W,H)}const s=S,U=s.U,t0=performance.now();
  if(s.last&&t0-s.last<400){/* 느린 기기에서는 조금 작게 그려 끊기지 않게 한다 */s.slow=s.slow*.95+(t0-s.last)*.05;if(++s.n>50&&s.slow>58&&s.k>.6){s.targets(s.k>.8?.75:.56);s.n=0;s.slow=30}}s.last=t0;
  {const b=bg();if(b.v!==s.bv||s.bt.image!==b.cv){s.bt.image=b.cv;s.bv=b.v;s.bt.needsUpdate=true}}SH.cm.value.set(cm?cm.x:.5,cm?1-cm.y:.5,cm?cm.z:1);const px=L.map(c=>{const z=(c.y-YH)*H;return{x:(c.x*W-W/2)/z,d:FO*H/z,k:c.px/z,w:Math.max(.03,c.wd/z),jy:c.jy}});
  U.t.value=now;U.wat.value=f.refl;U.wav.value=f.nrm;U.soft.value=f.soft;U.cn.value=L.some(c=>c.air)?0:Math.min(4,L.length);U.tR.value=s.ref.texture;U.tS.value=s.sh.texture;const night=f.glow;U.dim.value=1-.62*night;U.sun.value.set(1,.95,.84).multiplyScalar(1-.72*night);
  const had=[];L.forEach((c,i)=>{const p=px[i];c.o.U.org.value.set(p.x,p.jy*p.k,p.d,p.k);if(i<4){U.ch.value[i].set(p.x,p.d,p.w,1/(1+p.jy*3));const a=c.o.S.avg,m=Math.max(...a,40);U.gl.value[i].set(.25+.75*a[0]/m,.2+.7*a[1]/m,.12+.7*a[2]/m).multiplyScalar(f.glow*.9)}had.push(c.o.scene);s.sc.add(c.o.scene)});
  s.grass.visible=f.leaf>0;s.grass.material.uniforms.amt.value=f.leaf;{const m=Math.max(...air,.05),l=.72+.34*Math.min(1,m*1.2);s.grass.material.uniforms.tone.value.set(...air.map(v=>(.72+.28*v/m)*l))};s.flake.visible=f.many>0;s.flake.material.uniforms.kd.value=f.manyK;s.flake.geometry.instanceCount=Math.round(40+(s.fN-40)*f.many);
  const pas=(n,to,al)=>{SH.pas.value=n;R.setRenderTarget(to);R.setClearColor(al[0],al[1]);R.clear();s.ground.visible=n===0;L.forEach(c=>c.o.pass&&c.o.pass(n));R.render(s.sc,s.cam)},auto=R.autoClear;SH.stg.value=1;R.autoClear=false;
  try{if(f.soft>0||f.fog>0)pas(2,s.sh,[0xffffff,1]);if(f.refl>0)pas(3,s.ref,[0,0]);pas(0,s.main,[0,1]);const bl=f.glow;
    if(bl>0){pas(1,s.em,[0,1]);let src=s.em.texture;for(const[a,b]of s.b){const m=s.mBlur.uniforms;m.tC.value=src;m.px.value.set(1/a.width,0);quad(s.mBlur,a);m.tC.value=a.texture;m.px.value.set(0,1/a.height);quad(s.mBlur,b);src=b.texture}}
    if(f.fog>0){const m=s.mFog.uniforms;m.tC.value=s.main.texture;m.den.value=f.fog*.85;const k=1-.74*night;m.fc.value.set(...air.map(v=>(v*.55+.44)*k));quad(s.mFog,s.fog)}
    const e=s.mEnd.uniforms;e.tC.value=s.main.texture;e.tF.value=s.fog.texture;e.fg.value=f.fog;e.fp.value.set(1/s.fog.width,1/s.fog.height);e.bl.value=bl*1.05;e.b0.value=s.b[0][1].texture;e.b1.value=s.b[1][1].texture;e.b2.value=s.b[2][1].texture;quad(s.mEnd,null)}
  finally{SH.stg.value=0;SH.pas.value=0;R.autoClear=auto;R.setRenderTarget(null);R.setClearColor(0,0);had.forEach(h=>s.sc.remove(h))}
  return R.domElement}
return{LIST,KINDS,PRE,V,F,OUTF,PROJ,uni,dress,defs,clean,on,paint,free,get s(){return S}}})();
