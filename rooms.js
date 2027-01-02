/* 비슷한 활동을 한 화면에 모은다. 위쪽 단추로 오가고, 그리던 것은 돌아오면 그대로 있다.
   물감과 먹(수채화·먹·물길), 색연필 이야기(꽃·연필·씨앗), 꽃밭과 스타일(들꽃 꽃밭·숲 스타일 공방) */
window.Rooms=(()=>{
const G=[['물감과 먹',[['wash','수채화','M4 20c4 0 6-1 6-4a3 3 0 00-6 0zM10 14L20 4M12 16L21 6'],['muk','먹 이야기','M15 3l6 6-8 7-5-5zM8 11c-3 1-3 5-5 9 5-1 9-1 10-4'],['way','물길 잇기','M3 8c3-3 5 3 9 0s6-3 9 0M4 17c2-4 8-4 11 0-3 4-9 4-11 0zM15 17l4-3v6z']]],
 ['색연필 이야기',[['grow','피는 꽃','M12 21v-9M12 12c-3 0-4-2-3-4 0-3 6-3 6 0 1 2 0 4-3 4zM12 17c2 0 4-1 5-3'],['door','연필 이야기','M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3'],['seed','꽃이 진 다음','M12 21v-9M12 12L6 5M12 12l6-7M12 12V3M12 12L4 10M12 12l8-2']]],
 ['꽃밭과 스타일',[['mdw','들꽃 꽃밭','M12 21v-9M12 12c-3 0-4-2-3-4 0-3 6-3 6 0 1 2 0 4-3 4zM6 21v-5M6 16c-2 0-3-2-1-3s4 2 1 3zM18 21v-5M18 16c2 0 3-2 1-3s-4 2-1 3z'],['mtf','숲 스타일 공방','M12 3c5 3 7 7 7 10a7 7 0 01-14 0c0-3 2-7 7-10zM12 8v13M12 14l4-3M12 17l-4-3']]]];
const MD={wash:'',muk:'ink',way:'way'},of=k=>G.find(g=>g[1].some(t=>t[0]===k));
let busy=0,memo={};
function bar(k){const g=of(k);return`<div class="wdn rmn" style="grid-template-columns:repeat(${g[1].filter(t=>!window.Klass||Klass.canRoom(t[0])).length||1},1fr)" role="group" aria-label="${g[0]}">${g[1].filter(t=>!window.Klass||Klass.canRoom(t[0])).map(([i,n,p])=>`<button data-rm="${i}" aria-pressed="${i===k}">${ic(p)}<span>${n}</span></button>`).join('')}</div>`}
const room=k=>{const t=Works.el&&Works.el.querySelector('.mkt');if(t){t.classList.add('rmt');t.insertAdjacentHTML('beforeend',bar(k))}};
/* 꽃밭과 공방은 작품 상자에 저절로 담기므로 그 작품을 다시 연다 */
const last=async k=>memo[k]&&(await Works.all()).find(o=>o.id===memo[k])||null;
async function go(k,now){if(busy||k===now||Film.on||window.Klass&&!Klass.canRoom(k))return;busy=1;try{
  if(k in MD)return await Wash.turn(MD[k]);
  if(/^(grow|door|seed)$/.test(k))return await Play.turn(k);
  if(k==='mdw'){const o=await last(k);const id=await Atelier.quit();if(id)memo.mtf=id;return await Meadow.open(o||undefined)}
  /* 공방은 누구를 그릴지 먼저 고른다. 고르지 않고 닫으면 꽃밭에 그대로 있다 */
  const o=await last(k);if(!o){busy=0;return Atelier.open()}await off();return await Atelier.open(o)
 }catch(e){console.error(e);say('화면을 바꾸지 못했어요. 다시 눌러 주세요')}finally{busy=0}}
/* 공방을 열기 직전에 꽃밭을 간직하고 닫는다 */
async function off(){const id=await Meadow.quit();if(id)memo.mdw=id}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-rm]');if(!b)return;e.stopPropagation();e.preventDefault();const n=b.parentNode.querySelector('[aria-pressed=true]');go(b.dataset.rm,n&&n.dataset.rm)},true);
return{bar,room,go,off,clear(){memo={}}}})();
