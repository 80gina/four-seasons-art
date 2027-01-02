/* 링크를 QR로 바꾼다. 바깥 서비스에 링크를 보내지 않고 이 기기 안에서 그린다. */
window.QR=(function(){
const EC={L:[7,10,15,20,26,18,20,24,30,18,20,24,26,30,22,24,28,30,28,28],M:[10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28,28,26,26,26]},NB={L:[1,1,1,1,1,2,2,2,2,4,4,4,4,4,6,6,6,6,7,8],M:[1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10,11,13,14,16]};
const raw=v=>{let r=(16*v+128)*v+64;if(v>1){const n=(v/7|0)+2;r-=(25*n-10)*n-55;if(v>6)r-=36}return r},cap=(v,l)=>(raw(v)>>3)-EC[l][v-1]*NB[l][v-1];
const mul=(a,b)=>{let z=0;for(let i=7;i>=0;i--){z=(z<<1)^((z>>>7)*0x11D);z^=((b>>>i)&1)*a}return z&255};
const gen=n=>{const r=Array(n).fill(0);r[n-1]=1;let q=1;for(let i=0;i<n;i++){for(let j=0;j<n;j++){r[j]=mul(r[j],q);if(j+1<n)r[j]^=r[j+1]}q=mul(q,2)}return r},rem=(d,G)=>{const r=G.map(()=>0);for(const b of d){const f=b^r.shift();r.push(0);G.forEach((c,i)=>r[i]^=mul(c,f))}return r};
function make(text){
  const B=[...new TextEncoder().encode(text)];let l=B.length>110?'L':'M',v=1;const need=v=>Math.ceil((4+(v<10?8:16)+B.length*8)/8);while(v<=20&&need(v)>cap(v,l))v++;if(v>20)return null;
  const bits=[],put=(x,n)=>{for(let i=n-1;i>=0;i--)bits.push((x>>>i)&1)};put(4,4);put(B.length,v<10?8:16);B.forEach(b=>put(b,8));const C=cap(v,l)*8;put(0,Math.min(4,C-bits.length));while(bits.length%8)bits.push(0);for(let p=0xEC;bits.length<C;p^=0xEC^0x11)put(p,8);
  const D=[];for(let i=0;i<bits.length;i+=8)D.push(parseInt(bits.slice(i,i+8).join(''),2));
  const nb=NB[l][v-1],ec=EC[l][v-1],tot=raw(v)>>3,sh=nb-tot%nb,sl=tot/nb|0,G=gen(ec),bl=[];for(let i=0,k=0;i<nb;i++){const d=D.slice(k,k+sl-ec+(i<sh?0:1));k+=d.length;const e=rem(d,G);if(i<sh)d.push(-1);bl.push(d.concat(e))}
  const out=[];for(let i=0;i<bl[0].length;i++)for(const b of bl)if(b[i]!==-1)out.push(b[i]);
  const n=v*4+17,M=Array.from({length:n},()=>Array(n).fill(0)),F=Array.from({length:n},()=>Array(n).fill(0)),set=(x,y,d)=>{M[y][x]=d?1:0;F[y][x]=1};
  for(let i=0;i<n;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
  for(const[cx,cy]of[[3,3],[n-4,3],[3,n-4]])for(let y=-4;y<5;y++)for(let x=-4;x<5;x++){const X=cx+x,Y=cy+y,d=Math.max(Math.abs(x),Math.abs(y));if(X>=0&&X<n&&Y>=0&&Y<n)set(X,Y,d!==2&&d!==4)}
  if(v>1){const m=(v/7|0)+2,s=Math.ceil((n-13)/(m*2-2))*2,P=[6];for(let p=n-7;P.length<m;p-=s)P.splice(1,0,p);P.forEach((a,i)=>P.forEach((b,j)=>{if((i===0&&j===0)||(i===0&&j===m-1)||(i===m-1&&j===0))return;for(let y=-2;y<3;y++)for(let x=-2;x<3;x++)set(a+x,b+y,Math.max(Math.abs(x),Math.abs(y))!==1)}))}
  const fmt=k=>{const d=((l==='L'?1:0)<<3)|k;let r=d;for(let i=0;i<10;i++)r=(r<<1)^((r>>>9)*0x537);const b=((d<<10)|r)^0x5412,g=i=>(b>>>i)&1;for(let i=0;i<6;i++)set(8,i,g(i));set(8,7,g(6));set(8,8,g(7));set(7,8,g(8));for(let i=9;i<15;i++)set(14-i,8,g(i));for(let i=0;i<8;i++)set(n-1-i,8,g(i));for(let i=8;i<15;i++)set(8,n-15+i,g(i));set(8,n-8,1)};
  fmt(0);if(v>6){let r=v;for(let i=0;i<12;i++)r=(r<<1)^((r>>>11)*0x1F25);const b=(v<<12)|r;for(let i=0;i<18;i++){const a=n-11+i%3,c=i/3|0;set(a,c,(b>>>i)&1);set(c,a,(b>>>i)&1)}}
  let i=0;for(let R=n-1;R>=1;R-=2){if(R===6)R=5;for(let k=0;k<n;k++)for(let j=0;j<2;j++){const x=R-j,y=((R+1)&2)===0?n-1-k:k;if(!F[y][x]&&i<out.length*8){M[y][x]=(out[i>>3]>>>(7-(i&7)))&1;i++}}}
  const MK=[(x,y)=>(x+y)%2,(x,y)=>y%2,x=>x%3,(x,y)=>(x+y)%3,(x,y)=>((x/3|0)+(y/2|0))%2,(x,y)=>x*y%2+x*y%3,(x,y)=>(x*y%2+x*y%3)%2,(x,y)=>((x+y)%2+x*y%3)%2],flip=k=>{for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(!F[y][x]&&MK[k](x,y)===0)M[y][x]^=1};
  const score=()=>{let s=0,dark=0;const run=f=>{for(let a=0;a<n;a++){let c=-1,q=0,h='';for(let b=0;b<n;b++){const z=f(a,b);h+=z;if(z===c){q++;if(q===5)s+=3;else if(q>5)s++}else{c=z;q=1}}for(const p of['10111010000','00001011101'])for(let e=h.indexOf(p);e>=0;e=h.indexOf(p,e+1))s+=40}};run((a,b)=>M[a][b]);run((a,b)=>M[b][a]);for(let y=0;y<n;y++)for(let x=0;x<n;x++){dark+=M[y][x];if(x&&y&&M[y][x]===M[y-1][x]&&M[y][x]===M[y][x-1]&&M[y][x]===M[y-1][x-1])s+=3}return s+(Math.ceil(Math.abs(dark*20-n*n*10)/(n*n))-1)*10};
  let b=0,bs=1e9;for(let k=0;k<8;k++){flip(k);fmt(k);const s=score();if(s<bs){bs=s;b=k}flip(k)}flip(b);fmt(b);return M}
/* 사람이 붙여 넣은 글을 열 수 있는 주소로 다듬는다. 아니면 빈 글 */
function link(t){t=String(t||'').trim();if(!t||/\s/.test(t))return'';if(!/^[a-z][a-z0-9+.-]*:/i.test(t))t='https://'+t;try{const u=new URL(t);return/^https?:$/.test(u.protocol)&&/\.[^.\s]{2,}$/.test(u.hostname)&&new TextEncoder().encode(u.href).length<=600?u.href:''}catch(_){return''}}
let memo={};
/* 흰 종이에 QR과 글을 올린다. (x,y)는 붙일 모서리, ax·ay는 그 모서리가 왼쪽·위(0)인지 오른쪽·아래(1)인지 */
function stamp(g,x,y,size,url,ax=1,ay=1,cap='음악 듣기'){if(!url)return;const key=cap+url;let c=memo[key];if(!c){const M=make(url);if(!M)return;const n=M.length+8,m=8,t=Math.round(n*m*.17);c=document.createElement('canvas');c.width=n*m;c.height=n*m+t;const q=c.getContext('2d');q.fillStyle='#fff';q.fillRect(0,0,c.width,c.height);q.fillStyle='#1d1a17';M.forEach((r,j)=>r.forEach((d,i)=>{if(d)q.fillRect((i+4)*m,(j+4)*m,m,m)}));q.fillStyle='#4b423a';q.textAlign='center';q.font=`700 ${t*.74}px "Gowun Batang","Batang",serif`;q.fillText(cap,c.width/2,c.height-t*.42);c.n=n;memo={[key]:c}}
  const w=Math.max(size,c.n*3.4),h=w*c.height/c.width,X=x-w*ax,Y=y-h*ay;g.save();g.globalAlpha=1;g.shadowColor='rgba(60,45,25,.3)';g.shadowBlur=w*.06;g.shadowOffsetY=w*.02;g.fillStyle='#fff';g.fillRect(X,Y,w,h);g.restore();g.drawImage(c,X,Y,w,h)}
return{make,link,stamp,tab:{EC,NB,raw}}})();
