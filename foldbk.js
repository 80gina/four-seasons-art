/* 「접어서 만나는 숲」: 긴 띠로 접는 새, 한 장으로 접는 나비, 실에 매다는 새.
   원본은 사용설명서/만든파일/종이만들기/영상접기 (node app.mjs 로 다시 묶는다) */
window.FoldBook=(function(){
const LIB=(()=>{
const PI=Math.PI,rad=d=>d*PI/180,hs=(a,b=1)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)},f1=v=>+v.toFixed(2);
/* 점들을 지나는 부드러운 닫힌 선. 점 뒤에 1을 붙이면 뾰족하다 */
function sm(P,closed=true,t=.5){const n=P.length,g=i=>closed?P[(i+n)%n]:P[Math.max(0,Math.min(n-1,i))];let d=`M${f1(P[0][0])} ${f1(P[0][1])}`;for(let i=0;i<(closed?n:n-1);i++){const a=g(i-1),b=g(i),c=g(i+1),e=g(i+2),k=t/3*2;const p=b[2]?b:[b[0]+(c[0]-a[0])*k/2,b[1]+(c[1]-a[1])*k/2],q=c[2]?c:[c[0]-(e[0]-b[0])*k/2,c[1]-(e[1]-b[1])*k/2];d+=`C${f1(p[0])} ${f1(p[1])} ${f1(q[0])} ${f1(q[1])} ${f1(c[0])} ${f1(c[1])}`}return d+(closed?'Z':'')}
const pth=(d,o={})=>`<path d="${d}" ${Object.entries({fill:'none',...o}).map(([k,v])=>`${k}="${v}"`).join(' ')}/>`;
const poly=P=>'M'+P.map(p=>f1(p[0])+' '+f1(p[1])).join('L')+'Z';
const dot=(x,y,r,c)=>`<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${c}"/>`,ell=(x,y,a,b,c,r=0,x2='')=>`<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${a}" ry="${b}" fill="${c}" transform="rotate(${f1(r)} ${f1(x)} ${f1(y)})" ${x2}/>`;
/* 끝이 뾰족한 잎 하나 */
const leaf=(x,y,l,w,r,o={})=>`<path d="M0 0C${l*.3} ${-w} ${l*.75} ${-w*.8} ${l} 0C${l*.75} ${w*.8} ${l*.3} ${w} 0 0Z" transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(r)})" ${Object.entries(o).map(([k,v])=>`${k}="${v}"`).join(' ')}/>`;
/* 잎가지 무늬 */
function sprig(P,n,l,w,c,sw=.9){let s=pth(sm(P,false),{stroke:c,'stroke-width':sw,'stroke-linecap':'round'});const at=t=>{const k=t*(P.length-1),i=Math.min(P.length-2,Math.floor(k)),u=k-i;return[P[i][0]+(P[i+1][0]-P[i][0])*u,P[i][1]+(P[i+1][1]-P[i][1])*u,Math.atan2(P[i+1][1]-P[i][1],P[i+1][0]-P[i][0])*180/PI]};for(let i=1;i<=n;i++){const[x,y,a]=at(i/(n+.6)),z=1-.45*i/n;for(const d of[-1,1])s+=leaf(x,y,l*z,w*z,a+d*42,{fill:c})}const e=at(1);return s+leaf(e[0],e[1],l*.55,w*.6,e[2],{fill:c})}
/* 볼록 다각형을 반평면으로 자르기: 점 p, 바깥 법선 n */
function cut(P,p,n){const o=[],s=q=>(q[0]-p[0])*n[0]+(q[1]-p[1])*n[1];P.forEach((a,i)=>{const b=P[(i+1)%P.length],u=s(a),v=s(b);if(u<=1e-9)o.push(a);if(u<-1e-9&&v>1e-9||u>1e-9&&v<-1e-9){const t=u/(u-v);o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}});return o}
const rot=(p,d)=>{const c=Math.cos(rad(d)),s=Math.sin(rad(d));return[p[0]*c-p[1]*s,p[0]*s+p[1]*c]};
let uid=0;const clip=(P,body)=>{const i='c'+ ++uid;return`<clipPath id="${i}"><path d="${typeof P==='string'?P:poly(P)}"/></clipPath><g clip-path="url(#${i})">${body}</g>`};
const INK='#4a3a33',CUT='#8a6f63';
/* 색 그림을 색칠용 선 그림으로: fill은 흰색, 선만 남긴다 */
const lineArt=s=>s.replace(/<(path|circle|ellipse)([^>]*)>/g,(m,t,a)=>{const sl=/\/$/.test(a)?'/':'';a=a.replace(/\/$/,'');const F=(a.match(/fill="([^"]*)"/)||[])[1],S=(a.match(/stroke="([^"]*)"/)||[])[1];if(/data-keep/.test(a))return m;if(/data-no/.test(a))return'';a=a.replace(/ (fill|stroke|stroke-width|opacity)="[^"]*"/g,'');if(F&&F!=='none')return`<${t}${a} fill="#fff" stroke="#6b5c55" stroke-width=".35"${sl}>`;return S?`<${t}${a} fill="none" stroke="#6b5c55" stroke-width=".35"${sl}>`:m});
return{sm,pth,poly,dot,ell,leaf,sprig,clip,lineArt,CUT}})();
const GEO=(()=>{
// 접기 계산: 행렬은 svg 방식 [a,b,c,d,e,f]
const mul=(m,n)=>[m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5]];
const inv=m=>{const d=m[0]*m[3]-m[1]*m[2];return[m[3]/d,-m[1]/d,-m[2]/d,m[0]/d,(m[2]*m[5]-m[3]*m[4])/d,(m[1]*m[4]-m[0]*m[5])/d]};
const ap=(m,p)=>[m[0]*p[0]+m[2]*p[1]+m[4],m[1]*p[0]+m[3]*p[1]+m[5]];
const refl=(p,q)=>{const a=2*Math.atan2(q[1]-p[1],q[0]-p[0]),c=Math.cos(a),s=Math.sin(a);return[c,s,s,-c,p[0]-c*p[0]-s*p[1],p[1]-s*p[0]+c*p[1]]};
const rotm=(d)=>{const a=d*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return[c,s,-s,c,0,0]};
const mt=m=>`matrix(${m.map(v=>+v.toFixed(5)).join(' ')})`;
const FY=[1,0,0,-1,0,0],FX=[-1,0,0,1,0,0],ID=[1,0,0,1,0,0];
let n=0;const clipG=(P,body,m=ID)=>{const i='k'+ ++n,d=typeof P==='string'?P:'M'+P.map(p=>p.map(v=>+v.toFixed(3)).join(' ')).join('L')+'Z';return`<g transform="${mt(m)}"><clipPath id="${i}"><path d="${d}"/></clipPath><g clip-path="url(#${i})">${body}</g></g>`};
return{mul,inv,ap,refl,rotm,mt,FY,FX,ID,clipG}})();
const SET=(()=>{const{sm,pth,poly,dot,ell,leaf,sprig,clip,lineArt,CUT}=LIB,{mul,inv,ap,refl,rotm,mt,FY,FX,ID,clipG}=GEO;
// 우리 새 도감 자료(birddata.js)에서 접을 새를 고르고 빛깔과 무늬를 도안용으로 옮긴다
const PAL={k:'#25231f',K:'#454340',g:'#929a9f',G:'#656c72',l:'#c3c9cb',w:'#fbf9f2',b:'#94704f',B:'#5c4431',t:'#c6a57c',c:'#ecdcbc',r:'#c43c2c',R:'#ad5f33',o:'#e28d3a',y:'#efc640',v:'#87934f',V:'#437a4b',n:'#2b406b',u:'#3b7cbc',U:'#88b8d6',p:'#d9929c',m:'#7e3c34',T:'#2f7f7a',s:'#586a7a'};
const mix=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-k)+parseInt(b.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');
const lum=c=>[1,3,5].reduce((s,i,j)=>s+parseInt(c.slice(i,i+2),16)*[.3,.59,.11][j],0)/255;
const SN=['봄','여름','가을','겨울'];
// 철마다 서른 마리. 텃새와 나그네새는 봄과 가을에 나누어 놓았다
const BL=['박새 쇠박새 진박새 오목눈이 동고비 딱새 붉은머리오목눈이 방울새 종다리 멧새 굴뚝새 쇠딱다구리 오색딱다구리 청딱다구리 까막딱다구리 멧비둘기 직박구리 바다직박구리 까치 큰소쩍새 꿩 황조롱이 유리딱새 힝둥새 꼬까참새 원앙 검은등할미새 물까마귀 흰물떼새 꼬까도요',
'팔색조 물총새 제비 꾀꼬리 큰유리새 흰눈썹황금새 쇠솔딱새 산솔새 휘파람새 긴꼬리딱새 밀화부리 알락할미새 칡때까치 검은딱새 개개비사촌 노랑할미새 개개비 뻐꾸기 두견이 되지빠귀 호랑지빠귀 찌르레기 파랑새 소쩍새 솔부엉이 붉은배새매 호반새 후투티 청호반새 귀제비',
'곤줄박이 참새 어치 때까치 노랑턱멧새 촉새 물까치 까마귀 큰부리까마귀 집비둘기 염주비둘기 큰오색딱다구리 올빼미 수리부엉이 새매 매 들꿩 물수리 괭이갈매기 제비갈매기 좀도요 민물도요 왕눈물떼새 개꿩 검은가슴물떼새 메추라기도요 흰뺨검둥오리 붉은어깨도요 흰목물떼새 검은머리물떼새',
'동박새 상모솔새 되새 콩새 솔잣새 나무발발이 검은머리방울새 황여새 홍여새 밭종다리 쑥새 백할미새 개똥지빠귀 노랑지빠귀 흰점찌르레기 떼까마귀 갈까마귀 칡부엉이 쇠부엉이 참매 말똥가리 큰말똥가리 잿빛개구리매 독수리 흰꼬리수리 참수리 메추라기 댕기물떼새 청둥오리 붉은부리갈매기'].map(s=>s.split(' '));
const WL=['참새 박새 딱새 방울새 종다리 오목눈이 멧비둘기 까치 직박구리 바다직박구리 오색딱다구리 쇠딱다구리 청딱다구리 황조롱이 꿩 큰소쩍새 원앙 왜가리 따오기 민물가마우지 유리딱새 꼬까참새 꼬까도요 흰물떼새 중부리도요 알락꼬리마도요 큰뒷부리도요 흑꼬리도요 청다리도요 장다리물떼새',
'제비 꾀꼬리 귀제비 칼새 쏙독새 파랑새 물총새 호반새 청호반새 후투티 뻐꾸기 팔색조 큰유리새 긴꼬리딱새 흰눈썹황금새 찌르레기 노랑할미새 솔부엉이 소쩍새 붉은배새매 황로 중대백로 쇠백로 해오라기 검은댕기해오라기 저어새 노랑부리백로 쇠제비갈매기 슴새 꼬마물떼새',
'곤줄박이 어치 물까치 때까치 노랑턱멧새 까마귀 큰부리까마귀 집비둘기 큰오색딱다구리 까막딱다구리 올빼미 수리부엉이 새매 매 물수리 제비갈매기 괭이갈매기 흰뺨검둥오리 물닭 검은머리물떼새 개꿩 검은가슴물떼새 좀도요 민물도요 붉은어깨도요 메추라기도요 뒷부리도요 붉은발도요 노랑발도요 왕눈물떼새',
'두루미 재두루미 흑두루미 황새 큰고니 고니 큰기러기 쇠기러기 흑기러기 청둥오리 쇠오리 고방오리 가창오리 흰죽지 비오리 황오리 혹부리오리 독수리 흰꼬리수리 참수리 참매 말똥가리 잿빛개구리매 칡부엉이 붉은부리갈매기 재갈매기 검은머리갈매기 떼까마귀 댕기물떼새 황여새'].map(s=>s.split(' '));
let MP=null;
const info=n=>{if(!MP){MP={};for(const s of globalThis.BirdData.trim().split('\n')){const[n,sh,cm,sn,h,c,m,t]=s.split('|'),M={},N={};for(const k of m.split(' ').filter(Boolean))/^[A-Z][A-Za-z]$/.test(k)?M[k[0]]=PAL[k[1]]:N[k[0]]=+k.slice(1);MP[n]={n,sh,cm:+cm,sn,h,c,M,N,t}}}return MP[n]};
const WHEN={'텃새':'한 해 내내 만나요','여름 철새':'여름에 만나요','겨울 철새':'겨울에 만나요','나그네새':'봄과 가을에 들러요'};
const say2=b=>`${b.t}. ${WHEN[b.sn]}. 몸길이 약 ${b.cm}cm`;
const SAW='비오리 흰비오리 호사비오리 바다비오리'.split(' ');
/* 부리 갈래: f 납작, h 갈고리, t 가늘다, c 짧고 굵다 */
const bill=b=>SAW.includes(b.n)?'h':'ug'.includes(b.sh)?'f':'rv'.includes(b.sh)?'h':b.sh==='o'?'o':'phkwbnea'.includes(b.sh)||(b.N.b||1)>1.4?'t':b.n==='콩새'||b.n==='밀화부리'||b.n==='솔잣새'?'c':'n';
const look=n=>{const b=info(n),[cB,cU,cH,cW,cT,cN]=[...b.c].map(k=>PAL[k]);if(n==='까치')Object.assign(b.M,{T:PAL.k,R:PAL.k});const main=lum(cU)>.8?cB:cU;
 return{n,sh:b.sh,M:b.M,N:b.N,back:cB,belly:cU,cap:cH,wing:cW,tail:cT,beak:cN,bt:bill(b),q:b.N.q||0,bg:mix(main,'#fffaf0',.8),l:lum(cW)>.72?'#a8977c':'#fff6e2',lb:lum(cU)>.72?'#cdbb98':'#fff6e2',d:say2(b),cm:b.cm}};
/* 사는 곳: 1 숲과 산, 2 마을과 공원, 3 들과 논밭, 4 강과 호수, 5 갯벌과 바다. 여러 곳에 살면 가장 자주 만나는 곳을 앞에 둔다 */
const HN=['숲과 산','마을과 공원','들과 논밭','강과 호수','갯벌과 바다'];
const MAIN={2:'멧비둘기',3:'황조롱이 때까치 꿩',4:'원앙 흰뺨검둥오리 알락할미새 왜가리 중대백로 쇠백로',5:'물수리 쇠제비갈매기'};
const where=n=>{const b=info(n)||{sn:'텃새',h:'12'};let h=b.h;for(const k in MAIN)if(MAIN[k].split(' ').includes(n))h=k+h.replace(k,'');return{sn:b.sn,h}};
return{SN,HN,BL,WL,look,lum,mix,where}})();
const FLY=(()=>{const{sm,pth,poly,dot,ell,leaf,sprig,clip,lineArt,CUT}=LIB,{mul,inv,ap,refl,rotm,mt,FY,FX,ID,clipG}=GEO;
// 나비 쉰 가지: 무리|열쇠|이름|이야기|cm|앞날개꼴 뒷날개꼴|바탕|맥|칸(이름=값)|무늬
// 무늬: 앞(f)뒤(h)+종류. d 점, e 눈알, b 띠, r 뿌리 빛, t 날개 끝. 종류,자리(0 뿌리에서 1 가장자리),차례,크기,빛깔
const C={k:'#2a2523',w:'#fdfaf0',c:'#f1dfb2',o:'#e58a34',O:'#c95f24',r:'#c8402f',y:'#f3cc45',b:'#3d6fb5',B:'#7fb0df',n:'#2c3c66',t:'#2f8f92',T:'#57c3c0',g:'#8c8f92',l:'#cfd3cf',m:'#6f4a32',M:'#4a3326',s:'#c79a64',p:'#8a5a9c',v:'#7f8f5a',P:'#e7a7a0'};
const KIN=[['P','호랑나비 무리'],['W','흰나비 무리'],['L','부전나비 무리'],['N','네발나비 무리'],['H','팔랑나비 무리']];
const RAW=`P|tiger|||||||
P|san|산호랑나비|애벌레는 미나리 같은 풀의 잎을 먹고 자라요|8|o T|#f5d354|k|edge=k ew=15 moon=y vw=1.2|fr,0,0,15,k;hd,.72,1234,2.3,b;hd,.66,5,3,r
P|jebi|||||||
P|longt|긴꼬리제비나비|뒷날개 꼬리가 길고, 애벌레는 탱자나무 잎을 먹어요|10|o L|#35343a|k|vw=1 ew=6 edge=k|hd,.84,2345,2.3,r
P|musk|사향제비나비|애벌레는 쥐방울덩굴 잎을 먹어요. 수컷에게서 향기가 나요|9|p L|#4a4441|k|vw=1.1|hd,.86,12345,2.4,P
P|mount|산제비나비|날개가 푸른빛과 풀빛으로 반짝여요. 애벌레는 황벽나무 잎을 먹어요|10|o T|#1d3a44|k|edge=k ew=8 glow=t vw=1|fb,.72,,4,T;hb,.66,,6,T;hd,.86,2345,2.1,r
P|south|남방제비나비|남쪽 바닷가 마을에서 자주 만나요. 애벌레는 탱자나무 잎을 먹어요|10|o R|#2b2c36|k|vw=.9|fr,0,0,9,r;hb,.62,,4,n;hd,.84,345,2.2,r
P|silk|꼬리명주나비|애벌레는 쥐방울덩굴 잎만 먹어요. 꼬리가 아주 길어요|5|o L|#f6ecd4|m|vw=.7|fb,.95,,5,k;fd,.72,01234,2.6,k;fd,.4,024,2.4,k;hb,.72,,5,r;hb,.86,,4,k;hd,.86,234,1.5,b
P|ramie|모시나비|날개가 모시 천처럼 비쳐 보여요. 애벌레는 현호색 잎을 먹어요|5|r R|#f2efe4|g|vw=.8|fb,.95,,5,l;fb,.72,,3,l;fd,.42,1,3,g;hr,0,0,14,g
P|spring|애호랑나비|이른 봄에만 만나요. 애벌레는 족도리풀 잎을 먹어요|5|o T|#f4dc92|k|edge=k ew=9 cell=k vw=1|fb,.72,,4,k;hb,.55,,3.4,k;hd,.74,345,2.3,r;hd,.86,234,1.7,B
P|blue|||||||
W|cabb|배추흰나비|애벌레는 배추와 무의 잎을 먹어요|5|r R|#fdfbf1|l|vw=.5|ft,k;fd,.66,24,2.9,k;hd,.72,0,2.2,k;fr,0,0,9,l
W|taiw|대만흰나비|날개 가장자리에 검은 점이 줄지어 있어요. 물가와 숲 가에 살아요|5|r R|#fdfbf1|l|vw=.5|ft,k;fd,.95,234,2.8,k;fd,.64,24,2.9,k;hd,.95,01234,2.2,k;hd,.7,0,2.3,k
W|stripe|큰줄흰나비|날개맥을 따라 검은 줄이 또렷해요. 애벌레는 냉이 무리를 먹어요|5|r R|#fdfbf1|k|vw=1.1|ft,g;fd,.66,24,2.8,k;hd,.72,0,2.2,k
W|clover|노랑나비|애벌레는 토끼풀 잎을 먹어요. 들판에서 자주 만나요|5|r R|#f6d84c|s|edge=k ew=13 vw=.5|fd,.93,1234,1.8,y;fd,.5,1,3,k;hd,.5,2,4,o
W|gras|남방노랑나비|애벌레는 비수리와 자귀나무 잎을 먹어요|4|r R|#fbe04a|s|edge=k ew=9 vw=.45|ft,k
W|brim|각시멧노랑나비|날개 끝이 뾰족해요. 어른벌레로 겨울을 나요|6|a A|#f3ec9c|v|vw=.7|fr,0,0,26,y;fd,.52,1,2.6,o;hd,.52,2,2.9,o
W|hook|갈구리나비|앞날개 끝이 갈고리처럼 휘었어요. 봄에만 만나요|4|a R|#fdfbf1|l|vw=.5|ft,o;fd,.92,01,2.6,k;fd,.5,1,2.6,k;hd,.5,024,3,v;hd,.75,135,3,v
W|lady|기생나비|날개가 길고 얇아요. 애벌레는 갈퀴나물 잎을 먹어요|4|p R|#fdfcf6|l|vw=.45|ft,g
L|oxal|남방부전나비|애벌레는 괭이밥 잎을 먹어요. 집 가까이에서 자주 만나요|2|r R|#9dbbe6|b|edge=g ew=9 vw=.5|hd,.9,01234,1.7,k
L|ink|암먹부전나비|뒷날개에 실처럼 가는 꼬리가 있어요|2|r Q|#5f80cb|n|edge=k ew=7 vw=.6|hd,.88,0123,1.7,k;hd,.84,4,2.7,o
L|azure|푸른부전나비|애벌레는 싸리와 고삼의 꽃봉오리를 먹어요|3|r R|#9fc0ee|b|edge=n ew=6 vw=.6|fr,0,0,18,B;hd,.9,1234,1.4,n
L|copper|작은주홍부전나비|애벌레는 소리쟁이와 수영 잎을 먹어요|3|r R|#ec7a2d|M|edge=M ew=10 hb=#5d4435 vw=.6|fd,.72,01234,2.6,k;fd,.42,02,2.9,k;hb,.82,,7,o;hd,.9,1234,1.8,k
L|plebe|부전나비|날개 뒷면에 주황 점이 줄지어 있어요. 햇볕 드는 풀밭에 살아요|3|r R|#6f8fd8|n|edge=k ew=5 vw=.7|hd,.82,01234,2.8,o;hd,.91,01234,1.7,k
L|tigerl|범부전나비|날개 뒷면에 범처럼 줄무늬가 있어요|3|r Q|#eadfc4|m|edge=m ew=5 vw=.4|fb,.3,,4,m;fb,.52,,4,m;fb,.74,,4,m;hb,.36,,4,m;hb,.6,,4,m;hd,.84,34,3.2,o
L|orange|귤빛부전나비|애벌레는 참나무 잎을 먹어요. 여름 숲 가에서 만나요|3.5|r Q|#f0a03c|O|vw=.6|ft,k;fb,.58,,2,w;hb,.62,,2,w;hd,.88,345,2.2,k
L|rust|쇳빛부전나비|이른 봄 진달래 필 때 만나요. 애벌레는 진달래 꽃과 잎을 먹어요|2.5|r R|#7d5a44|M|edge=M ew=6 vw=.5|fr,0,0,24,b;hr,0,0,22,b;hb,.82,,3,s
L|baduk|바둑돌부전나비|흰 바탕에 검은 바둑돌 무늬가 있어요. 애벌레는 진딧물을 먹어요|2|r R|#fbf8ee|l|vw=.35|fd,.9,01234,2.6,k;fd,.66,0123,3.1,k;fd,.38,13,3.1,k;hd,.9,01234,2.4,k;hd,.62,0123,3,k;hd,.32,2,3,k
L|wave|물결부전나비|날개 뒷면에 물결무늬가 있고 가는 꼬리가 있어요|3|r Q|#b9a98f|m|edge=m ew=4 vw=.35|fb,.35,,2.6,w;fb,.55,,2.6,w;fb,.74,,2.6,w;hb,.35,,2.6,w;hb,.54,,2.6,w;hb,.72,,2.6,w;he,.86,45,3.2,o
N|nebal|||||||
N|snout|뿔나비|입술수염이 길어 뿔이 난 것처럼 보여요. 애벌레는 팽나무 잎을 먹어요|4|j J|#5b4030|M|edge=M ew=6 vw=.6|fd,.48,13,6,o;fd,.76,0,2.5,w;hb,.56,,7,o
N|admiral|큰멋쟁이나비|어른벌레로 겨울을 나고 이른 봄에 다시 날아요|6|j J|#3a2c26|k|vw=.6|fb,.5,,11,O;ft,k;fd,.82,012,2.2,w;fd,.62,0,3.4,w;fd,.5,24,2.4,k;hb,.88,,7,O;hd,.88,1234,1.7,k
N|painted|작은멋쟁이나비|아주 먼 길을 날아다녀요. 애벌레는 쑥 잎을 먹어요|5|o R|#e08f4e|m|vw=.6|ft,k;fd,.84,012,2.1,w;fd,.62,0,3,w;fd,.5,1234,3.4,k;hd,.68,01234,2.4,k;hd,.87,01234,2,k;hr,0,0,16,s
N|mourn|청띠신선나비|검은 날개에 푸른 띠가 있어요. 나무진을 즐겨 빨아요|6|j J|#27304a|k|vw=.7|fb,.78,,6,B;hb,.76,,6,B;hd,.76,01234,1.3,k
N|emper|왕오색나비|애벌레는 팽나무 잎을 먹어요. 우리나라에서 아주 큰 나비예요|9|o R|#4b4699|k|edge=k ew=11 vw=1|fd,.48,01234,3.2,w;fd,.76,01234,2.5,y;hd,.42,123,3.4,w;hd,.76,01234,2.5,y;hd,.82,5,3.6,r
N|monar|왕나비|철 따라 아주 먼 길을 날아가요. 애벌레는 박주가리 잎을 먹어요|10|p R|#cfe2dc|M|edge=M ew=14 vw=2|fd,.9,12345,1.5,w;fd,.75,0123,2.2,w;hd,.9,01234,1.5,w
N|argyn|암끝검은표범나비|암컷은 앞날개 끝이 검어요. 애벌레는 제비꽃 잎을 먹어요|7|o R|#e69a45|m|edge=M ew=7 spots=k vw=.5|ft,n;fb,.74,,0,w;fd,.72,01,2.8,w;hd,.9,01234,1.5,B
N|silver|은줄표범나비|뒷날개 뒷면에 은빛 줄이 있어요. 애벌레는 제비꽃 잎을 먹어요|7|o R|#e8a351|m|spots=k vw=1|fd,.9,01234,2.2,k;hd,.9,01234,2.1,k
N|admir|줄나비|날개를 펴면 흰 띠가 이어져요. 애벌레는 인동덩굴 잎을 먹어요|5|o R|#37302d|k|vw=.6|fb,.55,1,6.5,w;fd,.7,0,2.7,w;hb,.5,,8,w;fd,.9,1234,1.2,g;hb,.86,,1.6,m
N|sail|애기세줄나비|날개를 펴면 흰 줄이 세 개로 보여요. 미끄러지듯 날아요|5|p R|#332d2b|k|vw=.5|fs,0,0,3.6,w;fd,.68,0123,3.2,w;fd,.6,45,2.9,w;hb,.38,,6.4,w;hb,.78,,3.6,w
N|redsp|홍점알락나비|뒷날개에 붉은 점이 있어요. 애벌레는 팽나무 잎을 먹어요|8|p R|#edf0e4|k|edge=k ew=8 vw=2.6|fd,.9,01234,1.6,w;hd,.84,2345,3.1,r
N|lesser|황오색나비|빛을 받으면 보랏빛이 돌아요. 애벌레는 버드나무 잎을 먹어요|6|j R|#a5672f|M|edge=M ew=6 glow=p vw=.6|fd,.5,01234,3,c;hb,.46,,5.5,c;fe,.76,3,3.6,o;he,.78,4,3.2,o;hd,.78,0123,1.8,k
N|ringl|물결나비|날개에 눈알 무늬가 있어요. 낮게 톡톡 튀듯 날아요|4|r R|#8d745a|m|edge=m ew=5 vw=.3|fb,.32,,1.5,s;fb,.55,,1.5,s;hb,.3,,1.5,s;hb,.5,,1.5,s;fe,.72,1,5.4,y;he,.74,3,4.6,y;he,.76,4,3,y
N|buddha|부처나비|그늘진 숲 가에 살아요. 눈알 무늬가 줄지어 있어요|4|r R|#7b5d45|M|edge=M ew=5 vw=.3|fb,.5,,2.4,c;hb,.48,,2.4,c;fe,.74,0,3.2,y;fe,.74,3,5,y;he,.74,0345,3,y
N|dryad|굴뚝나비|여름 풀밭에서 만나요. 앞날개에 푸른 눈알 무늬가 있어요|6|r R|#4a362b|M|vw=.5 edge=M ew=6|fe,.68,1,5.8,B;fe,.68,3,5.8,B;he,.78,4,3,B
N|peac|공작나비|날개마다 공작 깃 같은 눈알 무늬가 있어요|5|j J|#a9412c|M|edge=M ew=8 vw=.5|fe,.64,0,9,c;fd,.72,234,1.7,w;he,.62,1,8,l;fd,.25,0,3,k
N|map|거꾸로여덟팔나비|흰 띠가 팔자를 거꾸로 놓은 모양이에요. 애벌레는 거북꼬리 잎을 먹어요|4|o R|#3d2e28|k|vw=.5|fb,.5,2,6.4,w;fd,.66,01,2.8,w;hb,.46,,7,w;fb,.84,,1.8,O;hb,.78,,2.2,O
H|flat|왕자팔랑나비|날개를 펴고 앉아요. 애벌레는 마 잎을 먹어요|3.5|s R|#42342d|k|vw=.5|fd,.5,0234,3.3,w;fd,.78,01,1.9,w;hb,.5,,3.6,w;hd,.7,123,1.9,k
H|dingy|멧팔랑나비|이른 봄 숲길에서 만나요. 애벌레는 참나무 잎을 먹어요|3.5|s R|#6a4f3e|M|vw=.5 edge=M ew=5|fb,.72,,6,g;fb,.5,,3,M;hd,.56,0123,2.6,y;hd,.82,01234,2,y
H|straight|줄점팔랑나비|뒷날개 흰 점이 한 줄로 놓여요. 애벌레는 벼 잎을 먹어요|3.5|s R|#8a6137|M|vw=.5 edge=M ew=4|fr,0,0,22,s;fd,.64,01234,2.3,w;fd,.4,1,2,w;hd,.56,0123,2.4,w`;
const colr=c=>C[c]||c;
function flies(BF){const o={};for(const s of RAW.split('\n')){const[g,k,n,t,cm,sh,base,line,a,mk]=s.split('|');if(BF[k]){BF[k].g=g;o[k]=BF[k];continue}const d={g,n,t:`${t}. 날개 편 길이 약 ${cm}cm`,base,line:C[line],vw:1,bd:'#3a302b',bs:'#d9c7a4'};[d.fs,d.hs]=sh.split(' ');
 for(const q of a.split(' ')){const[x,y]=q.split('=');if(x)d[x]=C[y]||(isNaN(y)?y:+y)}
 d.mk2=mk.split(';').map(q=>{const p=q.split(',');return p[0][1]==='t'?{w:p[0][0],y:'t',c:C[p[1]]}:{w:p[0][0],y:p[0][1],k:+p[1],i:p[2],r:+p[3],c:C[p[4]]}}).filter(q=>q.y==='t'||q.r);
 const L=c=>[1,3,5].reduce((s,i,j)=>s+parseInt(c.slice(i,i+2),16)*[.3,.59,.11][j],0)/255,mx=(x,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(x.slice(i,i+2),16)*(1-k)+[0xff,0xfa,0xf0][(i-1)/2]*k).toString(16).padStart(2,'0')).join('');
 d.bg=L(base)>.85?'#dfe9da':mx(base,L(base)<.35?.84:.78);o[k]=d}for(const k in BF)delete BF[k];return Object.assign(BF,o)}
/* 나비마다 나는 철(0 봄, 1 여름, 2 가을, 3 어른벌레로 겨울나기)과 사는 곳(새와 같은 다섯 곳, 앞이 가장 자주 만나는 곳) */
const LIVE=`012 23 호랑나비,남방부전나비,배추흰나비,암끝검은표범나비
012 32 작은멋쟁이나비
012 31 산호랑나비,부처나비
01 12 제비나비,홍점알락나비
01 1 긴꼬리제비나비,산제비나비,범부전나비,애기세줄나비,왕나비
01 43 사향제비나비,꼬리명주나비
012 25 남방제비나비
01 31 모시나비,물결나비
0 1 애호랑나비,쇳빛부전나비,멧팔랑나비
01 51 청띠제비나비
012 14 대만흰나비,큰줄흰나비
012 3 노랑나비,기생나비,암먹부전나비
0123 31 남방노랑나비
0123 1 각시멧노랑나비,청띠신선나비
0 14 갈구리나비
012 12 푸른부전나비
012 34 작은주홍부전나비,부전나비
1 1 귤빛부전나비,왕오색나비
012 21 바둑돌부전나비
12 35 물결부전나비
0123 43 네발나비
0123 14 뿔나비
0123 12 큰멋쟁이나비
12 1 은줄표범나비
01 14 줄나비,거꾸로여덟팔나비
12 41 황오색나비
1 3 굴뚝나비
0123 13 공작나비
01 13 왕자팔랑나비
12 32 줄점팔랑나비`.split('\n').flatMap(s=>{const[a,h,...n]=s.split(' ');return n.join(' ').split(',').map(x=>[x,{se:[...a],h}])});
const live=Object.fromEntries(LIVE);
return{KIN,flies,live}})();
const BAND=(()=>{const{sm,pth,poly,dot,ell,leaf,sprig,clip,lineArt,CUT}=LIB,{mul,inv,ap,refl,rotm,mt,FY,FX,ID,clipG}=GEO,{look,lum,mix}=SET;
// 긴 띠 새: 반으로 접은 띠를 세 번 접어 끼우면 정오각형 매듭이 된다

const W=29,s=W/Math.sin(72*Math.PI/180),R=s/(2*Math.sin(Math.PI/5)),X0=-145,X1=135;
const V=i=>{const a=(90+72*i)*Math.PI/180;return[R*Math.cos(a),R*Math.sin(a)]};const P=[0,1,2,3,4].map(V);const ap0=R*Math.cos(Math.PI/5);
const M2=[1,0,0,1,0,-ap0],M1=mul(refl(P[3],P[4]),M2),M3=mul(refl(P[1],P[2]),M2),M4=mul(refl(P[4],P[0]),M3);const MS={1:M1,2:M2,3:M3,4:M4};
// 띠 위의 접는 선 [아래점, 위점]
const q=(M,a,b)=>{const i=inv(M),u=ap(i,a),v=ap(i,b);return u[1]<v[1]?[u,v]:[v,u]};
const C1=q(M2,P[3],P[4]),C2=q(M2,P[2],P[1]),C3=q(M3,P[4],P[0]);
const SEG={1:[C1[0],[X1,0],[X1,W],C1[1]],2:[C2[0],C1[0],C1[1],C2[1]],3:[C3[0],C2[0],C2[1],C3[1]],4:[[X0,0],C3[0],C3[1],[X0,W]]};
const G=mul(FY,rotm(-108)); // 접은 모습 -> 새 그림 좌표(아래가 +)
const c36=Math.cos(Math.PI/5),s36=Math.sin(Math.PI/5),p3=ap(G,P[3]),p0=ap(G,P[0]);
const H=(u,v,k)=>{const p=[p3[0]-c36*u+s36*v,p3[1]-s36*u-c36*v];if(k)p.push(1);return p},T=(u,v,k)=>{const p=[p0[0]+c36*u-s36*v,p0[1]-s36*u-c36*v];if(k)p.push(1);return p};
const TAIL={n:[T(70,31),T(73,27,1),T(72,18,1),T(46,17)],fork:[T(70,31.5),T(77,29,1),T(58,24.5,1),T(75,15,1),T(44,16)],long:[T(74,31),T(78,28,1),T(77,22,1),T(48,20)],short:[T(47,31),T(52,28,1),T(51,17,1),T(36,12)],fan:[T(64,32),T(70,28,1),T(68,13,1),T(42,13)],stiff:[T(56,31),T(63,26.5,1),T(66,22,1),T(61,18.5,1),T(40,14)],vlong:[T(70,28),T(79,24.5,1),T(77,20.5,1),T(50,18),T(36,13)]};
/* 부리와 머리, 꼬리 갈래. 모두 띠 안에 들어가야 접힌다 */
const BK=d=>{const L=d.bl||41;if(d.bt==='f')return[H(42,3.6),H(45.5,6.6),H(41,9)];if(d.bt==='h')return[H(36,4.6),H(L,2.6,1),H(L-.6,7.4),H(37,11)];if(d.bt==='o')return[H(35.4,5.4,1),H(34.6,9.4)];if(d.bt==='t')return[H(L,6+(d.q||0)*3.4,1),H(37,6.4+(d.q||0)*.6)];if(d.bt==='c')return[H(L,5.4,1)];return[H(L,6,1)]};
const TOP=d=>d.cr==='fan'?[H(29,19),H(27,31,1),H(23,26.5),H(18.5,31.5,1),H(15,26.5),H(8.5,31.5,1),H(7,24)]:d.cr==='long'?[H(28.5,20.5),H(20.5,24.6),H(4,31.8,1),H(10.5,22.5)]:d.cr==='tuft'?[H(28.5,20.5),H(21,25.4),H(9.5,31.4,1),H(12.5,23.5)]:d.cr==='ear'?[H(30,20),H(25,25),H(15.5,31.8,1),H(13,26.5)]:[H(28.5,22),H(20.5,27.4),H(10,29.6)];
const sil=d=>sm([...BK(d),H(33,d.bt==='c'?13.6:12.5),...TOP(d),[-12,-24],[13,-24],T(14,32),T(d.t==='short'?36:42,32),...TAIL[d.t||'n'],T(22,8),T(7,-3),[27,11],[0,30,1],[-27,11],H(10,-3),H(22,-1),H(30.5,d.bt==='c'?2.6:3.5)]);
const fe=(a,o)=>pth(sm(a),o);
function bird(d,cut=true){const S=sil(d),L=d.l||'#fff6e2';
 let b=fe([H(38,24),H(24,15),H(6,12),[-13,-7],[8,0],T(8,7),T(20,6),T(50,12),T(90,10),T(90,40),[14,-34],[-14,-34],H(16,40)],{fill:d.back});
 b+=[0,1,2].map(i=>pth(`M${T(30+i*3,22+i*3.2).slice(0,2)}L${T(72,20+i*3.9).slice(0,2)}`,{stroke:L,'stroke-width':.7,opacity:.8,'stroke-linecap':'round'})).join('');
 if(d.tip)b+=clip([T(d.tu||60,0),T(90,0),T(90,40),T((d.tu||60)+4,40)],pth(S,{fill:d.tip}));
 if(d.cap)b+=fe([H(40,8.5),H(27,13.5),H(15,11),H(5,15),H(1,34),H(38,36)],{fill:d.cap});
 if(d.bib)b+=fe([H(38,7),H(31,8),H(23,5),H(15,6),H(9,-5),H(38,-5)],{fill:d.bib});
 if(d.cheek)b+=ell(...H(16.5,10.5),6.8,4.6,d.cheek,30);
 if(d.brow)b+=pth(sm([H(33,17),H(24,19.5),H(12,17.5),H(5,15)],false),{stroke:d.brow,'stroke-width':2.4,'stroke-linecap':'round'});
 if(d.mask)b+=pth(sm([H(36,9.5),H(25,14.5),H(13,12.5),H(7,9)],false),{stroke:d.mask,'stroke-width':4,'stroke-linecap':'round'});
 if(d.spot)b+=ell(...H(15,12),2.3,2.9,d.spot,20);
 const M=d.M||{},ln=(P,c,w)=>pth(sm(P,false),{stroke:c,'stroke-width':w,'stroke-linecap':'round'});
 if(M.L)b+=ell(0,21,9,8,M.L);if(M.R)b+=ell(-17,8,13,10,M.R,-35);if(M.A)for(let i=0;i<8;i++)b+=ln([[-25+i*7,5+Math.abs(i-3.5)*-.4],[-21+i*6,14],[-16+i*4.6,26]],M.A,1.5);
 if(M.S)for(let i=0;i<24;i++){const x=-25+(i*7.3)%50,y=8+(i*5.1)%20;b+=ln([[x,y],[x+1.2,y+2.4],[x+1.6,y+5]],M.S,1.3)}
 if(M.P)for(let i=0;i<34;i++){const x=-27+(i*8.9)%56,y=-18+(i*6.7)%46;b+=dot(x,y,1+i%3*.35,M.P)}
 if(M.C)b+=fe([H(41,12.6),H(30,16.6),H(20,16.4),H(9,19),H(6,36),H(38,36)],{fill:M.C});if(M.D)b+=ell(...H(11,23),6,7,M.D,40);if(M.F)b+=ell(...H(31,9.5),6.4,7,M.F,30);if(M.H)b+=ell(...H(17.5,9.5),7.2,4.8,M.H,30);
 if(M.T)b+=fe([H(38,5.4),H(31,6),H(24,4.4),H(18,1),H(14,-7),H(38,-5)],{fill:M.T});if(M.G)b+=ln([H(16,-5),H(13.6,12),H(7,31)],M.G,3.4);if(M.N)b+=ln([H(9,-6),H(5,5),[-7,-8]],M.N,4.4);
 if(M.B)b+=ln([H(33,15.6),H(24,19.6),H(13,18.6),H(7,16)],M.B,2.1);if(M.E)b+=ln([H(35,10),H(25,14.4),H(14,13.4),H(8,11)],M.E,3.4);if(M.M)b+=ln([H(31,7),H(26.5,3),H(21,-2)],M.M,2.6);
 if(d.owl)b+=ell(...H(23,13.5),10.4,9.6,d.owl,30)+pth(sm([H(34,16),H(23,23.5),H(12,15),H(18,4),H(30,4)]),{stroke:d.back,'stroke-width':1});
 // 가슴의 작은 잎 무늬
 for(const[x,y]of[[-3,21],[3,21],[-9,16.5],[0,15],[9,16.5],[-15,12.5],[15,12.5],[-20,7.5],[20,7]])b+=leaf(x,y,3.2,1,x<0?-130+x:-50+x,{fill:d.lb||L,opacity:.85});
 if(M.V)d={...d,vent:M.V};if(M.W)d={...d,bar:M.W};if(d.vent)b+=fe([[2,32],[6,20],[20,7],T(4,6),T(24,8),T(6,-6)],{fill:d.vent});
 const wp=[[-18,-5],[-9,-13.5],[7,-13],T(13,20),T(36,20.5,1),T(17,8.5),[9,6],[-8,6.5]];
 let w=pth(sm(wp),{fill:d.wing});let wi='';
 for(let i=0;i<4;i++)wi+=pth(`M${-5+i*5} ${4-i*2.6}Q${11+i*1.2} ${3.4-i*3} ${T(28-i*2.4,17.6+i*.9).slice(0,2)}`,{stroke:L,'stroke-width':.7,'stroke-linecap':'round'});
 if(d.bar)wi+=pth(`M-3 -15Q3 -4 -3 8`,{stroke:d.bar,'stroke-width':3.4});
 if(M.K)for(let i=0;i<9;i++)wi+=ell(-10+(i*8.3)%34,-9+(i*5.9)%16,2.1,1.2,M.K,-30);
 wi+=sprig([[-16,-2.5],[-11,-5],[-5.5,-6]],3,4,1.25,L,.7);
 w+=clip(sm(wp),wi)+pth(sm(wp),{stroke:L,'stroke-width':.9});
 b+=w;const e=H(d.owl?25:24,14.5),er=d.owl?4:2.7;
 b+=dot(...e,er,d.ring||M.Y||(d.owl?'#efc640':L))+dot(...e,d.owl?2.5:1.9,'#2b2422')+dot(e[0]-.6,e[1]-.7,.6,'#fff');
 if(d.bt){const kb=sm([...BK(d),H(33.4,12.6,1),H(31.6,7.6),H(31,3,1)]);b+=pth(kb,{fill:d.beak})+(d.bt==='o'?'':pth(`M${H((d.bl||41)-2,6+(d.q||0)*2.6).slice(0,2)}L${H(32,7.8).slice(0,2)}`,{stroke:lum(d.beak)>.6?'#7a6a55':L,'stroke-width':.4}));if(d.bt==='h'&&d.sh==='r')b+=pth(`M${H(34,12.4).slice(0,2)}L${H(32.4,4).slice(0,2)}`,{stroke:'#efc640','stroke-width':2.2})}
 else{const bk=[H(d.bl||41,6,1),H(33.4,12.2,1),H(31.6,7.6),H(31,4,1)];b+=pth(sm(bk),{fill:d.beak})+pth(`M${H((d.bl||41)-.6,6.1).slice(0,2)}L${H(32,7.8).slice(0,2)}`,{stroke:L,'stroke-width':.4})}
 return pth(S,{fill:d.belly})+clip(S,b)+(cut?pth(S,{stroke:CUT,'stroke-width':.5,'stroke-dasharray':'2 1.3','data-keep':1}):'')}
const birdSil=sil;
const BD={
gon:{n:'곤줄박이',t:'나무 열매를 틈에 숨겨 두었다가 꺼내 먹어요. 약 14cm',bg:'#f6e3cf',belly:'#c8662f',back:'#54687a',cap:'#2c2a2d',bib:'#2c2a2d',cheek:'#f7e6c4',wing:'#3f5265',beak:'#2b2726'},
bak:{n:'박새',t:'가슴에 넥타이 같은 검은 줄이 있어요. 약 14cm',bg:'#e6eddb',belly:'#eef0dc',back:'#6f8c56',cap:'#26282c',bib:'#26282c',cheek:'#ffffff',wing:'#4d6a7c',bar:'#f4f4ea',beak:'#2b2726',l:'#fffdf2',vent:'#33363a'},
dong:{n:'동박새',t:'동백꽃 꿀을 먹으며 꽃가루를 옮겨요. 약 12cm',bg:'#eef2d2',belly:'#f4f0d6',back:'#7d9a33',cap:'#8aa63a',bib:'#ead34c',wing:'#5f7f2b',beak:'#3a3a33',ring:'#ffffff',l:'#fffbe2',vent:'#ead34c'},
ttak:{n:'딱새',t:'꼬리를 까딱까딱 흔들며 앉아요. 약 14cm',bg:'#f8e2cb',belly:'#d9772f',back:'#3a3331',cap:'#b9b7ae',bib:'#2b2726',wing:'#2f2a29',bar:'#fff6e2',beak:'#201d1c',tip:'#c2591f',tu:26},
mul:{n:'물총새',t:'물속으로 뛰어들어 물고기를 잡아요. 약 17cm',bg:'#dbeef0',belly:'#df7f33',back:'#1f86a5',cap:'#1b7592',cheek:'#e79a4c',bib:'#fbf3e0',wing:'#156a8a',beak:'#2b2726',bl:46,tl:'short',l:'#e9f8f4'},
pal:{n:'팔색조',t:'축축한 숲 바닥에서 지렁이를 찾아 먹어요. 약 18cm',bg:'#e9efd8',belly:'#f3e2b2',back:'#2f7d5a',cap:'#a2562c',mask:'#26221f',wing:'#1f6f94',beak:'#26221f',vent:'#cc3f2f',tl:'short',l:'#f4fbe8',bar:'#6cc0dc'},
cham:{n:'참새',t:'뺨에 검은 점이 있고 모래로 몸을 씻어요. 약 14cm',bg:'#f3e8d6',belly:'#efe3cd',back:'#9a6135',cap:'#7d3f22',bib:'#2c2725',cheek:'#fbf5e8',spot:'#2c2725',wing:'#7f4a26',bar:'#fff8e8',beak:'#2c2725'},
jebi:{n:'제비',t:'진흙과 마른풀로 처마 밑에 둥지를 지어요. 약 17cm',bg:'#e3e8f2',belly:'#f7f1e2',back:'#2b3c68',cap:'#26365f',bib:'#a8452b',wing:'#22315a',beak:'#1e1e24',tl:'fork',l:'#eef2fb'},
kkoe:{n:'꾀꼬리',t:'나뭇가지 끝에 둥지를 매달아요. 약 26cm',bg:'#fbf1c9',belly:'#f2c431',back:'#edb91f',cap:'#f2c431',mask:'#26221f',wing:'#35302a',bar:'#f2c431',beak:'#d8694d',tip:'#35302a',tu:34,l:'#fffbe0'}};
for(const k in BD){const b=BD[k];b.d=b.t;b.t=b.tl||'n'}
/* 도감의 새를 띠 새로 */
function make(n){for(const k in BD)if(BD[k].n===n)return BD[k];const d=look(n),h=d.sh,t=d.N.t??1,len={o:0,f:3,u:4,d:5,r:7,c:9,k:13,w:10,p:12,l:8,e:10,i:4}[h]??6.5;
 d.bl=Math.min(46.5,33+Math.max(3.2,len*(d.N.b||1)*(h==='p'?.75:1)));d.tip=d.tail;d.tu=h==='w'||h==='p'?30:27;
 d.t=h==='i'||h==='e'?'fork':n==='꿩'||t>2?'vlong':t>=1.35?'long':h==='w'?'stiff':t<.65||'pua'.includes(h)?'short':'rdoc'.includes(h)?'fan':'n';
 if(h==='o'){d.owl=d.cap===d.back?mix(d.cap,'#f3e6cc',.62):mix(d.cap,'#f3e6cc',.35);if(d.M.X)d.cr='ear'}else if(d.M.X)d.cr=n==='후투티'?'fan':n==='댕기물떼새'?'long':'tuft';return d}
const ga=n=>n+((n.charCodeAt(n.length-1)-0xac00)%28?'이':'가');
// 종이 한 장: 가운데(0)가 길게 접는 선, 위(-)가 안쪽 면, 아래(+)가 바깥 면
function sheet(d,mode='color',guide=true){let o=`<rect x="${X0}" y="${-W}" width="${X1-X0}" height="${2*W}" fill="${mode==='color'?d.bg:'#fff'}"/>`;
 let art=bird(d);if(mode==='line')art=lineArt(art);if(mode==='free')art=pth(sil(d),{stroke:CUT,'stroke-width':.5,'stroke-dasharray':'2 1.3'})+dot(...H(24,14.5),.9,'#c9bdb2');
 for(const k of[1,2,3,4])for(const h of[-1,1]){if(h<0&&(k===2||k===3))continue;const A=[1,0,0,h,0,0],m=inv(mul(mul(G,MS[k]),A));o+=clipG(SEG[k].map(p=>[p[0],p[1]*h]),`<g transform="${mt(m)}">${art}</g>`)}
 const L=[...SEG[3].slice(0,1),C1[0],C1[1],C3[1]].map(p=>[p[0],-p[1]]);
 o+=`<path d="${poly(L)}" fill="#fffdf6"/>`;const tc='#8b6f5f',mx=(C3[0][0]+C1[0][0]+C3[1][0]+C1[1][0])/4;
 o+=`<g fill="${tc}" font-size="4" text-anchor="middle"><text x="${mx}" y="-21.6">${d.n?ga(d.n)+' 물어 온 편지':'내가 물어 온 편지'}</text></g>`+[-14,-6].map(y=>pth(`M${mx-27} ${y}h54`,{stroke:'#d3c3b6','stroke-width':.3})).join('');
 if(guide){const f=(c,h)=>pth(`M${c[0][0]} ${c[0][1]*h}L${c[1][0]} ${c[1][1]*h}`,{stroke:'#c0453c','stroke-width':.35,'stroke-dasharray':'3 1 .6 1'});for(const c of[C1,C2,C3])o+=f(c,-1);
  o+=pth(`M${X0} 0H${X1}`,{stroke:'#c0453c','stroke-width':.35,'stroke-dasharray':'3 1 .6 1'});
  const nb=(c,t,dx)=>{const x=(c[0][0]+c[1][0])/2+dx,y=-W/2;return dot(x,y,2.3,'#c0453c')+`<text x="${x}" y="${y+1.25}" font-size="3.6" font-weight="700" fill="#fff" text-anchor="middle">${t}</text>`};o+=nb(C1,'1',-3.6)+nb(C2,'2',0)+nb(C3,'3',3.6)}
 return o+`<rect x="${X0}" y="${-W}" width="${X1-X0}" height="${2*W}" fill="none" stroke="${CUT}" stroke-width=".4"/>`}
// 접는 단계 그리기. 앞에서 보면 face A가 위(편지 면)
const face=(id,k,f)=>{const h=f==='A'?-1:1;return clipG(SEG[k],`<g transform="${mt([1,0,0,h,0,0])}"><use href="#${id}"/></g>`,mul(FY,MS2(k)))+''};let CUR=MS;const MS2=k=>CUR[k];
const ed=(k,)=>pth(poly(SEG[k].map(p=>ap(mul(FY,CUR[k]),p))),{stroke:'#4a3a33','stroke-width':.45,'stroke-linejoin':'round'});
function state(id,n){const d=(L)=>L.map(([k,f])=>face(id,k,f)+ed(k)).join('');
 const flat={1:M2,2:M2,3:M2,4:M2};
 if(n===0){CUR=flat;return d([[1,'A'],[2,'A'],[3,'A'],[4,'A']])}
 if(n===1){CUR={1:M1,2:M2,3:M2,4:M2};return d([[2,'A'],[3,'A'],[4,'A'],[1,'B']])}
 if(n===2){CUR={1:M1,2:M2,3:M3,4:M3};return d([[2,'A'],[1,'B'],[3,'B'],[4,'B']])}
 const fl=x=>`<g transform="scale(-1 1)">${x}</g>`;
 if(n===3){CUR={1:M1,2:M2,3:M3,4:M3};return fl(d([[4,'A'],[3,'A'],[1,'A'],[2,'B']]))}
 if(n===4){CUR=MS;return fl(d([[3,'A'],[1,'A'],[2,'B'],[4,'B']]))}
 if(n===5){CUR=MS;return fl(d([[3,'A'],[1,'A'],[4,'B'],[2,'B']]))}
 if(n===6){CUR=MS;return d([[2,'A'],[4,'A'],[1,'B'],[3,'B']])}}
// 완성: 새 그림 좌표로 돌려서, 오린 모양
function done(id,d,side=6){const g=state(id,side).replace(/stroke-width="0.45"/g,'stroke-width=".25" opacity=".55"');const toG=mul(G,side===6?FY:mul(FX,FY));const flip=side===6?'':'scale(-1 1)';const q=`<g transform="${mt(toG)}">${g}</g>`;const pent=poly(P.map(p=>ap(G,p)).map(p=>p));
 const i='z'+Math.random().toString(36).slice(2,8);return`<clipPath id="${i}"><path d="${sil(d)}"/></clipPath><g transform="${flip}"><g clip-path="url(#${i})">${q}</g></g>`}
const GP=P.map(p=>ap(G,p));
return{BD,bird,sheet,state,done,make}})();
const FOLD=(()=>{const{sm,pth,poly,dot,ell,leaf,sprig,clip,lineArt,CUT}=LIB,{mul,inv,ap,refl,rotm,mt,FY,FX,ID,clipG}=GEO,{flies}=FLY;
// 2:1 종이 나비: 세로 1, 가로 2. 양 끝 1/4씩 뒤로 접고 세모로 모은 뒤 날개를 편다

const U=100;const u=p=>p.map((v,i)=>i<2?v*U:v);
const AL=108.435,ET=45,DT=2*(AL-ET);
// 종이(위가 +) 오른쪽 반 -> 접은 모습(위가 +, 원점은 날개 뿌리)
const rad=Math.PI/180;const idm=[0,1,1,0,0,-.5*U]; // (x,y)->(y,x-.5)
const lineA=[[0,0],[Math.sin(AL*rad)*U,Math.cos(AL*rad)*U]];
const F4=[0,1,-1,0,0,-.5*U]; // 아래 반: (x,y)->(-y,x-.5)
const F2=mul(refl(...lineA),idm);
const c=Math.cos(DT*rad),s=Math.sin(DT*rad),RC=[c,-s,s,c,0,0];// 시계 방향 돌리기
// 접힌 뒤의 가운데 켜: 기준은 각 a(위쪽 +) -> 방향 a (시계)
const B0=[0,1,1,0,0,-.5*U];const F3=mul(RC,B0);const BK=[-1,0,0,1,1.5*U,0];const Fb=mul(F3,BK),Fb0=mul(idm,BK);
const FT=[1,0,0,1,0,-.5*U];
const q=Math.cos(AL*rad),t0=.5/(Math.sin(AL*rad)-q),Q=[.5+t0*q,t0*Math.sin(AL*rad)];
const PP=[.5,0],O=[0,0];
const FAC={T:[[0,.5],Q,O].map(u),S4:[PP,[.75,-.5],[.5,-.5],O].map(u),S2:[PP,[.75,.25],[.75,.5],[.5,.5],Q].map(u),B3:[[1,-.5],[.75,-.5],[.75,.25],[1,0]].map(u),UR:[[.5,0],[.75,0],[.75,.5],[.5,.5]].map(u),UB:[[1,0],[.75,0],[.75,.5],[1,.5]].map(u),TT:[[0,.5],[.5,.5],O].map(u)};
// ---- 나비 그림 (접은 모습 좌표, 아래가 +, 오른쪽 반)
const up=P=>P.map(p=>[p[0]*U,-p[1]*U,...p.slice(2)]);
const FO=up([[.004,-.004,1],[.06,.073],[.16,.196],[.255,.305],[.335,.335],[.42,.28],[.468,.19],[.462,.07],[.415,-.03],[.3,-.085],[.13,-.06]]);
const HO=up([[0,-.02,1],[.12,-.05],[.27,-.08],[.36,-.15],[.378,-.25],[.335,-.345],[.265,-.445],[.2,-.43],[.145,-.385],[.085,-.335],[.045,-.25],[.016,-.12]]);
const HT=up([[0,-.02,1],[.12,-.05],[.27,-.08],[.36,-.15],[.378,-.25],[.335,-.34],[.285,-.385],[.262,-.482],[.232,-.482],[.222,-.4],[.16,-.39],[.085,-.335],[.045,-.25],[.016,-.12]]);
/* 날개 꼴. 접은 종이 안에 들어가는 만큼만 바꾼다 */
const FS={o:FO,r:up([[.004,-.004,1],[.06,.08],[.16,.2],[.25,.295],[.32,.32],[.395,.28],[.44,.2],[.448,.1],[.42,0],[.32,-.07],[.13,-.06]]),p:up([[.004,-.004,1],[.06,.07],[.16,.185],[.26,.285],[.345,.335],[.425,.295],[.462,.22],[.44,.1],[.395,0],[.29,-.07],[.13,-.06]]),a:up([[.004,-.004,1],[.06,.09],[.16,.22],[.25,.3],[.325,.322],[.402,.302,1],[.408,.24],[.435,.12],[.425,.01],[.31,-.075],[.13,-.06]]),j:up([[.004,-.004,1],[.06,.073],[.16,.196],[.255,.3],[.335,.33],[.415,.31,1],[.44,.24],[.4,.17],[.408,.11],[.43,.06],[.405,-.02],[.3,-.08],[.13,-.06]]),s:up([[.004,-.004,1],[.06,.075],[.16,.195],[.27,.29],[.37,.325,1],[.405,.24],[.4,.13],[.36,.03],[.28,-.06],[.13,-.06]])};
const HS={o:HO,T:HT,R:up([[0,-.02,1],[.12,-.05],[.27,-.08],[.345,-.15],[.36,-.24],[.33,-.325],[.265,-.385],[.19,-.395],[.12,-.36],[.07,-.3],[.035,-.22],[.014,-.12]]),L:up([[0,-.02,1],[.12,-.05],[.27,-.08],[.35,-.15],[.368,-.24],[.335,-.325],[.29,-.375],[.275,-.43],[.268,-.487],[.226,-.487],[.216,-.43],[.205,-.39],[.16,-.38],[.085,-.33],[.045,-.25],[.016,-.12]]),A:up([[0,-.02,1],[.12,-.05],[.27,-.08],[.35,-.15],[.372,-.235],[.35,-.3],[.332,-.372,1],[.27,-.37],[.19,-.395],[.12,-.36],[.07,-.3],[.035,-.22],[.014,-.12]]),J:up([[0,-.02,1],[.12,-.05],[.27,-.08],[.35,-.14],[.366,-.2],[.35,-.25],[.352,-.3],[.318,-.34],[.3,-.42,1],[.262,-.385],[.2,-.4],[.13,-.365],[.07,-.3],[.035,-.22],[.014,-.12]]),Q:up([[0,-.02,1],[.12,-.05],[.27,-.08],[.345,-.15],[.36,-.24],[.33,-.325],[.272,-.382],[.258,-.452],[.236,-.455],[.232,-.39],[.18,-.395],[.12,-.36],[.07,-.3],[.035,-.22],[.014,-.12]])};
const eye=([x,y],q)=>dot(x,y,q,'#2a2523');
const marks=(d,E,r,hind)=>{let g='';for(const q of d.mk2||[]){if((q.w==='h')!==!!hind)continue;const R=[r[0]*U,-r[1]*U];
 if(q.y==='t'){g+=pth(sm(up([[.2,.32],[.29,.262],[.36,.2],[.405,.1],[.43,.02],[.56,.02],[.5,.42],[.2,.45]])),{fill:q.c});continue}
 if(q.y==='r'){g+=[1.15,.9,.62].map(k=>dot(R[0]+q.r*.45,R[1]+(hind?q.r*.55:-q.r*.3),q.r*k,q.c).replace('/>',' opacity=".34"/>')).join('');continue}
 if(q.y==='s'){g+=pth(`M${.04*U} ${-.035*U}L${.25*U} ${-.15*U}`,{stroke:q.c,'stroke-width':q.r,'stroke-linecap':'round'});continue}
 const P=mid(E,r,q.k);if(q.y==='b'){const e=E.map(a=>[(a[0]*q.k+r[0]*(1-q.k))*U,-(a[1]*q.k+r[1]*(1-q.k))*U]),T=q.i?P.slice(+q.i):[e[0],...P,e[e.length-1]];g+=pth(sm(T,false),{stroke:q.c,'stroke-width':q.r,'stroke-linecap':'round'});continue}
 for(const c of q.i){const p=P[c];if(!p)continue;g+=q.y==='e'?dot(...p,q.r,q.c)+dot(...p,q.r*.68,'#2a2523')+dot(p[0]-q.r*.15,p[1]-q.r*.15,q.r*.25,'#fdfaf0'):dot(...p,q.r,q.c)}}return g};
const vein=(root,ends,col,w)=>ends.map(e=>pth(`M${root[0]*U} ${-root[1]*U}Q${(root[0]*.45+e[0]*.55+ (e[2]||0))*U} ${-(root[1]*.45+e[1]*.55+(e[3]||0))*U} ${e[0]*U} ${-e[1]*U}`,{stroke:col,'stroke-width':w,'stroke-linecap':'round'})).join('');
const FV=[[.3,.33,-.01,.02],[.39,.31,0,.03],[.45,.23,0,.03],[.47,.13,0,.02],[.45,.03,0,.01],[.38,-.05],[.25,-.08]],HV=[[.3,-.08,0,.01],[.375,-.19,0,.02],[.36,-.3,0,.01],[.3,-.4],[.22,-.44],[.14,-.39],[.07,-.31]];
const mid=(E,r,k)=>E.slice(1).map((e,i)=>{const a=E[i];return[((a[0]+e[0])/2*k+r[0]*(1-k))*U,-((a[1]+e[1])/2*k+r[1]*(1-k))*U]});
const wing=(o,base,E,r,d,hind)=>{let b=pth(sm(o),{fill:base});
 const K=d.line;let g='';
 if(d.band)g+=pth(sm(hind?up([[.09,-.06],[.2,-.08],[.2,-.25],[.12,-.28],[.06,-.2]]):up([[.2,.245],[.25,.27],[.26,.17],[.25,.04],[.2,-.07],[.1,-.06],[.13,.03],[.18,.12]])),{fill:d.band});
 if(d.glow)g+=pth(sm(hind?up([[.05,-.06],[.25,-.1],[.3,-.25],[.2,-.33],[.08,-.24]]):up([[.08,.06],[.25,.24],[.38,.2],[.38,.03],[.2,-.05]])),{fill:d.glow,opacity:.55});
 if(d.cell&&!hind)g+=[.22,.36,.5,.63].map(k=>pth(`M${(k*.36)*U} ${-(k*.4)*U}L${(k*.43+.03)*U} ${-(k*.2)*U}`,{stroke:d.cell,'stroke-width':3.2*(1+k*.5),'stroke-linecap':'round'})).join('');
 g+=vein(r,E,K,d.vw||.9);
 if(d.edge)g+=pth(sm(o),{stroke:d.edge,'stroke-width':d.ew||12});
 if(d.tipc&&!hind)g+=pth(sm(up([[.22,.3],[.3,.245],[.4,.2],[.46,.1],[.56,.1],[.5,.4],[.3,.45]])),{fill:d.tipc});
 g+=marks(d,E,r,hind);
 const M=mid(E,r,d.mk||.93);if(d.moon)g+=M.map(([x,y],i)=>ell(x,y,d.mw||2.5,1.5,d.moon,Math.atan2(-E[i+1][1]+E[i][1],E[i+1][0]-E[i][0])*180/Math.PI)).join('');
 if(d.spots)g+=mid(E,r,.76).map(p=>dot(...p,2.1,d.spots)).join('')+mid(E,r,.5).filter((_,i)=>i%2).map(p=>dot(...p,1.9,d.spots)).join('');
 if(d.two)g+=dot(hind?24:30,hind?14:-9,2.7,d.two)+(hind?'':dot(29,3,2.3,d.two));
 if(hind&&d.blue)g+=mid(E,r,.8).slice(1,5).map(p=>dot(...p,1.9,d.blue)).join('')+dot(14,34,2.6,d.red);
 if(hind&&d.red2)g+=mid(E,r,.86).slice(2).map(p=>ell(...p,2,1.4,d.red2)).join('');
 b+=clip(sm(o),g);return b+pth(sm(o),{stroke:K,'stroke-width':.7})};
const outl=d=>[FS[d.fs||'o'],HS[d.hs||(d.tail?'T':'o')]];
function wings(d){const[fo,ho]=outl(d);return wing(ho,d.hb||d.base,HV,[.01,-.03],d,true)+wing(fo,d.base,FV,[.01,.005],d,false)}
const body=d=>{const a=pth(sm([[0,.8],[2.4,2.8],[2.5,8],[1.8,11.5],[2.5,15],[2.3,26],[1.3,37],[0,42.5,1],[-1.3,37],[-2.3,26],[-2.5,15],[-1.8,11.5],[-2.5,8],[-2.4,2.8]]),{fill:d.bd});return a+[15,19,23,27,31,35].map(y=>pth(`M-1.6 ${y}h3.2`,{stroke:d.bs,'stroke-width':.8})).join('')+dot(-1.5,2.8,.8,d.bs)+dot(1.5,2.8,.8,d.bs)};
const mir=x=>x+`<g transform="scale(-1 1)">${x}</g>`;
const whole=d=>mir(wings(d))+body(d);
const BF={
tiger:{n:'호랑나비',t:'애벌레는 산초나무와 탱자나무 잎을 먹고 자라요. 날개 편 길이 약 8cm',bg:'#e6ead0',base:'#f4e2a6',line:'#2b2624',edge:'#2b2624',ew:15,cell:'#2b2624',moon:'#f4e2a6',vw:1.3,tail:1,blue:'#5f8fc4',red:'#d9692e',bd:'#3a312b',bs:'#f4e2a6'},
jebi:{n:'제비나비',t:'검은 날개가 햇빛을 받으면 푸른빛으로 반짝여요. 날개 편 길이 약 10cm',bg:'#dbe9e6',base:'#1f2f38',line:'#0f181d',glow:'#2f8f92',edge:'#16222a',ew:9,vw:1.1,tail:1,red2:'#c8553f',bd:'#1a2026',bs:'#5fb3ae'},
blue:{n:'청띠제비나비',t:'애벌레는 후박나무와 녹나무 잎을 먹고 자라요. 날개 편 길이 약 7cm',bg:'#e2eff0',base:'#262a30',line:'#15181c',band:'#55c3c9',vw:.9,red2:'#55c3c9',bd:'#262a30',bs:'#8fd9dc'},
nebal:{n:'네발나비',t:'앞다리 한 쌍이 아주 작아서 다리가 네 개처럼 보여요. 날개 편 길이 약 5cm',bg:'#f2ead6',base:'#e0893a',line:'#7a4320',edge:'#a55a24',ew:8,moon:'#f3cf87',spots:'#3a2a20',vw:.6,bd:'#6b4427',bs:'#f0c98a'}};
flies(BF);
/* 두 날개의 바깥 둘레만 오리는 선으로: 곡선을 잘게 나누어 다른 날개 속과 뿌리 쪽은 뺀다 */
const pts=d=>{const N=d.match(/-?[\d.]+/g).map(Number),o=[];let p=[N[0],N[1]];for(let i=2;i+5<N.length;i+=6){for(let k=0;k<10;k++){const t=k/10,v=1-t;o.push([0,1].map(j=>v*v*v*p[j]+3*v*v*t*N[i+j]+3*v*t*t*N[i+2+j]+t*t*t*N[i+4+j]))}p=[N[i+4],N[i+5]]}return o};
const inP=(q,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>q[1])!==(b[1]>q[1])&&q[0]<(b[0]-a[0])*(q[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
const edge=(d,e)=>{const A=pts(d),B=pts(e);let s='',on=false;for(let i=0;i<=A.length;i++){const p=A[i%A.length],k=Math.hypot(...p)>15&&!inP(p,B);if(k)s+=(on?'L':'M')+p.map(v=>+v.toFixed(2)).join(' ');on=k}return s};
// ---- 펼친 종이 (위가 -)
function sheet(d,mode='color'){const col=mode==='color',line=mode==='line';let mid=whole(d),a=wings(d)+body(d);if(line){a=lineArt(a);mid=lineArt(mid)}
 if(mode==='free')a=mid='';const[fo,ho]=outl(d).map(o=>sm(o)),cs=`stroke="${CUT}" stroke-width=".55" stroke-dasharray="2 1.3" fill="none"`;
 const art=a+`<path d="${edge(fo,ho)+edge(ho,fo)}" ${cs}/>`;let o=`<rect x="${-2*U}" y="${-U/2}" width="${4*U}" height="${U}" fill="${col?d.bg:'#fff'}"/>`;
 const put=(P,M)=>clipG(P.map(p=>[p[0],-p[1]]),`<g transform="${mt(mul(mul(FY,inv(M)),FY))}">${M===FT?mid:art}</g>`);
 const half=put(FAC.TT,FT)+put([[.5,.5],[.25,.25],[.5,0],[.56,0],[.75,.19],[.75,.5]].map(u),F2)+put([[.5,0],[.75,-.36],[.75,-.5],[.5,-.5],[.23,-.23]].map(u),F4)+put([[1,-.5],[.75,-.5],[.75,.5],[1,.5]].map(u),Fb);
 o=`<rect x="${-U}" y="${-U/2}" width="${2*U}" height="${U}" fill="${col?d.bg:'#fff'}"/>`+half+`<g transform="scale(-1 1)">${half}</g>`;
 o+=`<path d="M0 0L${-U/2} ${U/2}H${U/2}Z" fill="${col?'#fffaf0':'#fff'}"/><g text-anchor="middle" fill="#7a5f50"><text y="24" font-size="5" font-weight="700">${d.n||'나만의 나비'}</text><text y="33" font-size="3.4">본 날</text><text y="42" font-size="3.4">본 곳</text></g><path d="M-22 35.5H22M-30 44.5H30" stroke="#d3c3b6" stroke-width=".3"/>`;
 const f=(p,c2)=>pth(p,{stroke:c2,'stroke-width':.35,'stroke-dasharray':c2==='#2f7fa8'?'2 1.2':'3 1 .6 1',opacity:.8});
 o+=f(`M${-.75*U} ${-U/2}V${U/2}M${.75*U} ${-U/2}V${U/2}M${-U/2} ${-U/2}L${U/2} ${U/2}M${U/2} ${-U/2}L${-U/2} ${U/2}`,'#c0453c')+f(`M${-U} 0H${U}`,'#2f7fa8');
 return o+`<rect x="${-U}" y="${-U/2}" width="${2*U}" height="${U}" fill="none" stroke="${CUT}" stroke-width=".5"/>`}
// ---- 단계 그림
const put2=(id,P,M)=>{const Mm=mul(mul(FY,M),FY);return clipG(P.map(p=>[p[0],-p[1]]),`<use href="#${id}"/>`,Mm)+pth(poly(P.map(p=>ap(mul(FY,M),p))),{stroke:'#4a3a33','stroke-width':.5,'stroke-linejoin':'round',class:'ed'})};
const fx=x=>`<g transform="scale(-1 1)">${x}</g>`;
const flat=id=>put2(id,FAC.UB,Fb0),open=id=>put2(id,FAC.S4,F4),top=id=>put2(id,FAC.S2,F2)+put2(id,FAC.B3,Fb);
const Lf=(id,x)=>fx(x);// 왼쪽은 거울 그림(글자가 없는 곳만 보인다)
function state(id,n){if(n===0)return`<use href="#${id}"/>`;
 if(n===1)return`<rect x="-75" y="-50" width="150" height="100" fill="#fff" stroke="#4a3a33" stroke-width=".5"/>`+[1,-1].map(k=>clipG([[75,-50],[50,-50],[50,50],[75,50]],`<g transform="matrix(-1 0 0 1 150 0)"><use href="#${id}"/></g>`,k>0?ID:FX)+`<rect x="${k>0?50:-75}" y="-50" width="25" height="100" fill="none" stroke="#4a3a33" stroke-width=".5"/>`).join('');
 const tt=put2(id,FAC.TT,FT),t=put2(id,FAC.T,FT);
 if(n===3)return flat(id)+fx(flat(id))+tt+fx(tt);
 if(n===4)return fx(flat(id))+open(id)+t+fx(tt)+top(id);
 return open(id)+fx(open(id))+t+fx(t)+top(id)+fx(top(id))}
let z=0;function done(id,d){const i='y'+ ++z;const pp=[...outl(d).map(o=>sm(o)),poly([[0,0],[9,1],[9,42],[0,50]])];return`<clipPath id="${i}">${pp.map(p=>`<path d="${p}"/><path d="${p}" transform="scale(-1 1)"/>`).join('')}</clipPath><g clip-path="url(#${i})">${state(id,5).replace(/stroke-width="0.5" stroke-linejoin="round" class="ed"/g,'stroke-width=".3" opacity=".5"')}</g>`}

// 미리 눌러 두면 좋은 선
const pre=()=>{const f=(...p)=>pth('M'+p.map(a=>`${a[0]*U} ${-a[1]*U}`).join('L'),{stroke:'#2f6f55','stroke-width':1,'stroke-dasharray':'1 1.6','stroke-linecap':'round'});const x=f([.5,0],[.75,-.5])+f([.5,0],[.75,.25])+f([.5,0],Q,[0,.5]);return mir(x)};
return{BF,whole,sheet,state,done,pre}})();
const WING=(()=>{const{sm,pth,poly,dot,ell,leaf,sprig,clip,lineArt,CUT}=LIB,{mul,inv,ap,refl,rotm,mt,FY,FX,ID,clipG}=GEO,{look,lum,mix}=SET;
// 한 장으로 된 나는 새: 가슴에서 이어진 두 몸에 날개가 붙어 있다

const mir=x=>x+`<g transform="scale(-1 1)">${x}</g>`;
const TL={sparrow:[[50,50],[61,86],[55,92,1],[47,90,1],[39,64]],swallow:[[49,46],[62,70],[76,99,1],[57,82,1],[52,96,1],[43,72],[38,58]],oriole:[[51,50],[63,82],[59,93],[49,92],[40,64]],short:[[47,40],[53,58],[51,68],[44,69],[36,57]],fan:[[53,46],[72,78],[69,90],[55,96],[46,92],[38,64]],long:[[49,50],[60,84],[59,100],[49,102],[38,66]],vlong:[[48,46],[60,78],[72,102,1],[60,97],[46,80],[36,58]],wedge:[[52,46],[68,74],[62,88,1],[50,90],[37,62]]};
/* 머리: 목이 긴 새는 위로 늘이고 머리를 작게 한다. 부리는 갈래마다 다르다 */
const hd=d=>{const N=d.nk||0,k=d.hs||1;return{N,k,f:p=>[p[0]*k,-46+(p[1]+46)*k-N,...p.slice(2)]}};
const BIL=d=>{const e=d.be||0,q=(d.q||0);if(d.bt==='f')return[[1.4,-84,1],[4,-88],[8.5,-85],[10.6,-77]];if(d.bt==='h')return[[3.2,-74],[1.2,-83.5,1],[7.5,-83.5],[12.5,-77.5]];if(d.bt==='o')return[[2.2,-72,1],[5,-75.5]];if(d.bt==='c')return[[1.6,-82,1],[12.5,-77.5]];if(d.bt==='j')return[[3.4,-80],[1.2,-98],[4.4,-103],[8.6,-99],[7,-86]];if(d.bt==='t')return[[1.6+Math.max(0,q)*2.6,-79-e,1],[7.4+Math.min(0,q)*-1.4,-78-e*.42]];return[[1.6,-80,1],[10,-79]]};
const CR=d=>d.cr==='fan'?[[24,-73],[37,-79,1],[33,-69],[43,-70,1],[36,-61],[43,-58,1],[36,-51]]:d.cr==='long'?[[22,-75],[31,-66],[48,-56,1],[36,-54]]:d.cr==='ear'?[[20,-76],[33,-77,1],[33,-64],[36,-52]]:d.cr?[[22,-76],[32,-68],[44,-61,1],[36,-52]]:[[22,-76],[32,-66],[36,-52]];
const BO=d=>{const t=d.tl||d.key,h=hd(d),N=h.N;return[...BIL(d).map(h.f),...CR(d).map(h.f),...(N?[[19+12*(1-Math.min(1,N/18)),-46-N*.55],[28,-41]]:[]),[35,-38],[36,-28],[39.5,-4],[43,24],...TL[t],[31,48],[18,42],[7,33],[0,24,1],[0,-38,1],...(N?[[3,-46-N*.5]]:[]),h.f([3.4,-46]),h.f([4.6,-58]),h.f([6.5,-67]),h.f([6,-71,1])]};
const TIPS={gull:[[145,-58],[143,-47],[135,-37],[125,-29],[115,-21],[105,-14],[95,-7],[86,-1],[78,5],[70,10],[62,15],[54,19],[48,22]],hawk:[[134,-79],[144,-67],[146,-53],[145,-39],[139,-26],[130,-13],[119,0],[107,10],[95,17],[84,22],[73,25.5],[62,27],[52,26.5]],crane:[[138,-65],[145,-54],[145,-41],[141,-28],[134,-16],[125,-5],[115,5],[104,13],[93,19],[82,24],[72,27],[61,28.5],[51,27]],duck:[[139,-68],[138,-54],[132,-42],[125,-31],[117,-21],[108,-12],[99,-4],[89,3],[80,9],[71,14],[62,18],[54,21],[47,23]],sparrow:[[137,-69],[143,-56],[145,-42],[143.5,-28],[139,-15],[132,-3],[123,7],[112,15],[101,21],[90,25.5],[79,28.5],[68,30],[57,29.5]],swallow:[[145,-77],[141,-60],[135,-45],[127,-31],[118,-19],[108,-8],[98,1],[88,8.5],[78,15],[68,20.5],[58,24.5]],oriole:[[139,-71],[144,-57],[144,-43],[141,-29],[135,-16],[127,-5],[117,4.5],[106,12],[95,18],[84,23],[73,26.5],[62,28.5],[53,28.5]]};
const LE={gull:[[36,-29,1],[58,-40],[82,-47],[106,-55],[131,-62]],hawk:[[36,-29,1],[55,-40],[79,-51],[101,-65],[121,-78]],crane:[[36,-29,1],[57,-38],[83,-45],[107,-55],[127,-64]],duck:[[36,-29,1],[54,-37],[76,-43],[100,-54],[122,-66]],sparrow:[[36,-29,1],[54,-35],[76,-41],[98,-53],[122,-68]],swallow:[[36,-29,1],[56,-36],[78,-42],[102,-55],[126,-71]],oriole:[[36,-29,1],[54,-35],[76,-42],[100,-56],[124,-70]]};
const Wr=[72,-16];const wo=t=>{const A=TIPS[t],o=[...LE[t]];A.forEach((p,i)=>{o.push([...p]);const n=A[i+1];if(n){const k=(t==='hawk'||t==='crane')&&i<5?.87:.945,m=[(p[0]+n[0])/2,(p[1]+n[1])/2];o.push([Wr[0]+(m[0]-Wr[0])*k,Wr[1]+(m[1]-Wr[1])*k,1])}});o.push([43,24,1],[39.5,-4]);return o};
const inn=(p,k,c=Wr)=>[c[0]+(p[0]-c[0])*k,c[1]+(p[1]-c[1])*k];
const FB={
sparrow:{n:'참새',d:'여럿이 모여 짹짹거리며 날아요. 몸길이 약 14cm',back:'#a4673a',dk:'#4b2c1b',belly:'#ece6dc',cap:'#7f4227',bib:'#2c2725',cheek:'#fbf7ee',spot:1,fe:'#b98455',cov:'#8a5230',bar:'#fff8ea',lt:'#f0d9a8',beak:'#33302f'},
swallow:{n:'제비',d:'날면서 벌레를 잡고, 물도 날면서 마셔요. 몸길이 약 17cm',back:'#2c3f70',dk:'#151f3d',belly:'#f8f2e6',cap:'#26376a',bib:'#a9482d',fe:'#41548a',cov:'#22325f',bar:null,lt:'#a9b9e0',beak:'#1d1e26',bibUp:1},
oriole:{n:'꾀꼬리',d:'여름이면 높은 나무에서 맑은 소리로 노래해요. 몸길이 약 26cm',back:'#efbd24',dk:'#2d2823',belly:'#f6cf45',cap:'#f2c431',mask:'#2b2623',fe:'#3c352d',cov:'#efbd24',bar:'#f6cf45',lt:'#f4dc8a',beak:'#d8694d'}};
for(const k in FB){FB[k].key=k;FB[k].wt=k}
const bodyOf=d=>{const S=sm(BO(d)),h=hd(d),M=d.M||{},ln=(P,c,w)=>pth(sm(P,false),{stroke:c,'stroke-width':w,'stroke-linecap':'round'}),L=d.lb||'#fff6e2';
 let g=pth(sm([[30,-50],[28,-30],[32,-10],[34,14],[37,40],[45,58],[46,112],[90,112],[60,30],[46,-10],[44,-50]]),{fill:d.back});
 if(h.N)g+=pth(sm([[-4,-50-h.N],[-4,-44],[14,-40],[40,-36],[44,-50-h.N]]),{fill:d.M.neck||mix(d.cap,d.belly,.0)});
 g+=`<path d="M30 56L60 40L90 112L20 112Z" fill="${d.tail}"/>`;
 if(M.R)g+=ell(8,-27,15,11,M.R);if(M.L)g+=ell(4,14,10,12,M.L);if(M.V)g+=ell(22,46,12,9,M.V,40);
 if(M.A)for(let i=0;i<7;i++)g+=ln([[-2,-22+i*7.6],[12,-19+i*7.8],[27,-23+i*8.4]],M.A,1.6);
 if(M.S)for(let i=0;i<24;i++){const x=3+(i*7.7)%25,y=-34+(i*11.3)%66;g+=ln([[x,y],[x+.5,y+2.6],[x+.3,y+5]],M.S,1.3)}
 if(M.P)for(let i=0;i<22;i++)g+=dot(3+(i*9.1)%32,-34+(i*12.7)%76,1+i%3*.35,M.P);
 if(!M.S&&!M.A&&!M.P)for(const[x,y]of[[6,-18],[13,-26],[14,-8],[6,-2],[21,-16],[22,2],[13,10],[6,16],[23,20],[16,27],[28,34]])g+=leaf(x,y,3.4,.9,80,{fill:L,opacity:.9});
 if(M.N&&!h.N)g+=ln([[-2,-37],[14,-36],[32,-43]],M.N,4.6);
 g+=[0,1,2].map(i=>pth(`M${40+i*3} ${52+i}L${46+i*4.2} ${89-i*2}`,{stroke:lum(d.tail)>.6?'#8a7c66':'#f3ead6','stroke-width':.8,opacity:.8,'stroke-linecap':'round'})).join('');
 let f=pth(sm([[-5,-90],[-5,-44],[14,-41],[30,-43],[50,-40],[52,-80],[30,-92]]),{fill:d.cap});
 if(d.owl)f+=ell(14,-62,13,13,d.owl)+pth(sm([[14,-76],[27,-66],[25,-51],[9,-48],[3,-60]]),{stroke:d.back,'stroke-width':1.2});
 if(M.C)f+=pth(sm([[9,-90],[11,-73],[18,-67],[27,-58],[33,-44],[50,-50],[40,-90]]),{fill:M.C});if(M.D)f+=ell(31,-56,7,9,M.D,-20);if(M.F)f+=ell(10,-71,9,8.5,M.F);if(M.T)f+=pth(sm([[-4,-74],[7,-69],[10,-58],[7,-48],[-3,-44]]),{fill:M.T});
 if(M.H)f+=ell(18,-53.5,6,7.5,M.H,-20);if(M.G)f+=ln([[-2,-45],[14,-44],[36,-48]],M.G,4);if(M.B)f+=ln([[15,-75],[24,-68],[31,-55]],M.B,2.5);if(M.E)f+=ln([[9,-74],[17,-66],[25,-58],[29,-48]],M.E,4);if(M.M)f+=ln([[9,-68],[11,-60],[10,-52]],M.M,3);
 const ey=d.owl?4.2:2.9;f+=dot(17,-65,ey,M.Y||(d.owl?'#efc640':'#fff6e2'))+dot(17,-65,d.owl?2.6:2.1,'#221d1b')+dot(16.3,-65.9,.7,'#fff');
 const bk=[...BIL(d),[11,-73],[6,-69.5,1]];f+=pth(sm(bk),{fill:d.beak});if(d.bt==='h'&&d.sh==='r')f+=pth('M4 -74L12.4 -77',{stroke:'#efc640','stroke-width':2.4});if(d.M.J)f+=pth(sm([[2,-96],[1.4,-99],[4.4,-103],[8.6,-99],[7.4,-95]]),{fill:d.tipb||d.beak});
 g+=`<g transform="translate(0 ${(-46+46*h.k-h.N).toFixed(2)}) scale(${h.k})">${f}</g>`;
 return pth(S,{fill:d.belly})+clip(S,g)};
const body=(t,d)=>{if(d.M)return bodyOf(d);const S=sm(BO(d));let b=pth(S,{fill:d.belly});let g=pth(sm([[30,-50],[28,-30],[32,-10],[34,14],[37,40],[45,58],[46,100],[90,110],[60,30],[46,-10],[44,-50]]),{fill:d.back});
 g+=pth(sm([[1,-90],[4,-76.5],[14,-70],[20,-58],[27,-50],[29,-36],[44,-38],[50,-70],[30,-92]]),{fill:d.cap});
 if(d.bib)g+=pth(sm(d.bibUp?[[-4,-78],[7,-71],[12,-62],[12,-50],[8,-41],[-3,-36]]:[[-4,-76],[7,-71],[9,-60],[8,-50],[10,-40],[5,-30],[-3,-27]]),{fill:d.bib});
 if(d.cheek)g+=ell(19,-52,6,7.5,d.cheek,-20)+ell(20.5,-50,2,2.7,'#2c2725',-20);
 if(d.mask)g+=pth(sm([[8,-73],[16,-68],[25,-60],[31,-48]],false),{stroke:d.mask,'stroke-width':4.6,'stroke-linecap':'round'});
 for(const[x,y]of[[6,-18],[13,-26],[14,-8],[6,-2],[21,-16],[22,2],[13,10],[6,16],[23,20],[16,27],[28,34]])g+=leaf(x,y,3.4,.9,80,{fill:d.back,opacity:.45});
 g+=[0,1,2].map(i=>pth(`M${42+i*3} ${50+i}L${49+i*4.2} ${89-i*2}`,{stroke:d.lt,'stroke-width':.8,'stroke-linecap':'round'})).join('');
 b+=clip(S,g);b+=dot(17,-65,2.9,'#fff6e2')+dot(17,-65,2.1,'#221d1b')+dot(16.3,-65.9,.7,'#fff');
 const bk=[[1.6,-80,1],[9,-78.5,1],[10,-73],[6,-70.5,1]];return b+pth(sm(bk),{fill:d.beak})+pth('M2.2 -79L8.6 -74.6',{stroke:d.belly,'stroke-width':.5})};
const wingT=(t,d)=>{t=d.wt||t;const O=sm(wo(t)),A=TIPS[t];let g=pth(O,{fill:d.fe});
 if(d.sec)g+=pth(sm(A.slice(5).map(p=>inn(p,1.1)).concat([[40,10],[72,-16],[108,-22]])),{fill:d.sec});if(d.pri)g+=pth(sm([[104,-90],[160,-90],[160,-10],[126,-6],[112,-26]]),{fill:d.pri});
 A.forEach((p,i)=>{const n=A[i+1]||[46,27],m=[(p[0]+n[0])/2,(p[1]+n[1])/2];g+=pth(`M${inn(m,.3)}L${inn(m,1.04)}`,{stroke:d.dk,'stroke-width':1.5})+pth(`M${inn(p,.35)}L${inn(p,.93)}`,{stroke:d.lt,'stroke-width':.8,opacity:.9})+dot(...inn(p,1),3.4,d.dk)});
 const fan=(k0,k1,f,wd,N)=>{let o=pth(sm([...LE[t].slice(0,4).map(p=>[p[0],p[1]-3]),...A.map(p=>inn(p,k0+(k1-k0)*.45)),[40,22],[34,-5]]),{fill:f});for(let i=0;i<N;i++){const e=i/(N-1)*(A.length-1),j=Math.min(A.length-2,e|0),u=e-j,p=[A[j][0]+(A[j+1][0]-A[j][0])*u,A[j][1]+(A[j+1][1]-A[j][1])*u],q0=inn(p,k0),q1=inn(p,k1),L=Math.hypot(q1[0]-q0[0],q1[1]-q0[1]);o+=`<path d="M0 ${-wd*.6}L${L*.72} ${-wd}Q${L} ${-wd*.7} ${L} 0Q${L} ${wd*.7} ${L*.72} ${wd}L0 ${wd*.6}Z" transform="translate(${q0}) rotate(${Math.atan2(q1[1]-q0[1],q1[0]-q0[0])*180/Math.PI})" fill="${f}" stroke="${d.dk}" stroke-width=".6"/>`}return o};
 g+=fan(.3,.66,d.cov,3.6,14);if(d.bar)g+=pth(sm(A.map(p=>inn(p,.47)),false),{stroke:d.bar,'stroke-width':2.6,'stroke-linecap':'round'});g+=fan(.12,.43,d.back,3.1,11)+ell(Wr[0]-9,Wr[1]-4,16,10.5,d.back,-18);
 if(d.M&&d.M.K)for(let i=0;i<16;i++)g+=ell(50+(i*13.7)%56,-34+(i*9.3)%40-((i*13.7)%56)*.2,3,1.7,d.M.K,-30);
 for(const[x,y]of[[42,-22],[49,-28],[50,-16],[46,-8],[57,-24],[56,-10],[48,2],[63,-32],[55,4],[47,13],[63,-4],[55,15]])g+=leaf(x,y,5,1.3,70,{fill:d.dk,opacity:.75});
 return pth(O,{fill:d.fe})+clip(O,g)};
const wingB=(t,d={})=>{t=d.wt||t;const O=sm(wo(t)),A=TIPS[t];let g='';A.forEach((p,i)=>{const n=A[i+1]||[46,27],m=[(p[0]+n[0])/2,(p[1]+n[1])/2];g+=pth(`M${inn(m,.3)}L${inn(m,1.04)}`,{stroke:'#b3aca2','stroke-width':.8})+pth(`M${inn(p,.5)}L${inn(p,.9)}`,{stroke:'#d2ccc2','stroke-width':.5})});
 for(const k of[.55,.38])g+=A.map(p=>ell(...inn(p,k),4.6*k*1.6,3.4*k*1.6,'#faf8f3',0,'stroke="#b3aca2" stroke-width=".6"')).join('');return pth(O,{fill:'#faf8f3'})+clip(O,g)};
const edge=(t,d)=>pth(sm(wo(d.wt||t)),{stroke:CUT,'stroke-width':.5,'stroke-dasharray':'2.2 1.4','data-keep':1})+pth(sm(BO(d)),{stroke:CUT,'stroke-width':.5,'stroke-dasharray':'2.2 1.4','data-keep':1});
function piece(t,mode='color',side='top',o={}){const d=typeof t==='string'?FB[t]:t;t=d.key;let a=side==='top'?wingT(t,d):wingB(t,d);a+=body(t,d);if(mode==='line')a=lineArt(a);
 // 오리는 선은 몸과 날개가 이어진 곳에는 긋지 않는다
 const i='w'+t+mode+side+(o.k||''),ms=`<mask id="${i}"><rect x="-10" y="-120" width="170" height="240" fill="#fff"/><path d="M36.6 -27L39.5 -4L42.6 22.5" stroke="#000" stroke-width="2.6" fill="none"/><path d="M0 -37.5V23.5" stroke="#000" stroke-width="3"/></mask>`;
 let g=mir(a)+ (o.plain?'':(ms+mir(`<g mask="url(#${i})">${edge(t,d)}</g>`)));
 if(!o.plain){const f=(p,c)=>pth(p,{stroke:c,'stroke-width':.5,'stroke-dasharray':c==='#2f7fa8'?'2 1.2':'3 1 .6 1'});const A='#c0453c',B='#2f7fa8';g+=f('M0 -38V24',side==='top'?B:A)+mir(f('M36 -29L39.5 -4L43 24',side==='top'?A:B));g+=mir(`<circle cx="36.3" cy="6" r="1.5" fill="#fff" stroke="#c0453c" stroke-width=".5"/>`)}
 return g}
/* 도감의 새를 나는 새로 */
let un=0;function make(n){for(const k in FB)if(FB[k].n===n)return FB[k];const d=look(n),h=d.sh,t=d.N.t??1,M=d.M;d.key='x'+ ++un;
 d.wt='elv'.includes(h)?'gull':'rco'.includes(h)?'hawk':'nhg'.includes(h)?'crane':'upab'.includes(h)?'duck':h==='i'?'swallow':'td'.includes(h)?'oriole':'sparrow';if(n==='쏙독새')d.wt='duck';
 d.tl=(h==='i'||h==='e')&&n!=='쏙독새'&&n!=='칼새'?'swallow':n==='꿩'||t>2?'vlong':t>=1.35?'long':h==='w'?'wedge':'upabnhg'.includes(h)||t<.65?'short':'rcdo'.includes(h)?'fan':h==='v'?'long':'sparrow';
 d.nk={n:26,g:22,h:0,u:9,v:16,b:8}[h]||0;if(h==='g'&&/고니/.test(n))d.nk=30;if(h==='h'&&/저어새|따오기/.test(n))d.nk=18;d.hs={n:.7,g:.74,h:.82,u:.9,v:.72,p:.82,e:.9,k:.95}[h]||1;
 d.be={p:12,k:20,h:22,n:22,w:9,v:9,l:4,e:10,b:6,a:4,t:2,c:4}[h]||2;d.be*=(d.N.b||1);if(M.J){d.bt='j';d.nk=18;d.tipb=n==='노랑부리저어새'?'#efc640':d.beak}if(h==='p')d.be=Math.min(d.be,34);
 if(h==='o'){d.owl=d.cap===d.back?mix(d.cap,'#f3e6cc',.62):mix(d.cap,'#f3e6cc',.35);if(M.X)d.cr='ear'}else if(M.X)d.cr=n==='후투티'?'fan':n==='댕기물떼새'||h==='h'?'long':'tuft';
 const W=d.wing,pale=lum(W)>.72;d.fe=mix(W,pale?'#e9e2d2':'#fff6e2',pale?.3:.16);d.cov=W;d.dk=pale?'#b5a88f':mix(W,'#1a1512',.5);d.lt=pale?'#cfc3ab':mix(W,'#fff6e2',.6);d.bar=M.W||null;
 if(h==='l'&&n!=='슴새')d.pri='#2b2a2c';if(n==='황새')Object.assign(d,{fe:'#35312f',cov:d.belly,dk:'#1d1a19',lt:'#6b645f',pri:'#2b2827'});if(n==='두루미')Object.assign(d,{sec:'#2b2827'});
 if(n==='두루미')M.neck='#2c2a2b';if(n==='재두루미')M.neck='#f3efe6';if(/비오리/.test(n)&&n!=='흰비오리')M.neck='#2f5c3d';
 const ex=Math.max(0,d.nk*.9+d.hs*((d.bt==='j'?103:79+(d.bt==='t'?d.be:5))-46)-38);d.ex=ex;return d}
/* 도안이 들어갈 네모: 목이나 부리가 길면 조금 작게 */
const frame=d=>{if(!d.M)return'-148 -86 296 190';const Y=[...BO(d),...TIPS[d.wt]].map(p=>p[1]),t=Math.min(...Y)-4,b=Math.max(...Y)+4;return`-150 ${t.toFixed(1)} 300 ${(b-t).toFixed(1)}`};
// 입체 모습: 몸은 가운데에서 V로, 날개는 등에서 바깥으로 (판마다 평행 투영)

function solid(t,{az=40,el=18,phi=10,wg=28,wings=1,thread=1}={}){const r=Math.PI/180,ca=Math.cos(az*r),sa=Math.sin(az*r),ce=Math.cos(el*r),se=Math.sin(el*r);
 const pr=([x,y,z])=>{const X=x*sa-y*ca,Y=x*ca+y*sa;return[X,-(z*ce-Y*se)]};// x: 오른쪽, y: 머리 쪽, z: 위
 const d=typeof t==='string'?FB[t]:t,HX=39.5,sp=Math.sin(phi*r),cp=Math.cos(phi*r);const at=(k,x,y,w)=>{if(!w)return pr([k*x*sp,-y,x*cp]);const a=wg*r,e=x-HX;return pr([k*(HX*sp+e*Math.cos(a)),-y,HX*cp+e*Math.sin(a)])};
 const M=(k,w)=>{const o=at(k,0,0,w),i=at(k,1,0,w),j=at(k,0,1,w);return[i[0]-o[0],i[1]-o[1],j[0]-o[0],j[1]-o[1],o[0],o[1]]};
 const ps=(k,w,x)=>clipG(w?[[36,-29],[39.5,-4],[43,24.5],[44,60],[160,60],[160,-110],[36,-110]]:[[0,-150],[130,-150],[130,110],[0,110]],x,M(k,w));
 // 보는 쪽에 따라 윗면과 아랫면
 const D=[ca*ce*1,sa*ce,se];const face=(k,w)=>{const a=wg*r;const n=w?[-k*Math.sin(a),0,Math.cos(a)]:[-k*cp,0,sp];return n[0]*(-ca*ce)+n[1]*(-sa*ce)+n[2]*se>0};
 const bd=k=>ps(k,0,body(t,d)),wn=k=>ps(k,1,face(k,1)?wingT(t,d):wingB(t,d));
 let g='';if(wings)g+=wn(1);g+=bd(1)+bd(-1);if(wings)g+=wn(-1);
 if(thread){const h=at(-1,36.3,6,0),h2=at(1,36.3,6,0),top=[(h[0]+h2[0])/2,h[1]-52];g+=pth(`M${h}C${h[0]-3} ${h[1]-22} ${top[0]-9} ${top[1]+10} ${top}C${top[0]+9} ${top[1]+10} ${h2[0]+3} ${h2[1]-22} ${h2}`,{stroke:'#b08a56','stroke-width':1.1})+dot(...h,1.5,'#8d6a3c')}
 return g}
return{FB,piece,solid,make,frame}})();
const PP=Papers2,$=s=>document.querySelector(s),esc=s=>Album.esc(s),tx=(...a)=>Album.tx(...a),SO='#5a4d3e',uri=s=>'data:image/svg+xml,'+encodeURIComponent(s);
const SZ=(vb,w)=>{const[, ,a,b]=vb.split(' ').map(Number);return[w,Math.round(w*b/a)]};
/* 그림 하나를 저 혼자 서는 SVG로. defs에 펼친 종이를 넣고 접힌 모습은 그 종이를 잘라 쓴다 */
const svg=(vb,x,d='',w=600)=>{const[W,H]=SZ(vb,w);return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${W}" height="${H}" font-family="Gowun Batang,Malgun Gothic,sans-serif">${d?`<defs>${d}</defs>`:''}${x}</svg>`};
const nest=(vb,x,X,Y,W,H)=>`<svg x="${X}" y="${Y}" width="${W}" height="${H}" viewBox="${vb}">${x}</svg>`;
const G=(id,x)=>`<g id="${id}">${x}</g>`;
/* ---------- 만들 것 ---------- */
const KD=[['B','띠 새','가로로 긴 띠를 세 번 접어 끼워요. 펼치면 편지가 나와요'],['F','나비','가로가 세로의 두 배인 종이를 접어 날개를 펴요'],['W','나는 새','한 장을 오려 접고 실에 매달아 날려요']];
/* 새는 철마다 서른 마리, 나비는 나는 철마다. 사는 곳으로 한 번 더 나눈다. 이름과 빛깔은 우리 새 도감 자료에서 온다 */
const SEA=[...SET.SN.map((n,i)=>[String(i),n]),['a','모두']],KIN=Object.fromEntries(FLY.KIN),has=!!window.BirdData,HAB=k=>k==='F'?['숲과 산','마을과 공원','들과 논밭','물가','바닷가']:SET.HN;
const birds=(k,L,mk,old)=>has?L.flatMap((l,g)=>l.map(n=>{const w=SET.where(n);return{k,se:[String(g)],h:w.h,sn:w.sn,id:n,n,mk}})):Object.values(old).map(d=>({k,se:['0'],h:'',sn:'',id:d.n,n:d.n,mk:()=>d}));
const DB=[...birds('B',SET.BL,BAND.make,BAND.BD),...Object.values(FOLD.BF).map(d=>({k:'F',kin:KIN[d.g],...FLY.live[d.n],id:d.n,n:d.n,mk:()=>d})),...birds('W',SET.WL,WING.make,WING.FB)];
for(const o of DB){let d;Object.defineProperty(o,'d',{get:()=>d||(d=o.mk(o.n))});Object.defineProperty(o,'t',{get:()=>o.k==='F'?o.d.t:o.d.d})}
const of=(k,g='a',h='0')=>DB.filter(o=>o.k===k&&(g==='a'||o.se.includes(g))&&(h==='0'||o.h.includes(h))),HOW={B:'곤줄박이',F:'호랑나비',W:'참새'},FREE={B:'나만의 새',F:'나만의 나비'};
/* 목이나 부리가 긴 새는 보는 창을 넓힌다 */
const VB=(o,p=1)=>{const e=o.d.ex||0;return`${-108-e*.6} ${-112-e*.6} ${216+e*1.2} ${176+e*.98}`};
const done=o=>o.k==='B'?['-64 -60 142 90',BAND.done('s',o.d),G('s',BAND.sheet(o.d))]:o.k==='F'?['-52 -44 104 96',FOLD.done('s',o.d),G('s',FOLD.sheet(o.d))]:[VB(o),WING.solid(o.d,{az:20,el:35,phi:12,wg:10}),''];
/* 그림은 한 번만 그려 작은 사진으로 둔다 */
const CA=new Map();let line=Promise.resolve();
const pic=(key,f)=>{if(!CA.has(key)){const p=line.then(async()=>{const[vb,x,d,w]=f(),i=await Works.img(uri(svg(vb,x,d,w)));if(!i)throw Error('pic');const c=Works.mk(i.width,i.height);c.getContext('2d').drawImage(i,0,0);await new Promise(r=>setTimeout(r,0));return c.toDataURL()});line=p.catch(()=>{});CA.set(key,p);p.catch(()=>CA.delete(key))}return CA.get(key)};
/* 고르는 화면의 작은 그림은 접은 모습과 같은 그림을 바로 그려 빨리 보인다 */
const quick=o=>o.k==='B'?['-64 -60 142 90',BAND.bird(o.d,false),'']:o.k==='F'?['-52 -44 104 96',FOLD.whole(o.d),'']:done(o),thumb=o=>pic('t'+o.k+o.id,()=>[...quick(o),320]),large=o=>pic('l'+o.k+o.id,()=>[...done(o),860]);
/* ---------- 접는 순서 ---------- */
const C='#c0453c',AR=`<marker id="ar" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.4" markerHeight="4.4" orient="auto"><path d="M0 0L10 5L0 10Z" fill="${C}"/></marker>`,arr=d=>`<path d="${d}" fill="none" stroke="${C}" stroke-width="1.6" stroke-linecap="round" marker-end="url(#ar)"/>`;
function steps(o){
 if(o.k==='B'){const S=n=>BAND.state('s',n);return[
  ['-150 -34 290 68','<use href="#s"/>','띠를 오려요','바깥 테두리를 따라 긴 띠를 한 장 오려요. 머리와 꼬리는 아직 오리지 않아요.'],
  ['-148 -12 288 38',S(0),'길게 반 접어요','그림이 밖으로 나오게 길게 반 접어요. 편지 칸이 보이고 머리가 왼쪽에 오게 놓아요.'],
  ['-149 -82 200 108',S(1)+arr('M34 10C50 -20 36 -56 -2 -70'),'꼬리를 올려요','1번 선을 접어 꼬리를 왼쪽 위로 올려요.'],
  ['-90 -92 184 118',S(2)+arr('M-56 8C-62 -60 0 -94 34 -76'),'머리를 올려요','2번 선을 접어 머리를 오른쪽 위로 올려요. 두 팔이 엇갈려요.'],
  ['-94 -92 184 118',S(3),'뒤집어요','통째로 뒤집어요. 이제 머리가 왼쪽에 있어요.'],
  ['-60 -76 146 150',S(4)+arr('M-44 -50C-60 -20 -52 20 -24 44'),'머리를 내려요','3번 선을 접어 머리를 앞으로 내려요. 머리가 맨 앞에 와요.'],
  ['-60 -76 146 150',S(5)+arr('M46 30C40 46 30 54 16 56'),'사이로 끼워요','맨 앞의 날개 겹을 살짝 들고, 머리를 그 아래로 밀어 넣어 밑으로 빼요. 살살 당겨 납작하게 눌러요.'],
  ['-78 -60 142 90',BAND.done('s',o.d,5),'모양을 오려요','머리와 꼬리 둘레를 점선 따라 오려요. 겹친 틈에 실을 꿰면 매달 수 있어요.']]}
 if(o.k==='F'){const S=n=>FOLD.state('s',n);return[
  ['-102 -52 204 104','<use href="#s"/>','종이를 오려요','바깥 테두리를 따라 네모로 오려요. 나비 모양은 아직 오리지 않아요.'],
  ['-80 -54 160 108',S(1)+arr('M-74 -30C-66 -42 -56 -42 -48 -32')+arr('M74 -30C66 -42 56 -42 48 -32'),'양 끝을 접어요','그림이 아래로 가게 뒤집고, 양 끝을 빨간 선에서 안쪽으로 접어요.'],
  ['-80 -54 160 108',`<clipPath id="cq"><rect x="-75" y="-50" width="150" height="100"/></clipPath><g clip-path="url(#cq)"><use href="#s" opacity=".35"/></g><rect x="-75" y="-50" width="150" height="100" fill="none" stroke="#4a3a33" stroke-width=".5"/><path d="M-50 -50L50 50M50 -50L-50 50" stroke="${C}" stroke-width="1.1" stroke-dasharray="6 2 1 2"/><path d="M-75 0H75" stroke="#2f7fa8" stroke-width="1.1" stroke-dasharray="4 2"/>`+FOLD.pre(),'선을 눌러 두어요','빨간 선은 그림이 밖으로, 파란 선은 그림이 안으로 접었다 펴요. 초록 점선도 눌러 두면 쉬워요.'],
  ['-66 -42 132 100',S(3)+arr('M-62 22C-50 16 -40 12 -30 10')+arr('M62 22C50 16 40 12 30 10'),'세모로 모아요','양옆을 가운데로 밀어 넣으면 세모가 돼요. 머리 쪽 그림이 앞에 오게 놓아요.'],
  ['-66 -52 132 110',S(4)+arr('M14 -40C34 -50 58 -36 58 -6'),'한쪽 날개를 펴요','앞쪽 한 겹의 오른쪽 위를 잡아 아래로 당겨요. 벌어진 안쪽을 눌러 납작하게 펴면 앞날개와 뒷날개가 나와요.'],
  ['-66 -52 132 110',S(5)+arr('M-14 -40C-34 -50 -58 -36 -58 -6'),'다른 쪽도 펴요','왼쪽도 똑같이 펴요. 가운데 몸통을 꼭 집어 주면 날개가 살아나요.'],
  ['-52 -44 104 96',FOLD.done('s',o.d),'날개를 오려요','날개 둘레를 점선 따라 겹친 채로 오려요. 몸통 아래 뾰족한 곳은 그대로 두거나 조금 잘라요.'],
  ['-52 -44 104 96',`<g transform="scale(.72 1)">${FOLD.done('s',o.d)}</g><path d="M0 1C-4 -20 4 -30 0 -43" stroke="#b08a56" stroke-width="1" fill="none"/>`,'장식해요','날개를 살짝 세우고 실에 걸거나 책갈피로 써요. 뒤쪽 이름표에는 본 날과 본 곳을 적어요.']]}
 const e=o.d.ex||0,V=VB(o),S=p=>WING.solid(o.d,{az:20,el:35,phi:12,wg:10,...p});return[
  [`${-300-e*.5} ${-88-e} ${600+e} ${192+e}`,`<g transform="translate(-152 0)">${WING.piece(o.d,'color','top',{k:'a'})}</g><g transform="translate(152 0)">${WING.piece(o.d,'color','bot',{k:'b'})}</g>`,'앞뒤로 인쇄해요','윗면과 아랫면 두 쪽을 한 장에 양면으로 인쇄해요. 짧은 쪽으로 넘기기를 골라요.'],
  [WING.frame(o.d),WING.piece(o.d,'color','top',{k:'c'}),'모양을 오려요','바깥 점선을 따라 오려요. 머리 사이 좁은 틈도 오려요. 실 구멍 두 개를 뚫어요.'],
  [V,S({wings:0,thread:0}),'몸을 접어요','가운데 파란 선을 접어요. 색이 있는 날개 윗면이 안으로 들어가요.'],
  [V,S({thread:0}),'날개를 펴요','날개를 빨간 선에서 바깥으로 접어 양옆으로 펴요.'],
  [V,S({}),'실을 꿰어요','두 구멍에 실을 꿰어 몸이 살짝 모이게 묶고, 남은 실로 고리를 만들어요.'],
  [V,S({wg:-14}),'날려 보아요','고리를 잡고 위아래로 가볍게 흔들면 날개가 움직여요. 날개 깃을 살짝 말아 올려도 좋아요.']]}
const sheetOf=o=>o.k==='B'?BAND.sheet(o.d):o.k==='F'?FOLD.sheet(o.d):'';
/* ---------- 인쇄할 쪽 ---------- */
const MEAN={B:'풀 없이, 띠를 세 번 접어 끼우면 새가 돼요',F:'가로가 세로의 두 배인 종이 한 장이면 돼요',W:'한 장을 오려 접고 실에 매달면 날갯짓해요'};
/* 글을 칸 너비에 맞춰 낱말 사이에서 나눈다 */
const M=Works.mk(4,4).getContext('2d'),wrap=(t,z,w)=>{M.font=`400 ${z*10}px "Gowun Batang",serif`;const L=[];let s='';for(const c of t.split(' ')){if(s&&M.measureText(s+' '+c).width>w*10){L.push(s);s=c}else s=s?s+' '+c:c}L.push(s);return L};
function howPage(k){const o=DB.find(o=>o.k===k&&o.n===HOW[k]),A=steps(o),co=A.length>6?4:3,w=273/co,h=84,T=[];let x=`<defs>${AR}${G('s',sheetOf(o))}</defs>`;A.forEach(([v,a,t,s],i)=>{const X=12+i%co*w,Y=24+(i/co|0)*(h+3);x+=`<rect x="${X+1.2}" y="${Y}" width="${w-2.4}" height="${h}" rx="3" fill="#fdf9f0" stroke="#dccdb2" stroke-width=".3"/>`+nest(v,a,X+5,Y+4,w-10,h-33);T.push([`${i+1}. ${t}`,X+5,Y+h-23,4.9,{a:'left',b:1,w:w-9,c:'#6b2437'}]);wrap(s,3.7,w-10).slice(0,4).forEach((l,j)=>T.push([l,X+5,Y+h-17.2+j*5,3.7,{a:'left',c:SO,w:w-9}]))});return PP.draw([x,T],KD.find(d=>d[0]===k)[1]+' 만드는 법',MEAN[k],'접는 순서')}
/* 만드는 법 쪽은 그리는 데 오래 걸려 한 번 그린 것을 다시 쓴다 */
const HW={},how=k=>HW[k]||(HW[k]=Object.assign(()=>howPage(k),{keep:1}));
const KEY=(k)=>[['갈색 점선은 오리는 선, 빨간 선은 그림이 밖으로 오게 접는 선, 파란 선은 그림이 안으로 오게 접는 선이에요.'+(k==='W'?' 동그라미는 실 구멍이에요.':''),148.5,196,3.9,{c:SO,w:265}]];
const bandPage=(L,m,t)=>PP.draw([L.map((d,i)=>nest('-145.2 -29.2 280.4 58.4',BAND.sheet(d,m),8.3,20+i*60.4,280.4,58.4)).join(''),[]],t,m==='color'?'갈색 테두리를 따라 띠를 오려요':m==='line'?'먼저 색칠하고 나서 오려요':'색과 무늬를 마음대로 그려요','띠 새');
const flyPage=(d,m,t)=>PP.draw([nest('-100.3 -50.3 200.6 100.6',FOLD.sheet(d,m),10.3,32,276.4,138.6),KEY('F')],t,m==='free'?'점선 안에 무늬를 그려요. 접으면 조각들이 이어져 날개가 돼요':d.t,'나비');
const wingPage=(o,m,s)=>PP.draw([nest(WING.frame(o.d),WING.piece(o.d,m,s),15.5,19,266,170.7),s==='top'?KEY('W'):[]],o.n+(s==='top'?' 윗면':' 아랫면'),s==='top'?o.t:'윗면과 한 장에 양면으로 인쇄해요','나는 새');
const pages=(o,m)=>o.k==='B'?[()=>bandPage([o.d,o.d,o.d],m,o.n+' 세 마리')]:o.k==='F'?[()=>flyPage(o.d,m,o.n)]:[()=>wingPage(o,m,'top'),()=>wingPage(o,m,'bot')];
const free=k=>k==='B'?()=>bandPage([0,0,0].map(()=>({bg:'#fff',t:'n'})),'free',FREE.B):()=>flyPage({bg:'#fff',n:''},'free',FREE.F);
/* 고른 친구들을 한 묶음으로. 나는 새는 양면 인쇄에서 윗면이 홀수 쪽에 오도록 순서를 맞춘다 */
function bundle(k,L,m){const O=[how(k)];if(k==='B')for(let i=0;i<L.length;i+=3){const g=L.slice(i,i+3);O.push(()=>bandPage(g.map(o=>o.d),m,g.map(o=>o.n).join(', ')))}else{if(k==='W')O.push(guide);for(const o of L)O.push(...pages(o,m))}return O}
function guide(){const T=[],B=[['인쇄할 때',['A4 가로, 실제 크기(100%)로 인쇄해요.','띠 새와 나비는 보통 복사지(80g)가 잘 접혀요.','나는 새는 조금 두꺼운 종이(120에서 160g)가 좋아요.','나는 새는 양면으로, 짧은 쪽으로 넘기기를 골라요.','양면 인쇄가 어려우면 윗면만 인쇄하고 아래쪽은 색연필로 칠해요.']],['미리 해 보기',['띠 새는 일곱째 차례의 끼우기가 가장 어려워요.','나비는 다섯째 차례의 날개 펴기가 가장 어려워요.','수업 전에 한 번씩 접어 보세요.','접는 선을 자와 다 쓴 볼펜으로 눌러 두면 반듯하게 접혀요.','띠 새는 접기를 모두 끝낸 다음에 머리와 꼬리를 오려요.']],['40분 수업',['5분, 오늘 만들 친구를 고르고 특징을 찾아요.','10분, 색칠하거나 편지를 써요.','15분, 함께 한 차례씩 접어요.','5분, 모양을 오리고 실을 달아요.','5분, 창가에 걸고 서로의 작품을 소개해요.']]];let x='';B.forEach(([h,L],i)=>{const X=12+i*92.5;x+=`<rect x="${X}" y="28" width="88" height="160" rx="3" fill="#fdf9f0" stroke="#dccdb2" stroke-width=".3"/>`;T.push([h,X+7,43,6.4,{a:'left',b:1,c:'#6b2437'}]);let y=58;for(const l of L){for(const q of wrap(l,4.6,74)){T.push([q,X+7,y,4.6,{a:'left',c:SO}]);y+=7}y+=5}});return PP.draw([x,T],'선생님 안내','인쇄와 수업 준비를 도와요','접어서 만나는 숲')}
async function pack(c){const url=c.toDataURL('image/jpeg',.9),j=await new Promise(r=>c.toBlob(r,'image/jpeg',.9)),o={url,jpg:j,mm:297,w:c.width,width:c.width,height:c.height};c.width=c.height=1;return o}
let busy=0;
async function print(F,t,name,back,tip){const my=++busy,n=F.length;open(`<h2>접어서 만드는 활동지 묶는 중</h2><p class="sub">접는 선과 그림을 한 쪽씩 그려요</p><div class="mpb pbk"><i></i></div><p class="sub" aria-live="polite" id="pbn">${n}쪽을 그려요</p>`);const E=$('#sheet');E.querySelector('[data-x]').removeAttribute('data-x');E.querySelector('.x').dataset.bk=1;backTo=null;E.onclick=e=>{if(e.target.closest('[data-bk]')){busy++;back()}};
 const O=[];try{await Album.font((F.txt||'')+guide+steps+KEY+t+'만드는 법접는 순서세 마리윗면아랫면');for(const f of F){const g=f.got||await pack(await f());if(f.keep)f.got=g;O.push(g);const i=$('#sheet .pbk i');if(my!==busy||!i)return;i.style.width=O.length/n*100+'%';$('#pbn').textContent=`${n}쪽 가운데 ${O.length}쪽`;await new Promise(r=>setTimeout(r,0))}}catch(e){console.error(e);if(my===busy){back();say('활동지를 그리지 못했어요. 다시 눌러 주세요')}return}
 Sheets.show(t,O,'접어서만나는숲-'+name,back,`A4 가로 ${n}쪽이에요. 꼭 실제 크기(100%)로 인쇄해요.${tip||''}`)}
const TWO=' 윗면과 아랫면은 한 장에 양면으로, 짧은 쪽으로 넘기기를 골라요.';
/* ---------- 화면 ---------- */
let from=null,kd='B',sel=null,top=0;const mo=new Date().getMonth(),now=String(mo<2||mo>10?3:(mo-2)/3|0),gr={B:now,F:'a',W:now},hb={B:'0',F:'0',W:'0'},CAP={B:30,F:30,W:12};if(!has)gr.B=gr.W='a';
const sheetBk=f=>{const E=$('#sheet');E.className='sheet wide';E.querySelector('[data-x]').removeAttribute('data-x');E.querySelector('.x').dataset.bk=1;backTo=null;E.onclick=f;return E};
/* 작은 그림은 화면에 보이는 것만 차례로 그린다 */
let io=null;const paint=i=>{const o=DB[i.dataset.t];(i.dataset.l?large:thumb)(o).then(u=>{if(i.isConnected)i.src=u}).catch(()=>{})};
const fill=()=>{io&&io.disconnect();io=new IntersectionObserver(E=>{for(const e of E)if(e.isIntersecting){io.unobserve(e.target);paint(e.target)}},{rootMargin:'120px'});for(const i of $('#sheet').querySelectorAll('img[data-t]'))i.dataset.l?paint(i):io.observe(i)};
/* 흰 새는 바탕을 짙게 해야 보인다 */
const pale=o=>o.k==='W'&&!!o.d.M&&SET.lum(o.d.wing)>.72&&SET.lum(o.d.belly)>.72;
const cell=o=>{const i=DB.indexOf(o),on=sel&&sel.has(o);return`<button data-o="${i}"${pale(o)?' class="pl"':''}${sel?` aria-pressed="${on}"`:''}><img alt="" data-t="${i}"><b>${o.n}</b>${o.kin?`<small>${o.kin}</small>`:''}</button>`};
/* 사는 곳을 고르지 않았으면 사는 곳마다 제목을 달아 묶는다 */
const group=L=>HAB(kd).map((n,i)=>{const g=L.filter(o=>o.h[0]===String(i+1));return g.length?`<h3>${n}</h3>`+g.map(cell).join(''):''}).join('')+L.filter(o=>!o.h).map(cell).join('');
const places=()=>[['0','모든 곳'],...HAB(kd).map((n,i)=>[String(i+1),n])].map(([h,n])=>{const c=of(kd,gr[kd],h).length;return`<button data-h="${h}" aria-pressed="${h===hb[kd]}"${c?'':' disabled'}><b>${n}</b><small>${c}</small></button>`}).join('');
const UN={B:'마리',F:'가지',W:'마리'};
function show(back){if(back){from=back;sel=null;top=0}busy++;const d=KD.find(d=>d[0]===kd),nm=d[1].replace(/ /g,''),all=of(kd);
 open(`<h2>${sel?'골라서 인쇄하기':'접어서 만나는 숲'}</h2>${sel?'':'<p class="sub fdi">종이를 접으면 그림 조각이 이어져 새와 나비가 돼요.</p>'}<div class="wrap fdk">${KD.map(([k,n])=>`<button class="btn" data-k="${k}" aria-pressed="${k===kd}">${n}</button>`).join('')}</div>${sel?'':`<p class="sub">${d[2]}</p>`}<div class="fds" role="group" aria-label="계절 고르기">${SEA.map(([g,n])=>`<button data-g="${g}" aria-pressed="${g===gr[kd]}"><b>${n}</b><small>${of(kd,g).length}</small></button>`).join('')}</div><div class="fds fdh" role="group" aria-label="사는 곳 고르기"></div><p class="sub fdt"></p><label class="fdq"><span>이름 찾기</span><input type="search" autocomplete="off" placeholder="${kd==='F'?'예: 노랑':'예: 딱새'}"></label><div class="wrap fdp"><button class="btn" data-pk aria-pressed="${!!sel}">${sel?'그만':'여러 '+UN[kd]+' 골라 인쇄'}</button>${sel?'<button class="btn" data-al>모두 담기</button><button class="btn" data-no>비우기</button>':''}</div><div class="fdg ${kd}"></div><div class="wrap">${FREE[kd]?`<button class="btn" data-fr>${FREE[kd]} 빈 종이</button>`:''}<button class="btn" data-hw>만드는 법 한 쪽</button><button class="btn" data-gd>선생님 안내</button></div>${sel?'<div class="fdb"><b aria-live="polite"></b><button class="btn main" data-pr="color">색 그림 인쇄</button><button class="btn" data-pr="line">색칠할 그림</button></div>':''}`);
 const E=sheetBk(e=>{const h=s=>e.target.closest(s);let b;if(h('[data-bk]')){if(sel){sel=null;return show()}return(from||(()=>PP.open()))()}
  if(b=h('[data-k]')){if(kd!==b.dataset.k){kd=b.dataset.k;sel=null}top=0;return show()}
  if(b=h('[data-h]')){hb[kd]=b.dataset.h;q.value='';return draw()}
  if(b=h('[data-g]')){gr[kd]=b.dataset.g;if(!of(kd,gr[kd],hb[kd]).length)hb[kd]='0';q.value='';for(const x of E.querySelectorAll('[data-g]'))x.setAttribute('aria-pressed',x===b);return draw()}
  if(h('[data-pk]')){top=E.scrollTop;sel=sel?null:new Set;return show()}
  if(b=h('[data-o]')){const o=DB[b.dataset.o];if(!sel){top=E.scrollTop;return one(o)}if(sel.has(o))sel.delete(o);else if(sel.size>=CAP[kd])return say(`한 번에 ${CAP[kd]}${UN[kd]}까지 담아요`);else sel.add(o);b.setAttribute('aria-pressed',sel.has(o));return count()}
  if(h('[data-al]')){for(const x of E.querySelectorAll('[data-o]')){if(sel.size>=CAP[kd]){say(`한 번에 ${CAP[kd]}${UN[kd]}까지 담아요`);break}sel.add(DB[x.dataset.o])}return draw()}
  if(h('[data-no]')){sel.clear();return draw()}
  if(b=h('[data-pr]')){if(!sel.size)return say('인쇄할 친구를 먼저 담아 주세요');const L=all.filter(o=>sel.has(o)),m=b.dataset.pr;top=E.scrollTop;return print(named(bundle(kd,L,m),L),`접어서 만드는 ${d[1]}`,`${nm}-${L.length}${UN[kd]}${m==='line'?'-색칠':''}`,()=>show(),kd==='W'?TWO:'')}
  if(h('[data-fr]'))return print([free(kd),how(kd)],`접어서 만드는 ${FREE[kd]}`,FREE[kd].replace(/ /g,''),()=>show());if(h('[data-hw]'))return print([how(kd)],`접어서 만드는 ${d[1]}`,nm+'-만드는법',()=>show());if(h('[data-gd]'))return print([guide],'접어서 만나는 숲 안내','안내',()=>show())});
 const q=E.querySelector('.fdq input'),grid=E.querySelector('.fdg'),hab=E.querySelector('.fdh'),note=E.querySelector('.fdt'),cap=E.querySelector('.fdb b');
 const pg=n=>1+(kd==='B'?Math.ceil(n/3):kd==='F'?n:1+n*2),count=()=>{if(cap)cap.textContent=sel.size?`${sel.size}${UN[kd]}, ${pg(sel.size)}쪽`:'눌러서 담아요'};
 const draw=()=>{const v=q.value.trim().replace(/\s/g,''),L=v?all.filter(o=>o.n.includes(v)||(o.kin||'').replace(/ /g,'').includes(v)):of(kd,gr[kd],hb[kd]);hab.innerHTML=places();note.textContent=v?'모든 계절과 사는 곳에서 찾아요':kd==='F'?(gr.F==='3'?'어른벌레로 겨울을 나는 나비예요':'여러 철에 나는 나비는 철마다 나와요'):'여러 곳에 사는 새는 사는 곳마다 나와요';grid.innerHTML=(v||hb[kd]!=='0'?L.map(cell).join(''):group(L))||`<p class="sub">'${esc(v)}' 이름은 여기에 없어요</p>`;count();fill()};
 q.oninput=draw;draw();if(top)E.scrollTop=top}
const named=(F,L)=>{F.txt=L.map(o=>o.n+(o.k==='B'?'':o.t)).join('');return F};
function one(o){busy++;const i=DB.indexOf(o),d=KD.find(d=>d[0]===o.k);open(`<h2>접어서 만드는 ${o.n}</h2><div class="ppw${pale(o)?' pl':''}"><img alt="다 접은 ${o.n}" data-t="${i}" data-l="1"></div><p class="ppn fdn">${o.t}</p>${o.h?`<dl class="fdw"><dt>${o.kin?'무리':'철'}</dt><dd>${o.kin||o.sn}</dd>${o.kin?`<dt>만나는 철</dt><dd>${o.se.map(i=>i==='3'?'겨울(어른벌레로 겨울나기)':SET.SN[i]).join(', ')}</dd>`:''}<dt>사는 곳</dt><dd>${[...o.h].map(i=>HAB(o.k)[i-1]).join(', ')}</dd></dl>`:''}<button class="tnext" data-s="w">접는 순서 보기</button><div class="wrap"><button class="btn" data-s="color">색 그림 인쇄</button><button class="btn" data-s="line">색칠할 그림 인쇄</button></div>`);
 sheetBk(e=>{if(e.target.closest('[data-bk]'))return show();const b=e.target.closest('[data-s]');if(!b)return;const s=b.dataset.s;if(s==='w')return walk(o);prt(o,s,()=>one(o))});fill()}
const prt=(o,m,back)=>print(named([...pages(o,m),how(o.k)],[o]),`접어서 만드는 ${o.n}`,o.n+(m==='line'?'-색칠':''),back,o.k==='W'?TWO:'');
function walk(o,i=0){busy++;const A=steps(o),[v,x,t,s]=A[i],z=i===A.length-1;open(`<h2>접어서 만드는 ${o.n}</h2><div class="ppw"><img alt="${esc(t)}"></div><p class="ppn" aria-live="polite"><b>${i+1}. ${t}</b>${s}</p><div class="ppd">${A.map((_,j)=>`<i${j===i?' class="on"':''}></i>`).join('')}</div><div class="ppb"><button class="btn" data-s="p"${i?'':' disabled'}>앞 차례</button><button class="btn main" data-s="n">${z?'다 만들었어요':'다음 차례'}</button><button class="btn" data-s="k">활동지 인쇄</button></div>`);
 const E=sheetBk(e=>{if(e.target.closest('[data-bk]'))return one(o);const b=e.target.closest('[data-s]');if(!b||b.disabled)return;if(b.dataset.s==='p')return walk(o,i-1);if(b.dataset.s==='k')return prt(o,'color',()=>walk(o,i));if(!z)return walk(o,i+1);show();say(`${o.n}, 멋지게 접었어요`,2600)});E.classList.add('bd');const im=E.querySelector('.ppw img');pic(`w${o.k}${o.id}${i}`,()=>[v,x,AR+G('s',sheetOf(o)),860]).then(u=>{if(im.isConnected)im.src=u}).catch(()=>{})}
return{open:b=>{from=b||null;show()},_:{DB,steps,bundle,howPage,guide,pages,free}};
})();
