/* 꽃 자동 오리기: 인터넷 없이 기기 안에서만 계산한다.
   동그라미 바깥 색 = 배경, 안쪽 가운데 색 = 꽃으로 보고 여러 번 나누어 가며 경계를 찾는다. */
(function(){
function toLab(d,n){
  const L=new Float32Array(n*3),f=t=>t>.008856?Math.cbrt(t):7.787*t+.1379,g=c=>{c/=255;return c>.04045?Math.pow((c+.055)/1.055,2.4):c/12.92};
  for(let i=0;i<n;i++){const r=g(d[i*4]),gg=g(d[i*4+1]),b=g(d[i*4+2]);
    const x=f((.4124*r+.3576*gg+.1805*b)/.9505),y=f(.2126*r+.7152*gg+.0722*b),z=f((.0193*r+.1192*gg+.9505*b)/1.089);
    L[i*3]=(116*y-16)*.7;L[i*3+1]=500*(x-y);L[i*3+2]=200*(y-z)}
  return L;
}
function model(L,ids,K){ // 색 덩어리 K개로 요약
  const step=Math.max(1,Math.floor(ids.length/4000)),s=[];for(let i=0;i<ids.length;i+=step)s.push(ids[i]);
  if(s.length<K)return null;
  const C=[];C.push([L[s[0]*3],L[s[0]*3+1],L[s[0]*3+2]]);const D=new Float32Array(s.length).fill(1e9);
  while(C.length<K){let bi=0,bd=-1;const c=C[C.length-1];s.forEach((p,i)=>{const d=(L[p*3]-c[0])**2+(L[p*3+1]-c[1])**2+(L[p*3+2]-c[2])**2;if(d<D[i])D[i]=d;const q=D[i]*(((i*2654435761)>>>0)/4294967296);if(q>bd){bd=q;bi=i}});const p=s[bi];C.push([L[p*3],L[p*3+1],L[p*3+2]])}
  let out;for(let it=0;it<8;it++){const S=C.map(()=>[0,0,0,0,0]);
    for(const p of s){let b=0,m=1e9;for(let k=0;k<K;k++){const c=C[k],d=(L[p*3]-c[0])**2+(L[p*3+1]-c[1])**2+(L[p*3+2]-c[2])**2;if(d<m){m=d;b=k}}const q=S[b];q[0]+=L[p*3];q[1]+=L[p*3+1];q[2]+=L[p*3+2];q[3]++;q[4]+=m}
    out=[];S.forEach((q,k)=>{if(!q[3])return;C[k]=[q[0]/q[3],q[1]/q[3],q[2]/q[3]];const v=q[4]/q[3]/3+14;out.push([...C[k],1/(2*v),1.5*Math.log(v)-Math.log(q[3]/s.length)])})}
  return out;
}
const cost=(m,a,b,c)=>{let r=1e9;for(const k of m){const v=((a-k[0])**2+(b-k[1])**2+(c-k[2])**2)*k[3]+k[4];if(v<r)r=v}return r};
window.CutLab={toLab,model,cost};
/* src: 캔버스, loop: [[x,y]...] 픽셀 좌표, hint: 같은 크기 캔버스(초록=살리기, 빨강=지우기) 또는 null */
window.cutOut=function(src,loop,hint,pickd){
  const xs=loop.map(p=>p[0]),ys=loop.map(p=>p[1]);let x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  const lw=x1-x0,lh=y1-y0,m=Math.max(lw,lh)*.22;x0=Math.max(0,x0-m);y0=Math.max(0,y0-m);x1=Math.min(src.width,x1+m);y1=Math.min(src.height,y1+m);
  const rw=x1-x0,rh=y1-y0,k=250/Math.max(rw,rh),w=Math.max(8,Math.round(rw*k)),h=Math.max(8,Math.round(rh*k)),n=w*h;
  const mk=(a,b)=>{const c=document.createElement('canvas');c.width=a;c.height=b;return c};
  const c=mk(w,h),g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(src,x0,y0,rw,rh,0,0,w,h);
  const L=toLab(g.getImageData(0,0,w,h).data,n);
  const poly=sc=>{const q=mk(w,h),z=q.getContext('2d');const cx=(xs.reduce((a,b)=>a+b)/xs.length-x0)*k,cy=(ys.reduce((a,b)=>a+b)/ys.length-y0)*k;z.beginPath();loop.forEach(p=>z.lineTo(cx+((p[0]-x0)*k-cx)*sc,cy+((p[1]-y0)*k-cy)*sc));z.fill();return z.getImageData(0,0,w,h).data};
  const A=poly(1),B=poly(.5),fix=new Int8Array(n);let H=null;
  if(hint){const q=mk(w,h),z=q.getContext('2d');z.drawImage(hint,x0,y0,rw,rh,0,0,w,h);H=z.getImageData(0,0,w,h).data}
  const p=new Float32Array(n),core=[];
  for(let i=0;i<n;i++){const inside=A[i*4+3]>127;fix[i]=inside?0:-1;p[i]=inside?.5:0;if(B[i*4+3]>127){p[i]=1;core.push(i)}
    if(H&&H[i*4+3]>60){if(H[i*4+1]>H[i*4]){fix[i]=1;p[i]=1}else{fix[i]=-1;p[i]=0}}}
  // 골라 찾은 모양이 있으면, 그 모양에서 조금 떨어진 곳은 모두 배경으로 본다
  if(pickd){const{mask,mw,mh}=pickd,R=Math.max(2,Math.round(Math.sqrt(loop.length?rw*rh:1)*mw/src.width*(pickd.soft||.035)));const nearM=(X,Y,v)=>{for(let b=-R;b<=R;b++)for(let a=-R;a<=R;a++){const q=X+a,s=Y+b;if(a*a+b*b<=R*R&&q>=0&&s>=0&&q<mw&&s<mh&&mask[s*mw+q]===v)return true}return false};
    for(let i=0;i<n;i++){if(fix[i])continue;const X=Math.min(mw-1,(x0+(i%w+.5)/k)*mw/src.width|0),Y=Math.min(mh-1,(y0+((i/w|0)+.5)/k)*mh/src.height|0),v=mask[Y*mw+X];if(v===2||(v===0&&!nearM(X,Y,1))){fix[i]=-1;p[i]=0}else if(v===1){p[i]=1;let deep=true;for(const[a,b]of[[3,0],[-3,0],[0,3],[0,-3],[2,2],[-2,2],[2,-2],[-2,-2]]){const q=X+a,s=Y+b;if(q<0||s<0||q>=mw||s>=mh||mask[s*mw+q]!==1){deep=false;break}}if(deep)fix[i]=1}}}
  // 이웃한 점끼리 색이 비슷하면 함께 묶는다
  const wr=new Float32Array(n),wd=new Float32Array(n);let avg=0,ct=0;const df=(i,j)=>(L[i*3]-L[j*3])**2+(L[i*3+1]-L[j*3+1])**2+(L[i*3+2]-L[j*3+2])**2;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(x<w-1){wr[i]=df(i,i+1);avg+=wr[i];ct++}if(y<h-1){wd[i]=df(i,i+w);avg+=wd[i];ct++}}
  const beta=1/(2*avg/ct+1e-6);for(let i=0;i<n;i++){wr[i]=7*Math.exp(-wr[i]*beta)+.05;wd[i]=7*Math.exp(-wd[i]*beta)+.05}
  const u=new Float32Array(n);
  for(let it=0;it<6;it++){
    const F=[],G=[];for(let i=0;i<n;i++){if(p[i]>.5&&fix[i]>=0)F.push(i);else if(p[i]<.5||fix[i]<0)G.push(i)}
    const mf=model(L,F.length>60?F:core,6),mb=model(L,G,7);if(!mf||!mb)break;
    for(let i=0;i<n;i++)u[i]=fix[i]>0?1:fix[i]<0?0:1/(1+Math.exp(-.7*(cost(mb,L[i*3],L[i*3+1],L[i*3+2])-cost(mf,L[i*3],L[i*3+1],L[i*3+2])+.3)));
    for(let r=0;r<45;r++)for(let q=0;q<n;q++){const i=r&1?n-1-q:q;if(fix[i]){p[i]=u[i];continue}const x=i%w;let a=u[i],b=1;
      if(x<w-1){a+=wr[i]*p[i+1];b+=wr[i]}if(x){a+=wr[i-1]*p[i-1];b+=wr[i-1]}if(i<n-w){a+=wd[i]*p[i+w];b+=wd[i]}if(i>=w){a+=wd[i-w]*p[i-w];b+=wd[i-w]}p[i]=a/b}
  }
  // 가장 큰 덩어리만 남기고 구멍은 메운다
  const M=new Uint8Array(n);for(let i=0;i<n;i++)M[i]=p[i]>.5?1:0;
  const flood=(val,all)=>{const lab=new Int32Array(n);let best=0,bs=0,id=0;const st=[];for(let s=0;s<n;s++){if(M[s]!==val||lab[s])continue;id++;let sz=0,edge=false;st.push(s);lab[s]=id;while(st.length){const i=st.pop(),x=i%w,y=(i/w)|0;sz+=all?1:(B[i*4+3]>127?4:1);if(!x||!y||x===w-1||y===h-1)edge=true;for(const j of[x?i-1:-1,x<w-1?i+1:-1,y?i-w:-1,y<h-1?i+w:-1])if(j>=0&&M[j]===val&&!lab[j]){lab[j]=id;st.push(j)}}if(all){if(!edge&&sz<n*.02)for(let i=0;i<n;i++)if(lab[i]===id)M[i]=1}else if(sz>bs){bs=sz;best=id}}
    if(!all)for(let i=0;i<n;i++)if(M[i]&&lab[i]!==best&&fix[i]<1)M[i]=0};
  flood(1,false);flood(0,true);
  // 가느다란 찌꺼기 떼기: 깎았다가 다시 키운 모양 근처만 남긴다
  const grow=(S,v,r)=>{let T=S;for(let q=0;q<r;q++){const N=T.slice();for(let i=0;i<n;i++){if(T[i]===v)continue;const x=i%w;if((x&&T[i-1]===v)||(x<w-1&&T[i+1]===v)||(i>=w&&T[i-w]===v)||(i<n-w&&T[i+w]===v))N[i]=v}T=N}return T};
  const op=grow(grow(M,0,5),1,8);for(let i=0;i<n;i++)if(!op[i]&&fix[i]<1)M[i]=0;
  flood(1,false);
  // 매끈한 가장자리로 확대
  const mc=mk(w,h),mg=mc.getContext('2d'),id=mg.createImageData(w,h);for(let i=0;i<n;i++)id.data[i*4+3]=M[i]?255:0;mg.putImageData(id,0,0);
  const z=Math.min(1,900/Math.max(rw,rh)),ow=Math.round(rw*z),oh=Math.round(rh*z),big=mk(ow,oh),bg=big.getContext('2d');bg.imageSmoothingQuality='high';
  const o=ow/w*.45;for(const[dx,dy]of[[-o,-o],[o,-o],[-o,o],[o,o],[0,0]]){bg.globalAlpha=.36;bg.drawImage(mc,dx,dy,ow,oh)}
  const md=bg.getImageData(0,0,ow,oh).data,out=mk(ow,oh),og=out.getContext('2d');og.imageSmoothingQuality='high';og.drawImage(src,x0,y0,rw,rh,0,0,ow,oh);
  const O=og.getImageData(0,0,ow,oh);let a0=ow,a1=0,b0=oh,b1=0,cnt=0;
  for(let i=0;i<ow*oh;i++){const v=Math.max(0,Math.min(1,(md[i*4+3]/255-.55)/.27));O.data[i*4+3]=v*255;if(v>.3){cnt++;const x=i%ow,y=(i/ow)|0;if(x<a0)a0=x;if(x>a1)a1=x;if(y<b0)b0=y;if(y>b1)b1=y}}
  if(cnt<200)return null;og.putImageData(O,0,0);
  const fw=a1-a0+1,fh=b1-b0+1,fin=mk(fw,fh);fin.getContext('2d').drawImage(out,-a0,-b0);
  return{canvas:fin,box:[x0+a0/z,y0+b0/z,fw/z,fh/z]};
};
/* 나무 오리기: 줄기에 그은 선(초록)에서 시작해, 색이 닮고 둘레보다 어두우며 서로 이어진 가지를 따라간다 */
window.cutTree=function(src,hint,drawn,twig){
  const z=Math.min(1,900/Math.max(src.width,src.height)),w=Math.round(src.width*z),h=Math.round(src.height*z),n=w*h,mk=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
  const c=mk(),g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(src,0,0,w,h);const im=g.getImageData(0,0,w,h),L=toLab(im.data,n);
  const hc=mk(),hg=hc.getContext('2d',{willReadFrequently:true});hg.drawImage(hint,0,0,w,h);const H=hg.getImageData(0,0,w,h).data,seed=new Uint8Array(n),no=new Uint8Array(n);let base=0;
  for(let i=0;i<n;i++)if(H[i*4+3]>60){if(H[i*4+1]>H[i*4])seed[i]=1;else no[i]=1}
  if(!drawn)for(let y=h*.55|0;y<h*.84;y++)for(let x=w*.488|0;x<w*.512;x++)seed[y*w+x]=1; // 처음에는 가운데에 줄기가 있다고 본다
  // 그은 선이 조금 빗나가도 되도록, 선 둘레 색 가운데 가장 흔한 색을 줄기 색으로 삼는다
  let S=[];for(let i=0;i<n;i++)if(seed[i]){S.push(i);base=Math.max(base,i/w|0)}if(S.length<30)return null;
  const m0=model(L,S,3),main=m0.slice().sort((a,b)=>a[4]-b[4])[0];const near=i=>(L[i*3]-main[0])**2+(L[i*3+1]-main[1])**2+(L[i*3+2]-main[2])**2;S=S.filter(i=>near(i)<520||cost(m0,L[i*3],L[i*3+1],L[i*3+2])<m0[0][4]+6);
  // 둘레보다 어두운 가는 선(가지) 찾기
  const r=Math.max(4,w/95|0),lum=new Float32Array(n);for(let i=0;i<n;i++)lum[i]=L[i*3];
  const pass=(a,horiz,mx)=>{const o=new Float32Array(n);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let v=mx?-1e9:1e9;for(let k=-r;k<=r;k+=2){const X=horiz?Math.max(0,Math.min(w-1,x+k)):x,Y=horiz?y:Math.max(0,Math.min(h-1,y+k)),q=a[Y*w+X];if(mx?q>v:q<v)v=q}o[y*w+x]=v}return o};
  const close=pass(pass(pass(pass(lum,1,1),0,1),1,0),0,0),bh=new Float32Array(n);for(let i=0;i<n;i++)bh[i]=close[i]-lum[i];
  let fg=S,A=new Float32Array(n),K=new Uint8Array(n),mf,mb;const lim=Math.min(h-1,base+h*.02);
  for(let it=0;it<3;it++){
    mf=model(L,fg,it?5:3);const G=[];for(let i=0;i<n;i+=3){const x=i%w,y=i/w|0;if(K[i])continue;if(it||x<w*.06||x>w*.94||y<h*.05||y>lim+h*.03||cost(mf,L[i*3],L[i*3+1],L[i*3+2])>mf[0][4]+5)G.push(i)}
    mb=model(L,G,11);if(!mf||!mb)return null;
    for(let i=0;i<n;i++){const y=i/w|0;if(no[i]||y>lim){A[i]=0;continue}if(seed[i]&&near(i)<520){A[i]=1;continue}const d=cost(mb,L[i*3],L[i*3+1],L[i*3+2])-cost(mf,L[i*3],L[i*3+1],L[i*3+2]);A[i]=1/(1+Math.exp(-(d*.55+Math.max(-1,Math.min(2.6,(bh[i]-9)/5))-.35)))}
    // 이웃과 고르게
    const B=A.slice();for(let i=w+1;i<n-w-1;i++)if(!no[i]&&(i/w|0)<=lim)A[i]=B[i]*.52+(B[i-1]+B[i+1]+B[i-w]+B[i+w])*.12;
    // 줄기에서 이어진 것만 (작은 틈은 건너뛴다)
    K.fill(0);const st=[];for(let i=0;i<n;i++)if(seed[i]&&A[i]>.5){K[i]=1;st.push(i)}while(st.length){const i=st.pop(),x=i%w;for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){const X=x+dx,q=i+dy*w+dx;if(X>=0&&X<w&&q>=0&&q<n&&!K[q]&&A[q]>(Math.abs(dx)<2&&Math.abs(dy)<2?.5:.78)){K[q]=1;st.push(q)}}}
    fg=[];for(let i=0;i<n;i++)if(K[i]&&A[i]>.7)fg.push(i);if(fg.length<60)return null}
  // 굵은 줄기를 합친다. 둘레가 어수선해 잔가지가 줄기보다 훨씬 많으면 줄기만 쓴다
  const tk=drawn?trunkFrom(src,hint):null;let kn=0;for(let i=0;i<n;i++)kn+=K[i];const useTwig=twig===undefined||twig===null?!(tk&&kn>tk.a*n*1.15):twig;
  if(tk&&tk.a>.002){const mc=document.createElement('canvas');mc.width=tk.w;mc.height=tk.h;const mg=mc.getContext('2d'),mi=mg.createImageData(tk.w,tk.h);for(let i=0;i<tk.M.length;i++)mi.data[i*4+3]=tk.M[i]*255;mg.putImageData(mi,0,0);const bc=mk(),b2=bc.getContext('2d',{willReadFrequently:true});b2.imageSmoothingQuality='high';b2.drawImage(mc,0,0,w,h);const T=b2.getImageData(0,0,w,h).data;for(let i=0;i<n;i++){const v=Math.max(0,Math.min(1,(T[i*4+3]/255-.42)/.25));if(!useTwig){A[i]=0;K[i]=0}if(v>.05&&!no[i]){K[i]=1;A[i]=Math.max(useTwig?A[i]:0,.42+v*.35)}}}
  const O=mk(),og=O.getContext('2d'),d=im.data;let a0=w,a1=0,b0=h,b1=0,cnt=0;
  for(let i=0;i<n;i++){let v=0;if(K[i])v=Math.min(1,(A[i]-.42)/.3);else{const x=i%w;if((x&&K[i-1])||(x<w-1&&K[i+1])||(i>=w&&K[i-w])||(i<n-w&&K[i+w]))v=Math.max(0,(A[i]-.25)/.5)*.8}d[i*4+3]=v*255;if(v>.4){cnt++;const x=i%w,y=i/w|0;a0=Math.min(a0,x);a1=Math.max(a1,x);b0=Math.min(b0,y);b1=Math.max(b1,y)}}
  if(cnt<300)return null;og.putImageData(im,0,0);const f=document.createElement('canvas');f.width=a1-a0+1;f.height=b1-b0+1;f.getContext('2d').drawImage(O,-a0,-b0);return{canvas:f,box:[a0/z,b0/z,f.width/z,f.height/z],twig:useTwig};
};
/* 오린 나무에서 겨울눈이 달릴 자리(가지 끝), 줄기 자리, 가지 위 눈을 찾는다 */
window.readTree=function(c){
  const k=220/Math.max(c.width,c.height),w=Math.round(c.width*k),h=Math.round(c.height*k),q=document.createElement('canvas');q.width=w;q.height=h;const g=q.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(c,0,0,w,h);const d=g.getImageData(0,0,w,h).data,on=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&d[(y*w+x)*4+3]>90,L=[];
  for(let y=0;y<h*.76;y++)for(let x=0;x<w;x++){if(!on(x,y))continue;let n=0;for(let b=-4;b<=4;b++)for(let a=-4;a<=4;a++)n+=on(x+a,y+b);L.push([n+((x*31+y*17)%13)*.6+y/h*9,x,y])}
  L.sort((a,b)=>a[0]-b[0]);const N=[];for(const[,x,y]of L){if(N.length>=46)break;if(N.every(m=>Math.hypot(m[0]*w-x,m[1]*h-y)>Math.max(8,w*.052))){let ax=0,ay=0;for(let b=-6;b<=6;b++)for(let a=-6;a<=6;a++)if(on(x+a,y+b)){ax-=a;ay-=b}N.push([x/w,y/h,ax,ay])}}
  let sx=0,sn=0;for(let y=h*.72|0;y<h*.86;y++)for(let x=0;x<w;x++)if(on(x,y)){sx+=x;sn++}
  const s=document.createElement('canvas'),z=Math.min(1,800/Math.max(c.width,c.height)),W=s.width=Math.round(c.width*z),H=s.height=Math.round(c.height*z),x=s.getContext('2d',{willReadFrequently:true});x.drawImage(c,0,0,W,H);const im=x.getImageData(0,0,W,H),D=im.data,o=x.createImageData(W,H),t=Math.max(3,H/110|0);
  for(let X=0;X<W;X++){let run=99;for(let y=0;y<H;y++){const i=(y*W+X)*4;if(D[i+3]<90){run=0;continue}run++;const dep=t*(.6+.7*Math.abs(Math.sin(X*.13)+Math.sin(X*.041))*.6);if(run<=dep&&y<H*.9){for(const u of[0,1]){const j=i-u*W*4;if(j>=0){o.data[j]=250;o.data[j+1]=252;o.data[j+2]=255;o.data[j+3]=255}}}}}
  x.putImageData(o,0,0);return{nodes:N,tk:[sn?sx/sn/w:.5,.79],snow:s.toDataURL('image/png')}};
})();
