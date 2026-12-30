/* 사진 한 장에서 꽃, 잎, 곤충 여러 개 찾기. 한 점에서 물이 번지듯 넓혀 가다, 뚜렷한 가장자리에서 멈추는 덩어리를 고른다. */
(function(){
const SZ=300;
function prep(src){
  const k=SZ/Math.max(src.width,src.height),w=Math.round(src.width*k),h=Math.round(src.height*k),n=w*h,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';
  // 두 번에 나누어 줄여 무늬를 부드럽게 한다
  const m=document.createElement('canvas');m.width=w*2;m.height=h*2;const q=m.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(src,0,0,w*2,h*2);g.drawImage(m,0,0,w,h);const d=g.getImageData(0,0,w,h).data,L=new Float32Array(n*3),hsv=new Float32Array(n*3);
  const f=t=>t>.008856?Math.cbrt(t):7.787*t+.1379,l=v=>{v/=255;return v>.04045?Math.pow((v+.055)/1.055,2.4):v/12.92};
  for(let i=0;i<n;i++){const R=d[i*4],G=d[i*4+1],B=d[i*4+2],r=l(R),gg=l(G),b=l(B),x=f((.4124*r+.3576*gg+.1805*b)/.9505),y=f(.2126*r+.7152*gg+.0722*b),z=f((.0193*r+.1192*gg+.9505*b)/1.089);L[i*3]=(116*y-16)*.75;L[i*3+1]=500*(x-y);L[i*3+2]=200*(y-z);
    const M=Math.max(R,G,B),N=Math.min(R,G,B),D=M-N;hsv[i*3]=D?(M===R?((G-B)/D+6)%6:M===G?(B-R)/D+2:(R-G)/D+4)*60:0;hsv[i*3+1]=M?D/M:0;hsv[i*3+2]=M/255}
  // 가장자리를 지키는 고르기
  for(let it=0;it<2;it++){const o=L.slice();for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;let a=0,b=0,e=0,s=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const j=i+dy*w+dx,dd=(o[j*3]-o[i*3])**2+(o[j*3+1]-o[i*3+1])**2+(o[j*3+2]-o[i*3+2])**2,v=Math.exp(-dd/180);a+=o[j*3]*v;b+=o[j*3+1]*v;e+=o[j*3+2]*v;s+=v}L[i*3]=a/s;L[i*3+1]=b/s;L[i*3+2]=e/s}}
  const E=new Float32Array(n);for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;let s=0;for(let k=0;k<3;k++){const a=L[(i+1)*3+k]-L[(i-1)*3+k],b=L[(i+w)*3+k]-L[(i-w)*3+k];s+=a*a+b*b}E[i]=Math.sqrt(s)*.5}
  // 벽: 종이와 테이프(잎 카드), 초록 바탕(꽃)
  const wallL=new Uint8Array(n),wallF=new Uint8Array(n);let pp=0;for(let i=0;i<n;i++){const H=hsv[i*3],S=hsv[i*3+1],W=hsv[i*3+2],pa=(S<.2&&W>.47)||(H>185&&H<265&&S<.36&&W>.4),tp=H>97&&H<148&&S>.4&&W>.47&&W<.9;if(pa)pp++;wallL[i]=pa||tp?1:0;wallF[i]=(H>56&&H<175&&S>.17)||W<.2||(W<.4&&S<.35)||(H>6&&H<34&&S>.12&&S<.56&&W>.38)?1:0}
  return{k,w,h,n,L,E,hsv,wallL:pp>n*.1?wallL:null,wallF,wall:null}}
/* 한 점에서 번지기: 각 점에 닿으려면 넘어야 하는 가장 높은 문턱을 구한다 */
function flood(P,sx,sy){
  const{w,h,n,L,E}=P,s=sy*w+sx;let a=0,b=0,c=0,m=0;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const X=sx+dx,Y=sy+dy;if(X>=0&&Y>=0&&X<w&&Y<h){const j=(Y*w+X)*3;a+=L[j];b+=L[j+1];c+=L[j+2];m++}}a/=m;b/=m;c/=m;
  const T=new Uint8Array(n).fill(255),Q=Array.from({length:101},()=>[]),area=new Int32Array(101);const B=P.wall,cost=i=>B&&B[i]?100:Math.min(100,Math.round(Math.max(.62*Math.sqrt((L[i*3]-a)**2*.55+(L[i*3+1]-b)**2+(L[i*3+2]-c)**2),1.5*E[i])));
  T[s]=Math.min(12,cost(s));Q[T[s]].push(s);for(let t=0;t<=60;t++){const q=Q[t];for(let u=0;u<q.length;u++){const i=q[u];if(T[i]!==t)continue;area[t]++;const x=i%w,y=i/w|0;for(const j of[x?i-1:-1,x<w-1?i+1:-1,y?i-w:-1,y<h-1?i+w:-1])if(j>=0&&T[j]===255){const v=Math.max(t,cost(j));T[j]=v;Q[v].push(j)}}}
  for(let t=1;t<=60;t++)area[t]+=area[t-1];return{T,area}}
function region(P,F,t){ // 문턱 t까지의 덩어리와 그 성질
  const{w,h,n,L,hsv}=P,{T}=F;let A=0,x0=w,x1=0,y0=h,y1=0,cx=0,cy=0,ed=0,bd=0,m=[0,0,0],hs=[0,0,0,0],gx=0;for(let i=0;i<n;i++)if(T[i]<=t){const x=i%w,y=i/w|0;A++;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);cx+=x;cy+=y;for(let k=0;k<3;k++)m[k]+=L[i*3+k];const H=hsv[i*3]*Math.PI/180;hs[0]+=Math.cos(H)*hsv[i*3+1];hs[1]+=Math.sin(H)*hsv[i*3+1];hs[2]+=hsv[i*3+1];hs[3]+=hsv[i*3+2];if(!x||!y||x===w-1||y===h-1)ed++;else if(T[i-1]>t||T[i+1]>t||T[i-w]>t||T[i+w]>t){bd++;gx+=P.E[i]}}
  // 둘레 띠와의 색 차이
  let r=[0,0,0],rn=0;const R=Math.max(3,Math.round(Math.sqrt(A)*.14));for(let y=Math.max(0,y0-R);y<=Math.min(h-1,y1+R);y++)for(let x=Math.max(0,x0-R);x<=Math.min(w-1,x1+R);x++){const i=y*w+x;if(T[i]<=t)continue;let nr=false;for(const[dx,dy]of[[R,0],[-R,0],[0,R],[0,-R],[R*.7|0,R*.7|0],[-R*.7|0,R*.7|0],[R*.7|0,-R*.7|0],[-R*.7|0,-R*.7|0]]){const X=x+dx,Y=y+dy;if(X>=0&&Y>=0&&X<w&&Y<h&&T[Y*w+X]<=t){nr=true;break}}if(nr){rn++;for(let k=0;k<3;k++)r[k]+=L[i*3+k]}}
  const con=rn?Math.hypot((m[0]/A-r[0]/rn)*.8,m[1]/A-r[1]/rn,m[2]/A-r[2]/rn):0,hue=(Math.atan2(hs[1],hs[0])*180/Math.PI+360)%360,bw=x1-x0+1,bh=y1-y0+1;
  return{t,A,x0,x1,y0,y1,cx:cx/A,cy:cy/A,edge:ed/(ed+bd+1),con,sharp:bd?gx/bd:0,hue,sat:hs[2]/A,val:hs[3]/A,fill:A/(bw*bh),bw,bh,bd,m:m.map(v=>v/A)}}
function best(P,x,y,min,max){const F=flood(P,x,y),a=F.area;let b=null,bs=-1;for(let t=5;t<=52;t+=1){if(a[t]<min||a[t]>max)continue;const st=(a[Math.min(60,t+5)]-a[Math.max(0,t-3)])/a[t],s=(1/(st+.12))*Math.pow(a[t]/P.n,.16);if(s>bs){bs=s;b=t}}if(b===null)return null;const r=region(P,F,b);r.F=F;r.st=bs;return r}
// 한 점에서 뚜렷하게 멈추는 문턱이 여럿이면 모두 후보로 (잎 한 장 / 겹친 잎 두 장)
function several(P,x,y,min,max){const F=flood(P,x,y),a=F.area,st=[];for(let t=0;t<=60;t++)st[t]=(a[Math.min(60,t+4)]-a[Math.max(0,t-3)])/(a[t]+1);const R=[];for(let t=5;t<=54;t++){if(a[t]<min||a[t]>max||st[t]>.42)continue;let ok=true;for(let k=-4;k<=4;k++)if(k&&t+k>4&&t+k<=54&&(st[t+k]<st[t]-1e-6||(k<0&&st[t+k]===st[t]))){ok=false;break}if(ok&&(!R.length||a[t]>R.at(-1).A*1.12)){const r=region(P,F,t);r.F=F;r.st=st[t];R.push(r)}}return R}
const area=l=>{let a=0;for(let i=0;i<l.length;i++){const p=l[i],q=l[(i+1)%l.length];a+=p[0]*q[1]-q[0]*p[1]}return Math.abs(a)/2};
const tape=r=>r.hue>98&&r.hue<140&&r.sat>.58&&r.val>.36,paper=r=>r.sat<.16&&r.val>.62;
function hull(P,r){ // 바깥 윤곽을 조금 넉넉하게
  const{w}=P,p=[];for(let y=r.y0;y<=r.y1;y++){let a=-1,b=-1;for(let x=r.x0;x<=r.x1;x++)if(r.F.T[y*w+x]<=r.t){if(a<0)a=x;b=x}if(a>=0)p.push([a,y],[b+1,y],[a,y+1],[b+1,y+1])}
  p.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),H=q=>{const s=[];for(const v of q){while(s.length>1&&cr(s.at(-2),s.at(-1),v)<=0)s.pop();s.push(v)}s.pop();return s},u=[...H(p),...H(p.reverse())],mx=(r.x0+r.x1)/2,my=(r.y0+r.y1)/2,pad=Math.max(2,Math.sqrt(r.A)*(r.pad||.075));
  const o=[];u.forEach((a,i)=>{const b=u[(i+1)%u.length];for(let k=0;k<4;k++)o.push([a[0]+(b[0]-a[0])*k/4,a[1]+(b[1]-a[1])*k/4])});return o.map(([x,y])=>{const d=Math.hypot(x-mx,y-my)||1;return[(x+(x-mx)/d*pad)/P.k,(y+(y-my)/d*pad)/P.k]})}
const mask=(P,r)=>{const m=new Uint8Array(P.n);for(let i=0;i<P.n;i++)m[i]=r.F.T[i]<=r.t?1:0;return holes(P,m)};
const holes=(P,m)=>{const{w,h,n}=P,o=new Uint8Array(n),q=[];for(let i=0;i<n;i++){const x=i%w,y=i/w|0;if((!x||!y||x===w-1||y===h-1)&&!m[i]){o[i]=1;q.push(i)}}for(let u=0;u<q.length;u++){const i=q[u],x=i%w;for(const j of[x?i-1:-1,x<w-1?i+1:-1,i>=w?i-w:-1,i<n-w?i+w:-1])if(j>=0&&!o[j]&&!m[j]){o[j]=1;q.push(j)}}for(let i=0;i<n;i++)if(!o[i])m[i]=1;return m};
const out=(P,r)=>{const m=mask(P,r);if(P.wall)for(let i=0;i<P.n;i++)if(P.wall[i]&&!m[i])m[i]=2;return{loop:hull(P,r),box:[r.x0/P.k,r.y0/P.k,r.bw/P.k,r.bh/P.k],c:[r.cx/P.k,r.cy/P.k],hue:r.hue,sat:r.sat,score:r.score,mask:m,mw:P.w,mh:P.h}};
/* 맞닿은 것 나누기: 깎아 들어가면 잘록한 목이 끊어진다. 끊어진 조각에서 다시 키워 나눈다 */
function neck(P,r,deep){
  const{w,h,n}=P,M=mask(P,r),D=new Uint8Array(n);let cur=M.slice(),k=0;const lim=Math.sqrt(r.A)*.3;let bestS=null;
  while(++k<lim){const nx=cur.slice();let left=0;for(let i=0;i<n;i++)if(cur[i]){const x=i%w;if(!x||x===w-1||i<w||i>=n-w||!cur[i-1]||!cur[i+1]||!cur[i-w]||!cur[i+w])nx[i]=0;else left++}cur=nx;if(left<r.A*.06)break;
    const lab=new Uint8Array(n),C=[];for(let s=0;s<n;s++)if(cur[s]&&!lab[s]){const id=C.length+1;if(id>250)break;const st=[s];lab[s]=id;let a=0;while(st.length){const i=st.pop();a++;for(const j of[i-1,i+1,i-w,i+w])if(cur[j]&&!lab[j]){lab[j]=id;st.push(j)}}C.push(a)}
    const big=C.map((a,i)=>[a,i+1]).filter(q=>q[0]>Math.max(14,r.A*.03));if(big.length>1&&Math.min(...big.map(q=>Math.sqrt(q[0])))*.62+k*.55>k*1.25){bestS={lab,big,k};break}}
  if(!bestS)return[r];const own=new Uint8Array(n),q=[];bestS.big.forEach(([,id])=>{for(let i=0;i<n;i++)if(bestS.lab[i]===id){own[i]=id;q.push(i)}});for(let u=0;u<q.length;u++){const i=q[u],x=i%w;for(const j of[x?i-1:-1,x<w-1?i+1:-1,i>=w?i-w:-1,i<n-w?i+w:-1])if(j>=0&&M[j]&&!own[j]){own[j]=own[i];q.push(j)}}
  return bestS.big.map(([,id])=>{const T=new Uint8Array(n).fill(255);for(let i=0;i<n;i++)if(own[i]===id)T[i]=0;const F={T},z=region(P,F,1);z.F=F;z.st=r.st;z.so=z.A/(area(hull(P,z))*P.k*P.k);z.cutn=1;return z}).filter(z=>z.A>P.n*.0012).flatMap(z=>!deep&&z.so<.72?neck(P,z,1):[z])}
/* 곤충과 새: 사진에서 가장 드문 색이 모인 곳 */
function rare(P){const{w,h,n,L,hsv}=P,B=new Map(),key=i=>(Math.round(L[i*3]/9)+20)*10000+(Math.round(L[i*3+1]/9)+50)*100+Math.round(L[i*3+2]/9)+50;for(let i=0;i<n;i++){const k=key(i);B.set(k,(B.get(k)||0)+1)}
  let S=new Float32Array(n);for(let i=0;i<n;i++)S[i]=Math.max(0,-Math.log(B.get(key(i))/n)-3.2)*(.35+hsv[i*3+1]);for(let it=0;it<7;it++){const o=S.slice();for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;S[i]=(o[i]*2+o[i-1]+o[i+1]+o[i-w]+o[i+w])/6}}
  let pk=0;for(let i=0;i<n;i++){const x=i%w,y=i/w|0;if(x>4&&y>4&&x<w-5&&y<h-5&&S[i]>S[pk])pk=i}const th=S[pk]*.34,T=new Uint8Array(n).fill(255),q=[pk];T[pk]=0;for(let u=0;u<q.length;u++){const i=q[u],x=i%w;for(const j of[x?i-1:-1,x<w-1?i+1:-1,i>=w?i-w:-1,i<n-w?i+w:-1])if(j>=0&&T[j]===255&&S[j]>th){T[j]=0;q.push(j)}}
  if(q.length<n*.0004||q.length>n*.4)return null;const F={T},r=region(P,F,1);r.F=F;r.so=1;r.score=1;return r}
let last=null,lastP=null;const get=s=>{if(last!==s){last=s;lastP=prep(s)}return lastP};
/* 나무의 굵은 줄기와 가지: 그은 선에서 번져 나가 껍질 가장자리에서 멈춘다 */
window.trunkFrom=function(src,hint){
  const P=get(src),{w,h,n,L,E,hsv}=P,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(hint,0,0,w,h);const H=g.getImageData(0,0,w,h).data,D=new Float32Array(n).fill(1e9),src0=new Int32Array(n).fill(-1),Q=Array.from({length:1201},()=>[]);let sn=0,by=0;
  const no=i=>H[i*4+3]>40&&H[i*4]>H[i*4+1];for(let i=0;i<n;i++)if(H[i*4+3]>40&&H[i*4+1]>=H[i*4]){D[i]=0;src0[i]=i;Q[0].push(i);sn++;by=Math.max(by,i/w|0)}if(sn<8)return null;
  // 선 위의 색을 줄기 색으로 모은다
  const area=new Int32Array(121),lim=by+h*.015;for(let b=0;b<1200;b++)for(let u=0;u<Q[b].length;u++){const i=Q[b][u];if(Math.floor(D[i]*10)!==b)continue;const x=i%w,s=src0[i];area[Math.min(120,Math.floor(D[i]))]++;for(const j of[x?i-1:-1,x<w-1?i+1:-1,i>=w?i-w:-1,i<n-w?i+w:-1]){if(j<0||no(j)||(j/w|0)>lim)continue;const hu=hsv[j*3],gr=hu>62&&hu<175&&hsv[j*3+1]>.24?14:0,q=Math.sqrt((L[j*3]-L[s*3])**2*.6+(L[j*3+1]-L[s*3+1])**2*1.5+(L[j*3+2]-L[s*3+2])**2),d=D[i]+.1+Math.max(0,E[j]-8)*.55+Math.max(0,q-13)*.7+gr;if(d<D[j]-1e-4&&d<119){D[j]=d;src0[j]=s;Q[Math.floor(d*10)].push(j)}}}
  area.fill(0);for(let i=0;i<n;i++)if(D[i]<120)area[Math.floor(D[i])]++;for(let t=1;t<121;t++)area[t]+=area[t-1];let bt=6,bs=1e9;for(let t=4;t<34;t++){const s=((area[t+4]-area[Math.max(0,t-2)])/area[t]+.05)*(1+t*.07);if(area[t]>sn*1.6&&area[t]<n*.5&&s<bs){bs=s;bt=t}}
  let M=new Uint8Array(n);for(let i=0;i<n;i++)M[i]=D[i]<=bt?1:0;holes(P,M);for(let it=0;it<2;it++){const o=M.slice();for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;let s=0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)s+=o[i+b*w+a];M[i]=s>4?1:0}}
  let a=0;for(let i=0;i<n;i++)a+=M[i];return{M,w,h,a:a/n}};
/* 누른 자리의 것 하나 */
window.findAt=function(src,x,y,kind){const P=get(src);P.wall=kind==='flower'?P.wallF:kind==='leaf'?P.wallL:null;const X=Math.max(0,Math.min(P.w-1,Math.round(x*P.k))),Y=Math.max(0,Math.min(P.h-1,Math.round(y*P.k))),I0=Y*P.w+X;if(P.wall&&P.wall[I0])P.wall=null;let r=best(P,X,Y,P.n*.0005,P.n*.5);if(!r)return null;if((kind==='flower'||kind==='leaf')&&r.A/(area(hull(P,r))*P.k*P.k)<.74){const z=neck(P,r).find(q=>q.F.T[I0]===0);if(z)r=z}r.score=1;if(kind==='insect'||kind==='birdy')r.pad=.3;return out(P,r)};
/* 여러 개 모두 */
window.findAll=function(src,kind){
  if(kind==='insect'||kind==='birdy'){const P=get(src);P.wall=null;const r=rare(P);if(!r)return[];r.pad=.16;return[out(P,r)]}
  const P=get(src),{w,h,n,hsv,E}=P,seen=new Uint8Array(n),L=[],step=Math.max(6,Math.round(w/26)),leaf=kind==='leaf',fl=kind==='flower';P.wall=fl?P.wallF:leaf?P.wallL:null;
  for(let gy=step/2|0;gy<h;gy+=step)for(let gx=step/2|0;gx<w;gx+=step){
    let x=gx,y=gy,b=1e9;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const j=(gy+dy)*w+gx+dx;if(gx+dx>=0&&gx+dx<w&&gy+dy>=0&&gy+dy<h&&E[j]<b){b=E[j];x=gx+dx;y=gy+dy}}
    const i=y*w+x,H=hsv[i*3],S=hsv[i*3+1],Vv=hsv[i*3+2];if(seen[i]>1)continue;if(P.wall?P.wall[i]:leaf&&S<.17&&Vv>.4)continue;if(kind==='insect'&&S<.42&&Vv>.2)continue;
    const S0=several(P,x,y,n*(leaf?.0022:.0016),n*(fl?.42:kind==='insect'?.16:.3));if(!S0.length)continue;for(let j=0;j<n;j++)if(S0[0].F.T[j]<=S0[0].t)seen[j]++;for(const r of S0){
    if(r.edge>(fl?.22:.12)||r.con<(fl?15:13)||r.fill<(leaf?.16:.3))continue;if(leaf&&(tape(r)||paper(r)))continue;const so=r.A/(area(hull(P,r))*P.k*P.k);if(so<(fl?.5:leaf?.3:.4))continue;if(fl&&((r.hue>62&&r.hue<170&&r.sat>.2)||(r.hue>8&&r.hue<34&&r.sat<.6&&r.val<.86)))continue;const as=r.bw/r.bh;if(as>7||as<.14)continue;
    r.so=so;r.score=(.35+so)*(1-r.edge*3)*Math.min(1.6,r.con/32)*Math.min(1.5,.5+r.sharp/16)*Math.pow(r.A/n,.22)*(kind==='insect'?.4+r.sat*1.4:1)*(1.15-r.st);L.push(r)}}
  // 큰 덩어리와 그 안의 조각 가운데 하나를 고른다: 색이 다른 조각이 나란히 있으면 나누고, 꽃술처럼 가운데 있으면 합친다
  L.sort((a,b)=>b.A-a.A);if(fl||leaf)for(const q of L){if(q.dead)continue;const C=L.filter(r=>r!==q&&!r.dead&&r.A<q.A*.82&&r.x0>=q.x0-1&&r.x1<=q.x1+1&&r.y0>=q.y0-1&&r.y1<=q.y1+1).filter(r=>{let I=0,N=0;for(let j=0;j<n;j+=3)if(r.F.T[j]<=r.t){N++;if(q.F.T[j]<=q.t)I++}return I>N*.85});
    const split=C.some(r=>{const mid=r.A<q.A*.34&&r.x0-q.x0>q.bw*.13&&q.x1-r.x1>q.bw*.13&&r.y0-q.y0>q.bh*.13&&q.y1-r.y1>q.bh*.13;if(mid||r.A<q.A*.1||r.so<(fl?.55:.6))return false;const k=q.A-r.A,d=Math.hypot(...r.m.map((v,i)=>(v-(q.m[i]*q.A-v*r.A)/k)*(i?1:.8)));return d>(fl?22:15)&&(r.so>q.so-.02||q.so<.72)});
    if(split)q.dead=1;else C.forEach(r=>{r.dead=1})}
  for(let i=L.length-1;i>=0;i--)if(L[i].dead)L.splice(i,1);
  for(const q of L.slice())if((fl&&q.so<.8)||(leaf&&P.wall&&q.so<.74)){const Z=neck(P,q);if(Z.length>1){L.splice(L.indexOf(q),1);Z.forEach(z=>{if(z.so>(fl?.5:.45)&&z.edge<.3){z.score=(.35+z.so)*Math.pow(z.A/n,.22)*1.1;L.push(z)}})}}
  L.sort((a,b)=>b.score-a.score);const K=[];for(const r of L){let ok=true;for(const q of K){let I=0;for(let j=0;j<n;j++)if(r.F.T[j]<=r.t&&q.F.T[j]<=q.t)I++;if(I/Math.min(r.A,q.A)>.45){ok=false;break}
      const inside=r.cx>q.x0&&r.cx<q.x1&&r.cy>q.y0&&r.cy<q.y1&&r.A<q.A*.3&&!leaf;if(inside){ok=false;break}}if(ok)K.push(r);if(K.length>=16)break}
  const top=K[0]?K[0].score:0;if(kind==='insect'||kind==='birdy')K.forEach(r=>r.pad=.3);return K.filter(r=>r.score>top*(kind==='insect'?.75:.3)).map(r=>out(P,r))};
})();
