/* 새의 몸짓: 새마다 다른 버릇을 시간으로만 계산한다(같은 시각이면 늘 같은 몸짓이라 영상에도 그대로 담긴다).
   at(무리, 초, 번호, 제자리) → {x,y 몸길이 단위, r 몸 기울기, sx 바라보는 쪽, hd 고개(아래가 +), tl 꼬리(위가 +), fly 날개 편 정도, ph 날갯짓, sing}
   draw는 그림 한 장을 세로 띠로 나누어 고개와 꼬리를 따로 움직인다 */
window.Flit=(()=>{
const{cl,hs,mk}=Works,sin=Math.sin,cos=Math.cos,PI=Math.PI,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},E=u=>ss(0,.16,u)*(1-ss(.84,1,u));
/* 무리마다: 한 몸짓의 길이, 움직이는 폭, 날갯짓 빠르기, 버릇(앞의 것일수록 이름난 버릇) */
const G={
 s:[2.3,.9,13,['hop','look','fly','tail','sing','hop','preen','look']],
 wag:[2.5,1.1,12,['run','wag','wag','run','fly','look']],
 t:[2.7,1.1,11,['run','stop','sing','hop','tail','fly','peck']],
 w:[2.7,.5,10,['climb','drill','climb','drill','look','drill']],
 k:[2.9,1,15,['still','dive','still','look','tail']],
 hoo:[2.8,1,8,['walk','peck','peck','crest','fly','look']],
 d:[2.9,1,10,['walk','peck','walk','coo','fly','look']],
 c:[2.8,1,7,['side','caw','hop','look','fly','caw','peck']],
 f:[3.2,1.1,10,['walk','peck','scratch','walk','look','peck']],
 o:[3.4,0,5,['tilt','still','turn','tilt','look','still']],
 r:[5,1.2,4.5,['circle','look','circle','preen','fly']],
 hov:[4.2,1,14,['hover','look','hover','fly']],
 i:[3.4,1.5,9,['swoop','swoop','look','swoop','preen']],
 l:[4.2,1.3,4.5,['glide','look','glide','walk','hover','preen']],
 h:[3.6,.9,4.5,['stalk','still','stab','stalk','preen','stab','fly']],
 cr:[3.6,.9,4.5,['dance','stalk','sing','dance','peck','stalk']],
 u:[3.4,1,9,['swim','dabble','swim','shake','swim','look','preen']],
 v:[3.6,1,8,['swim','under','swim','look','shake']],
 p:[2.3,1.2,12,['run','stop','peck','run','stop','peck','fly']]};
const AL={g:'v',b:'v',n:'h',a:'p',e:'l'};
/* 이름으로 무리 찾기. 도감에 없는 사진은 작은 새로 본다 */
const KEY={wood:'w',king:'k',wag:'wag',kestrel:'hov',heron:'h',egret:'h',duck:'u',gull:'l',plover:'p',magpie:'c',tit:'s',sparrow:'s'};
function of(n){n=String(n||'').replace(/^b:/,'');if(KEY[n])return KEY[n];if(/할미새/.test(n))return'wag';if(/황조롱이/.test(n))return'hov';if(/두루미/.test(n))return'cr';if(/후투티/.test(n))return'hoo';const b=window.Birds&&(Birds.by(n)||(window.Names&&(q=>q&&Birds.by(q.n))(Names.sp(n)))),s=b?b.sh:'s';return G[s]?s:AL[s]||'s'}
const lean=s=>({r:.85,hov:.7,hoo:.5,l:.2,h:.45,t:.35,d:.3,c:.25,i:.25}[s]||.3);
const MOVE={hop:1,fly:1,run:1,walk:1,side:1,swoop:1,swim:1,stalk:1,glide:1,under:1,climb:1},AIR={fly:1,swoop:1,glide:1,circle:1,hover:1,dive:1};
/* 제자리에 앉아 있을 때는 옮겨 가는 몸짓을 비슷한 앉은 몸짓으로 바꾼다 */
const STAY={fly:'flut',swoop:'flut',glide:'flut',circle:'flut',hover:'flut',dive:'still',run:'tail',walk:'nod',side:'caw',swim:'look',under:'preen',stalk:'look',dance:'sing',climb:'drill',hop:'hop0',dabble:'preen',scratch:'peck'};
const pick=(g,k,i)=>k<0?g[3][0]:hs(k*1.7+3,i*.73+1)<.3?g[3][(Math.abs(i)|0)%g[3].length]:g[3][Math.floor(hs(k,i%61+2)*g[3].length)];
function place(g,k,i){for(let j=k;j>k-80&&j>=0;j--)if(MOVE[pick(g,j,i)])return[(hs(j,i%53+9)*2-1)*g[1],j];return[0,-1]}
/* 나무를 타는 새가 지금 붙어 있는 높이 */
function up(g,k,i){for(let j=k;j>k-80&&j>=0;j--)if(pick(g,j,i)==='climb')return(hs(j,i%47+4)-.5)*.62;return 0}
function at(sh,t,i=0,stay){const g=G[sh]||G.s;t=Math.max(0,t)+hs(i,7)*g[0];const D=g[0],k=Math.floor(t/D),u=t/D-k,e=E(u);let a=pick(g,k,i);const o={x:0,y:0,r:0,sx:1,hd:0,tl:sin(t*1.7+i)*.02,fly:0,ph:t*g[2],sing:0,pv:.5,br:1+.008*sin(t*3+i),act:a};
  if(stay)a=STAY[a]||a;else{const[p1]=place(g,k,i),[p0,j0]=place(g,k-1,i),[pb]=j0<1?[0]:place(g,j0-1,i),d0=j0<0?1:Math.sign(p0-pb)||1,d1=MOVE[a]?Math.sign(p1-p0)||1:d0;o.x=p0;o.sx=d0===d1?d0:d0+(d1-d0)*ss(0,.14,u);if(sh==='w'){o.y=up(g,k,i);o.x=0;o.sx=1}const q=MOVE[a]?ss(.1,.94,u):0;
    if(MOVE[a]&&a!=='climb'&&a!=='hop'&&a!=='run')o.x=p0+(p1-p0)*q;
    if(a==='hop'){const n=Math.max(2,Math.round(Math.abs(p1-p0)*3)),v=cl((u-.12)/.76)*n,m=Math.min(n,Math.floor(v)),f=ss(.2,.8,v-m);o.x=p0+(p1-p0)*Math.min(1,(m+f)/n);o.y=-Math.abs(sin(f*PI))*.13*(m<n?1:0);o.r=-sin(f*PI)*.08}
    else if(a==='run'){/* 쪼르르 달리다 뚝 멈춘다 */o.x=p0+(p1-p0)*(ss(.1,.4,u)*.55+ss(.6,.88,u)*.45);const m=u>.1&&u<.4||u>.6&&u<.88;o.y=m?-Math.abs(sin(t*17))*.012:0;o.hd=m?.06:-.06*e}
    else if(a==='climb'){const n=5,v=u*n,m=Math.floor(v),f=ss(.1,.5,v-m);const y0=up(g,k-1,i),y1=up(g,k,i);o.x=0;o.sx=1;o.y=y0+(y1-y0)*(m+f)/n;o.r=-.06*sin(f*PI);o.hd=-.05*sin(f*PI)}
    else if(a==='walk'){o.hd=.1*sin(t*7)*e;o.y=-.012*Math.abs(sin(t*7));o.r=.025*sin(t*7)*e}
    else if(a==='side'){o.sx=d0;o.y=-Math.abs(sin(u*PI*6))*.045*e;o.r=.05*sin(u*PI*6)*e}
    else if(a==='stalk'){/* 한 발씩 천천히, 머리는 남겨 두었다가 */o.x=p0+(p1-p0)*(q+sin(q*PI*6)/(PI*6)*.8);o.hd=.07*sin(q*PI*6)*e;o.r=.02*sin(q*PI*6)*e}
    else if(a==='swim'||a==='under'){o.pv=.1;o.y=sin(t*1.9)*.018;o.r=sin(t*1.9+.8)*.025;o.hd=.045*sin(t*4)*e;if(a==='under'){const z=ss(.16,.34,u)*(1-ss(.62,.8,u));o.r+=.95*sin(ss(.14,.5,u)*PI);o.y+=.34*z;o.sink=z}}
    else if(AIR[a]){o.fly=E(u);o.pv=0}
    if(a==='fly'){o.y=-sin(ss(.06,.94,u)*PI)*(.42+.25*hs(k,i));o.r=(-.16+.3*u)*e;if(sh==='s'||sh==='w')o.y+=sin(u*PI*5)*.05*e/* 물결치듯 난다 */}
    else if(a==='swoop'){o.y=(-sin(u*PI)*.6+sin(u*PI*2)*.28)*e;o.r=(-.1+.34*cos(u*PI*2))*e*-.6;o.ph=t*(u>.3&&u<.72?1.2:g[2])}
    else if(a==='glide'){o.y=-.5*e+sin(t*1.3)*.05*e;o.r=sin(t*1.1)*.07*e;o.ph=u<.28||u>.8?o.ph:.9+sin(t*1.4)*.22}
    else if(a==='circle'){const c=u*PI*2;o.x=p0+sin(c)*.95*e;o.y=(-.55+cos(c)*.24)*e;o.sx=d0*cl(cos(c)*3.2,-1,1);o.r=sin(c)*.14*e;o.ph=u<.16||u>.84?o.ph:.95+sin(t*1.1)*.16}
    else if(a==='hover'){o.y=-.5*e+sin(t*2.1)*.025*e;o.r=-.2*e;o.hd=.16*e;o.tl=-.12*e;o.ph=t*(sh==='l'?8:15)}
    /* 선 채로 떠 있지 않게, 날 때는 몸을 눕힌다 */
    if(a!=='dive'&&AIR[a])o.r+=lean(sh)*o.fly*(a==='hover'?.7:1);
    if(a==='dive'){/* 물로 내리꽂았다 돌아온다 */const z=sin(ss(.22,.8,u)*PI);o.y=z*.62-.12*e;o.x=p0+z*.5*d0;o.r=(.85*ss(.2,.34,u)*(1-ss(.44,.58,u))-.35*ss(.55,.66,u)*(1-ss(.74,.84,u)));o.ph=u<.46?.2+u:o.ph}}
  const P=(n,w=.62)=>{const v=cl((u-.14)/.72)*n,f=v%1;return v>=n?0:Math.pow(sin(f*PI),w<1?2:1)};
  if(a==='look'){const z=hs(k,i+3)-.5,q=u<.4?1:u<.5?1-(u-.4)*20:-1;o.hd=(-.1+.1*q*Math.sign(z))*e;if(!stay&&z>.12)o.sx*=u>.34&&u<.66?cl(1-sin((u-.34)/.32*PI)*6,-1,1):1}
  else if(a==='peck'){const p=P(3);o.r=.46*p;o.hd=.16*p;o.tl+=.05*p}
  else if(a==='stab'){const z=ss(.1,.42,u)*(1-ss(.5,.53,u)),p=ss(.5,.55,u)*(1-ss(.66,.84,u));o.hd=-.1*z+.34*p;o.r=.3*p-.04*z}
  else if(a==='sing'||a==='caw'||a==='coo'){const c=a==='caw',n=c?P(3):.5+.5*sin(t*(a==='coo'?5:13));o.hd=(c?.1-.26*n:-.17-.05*n)*e;o.r=(c?.1-.2*n:-.07)*e;o.tl+=(c?-.1*n:sin(t*13)*.03)*e;o.sing=e;o.br+=.025*n*e}
  else if(a==='preen'){o.hd=(.13+.05*sin(t*8))*e;o.r=-.07*e;o.sx*=1-.28*e;o.tl+=.05*e;o.br+=.03*e}
  else if(a==='tail'||a==='wag'){const f=a==='wag'?9:6;o.tl+=(a==='wag'?.17:.12)*sin(t*f)*e*(a==='wag'||u%.5<.3?1:.2);o.r+=(a==='wag'?.05:.02)*sin(t*f)*e;o.hd+=-.03*e}
  else if(a==='hop0'){const v=P(2);o.y=-.1*v;o.r=-.05*v;o.sx*=1}
  else if(a==='flut'){/* 앉은 채 날개를 털썩 편다 */o.fly=.72*e;o.y=-.045*Math.abs(sin(t*6))*e;o.r=-.1*e;o.tl-=.08*e;o.ph=t*Math.min(g[2],10)}
  else if(a==='drill'){const p=u>.14&&u<.42||u>.54&&u<.84;o.hd=p?.07*sin(t*26):-.05*e;o.r=p?.03*sin(t*26):-.04*e}
  else if(a==='still')o.hd=-.04*e;
  else if(a==='stop'){o.hd=-.12*e;o.r=-.05*e;o.tl+=.07*sin(t*5)*e}
  else if(a==='nod'){o.hd=.09*sin(t*6)*e}
  else if(a==='crest'){o.hd=-.13*e;o.br+=.035*e}
  else if(a==='tilt'){o.r=.24*e*(hs(k,i+5)>.5?1:-1);o.hd=.03*sin(t*2)*e}
  else if(a==='turn'){o.sx*=cl(1-sin(u*PI)*2.6,-1,1)}
  else if(a==='scratch'){o.r=.14*e+.05*sin(t*11)*e;o.x-=.03*sin(t*11)*e;o.hd=.13*e}
  else if(a==='dabble'){o.pv=.1;const z=ss(.14,.3,u)*(1-ss(.7,.88,u));o.r=1.05*z+.04*sin(t*7)*z;o.y=.1*z;o.tl+=.06*sin(t*9)*z}
  else if(a==='shake'){o.pv=.1;o.r=.05*sin(t*19)*e;o.tl+=.13*sin(t*15)*e;o.hd=.04*sin(t*17)*e;o.fly=.3*e}
  else if(a==='dance'){const j=P(2,2);o.y=-.3*j;o.fly=.8*e;o.hd=-.16*e*(.4+.6*j);o.r=.07*sin(t*3)*e;o.ph=t*5}
  return o}
/* 어두운 쪽 깃 빛깔: 날개를 그릴 때 쓴다 */
const TN=new WeakMap();function tone(im){if(TN.has(im))return TN.get(im);const c=mk(24,24),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,24,24);const d=x.getImageData(0,0,24,24).data,A=[];for(let i=0;i<d.length;i+=4)if(d[i+3]>150)A.push([d[i]+d[i+1]+d[i+2],d[i],d[i+1],d[i+2]]);A.sort((u,v)=>u[0]-v[0]);const m=A.slice(0,Math.max(1,A.length*.5|0)),v=m.length?[1,2,3].map(j=>Math.round(m.reduce((s,e)=>s+e[j],0)/m.length)):[90,80,70];TN.set(im,v);return v}
function wing(g,w,h,ph,op,col,near){const N=9,L=w*.74*(.3+.7*op),c=(k,a)=>`rgba(${col.map(v=>Math.round(v*k+(k>1?0:0))).map(v=>Math.min(255,v)).join()},${a})`,A=[],B=[];for(let i=0;i<=N;i++){const u=i/N,th=.12+.95*sin(ph-u*.9)*op,up=sin(th)*u*L,out=cos(th)*u*L*.26*(near?1:-1),ch=w*.25*(1-u*u*.7),x=w*.1-u*u*w*.28;A.push([x+w*.07*(1-u),-h*.1-up+out]);B.push([x-ch*(i%2?1.1:.93),-h*.1-up+out+ch*.2])}
  g.beginPath();A.forEach(p=>g.lineTo(...p));for(let i=N;i>=0;i--)g.lineTo(...B[i]);g.closePath();g.fillStyle=c(near?1.12:.78,.97);g.fill();g.lineWidth=Math.max(.8,w*.008);g.lineJoin=g.lineCap='round';g.strokeStyle=c(.5,.75);g.stroke();g.strokeStyle=c(near?1.7:1.2,.55);g.beginPath();for(let i=2;i<N;i++){g.moveTo(A[i][0]*.55+B[i][0]*.45,A[i][1]*.55+B[i][1]*.45);g.lineTo(B[i][0]*.92+A[i][0]*.08,B[i][1]*.92+A[i][1]*.08)}g.stroke()}
/* 고개와 꼬리를 따로 움직여 그리기. 가운데가 (0,0)이고 그림은 오른쪽을 본다 */
function strips(g,im,w,h,p){if(Math.abs(p.hd)<.004&&Math.abs(p.tl)<.004){g.drawImage(im,-w/2,-h/2,w,h);return}const n=22,q=im.width/n,s=w/n,D=u=>{const a=cl((u-.1)/.4),b=cl((-u-.14)/.36);return(p.hd*a*a*(3-2*a)-p.tl*b*b)*w*.62};/* 띠마다 비스듬히 기울여 계단이 지지 않게 잇는다 */for(let i=0;i<n;i++){const y0=D(i/n-.5),y1=D((i+1)/n-.5),e=i<n-1?Math.min(1,q):0;g.save();g.transform(1,(y1-y0)/s,0,1,-w/2+i*s,y0);g.drawImage(im,i*q,0,q+e,im.height,0,-h/2,s*(1+e/q),h);g.restore()}}
/* 몸짓대로 옮기고 기울이기(발밑을 두고) → 그리기 */
function pose(g,w,h,p,f=1){g.translate(p.x*w*f,p.y*w+h*p.pv);g.scale((Math.abs(p.sx)<.2?.2*(p.sx<0?-1:1):p.sx)*f,1);g.rotate(p.r);g.scale(1,p.br);g.translate(0,-h*p.pv)}
function draw(g,im,w,h,p){const T=p.fly>.04&&tone(im);if(T)wing(g,w,h,p.ph,p.fly,T,false);if(p.sink>.02){g.save();g.globalAlpha*=1-.75*p.sink}strips(g,im,w,h,p);if(p.sink>.02)g.restore();if(T)wing(g,w,h,p.ph,p.fly,T,true)}
/* 종이 밖으로 나가지 않게 */
function keep(p,x,w,f,W,y=1e4){const m=w*.48,a=(m-x)/w*f,b=(W-m-x)/w*f;p.x=cl(p.x,Math.min(a,b,0),Math.max(a,b,0));p.y=Math.max(p.y,Math.min(0,(w*.4-y)/w));return p}
return{at,of,keep,lean,draw,pose,strips,G}})();
