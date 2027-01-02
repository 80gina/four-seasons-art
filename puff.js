/* 도감과 작품, 사진에서 온 생물을 입체로 살린다.
   그림의 둘레를 읽어 앞뒤로 둥글게 부풀리고, 생물마다 사는 모습대로(걷기, 깡충, 기기, 날갯짓, 바람에 흔들리기) 움직인다 */
window.Puff=(()=>{
const{T,V}=Plants,PI=Math.PI,sin=Math.sin,cos=Math.cos,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};

/* ---------- 이름으로 사는 모습 찾기 ---------- */
/* 걷는 동물: [버릇, 빠르기, 한 차례의 길이] */
const WALK=[[/토끼/,['hop',1,4.6]],[/개구리|두꺼비|맹꽁이/,['hop',1.15,5.2]],[/메뚜기|여치|귀뚜라미|방아깨비|베짱이/,['hop',.9,5]],[/청설모|다람쥐|족제비|담비/,['dash',1.35,4.6]],[/고라니|노루|사슴|산양/,['deer',.5,6.2]],[/여우|늑대|개$|강아지|고양이|삵|호랑이/,['trot',.55,5.6]],[/너구리|오소리|고슴도치|두더지/,['wad',.3,5.6]],[/곰|멧돼지/,['heavy',.24,6.4]],[/거북|남생이|자라|달팽이/,['slow',.09,8]],[/애벌레|지렁이|뱀|지네|노래기|도롱뇽|도마뱀/,['crawl',.13,7]],[/게$|가재/,['trot',.5,4.4]]];
const AIR=/나비|나방|벌$|벌\b|잠자리|파리|모기|반딧|박쥐|하늘다람쥐|날다람쥐|하루살이/,CLING=/무당벌레|사슴벌레|장수풍뎅이|풍뎅이|하늘소|매미|노린재|딱정벌레|바구미|잎벌레|거미|개미/;
const clean=n=>String(n||'').replace(/^종이 |^친구 | 편지새?$|^하늘을 나는 |^미끄러져 나는 /g,'').trim();
function act(m){const n=clean(m.n);if(m.glide)return{t:'air',k:'glide'};if(m.bird)return{t:'bird',sh:window.Flit?Flit.of(n):'s'};if(/하늘다람쥐|날다람쥐/.test(n))return{t:'air',k:'glide'};if(AIR.test(n))return{t:'air',k:/박쥐/.test(n)?'bat':/나비|나방/.test(n)?'wing':'buzz'};if(CLING.test(n))return{t:'cling'};const w=WALK.find(w=>w[0].test(n));return w?{t:'walk',k:w[1][0],v:w[1][1],d:w[1][2]}:m.walk?{t:'walk',k:'wad',v:.3,d:5.6}:{t:'air',k:'buzz'}}
/* 서 있는 식물: 흔들림, 빠르기, 뒤틀림 */
const PLANT=[[/연꽃|수련|^연$/,{k:'float',a:.03,w:.8}],[/갈대|억새|레몬그라스|벼|보리|강아지풀|베티버|파피루스|딜|펜넬|고사리/,{k:'grass',a:.17,w:1.25}],[/라벤더|히아신스|튜베로즈|라일락|은방울|히스|로즈마리|타임|쑥|캐모마일|카모마일|코스모스|민들레|제비꽃|수선화/,{k:'grass',a:.1,w:1.1}],[/미모사/,{k:'fold',a:.06,w:1}],[/해바라기|메리골드|금잔화|카네이션/,{k:'sun',a:.045,w:.7}],[/넝쿨|덩굴|담쟁이|바닐라|인동|칡|으름/,{k:'vine',a:.1,w:.9}],[/바닷말|미역|다시마|해캄/,{k:'vine',a:.16,w:.8}],[/나무|목$|유향|몰약|시더|사이프러스|유칼립투스|레몬|오렌지|자몽|라임/,{k:'wood',a:.035,w:.75}]];
/* 세워 둔 그림 한 장이 무엇인지: animal 이면 제자리에서 움직이고, frame 이면 가만히 있는다 */
const memo=new WeakMap();
function life(f){let r=memo.get(f);if(r&&r.n===f.n)return r.v;const s=String(f.scent||''),n=clean(f.n);let v;
  if(/^pic-/.test(s))v={t:'still'};else if(/^bug-|^친구 /.test(s)||/^종이 /.test(s)&&(AIR.test(n)||CLING.test(n)||WALK.some(w=>w[0].test(n))||/편지새|제비/.test(f.n)))v={...act({n:f.n,bird:/편지새|제비$/.test(f.n)&&!/나비/.test(f.n),walk:1}),animal:1};
  else if(/^leaf-/.test(s))v={t:'plant',k:'leaf',a:.09,w:1.4};else v={t:'plant',...(PLANT.find(p=>p[0].test(n))||[0,{k:'flower',a:.06,w:1}])[1]};memo.set(f,{n:f.n,v});return v}

/* ---------- 부풀리기 ---------- */
const SH=new Map();
/* 그림의 둘레에서 안쪽으로 얼마나 들어와 있는지를 재어 두께로 삼는다 */
function shape(im){const key=im.src||im;if(SH.has(key))return SH.get(key);if(SH.size>60)SH.clear();const a=im.width/im.height,N=72,W=Math.max(6,Math.round(a>1?N:N*a)),H=Math.max(6,Math.round(a>1?N/a:N)),c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';let D;try{g.drawImage(im,0,0,W,H);D=g.getImageData(0,0,W,H).data}catch(e){return null}
  const P=W+2,Q=H+2,d=new Float32Array(P*Q);for(let y=0;y<H;y++)for(let x=0;x<W;x++)d[(y+1)*P+x+1]=D[(y*W+x)*4+3]>110?1e3:0;for(let y=1;y<Q-1;y++)for(let x=1;x<P-1;x++){const i=y*P+x;if(d[i])d[i]=Math.min(d[i],d[i-1]+1,d[i-P]+1,d[i-P-1]+1.41,d[i-P+1]+1.41)}for(let y=Q-2;y;y--)for(let x=P-2;x;x--){const i=y*P+x;if(d[i])d[i]=Math.min(d[i],d[i+1]+1,d[i+P]+1,d[i+P+1]+1.41,d[i+P-1]+1.41)}
  let m=0;for(const v of d)if(v>m)m=v;const R=Math.max(1,m*.72);/* 둘레 바깥은 안쪽 경사를 그대로 이어 내려 앞뒤 겹이 가장자리에서 맞붙게 한다 */const e=new Float32Array(P*Q);for(let i=0;i<e.length;i++)e[i]=d[i]?0:1e3;for(let y=1;y<Q;y++)for(let x=1;x<P;x++){const i=y*P+x;e[i]=Math.min(e[i],e[i-1]+1,e[i-P]+1)}for(let y=Q-2;y>=0;y--)for(let x=P-2;x>=0;x--){const i=y*P+x;e[i]=Math.min(e[i],e[i+1]+1,e[i+P]+1)}const z=d.map((v,i)=>{if(!v)return-Math.min(4,e[i])*Math.min(1.6,Math.sqrt(R*.5));const q=Math.min(v,R);return Math.sqrt(q*(2*R-q))});for(let k=0;k<3;k++){const s=z.slice();for(let y=1;y<Q-1;y++)for(let x=1;x<P-1;x++){const i=y*P+x;z[i]=s[i]*.4+(s[i-1]+s[i+1]+s[i-P]+s[i+P])*.15}}
  const on=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&d[(y+1)*P+x+1]>0,any=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&D[(y*W+x)*4+3]>8,at=(u,v)=>{const x=cl(u*W-.5,-1,W)+1,y=cl(v*H-.5,-1,H)+1,i=Math.min(P-2,x|0),j=Math.min(Q-2,y|0),p=x-i,q=y-j,k=j*P+i;return((z[k]*(1-p)+z[k+1]*p)*(1-q)+(z[k+P]*(1-p)+z[k+P+1]*p)*q)/H};
  const col=(u,v,r)=>{let a=0,b=0,e=0,n=0;for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const X=(u*W|0)+x,Y=(v*H|0)+y;if(!on(X,Y))continue;const i=(Y*W+X)*4;a+=D[i];b+=D[i+1];e+=D[i+2];n++}return n?[a/n,b/n,e/n]:null};const S={a,W,H,at,on,any,col,R:R/H};SH.set(key,S);return S}
/* 앞뒤 두 겹의 그물. fat 두께, back 뒤쪽도 만들기 */
function grid(S,w,h,o){const L=o.n||24,nx=Math.max(4,Math.round(S?w>h?L:L*w/h:4)),ny=Math.max(4,Math.round(S?w>h?L*h/w:L:4)),P=[],U=[],C=[],I=[],K=(nx+1)*(ny+1),fat=o.fat||0,y0=o.foot?0:-h/2,zz=(u,v)=>S?S.at(u,v)*h*fat:0;
  for(const s of o.back?[1,-1]:[1]){const b=P.length/3;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const u=i/nx,v=j/ny,z=zz(u,v);P.push((u-.5)*w,y0+(1-v)*h,z*s);U.push(u,1-v);let l=1;if(S&&fat){const e=.03,dx=(zz(u+e,v)-zz(u-e,v))/(2*e*w),dy=-(zz(u,v+e)-zz(u,v-e))/(2*e*h),q=Math.hypot(dx,dy,1);l=cl(.76+.3*(dx*.42*s-dy*.58+.7)/q,.7,1.02)}C.push(l,l,l)}
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){if(S){let n=0;for(let y=-1;y<5&&!n;y++)for(let x=-1;x<5;x++)if(S.any((i+x/3)/nx*S.W|0,(j+y/3)/ny*S.H|0)){n=1;break}if(!n)continue}const a=b+j*(nx+1)+i;if(s>0)I.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2);else I.push(a,a+1,a+nx+1,a+1,a+nx+2,a+nx+1)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeBoundingSphere();g.computeBoundingBox();return g}
const matOf=(t,a=.45)=>new T.MeshBasicMaterial({map:t,alphaTest:a,side:T.DoubleSide,vertexColors:true,alphaToCoverage:true});
/* 날개 한 장: 몸 빛깔로 깃을 겹쳐 그린다 */
const WG={};function wingTex(c,long){const k=c.map(v=>v>>4).join()+long;if(WG[k])return WG[k];const q=document.createElement('canvas');q.width=q.height=256;const g=q.getContext('2d'),f=(m,t)=>`rgb(${c.map((v,i)=>Math.round(v*(1-m)+[38,32,30][i]*m+t))})`,fe=(x,y,a,l,w,s)=>{g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-w,l*.3,-w,l*.85,0,l);g.bezierCurveTo(w,l*.85,w,l*.3,0,0);g.fillStyle=s;g.fill();g.strokeStyle='rgba(40,32,28,.55)';g.lineWidth=2;g.stroke();g.beginPath();g.moveTo(0,6);g.lineTo(0,l*.9);g.strokeStyle='rgba(255,255,255,.28)';g.lineWidth=1.4;g.stroke();g.restore()};
  /* 위쪽이 몸, 오른쪽이 앞 */for(let i=0;i<9;i++){const t=i/8;fe(168-t*6-(1-t)*70,20+t*116,.34*(1-t)*2.2-.1*t,(long?104:96)+t*18,16,f(.34-.2*(1-t),0))}for(let i=0;i<7;i++){const t=i/6;fe(184-(1-t)*46,14+t*100,.55*(1-t)+.02,62+t*14,14,f(.1,0))}for(let i=0;i<6;i++){const t=i/5;fe(196-(1-t)*30,8+t*88,.4*(1-t),40,12,f(0,14))}
  const t=new T.CanvasTexture(q);t.encoding=T.sRGBEncoding;t.anisotropy=4;return WG[k]=t}
function wing(S,w,sh,side){const big={r:1.35,l:1.4,h:1.25,cr:1.25,i:1.2,hov:1.25,u:.95,v:.9}[sh]||1,c=S.col(.42,.48,7)||[150,120,90],L=w*.86*big,ch=w*.66*Math.sqrt(big),g=new T.PlaneGeometry(ch,L,2,6);g.rotateX(-PI/2);g.translate(0,0,L/2);/* 캔버스의 위쪽이 몸 쪽 */const m=new T.Mesh(g,new T.MeshBasicMaterial({map:wingTex(c,big>1.2?1:0),alphaTest:.4,side:T.DoubleSide,alphaToCoverage:true})),h=new T.Group();h.add(m);h.scale.z=side;h.userData.p=g.attributes.position;h.userData.o=g.attributes.position.array.slice();h.userData.L=L;return h}

/* ---------- 살아 움직이는 몸 ---------- */
function body(m,texOf){const b=new T.Group(),A=act(m),t=texOf(m.src),raw=texOf(m.src,true),s=A.t==='bird'?.86*({r:1.25,h:1.3,cr:1.4,l:1.1,d:1,f:1.15,o:1.1,u:1.05,v:1.05}[A.sh]||.92):A.t==='walk'?(/개구리|두꺼비|맹꽁이|메뚜기|여치|귀뚜라미|방아깨비/.test(m.n)?.46:({hop:.82,dash:.78,slow:.55,crawl:.5,deer:1.2,heavy:1.3,wad:.85}[A.k]||1.02)):A.t==='cling'?.42:.62,u={b,soft:1,act:A,ft:s/2,mesh:null,s},a0=m.ar||1;
  const size=a=>[a>1?s:s*a,a>1?s/a:s],mk=(S,a)=>{const[w,h]=size(a),thin=A.t==='air'&&A.k!=='buzz'?.34:.92;u.w=w;u.h=h;u.ft=h/2-h*.015;const g=grid(S,w,h,{fat:S?thin:0,back:1,n:A.t==='air'?22:24});if(u.mesh){u.mesh.geometry.dispose();u.mesh.geometry=g}else{u.mesh=new T.Mesh(g,matOf(t));b.add(u.mesh)}u.p=g.attributes.position;u.o=u.p.array.slice();
    if(A.t==='bird'&&S&&!u.A){/* 날개 어깨 자리는 그 그림의 몸 가운데 */const y=h*.5-h*.42;u.A=wing(S,w,A.sh,1);u.B=wing(S,w,A.sh,-1);const z=S.at(.5,.42)*h*.92*.72;u.A.position.set(w*.02,y,z);u.B.position.set(w*.02,y,-z);u.A.visible=u.B.visible=false;b.add(u.A,u.B)}};
  let done=false;u.fit=()=>{if(done||!raw.image||!raw.image.width)return false;done=true;const S=shape(raw.image);if(S){mk(S,S.a);u.S=S}return true};mk(null,a0);u.fit();u.type=A.t==='bird'?'pbird':A.t==='walk'?'pwalk':A.t==='cling'?'crawl':'pfly';return u}
/* 꼭짓점을 하나씩 옮긴다 */
function bend(u,f){const P=u.p,o=u.o,n=P.count;for(let i=0;i<n;i++){const r=f(o[i*3],o[i*3+1],o[i*3+2]);P.setXYZ(i,r[0],r[1],r[2])}P.needsUpdate=true}
const wings=(u,f,up)=>{for(const h of[u.A,u.B]){if(!h)continue;h.rotation.x=(h===u.A?-1:1)*f;const p=h.userData.p,o=h.userData.o,L=h.userData.L;for(let i=0;i<p.count;i++){const q=o[i*3+2]/L;p.setY(i,-up*q*q*L*.55)}p.needsUpdate=true}};
/* 날개를 접는 나비: 가운데 몸을 축으로 양쪽이 선다 */
const fold=(u,a,y)=>{const w=u.w,h=u.h,z=.055*(y?h:w),c=cos(a),s=sin(a);bend(u,(X,Y,Z)=>{const q=y?Y:X,d=Math.abs(q)-z;if(d<=0)return[X,Y,Z];const v=Math.sign(q)*(z+d*c),e=Z*.5+d*s;return y?[X,v,e]:[v,Y,e]})};
/* c: 숲 친구 하나, st: air 나는 중, sit 머무는 중, walk 길을 걷는 중 */
function pose(c,st,dt,go,walk,S){const u=c.o.userData,A=u.act,b=u.b,t=c.clk,w=u.w,h=u.h,K=A.k;b.position.set(0,0,0);
  const turn=(y,k=7)=>{c.ty0=c.ty0===undefined?y:c.ty0+(y-c.ty0)*Math.min(1,dt*k);return c.ty0};
  /* 움직임 파일이 늦게 오면 그때까지 가만히 선다 */if(A.t==='bird'&&typeof Flit==='undefined')return;if(A.t==='bird')return bird(c,u,A,b,t,st,dt,go,walk,S,turn);
  if(A.t==='air'){const ax=K==='glide';if(K==='buzz'){const a=S(st==='sit'?1.2:3)*.1;b.rotation.set(st==='sit'?-.15:S(4)*.12,S(st==='sit'?.6:2)*.4,st==='sit'?S(1.2)*.05:cl(-c.v.x*.5,-.4,.4));bend(u,(X,Y,Z)=>[X,Y,Z+Math.abs(X)/w*Math.abs(X)*(a+(st==='sit'?0:sin(t*26+c.ph)*.5))]);return}
    if(st==='sit'){/* 쉬는 나비는 천천히 날개를 세웠다 편다 */fold(u,ax?.1+S(.8)*.06:.62+S(1.1)*.55+(S(.37)>.7?sin(t*6)*.2:0),ax);b.rotation.set(-.32,S(.3)*.35,ax?0:(c.ph%3-1)*.35+S(.6)*.06);return}
    const q=(t*.5+c.ph)%3,f=ax?.12+sin(t*3)*.1:K==='bat'?.25+sin(t*15+c.ph)*.75:q>2.35?.32:.38+sin(t*(8+c.ph%3)+c.ph)*.82;fold(u,f,ax);b.rotation.set(ax?-.9:-.72,turn(cl(c.v.x*.7,-.6,.6),3),ax?(c.v.x<0?PI:0)+cl(c.v.y*.5,-.4,.4)*(c.v.x<0?-1:1):cl(-c.v.x*1.1,-.8,.8));b.position.y=ax?0:-sin(t*(8+c.ph%3)+c.ph)*.03;return}
  if(A.t==='cling'){bend(u,(X,Y,Z)=>{const e=Math.abs(X)/w*2;return[X,Y+(e>.55?sin(t*9+(X<0?PI:0)+Y*14)*.02*h*(e-.55)*2:0),Z]});return}
  /* 걷는 동물 */
  const D=A.d,q=(t*.62+c.ph*1.3)%D,on=st==='walk',face=c.dir<0?-1:1;let y=0,sq=1,leg=0,lean=0,yaw=0,ear=S(1.7)*.02,nod=0,tail=S(2.1)*.05,mv=0;
  const jump=(p,H,v)=>{/* p: 0 웅크림 → 1 내려앉음 */if(p<.18){sq=1-.16*sin(p/.18*PI/2);return}const k=(p-.18)/.82;y=sin(k*PI)*H;sq=1+.1*sin(k*PI)-(k>.88?.12*ss(.88,1,k):0);lean=(k-.5)*-.34;ear=-.22*sin(k*PI);if(!on)walk(v)};
  if(K==='hop'){const p=(on?t*1.25:q*1.1)%1;if(on||q<D*.52){yaw=.85;jump(p,.3,1.15)}else if(q<D*.72){nod=.13*Math.max(0,sin(q*7));yaw=.3}else{yaw=S(.6)*.35;ear=Math.max(0,sin(t*5))*.09}}
  else if(K==='dash'){const m=on||q<D*.3||q>D*.55&&q<D*.72;if(m){yaw=.95;const p=(t*2.1)%1;y=Math.abs(sin(p*PI))*.1;leg=sin(p*PI*2);lean=-.1;tail=sin(t*9)*.13;if(!on)walk(A.v)}else{yaw=.15;tail=Math.max(0,sin(t*4.4))*.2;nod=q>D*.72?.06+sin(t*12)*.025:0;sq=q<D*.55?1.05:1}}
  else if(K==='deer'){const m=on||q<D*.4;if(m){yaw=.9;leg=sin(t*5);y=Math.abs(sin(t*5))*.025;nod=sin(t*5)*.02;if(!on)walk(A.v)}else if(q<D*.6){yaw=.5;nod=.16+sin(t*5)*.02}else if(q<D*.86){yaw=ss(D*.6,D*.66,q)*.1+S(.7)*.5;sq=1.04;ear=sin(t*8)*.05*(S(.9)>.2?1:0)}else{yaw=.9;jump((q-D*.86)/(D*.14),.36,1.9)}}
  else if(K==='trot'){const m=on||q<D*.5;if(m){yaw=.95;leg=sin(t*7.5);y=Math.abs(leg)*.035;tail=sin(t*3.7)*.12;if(!on)walk(A.v)}else if(q<D*.78){yaw=S(.8)*.5;tail=sin(t*2.4)*.16}else{yaw=.7;jump((q-D*.78)/(D*.22),.26,.9)}}
  else if(K==='wad'||K==='heavy'){const r=K==='heavy'?3.1:4.6,m=on||q<D*.58;if(m){yaw=.7;leg=sin(t*r);lean=leg*.075;y=Math.abs(leg)*.02;tail=sin(t*r)*.07;if(!on)walk(A.v)}else if(q<D*.8){yaw=.4;nod=.14+sin(t*9)*.02}else{yaw=S(.7)*.4;sq=1+sin(t*2)*.012}}
  else if(K==='slow'){if(on||q<D*.7){yaw=.6;leg=sin(t*2);lean=leg*.02;if(!on)walk(A.v)}else nod=.1*sin(q*2)}
  else if(!on)walk(A.v);
  b.position.y=y-h*.5*(1-sq);b.scale.set(1+(1-sq)*.6,sq,1+(1-sq)*.6);b.rotation.set(0,K==='crawl'?0:turn(yaw*face),(K==='wad'||K==='heavy'||K==='slow'?lean:lean*face));
  if(K==='crawl'){const r=t*(on?3:2.2);b.scale.set(1,1,1);bend(u,(X,Y,Z)=>[X*(1+.05*sin(r)),Y+Math.max(0,sin(X/w*7-r*face))*.14*h,Z]);return}
  bend(u,(X,Y,Z)=>{const v=Y/h+.5;let x=X,yy=Y,z=Z;if(v<.3&&leg){const k=1-v/.3,sd=X<0?1:-1;yy+=Math.max(0,leg*sd)*.09*h*k;z+=leg*sd*.1*h*k}if(v>.55){const k=(v-.55)/.45;x+=ear*w*k*k*(X<0?1:-1)*.6;z+=nod*h*k;yy-=Math.abs(nod)*h*k*.5;if(ear<-.05)z+=ear*h*.5*k*k}if(Math.abs(X)>w*.3&&v<.62){const k=(Math.abs(X)/w-.3)/.2;yy+=tail*h*k*k*.5;x+=tail*w*k*.35}return[x,yy,z]})}
function bird(c,u,A,b,t,st,dt,go,walk,S,turn){const w=u.w,h=u.h,sh=A.sh,G=Flit.G[sh]||Flit.G.s,right=c.dir<0?PI+.3:-.3;let hd=0,tl=0,leg=0;
  if(st==='air'){const big=/^(r|l|h|cr|hov|i)$/.test(sh),r=G[2]*(big?.8:1.25),gl=(big?S(.7)>-.1:S(2.2)<-.4),f=gl?(big?.12+S(.9)*.07:-.9):sin(t*r)*(big?.55:.85)+.12;if(u.A)u.A.visible=u.B.visible=true;wings(u,f,gl?-.1:cos(t*r)*.5);const go2=Math.abs(c.v.x)>.04?c.v.x<0:c.dir<0;if(Math.abs(c.v.x)>.04)c.dir=c.v.x<0?-1:1;b.rotation.set(0,turn(go2?PI+.42:-.42,5),cl(Math.atan2(c.v.y,Math.abs(c.v.x)+.45)*.5,-.45,.45)-(/^(h|cr|u|l|i)$/.test(sh)?.12:/^(r|o|hov|v)$/.test(sh)?.6:.42));b.position.y=gl?0:-sin(t*r)*.035;tl=.03*S(1.3);/* 다리는 배 쪽으로 접는다 */bend(u,(X,Y,Z)=>{const v=Y/h+.5,lg=v<.2?1:0;if(v<.36&&/^(h|cr)$/.test(sh)){/* 백로와 두루미는 다리를 뒤로 곧게 뻗는다 */const e=.36-v;return[X-e*h*.95,Y+e*h*.86,Z]}return lg?[X-(.2-v)*w*.7,Y+(.2-v)*h*.98,Z*.6]:[X,Y+(X<-w*.25?tl*w:0),Z]});return}
  const on=st==='walk';let p;if(on){/* 길 위를 걷는 새: 작은 새는 통통, 다리 긴 새는 성큼성큼 */const small=/^(s|k|c|w|i|hoo)$/.test(sh),r=small?7:/^(h|cr)$/.test(sh)?3:8;p={r:0,y:0,hd:small?0:sin(t*r)*.1,tl:sh==='wag'?sin(t*12)*.2:0,fly:0};leg=small?0:sin(t*r);b.position.y=small?Math.abs(sin(t*r))*.1:Math.abs(leg)*.018}
  else{p=Flit.at(sh,t,c.ph,1);if(c.sh==='w'&&c.cling){/* 줄기에 붙어 두드린다 */const k=(t*.35+c.ph)%3,up=k<.5;b.rotation.set(0,0,1.12);c.cy=cl((c.cy||0)+(up?dt*.2:-dt*.012),-.3,.5);b.position.y=c.cy;hd=up?0:S(.7)>.1?Math.max(0,sin(t*26))*.42:0;if(u.A)u.A.visible=u.B.visible=false;return void neck(u,hd,0,0)}
    if(go){/* 땅에서는 조금 걷다가 멈추어 둘레를 살핀다 */const k=(t*.5+c.ph)%4;if(k<1.7){const r=/^(h|cr)$/.test(sh)?3:7.5;leg=sin(t*r);walk(/^(h|cr)$/.test(sh)?.12:/^(p|wag|t)$/.test(sh)?.45:.2);p={...p,r:0,hd:sin(t*r)*.1,fly:0};b.position.y=Math.abs(leg)*.018}}if(!leg)b.position.y=-p.y*.7}
  const fl=p.fly>.25;if(u.A){u.A.visible=u.B.visible=fl;if(fl)wings(u,.35+sin(t*16)*.5*p.fly,.2)}
  const y=turn(right,6);b.rotation.set(0,y,-(p.r||0)*.9);neck(u,p.hd||0,p.tl||0,leg)}
/* 목과 꼬리를 따로 움직이고 다리를 번갈아 내민다 */
function neck(u,hd,tl,leg){const w=u.w,h=u.h;bend(u,(X,Y,Z)=>{let x=X,y=Y,z=Z;const q=ss(.06,.3,X/w),v=Y/h+.5;if(q>0&&hd){const px=.08*w,py=.12*h,a=-hd*q,dx=X-px,dy=Y-py;x=px+dx*cos(a)-dy*sin(a);y=py+dx*sin(a)+dy*cos(a)}const k=ss(-.12,-.42,X/w);if(X<-w*.12&&tl)y+=tl*w*ss(.12,.45,-X/w)*.6;if(v<.2&&leg){const sd=Z>=0?1:-1,e=(.2-v)/.2;x+=leg*sd*.1*h*e;y+=Math.max(0,leg*sd)*.05*h*e}return[x,y,z]})}

/* ---------- 그 자리에 서 있는 것: 식물은 바람에, 전에 세워 둔 동물은 제자리에서 ---------- */
function stand(mesh,f,w,h,texOf){const L=life(f),u={mesh,w,h,L,p:null,o:null,S:null},raw=texOf(f.src,true);let ok=false;const put=S=>{const g=grid(S,w,h,{foot:1,fat:L.t==='still'?0:L.animal?.7:.42,back:L.animal?1:0,n:L.t==='still'?4:18});mesh.geometry.dispose();mesh.geometry=g;u.p=g.attributes.position;u.o=u.p.array.slice()};u.fit=()=>{if(ok||!raw.image||!raw.image.width)return;ok=true;u.S=shape(raw.image);put(L.t==='still'?null:u.S)};put(null);if(!mesh.material.vertexColors){mesh.material.vertexColors=true;mesh.material.needsUpdate=true}u.fit();return u}
function breeze(u,t,ph,gust,hold){const L=u.L,w=u.w,h=u.h;if(L.t==='still'||!u.S)return;if(hold)t=ph;
  if(L.animal){const k=L.k;if(L.t==='air'){const a=k==='glide'?.1+sin(t*2)*.1:k==='buzz'?sin(t*20)*.15:.5+sin(t*(1.6+ph%2)+ph)*.6,c=cos(a),s=sin(a),ly=sin(t*1.1+ph)*.03*h;return bend(u,(X,Y,Z)=>{const v=Y/h,e=ss(.3,.42,v),d=Math.max(0,Math.abs(X)-.05*w);return[X+(Math.sign(X)*(.05*w*(d?1:0)+d*c)-(d?X:0))*e,Y+ly*e,Z+d*s*e]})}
    const q=(t*.6+ph)%4,j=q<1.2?Math.abs(sin(q/1.2*PI*2)):0,hopy=(k==='hop'||k==='dash'||L.t==='bird')?j*.09*h:0,sq=1-(j<.15&&q<1.2?.05:0),n=q>2&&q<3?sin((q-2)*PI)*.1:0,sw=sin(t*1.3+ph)*.03;return bend(u,(X,Y,Z)=>{const v=Y/h,e=v*v;return[X+sw*w*e+(Math.abs(X)>.3*w?sin(t*3+ph)*.03*w:0),Y*sq+hopy-n*h*e*.4,Z+n*h*e]})}
  const a=L.a*gust*h,s=sin(t*L.w+ph),s2=sin(t*L.w*2.3+ph*2);
  if(L.k==='float'){const y=sin(t*.8+ph)*.03*h,r=sin(t*.5+ph)*.05;return bend(u,(X,Y,Z)=>[X,Y+y+X*r,Z])}
  if(L.k==='leaf'){return bend(u,(X,Y,Z)=>{const v=Y/h,q=sin(t*1.4+ph+v*2);return[X*(1-.12*Math.abs(q)*v)+s*a*v*v,Y,Z+X*q*.5*v+.05*h*v*v*s2]})}
  /* 미모사는 가끔 잎을 접고, 해를 좇는 꽃은 천천히 고개를 돌린다 */const fd=L.k==='fold'?ss(.72,.95,sin(t*.42+ph)):0,sun=L.k==='sun'?sin(t*.16+ph)*.55:0;
  bend(u,(X,Y,Z)=>{const v=Y/h,e=v*v,r=L.k==='vine'?sin(v*7-t*L.w*1.6+ph)*a*.45*v:L.k==='grass'?sin(v*2.6-t*L.w*1.4+ph)*a*.35*e:0,x=X*(1-fd*.34*(v>.2?1:0));const k=ss(.55,.75,v)*sun;return[x*cos(k)+(s*a+s2*a*.22)*e+r,Y-Math.abs(s)*a*.12*e-fd*.05*h*e,Z+x*sin(k)+s2*a*.3*e]})}

/* ---------- 한 장으로 세운 나무: 수관을 둥글게 하고 잎이 물결치게 ---------- */
const TR=[[/버들|버드|능수|수양/,[.07,.9,.05]],[/사시|포플러|양버들|은백양|미루/,[.018,1.1,.03]],[/소나무|잣|전나무|가문비|구상|주목|향나무|측백|편백|삼나무|낙우송|메타/,[.011,.7,.006]],[/대나무|왕대|조릿|이대|죽/,[.05,.85,.014]],[/단풍|벚|자작|느티|은행|팽|계수|이팝|목련/,[.022,.85,.017]]];
function tree(e,w,h,f){const nx=8,ny=10,g=new T.PlaneGeometry(w,h,nx,ny),p=g.attributes.position,q=(TR.find(r=>r[0].test(f.n||''))||[0,[.017,.8,.013]])[1];g.translate(0,h/2,0);for(let i=0;i<p.count;i++){const X=p.getX(i)/w*2,v=p.getY(i)/h;if(!f.many)p.setZ(i,w*.2*ss(.18,.5,v)*Math.sqrt(Math.max(0,1-X*X*.98))*Math.sqrt(Math.max(0,1-Math.pow(v*2-1.15,2)*.9)))}g.computeBoundingSphere();return{g,u:{p,o:p.array.slice(),w,h,q}}}
function rustle(u,t,ph,gust){const[a,w,r]=u.q,h=u.h;bend(u,(X,Y,Z)=>{const v=Y/h,e=ss(.12,1,v);return[X+(sin(t*w+ph)*a*e+sin(t*w*3.1+X*3.2+Y*2.1+ph)*r*e*.55)*h*gust,Y+sin(t*w*2.7+X*4+ph)*r*.35*e*h*gust,Z]})}
/* 이름만 보고 움직이는 생물인지 */
const alive=n=>{n=clean(n);return AIR.test(n)||CLING.test(n)||WALK.some(w=>w[0].test(n))||!!(window.Birds&&Birds.by(n))};
return{alive,act,life,body,pose,stand,breeze,tree,rustle,shape,clean}})();
