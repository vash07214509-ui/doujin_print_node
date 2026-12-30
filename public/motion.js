// 圖卡在頁面上的動態：捲進畫面時圖形一個一個彈出來，看得見的卡片插圖會做小動作，滑過時跳一下。
// 每張圖動什麼寫在 cards.js 的 an()，怎麼動寫在 style.css 的 .mv。
(function(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return;
  const NS='http://www.w3.org/2000/svg';
  const enter=pic=>{
    pic.classList.replace('pre','enter');clearTimeout(pic._t);
    pic._t=setTimeout(()=>pic.classList.remove('enter'),2600);
  };
  const io=new IntersectionObserver(es=>es.forEach(({target:p,isIntersecting:on,intersectionRatio:r})=>{
    p.classList.toggle('live',on);
    if(on&&r>=.2&&p.classList.contains('pre'))enter(p);
  }),{threshold:[0,.2]});

  function wire(pic,intro){
    if(pic._mv)return;const svg=pic.querySelector('svg');if(!svg)return;pic._mv=true;
    // 前兩個是底色和網點，其餘每個圖形包一層，出場才不會蓋掉圖形自己的位置和小動作
    [...svg.children].slice(2).forEach((e,i)=>{const g=document.createElementNS(NS,'g');g.setAttribute('class','enl');g.style.setProperty('--i',Math.min(i,16));e.replaceWith(g);g.append(e)});
    if(intro)pic.classList.add('pre');
    io.observe(pic);
    pic.closest('.pc').addEventListener('pointerenter',e=>{
      if(e.pointerType==='touch'||pic.matches('.pre,.enter'))return;
      pic.querySelectorAll('.enl').forEach((g,i)=>g.animate([{translate:'0 0',scale:1},{translate:'0 -7px',scale:1.05,offset:.4},{translate:'0 2px',scale:.99,offset:.75},{translate:'0 0',scale:1}],{duration:420,delay:Math.min(i,12)*28,easing:'ease-out'}));
    });
  }
  const scan=intro=>document.querySelectorAll('.pc .pic').forEach(p=>wire(p,intro));
  scan(true);
  // 名詞搜尋會重畫卡片：打字時不重播出場
  const tl=document.getElementById('tl');if(tl)new MutationObserver(()=>scan(false)).observe(tl,{childList:true});
  // 換分頁時重播一次，和卡片的浮現同步
  addEventListener('hashchange',()=>{const v=document.getElementById('view-'+(location.hash.slice(1)||'home'));
    if(v)v.querySelectorAll('.pic').forEach(p=>{if(!p._mv)return;clearTimeout(p._t);p.classList.remove('enter');p.classList.add('pre');io.unobserve(p);io.observe(p)})});
})();
