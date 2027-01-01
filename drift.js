/* 씨앗과 꽃가루의 길: 식물은 걷지 못해도 씨앗과 꽃가루가 길을 떠난다.
   나무와 꽃마다 퍼지는 방법을 이름으로 찾고, 길을 따라 날아갈 작은 그림을 만든다. 움직이는 일은 scene.js가 한다 */
window.Drift=(()=>{
const K={
 wing:['씨앗 길','날개 달린 씨앗이 빙글빙글 돌며 날아가요'],pine:['씨앗 길','솔방울에서 나온 씨앗이 얇은 날개로 날아가요'],tiny:['씨앗 길','먼지처럼 작은 날개 씨앗이 바람을 타요'],
 nut:['열매 길','단단한 열매가 데굴데굴 굴러가요. 다람쥐와 어치가 물어 가 묻기도 해요'],fluff:['씨앗 길','솜털 달린 씨앗이 바람을 타고 둥실둥실 떠가요'],
 pop:['씨앗 길','꼬투리가 톡 터지며 씨앗이 튀어 나가요'],hook:['씨앗 길','갈고리 달린 씨앗이 동물 털에 붙어 멀리 가요'],spore:['홀씨 길','눈에 잘 안 보이는 홀씨가 바람에 실려 가요'],
 berry:['열매 길','새가 열매를 먹고 멀리 날아가 씨앗을 떨어뜨려요'],bee:['꽃가루 길','벌이 꽃가루를 묻히고 다른 꽃을 찾아가요'],leaf:['잎 길','잎이 바람을 타고 하늘하늘 날아가요']};
const TREE=[['nut',/잣나무|참나무|신갈|갈참|졸참|굴참|떡갈|상수리|가시나무|도토리|밤나무|호두|가래나무|개암|칠엽수|동백/],['pine',/소나무|곰솔|해송|전나무|구상|가문비|잎갈|낙엽송|삼나무|편백|화백|히말라야|메타|낙우송/],['wing',/단풍|고로쇠|복자기|신나무|시닥|물푸레|들메|느릅|가죽나무|튤립|백합나무|서어|소사/],['tiny',/자작|오리나무|박달|거제수|사스래|물박달/],['fluff',/버드나무|버들|사시|포플러|미루|황철|버즘|플라타너스/],['berry',/벚|감나무|고욤|팥배|산딸|층층|말채|마가목|산수유|뽕|산사|아그배|야광|돌배|배나무|앵도|보리수|작살|가막살|덜꿩|백당|주목|향나무|목련|먼나무|녹나무|후박|찔레|해당화|노박|화살|사철|쥐똥|이팝|노린재|호랑가시|감탕|낙상홍|팽나무|푸조|비목|생강나무|매화|매실|살구|자두|까마귀밥|두릅|음나무|오갈피|남천|피라칸|머루|다래/]],
 HERB=[['spore',/고사리|고비|이끼|버섯|속새|쇠뜨기/],['fluff',/민들레|엉겅퀴|억새|갈대|박주가리|할미꽃|사위질빵|씀바귀|고들빼기|부들|지칭개|으아리|조뱅이|방가지|개망초|쑥부쟁이|참취/],['pop',/봉선화|봉숭아|물봉선|제비꽃|괭이밥|이질풀|쥐손이|살갈퀴|새완두|새콩/],['hook',/도깨비바늘|도꼬마리|진득찰|짚신나물|쇠무릎|가막사리|도둑놈의갈고리/],['nut',/동백/]];
/* f: 그림 속 것의 정보. 액자에 담은 작품이나 향수병은 길이 없다 */
function of(f){if(!f||f.sea||/^pic-/.test(f.scent||''))return null;const n=String(f.n||''),tree=f.tp||f.kind==='tree'||/나무$/.test(n)&&f.kind!=='leaf';if(f.kind==='leaf'||/ 잎$/.test(n))return mk('leaf',f);const q=(tree?TREE:HERB).find(x=>x[1].test(n));return mk(q?q[0]:tree?'leaf':'bee',f)}
const mk=(k,f)=>({k,btn:K[k][0],say:K[k][1],f});
/* 작은 그림들 */
const C={};function pic(d){const k=d.k,own=k==='leaf'&&d.f&&d.f.kind==='leaf'&&d.f.src,key=own?d.f.id:k;if(C[key])return C[key];const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');C[key]=c;g.lineCap=g.lineJoin='round';const S=(w,s)=>{g.lineWidth=w;g.strokeStyle=s;g.stroke()},F=s=>{g.fillStyle=s;g.fill()};
  if(k==='wing'){g.beginPath();g.moveTo(40,92);g.bezierCurveTo(44,50,76,14,104,20);g.bezierCurveTo(112,44,82,82,52,100);g.closePath();F('#d9a566');S(4,'#8f5a2c');for(const[x,y]of[[92,32],[86,48],[74,64]]){g.beginPath();g.moveTo(48,90);g.quadraticCurveTo(66,60,x,y);S(2.4,'#a8733d')}g.beginPath();g.ellipse(42,96,16,12,-.7,0,7);F('#8a5527');S(4,'#5d3717')}
  else if(k==='pine'||k==='tiny'){g.beginPath();g.ellipse(74,52,k==='tiny'?34:40,17,-.8,0,7);F('#e2c79a');S(4,'#9a7443');g.beginPath();g.ellipse(44,86,13,10,-.8,0,7);F('#6d4a2c');S(3,'#4a3018')}
  else if(k==='nut'){g.beginPath();g.ellipse(64,76,27,34,0,0,7);F('#b9793c');S(5,'#6b4420');g.beginPath();g.ellipse(54,76,6,18,.1,0,7);F('rgba(255,236,200,.45)');g.beginPath();g.moveTo(32,60);g.bezierCurveTo(32,24,96,24,96,60);g.closePath();F('#7d5a35');S(5,'#573c20');g.beginPath();g.moveTo(64,32);g.lineTo(66,18);S(7,'#573c20')}
  else if(k==='fluff'){g.beginPath();g.moveTo(64,58);g.lineTo(64,100);S(4,'#8b7a5c');g.beginPath();g.ellipse(64,106,6,13,0,0,7);F('#7c5f3c');for(let i=0;i<15;i++){const a=Math.PI+(i+.5)/15*Math.PI;g.beginPath();g.moveTo(64,58);g.lineTo(64+Math.cos(a)*50,58+Math.sin(a)*44);S(3.4,'#fffdf4');g.beginPath();g.arc(64+Math.cos(a)*50,58+Math.sin(a)*44,4.6,0,7);F('#fffdf4')}}
  else if(k==='pop'){g.beginPath();g.ellipse(64,64,24,20,.3,0,7);F('#7a4d33');S(5,'#4d2e1c');g.beginPath();g.ellipse(56,57,7,5,.3,0,7);F('rgba(255,240,215,.6)')}
  else if(k==='hook'){for(let i=0;i<11;i++){const a=i/11*6.28;g.beginPath();g.moveTo(64,64);g.lineTo(64+Math.cos(a)*42,64+Math.sin(a)*46);S(5,'#6f6a33')}g.beginPath();g.ellipse(64,64,24,31,0,0,7);F('#9a9350');S(4,'#5f5a2a')}
  else if(k==='spore'){for(const[x,y,r]of[[64,64,13],[36,48,9],[92,50,10],[46,92,9],[88,90,8],[64,28,7]]){g.beginPath();g.arc(x,y,r,0,7);F('#b58a3f')}}
  else if(k==='berry'){g.beginPath();g.moveTo(64,46);g.quadraticCurveTo(70,24,84,18);S(5,'#6b5a2c');g.beginPath();g.arc(64,74,30,0,7);F('#c23a3a');S(5,'#7c1f26');g.beginPath();g.ellipse(53,63,8,6,-.6,0,7);F('rgba(255,255,255,.75)')}
  else if(k==='bee'){g.beginPath();g.arc(64,64,24,0,7);F('#f2b92f')}
  else if(own){const i=new Image();i.onload=()=>{const z=Math.min(120/i.width,120/i.height);g.clearRect(0,0,128,128);g.drawImage(i,64-i.width*z/2,64-i.height*z/2,i.width*z,i.height*z);if(c.onfill)c.onfill()};i.src=own}
  else{g.beginPath();g.moveTo(64,10);g.bezierCurveTo(108,36,102,88,64,106);g.bezierCurveTo(26,88,20,36,64,10);F('#8db25c');S(4,'#4e7034');g.beginPath();g.moveTo(64,20);g.lineTo(64,122);S(4,'#4e7034');for(const y of[42,60,78]){g.beginPath();g.moveTo(64,y+10);g.lineTo(88,y-4);g.moveTo(64,y+10);g.lineTo(40,y-4);S(2.6,'#4e7034')}}
  return c}
let SP;const sprout=()=>{if(SP)return SP;const c=SP=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.lineCap='round';g.beginPath();g.ellipse(64,120,34,8,0,0,7);g.fillStyle='#7a5a3a';g.fill();g.beginPath();g.moveTo(64,118);g.quadraticCurveTo(60,90,64,60);g.lineWidth=7;g.strokeStyle='#5f8d3e';g.stroke();for(const s of[-1,1]){g.beginPath();g.moveTo(64,62);g.bezierCurveTo(64+s*10,26,64+s*52,22,64+s*54,34);g.bezierCurveTo(64+s*50,62,64+s*22,68,64,62);g.fillStyle=s<0?'#8fc25a':'#a5d06c';g.fill();g.lineWidth=3.5;g.strokeStyle='#4f7a34';g.stroke()}return c};
return{of,pic,sprout,K}})();
