// 彩蛋：同人展擺攤模擬器
// 入口：同人歷史頁「同人展 vs 動漫展」圖卡上的「我的社團」招牌（小卡和點開的大卡都可以點）
// 玩法：備貨 → 佈置攤位（3D，stall3d.js）→ 開攤 60 秒 → 結算。樣式在 stall.css。
// 排行榜：用 Node.js 伺服器開網站時才會出現（server.js 的 /api/scores，存在 NeDB）；沒有伺服器時整塊不顯示
// 裝置跑不動 3D 時會跳過佈置，改用平面版。測試用：localStorage 的 stall-mode 設成 3d 或 flat 可以強制切換
(function(){
  if(!window.HTMLDialogElement||!document.body.animate)return;
  const K='#16171c',OR='#ff5a1f',BL='#3d63e8',PA='#f1ece2',YE='#ffd43b',PK='#ff8fb1',SK='#ffe3cf',WH='#fffdf8';
  const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rnd=n=>Math.random()*n,pick=a=>a[rnd(a.length)|0],sum=a=>a.reduce((x,y)=>x+y,0);
  const store={get(k,d){try{return localStorage.getItem('stall-'+k)??d}catch{return d}},set(k,v){try{localStorage.setItem('stall-'+k,v)}catch{}}};

  // ---- 可以調的數字
  const DAY=66,BUDGET=2000,SLOTS=3;
  const GOODS=[ // 名稱、成本、售價、每次加減、預設數量、受歡迎程度
    {n:'本子',cost:60,price:150,step:2,def:10,w:3},
    {n:'立牌',cost:120,price:300,step:1,def:5,w:2},
    {n:'徽章',cost:20,price:50,step:5,def:15,w:3},
    {n:'貼紙',cost:15,price:40,step:5,def:15,w:3}];

  // ---- 插圖：和圖卡一樣，黑粗線＋色塊錯開 3px
  const f=(d,c,o=3)=>`<path d="${d}" fill="${c}" stroke="none" transform="translate(${o} ${o})"/><path d="${d}"/>`;
  const fl=(d,c)=>`<path d="${d}" fill="${c}" stroke="none"/>`,l=(d,x='')=>`<path d="${d}" ${x}/>`,dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="none"/>`;
  const starD='M0-20L6-7 20-6 9 4 13 18 0 10-13 18-9 4-20-6-6-7z',heartD='M0 15C-26-3-15-20-5-17-1-16 0-12 0-10 0-12 1-16 5-17 15-20 26-3 0 15z';
  const at=(x,y,s,q,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${q}</g>`;
  const svg=(box,q,c='')=>`<svg class="${c}" viewBox="${box}" aria-hidden="true" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${q}</svg>`;
  const ART=[
    f('M-26-32h48v64h-48z',OR)+l('M-16-32v64')+at(5,-5,.7,fl(starD,WH))+l('M-6 20h20'),
    f('M-24 28a24 6 0 1 0 48 0 24 6 0 1 0-48 0z',WH)+at(0,-3,.92,f('M0-34C16-34 20-22 17-12 26-6 22 6 15 6L18 30H-18L-15 6C-22 6-26-6-17-12-20-22-16-34 0-34z',BL)+dot(-6,-14,2.6,K)+dot(6,-14,2.6,K)+l('M-4-7q4 4 8 0')+at(0,15,.38,fl(starD,WH))),
    f('M-29 0a29 29 0 1 0 58 0 29 29 0 1 0-58 0z',YE)+at(0,1,.95,fl(heartD,OR)+l(heartD))+l('M-20-9q4-9 12-12','stroke="#fff" stroke-width="4"'),
    f('M-29-29h58v38l-20 20h-38z',PK)+fl('M29 9h-20v20z',WH)+l('M29 9h-20v20')+at(-4,-5,.85,fl(starD,WH)+l(starD))];
  const item=i=>svg('-36 -38 74 76',mine[i]||deft[i]?`<image href="${(mine[i]||deft[i]).url}" x="-36" y="-38" width="74" height="76"/>`:ART[i]);

  // ---- 玩家自己的圖：只在瀏覽器裡處理，存在這台裝置，不會上傳
  const KINDS=[['0','本子'],['1','立牌'],['2','徽章'],['3','貼紙'],['poster','海報'],['cloth','桌巾']],mine={},deft={};
  const mkc=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
  function shrink(img){ // 縮到 480px 以內、裁掉透明邊；小於 256px 的像素圖銳利放大
    const W=img.naturalWidth||img.width,H=img.naturalHeight||img.height,m=Math.max(W,H);if(!m)throw 0;
    const k=m<256?Math.max(1,Math.floor(480/m)):Math.min(1,480/m),w=Math.max(1,Math.round(W*k)),h=Math.max(1,Math.round(H*k)),[c,x]=mkc(w,h);
    x.imageSmoothingEnabled=m>=256;x.imageSmoothingQuality='high';x.drawImage(img,0,0,w,h);
    const d=x.getImageData(0,0,w,h).data;let a=w,b=h,e=-1,g=-1;for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(d[(j*w+i)*4+3]>10){if(i<a)a=i;if(i>e)e=i;if(j<b)b=j;if(j>g)g=j}
    if(e<0)throw 0;const [o,y]=mkc(e-a+1,g-b+1);y.drawImage(c,-a,-b);return o;
  }
  function sprite(k,raw){ // 做成商品的樣子；座標和 ART 相同，放大 4 倍
    const [c,x]=mkc(296,304);x.scale(4,4);x.translate(36,38);x.imageSmoothingQuality='high';x.lineWidth=3;x.lineJoin=x.lineCap='round';x.strokeStyle=K;
    const cover=(a,b,w,h)=>{const s=Math.max(w/raw.width,h/raw.height);x.drawImage(raw,a+(w-raw.width*s)/2,b+(h-raw.height*s)/2,raw.width*s,raw.height*s)};
    if(k==='0'){x.fillStyle=OR;x.fillRect(-23,-29,48,64);x.save();x.beginPath();x.rect(-26,-32,48,64);x.clip();cover(-26,-32,48,64);x.restore();x.strokeRect(-26,-32,48,64);x.beginPath();x.moveTo(-19,-32);x.lineTo(-19,32);x.stroke()}
    else if(k==='2'){x.fillStyle=OR;x.beginPath();x.arc(3,3,29,0,7);x.fill();x.save();x.beginPath();x.arc(0,0,29,0,7);x.fillStyle=WH;x.fill();x.clip();cover(-29,-29,58,58);x.restore();x.beginPath();x.arc(0,0,29,0,7);x.stroke();x.strokeStyle='#fff';x.lineWidth=4;x.beginPath();x.arc(0,0,22,3.5,4.4);x.stroke()}
    else{ // 立牌和貼紙：沿圖案外形留白邊、加黑框
      const st=k==='1',bw=st?52:56,bh=st?56:58,s=Math.min(bw/raw.width,bh/raw.height),w=raw.width*s,h=raw.height*s,l=-w/2,t=st?26-h:-h/2;
      const ring=(col,r)=>{const [q,y]=mkc(296,304);y.scale(4,4);y.translate(36,38);y.drawImage(raw,l,t,w,h);y.setTransform(1,0,0,1,0,0);y.globalCompositeOperation='source-in';y.fillStyle=col;y.fillRect(0,0,296,304);x.save();x.setTransform(1,0,0,1,0,0);for(let i=0;i<28;i++)x.drawImage(q,Math.cos(i/28*2*Math.PI)*r*4,Math.sin(i/28*2*Math.PI)*r*4);x.restore()};
      if(st){x.fillStyle=WH;x.beginPath();x.ellipse(0,30,24,5.5,0,0,7);x.fill();x.stroke()}
      ring(K,4.6);ring(WH,2.6);x.drawImage(raw,l,t,w,h);
    }
    return c;
  }
  function wear(k,raw){const s=+k>=0?sprite(k,raw):null;mine[k]={raw,sprite:s,url:(s||raw).toDataURL()};if(S)S.setArt(k,mine[k])}
  const load=(src)=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src});
  async function upload(to,file){
    const u=URL.createObjectURL(file);
    try{const raw=shrink(await load(u)),ks=to==='all'?['0','1','2','3','poster']:[to];let kept=true;
      for(const k of ks){wear(k,raw);try{localStorage.setItem('stall-img-'+k,raw.toDataURL('image/webp',.9))}catch{kept=false;try{localStorage.removeItem('stall-img-'+k)}catch{}}}
      tab('img');tip(kept?'換上去了！':'換上去了，但空間不足，下次要再選一次');say('圖片換好了');
    }catch{tip('這個檔案讀不了，換一張試試')}finally{URL.revokeObjectURL(u)}
  }
  // 沒放自己的圖時，用網站的範例圖（samples.js 的「金魚女孩」）
  let fontOk=false;
  function samples(){
    if(!window.SampleArt||deft[0]&&deft.font===fontOk)return;
    try{const A=SampleArt,fit=c=>{const k=480/Math.max(c.width,c.height),[o,x]=mkc(Math.round(c.width*k),Math.round(c.height*k));x.imageSmoothingQuality='high';x.drawImage(c,0,0,o.width,o.height);return shrink(o)},set=(k,c)=>{const raw=fit(c),s=+k>=0?sprite(k,raw):null;deft[k]={raw,sprite:s,url:(s||raw).toDataURL()}};
      set('0',A.cover());set('1',A.stand());set('2',A.badge());const st=A.stickers(),L=(Array.isArray(st)?st:Object.values(st)).map(c=>c&&c.c||c).filter(c=>c instanceof HTMLCanvasElement).slice(0,5).map(c=>sprite('3',fit(c)));
      if(L.length)deft[3]={raw:L[0],sprite:L[0],sprites:L,url:L[0].toDataURL()};else set('3',A.stand());set('poster',A.cardFront(720,960));deft.font=fontOk;
      if(S)Object.keys(deft).forEach(k=>{if(k!=='font'&&!mine[k])S.setArt(k,deft[k])});
    }catch(e){console.warn(e);for(const k in deft)delete deft[k]}
  }
  if(window.SampleArt)Promise.resolve(SampleArt.ready).then(()=>{fontOk=true;if(deft[0])samples()});
  function strip(k){delete mine[k];try{localStorage.removeItem('stall-img-'+k)}catch{}if(S)S.setArt(k,deft[k]||null)}
  KINDS.forEach(([k])=>{const v=store.get('img-'+k,null);if(v)load(v).then(i=>{const [c,x]=mkc(i.naturalWidth,i.naturalHeight);x.drawImage(i,0,0);wear(k,c);if(phase==='prep')main.querySelectorAll('.sg-pick>div').forEach((d,n)=>{if(+k===n)d.querySelector('svg').outerHTML=item(n)})}).catch(()=>{})});

  const heart=svg('-20 -21 42 40',f(heartD,OR,2)),star=svg('-22 -22 46 44',f(starD,YE,2));

  const HAIR=[
    c=>fl('M-30 2Q-34-35 0-35T30 2Q18-14 6-17-10-8-30 2z',c),
    c=>fl('M-30 2Q-34-35 0-35T30 2Q14-6 0-20-12-6-30 2z',c)+f('M-34-30a11 11 0 1 0 22 0 11 11 0 1 0-22 0zM12-30a11 11 0 1 0 22 0 11 11 0 1 0-22 0z',c,0),
    c=>fl('M-30 4L-36-18-24-22-22-38-8-30 2-42 12-30 26-34 26-20 37-14 30 4 18-14 4-10-10-16z',c),
    c=>fl('M-30 2Q-34-36 0-36T30 2L22-8H-22z',c)];
  const BACK=[()=>'',()=>'',()=>'',c=>f('M-33 0Q-36-38 0-38T33 0V42H-33z',c,0)];
  const EXTRA=['','',l('M-20 1a8 8 0 1 0 16 0 8 8 0 1 0-16 0M4 1a8 8 0 1 0 16 0 8 8 0 1 0-16 0M-4 0h8'),f('M-28-22l-2-26 20 14zM28-22l2-26-20 14z',YE,0),fl('M-20 8h40v10q-20 14-40 0z',WH)+l('M-20 8h40v10q-20 14-40 0z')];
  function person(me){
    const h=me?0:rnd(4)|0,hc=me?K:pick([K,'#7a3b1d','#7a3b1d',K,YE,'#8b6df0']),k=me?BL:pick([BL,YE,PK,PA,WH]),x=me?'':pick(EXTRA);
    return svg('-62 -56 128 172',BACK[h](hc)+f('M-50 122Q-54 40 0 40T50 122z',k)+l('M-28 122V88M28 122V88')+(rnd(2)<1?at(0,82,.7,fl(pick([starD,heartD]),k===WH?OR:WH)):'')
      +f('M-29 0a29 29 0 1 0 58 0 29 29 0 1 0-58 0z',SK,0)+HAIR[h](hc)
      +`<g class="ok">${dot(-11,3,3.4,K)+dot(11,3,3.4,K)+l('M-5 15q5 4 10 0')}</g><g class="mad">${l('M-17-5l10 4M17-5l-10 4M-6 18q6-6 12 0')+dot(-11,5,3.2,K)+dot(11,5,3.2,K)}</g><g class="joy">${l('M-17 4q6-8 11 0M6 4q6-8 11 0')+fl('M-8 11h16q-2 12-8 12t-8-12z',OR)+l('M-8 11h16q-2 12-8 12t-8-12z')}</g>`+x);
  }
  // 會場：對面一排攤位和走動的人影
  const shade='#d94712',far='#ff7c4a';
  const hall=()=>svg('0 0 1200 600" preserveAspectRatio="xMidYMax slice',fl('M0 0h1200v600H0z',OR)+`<path d="M0 0h1200v600H0z" fill="url(#pc-dot)" stroke="none"/>`
    +[0,1,2,3,4,5].map(i=>`<g transform="translate(${i*200+16} 250)" stroke="${shade}">${fl('M0 0h168v40H0z',[far,'#ff8f63'][i%2])+l('M0 0h168v40H0zM8 40v130M160 40v130')+fl('M30 176Q26 112 84 112T138 176z',shade)+dot(84,86,24,shade)+fl('M-6 150h180v110H-6z',far)+l('M-6 150h180v110H-6z')+at(40,136,.5,fl('M-20-26h40v54h-40z',shade))+at(124,134,.6,fl(starD,shade))}</g>`).join('')
    +fl('M0 510h1200v90H0z',shade)+[0,1,2,3,4].map(i=>`<g class="walk w${i}">${at(0,440,1.5,dot(0,0,24,'#b93b0c')+fl('M-38 90Q-40 32 0 32T38 90z','#b93b0c'))}</g>`).join(''),'sg-hall');

  // ---- 視窗
  const dg=document.createElement('dialog');dg.className='sg';dg.setAttribute('aria-label','同人展擺攤模擬器');
  dg.innerHTML=`${hall()}<div class="sg-top"><div class="sg-hud"><b class="sg-money">$0</b><span class="sg-love">${heart}<b>0</b></span><div class="sg-clock"><span>10:30</span><i><u></u></i></div><button type="button" class="sg-re" hidden aria-label="換回 3D">3D</button><button type="button" class="sg-snd"></button><button type="button" class="sg-pause" aria-label="暫停">${svg('0 0 24 24',l('M8 5v14M16 5v14','stroke-width="4"'))}</button></div><button type="button" class="sg-x" aria-label="離開遊戲">×</button></div><div class="sg-main"></div><p class="sg-sr" aria-live="polite"></p>`;
  document.body.append(dg);
  const $=q=>dg.querySelector(q),main=$('.sg-main'),say=t=>{$('.sg-sr').textContent=t};
  let S=null,flatOnly=false,tries=0,pool=[]; // S：3D 攤位；tries：這一局重開 3D 的次數
  const FX={w:[1,1,1,1],crowd:1,patience:1,coin:false,exact:0,doll:false,love:.5};
  let fx=FX,phase='',G=null,raf=0,last=0,stock,hot,backTo=null,oldLock='';
  const setPhase=p=>{phase=p;dg.dataset.phase=p};
  const name=()=>store.get('name','')||'我的社團';

  // ---- 排行榜（需要伺服器）
  let board=null; // 目前的前幾名；null 表示沒有伺服器
  async function api(opt){
    const r=await fetch('api/scores',{signal:AbortSignal.timeout(5000),...opt}),j=await r.json();
    if(!j||!Array.isArray(j.top))throw new Error(j&&j.error||'');return j;
  }
  function askBoard(){if(/^http/.test(location.protocol))api().then(j=>{board=j.top},()=>{board=null})}
  const money=n=>(n<0?'−$':'$')+Math.abs(n);
  function ranks(top,me){ // 名字是玩家打的字，一律用 textContent 放進去
    const ol=document.createElement('ol');
    const row=(n,s,on)=>{const li=document.createElement('li');[n,s.name,money(s.net)].forEach(t=>{const e=document.createElement('span');e.textContent=t;li.append(e)});if(on)li.className='me';ol.append(li)};
    top.forEach((s,i)=>row(i+1,s,me&&s._id===me.id));
    if(me&&me.rank>top.length)row(me.rank,me,true);
    return ol;
  }
  function rankBox(){
    const el=$('.sg-rank');if(!el||!board)return;
    el.hidden=false;el.innerHTML=`<h3>排行榜</h3><div class="ask"><input maxlength="8" autocomplete="off" spellcheck="false" placeholder="你的名字" aria-label="排行榜上的名字"><button type="button" data-rank>留下成績</button></div><p class="msg" role="status"></p>`;
    const n=el.querySelector('input');n.value=store.get('name','');
    n.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();el.querySelector('[data-rank]').click()}};
    if(board.length)el.append(ranks(board));else el.querySelector('.msg').textContent='還沒有人留下成績，來當第一個！';
  }
  async function sendScore(b){
    const el=b.closest('.sg-rank'),n=el.querySelector('input'),msg=el.querySelector('.msg'),who=n.value.trim();
    if(!who){msg.textContent='先填名字';return n.focus()}
    const net=G.money-G.cost;b.disabled=true;msg.textContent='';
    try{
      const j=await api({method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:who,money:G.money,cost:G.cost,sold:G.sold,made:G.made,love:G.love})});
      board=j.top;if(!el.isConnected)return;
      el.querySelector('.ask').remove();const ol=el.querySelector('ol');if(ol)ol.remove();
      msg.textContent=`你是第 ${j.rank} 名`;el.append(ranks(j.top,{id:j.id,rank:j.rank,name:who,net}));
      $('[data-again]').focus({preventScroll:true});
    }catch(e){b.disabled=false;b.focus();msg.textContent='沒有存成功，請確認伺服器還開著，再按一次'}
  }

  // ---- 1. 備貨
  function prep(){
    askBoard();stop();flatOnly=false;tries=0;flag();setPhase('prep');G=null;fx=FX;hot=rnd(4)|0;if(S)S.view('idle',70,60);stock=GOODS.map(g=>g.def);
    main.innerHTML=`<div class="sg-card sg-prep"><label class="sg-sign"><input id="sg-name" maxlength="8" autocomplete="off" spellcheck="false" placeholder="我的社團" aria-label="社團名稱，可以改"></label><h2>同人展擺攤模擬器</h2><p>先備貨，開攤後點客人要的商品。</p><div class="sg-pick">${GOODS.map((g,i)=>`<div class="${i===hot?'hot':''}">${i===hot?'<em>今日熱門</em>':''}${item(i)}<b>${g.n}</b><small><i>成本 ${g.cost}</i> <i>賣 ${g.price}</i></small><span><button type="button" data-a="-1" data-i="${i}" aria-label="${g.n}減少">−</button><output></output><button type="button" data-a="1" data-i="${i}" aria-label="${g.n}增加">＋</button></span></div>`).join('')}</div><div class="sg-bud"><span></span><i><u></u></i></div><button type="button" class="sg-go">${can3d()?'去佈置攤位':'開攤！'}</button></div>`;
    const n=$('#sg-name');n.value=store.get('name','');n.oninput=()=>store.set('name',n.value.trim());
    n.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)n.blur()};
    budget();
  }
  const cost=()=>sum(stock.map((n,i)=>n*GOODS[i].cost));
  function budget(){
    const c=cost();main.querySelectorAll('output').forEach((o,i)=>{o.textContent=stock[i]});
    main.querySelectorAll('[data-a]').forEach(b=>{const g=GOODS[b.dataset.i];b.disabled=b.dataset.a<0?stock[b.dataset.i]<=0:c+g.step*g.cost>BUDGET});
    $('.sg-bud span').textContent=`預算剩 $${BUDGET-c}`;$('.sg-bud u').style.width=c/BUDGET*100+'%';$('.sg-go').disabled=!c;
  }

  // ---- 2. 佈置攤位（3D）
  const DI={ // 小物的圖示
    shelf:f('M-30-8h60v9h-60zM-26 1h9v27h-9zM17 1h9v27h-9z',PA)+at(0,-20,.5,f(starD,YE)),
    poster:f('M-22-34h44v58h-44z',PK)+at(0,-8,.8,f(starD,YE,2))+l('M-14 34h28M0 24v10'),
    price:f('M-28-18h56v40h-56z',WH)+l('M-17-6h8M-2-6h18M-17 8h8M-2 8h18'),
    coin:f('M-30-2h60v26h-60z',BL)+f('M-20-10a10 10 0 1 0 20 0 10 10 0 1 0-20 0zM2-12a10 10 0 1 0 20 0 10 10 0 1 0-20 0z',YE,2),
    doll:f('M-21-24a8 8 0 1 0 16 0 8 8 0 1 0-16 0M5-24a8 8 0 1 0 16 0 8 8 0 1 0-16 0',PK,0)+f('M-22-6a22 20 0 1 0 44 0 22 20 0 1 0-44 0z',PK)+f('M-16 13h32q6 18-2 18h-28q-8 0-2-18z',PK)+dot(-7,-6,2.8,K)+dot(7,-6,2.8,K)};
  const can3d=()=>!flatOnly&&!!window.Stall3D&&!!window.THREE&&store.get('mode','')!=='flat';
  function make3d(){
    if(S)return true;if(!can3d())return false;
    pool=[...Array(8)].map(()=>person());let saved=null;try{saved=JSON.parse(store.get('booth','null'))}catch{}
    try{S=Stall3D.create({host:dg,art:ART.map(a=>svg('-36 -38 74 76',a)),name,calm,saved,force:store.get('mode','')==='3d',
      label:id=>/^g\d$/.test(id)?GOODS[id[1]].n:S.deco.find(d=>d.id===id).n,say,tap:give,change:booth,frame:follow,fail:go2d,lost})}catch(e){console.warn(e);S=null}
    if(!S){flatOnly=true;dg.querySelectorAll('.sg-3d').forEach(e=>e.remove());return false}
    dg.classList.add('d3');Object.entries({...deft,...mine}).forEach(([k,a])=>{if(k!=='font')S.setArt(k,a)});S.start();return true;
  }
  const drop3d=()=>{if(S){S.dispose();S=null}dg.classList.remove('d3')};
  // 平面版時，上方多一顆「3D」按鈕可以換回來
  function flag(){$('.sg-re').hidden=!flatOnly||!window.THREE||!window.Stall3D||store.get('mode','')==='flat'}
  function go2d(){flatOnly=true;drop3d();main.inert=false;const z=$('.sg-slots');if(z){z.removeAttribute('style');z._x=null}if(phase==='setup'){start();pause(true)}else if(phase==='prep')$('.sg-go').textContent='開攤！';flag()}
  function lost(){ // 瀏覽器收回了 3D 繪圖資源（例如顯示卡重開、開太多分頁）：等一下重新建一次，不要直接變平面
    drop3d();if(++tries>3)return go2d();
    pause(true);main.inert=true;const p=phase,g=G;setTimeout(()=>{main.inert=false;if(!dg.open||closing||S||phase!==p||G!==g)return;revive()||go2d()},400);
  }
  function revive(){ // 重建 3D，接著原本的進度
    if(!make3d()){flag();return false}
    if(phase==='setup')setup();
    else if(phase==='play'){S.hot(hot);S.stock(stock,true);S.sign();fx=S.effects();slotKey='';seat();G.slots.forEach((c,s)=>{if(c){c.in=false;c.el.classList.remove('in');S.guest(s)}})}
    else S.view('idle',70,60);
    flag();return true;
  }
  function setup(){
    if(!make3d())return start();
    setPhase('setup');S.hot(hot);S.stock(stock,true);S.sign();
    main.innerHTML=`<div class="sg-set"><p class="sg-tip"></p><div class="sg-dulls" aria-hidden="true"></div><div class="sg-panel"><div class="sg-tabs" role="group" aria-label="切換"><button type="button" data-tab="deco">小物</button><button type="button" data-tab="img">我的圖</button></div><input type="file" accept="image/*" hidden><div class="sg-cloth" role="group" aria-label="桌巾">${S.cloths.map((c,i)=>`<button type="button" data-cloth="${i}" class="k${i}" aria-label="${c[0]}桌巾"></button>`).join('')}</div><div class="sg-tray"></div><div class="sg-act"><button type="button" data-flip aria-label="從另一面看">${svg('0 0 24 24',l('M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5'))}</button><button type="button" class="sg-go">開攤！</button></div></div></div>`;
    $('.sg-panel input').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)upload(aim,f)};
    tab('deco');S.view('setup',innerWidth<=640||innerHeight<=520?64:84,$('.sg-panel').offsetHeight+14);$('.sg-set .sg-go').focus({preventScroll:true});
  }
  let aim='0';
  function tab(t){ // 小物：加減數量；我的圖：每種東西各選一張
    const b=$('.sg-tray');if(!b)return;b.className='sg-tray t-'+t;main.querySelectorAll('[data-tab]').forEach(e=>e.setAttribute('aria-pressed',e.dataset.tab===t));
    b.innerHTML=t==='deco'?S.deco.map(d=>`<div><button type="button" data-deco="${d.id}">${svg('-36 -38 74 76',DI[d.id])}<b>${d.n}</b><small>${d.fx}</small></button><button type="button" class="rm" data-take="${d.id}" aria-label="收起一個${d.n}"></button></div>`).join('')
      :KINDS.concat([['all','全部']]).map(([k,n])=>`<div><button type="button" data-img="${k}" aria-pressed="${!!mine[k]}" aria-label="選${n}的圖">${mine[k]?`<img src="${mine[k].url}" alt="">`:svg('-36 -38 74 76',+k>=0?`<g opacity=".3">${deft[k]?`<image href="${deft[k].url}" x="-36" y="-38" width="74" height="76"/>`:ART[k]}</g>`+PLUS:k==='poster'?`<g opacity=".3">${DI.poster}</g>`+PLUS:k==='cloth'?`<g opacity=".3">${f('M-30-20h60v14h-60zM-30-6h60v32h-60z',BL)}</g>`+PLUS:PLUS)}<b>${n}</b></button>${mine[k]?`<button type="button" class="rm" data-strip="${k}" aria-label="拿掉${n}的圖">×</button>`:''}</div>`).join('');
    const e=$('.sg-tip');clearTimeout(tipT);e.classList.remove('no');e.dataset.t=e.textContent=t==='deco'?'拖曳換位置，拖出桌子就收起來':'選自己的圖，只會存在這台裝置';booth();
  }
  const PLUS=l('M0-14v28M-14 0h28','stroke-width="6"');
  function booth(){ // 佈置有變動：存起來、更新按鈕
    if(!S||phase!=='setup')return;store.set('booth',JSON.stringify(S.save()));
    main.querySelectorAll('[data-deco]').forEach(b=>{const id=b.dataset.deco,n=S.count(id),r=b.nextElementSibling;b.classList.toggle('on',n>0);b.classList.toggle('dull',S.dull(id));b.setAttribute('aria-label',`放一個${b.querySelector('b').textContent}，桌上有 ${n} 個`);r.hidden=!n;r.textContent='−';b.dataset.n=n>1?'×'+n:''});
    main.querySelectorAll('[data-cloth]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.cloth===S.cloth()));
  }
  let tipT=0;const tip=t=>{const e=$('.sg-tip');if(!e)return;e.dataset.t=e.dataset.t||e.textContent;e.textContent=t;e.classList.add('no');clearTimeout(tipT);tipT=setTimeout(()=>{e.textContent=e.dataset.t;e.classList.remove('no')},1600)};
  let slotKey='';
  function follow(){ // 每一格：讓「被擋住」標籤和對話框跟著 3D 位置
    if(phase==='setup'){
      const box=$('.sg-dulls'),h=S.hidden(),m=main.getBoundingClientRect(),d=dg.getBoundingClientRect();if(!box)return;
      while(box.children.length<h.length){const e=document.createElement('span');e.textContent='被擋住';box.append(e)}while(box.children.length>h.length)box.lastChild.remove();
      h.forEach((p,i)=>{box.children[i].style.transform=`translate(-50%,-100%) translate(${p.x}px,${p.y-(m.top-d.top)}px)`});
    }else if(phase==='play'){
      const s=$('.sg-slots'),b=$('.sg-booth');if(!s||!b)return;const h=S.heads(),r=b.getBoundingClientRect(),y=r.bottom-dg.getBoundingClientRect().top-h.y,k=Math.round(h.gap)+'/'+Math.round(y);
      if(k!==slotKey){slotKey=k;s.style.width=Math.min(r.width-8,Math.max(h.gap*3,innerHeight<=520?560:0))+'px';s.style.bottom=y+'px'}const x=Math.round(h.x);if(s._x!==x){s._x=x;s.style.left=x+'px'}
    }
  }

  // ---- 3. 開攤
  function start(){
    fx=S?S.effects():FX;slotKey='';
    G={t:0,next:.5,money:0,cost:cost(),love:0,sold:0,lost:0,made:sum(stock),slots:Array(SLOTS).fill(null),gift:18+rnd(18),paused:false};
    setPhase('play');
    main.innerHTML=`<div class="sg-booth"><div class="sg-name"><span></span></div><div class="sg-slots">${'<div class="sg-slot"></div>'.repeat(SLOTS)}</div><div class="sg-table">${GOODS.map((g,i)=>`<button type="button" data-g="${i}">${item(i)}<b>${g.n}</b><span class="pr">$${g.price}</span><span class="qty"></span></button>`).join('')}</div></div><div class="sg-hold" hidden><button type="button" class="sg-go">繼續</button></div>`;
    $('.sg-name span').textContent=name();shelf();hud();
    if(S){G.next=1.1;seat()}flag();
    Snd.start();last=performance.now();raf=requestAnimationFrame(loop);main.querySelector('[data-g]').focus({preventScroll:true});
  }
  const seat=()=>{const h=dg.clientHeight,b=$('.sg-table').offsetHeight;S.view('play',66+Math.min(200,(h-b-66)*(innerWidth<=640?.36:.26)),b+4)};
  const Snd=window.StallSound||{on:false,play(){},start(){},stop(){},set(){}};
  function sound(on){Snd.set(on);store.set('sound',on?'1':'0');const b=$('.sg-snd');b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',on?'關掉會場聲音':'打開會場聲音');b.innerHTML=svg('0 0 24 24',f('M4 9h4l5-4v14l-5-4H4z',YE,0)+(on?l('M16 9q2 3 0 6M19 6q4 6 0 12'):l('M17 9l5 6M22 9l-5 6')))}
  sound(store.get('sound','1')==='1');
  function stop(){Snd.stop();cancelAnimationFrame(raf);raf=0}
  function shelf(){main.querySelectorAll('[data-g]').forEach((b,i)=>{b.querySelector('.qty').textContent=stock[i]?'×'+stock[i]:'完售';b.classList.toggle('out',!stock[i]);b.setAttribute('aria-label',`${GOODS[i].n}，剩 ${stock[i]}`)});if(S)S.stock(stock)}
  function hud(){$('.sg-money').textContent='$'+G.money;$('.sg-love b').textContent=G.love}
  // 還沒被眼前客人訂走的數量
  const free=()=>stock.map((n,i)=>n-sum(G.slots.map(c=>c&&c.state==='order'?c.want.filter(w=>w.i===i&&!w.ok).length:0)));
  function roll(w){let r=rnd(sum(w));for(let i=0;i<w.length;i++)if((r-=w[i])<0)return i;return w.length-1}

  function arrive(){
    const s=G.slots.findIndex(c=>!c);if(s<0)return;
    const left=free(),w=GOODS.map((g,i)=>g.w*(i===hot?2.5:1)*fx.w[i]),c={s,want:[],state:'order',max:Math.max(8.5,14-G.t/11)*fx.patience};c.p=c.max;
    if(G.t>G.gift&&G.slots.some(Boolean)){G.gift=1e9;c.state='gift'}
    else{
      if(!sum(left))return;
      const a=roll(w);
      if(!left[a]&&!stock[a]&&rnd(1)<.5){c.state='miss';c.i=a;c.p=c.max=1.8;G.lost++}
      else for(let n=1+(rnd(1)<.5)+(rnd(1)<.2+G.t/200);n--;){const ww=w.map((x,i)=>left[i]>0?x:0);if(!sum(ww))break;const i=roll(ww);left[i]--;c.want.push({i,ok:false})}
      c.haggle=c.state==='order'&&G.t>8&&!fx.doll&&rnd(1)<.13;
    }
    const k=(G.k=(G.k||0)+1)%8,who=S?pool[k]:person();
    G.slots[s]=c;const box=main.querySelectorAll('.sg-slot')[s];
    c.el=document.createElement('div');c.el.className='sg-c';c.el.innerHTML=`<div class="sg-b"><div class="in"></div><i class="pt"><u></u></i></div><div class="who">${who}</div>`;box.replaceChildren(c.el);if(S)S.guest(s,k);
    c.bar=c.el.querySelector('u');draw(c);
    if(!calm())c.el.animate([{transform:`translateX(${[-1,0,1][s]*60}%) translateY(30%)`,opacity:0},{transform:'translateY(-4%)',opacity:1,offset:.7},{transform:'none'}],{duration:420,easing:'ease-out'});
  }
  const total=c=>sum(c.want.map(w=>GOODS[w.i].price));
  function draw(c){
    const b=c.el.querySelector('.in');c.el.dataset.s=c.state;
    if(c.state==='order'){b.innerHTML=`<div class="it">${c.want.map(w=>`<span data-i="${w.i}" class="${w.ok?'ok':''}">${item(w.i)}</span>`).join('')}</div>`;if(!c.want.some(w=>w.ok))say('客人想要：'+c.want.map(w=>GOODS[w.i].n).join('、'))}
    if(c.state==='change'){b.innerHTML=`<p>共 $${c.due}<br> <b>收 $${c.bill}</b></p><div class="bt" role="group" aria-label="要找多少">${c.opt.map(o=>`<button type="button" data-c="${c.s}" data-v="${o}">找 ${o}</button>`).join('')}</div>`;say(`共 ${c.due} 元，收 ${c.bill} 元，要找多少？`)}
    if(c.state==='haggle'){b.innerHTML=`<p><b>算便宜一點？</b></p><div class="bt"><button type="button" data-c="${c.s}" data-v="no">不殺價</button><button type="button" data-c="${c.s}" data-v="yes">打 8 折</button></div>`;say('客人想殺價')}
    if(c.state==='gift'){b.innerHTML=`<p><b>親友送飲料！</b></p><div class="bt"><button type="button" data-c="${c.s}" data-v="gift">收下</button></div>`;say('親友來送飲料')}
    if(c.state==='miss')b.innerHTML=`<div class="it"><span class="no">${item(c.i)}</span></div><p><b>沒有了嗎…</b></p>`;
    if(c.state==='bye')b.innerHTML=`<p><b>${c.word}</b></p>`;
  }
  const shake=e=>calm()||e.animate([0,-7,7,-5,5,0].map(x=>({translate:x+'px'})),{duration:300});

  // 3D 的客人要先走到攤位前，才會開口、開始等
  const here=c=>!S||S.here(c.s);
  function give(i){
    if(phase!=='play'||G.paused)return;const btn=main.querySelectorAll('[data-g]')[i];
    const c=G.slots.filter(c=>c&&c.state==='order'&&here(c)&&c.want.some(w=>w.i===i&&!w.ok)).sort((a,b)=>a.p-b.p)[0];
    if(!c||!stock[i]){shake(btn);if(stock[i])G.slots.forEach(c=>{if(c&&c.state==='order')c.p-=.8});return}
    const w=c.want.find(w=>w.i===i&&!w.ok);w.ok=true;stock[i]--;shelf();
    fly(btn.querySelector('svg'),c,i);Snd.play('take');
    if(c.want.every(w=>w.ok)){c.due=total(c);if(c.haggle)c.state='haggle';else pay(c)}
    if(c.state!=='bye')draw(c);
  }
  function fly(a,c,i){
    if(S)return S.serve(i,c.s);if(calm())return;const r=a.getBoundingClientRect(),w=c.el.querySelector('.who').getBoundingClientRect(),q=w,e=a.cloneNode(true);
    e.classList.add('sg-fly');e.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;dg.append(e);
    const x=q.left+q.width/2-r.left-r.width/2,y=q.top+q.height*.65-r.top-r.height/2;
    e.animate([{transform:'none'},{transform:`translate(${x*.6}px,${y-50}px) rotate(-14deg) scale(1.1)`,offset:.55},{transform:`translate(${x}px,${y}px) scale(.4)`,opacity:.6}],{duration:340,easing:'ease-out'}).onfinish=()=>e.remove();
  }
  function pay(c){
    const bill=[100,500,1000].find(b=>b>c.due);
    if(!bill||rnd(1)>.42-fx.exact)return done(c);
    const ok=bill-c.due,o=new Set([ok]);while(o.size<(fx.coin?2:3)){const v=ok+pick([-100,-50,-20,-10,10,20,50,100]);if(v>0&&v<bill)o.add(v)}
    c.bill=bill;c.opt=[...o].sort((a,b)=>a-b);c.state='change';c.p=Math.max(c.p,c.max*.45);
  }
  function done(c){
    G.money+=c.due;G.sold+=c.want.length;const good=c.p/c.max>fx.love;if(good)G.love++;hud();
    Snd.play('coin');if(S)S.pay(c.s);pop(c,'+$'+c.due,good);bye(c,good?'謝謝！':'拿到了！','joy');
  }
  function pop(c,t,h){const e=document.createElement('div');e.className='sg-plus';e.innerHTML=(h?heart:'')+t;c.el.append(e);if(!calm())e.animate([{transform:'translate(-50%,20px) scale(.5)',opacity:0},{transform:'translate(-50%,-10px) scale(1.15)',opacity:1,offset:.35},{transform:'translate(-50%,-50px)',opacity:0}],{duration:1000,fill:'forwards'})}
  function bye(c,word,mood){c.word=word;c.state='bye';c.p=.9;if(mood==='mad')Snd.play('sigh');c.el.classList.add(mood);draw(c)}
  function answer(b){
    const c=G&&G.slots[b.dataset.c],v=b.dataset.v;if(!c||G.paused)return;
    if(v==='gift'){G.slots.forEach(o=>{if(o&&['order','change','haggle'].includes(o.state))o.p=o.max});G.love++;hud();pop(c,'耐心回滿',true);return bye(c,'加油！','joy')}
    if(v==='no'||v==='yes'){if(v==='yes')c.due=Math.round(c.due*.08)*10;pay(c);if(c.state!=='bye')draw(c);return}
    if(+v===c.bill-c.due)return done(c);
    b.disabled=true;shake(c.el);c.p-=c.max*.25;
  }
  function loop(t){
    raf=requestAnimationFrame(loop);const dt=Math.min(.05,Math.max(0,(t-last)/1000));last=t;if(G.paused)return;
    G.t+=dt;
    G.slots.forEach((c,s)=>{
      if(!c)return;if(!here(c))return;if(!c.in){c.in=true;c.el.classList.add('in');if(c.state==='gift')Snd.play('gift')}c.p-=dt*(c.state==='change'||c.state==='haggle'?.7:1);const k=Math.max(0,c.p/c.max);
      if(c.state!=='bye'){c.bar.style.transform=`scaleX(${k})`;c.el.classList.toggle('mad',k<.35||c.state==='miss')}
      if(S){const l=c.el.classList;S.mood(s,l.contains('joy')?'joy':l.contains('mad')?'mad':'ok')}
      if(c.p>0)return;
      if(c.state==='bye'||c.state==='miss'){
        G.slots[s]=null;if(S)S.leave(s);const e=c.el;if(calm())e.remove();else e.animate([{opacity:1},{transform:`translateX(${s<1?-70:70}%)`,opacity:0}],{duration:260,easing:'ease-in',fill:'forwards'}).onfinish=()=>e.remove();
      }else{ // 等太久：商品放回桌上
        c.want.forEach(w=>{if(w.ok)stock[w.i]++});shelf();if(c.state!=='gift')G.lost++;bye(c,c.state==='gift'?'先走囉':'算了…',c.state==='gift'?'ok':'mad');
      }
    });
    if((G.next-=dt)<=0){arrive();G.next=Math.max(.85,2.3-G.t/32)*(.75+rnd(.5))*fx.crowd}
    if(!G.slots.some(Boolean)&&G.t>1&&sum(stock))G.next=Math.min(G.next,.35);
    const m=630+Math.min(1,G.t/DAY)*330;$('.sg-clock span').textContent=`${m/60|0}:${String(m%60|0).padStart(2,'0')}`;
    $('.sg-clock u').style.transform=`scaleX(${Math.max(0,1-G.t/DAY)})`;$('.sg-clock').classList.toggle('end',G.t>DAY-10);
    if(!sum(stock)&&!G.slots.some(Boolean)||G.t>=DAY)finish();
  }
  function pause(on){if(phase!=='play'||G.paused===on)return;G.paused=on;on?Snd.stop():Snd.start();$('.sg-hold').hidden=!on;$('.sg-booth').inert=on;last=performance.now();(on?$('.sg-hold button'):$('[data-g]')).focus({preventScroll:true})}

  // ---- 4. 結算
  function finish(){
    stop();
    // 時間到時手上還沒結完帳的商品，算回庫存
    G.slots.forEach(c=>{if(c&&c.state!=='bye')c.want.forEach(w=>{if(w.ok)stock[w.i]++})});
    setPhase('end');const net=G.money-G.cost,left=sum(stock),best=store.get('best',null),rec=best===null||net>+best;if(rec)store.set('best',net);
    const all=!left,title=all?'完售傳說':net>=1500?'人氣社團':net>0?'順利回本':'庫存戰士';
    main.innerHTML=`<div class="sg-card sg-end">${all?'<div class="stamp">完售</div>':''}<div class="sg-sign"><span></span></div><h2>${title}</h2><p class="net"><small>${net<0?'虧了':'淨賺'}</small>$${Math.abs(net)}</p><dl><div><dt>營收</dt><dd>$${G.money}</dd></div><div><dt>印刷成本</dt><dd>$${G.cost}</dd></div><div><dt>賣出</dt><dd>${G.sold} / ${G.made}</dd></div><div><dt>好評</dt><dd>${heart}${G.love}</dd></div></dl>${left?`<div class="left"><span>帶回家</span>${stock.map((n,i)=>n?`<span>${item(i)}×${n}</span>`:'').join('')}</div>`:''}<p class="best">${rec?star+'新紀錄！':'最佳紀錄 $'+best}</p><div class="sg-rank" hidden></div><div class="btnrow"><button type="button" class="sg-go" data-again>再擺一次</button><button type="button" class="sg-out">回到網站</button></div></div>`;
    rankBox();$('.sg-sign span').textContent=name();say(`${title}，${net<0?'虧了':'淨賺'} ${Math.abs(net)} 元`);
    if(!calm())main.firstElementChild.animate([{transform:'translateY(40px) rotate(-3deg) scale(.9)',opacity:0},{transform:'rotate(1deg) scale(1.02)',opacity:1,offset:.7},{transform:'none'}],{duration:480,easing:'ease-out'});
    // 避免最後一刻連點商品時誤按按鈕
    const bs=main.querySelectorAll('button');bs.forEach(b=>{b.disabled=true});setTimeout(()=>{bs.forEach(b=>{b.disabled=false});if(phase==='end'&&dg.open)$('[data-again]').focus({preventScroll:true})},600);
  }

  // ---- 進場、離場：從招牌的位置展開，離開時縮回去
  let origin='50% 50%',closing=false;
  const iris=r=>({clipPath:`circle(${r} at ${origin})`});
  function open(key){
    if(dg.open)return;backTo=key;const r=key.getBoundingClientRect();origin=`${r.left+r.width/2}px ${r.top+r.height/2}px`;
    const h=document.documentElement;oldLock=h.style.overflow;h.style.overflow='hidden';
    samples();prep();dg.showModal();$('.sg-go').focus({preventScroll:true});
    if(!calm())dg.animate([iris('0px'),iris('150vmax')],{duration:620,easing:'cubic-bezier(.6,0,.3,1)'});
  }
  function shut(now){
    if(!dg.open||closing)return;stop();if(G)G.paused=true;
    const end=()=>{closing=false;dg.close();drop3d();document.documentElement.style.overflow=now?'':oldLock;main.textContent='';if(!now&&backTo&&backTo.isConnected)backTo.focus({preventScroll:true})};
    if(now||calm())return end();
    closing=true;const a=dg.animate([iris('150vmax'),iris('0px')],{duration:420,easing:'cubic-bezier(.6,0,.3,1)',fill:'forwards'});a.onfinish=()=>{end();a.cancel()};
  }
  dg.addEventListener('cancel',e=>{e.preventDefault();shut()});
  dg.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b||closing)return;const d=b.dataset;
    if(b.matches('.sg-x,.sg-out'))return shut();
    if(b.matches('.sg-pause'))return pause(!G.paused);
    if(b.matches('.sg-re')){pause(true);flatOnly=false;tries=0;if(!revive())shake(b);return}
    if(b.matches('.sg-snd'))return sound(!Snd.on);
    if(d.a){stock[d.i]=Math.max(0,stock[d.i]+d.a*GOODS[d.i].step);return budget()}
    if(d.g)return give(+d.g);
    if(d.cloth){S.setCloth(+d.cloth);return booth()}
    if(d.deco){if(!S.add(d.deco)){shake(b);const t=d.deco==='shelf'?'沒有地方放展示架了':'桌上滿了，先收掉一樣東西';say(t);tip(t)}return booth()}
    if(d.take){S.take(d.take);return booth()}
    if(d.tab)return tab(d.tab);
    if(d.img){aim=d.img;return $('.sg-panel input').click()}
    if(d.strip){strip(d.strip);return tab('img')}
    if('flip' in d)return S.flip();
    if(d.v)return answer(b);
    if('rank' in d)return sendScore(b);
    if('again' in d)return prep();
    if(b.matches('.sg-hold button'))return pause(false);
    if(b.matches('.sg-go'))phase==='prep'?setup():start();
  });
  dg.addEventListener('keydown',e=>{if(phase==='play'&&!e.repeat&&e.key>='1'&&e.key<='4'&&e.key.length===1)give(e.key-1)});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(true)});
  addEventListener('hashchange',()=>shut(true));

  // ---- 入口：把插圖裡的「我的社團」變成可以點的招牌
  document.querySelectorAll('[data-art="x_doujin"] svg').forEach(s=>{
    const t=[...s.querySelectorAll('text')].find(t=>t.textContent==='我的社團');if(!t)return;
    const g=document.createElementNS(s.namespaceURI,'g'),r=document.createElementNS(s.namespaceURI,'rect');
    Object.entries({class:'stall-key',role:'button',tabindex:0,'aria-label':'我的社團'}).forEach(([k,v])=>g.setAttribute(k,v));
    // 透明的點擊範圍比招牌大一圈，手機比較好點
    Object.entries({x:90,y:2,width:180,height:50,fill:'transparent',stroke:'none'}).forEach(([k,v])=>r.setAttribute(k,v));
    s.setAttribute('role','group');t.replaceWith(g);g.append(r,t);
  });
  const key=e=>e.target instanceof Element&&e.target.closest('.stall-key,.play-go'); // .play-go：首頁和導覽列的遊戲按鈕
  // 用 capture 先攔下來，才不會同時觸發圖卡放大
  document.addEventListener('click',e=>{const k=key(e);if(k&&!dg.open){e.stopPropagation();e.preventDefault();open(k)}},true);
  document.addEventListener('keydown',e=>{const k=key(e);if(k&&(e.key==='Enter'||e.key===' ')){e.stopPropagation();e.preventDefault();open(k)}},true);
})();
