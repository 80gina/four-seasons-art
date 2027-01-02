/* 카메라로 QR을 읽는다. 화면은 어디로도 보내지 않고 이 기기 안에서만 읽는다.
   이 앱이 만드는 QR(qr.js: L·M, 20판까지)을 읽는 데 필요한 만큼만 담았다. */
window.QRCam=(function(){
/* ---------- 흑백으로 나누기 ---------- */
function gray(d,n){const a=new Uint8Array(n);for(let i=0,j=0;i<n;i++,j+=4)a[i]=(d[j]*77+d[j+1]*151+d[j+2]*28)>>8;return a}
/* 둘레 밝기와 견주어 어두운 칸을 고른다. 그늘이 지거나 한쪽이 밝아도 나뉜다 */
function binary(G,w,h,div){const S=new Uint32Array((w+1)*(h+1));for(let y=0;y<h;y++){let s=0;for(let x=0;x<w;x++){s+=G[y*w+x];S[(y+1)*(w+1)+x+1]=S[y*(w+1)+x+1]+s}}
  const r=Math.max(8,Math.round(Math.min(w,h)/div)),B=new Uint8Array(w*h);for(let y=0;y<h;y++){const a=Math.max(0,y-r),b=Math.min(h,y+r+1);for(let x=0;x<w;x++){const c=Math.max(0,x-r),d=Math.min(w,x+r+1),m=(S[b*(w+1)+d]-S[a*(w+1)+d]-S[b*(w+1)+c]+S[a*(w+1)+c])/((b-a)*(d-c));B[y*w+x]=G[y*w+x]<m*.9-2?1:0}}return B}
/* ---------- 모서리의 네모 셋 찾기: 검정과 흰색이 1:1:3:1:1로 이어지는 곳 ---------- */
const fit=c=>{const t=c[0]+c[1]+c[2]+c[3]+c[4];if(t<7)return 0;const m=t/7,v=m*.62;return Math.abs(c[0]-m)<v&&Math.abs(c[1]-m)<v&&Math.abs(c[2]-3*m)<3*v&&Math.abs(c[3]-m)<v&&Math.abs(c[4]-m)<v?m:0};
function finders(B,w,h){const P=[];
  const cross=(x,y,dx,dy,max)=>{const c=[0,0,0,0,0],at=(k)=>{const X=x+dx*k,Y=y+dy*k;return X<0||Y<0||X>=w||Y>=h?-1:B[Y*w+X]};if(at(0)!==1)return null;let i=0;while(at(-i)===1){c[2]++;i++}while(at(-i)===0&&c[1]<=max){c[1]++;i++}while(at(-i)===1&&c[0]<=max){c[0]++;i++}let j=1;while(at(j)===1){c[2]++;j++}const e=j;while(at(j)===0&&c[3]<=max){c[3]++;j++}while(at(j)===1&&c[4]<=max){c[4]++;j++}const m=fit(c);return m?{m,o:e-c[2]/2-.5}:null};
  for(let y=0;y<h;y+=2){const R=[];let s=0,v=B[y*w];for(let x=1;x<=w;x++)if(x===w||B[y*w+x]!==v){R.push([s,x-s,v]);s=x;v=B[y*w+x]}
    for(let i=0;i+4<R.length;i++){if(!R[i][2])continue;const m=fit([R[i][1],R[i+1][1],R[i+2][1],R[i+3][1],R[i+4][1]]);if(!m)continue;
      const cx=Math.round(R[i+2][0]+R[i+2][1]/2-.5),V=cross(cx,y,0,1,m*3);if(!V)continue;const cy=Math.round(y+V.o),H=cross(cx,cy,1,0,m*3);if(!H||H.m>V.m*1.8||V.m>H.m*1.8)continue;
      const X=cx+H.o,Y=y+V.o,M=(H.m+V.m)/2,o=P.find(p=>Math.hypot(p.x-X,p.y-Y)<M*2.5);if(o){o.x=(o.x*o.n+X)/(o.n+1);o.y=(o.y*o.n+Y)/(o.n+1);o.m=(o.m*o.n+M)/(o.n+1);o.n++}else P.push({x:X,y:Y,m:M,n:1})}}
  return P.sort((a,b)=>b.n-a.n).slice(0,9)}
/* ---------- 네 점을 맞추어 칸을 읽기 ---------- */
function homo(S,D){const A=[];S.forEach(([x,y],i)=>{const[u,v]=D[i];A.push([x,y,1,0,0,0,-u*x,-u*y,u],[0,0,0,x,y,1,-v*x,-v*y,v])});
  for(let i=0;i<8;i++){let p=i;for(let r=i+1;r<8;r++)if(Math.abs(A[r][i])>Math.abs(A[p][i]))p=r;if(Math.abs(A[p][i])<1e-9)return null;[A[i],A[p]]=[A[p],A[i]];for(let r=0;r<8;r++)if(r!==i){const f=A[r][i]/A[i][i];if(f)for(let c=i;c<9;c++)A[r][c]-=f*A[i][c]}}
  const k=A.map((r,i)=>r[8]/r[i]);return(x,y)=>{const z=k[6]*x+k[7]*y+1;return[(k[0]*x+k[1]*y+k[2])/z,(k[3]*x+k[4]*y+k[5])/z]}}
function* grid(B,w,h,a,b,c,n){const px=(x,y)=>{x=Math.round(x);y=Math.round(y);return x<0||y<0||x>=w||y>=h?0:B[y*w+x]},S=[[3.5,3.5],[n-3.5,3.5],[3.5,n-3.5]],D=[[a.x,a.y],[b.x,b.y],[c.x,c.y]],e=n-3.5;
  const cut=f=>f&&Array.from({length:n},(_,y)=>Array.from({length:n},(_,x)=>{let s=px(...f(x+.5,y+.5))*2;for(const[i,j]of[[-.22,0],[.22,0],[0,-.22],[0,.22]])s+=px(...f(x+.5+i,y+.5+j));return s>=3?1:0}));
  /* 가까운 모서리는 크게, 먼 모서리는 작게 보인다. 그 차이로 넷째 모서리 자리를 어림한다 */const wa=1/a.m,wb=1/b.m,wc=1/c.m,wd=wb+wc-wa,pj=k=>(b[k]*wb+c[k]*wc-a[k]*wa)/wd,near=[homo([...S,[e,e]],[...D,[b.x+c.x-a.x,b.y+c.y-a.y]])];if(wd>wa*.3)near.push(homo([...S,[e,e]],[...D,[pj('x'),pj('y')]]));
  /* 오른쪽 아래의 작은 네모. 어림한 자리 둘레에서 가장 닮은 곳 몇 군데를 차례로 시험한다 */
  const C=[];if(n>21)for(const f of near){if(!f)continue;const R=Math.min(8,2.5+n/9);for(let i=-R;i<=R;i+=.34)for(let j=-R;j<=R;j+=.34){const o=f(n-6.5+i,n-6.5+j);if(!px(...o))continue;let s=0;for(let r=-2;r<3;r++)for(let k=-2;k<3;k++)if(px(...f(n-6.5+i+k,n-6.5+j+r))===(Math.max(Math.abs(r),Math.abs(k))!==1?1:0))s++;if(s>=20)C.push({x:o[0],y:o[1],s,d:Math.hypot(i,j)})}}
  const top=[],sz=Math.hypot(b.x-a.x,b.y-a.y)/(n-7)*1.3;C.sort((p,q)=>q.s-p.s||p.d-q.d);for(const p of C){const t=top.find(t=>Math.hypot(t.x/t.n-p.x,t.y/t.n-p.y)<sz);if(t){if(t.s===p.s){t.x+=p.x;t.y+=p.y;t.n++}}else if(top.length<6)top.push({...p,n:1})}
  for(const t of top){const M=cut(homo([...S,[n-6.5,n-6.5]],[...D,[t.x/t.n,t.y/t.n]]));if(M)yield M}for(const f of near){const M=cut(f);if(M)yield M}}
/* ---------- 칸을 글로 ---------- */
const EX=[],LG=[];for(let i=0,x=1;i<255;i++){EX[i]=EX[i+255]=x;LG[x]=i;x<<=1;if(x>255)x^=0x11D}const mul=(a,b)=>a&&b?EX[LG[a]+LG[b]]:0,inv=a=>EX[255-LG[a]];
/* 더러워지거나 빛에 가려 틀린 칸을 바로잡는다 */
function mend(B,ec){const n=B.length,S=[];let bad=0;for(let i=0;i<ec;i++){let s=0;for(const b of B)s=mul(s,EX[i])^b;S.push(s);bad|=s}if(!bad)return B;
  let C=[1],P=[1],L=0,m=1,b=1;for(let k=0;k<ec;k++){let d=S[k];for(let i=1;i<=L;i++)d^=mul(C[i]||0,S[k-i]);if(!d){m++;continue}const T=C.slice(),f=mul(d,inv(b));P.forEach((p,i)=>{C[i+m]=(C[i+m]||0)^mul(f,p)});for(let i=0;i<C.length;i++)C[i]=C[i]||0;if(2*L<=k){L=k+1-L;P=T;b=d;m=1}else m++}
  if(L*2>ec)return null;const ev=(p,x)=>{let r=0;for(let i=p.length-1;i>=0;i--)r=mul(r,x)^p[i];return r},O=Array.from({length:ec},(_,i)=>{let s=0;for(let j=0;j<=i;j++)s^=mul(C[j]||0,S[i-j]);return s}),dC=C.map((c,i)=>i%2?c:0).slice(1),R=B.slice();let hit=0;
  for(let i=0;i<n;i++){const xi=EX[(255-i%255)%255];if(ev(C,xi))continue;const den=ev(dC,xi);if(!den)return null;R[n-1-i]^=mul(mul(ev(O,xi),inv(den)),EX[i%255]);hit++}
  return hit===L?R:null}
const MK=[(x,y)=>(x+y)%2,(x,y)=>y%2,x=>x%3,(x,y)=>(x+y)%3,(x,y)=>((x/3|0)+(y/2|0))%2,(x,y)=>x*y%2+x*y%3,(x,y)=>(x*y%2+x*y%3)%2,(x,y)=>((x+y)%2+x*y%3)%2],FM=Array.from({length:32},(_,d)=>{let r=d;for(let i=0;i<10;i++)r=(r<<1)^((r>>>9)*0x537);return((d<<10)|r)^0x5412}),ones=x=>{let n=0;while(x){x&=x-1;n++}return n};
function read(M){const n=M.length,v=(n-17)/4,g=(x,y)=>M[y][x];let f1=0,f2=0;const A=[];for(let i=0;i<6;i++)A.push([8,i]);A.push([8,7],[8,8],[7,8]);for(let i=9;i<15;i++)A.push([14-i,8]);A.forEach(([x,y],i)=>{f1|=g(x,y)<<i});for(let i=0;i<8;i++)f2|=g(n-1-i,8)<<i;for(let i=8;i<15;i++)f2|=g(8,n-15+i)<<i;
  let k=-1,bd=4;FM.forEach((c,i)=>{const d=Math.min(ones(c^f1),ones(c^f2));if(d<bd){bd=d;k=i}});const lv={1:'L',0:'M'}[k>>3];if(k<0||!lv)return'';
  const F=Array.from({length:n},(_,y)=>Array.from({length:n},(_,x)=>x===6||y===6||x<9&&y<9||x>n-9&&y<9||x<9&&y>n-9||v>6&&(x>n-12&&y<6||y>n-12&&x<6)));
  if(v>1){const m=(v/7|0)+2,s=Math.ceil((n-13)/(m*2-2))*2,P=[6];for(let p=n-7;P.length<m;p-=s)P.splice(1,0,p);P.forEach((a,i)=>P.forEach((b,j)=>{if(i===0&&j===0||i===0&&j===m-1||i===m-1&&j===0)return;for(let y=-2;y<3;y++)for(let x=-2;x<3;x++)F[b+y][a+x]=true}))}
  const{EC,NB,raw}=QR.tab,tot=raw(v)>>3,W=Array(tot).fill(0),mk=MK[k&7];let i=0;for(let R=n-1;R>=1;R-=2){if(R===6)R=5;for(let q=0;q<n;q++)for(let j=0;j<2;j++){const x=R-j,y=((R+1)&2)===0?n-1-q:q;if(!F[y][x]&&i<tot*8){W[i>>3]|=(g(x,y)^(mk(x,y)===0?1:0))<<(7-(i&7));i++}}}
  const nb=NB[lv][v-1],ec=EC[lv][v-1],sh=nb-tot%nb,sl=tot/nb|0,K=Array.from({length:nb},()=>[]);let p=0;for(let c=0;c<sl-ec+1;c++)for(let b=0;b<nb;b++)if(c<sl-ec||b>=sh)K[b].push(W[p++]);for(let c=0;c<ec;c++)for(let b=0;b<nb;b++)K[b].push(W[p++]);
  const D=[];for(const b of K){const r=mend(b,ec);if(!r)return'';D.push(...r.slice(0,b.length-ec))}
  let at=0;const get=c=>{let r=0;while(c--){r=r<<1|(at<D.length*8?(D[at>>3]>>>(7-(at&7)))&1:0);at++}return r},Y=[],AN='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:',str=s=>{for(const c of s)Y.push(c.charCodeAt(0))};
  while(at+4<=D.length*8){const t=get(4);if(!t)break;if(t===4){let c=get(v<10?8:16);if(at+c*8>D.length*8)return'';while(c--)Y.push(get(8))}else if(t===2){let c=get(v<10?9:11);for(;c>1;c-=2){const z=get(11);str(AN[z/45|0]+AN[z%45])}if(c)str(AN[get(6)])}else if(t===1){let c=get(v<10?10:12);for(;c>2;c-=3)str(String(get(10)).padStart(3,'0'));if(c)str(String(get(c===2?7:4)).padStart(c,'0'))}else if(t===7)get(8);else return''}
  return new TextDecoder().decode(new Uint8Array(Y))}
/* ---------- 그림 한 장에서 QR 읽기 ---------- */
function scan(img){const w=img.width,h=img.height,G=gray(img.data,w*h);
  for(const div of[9,4]){const B=binary(G,w,h,div),P=finders(B,w,h),T=[];for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++)for(let k=j+1;k<P.length;k++){const t=[P[i],P[j],P[k]],mx=Math.max(...t.map(p=>p.m)),mn=Math.min(...t.map(p=>p.m));if(mx>mn*1.9)continue;const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),E=[[d(t[1],t[2]),0],[d(t[0],t[2]),1],[d(t[0],t[1]),2]].sort((a,b)=>b[0]-a[0]),a=t[E[0][1]],s1=E[1][0],s2=E[2][0];if(s1>s2*1.7)continue;const skew=Math.abs(E[0][0]/Math.hypot(s1,s2)-1);if(skew>.28)continue;let[b,c]=t.filter(p=>p!==a);if((b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x)<0)[b,c]=[c,b];T.push({a,b,c,e:skew+(s1/s2-1)+(mx/mn-1)*.5,len:(s1+s2)/2,m:(a.m+b.m+c.m)/3})}
    T.sort((a,b)=>a.e-b.e);for(const t of T.slice(0,5)){/* 기울면 칸이 크게 재어지므로 기운 만큼 덜어 낸다 */const g=Math.atan2(t.b.y-t.a.y,t.b.x-t.a.x),tilt=Math.max(Math.abs(Math.cos(g)),Math.abs(Math.sin(g))),n0=t.len/(t.m*tilt)+7,v0=Math.round((n0-17)/4);for(const o of[0,1,-1,2,-2,3]){const v=v0+o;if(v<1||v>20)continue;for(const M of grid(B,w,h,t.a,t.b,t.c,v*4+17)){let s='';try{s=read(M)}catch(_){}if(s)return s}}}}
  return''}
/* ---------- 카메라 창 ---------- */
const $q=s=>document.querySelector(s),cv=document.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:true});let st=null,turn=0,face='environment',cb=null;
const stop=()=>{turn++;if(st)st.getTracks().forEach(t=>t.stop());st=null};
const pic=(s,x,y,w,h,max)=>{const k=Math.min(1,max/Math.max(w,h));cv.width=Math.max(1,Math.round(w*k));cv.height=Math.max(1,Math.round(h*k));cx.drawImage(s,x,y,w,h,0,0,cv.width,cv.height);return cx.getImageData(0,0,cv.width,cv.height)};
const note=t=>{const p=$q('#qcm');if(p)p.textContent=t};
const file=document.createElement('input');file.type='file';file.accept='image/*';file.setAttribute('capture','environment');file.hidden=true;document.body.append(file);
file.onchange=async()=>{const f=file.files[0];file.value='';if(!f||!cb)return;note('사진을 읽고 있어요');const u=URL.createObjectURL(f),m=new Image();m.src=u;let s='';try{await m.decode();for(const z of[1000,1600,640]){s=scan(pic(m,0,0,m.naturalWidth,m.naturalHeight,z));if(s)break}}catch(_){}URL.revokeObjectURL(u);if(!s)return note('사진에서 QR을 찾지 못했어요. QR이 크고 또렷하게 나오도록 다시 찍어 주세요');const e=cb(s);if(e)note(e)};
/* done(글)은 QR에 적힌 글을 받는다. 쓸 수 없는 QR이면 까닭을 글로 돌려주고, 계속 비춘다 */
async function start(done){stop();cb=done;const my=turn;open(`<h2>QR을 비춰 주세요</h2><div class="qcv"><video muted playsinline></video><i></i></div><p id="qcm" role="status">카메라를 켜고 있어요</p><div class="wrap"><button class="btn" data-qc="turn" hidden>카메라 바꾸기</button><button class="btn" data-qc="pic">사진으로 찍기</button><button class="btn" data-qc="type">코드로 넣기</button></div>`);
  const box=$q('.qcv'),v=box.querySelector('video'),off=()=>my!==turn||!v.isConnected||$q('#veil').hidden;
  $q('#sheet').onclick=e=>{const b=e.target.closest('[data-qc]');if(!b)return;const k=b.dataset.qc;if(k==='pic')return file.click();if(k==='type'){stop();return done(null)}face=face==='user'?'environment':'user';start(done)};
  const fail=t=>{stop();box.hidden=true;note(t)};
  if(!navigator.mediaDevices?.getUserMedia)return fail('여기서는 카메라를 바로 켤 수 없어요. 「사진으로 찍기」로 QR을 찍어 주세요');
  try{const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:face,width:{ideal:1280},height:{ideal:960}},audio:false});if(off())return s.getTracks().forEach(t=>t.stop());st=s;v.srcObject=s;/* 마주 보는 카메라는 거울처럼 보여야 맞추기 쉽다 */v.classList.toggle('mir',s.getVideoTracks()[0].getSettings().facingMode!=='environment');await v.play()}
  catch(e){if(off())return;return fail(e&&e.name==='NotAllowedError'?'카메라를 쓸 수 없게 막혀 있어요. 주소창 옆 설정에서 카메라를 허용하거나 「사진으로 찍기」를 눌러 주세요':e&&e.name==='NotFoundError'?'카메라를 찾지 못했어요. 코드를 직접 넣어 주세요':'카메라를 켜지 못했어요. 「사진으로 찍기」로 QR을 찍어 주세요')}
  note('카드의 QR이 네모 안에 들어오게 비춰 주세요');navigator.mediaDevices.enumerateDevices().then(L=>{const b=$q('[data-qc=turn]');if(b&&L.filter(d=>d.kind==='videoinput').length>1)b.hidden=false}).catch(()=>{});
  let old='',n=0;while(!off()){const w=v.videoWidth,h=v.videoHeight;if(w&&!document.hidden){const z=Math.min(w,h);let s='';try{s=scan(pic(v,(w-z)/2,(h-z)/2,z,z,n++%2?480:760))}catch(e){console.warn(e)}if(s&&s!==old){const e=done(s);if(!e){stop();return}old=s;note(e)}}await new Promise(r=>setTimeout(r,110))}
  if(my===turn)stop()}
return{start,stop,scan}})();
