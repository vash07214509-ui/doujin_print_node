// 測試頁的操作介面：三步驟分頁、商品條、目前規格、上傳縮圖、拖曳放圖、光源小視窗。
// 只負責介面；3D 和印刷設定的邏輯都在 index.html，靠原本的 id 和 data-* 運作。
(function(){
  const $=id=>document.getElementById(id),val=id=>$(id).textContent;
  const on=(p,a)=>{const b=document.querySelector(`#view-${p} [data-${a}][aria-pressed="true"]`);return b?b.querySelector('.tl')?.textContent||b.textContent:''};
  const raw=(p,a)=>document.querySelector(`#view-${p} [data-${a}][aria-pressed="true"]`)?.getAttribute('data-'+a)||'';
  const V={
    a:{page:'acrylic',kind:()=>raw('acrylic','k'),view:()=>'3d',sum:()=>[on('acrylic','k'),`高 ${val('hv')} cm`,`厚 ${val('tv')} mm`,raw('acrylic','k')==='sand'?on('acrylic','sl'):on('acrylic','p')+'印刷']},
    p:{page:'paper',kind:()=>raw('paper','pp'),view:()=>raw('paper','v'),sum:()=>{const k=raw('paper','pp');
      return k==='book'?['本子',on('paper','sz'),`${val('nv')} 頁`,on('paper','bd'),on('paper','gl')]:k==='sticker'?['貼紙',`${val('ssv')} cm`,`白邊 ${val('sbv')} mm`,on('paper','sm')]:[on('paper','cs'),on('paper','co'),on('paper','cp'),on('paper','sm')]}},
    b:{page:'badge',kind:()=>raw('badge','bsh'),view:()=>raw('badge','bv'),sum:()=>[on('badge','bsh')+'徽章',on('badge','bs'),on('badge','bf'),on('badge','bb')]}
  };
  const tools=[...document.querySelectorAll('.tool[data-tool]')];

  function sync(){
    tools.forEach(t=>{const v=V[t.dataset.tool],k=v.kind(),w=v.view();
      t.querySelectorAll('[data-when]').forEach(e=>{e.hidden=!e.dataset.when.split(' ').includes(k)});
      t.querySelectorAll('[data-view]').forEach(e=>{e.hidden=e.dataset.view!==w});
      t.querySelectorAll('input[type=range]').forEach(r=>r.style.setProperty('--p',(r.value-r.min)/(r.max-r.min)*100+'%'));
      const c=$(t.dataset.tool+'-chip'),s=v.sum().filter(Boolean),key=s.join('|');
      if(c.dataset.s!==key){c.dataset.s=key;c.replaceChildren(...s.map((x,i)=>{const e=document.createElement(i?'span':'b');e.textContent=x;return e}))}
    });
    const col=document.querySelector('#sw [aria-pressed="true"]');$('a-cn').textContent=col?col.title:'自訂';
  }
  // 原本的程式先更新數值，下一格畫面再讀，所以不用改動它
  let q=0;const later=()=>{if(!q)q=requestAnimationFrame(()=>{q=0;sync()})};
  ['click','input','change'].forEach(n=>document.addEventListener(n,later));
  addEventListener('hashchange',later);sync();later();

  // 上傳後顯示縮圖和檔名
  const clearUp=u=>{const i=u.querySelector('.ic');if(i.dataset.url){URL.revokeObjectURL(i.dataset.url);delete i.dataset.url}i.style.backgroundImage='';u.classList.remove('has');const s=u.querySelector('.fn');if(s)s.remove();u.querySelector('input').value=''};
  function showUp(inp){const u=inp.closest('.up'),fs=inp.files;if(!u||!fs.length)return;
    const i=u.querySelector('.ic');if(i.dataset.url)URL.revokeObjectURL(i.dataset.url);
    i.dataset.url=URL.createObjectURL(fs[0]);i.style.backgroundImage=`url(${i.dataset.url})`;u.classList.add('has');
    let s=u.querySelector('.fn');if(!s){s=document.createElement('span');s.className='ts fn';u.append(s)}
    s.textContent=fs.length>1?`已放 ${fs.length} 張，點一下可更換`:'已放好，點一下可更換'}

  tools.forEach(t=>{
    const tabs=[...t.querySelectorAll('[role=tab]')],panes=[...t.querySelectorAll('.pane')];
    const go=(i,focus)=>{tabs.forEach((b,j)=>{b.setAttribute('aria-selected',j===i);b.tabIndex=j===i?0:-1;panes[j].hidden=j!==i});panes[i].querySelector('.pb').scrollTop=0;if(focus)tabs[i].focus({preventScroll:true});
      // 手機版：設定往下捲過頭時，換步驟就回到那一步的開頭
      const sd=t.querySelector('.side'),st=t.querySelector('.stage');if(innerWidth<=860){const d=sd.getBoundingClientRect().top-st.getBoundingClientRect().bottom;if(d<0)scrollBy(0,d)}};
    tabs.forEach((b,i)=>{b.onclick=()=>go(i);
      b.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d)return;e.preventDefault();e.stopPropagation();go((i+d+3)%3,true)}});
    t.querySelectorAll('[data-next]').forEach(b=>b.onclick=()=>go(b.dataset.next-1,true));
    t.querySelectorAll('[data-proof]').forEach(b=>b.onclick=e=>{e.preventDefault();$(b.dataset.proof).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})});
    t.querySelectorAll('.q').forEach(b=>b.onclick=()=>{const s=b.parentElement.nextElementSibling;const o=!s.classList.contains('show');bootstrap.Collapse.getOrCreateInstance(s,{toggle:false})[o?'show':'hide']();b.setAttribute('aria-expanded',o)});
    t.querySelectorAll('.up input').forEach(i=>i.addEventListener('change',()=>showUp(i)));
    t.querySelectorAll('[data-reset]').forEach(b=>b.addEventListener('click',()=>b.closest('.f').querySelectorAll('.up.has').forEach(clearUp)));

    // 光源
    const lb=t.querySelector('.ltb'),lp=t.querySelector('.ltp'),show=o=>{lp.hidden=!o;lb.setAttribute('aria-expanded',o);t.classList.toggle('lt-on',o)};
    lb.onclick=()=>show(lp.hidden);
    document.addEventListener('pointerdown',e=>{if(!lp.hidden&&!e.target.closest('.lt'))show(false)});
    t.addEventListener('keydown',e=>{if(e.key==='Escape'&&!lp.hidden){show(false);lb.focus()}});

    // 把圖拖進畫面：放進第 1 步目前看得到的第一個上傳格
    let n=0;const files=e=>e.dataTransfer&&[...e.dataTransfer.types].includes('Files');
    t.addEventListener('dragenter',e=>{if(files(e)){n++;t.classList.add('drop')}});
    t.addEventListener('dragleave',e=>{if(files(e)&&--n<=0){n=0;t.classList.remove('drop')}});
    t.addEventListener('dragover',e=>{if(files(e))e.preventDefault()});
    t.addEventListener('drop',e=>{if(!files(e))return;e.preventDefault();n=0;t.classList.remove('drop');
      const fs=[...e.dataTransfer.files].filter(f=>f.type.startsWith('image/'));if(!fs.length)return;
      const own=e.target.closest&&e.target.closest('.up');if(!own)go(0);
      const inp=own?own.querySelector('input'):[...panes[0].querySelectorAll('.up input')].find(i=>!i.closest('[hidden]'));if(!inp)return;
      const d=new DataTransfer();(inp.multiple?fs:fs.slice(0,1)).forEach(f=>d.items.add(f));inp.files=d.files;inp.dispatchEvent(new Event('change',{bubbles:true}))});
  });
})();
