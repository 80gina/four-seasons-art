/* 글꼴은 화면을 기다리게 하지 않고 따로 받는다. 받는 동안은 기기 글꼴로 먼저 보인다 */
(function(){const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Gowun+Batang:wght@400;700&family=Gowun+Dodum&display=swap';window.fontReady=new Promise(r=>{l.onload=l.onerror=r;setTimeout(r,8000)});document.head.append(l)})();
