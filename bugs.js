/* 나비 도감: 우리 나비 스무 가지를 날개 모양과 무늬로 그린다. 벌레 다섯 가지는 숲 꾸미기의 입체 그림을 빌려 쓴다 */
window.Bugs=(()=>{
/* 이름|모양(s 꼬리 있는 호랑나비 무리, r 둥근 날개, n 들쭉날쭉한 네발나비 무리, k 팔랑나비)|앞날개|뒷날개|테두리|무늬|이야기 */
const L=`호랑나비|s|#f3e2a0|#f3e2a0|#26201c|stripe moon blue orange|애벌레는 산초나무와 탱자나무 잎을 먹어요
산호랑나비|s|#f2cf55|#f2cf55|#2a231d|stripe moon blue orange|애벌레는 미나리 같은 풀의 잎을 먹어요
제비나비|s|#27323f|#2b4a5c|#15191f|vein shine moonr|검은 날개가 빛을 받으면 푸르게 빛나요
긴꼬리제비나비|s|#2a2b30|#25262b|#141417|vein moonr long|애벌레는 탱자나무와 산초나무 잎을 먹어요
청띠제비나비|t|#25282b|#25282b|#16181a|teal|애벌레는 후박나무와 녹나무 잎을 먹어요
꼬리명주나비|s|#f4ead2|#f4ead2|#4a3b32|patch red blue long|애벌레는 쥐방울덩굴 잎만 먹어요
모시나비|r|#f1efe6|#f1efe6|#8d8a80|vein glass|날개가 모시 천처럼 비쳐 보여요
배추흰나비|r|#fdfbf2|#fdf9e6|#b9b3a2|tip dots|애벌레는 배추와 무의 잎을 먹어요
큰줄흰나비|r|#fdfcf6|#fbf8ec|#8f8b7c|tip vein dots|날개맥을 따라 검은 줄이 또렷해요
노랑나비|r|#f5d94a|#f6e06a|#3a3028|edge dot1 sun|들판의 토끼풀 둘레에서 자주 만나요
남방노랑나비|r|#f8dd3e|#f9e25c|#33291f|edge|자귀나무와 비수리 잎에 알을 낳아요
남방부전나비|r|#8fb0df|#9ab9e4|#4a5468|edge small|애벌레는 괭이밥 잎을 먹어요
암먹부전나비|r|#5f7fc9|#6c8bd0|#2f3650|edge small orange tail|뒷날개에 실처럼 가는 꼬리가 있어요
작은주홍부전나비|r|#ee7b2d|#5a4436|#3c2c22|edge spots small oband|애벌레는 소리쟁이와 수영 잎을 먹어요
네발나비|n|#dd8438|#d57a32|#5b3a22|spots|앞다리 한 쌍이 짧아 다리가 네 개처럼 보여요
큰멋쟁이나비|n|#2d2622|#4d382c|#1e1815|band tipw oband|어른벌레로 겨울을 나고 이른 봄에 날아요
청띠신선나비|n|#27303f|#27303f|#171c25|sky|어른벌레로 겨울을 나고 나무진을 빨아요
왕오색나비|n|#4d4698|#4d4698|#241f38|white yellow red|애벌레는 팽나무 잎을 먹어요
암끝검은표범나비|n|#e39a45|#e39a45|#4b3320|spots tipb|애벌레는 제비꽃 잎을 먹어요
왕나비|n|#cfe0dd|#c9ddd9|#3a2620|vein edge wdot|철 따라 아주 먼 길을 날아가요`.split('\n').map((s,i)=>{const[n,sh,a,b,e,m,t]=s.split('|');return{i,n,sh,a,b,e,m:m.split(' '),t}}),by=n=>L.find(b=>b.n===n);
const FW={s:'M4 -8C14 -48 52 -86 92 -84C94 -60 76 -26 46 -4C30 4 12 4 4 -2Z',t:'M4 -8C16 -52 52 -92 88 -88C86 -58 62 -22 38 -2C26 4 12 4 4 -2Z',r:'M4 -8C12 -46 44 -76 78 -74C88 -52 76 -22 54 -4C36 4 14 4 4 -2Z',n:'M4 -8C12 -44 44 -76 84 -76C80 -64 86 -56 80 -46C84 -34 70 -14 52 -4C34 4 14 4 4 -2Z',k:''},
 HW={s:'M4 -2C30 -4 58 0 66 18C72 34 62 48 52 54C52 64 58 78 52 82C45 82 44 66 40 58C24 62 10 40 4 14Z',t:'M4 -2C26 -4 46 2 50 20C52 40 42 62 32 66C18 58 8 36 4 14Z',r:'M4 -2C32 -4 62 2 66 24C68 46 48 62 32 60C16 54 7 34 4 14Z',n:'M4 -2C30 -4 62 0 66 18C62 26 70 32 60 40C60 50 48 50 42 58C24 62 9 38 4 14Z'},LT='M4 -2C30 -4 58 0 64 18C70 34 60 46 50 52C52 70 64 92 56 102C48 102 46 72 38 58C24 62 10 40 4 14Z';
const C=(x,y,r,f,o=1)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r}" fill="${f}" opacity="${o}"/>`,S=(d,c,w)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
function side(b,id,ln){const h=k=>b.m.includes(k),e=ln?'#8b8074':b.e,f=FW[b.sh],k=h('long')?LT:HW[b.sh],cf=ln?'#fff':b.a,ck=ln?'#fff':b.b,col=c=>ln?'none':c,o=ln?' stroke="#8b8074" stroke-width="1"':'';
  let A='',B='';const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${col(c)}"${o}/>`;
  const V=h('vein')||ln,vc=ln?'#a59a8b':b.e;
  if(V||h('stripe')){for(const[x,y]of[[88,-72],[84,-52],[72,-34],[56,-16]])A+=S(`M6 -6Q${x*.5} ${y*.72} ${x} ${y}`,vc,h('stripe')&&!ln?3.2:1.3);for(const[x,y]of[[62,10],[62,30],[48,50],[28,58]])B+=S(`M5 4Q${x*.55} ${y*.45} ${x} ${y}`,vc,h('stripe')&&!ln?2.6:1.3)}
  if(h('stripe')&&!ln){for(const[x,y,X,Y]of[[20,-38,26,-8],[32,-54,38,-16],[45,-66,50,-26]])A+=S(`M${x} ${y}L${X} ${Y}`,b.e,6)}
  const rim=(w)=>ln?'':w;if(h('stripe')||h('moon')){A+=rim(S('M92 -84C94 -60 76 -26 46 -4',b.e,22));B+=rim(S('M66 14C72 34 62 48 40 60',b.e,24))}
  if(h('edge')){A+=rim(S('M58 -76C90 -74 88 -40 52 -2',b.e,h('wdot')?24:b.n==='남방부전나비'?10:20));B+=rim(S('M66 14C70 44 48 62 30 60',b.e,h('wdot')?18:b.n==='노랑나비'?9:7))}
  if(h('tip'))A+=rim(`<path d="M58 -76Q72 -64 84 -44L96 -92Z" fill="${b.e==='#b9b3a2'?'#57524a':'#4b463f'}"/>`);if(h('tipb'))A+=rim('<path d="M54 -80Q62 -58 84 -38L100 -90Z" fill="#2b2530"/>')+(ln?'':S('M64 -66L72 -48','#f4f1e8',5));if(h('tipw')||h('white'))for(const[x,y,r]of[[70,-64,4.5],[76,-54,3.6],[64,-54,4],[52,-60,4.2]])A+=dot(x,y,r,'#fbf7ec');
  if(h('dots')){A+=dot(50,-44,4,'#4b463f')+dot(46,-22,4,'#4b463f');B+=dot(50,12,3.4,'#4b463f')}if(h('dot1'))A+=dot(42,-46,4,'#2f2620')+dot(72,-52,3,'#f5d94a')+dot(70,-38,3,'#f5d94a');if(h('sun'))B+=dot(38,26,6,'#ee9a3c');
  if(h('moon'))for(const[x,y]of[[80,-70],[79,-56],[72,-41],[62,-27],[51,-14]])A+=dot(x,y,3.6,b.a);if(h('moon'))for(const[x,y]of[[62,22],[59,36],[49,47]])B+=dot(x,y,4,b.b);if(h('blue'))for(const[x,y]of[[52,20],[49,32],[40,42]])B+=dot(x,y,4.2,'#5c8fce');if(h('orange'))B+=dot(28,50,5,'#e2672c');if(h('red'))B+=ln?S('M58 10Q56 30 36 44','#a59a8b',1.2):S('M58 10Q56 30 36 44','#cf3b30',7);if(h('moonr'))for(const[x,y]of[[58,26],[54,38],[42,50]])B+=dot(x,y,4,'#d04a5a');
  if(h('shine')&&!ln)B+=S('M12 8Q44 6 58 26','#4f9fb8',9)+S('M14 -10Q50 -24 76 -54','#3d6c86',7);if(h('teal'))for(const[x,y,r]of[[76,-74,3],[68,-62,4],[59,-49,5],[49,-35,6],[39,-22,7]])A+=dot(x,y,r,'#57c2b2');if(h('teal'))B+=ln?S('M14 4Q26 20 30 38','#a59a8b',1.2):S('M18 2Q28 18 28 38','#57c2b2',10);
  if(h('patch')&&!ln)for(const[x,y,w]of[[22,-32,7],[36,-48,7],[50,-62,7],[62,-30,8],[74,-52,8]])A+=S(`M${x} ${y}l6 16`,b.e,w);if(h('glass')&&!ln)A+=`<path d="M62 -74Q92 -66 62 -12L54 -4Q86 -40 62 -74Z" fill="#b9b6aa" opacity=".7"/>`;
  if(h('spots'))for(const[x,y,r]of[[28,-36,4.6],[40,-50,5],[54,-58,5],[38,-22,5],[54,-38,5],[66,-50,4.4],[58,-20,4.6],[70,-32,4]])A+=dot(x,y,r,b.e);if(h('spots')&&!h('oband'))for(const[x,y,r]of[[26,10,4],[40,14,4.4],[52,20,4.4],[34,30,4.4],[48,36,4.2],[28,46,4]])B+=dot(x,y,r,b.e);if(h('small'))for(const[x,y]of[[58,26],[54,38],[44,48]])B+=dot(x,y,2.6,'#2d2a30');if(h('oband'))B+=ln?S('M58 14Q60 38 32 52','#a59a8b',1.2):S('M58 14Q60 38 32 52','#ea7a2c',8);
  if(h('band'))A+=ln?S('M26 -50Q54 -44 62 -16','#a59a8b',1.2):S('M26 -46Q50 -40 58 -16','#e0602a',13);if(h('sky'))A+=ln?S('M58 -68Q70 -40 48 -6','#a59a8b',1.2):S('M58 -70Q68 -40 50 -4','#7fb2e0',9);if(h('sky'))B+=ln?'':S('M56 6Q58 34 32 50','#7fb2e0',9);
  if(h('white'))for(const[x,y,r]of[[30,-28,6],[44,-34,5.4],[44,-14,6],[60,-30,4.6]])A+=dot(x,y,r,'#fbf7ec');if(h('white'))for(const[x,y,r]of[[24,6,6],[36,14,6],[30,26,5]])B+=dot(x,y,r,'#fbf7ec');if(h('yellow'))for(const[x,y]of[[54,18],[50,32],[40,44]])B+=dot(x,y,3.6,'#eccb5a');if(h('red')&&h('white'))B+=dot(30,50,4,'#d84a4f');if(h('wdot'))for(const[x,y]of[[78,-62],[76,-48],[66,-32],[56,-18]])A+=dot(x,y,3,'#eef4f2');
  const tl=h('tail')?S('M38 58Q42 68 40 74',e,1.8):'';
  return`<clipPath id="${id}f"><path d="${f}"/></clipPath><clipPath id="${id}h"><path d="${k}"/></clipPath>${tl}<path d="${k}" fill="${ck}"/><g clip-path="url(#${id}h)">${B}</g><path d="${k}" fill="none" stroke="${ln?'#4a4a4a':b.e}" stroke-width="2.2" stroke-linejoin="round"/><path d="${f}" fill="${cf}"/><g clip-path="url(#${id}f)">${A}</g><path d="${f}" fill="none" stroke="${ln?'#4a4a4a':b.e}" stroke-width="2.2" stroke-linejoin="round"/>`}
function art(b,ln){const id='bg'+b.i+(ln?'l':''),s=side(b,id,ln),c=ln?'#fff':/^#[0-3]/.test(b.a)?'#1d1a1c':'#3a2f28',o='#3a2f28';return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-104 -100 208 212" width="520" height="530"><g>${s}</g><g transform="scale(-1 1)">${s.replace(new RegExp(id,'g'),id+'m')}</g>${S('M-2 -24Q-8 -52 -24 -66',o,1.8)+S('M2 -24Q8 -52 24 -66',o,1.8)}<circle cx="-24" cy="-66" r="2.6" fill="${o}"/><circle cx="24" cy="-66" r="2.6" fill="${o}"/><ellipse cx="0" cy="-20" rx="5" ry="5.6" fill="${c}" stroke="${o}" stroke-width="1.6"/><ellipse cx="0" cy="-4" rx="6.4" ry="13" fill="${c}" stroke="${o}" stroke-width="1.6"/><path d="M-4.4 7Q-6 30 0 46Q6 30 4.4 7Z" fill="${c}" stroke="${o}" stroke-width="1.6"/></svg>`}
const src=(b,ln)=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(art(b,ln));
/* 벌레 다섯 가지 */const MORE=[['bee','꿀벌'],['dragon','고추잠자리'],['lady','무당벌레'],['cicada','참매미'],['stag','넓적사슴벌레']];
return{L,by,src,art,MORE}})();
