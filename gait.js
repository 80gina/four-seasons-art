/* 생물마다 사는 모습대로 움직이는 법. 눌렀을 때의 짧은 몸짓(go)과 그어 준 길을 따라가는 걸음(step)을 시간으로만 계산한다.
   길이는 몸 크기를 1로 본다. 새의 몸짓은 Flit, 이름으로 무리를 찾는 일은 Puff가 맡는다 */
window.Gait=(()=>{
const{cl}=Works,sin=Math.sin,cos=Math.cos,abs=Math.abs,PI=Math.PI,T2=PI*2,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},E=u=>ss(0,.12,u)*(1-ss(.88,1,u));
/* 새 무리마다 눌렀을 때 보여 줄 버릇과 그 이야기, 길을 갈 때의 걸음 */
const B={s:['hop','톡톡 뛰다가 포르르 날아요','hop'],wag:['run','꼬리를 까딱이며 쪼르르 달려요','run'],t:['run','달리다 멈춰 벌레를 찾아요','run'],w:['climb','나무줄기를 오르며 쪼아요','fly'],k:['dive','물로 내리꽂아 물고기를 잡아요','fly'],hoo:['peck','땅을 콕콕 쪼며 걸어요','walk'],d:['walk','고개를 까딱이며 걸어요','walk'],c:['side','옆걸음으로 통통 뛰어요','hop'],f:['scratch','땅을 헤쳐 먹이를 찾아요','walk'],o:['turn','가만히 앉아 고개를 돌려요','fly'],r:['circle','바람을 타고 하늘을 맴돌아요','fly'],hov:['hover','한곳에 떠서 땅을 내려다봐요','fly'],i:['swoop','재빠르게 날며 벌레를 잡아요','fly'],l:['glide','긴 날개로 바람을 타요','fly'],h:['stab','천천히 걷다가 콕 찍어요','stalk'],cr:['dance','날개를 펴고 춤을 춰요','stalk'],u:['swim','물 위를 미끄러지듯 헤엄쳐요','swim'],v:['under','물속으로 잠수했다가 떠올라요','swim'],p:['run','쪼르르 달리다 뚝 멈춰요','run']};
/* 걸음마다: 빠르기(1초에 몸길이 몇 배), 한 번 누르면 움직이는 시간, 이야기 */
const M={hop:[1,3.4,'깡충깡충 뛰어요'],frog:[.9,3,'폴짝폴짝 뛰어올라요'],leap:[1.1,2.6,'뒷다리로 높이 튀어 올라요'],dash:[1.5,4.6,'쪼르르 달리다 멈춰 둘레를 살펴요'],deer:[1.05,3.8,'겅중겅중 뛰다가 귀를 세워요'],trot:[.62,4.2,'사뿐사뿐 걸어요'],wad:[.42,4.6,'뒤뚱뒤뚱 걸어요'],heavy:[.34,5,'어슬렁어슬렁 걸어요'],slow:[.17,5.4,'느릿느릿 기어가요'],crawl:[.24,4.8,'꿈틀꿈틀 기어가요'],
 wing:[.72,4.6,'팔랑팔랑 날아요'],buzz:[1.1,3.8,'붕붕 날며 꽃을 찾아요'],dart:[1.5,4.4,'휙 날다가 한곳에 떠 있어요'],bat:[1.3,3.8,'파닥파닥 방향을 바꾸며 날아요'],glide:[1.1,4,'날개막을 펴고 미끄러지듯 날아요'],cling:[.3,5,'여섯 다리로 부지런히 기어가요'],sing:[.22,3.4,'배를 떨며 노래해요'],
 tree:[0,3.4,'바람에 가지가 흔들려요'],plant:[0,3.2,'바람에 살랑거려요'],leaf:[.5,4.2,'살랑 떨어졌다가 바람을 타고 올라와요']};
const SAY=[[/무당벌레/,'위로 위로 기어올라요'],[/사슴벌레|장수풍뎅이/,'큰 뿔턱을 들고 천천히 걸어요'],[/거미/,'여덟 다리로 살금살금 기어가요'],[/파리|모기/,'윙윙 날아다녀요'],[/반딧/,'깜박이며 날아요'],[/나방/,'푸드덕 날아요'],[/무당개구리|두꺼비/,'엉금엉금 기다가 폴짝 뛰어요']];
/* 이 그림이 무엇인지. id 앞 글자는 도감 묶음(Box) */
function of(id,n){id=String(id||'');n=String(n||'');const k=id[0],q=Puff.clean(n),m=k==='m'&&typeof mine==='object'?mine[id.slice(2)]:null,kind=m&&m.kind,mk=(g,x={})=>{const s=SAY.find(s=>s[0].test(q));return{g,say:s?s[1]:M[g][2],...x}};
  if(k==='t'||kind==='tree')return mk('tree');if(k==='l'||kind==='leaf')return mk('leaf');if(k==='s'||kind==='flower'||k==='p'&&!Puff.alive(q))return mk('plant');
  if(k==='b'||m&&m.bird||k==='p'&&window.Birds&&Birds.by(q)){const sh=Flit.of(q);return{g:'bird',sh,say:B[sh][1]}}
  const a=Puff.act({n,walk:1});if(a.t==='bird')return{g:'bird',sh:a.sh,say:(B[a.sh]||B.s)[1]};if(a.t==='cling')return mk(/매미/.test(q)?'sing':'cling',{top:1});if(a.t==='air')return mk(/잠자리/.test(q)?'dart':a.k,{top:/bat|glide/.test(a.k)?0:1});
  return mk(/개구리|두꺼비|맹꽁이/.test(q)?'frog':/메뚜기|여치|귀뚜|방아깨비|베짱이/.test(q)?'leap':M[a.k]?a.k:'wad')}
const long=e=>e.g==='bird'?Flit.G[e.sh][0]*(e.sh==='r'?1:1.9):M[e.g][1];
/* 눌렀을 때 새의 시계를 이름난 버릇이 시작되는 때로 옮긴다 */
function clock(e,t,i){const D=Flit.G[e.sh][0],want=B[e.sh][0],b=Math.ceil(t/D);for(let k=b;k<b+60;k++){/* at은 번호마다 조금 늦게 가니 몸짓 이름으로 시작을 찾는다 */for(let j=0;j<8;j++)if(Flit.at(e.sh,(k+j/8)*D,i).act===want)return(k+j/8)*D}return b*D}
const hop=(v,lo=.18,hi=.86)=>{const m=Math.floor(v),f=ss(lo,hi,v-m),a=sin(f*PI);return{p:m+f,a,q:v-m<lo?sin((v-m)/lo*PI):0}};
/* 제자리에서 보여 주는 짧은 몸짓: t초. 나갔다가 돌아온다 */
function go(e,t,d=1){const[,D]=M[e.g],u=cl(t/D),e1=E(u),o={x:0,y:0,r:0,sx:1,sy:1,dir:d},k=e.g,back=u<.5?1:-1,tri=u<.5?ss(.04,.48,u):1-ss(.52,.96,u);
  if(/^(hop|frog|leap)$/.test(k)){const n=k==='hop'?3:k==='frog'?2:1,[w,h]=k==='hop'?[.46,.36]:k==='frog'?[.6,.62]:[1,1.05],q=hop(u*n*2),p=q.p;o.x=d*(p<n?p:2*n-p)*w;o.dir=p<n?d:-d;o.y=-q.a*h;o.sy=1+.1*q.a-.14*q.q;o.r=o.dir*.1*q.a;if(u>=1)o.dir=d}
  else if(k==='dash'||k==='deer'){const A=k==='dash'?[[0,0],[.16,.9],[.34,.9],[.48,-.5],[.68,-.5],[.84,.3],[.9,.3],[1,0]]:[[0,0],[.3,1.1],[.56,1.1],[.94,0],[1,0]];let i=0;while(i<A.length-2&&u>A[i+1][0])i++;const[a,b]=[A[i],A[i+1]],v=cl((u-a[0])/(b[0]-a[0])),mv=b[1]!==a[1];o.x=d*(a[1]+(b[1]-a[1])*(k==='dash'?v:ss(0,1,v)));o.dir=mv?d*Math.sign(b[1]-a[1]):d*(i?Math.sign(A[i][1]-A[i-1][1])||1:1);if(mv){o.y=k==='dash'?-abs(sin(t*19))*.06:-abs(sin(v*PI*3))*.3;o.r=o.dir*(k==='dash'?.1:.07)}else{o.sy=1+.05*ss(0,.3,v);o.r=.05*sin(t*5)}}
  else if(/^(trot|wad|heavy|slow|crawl)$/.test(k)){const w={trot:1.1,wad:.8,heavy:.75,slow:.42,crawl:.5}[k];o.x=d*w*tri;o.dir=d*back;steps(o,k,t,e1)}
  else if(k==='wing'){o.x=d*sin(u*T2)*1.05;o.y=-sin(u*PI)*.95+sin(t*5.2)*.07*e1;o.r=cos(u*T2)*.4*d*e1;o.sx=flap(t,e1)}
  else if(k==='buzz'){o.x=d*sin(u*T2*2)*.75*e1;o.y=(-.55-sin(u*T2)*.35)*e1+sin(t*31)*.012;o.r=cos(u*T2*2)*.35*d*e1;o.sx=1-.1*abs(sin(t*34))*e1}
  else if(k==='dart'){const A=[[0,0],[.95,-.55],[-.45,-.95],[.7,-.2],[0,0]],v=u*4,i=Math.min(3,Math.floor(v)),f=ss(.05,.4,v-i),a=A[i],b=A[i+1];o.x=d*(a[0]+(b[0]-a[0])*f);o.y=a[1]+(b[1]-a[1])*f+sin(t*9)*.015*e1;o.r=d*(b[0]-a[0])*.45*sin(f*PI);o.sx=1-.08*abs(sin(t*36))*e1}
  else if(k==='bat'){o.x=d*(sin(u*T2)*1+sin(u*T2*3)*.25)*e1;o.y=-sin(u*PI)*.9+sin(u*T2*4)*.16*e1;o.r=cos(u*T2)*.3*d*e1;o.sx=.62+.38*abs(cos(t*12*e1));o.dir=d}
  else if(k==='glide'){const c=ss(0,.34,u),f=ss(.38,.96,u);o.x=d*(-.9*c+.9*f);o.y=-1.15*c+1.15*f*f;o.r=d*(u<.36?-.2*c:.24*sin(f*PI));o.sy=1-.12*sin(f*PI);o.dir=u<.36?-d:d}
  else if(k==='cling'){const v=t*2.6,m=(u<.5?ss(.02,.46,u):1-ss(.56,.98,u));o.y=-.85*m;o.x=sin(v)*.05*e1;o.r=sin(v*2)*.09*e1+(PI*ss(.47,.56,u)-PI*ss(.97,1,u))}
  else if(k==='sing'){o.sy=1+.03*sin(t*46)*e1;o.sx=1-.03*sin(t*46)*e1;o.r=.015*sin(t*60)*e1;o.sing=e1}
  else if(k==='leaf'){o.y=(-sin(u*PI)*.2+sin(u*T2)*-.5)*e1;o.x=d*sin(t*2.6)*.4*e1;o.r=sin(t*2.6+1)*.55*e1}
  else o.sway=(k==='tree'?.05:.16)*sin(t*(k==='tree'?4.2:5))*(1-u)*ss(0,.08,u);return o}
const flap=(t,a)=>1-a*(.72-.72*abs(cos(t*7.5)));
function steps(o,k,t,a){const d=o.dir;if(k==='trot'){o.y=-abs(sin(t*7.5))*.045*a;o.r=sin(t*7.5)*.035*a}else if(k==='wad'){o.r=sin(t*6)*.1*a;o.y=-abs(sin(t*6))*.03*a}else if(k==='heavy'){o.r=sin(t*3.6)*.06*a;o.y=-abs(sin(t*3.6))*.025*a;o.sy=1+.015*sin(t*7.2)*a}else if(k==='slow'){o.sy=1+.02*sin(t*3)*a;o.r=d*.015*sin(t*3)*a}else{o.sx=1+.13*sin(t*5)*a;o.sy=1-.1*sin(t*5)*a}}

/* ---------- 길 ---------- */
/* 점들을 길이로 재어 둔다. 처음과 끝이 가까우면 빙빙 돈다 */
function way(p){const L=[0];for(let i=1;i<p.length;i++)L.push(L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));const n=L[L.length-1],q=p[p.length-1],lp=n>260&&Math.hypot(q[0]-p[0][0],q[1]-p[0][1])<Math.min(90,n*.16);if(lp){p=[...p,p[0].slice()];L.push(n+Math.hypot(q[0]-p[0][0],q[1]-p[0][1]))}const xs=p.map(v=>v[0]),ys=p.map(v=>v[1]),w=Math.max(...xs)-Math.min(...xs),h=Math.max(...ys)-Math.min(...ys);return{p,L,n:L[L.length-1],lp,flat:h<Math.max(70,w*.34)&&w>h}}
function at(w,s){s=cl(s,0,w.n);let i=1;while(i<w.L.length-1&&w.L[i]<s)i++;const a=w.p[i-1],b=w.p[i],u=cl((s-w.L[i-1])/(w.L[i]-w.L[i-1]||1));return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,Math.atan2(b[1]-a[1],b[0]-a[0])]}
/* 길 위에서 한 걸음. m{s 간 길이,d 가는 쪽,t 시계}. 몸짓을 돌려준다 */
function step(e,w,m,dt,z){m.t=(m.t||0)+dt;m.d=m.d||1;const t=m.t,o={x:0,y:0,r:0,sx:1,sy:1};let v,k=e.g,wk='';
  if(k==='bird'){/* 땅에 가깝고 반반한 길은 걷거나 헤엄치고, 오르내리는 길은 날아간다 */wk=w.flat?B[e.sh][2]:'fly';v={hop:.75,run:1.1,walk:.42,stalk:.32,swim:.45,fly:{i:2,r:.95,l:1.1,o:1}[e.sh]||1.35}[wk]}else v=M[k][0]||.3;let ds=v*z*dt;
  if(/^(hop|frog|leap)$/.test(k)||wk==='hop'){const st=(wk?.34:k==='hop'?.55:k==='frog'?.72:1.2)*z,p0=hop((m.h||0)).p;m.h=(m.h||0)+v*z*dt/st;const q=hop(m.h),H=wk?.13:k==='hop'?.36:k==='frog'?.6:1;ds=(q.p-p0)*st;o.y=-q.a*H;o.sy=1+.1*q.a-.13*q.q;o.r=.08*q.a}
  else if(k==='dash'||k==='dart'||wk==='run'){const c=t%2.1,on=c<1.25;ds=on?ds*1.5:0;if(on){o.y=k==='dart'?0:-abs(sin(t*18))*.05;o.r=k==='dart'?0:.07}else if(wk){o.hd=-.12;o.tl=.1*sin(t*9)}else if(k==='dash'){o.sy=1.05;o.r=.05*sin(t*5)}}
  else if(k==='deer'){const q=hop((t*1.5)%1e6,.05,.95);o.y=-q.a*.26;o.r=.06*q.a;ds*=.55+.75*q.a}
  else if(k==='glide')o.r=.05*sin(t*1.4);else if(k==='wing'){o.y=sin(t*5.2)*.09;o.x=sin(t*3.1)*.06}else if(k==='buzz')o.y=sin(t*8)*.05+sin(t*33)*.01;else if(k==='bat')o.y=sin(t*6)*.14;
  else if(/^(trot|wad|heavy|slow|crawl)$/.test(k)){o.dir=1;steps(o,k,t,1)}else if(k==='leaf'){o.y=sin(t*2.6)*.1;o.r=sin(t*2.6+1)*.5}
  if(wk){o.fly=wk==='fly'?1:0;o.pv=wk==='swim'?.1:o.fly?0:.5;o.hd=(o.hd||0)+(wk==='walk'?.09*sin(t*7):wk==='stalk'?.07*sin(t*3):wk==='swim'?.04*sin(t*4):0);if(wk==='walk'||wk==='stalk')o.y=-abs(sin(t*(wk==='walk'?7:3)))*.014;if(wk==='swim'){o.y=sin(t*1.9)*.018;o.r=sin(t*1.9+.8)*.025}if(o.fly){const g=/^(r|l)$/.test(e.sh)?sin(t*.8)>-.5:sin(t*1.7)>.55;o.ph=g?.95+sin(t*1.3)*.16:t*Flit.G[e.sh][2];o.y=sin(t*2.4)*.05}}
  m.s=(m.s||0)+ds*m.d;if(w.lp){m.s=(m.s%w.n+w.n)%w.n}else if(m.s>=w.n){m.s=w.n;m.d=-1}else if(m.s<=0){m.s=0;m.d=1}
  const q=at(w,m.s);let a=q[2];if(m.d<0)a+=PI;const c=cos(a);if(abs(c)>.12)m.f=c<0?-1:1;o.dir=m.f||1;/* 고개 숙여 걷는 그림은 좌우로 뒤집고, 위에서 본 벌레는 가는 쪽으로 돈다 */
  if(e.top){a=Math.atan2(sin(a+PI/2),cos(a+PI/2));if(k==='wing')a=cl(a,-1.15,1.15);let g=a-(m.a??a);g=Math.atan2(sin(g),cos(g));m.a=(m.a??a)+g*(1-Math.exp(-dt*6));o.r+=m.a+(k==='cling'||k==='sing'?sin(t*9)*.06:0);o.dir=1;if(k==='wing')o.sx=flap(t,1);else if(/buzz|dart/.test(k))o.sx=1-.09*abs(sin(t*35))}
  else{const up=sin(a)*(o.dir),tl=/^(hop|frog|leap|deer|dash|trot|wad|heavy)$/.test(k)||wk&&wk!=='fly'?0:cl(up*.45,-.45,.45);m.a=(m.a||0)+(tl-(m.a||0))*(1-Math.exp(-dt*5));o.r=o.dir*o.r+m.a}
  m.g=(m.g??o.dir)+(o.dir-(m.g??o.dir))*(1-Math.exp(-dt*9));o.dir=abs(m.g)<.16?.16*(m.g<0?-1:1):m.g;o.at=q;return o}
/* 지나간 자국의 모양 */
const track=(e,flat)=>e.g==='bird'?(flat&&B[e.sh][2]!=='fly'?B[e.sh][2]==='swim'?'swim':'toe':'air'):/^(wing|buzz|dart|bat|glide|leaf)$/.test(e.g)?'air':/^(slow|crawl)$/.test(e.g)?'line':/^(cling|sing)$/.test(e.g)?'dot':e.g==='deer'?'hoof':'paw';
return{of,go,long,clock,way,at,step,track,M,B}})();
