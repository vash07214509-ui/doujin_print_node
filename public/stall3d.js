// 彩蛋的 3D 攤位：佈置時站在客人這一側看，開攤後坐在攤主的椅子上（第一人稱）
// 人物和會場在 stall-models.js；stall.js 呼叫 Stall3D.create()，不能用 WebGL 時回傳 null，遊戲改用平面版
(function(){
  const K='#16171c',OR='#ff5a1f',BL='#3d63e8',PA='#f1ece2',YE='#ffd43b',PK='#ff8fb1',WH='#fffdf8',WOOD='#d9a871';
  const CELL=.26,COLS=8,SC=CELL/.3,TOP=.74,LIFT=.2,UP=LIFT*SC,GAP=.66,CZ=.8; // 桌面 8×2 格；商品和小物以 30 cm 一格設計，再乘 SC 縮成一格的大小
  // 桌巾
  const CLOTH=[['藍色',BL],['黃點點',YE,'dot',WH],['粉格紋',PK,'check',WH],['白條紋',WH,'stripe','#ffb296']];
  // 佈置小物：佔幾格、頂端高度
  const DECO=[
    {id:'shelf',n:'展示架',fx:'更顯眼',w:2,top:LIFT,shelf:true},
    {id:'poster',n:'海報',fx:'人潮＋',w:2,top:.56,flat:true},
    {id:'price',n:'價目牌',fx:'耐心＋',w:1,top:.17},
    {id:'coin',n:'零錢盒',fx:'好找錢',w:1,top:.08},
    {id:'doll',n:'看板娃',fx:'不殺價',w:1,top:.25}];
  const GTOP=[.21,.22,.17,.05];           // 本子、立牌、徽章、貼紙的高度
  const START=[[2,1],[4,1],[4,0],[2,0]];  // 商品預設位置 [第幾格, 0 前排／1 後排]

  function create(o){ // o:{host, art:[svg], name, calm, force, change, tap, fail…}
    if(!window.THREE||!window.StallModels)return null;
    let R;try{R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'})}catch{return null}
    const T=THREE,cv=R.domElement,scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.05,60);
    let dead=false,raf=0,mode='setup',ratio=Math.min(1.75,devicePixelRatio||1);
    R.outputEncoding=T.sRGBEncoding;R.setPixelRatio(ratio);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
    cv.className='sg-3d';cv.tabIndex=0;cv.setAttribute('role','application');cv.setAttribute('aria-label','3D 攤位。按 Enter 換下一個物品，方向鍵移動它');o.host.prepend(cv);
    const junk=[],keep=x=>{junk.push(x);return x};
    const M=StallModels(T,R,scene,keep),{box,ell,cyl,tube,tf,mold,clay,shiny,std}=M;
    const sun=new T.DirectionalLight(0xfff4e6,.72);sun.position.set(-1.3,4,1.8);sun.target.position.set(0,.7,0);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
    Object.assign(sun.shadow.camera,{left:-1.7,right:1.7,top:1.7,bottom:-1.7,near:.5,far:8});sun.shadow.bias=-.0015;sun.shadow.normalBias=.012;scene.add(sun,sun.target);

    // ---- 貼圖
    const canvas=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const t=keep(new T.CanvasTexture(c));t.encoding=T.sRGBEncoding;t.anisotropy=8;const x=c.getContext('2d');t.redraw=d=>{x.clearRect(0,0,w,h);d(x,w,h);t.needsUpdate=true};if(draw)t.redraw(draw);return t};
    const pic=(s,w,h)=>{const t=canvas(w,h),i=new Image();let mine=null;const show=()=>{const q=mine||(i.complete&&i.naturalWidth?i:null);if(q&&!dead)t.redraw(x=>{x.imageSmoothingQuality='high';x.drawImage(q,0,0,w,h)})};t.set=c=>{mine=c;show()};i.onload=show;i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s.replace('<svg ',`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" `));return t};
    const cover=(x,c,w,h)=>{const k=Math.max(w/c.width,h/c.height);x.imageSmoothingQuality='high';x.drawImage(c,(w-c.width*k)/2,(h-c.height*k)/2,c.width*k,c.height*k)};
    const FONT='"Noto Sans TC",sans-serif';
    const text=(t,draw)=>{t.redraw(draw);document.fonts&&document.fonts.load('900 40px '+FONT,'我的社團新刊首賣價目'+o.name()).then(()=>{if(!dead)t.redraw(draw)}).catch(()=>{})};
    const put=(g,m,x=0,y=0,z=0,cast=true)=>{const e=new T.Mesh(g,m);e.position.set(x,y,z);e.castShadow=cast;e.receiveShadow=true;return e};
    const solid=(list,m=clay)=>put(keep(mold(list)),m);

    // ---- 桌子：桌巾有垂墜的皺褶，攤主這一側比較短，底下放紙箱
    const clothT=canvas(512,512);clothT.wrapS=clothT.wrapT=T.RepeatWrapping;
    const W=CELL*COLS+.06,D=CELL*2+.06,clothM=std({map:clothT,roughness:.92,side:T.DoubleSide});
    const drape=(()=>{const P=[],U=[],I=[];
      const grid=(nu,nv,f)=>{const b=P.length/3;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const [x,y,z,u,v]=f(i/nu,j/nv);P.push(x,y,z);U.push(u/.2,v/.2)}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=b+j*(nu+1)+i,c=a+nu+1;I.push(a,c,a+1,c,c+1,a+1)}};
      grid(1,1,(u,v)=>[(u-.5)*W,TOP,(v-.5)*D,(u-.5)*W,-(v-.5)*D]);
      const side=(len,drop,at,n)=>grid(n,10,(u,v)=>{const s=(u-.5)*len,e=Math.min(1,Math.min(u,1-u)*len/.05),k=Math.pow(v,.75),r=.012+k*(.028+.02*Math.sin(s*31+1)+.012*Math.sin(s*57+at))*e,y=TOP-.012*Math.min(1,v*8)-drop*v;return at===0?[s,y,D/2+r,s,y-TOP/2]:at===1?[-s,y,-D/2-r,s,y-TOP/2]:at===2?[W/2+r,y,-s,s,y-TOP/2]:[-W/2-r,y,s,s,y-TOP/2]});
      side(W,TOP-.05,0,150);side(W,.2,1,150);side(D,TOP-.05,2,46);side(D,TOP-.05,3,46);
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return keep(g)})();
    const table=put(drape,clothM);scene.add(table);
    scene.add(solid([[box(W-.06,.03,D-.05,.008),'#b98d5c',{p:[0,TOP-.02,0]}],...[-1,1].flatMap(a=>[-1,1].map(b=>[cyl(.014,.7),'#6f7480',{p:[a*(W/2-.08),.35,b*(D/2-.07)]}])),
      [box(.42,.3,.3,.012),'#c99a63',{p:[-.55,.15,-.02],r:[0,.12,0]}],[box(.4,.24,.3,.012),'#bd8c55',{p:[.5,.12,-.03],r:[0,-.1,0]}],[box(.36,.22,.28,.012),'#d1a56f',{p:[.52,.35,-.03],r:[0,.14,0]}],[box(.05,.302,.302,.002),'#efe3c8',{p:[-.55,.15,-.02],r:[0,.12,0]}]]));
    let cloth=0,clothPic=null;
    const setCloth=i=>{cloth=i;const [,a,p,b]=CLOTH[i];
      const weave=x=>{x.globalAlpha=.05;x.fillStyle='#000';for(let k=0;k<512;k+=4){x.fillRect(0,k,512,1);x.fillRect(k,0,1,512)}x.globalAlpha=1};
      if(clothPic){clothT.repeat.set(.4,.4);clothT.offset.set(.5,.5);return clothT.redraw(x=>{x.fillStyle=a;x.fillRect(0,0,512,512);const k=440/Math.max(clothPic.width,clothPic.height),w=clothPic.width*k,h=clothPic.height*k;x.imageSmoothingQuality='high';x.drawImage(clothPic,256-w/2,256-h/2,w,h)})}
      clothT.repeat.set(1,1);clothT.offset.set(0,0);clothT.redraw(x=>{x.save();x.scale(4,4);x.fillStyle=a;x.fillRect(0,0,128,128);x.fillStyle=b||a;if(p==='dot')for(const [u,v] of [[32,32],[96,96]]){x.beginPath();x.arc(u,v,15,0,7);x.fill()}if(p==='check'){x.globalAlpha=.55;x.fillRect(0,0,64,128);x.fillRect(0,0,128,64);x.globalAlpha=1}if(p==='stripe')x.fillRect(0,0,64,128);x.restore();weave(x)})};

    // ---- 招牌和攤主：佈置時看得到，開攤後就是自己
    const front=new T.Group();scene.add(front);
    front.add(solid([-1,1].flatMap(s=>[[cyl(.013,2.12),'#e9e6df',{p:[s*(W/2+.05),1.06,-.27]}],[cyl(.07,.02),'#8b8f99',{p:[s*(W/2+.05),.01,-.27]}],[ell(.02,.02,.02),'#8b8f99',{p:[s*(W/2+.05),2.13,-.27]}]])));
    const signT=canvas(1024,150),signG=(()=>{const g=new T.PlaneGeometry(W+.12,.3,60,8),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,Math.sin(x*9)*.006+Math.sin(x*17+y*8)*.004);p.setY(i,y-.02*(1-Math.pow(x/(W/2+.06),2)))}g.computeVertexNormals();return keep(g)})();
    const sign=()=>text(signT,(x,w,h)=>{x.fillStyle=YE;x.fillRect(0,0,w,h);x.fillStyle=OR;x.fillRect(0,0,w,9);x.fillRect(0,h-9,w,9);x.fillStyle=K;x.textAlign='center';x.textBaseline='middle';x.font='900 90px '+FONT;x.fillText(o.name(),w/2,h/2+4,w-80)});
    const signM=std({map:signT,roughness:.85}),sg=put(signG,signM,0,1.96,-.25),sb=put(signG,signM,0,1.96,-.29);sb.rotation.y=Math.PI;front.add(sg,sb);
    const me=M.person({hair:'short',hc:'#2a2024',top:'#3d63e8',outfit:'hoodie',bottom:'#3b3f4c',acc:['lanyard']});M.sit(me);me.root.position.set(0,-.02,-.62);front.add(me.root);
    scene.add(solid([[box(.4,.03,.36,.014),'#3b3f4c',{p:[0,.44,-.72]}],[box(.4,.2,.025,.012),'#3b3f4c',{p:[0,.74,-.92],r:[-.12,0,0]}],...[-1,1].flatMap(s=>[[cyl(.011,.5),'#b9bdc6',{p:[s*.18,.22,-.6],r:[.16,0,0]}],[cyl(.011,.88),'#b9bdc6',{p:[s*.19,.42,-.88],r:[-.1,0,0]}]])]));

    // ---- 商品與小物
    const art=o.art.map(s=>pic(s,370,380)),objs=[],root=new T.Group();scene.add(root);
    const inkM=keep(new T.MeshBasicMaterial());
    const piece=(d)=>{const g=new T.Group(),q=new T.Mesh(keep(new T.BoxGeometry(d.w*.3-.02,Math.max(.1,d.top),.28)),inkM);g.scale.setScalar(SC);q.position.y=Math.max(.1,d.top)/2;q.visible=false;g.add(q);root.add(g);const e={...d,top:d.top*SC,g,hit:q,parts:[],on:false,c:0,r:0,y:0};q.userData.o=e;objs.push(e);return e};
    const add=(e,...m)=>{e.g.add(...m);return m};
    const decal=(t,x)=>std({map:t,transparent:true,alphaTest:.06,side:T.DoubleSide,roughness:.45,...x});
    const TOKEN=[]; // 拿在手上的單件商品
    const glass=std({color:'#dff3ff',transparent:true,opacity:.28,roughness:.08,side:T.DoubleSide,depthWrite:false});
    let book;
    { // 本子：封面、書背、一頁頁的紙，一本放在書架上，其他疊兩落
      const covT=canvas(384,540),covM=std({map:covT,roughness:.42}),edge=canvas(8,64,(x)=>{x.fillStyle='#fbf6ea';x.fillRect(0,0,8,64);x.fillStyle='rgba(90,70,50,.28)';for(let i=0;i<64;i+=5)x.fillRect(0,i,8,1.4)}),edM=std({map:edge,roughness:.95}),spM=std({color:'#27367f',roughness:.45});
      const plainCover=(x,w,h)=>{x.fillStyle=OR;x.fillRect(0,0,w,h)};
      book=c=>{covT.redraw(c?(x,w,h)=>{cover(x,c,w,h);const g=x.createLinearGradient(0,0,34,0);g.addColorStop(0,'rgba(0,0,0,.28)');g.addColorStop(.35,'rgba(255,255,255,.22)');g.addColorStop(.6,'rgba(0,0,0,.18)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,34,h)}:plainCover)};book(null);
      const pg=keep(new T.BoxGeometry(.139,.0085,.196)),cg=keep(new T.BoxGeometry(.145,.0014,.202)),sp=keep(new T.BoxGeometry(.0022,.0112,.202)),cw=std({color:'#fdf9f0',roughness:.6});
      const one=()=>{const g=new T.Group(),a=put(pg,edM,-.001,.0056,0),b=put(cg,[cw,cw,covM,cw,cw,cw],0,.0106,0),c=put(cg,cw,0,.0008,0,false),d=put(sp,spM,-.0725,.0056,0,false);g.add(a,b,c,d);return g};
      const e=piece({id:'g0',gi:0,w:2,top:GTOP[0]}),show=one();show.rotation.set(Math.PI/2-.24,0,0);show.position.set(-.19,.108,.0);
      add(e,show,solid([[tube([-.24,.006,.07],[-.24,.01,.02],[-.24,.17,-.035],()=>.0035,1,8),'#aeb4bf'],[tube([-.14,.006,.07],[-.14,.01,.02],[-.14,.17,-.035],()=>.0035,1,8),'#aeb4bf'],[tube([-.25,.02,.072],[-.19,.02,.072],[-.13,.02,.072],()=>.0035,1,6),'#aeb4bf']]));
      e.parts.push(show);for(let i=0;i<19;i++){const b=one();b.position.set(i%2?.19:.01,(i>>1)*.0117,0);b.rotation.y=Math.sin(i*7)*.07;add(e,b);e.parts.push(b)}
      TOKEN[0]=()=>{const g=one();g.rotation.x=-.9;return g};
    }
    { // 壓克力立牌：前後印刷、透明厚度、圓底座
      const m=decal(art[1]),pl=keep(new T.PlaneGeometry(.2,.205)),rim=std({map:art[1],color:'#bfe9ff',transparent:true,opacity:.5,alphaTest:.06,side:T.DoubleSide,roughness:.1}),bs=keep(new T.CylinderGeometry(.052,.054,.007,32));
      const one=()=>{const g=new T.Group(),a=put(pl,m,0,.106,.004),b=put(pl,rim,0,.106,0,false),c=put(pl,m,0,.106,-.004,false),d=put(bs,glass,0,.0045,0,false);a.customDepthMaterial=dep;a.renderOrder=1;c.renderOrder=1;g.add(a,b,c,d);return g},dep=keep(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:art[1],alphaTest:.5}));
      const e=piece({id:'g1',gi:1,w:2,top:GTOP[1]});for(let i=0;i<12;i++){const p=one();p.position.set(-.215+(i%4)*.143+((i>>2)%2)*.03,0,.085-(i>>2)*.085);add(e,p);e.parts.push(p)}
      TOKEN[1]=()=>{const g=one();g.children[0].castShadow=false;return g};
    }
    { // 徽章：真的有弧度的馬口鐵徽章，別在絨布斜板上
      const g=(()=>{const g=new T.SphereGeometry(.062,24,8,0,Math.PI*2,0,.72),p=g.attributes.position,u=g.attributes.uv,R0=.062*Math.sin(.72);for(let i=0;i<p.count;i++)u.setXY(i,.5+p.getX(i)/R0*.4,.5-p.getZ(i)/R0*.39);g.rotateX(Math.PI/2);g.translate(0,0,-.062*Math.cos(.72));return keep(g)})(),m=std({map:art[2],roughness:.16,metalness:.05}),bk=keep(new T.CylinderGeometry(.041,.04,.004,24));bk.rotateX(Math.PI/2);const bm=std({color:'#b9bec8',metalness:.5,roughness:.35});
      const one=()=>{const q=new T.Group();q.add(put(g,m,0,0,.002),put(bk,bm,0,0,0,false));return q};
      const e=piece({id:'g2',gi:2,w:2,top:GTOP[2]}),b=new T.Group();b.position.set(0,.012,.095);b.rotation.x=-.92;
      b.add(solid([[box(.57,.255,.014,.006),WOOD,{p:[0,.12,-.004]}],[box(.545,.232,.006,.003),'#2f3c7e',{p:[0,.12,.004]}]]));
      for(let i=0;i<15;i++){const p=one();p.position.set(-.21+(i%5)*.105,.2-(i/5|0)*.08,.009);p.rotation.z=Math.sin(i*4)*.12;b.add(p);e.parts.push(p)}
      add(e,b,solid([[box(.03,.13,.02,.005),WOOD,{p:[-.2,.06,-.085],r:[.25,0,0]}],[box(.03,.13,.02,.005),WOOD,{p:[.2,.06,-.085],r:[.25,0,0]}]]));
      TOKEN[2]=()=>{const q=one();q.scale.setScalar(1.3);return q};
    }
    const stk=[art[3],...[1,2,3,4].map(()=>canvas(370,380))];let stkSet;
    { // 貼紙：裝在透明袋裡，一格一款放在木盒
      const e=piece({id:'g3',gi:3,w:2,top:GTOP[3]}),L=[[box(.58,.012,.27,.005),WOOD,{p:[0,.008,0]}]];for(const s of [-1,1])L.push([box(.58,.036,.01,.004),WOOD,{p:[0,.02,s*.132]}],[box(.01,.036,.27,.004),WOOD,{p:[s*.286,.02,0]}]);for(let i=1;i<5;i++)L.push([box(.006,.026,.25,.002),'#c6945c',{p:[-.286+i*.1144,.018,0]}]);add(e,solid(L));
      const g=keep(new T.PlaneGeometry(.098,.1)),bag=keep(new T.PlaneGeometry(.104,.122)),ms=stk.map(t=>decal(t,{side:T.FrontSide,roughness:.3})),sheet=std({color:'#fffaf0',roughness:.8});
      const one=k=>{const q=new T.Group(),b=put(bag,sheet,0,0,0,false),a=put(g,ms[k],0,-.004,.0012,false),c=put(bag,glass,0,0,.002,false);a.renderOrder=1;c.renderOrder=2;q.add(b,a,c);return q};
      for(let i=0;i<20;i++){const p=one(i%5);p.rotation.set(-Math.PI/2+.05,0,Math.sin(i*5)*.05);p.position.set(-.229+(i%5)*.1144,.018+(i/10|0)*.0035+(i/5|0)%2*.001,((i/5|0)%2?.058:-.058));add(e,p);e.parts.push(p)}
      stkSet=a=>{if(a&&a.sprites)stk.forEach((t,i)=>{const c=a.sprites[i%a.sprites.length];t.set?t.set(c):t.redraw(x=>x.drawImage(c,0,0,370,380))});else{const c=a&&a.sprite;stk[0].set(c||null);if(c)stk.slice(1).forEach(t=>t.redraw(x=>x.drawImage(c,0,0,370,380)))}};
      TOKEN[3]=()=>{const q=one(0);q.rotation.x=-.5;return q};
    }
    // 小物：同一種可以放好幾個，貼圖共用；收起來的留著，下次再拿出來用
    const postT=canvas(480,640),priceT=canvas(360,264),postM=std({map:postT,roughness:.5}),priceM=std({map:priceT,roughness:.4});let postPic=null;
    const poster=()=>text(postT,(x,W,H)=>{x.fillStyle=PK;x.fillRect(0,0,W,H);if(postPic)cover(x,postPic,W,H);else{x.fillStyle=K;x.textAlign='center';x.font='900 86px '+FONT;x.fillText('新刊首賣',W/2,H/2,W-40)}});
    poster();
    text(priceT,(x,W,H)=>{x.fillStyle=WH;x.fillRect(0,0,W,H);x.fillStyle=OR;x.fillRect(0,0,W,66);x.fillStyle=WH;x.textAlign='center';x.textBaseline='middle';x.font='900 46px '+FONT;x.fillText('價目',W/2,36);x.fillStyle=K;x.font='700 34px '+FONT;[['本子','150'],['立牌','300'],['徽章','50'],['貼紙','40']].forEach(([a,b],i)=>{const y=96+i*45;x.textAlign='left';x.fillText(a,44,y);x.textAlign='right';x.fillText('$'+b,W-44,y)})});
    const BUILD={
      shelf(e){const L=[[box(.6,.018,.29,.007),WOOD,{p:[0,LIFT-.012,0]}],[box(.54,.03,.012,.004),'#c08f58',{p:[0,LIFT-.036,-.12]}]];for(const s of [-1,1])L.push([box(.018,LIFT-.02,.27,.006),'#cf9d66',{p:[s*.28,(LIFT-.02)/2,0]}]);add(e,solid(L))},
      poster(e){const g=new T.Group(),p=put(keep(new T.BoxGeometry(.4,.53,.006)),[M.white,M.white,M.white,M.white,postM,postM],0,.305,-.01);g.add(p,solid([[box(.42,.014,.018,.005),'#4a4e5a',{p:[0,.572,-.01]}],[box(.42,.014,.018,.005),'#4a4e5a',{p:[0,.038,-.01]}],...[-1,1].map(s=>[cyl(.005,.57),'#9ba1ad',{p:[s*.205,.3,-.01]}]),[box(.3,.014,.17,.006),'#4a4e5a',{p:[0,.008,-.02]}]]));g.rotation.x=-.05;add(e,g)},
      price(e){const g=keep(new T.PlaneGeometry(.21,.154)),L=[];for(const s of [1,-1]){const p=put(g,priceM,0,.085,s*.0305);p.rotation.set(s>0?-.3:.3,s>0?0:Math.PI,0,'YXZ');if(s<0)p.rotation.set(-.3,Math.PI,0,'YXZ');add(e,p);L.push([box(.222,.166,.004,.002),'#eef3f6',{p:[0,.084,s*.027],r:[-s*.3,0,0]}])}add(e,solid(L))},
      coin(e){const L=[[box(.23,.055,.2,.01),'#3f5bd0',{p:[0,.028,0]}],[box(.21,.02,.18,.004),'#232a4a',{p:[0,.048,0]}],[box(.23,.16,.016,.007),'#4f6de0',{p:[0,.13,-.115],r:[-.28,0,0]}],[box(.05,.012,.012,.004),'#c9ced9',{p:[0,.205,-.143]}]];for(let i=1;i<3;i++)L.push([box(.006,.02,.09,.002),'#5c78e6',{p:[-.105+i*.07,.056,.045]}]);L.push([box(.21,.02,.006,.002),'#5c78e6',{p:[0,.056,0]}]);
        for(let i=0;i<15;i++){const k=i%3;L.push([cyl([.017,.02,.015][k],.0035),['#d8dce4','#e6b84f','#c98a4b'][k],{p:[-.07+k*.07+Math.sin(i*9)*.013,.06+(i/3|0)*.0034,.045+Math.cos(i*7)*.018],r:[Math.sin(i)*.12,0,Math.cos(i*3)*.12]}])}
        L.push([box(.09,.012,.05,.002),'#e58a94',{p:[-.05,.062,-.045],r:[0,.05,0]}],[box(.09,.01,.05,.002),'#8fa8dc',{p:[.055,.061,-.045],r:[0,-.06,0]}]);add(e,solid(L))},
      doll(e){const L=[[ell(.074,.078,.066),PK,{p:[0,.077,0]}],[ell(.05,.054,.02),'#ffe3ea',{p:[0,.076,.05]}],[ell(.082,.074,.074),PK,{p:[0,.182,0]}],[ell(.034,.026,.02),'#ffe3ea',{p:[0,.165,.066]}],[ell(.011,.008,.008),'#6b2e3e',{p:[0,.176,.085]}],[tube([-.014,.158,.083],[0,.15,.086],[.014,.158,.083],()=>.0022,1,8),'#6b2e3e']];
        for(const s of [-1,1])L.push([ell(.03,.03,.016),PK,{p:[s*.06,.247,0]}],[ell(.018,.018,.01),'#ffd0dc',{p:[s*.06,.247,.011]}],[ell(.0095,.012,.007),'#2a1a20',{p:[s*.034,.192,.067]}],[ell(.003,.003,.003),WH,{p:[s*.034+.003,.197,.074]}],[ell(.014,.008,.004),'#ff6f97',{p:[s*.055,.172,.058]}],[tube([s*.055,.12,.01],[s*.1,.115,.03],[s*.088,.075,.045],t=>.02+.006*t,1,8),PK],[ell(.03,.028,.036),PK,{p:[s*.045,.026,.045]}],[ell(.02,.019,.008),'#ffd0dc',{p:[s*.045,.026,.078]}],[ell(.026,.018,.01),OR,{p:[s*.024,.122,.064],r:[0,0,s*.35]}]);
        L.push([ell(.01,.01,.01),'#d9431a',{p:[0,.122,.07]}]);add(e,solid(L,M.fuzzy))}
    };
    let made=0;const spare=t=>{const o=objs.find(e=>e.t===t&&!e.on);if(o)return o;const d=DECO.find(d=>d.id===t),e=piece({...d,t,id:t+(++made)});BUILD[t](e);return e};
    const ups=t=>objs.filter(e=>e.on&&e.t===t);

    // ---- 佈置規則：對齊格子、不重疊；展示架上可以放東西
    const cells=(c,r,w)=>[...Array(w)].map((_,i)=>c+i+r*COLS);
    const over=(a,ac,ar,b,bc,br)=>{const s=new Set(cells(bc,br,b.w));return cells(ac,ar,a.w).filter(x=>s.has(x)).length};
    function clash(e,c,r,skip){
      if(c<0||r<0||r>1||c+e.w>COLS)return null;const out=[];
      for(const b of objs){if(!b.on||b===e||b===skip)continue;const n=over(e,c,r,b,b.c,b.r);if(!n)continue;
        if(!!e.shelf===!!b.shelf){out.push(b);continue}
        const up=e.shelf?b:e;if(up.flat||n<up.w)out.push(b);}
      return out;
    }
    const fits=(e,c,r,s)=>{const k=clash(e,c,r,s);return !!k&&!k.length};
    const all=e=>{const a=[];for(let r=0;r<2;r++)for(let c=0;c+e.w<=COLS;c++)a.push([c,r]);return a};
    function resolve(e,x,z){ // 想放在 (x,z)，回傳最近的合法位置；撞到一個東西時試著交換
      const c=Math.max(0,Math.min(COLS-e.w,Math.round(x/CELL+COLS/2-e.w/2))),r=z>0?0:1;
      if(fits(e,c,r))return{c,r};
      const k=clash(e,c,r);
      if(e.on&&k&&k.length===1){const b=k[0],oc=e.c,or=e.r;for(const nc of [oc,oc+e.w-b.w]){const pc=e.c,pr=e.r;e.c=c;e.r=r;const good=(b.c!==c||b.r!==r||b.w===e.w)&&fits(b,nc,or)&&fits(e,c,r,b);e.c=pc;e.r=pr;if(good)return{c,r,swap:b,sc:nc,sr:or}}}
      const best=all(e).filter(([a,b])=>fits(e,a,b)).map(([a,b])=>[Math.hypot((a+e.w/2-COLS/2)*CELL-x,(b?-CELL/2:CELL/2)-z),a,b]).sort((a,b)=>a[0]-b[0])[0];
      return best?{c:best[1],r:best[2]}:null;
    }
    const seat=(e,q)=>{if(q.swap){q.swap.c=q.sc;q.swap.r=q.sr}e.c=q.c;e.r=q.r;e.on=true};
    const raised=e=>!e.shelf&&!e.flat&&objs.some(b=>b.on&&b.shelf&&over(e,e.c,e.r,b,b.c,b.r)===e.w);
    const crest=e=>e.top+(raised(e)?UP:0);
    const blocked=e=>e.on&&e.r===1&&!e.shelf&&!e.flat&&e.t!=='coin'&&objs.some(b=>b.on&&b.r===0&&!b.shelf&&crest(b)>crest(e)+.03&&b.c<e.c+e.w&&e.c<b.c+b.w);
    let hot=0;
    function autoPut(e){
      let a=all(e);
      if(e.shelf){const gs=objs.filter(b=>b.gi!=null&&b.on).sort((p,q)=>(q.gi===hot)-(p.gi===hot));a=[...gs.map(b=>[b.c,b.r]),...a]}
      else if(e.t==='price'||e.t==='doll')a.sort((p,q)=>p[1]-q[1]||p[0]-q[0]);
      else a.sort((p,q)=>q[1]-p[1]||q[0]-p[0]);
      // 能放的位置裡，挑不會擋到別人的第一個
      let s=null,low=99;e.on=true;for(const [c,r] of a){if(!fits(e,c,r))continue;e.c=c;e.r=r;const n=objs.filter(blocked).length;if(n<low){low=n;s=[c,r]}}
      if(!s){e.on=false;return false}e.c=s[0];e.r=s[1];e.y=e.y0=.5;return true;
    }
    const by=id=>objs.find(e=>e.id===id);
    const save=()=>({v:2,cloth,at:Object.fromEntries(objs.filter(e=>e.on&&e.gi!=null).map(e=>[e.id,[e.c,e.r]])),d:objs.filter(e=>e.on&&e.t).map(e=>[e.t,e.c,e.r])});
    function load(s){
      if(s&&s.v!==2){const q=Object.entries(s.at||{}).map(([k,p])=>[k,p[0]+1,p[1]]),g=/^g\d$/;s={v:2,cloth:s.cloth,at:Object.fromEntries(q.filter(a=>g.test(a[0])).map(a=>[a[0],[a[1],a[2]]])),d:q.filter(a=>!g.test(a[0]))}} // 舊版 6 格桌子
      setCloth(CLOTH[s&&s.cloth]?s.cloth:0);objs.forEach(e=>{e.on=false});
      const set=(e,c,r)=>{if(Number.isInteger(c)&&fits(e,c,r)){e.c=c;e.r=r;e.on=true}},d=(s&&Array.isArray(s.d)?s.d:[]).filter(a=>BUILD[a&&a[0]]).slice(0,30);
      for(const a of d)if(a[0]==='shelf')set(spare('shelf'),a[1],a[2]);
      for(const e of objs)if(e.gi!=null){const p=(s&&s.at||{})[e.id]||START[e.gi];set(e,p[0],p[1])}
      for(const a of d)if(a[0]!=='shelf')set(spare(a[0]),a[1],a[2]);
    }
    function stock(n,fresh){
      objs.forEach(e=>{if(e.gi==null)return;const k=n[e.gi];e.parts.forEach((p,i)=>{p.visible=i<k});
        if(!fresh)return;if(!k){e.on=false;return}
        if(!e.on){const p=START[e.gi];if(fits(e,p[0],p[1])){e.c=p[0];e.r=p[1];e.on=true}else while(!autoPut(e)){const d=objs.find(b=>b.on&&b.t&&!b.shelf)||objs.find(b=>b.on&&b.t);if(!d)break;d.on=false}}
      });
    }
    // 同一種小物放越多，每多一個的加成越小，第三個以後不再增加
    const effects=()=>{const n=t=>Math.min(3,ups(t).filter(e=>!blocked(e)).length),doll=n('doll');return{w:[0,1,2,3].map(i=>{const e=by('g'+i);return !e.on?1:blocked(e)?.35:raised(e)?1.6:1}),crowd:[1,.84,.77,.73][n('poster')],patience:[1,1.22,1.32,1.37][n('price')],coin:n('coin')>0,exact:[0,0,.12,.18][n('coin')],doll:doll>0,love:[.5,.5,.42,.36][doll]}};

    // ---- 鏡頭：k=0 繞著桌子看，k=1 坐在椅子上看。兩種都依可用畫面自動調整，手機直式也看得到三位客人
    const V={yaw:0,pitch:.3,ty:1.14,tz:0,w:2.5,h:2.05,top:70,bot:200,k:0},G={...V},FD=1.84,look={x:0,y:0,tx:0,ty:0,lean:0};
    function frame(){
      const w=o.host.clientWidth,h=o.host.clientHeight,sh=Math.max(120,h-V.top-V.bot),need=Math.max(V.h/2,V.w/2*sh/w),d=need/.2876*(1-V.k)+FD*V.k,t=need/d;
      cam.aspect=w/h;cam.fov=2*Math.atan(t*h/sh)*180/Math.PI;
      cam.setViewOffset(w,h,0,h/2-(V.top+sh/2),w,h);
      const calm=o.calm()?0:V.k,sway=Math.sin(clock*1.1)*.004*calm;
      cam.position.set(Math.sin(V.yaw)*Math.cos(V.pitch)*d-look.lean*V.k,V.ty+Math.sin(V.pitch)*d+sway,V.tz+Math.cos(V.yaw)*Math.cos(V.pitch)*d);cam.lookAt(0,V.ty,V.tz);
      if(V.k>.01){cam.rotation.order='YXZ';cam.rotation.y-=look.x*V.k;cam.rotation.x-=look.y*V.k}
      cam.updateMatrixWorld();
    }
    const v3=new T.Vector3(),px=(x,y,z)=>{v3.set(x,y,z).project(cam);return{x:(v3.x+1)/2*o.host.clientWidth,y:(1-v3.y)/2*o.host.clientHeight}};
    let cw=0,ch=0;const size=()=>{const w=o.host.clientWidth,h=o.host.clientHeight;if(w&&h&&(w!==cw||h!==ch)){cw=w;ch=h;R.setSize(w,h,false);return true}};

    // ---- 拖曳、轉視角
    const ray=new T.Raycaster(),m2=new T.Vector2(),aim=e=>{const b=cv.getBoundingClientRect();m2.set((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2);ray.setFromCamera(m2,cam)};
    const pickAt=e=>{aim(e);const h=ray.intersectObjects(objs.filter(b=>b.on).map(b=>b.hit))[0];return h&&{o:h.object.userData.o,p:h.point}};
    const plane=new T.Plane(new T.Vector3(0,1,0),0),hitP=new T.Vector3();
    const mark=put(keep(new T.PlaneGeometry(1,1)),keep(new T.MeshBasicMaterial({color:WH,transparent:true,opacity:.7,depthWrite:false})));mark.rotation.x=-Math.PI/2;mark.castShadow=mark.receiveShadow=false;mark.visible=false;scene.add(mark);
    let drag=null,sel=null;
    const posX=e=>(e.c+e.w/2-COLS/2)*CELL,posZ=e=>e.r?-CELL/2:CELL/2;
    const changed=()=>o.change&&o.change();
    cv.addEventListener('pointerdown',e=>{
      if(drag||e.button)return;const h=pickAt(e);
      if(mode==='play'){if(h&&h.o.gi!=null)o.tap(h.o.gi);return}
      if(mode!=='setup')return;try{cv.setPointerCapture(e.pointerId)}catch{}
      if(h){plane.constant=-h.p.y;drag={id:e.pointerId,e:h.o,dx:h.p.x-posX(h.o),dz:h.p.z-posZ(h.o),q:null};sel=h.o;cv.classList.add('grab')}
      else drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:G.yaw,pitch:G.pitch};
    });
    cv.addEventListener('pointermove',e=>{
      if(!drag){if(mode==='setup'&&e.pointerType==='mouse')cv.classList.toggle('over',!!pickAt(e));return}
      if(e.pointerId!==drag.id)return;
      if(!drag.e){G.yaw=drag.yaw-(e.clientX-drag.x)*.008;G.pitch=Math.max(.06,Math.min(1.2,drag.pitch+(e.clientY-drag.y)*.006));return}
      aim(e);if(!ray.ray.intersectPlane(plane,hitP))return;
      const x=hitP.x-drag.dx,z=hitP.z-drag.dz,b=drag.e;drag.out=b.gi==null&&(Math.abs(x)>W/2+.14||Math.abs(z)>.52);
      drag.x=Math.max(-1.5,Math.min(1.5,x));drag.z=Math.max(-.85,Math.min(.85,z));drag.q=drag.out?null:resolve(b,x,z);
      mark.visible=!!drag.q;if(drag.q){mark.scale.set(b.w*CELL-.01,CELL-.01,1);const q=drag.q,up=!b.shelf&&!b.flat&&objs.some(s=>s.on&&s.shelf&&over(b,q.c,q.r,s,s.c,s.r)===b.w);mark.position.set((q.c+b.w/2-COLS/2)*CELL,TOP+.004+(up?UP:0),q.r?-CELL/2:CELL/2)}
    });
    const drop=e=>{if(!drag||e.pointerId!==drag.id)return;if(drag.e){if(e.type==='pointerup'){if(drag.out)drag.e.on=false;else if(drag.q)seat(drag.e,drag.q)}changed()}drag=null;mark.visible=false;cv.classList.remove('grab')};
    cv.addEventListener('pointerup',drop);cv.addEventListener('pointercancel',drop);
    cv.addEventListener('keydown',e=>{
      if(mode==='setup'&&sel&&sel.on&&sel.t&&(e.key==='Delete'||e.key==='Backspace')){e.preventDefault();sel.on=false;o.say('收起'+o.label(sel.t));return changed()}
      if(mode!=='setup')return;const on=objs.filter(b=>b.on);
      if(e.key==='Enter'||e.key===' '){e.preventDefault();sel=on[(on.indexOf(sel)+1)%on.length];if(sel){sel.y0=.1;o.say(o.label(sel.t||sel.id)+'，第 '+(sel.c+1)+' 格，'+(sel.r?'後排':'前排'))}return}
      const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(!d||!sel||!sel.on)return;e.preventDefault();
      for(let k=1;k<COLS;k++){const c=sel.c+d[0]*k,r=sel.r+d[1]*k;if(c<0||r<0||r>1||c+sel.w>COLS)break;const q=resolve(sel,(c+sel.w/2-COLS/2)*CELL,r?-CELL/2:CELL/2);if(q&&q.c===c&&q.r===r){seat(sel,q);o.say('第 '+(c+1)+' 格，'+(r?'後排':'前排'));changed();break}}
    });

    // ---- 客人：從走道走過來，停在攤位前，買完離開
    const cast=M.cast.map(p=>{const g=M.person(p);g.root.visible=false;g.root.traverse(m=>{if(m.isMesh)m.castShadow=true});scene.add(g.root);return{g,busy:false}}),slots=[null,null,null],going=[];
    const spot=s=>(1-s)*GAP;let turn=0;
    const guest=s=>{let q=null;for(let i=0;i<cast.length&&!q;i++){const c=cast[(turn+i)%cast.length];if(!c.busy){q=c;turn=(turn+i+1)%cast.length}}if(!q){const l=going.shift();q=l.q;clear(l)}
      const side=s===2?-1:s===0?1:Math.random()<.5?-1:1;q.busy=true;q.g.root.visible=true;slots[s]={q,s,t:0,m:'ok',side,x0:spot(s)+side*1.7,z0:1.75,reach:0,hold:[],blink:1+Math.random()*3,seed:Math.random()*9};q.g.face('ok')};
    const mood=(s,m)=>{const g=slots[s];if(g&&g.m!==m){g.m=m;g.q.g.face(m)}};
    const leave=s=>{const g=slots[s];if(!g)return;slots[s]=null;g.t=0;g.x1=g.q.g.root.position.x;g.z1=g.q.g.root.position.z;going.push(g)};
    const clear=g=>{g.q.busy=false;g.q.g.root.visible=false;g.hold.forEach(m=>m.parent&&m.parent.remove(m))};
    const WALK=.95,here=s=>{const g=slots[s];return !!g&&(o.calm()||g.t>=WALK)};
    const ease=u=>u<0?0:u>1?1:u*u*(3-2*u);
    function people(dt){
      const calm=o.calm();
      slots.forEach(g=>{if(!g)return;g.t+=dt;const p=g.q.g,u=calm?1:Math.min(1,g.t/WALK),e=1-(1-u)*(1-u),x=g.x0+(spot(g.s)-g.x0)*e,z=g.z0+(CZ-g.z0)*ease(u),walk=u<1?1:0,turnTo=Math.atan2(spot(g.s)-g.x0,CZ-g.z0),a=ease((u-.6)/.4);
        p.root.position.set(x,0,z);p.root.rotation.y=g.side>0?turnTo+2*Math.PI+(Math.PI-turnTo-2*Math.PI)*a:turnTo+(Math.PI-turnTo)*a;
        g.reach+=((g.want>0?1:0)-g.reach)*(1-Math.exp(-dt*12));if(g.want>0)g.want-=dt;
        g.blink-=dt;if(g.m==='ok'){if(g.blink<0){g.blink=2+Math.random()*3;p.face('ok')}else p.face(g.blink<.12?'blink':'ok')}
        const c=calm?0:clock+g.seed,peek=Math.sin(c*.9)>.1?1:0;g.peek=(g.peek||0)+(peek-(g.peek||0))*Math.min(1,dt*5);
        p.pose({walk,phase:g.t*11,breath:Math.sin(c*2.2),reach:g.reach,look:walk?0:g.m==='ok'?.12+.3*g.peek:.02,tilt:g.m==='joy'?Math.sin(c*7)*.12:Math.sin(c*.7)*.05,joy:g.m==='joy'?1:0,mad:g.m==='mad'?1:0,c,held:g.hold.length});
        if(g.m==='joy'&&!calm)p.root.position.y=Math.abs(Math.sin(g.t*9))*.045;
      });
      for(let i=going.length;i--;){const g=going[i],p=g.q.g;g.t+=dt;const u=calm?1:g.t/1.7,a=ease(u*3.2),dir=g.side*Math.PI/2;
        p.root.position.set(g.x1+g.side*3.4*Math.max(0,u-.08),0,g.z1+(2-g.z1)*ease(u*1.3)*.8);p.root.rotation.y=Math.PI+((g.side>0?Math.PI/2:Math.PI*1.5)-Math.PI)*a;
        p.pose({walk:1,phase:g.t*11,breath:0,reach:0,look:0,tilt:0,joy:0,mad:0,c:clock,held:g.hold.length});if(u>=1){clear(g);going.splice(i,1)}}
      M.crowd(dt,clock,calm);
    }

    // ---- 自己的雙手：從桌上拿商品，遞給客人
    const hands=[-1,1].map(s=>{const h=M.myHand(s);h.visible=false;scene.add(h);return{h,s,p:new T.Vector3(),rest:new T.Vector3(s*.3,TOP+.045,-.2),sh:new T.Vector3(s*.34,.86,-1.1),job:null}});
    const dir=new T.Vector3(),fwd=new T.Vector3(0,0,1),tmp=new T.Vector3(),fliers=[];hands.forEach(h=>h.p.copy(h.rest));
    function serve(i,s){
      const g=slots[s];if(!g)return;const e=by('g'+i),k=TOKEN[i](),from=new T.Vector3(posX(e),TOP+(raised(e)?UP:0)+.07,posZ(e)),to=new T.Vector3(spot(s)+(g.hold.length%3-1)*.06,1.0,CZ-.36);
      k.scale.multiplyScalar(SC);k.visible=!o.calm();k.position.copy(from);scene.add(k);g.want=.55;
      const free=hands.filter(h=>!h.job),h=free.sort((a,b)=>Math.abs(a.rest.x-from.x)-Math.abs(b.rest.x-from.x))[0],job={k,from,to,g,t:h?0:.16,h};if(h){h.job=job;job.p0=h.p.clone()}fliers.push(job);
    }
    const take=j=>{const g=j.g,n=g.hold.length,k=j.k,b=g.q.g;if(!b.root.visible||!g.q.busy){scene.remove(k);return}b.body.add(k);k.position.set((n%3-1)*.075,.9-b.body.position.y+(n>2?.05:0),.25+n*.004);k.rotation.set(k.rotation.x*.4,0,(n%3-1)*-.12);k.visible=true;g.hold.push(k)};
    function pay(s){ // 客人把錢遞過來
      if(o.calm())return;const n=M.note();n.position.set(spot(s),1,CZ-.34);scene.add(n);const g=slots[s];if(g)g.want=.45;fliers.push({k:n,cash:true,t:0,from:n.position.clone(),to:new T.Vector3(spot(s)*.35,TOP+.05,-.3)});
    }
    function work(dt){
      for(let i=fliers.length;i--;){const j=fliers[i];j.t+=dt;
        if(j.cash){const u=ease(j.t/.5);j.k.position.lerpVectors(j.from,j.to,u);j.k.position.y+=Math.sin(u*Math.PI)*.1;j.k.rotation.y=u*1.2;if(j.t>.75){scene.remove(j.k);fliers.splice(i,1)}continue}
        const A=.16,B=.42,C=.66;let p=tmp;
        if(j.t<A)p.lerpVectors(j.p0,j.from,ease(j.t/A));else if(j.t<B){const u=ease((j.t-A)/(B-A));p.lerpVectors(j.from,j.to,u);p.y+=Math.sin(u*Math.PI)*.09;j.k.position.copy(p)}
        else{if(!j.done){j.done=true;take(j)}if(j.h)p.lerpVectors(j.to,j.h.rest,ease((j.t-B)/(C-B)))}
        if(j.h){j.h.p.copy(p);if(j.t<B&&j.t>A)j.h.p.y-=.035;j.h.p.z-=j.t<A?.05*j.t/A:.05*Math.max(0,1-(j.t-B)*4)}
        if(j.t>=C||(j.done&&!j.h)){if(j.h)j.h.job=null;fliers.splice(i,1)}
      }
      for(const q of hands){q.h.visible=V.k>.75;if(!q.job){tmp.copy(q.rest);if(!o.calm())tmp.y+=Math.sin(clock*1.1+q.s)*.002;q.p.lerp(tmp,1-Math.exp(-dt*12))}
        q.h.position.copy(q.p);dir.copy(q.p).sub(q.sh).normalize();q.h.quaternion.setFromUnitVectors(fwd,dir);q.h.grip(q.job&&q.job.t<.42?1:0)}
    }

    // ---- 坐著也可以轉頭：滑鼠移動會微微側身，拖曳可以看左右，放開就轉回來
    let gaze=null;
    cv.addEventListener('pointerdown',e=>{if(mode==='play'&&!gaze){gaze={id:e.pointerId,x:e.clientX,y:e.clientY};try{cv.setPointerCapture(e.pointerId)}catch{}}});
    o.host.addEventListener('pointermove',e=>{if(mode!=='play')return;if(gaze){if(e.pointerId===gaze.id){look.tx=Math.max(-1.1,Math.min(1.1,-(e.clientX-gaze.x)*.004));look.ty=Math.max(-.3,Math.min(.45,-(e.clientY-gaze.y)*.003))}}else if(e.pointerType==='mouse'&&!o.calm())look.tl=(e.clientX/o.host.clientWidth-.5)*.12});
    const ungaze=e=>{if(gaze&&e.pointerId===gaze.id){gaze=null;look.tx=look.ty=0}};cv.addEventListener('pointerup',ungaze);cv.addEventListener('pointercancel',ungaze);

    // ---- 每一格畫面；太慢就一級一級降畫質，但盡量留在 3D。真的慢到不能玩（一秒不到 5 格）才通知 stall.js 換平面版
    const LOWER=[()=>sharp(1),()=>M.thin(),()=>{sun.castShadow=false},()=>sharp(.75),()=>sharp(.55)],sharp=r=>{ratio=Math.min(ratio,r);R.setPixelRatio(ratio);cw=0};
    let last=0,span=[],step=0,crawl=0,clock=0;
    function pace(ms){ // 看中間值：剛載入或切換畫面時偶爾卡一下不算慢
      if(ms>=1000||document.hidden){span=[];return}
      span.push(ms);if(span.length<30&&(span.length<9||span.reduce((a,b)=>a+b)<4000))return;
      const mid=span.sort((a,b)=>a-b)[span.length>>1];span=[];
      if(mid<=36){crawl=0;return}
      if(step<LOWER.length)LOWER[step++]();else if(mid>200&&++crawl>=3)o.fail();
    }
    function tick(now){
      raf=requestAnimationFrame(tick);const real=now-last,dt=Math.min(.05,real/1000);last=now;size();if(!cw)return;clock+=dt;
      if(!o.force)pace(real);if(dead)return;if(R.getContext().isContextLost())return;
      update(dt);
    }
    function update(dt){
      const calm=o.calm(),k=calm?1:1-Math.exp(-dt*(mode==='setup'?9:3.6));for(const i in V)V[i]+=(G[i]-V[i])*k;
      const lk=calm?1:1-Math.exp(-dt*(gaze?14:5));look.x+=(look.tx-look.x)*lk;look.y+=(look.ty-look.y)*lk;look.lean+=((look.tl||0)-look.lean)*Math.min(1,dt*4);
      const s=calm?1:1-Math.exp(-dt*16);
      for(const e of objs){
        const held=drag&&drag.e===e;e.g.visible=e.on;if(!e.on){e.fresh=true;continue}
        const x=held&&drag.x!=null?drag.x:posX(e),z=held&&drag.z!=null?drag.z:posZ(e),y=held?TOP+.12+(raised(e)?UP:0):TOP+(raised(e)?UP:0),p=e.g.position;
        if(e.fresh){p.set(x,y+(calm?0:.45),z);e.fresh=false}
        if(e.y0&&!calm){p.y+=e.y0;}e.y0=0;
        p.x+=(x-p.x)*(held?.6:s);p.z+=(z-p.z)*(held?.6:s);p.y+=(y-p.y)*s;
      }
      const c=Math.cos(V.yaw);M.side(c);front.visible=mode!=='play'||c>.2;me.root.visible=mode!=='play';sun.position.z=1.8*(c>0?1:-1)*Math.min(1,Math.abs(c)+.3);
      if(front.visible&&!calm)me.pose({sit:1,breath:Math.sin(clock*2),look:.12+.1*Math.sin(clock*.6),tilt:Math.sin(clock*.8)*.06,c:clock});
      frame();people(dt);work(dt);R.render(scene,cam);if(o.frame)o.frame();
    }
    cv.addEventListener('webglcontextlost',e=>{e.preventDefault();if(!dead)o.lost()});

    load(o.saved);sign();
    const empty=()=>{slots.forEach((g,i)=>{if(g){clear(g);slots[i]=null}});going.splice(0).forEach(clear);fliers.splice(0).forEach(j=>scene.remove(j.k));hands.forEach(h=>{h.job=null});gaze=null;look.tx=look.ty=0};
    return{
      deco:DECO,cloths:CLOTH,stock,effects,save,setCloth,sign,guest,mood,leave,here,serve,pay,
      count:t=>ups(t).length,dull:t=>ups(t).some(blocked),cloth:()=>cloth,
      add(t){const e=spare(t);if(!autoPut(e))return false;sel=e;return true},
      take(t){const a=ups(t),e=a.includes(sel)?sel:a[a.length-1];if(e)e.on=false},
      // 換成玩家自己的圖；沒有的話是範例圖，再沒有就用原本的插圖
      setArt(k,a){if(k==='cloth'){clothPic=a&&a.raw;setCloth(cloth)}else if(k==='poster'){postPic=a&&a.raw;poster()}else if(+k===0)book(a&&a.raw);else if(+k===3)stkSet(a);else art[k].set(a&&a.sprite)},
      reset(){load(null)},
      flip(){G.yaw=(Math.round(G.yaw/Math.PI)+1)*Math.PI},
      hot:i=>{hot=i},
      // 會被擋住的商品在畫面上的位置
      hidden:()=>objs.filter(e=>blocked(e)&&!(drag&&drag.e===e)).map(e=>({id:e.id,...px(posX(e),TOP+crest(e)+.03,posZ(e))})),
      view(m,top,bot){mode=m;V.yaw=Math.atan2(Math.sin(V.yaw),Math.cos(V.yaw));G.top=top;G.bot=bot;empty();
        if(m==='play')Object.assign(G,{yaw:V.yaw<-.01?-Math.PI:Math.PI,pitch:.24,ty:.87,tz:.84,w:2.14,h:1.56,k:1});
        else Object.assign(G,{yaw:0,pitch:.3,ty:1.14,tz:0,w:2.5,h:2.05,k:0})},
      // 客人頭頂和間距（像素），用來放對話框
      heads(){const a=px(GAP,1.53,CZ),b=px(-GAP,1.53,CZ);return{y:(a.y+b.y)/2,x:(a.x+b.x)/2,gap:Math.abs(b.x-a.x)/2}},
      start(){if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}},
      // 測試用：停掉自動更新，一次走一格
      step(dt,n=1){cancelAnimationFrame(raf);raf=-1;size();for(let i=0;i<n;i++){clock+=dt;update(dt)}},
      dispose(){if(dead)return;dead=true;cancelAnimationFrame(raf);junk.forEach(x=>x.dispose&&x.dispose());R.dispose();R.forceContextLoss&&R.forceContextLoss();cv.remove()}
    };
  }
  window.Stall3D={create};
})();
