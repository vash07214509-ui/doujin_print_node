// 圖卡點開會從原位跳出來放大，插圖一層一層彈出；關閉時縮回原位
// 對象：所有 .pc 圖卡（本身是連結的工具卡除外）。放大後的內容直接取自卡片，data-more 可以另外加說明
(function(){
  if(!window.HTMLDialogElement||!document.body.animate)return;
  const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
  const INK='#16171c',BAD=[INK,'#f1ece2','none'];
  document.documentElement.classList.add('pop-on');

  // ---- 卡片上的「＋」按鈕，鍵盤也能開
  const name=c=>(c.querySelector('h3,.pc-big')||c).textContent.trim();
  function dress(c){
    if(c._pop||c.matches('a'))return;c._pop=true;
    const pic=c.querySelector('.pic');if(!pic)return;
    const bg=pic.querySelector('svg>rect'),ac=bg&&bg.getAttribute('fill');c.style.setProperty('--ac',!ac||BAD.includes(ac)?'#ff5a1f':ac);if(ac)c.style.setProperty('--bg',ac);
    const b=mk('button','pc-open','＋');b.type='button';b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-label','放大看：'+name(c));(c.querySelector('h3,.pc-big')||pic).append(b);
  }
  const scan=()=>document.querySelectorAll('.pc').forEach(dress);
  scan();const tl=document.getElementById('tl');if(tl)new MutationObserver(scan).observe(tl,{childList:true});

  // ---- 放大的卡片
  const dg=mk('dialog','pop');dg.setAttribute('aria-labelledby','pop-t');
  dg.innerHTML='<div class="pop-fx" aria-hidden="true"></div><div class="pop-card"><div class="pop-in"><div class="pop-pic"></div><div class="pop-body"></div></div><button type="button" class="pop-x" aria-label="關閉">×</button><div class="pop-nav"><button type="button" data-d="-1" aria-label="上一張">←</button><span aria-live="polite"></span><button type="button" data-d="1" aria-label="下一張">→</button></div></div>';
  document.body.append(dg);
  const $=q=>dg.querySelector(q),card=$('.pop-card'),box=$('.pop-in'),pic=$('.pop-pic'),body=$('.pop-body'),fx=$('.pop-fx');
  let cur=null,busy=false,layers=[];
  // 同一組＝同一個 Bootstrap .row 裡的卡片（年表沒有用格線，直接看同一層）
  const group=c=>[...(c.closest('.row')||c.parentElement).querySelectorAll('.pc')].filter(e=>e._pop&&!e.closest('[hidden]'));

  function fill(c){
    const svg=c.querySelector('.pic svg').cloneNode(true),NS='http://www.w3.org/2000/svg';
    // 前兩個是底色和網點，其餘每個圖形包一層，才能各自彈出來
    layers=[...svg.children].slice(2).map(e=>{const g=document.createElementNS(NS,'g');g.setAttribute('class','ly');e.replaceWith(g);g.append(e);return g});
    pic.replaceChildren(svg);
    const out=[],links=[...c.querySelectorAll('a')];
    for(const e of c.children){
      if(e.matches('.pic,.hx-no'))continue;
      if(e.matches('.more')){const m=e.querySelector('.more-in').cloneNode(true);m.className='pop-more';out.push(m)}else out.push(e.cloneNode(true));
    }
    if(c.dataset.more)out.push(mk('p','pop-more',c.dataset.more));
    out.forEach(e=>e.querySelector('.pc-open')?.remove());
    const h=out.find(e=>e.matches('h3,.pc-big'));if(h){h.id='pop-t';h.classList.add('pop-h')}
    body.replaceChildren(...out);
    [...body.querySelectorAll('a')].forEach(a=>{const o=links.find(l=>l.href===a.href&&l.textContent===a.textContent);a.addEventListener('click',()=>{if(o&&o.onclick)o.onclick();if(a.getAttribute('href')[0]==='#')shut(true)})});
    dg.style.setProperty('--ac',c.style.getPropertyValue('--ac'));
    const g=group(c),i=g.indexOf(c);$('.pop-nav').hidden=g.length<2;$('.pop-nav span').textContent=`${i+1} / ${g.length}`;
    box.scrollTop=0;
  }
  function popArt(delay){
    if(calm())return;const st=Math.min(55,520/Math.max(1,layers.length));
    layers.forEach((g,i)=>g.animate([{scale:0,rotate:(i%2?14:-14)+'deg',opacity:0},{opacity:1,offset:.25},{scale:1.12,rotate:'0deg',offset:.6},{scale:.97,offset:.8},{scale:1,rotate:'0deg',opacity:1}],{duration:520,delay:delay+i*st,easing:'ease-out',fill:'backwards'}));
    [...body.children].forEach((e,i)=>e.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:320,delay:delay+90+i*45,easing:'cubic-bezier(.2,.7,.2,1)',fill:'backwards'}));
  }
  // 從卡片後面噴出來的小紙片
  function burst(){
    if(calm())return;const C=['#ff5a1f','#3d63e8','#ffd43b','#ff8fb1','#f1ece2'],r=card.getBoundingClientRect(),n=innerWidth<640?12:22;fx.textContent='';
    for(let i=0;i<n;i++){const p=mk('i',['','sq','st'][i%3]),a=i/n*Math.PI*2+Math.random()*.3,x=Math.cos(a),y=Math.sin(a),q=.75+Math.random()*.35;
      p.style.cssText=`left:${r.left+r.width/2}px;top:${r.top+r.height/2}px;background:${C[i%5]}`;fx.append(p);
      const X=x*(r.width/2+70)*q,Y=y*(r.height/2+70)*q;
      p.animate([{transform:'translate(-50%,-50%) scale(.3)',opacity:1},{transform:`translate(calc(-50% + ${X}px),calc(-50% + ${Y}px)) scale(1) rotate(${200*x}deg)`,opacity:1,offset:.6},{transform:`translate(calc(-50% + ${X*1.08}px),calc(-50% + ${Y+60}px)) scale(.5) rotate(${360*x}deg)`,opacity:0}],{duration:1000+Math.random()*400,delay:120,easing:'cubic-bezier(.15,.8,.3,1)',fill:'both'}).onfinish=()=>p.remove()}
  }
  // 原位 ↔ 放大位置：等比縮放、插圖對齊，下緣用裁切補到和卡片一樣高
  function from(c){
    const a=c.getBoundingClientRect(),b=card.getBoundingClientRect(),k=a.width/b.width;
    return{transform:`translate(${a.left-b.left}px,${a.top-b.top}px) scale(${k})`,clipPath:`inset(-30px -30px ${Math.max(0,b.height-a.height/k)}px -30px)`};
  }
  const FULL={transform:'none',clipPath:'inset(-60px -60px -60px -60px)'};
  function lock(on){const h=document.documentElement,w=innerWidth-h.clientWidth;h.style.overflow=on?'hidden':'';if(on&&w>0)h.style.paddingRight=w+'px';else if(!on)h.style.paddingRight=''}
  function open(c){
    if(dg.open)return;cur=c;fill(c);lock(true);dg.showModal();$('.pop-x').focus({preventScroll:true});
    if(calm())return;
    const f=from(c);c.style.visibility='hidden';
    card.animate([f,{...FULL,transform:'translateY(-10px) rotate(-1.2deg) scale(1.035)',offset:.62},{...FULL,transform:'rotate(.5deg) scale(.99)',offset:.82},FULL],{duration:560,easing:'cubic-bezier(.3,.65,.3,1)'});
    dg.animate([{'--veil':0},{'--veil':1}],{duration:300});burst();popArt(170);
  }
  function shut(now){
    if(!dg.open||busy)return;const c=cur,end=()=>{busy=false;c.style.visibility='';fx.textContent='';dg.classList.remove('bye');dg.close();lock(false);if(!now){const b=c.querySelector('.pc-open');b&&b.focus({preventScroll:true})}};
    if(now||calm()||!c.isConnected)return end();
    busy=true;box.scrollTop=0;dg.classList.add('bye');
    const a=card.animate([FULL,from(c)],{duration:300,easing:'cubic-bezier(.5,0,.2,1)',fill:'forwards'});a.onfinish=()=>{end();a.cancel()};
  }
  function step(d){
    if(busy||!cur)return;const g=group(cur);if(g.length<2)return;const c=g[(g.indexOf(cur)+d+g.length)%g.length];
    cur.style.visibility='';cur=c;c.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
    if(!calm())c.style.visibility='hidden';fill(c);
    if(!calm()){card.animate([{transform:`translateX(${d*90}px) rotate(${d*5}deg) scale(.94)`,opacity:.2},{transform:`translateX(${-d*10}px) rotate(${-d}deg)`,opacity:1,offset:.6},{transform:'none'}],{duration:380,easing:'ease-out'});popArt(90)}
  }
  // ---- 操作：點卡片任何地方都能開，但拖曳年表、點連結時不開
  let dx=0,dy=0;addEventListener('pointerdown',e=>{dx=e.clientX;dy=e.clientY},true);
  document.addEventListener('click',e=>{
    if(dg.open||!(e.target instanceof Element))return;
    if(e.detail&&Math.hypot(e.clientX-dx,e.clientY-dy)>6)return;
    const t=e.target.id==='hx-track'&&e.detail?document.elementFromPoint(e.clientX,e.clientY):e.target;
    if(!t||t.closest('a,summary,input')||String(getSelection()))return;
    const c=t.closest('.pc');if(c&&c._pop&&c.querySelector('.pic svg'))open(c);
  });
  dg.addEventListener('cancel',e=>{e.preventDefault();shut()});
  dg.addEventListener('click',e=>{if(e.target===dg||e.target.closest('.pop-x'))shut();const n=e.target.closest('[data-d]');if(n)step(+n.dataset.d)});
  dg.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}});
  addEventListener('hashchange',()=>shut(true));
  // 滑鼠移過插圖時，圖形依前後順序輕輕錯開，像紙雕
  pic.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||calm())return;const r=pic.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5,n=layers.length||1;layers.forEach((g,i)=>{const k=1+5*i/n;g.style.translate=`${x*k}px ${y*k}px`})});
  pic.addEventListener('pointerleave',()=>layers.forEach(g=>{g.style.translate=''}));
})();
