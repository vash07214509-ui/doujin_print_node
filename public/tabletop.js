// 「放在桌上」的場景：橡木桌面、窗光與葉影、虛化的房間、桌上的小物，全部由程式產生，不用外部圖檔
// 壓克力、紙類、徽章三頁共用。需要先載入 three.js（r128）
// 畫法：先畫桌面和小物 → 依距離做景深模糊 → 再把作品清楚地疊上去，所以作品的顏色和銳利度不受影響
window.TableKit=(function(){
  const T3=THREE,ENV=1;                       // 場景物件放在第 1 圖層，作品在第 0 圖層
  const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
  // 固定亂數：每次打開都是同一張桌子
  const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const once=f=>{let v;return()=>v||(v=f())};
  const mix=(a,b,t)=>a+(b-a)*t,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),sstep=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};

  // ---- 木紋：四片木板，年輪像真的木頭一樣是「切過圓錐」的弧線，再加細纖維和導管孔。上下左右可以無縫接續
  const TILE=52;                              // 一張貼圖代表 52 公分
  const wood=once(()=>{
    const S=2048,PL=4,ph=S/PL,r=rng(11),N=256,tab=new Float32Array(N*N);for(let i=0;i<tab.length;i++)tab[i]=r();
    const n2=(x,y,px,py)=>{const xi=Math.floor(x),yi=Math.floor(y);let fx=x-xi,fy=y-yi;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);
      const a=xi%px,b=(a+1)%px,c=(yi%py)*N%(N*N),d=((yi+1)%py)*N%(N*N);return mix(mix(tab[c+a],tab[c+b],fx),mix(tab[d+a],tab[d+b],fx),fy)};
    const c=cv(S,S),x=c.getContext('2d'),im=x.createImageData(S,S),d=im.data,h=cv(S,S),y=h.getContext('2d'),hm=y.createImageData(S,S),e=hm.data;
    // 低頻的彎曲量先算成小表，逐像素只查表
    const Q=8,sw=S/Q,warp=new Float32Array((sw+1)*(S+1));
    const pl=[...Array(PL)].map(()=>({v:.25+r()*.5,dep:.10+r()*.16,sl:.16+r()*.2,q:r()*6.28,l:r()*.13-.065,hue:r(),o:Math.floor(r()*40)}));
    for(let j=0;j<=S;j++)for(let i=0;i<=sw;i++)warp[j*(sw+1)+i]=n2(i/sw*5,(j%S)/S*22,5,22)*.075+n2(i/sw*14,(j%S)/S*60,14,60)*.018;
    for(let j=0;j<S;j++){
      const p=Math.floor(j/ph),P=pl[p],v=(j-p*ph)/ph,seam=Math.min(v,1-v)*ph;
      for(let i=0;i<S;i++){
        const k=(j*S+i)*4,qi=i/Q|0,qf=i/Q-qi,w=mix(warp[j*(sw+1)+qi],warp[j*(sw+1)+qi+1],qf);
        const dv=v-P.v+(w-.045)*.62,dp=P.dep+P.sl*(.5+.5*Math.sin(i/S*6.2832+P.q)),ring=Math.sqrt(dv*dv+dp*dp*.42)*30+P.o,f=ring-Math.floor(ring);
        const late=f<.78?f/.78*f/.78:1-(f-.78)/.22;                     // 春材淡、秋材深，深線收得比較快
        const fib=n2(i/S*40,j,40,N)*.5+n2(i/S*64,j/2,64,N)*.5;
        const pore=n2(i/S*128,j*.8,128,N);
        const po=pore>.80?(pore-.80)*5*(.35+.65*late):0;
        let t=.5+P.l*1.5-(late-.35)*.17+(warp[j*(sw+1)+qi]-.045)*1.1+(fib-.5)*.2-po*.34;
        const sm=seam<2.2?1-seam/2.2:0;t-=sm*.55;
        // 深胡桃 → 橡木 → 淺蜂蜜色
        const u=clamp(t,0,1),R=u<.5?mix(92,176,u*2):mix(176,222,u*2-1),G=u<.5?mix(58,130,u*2):mix(130,184,u*2-1),B=u<.5?mix(34,86,u*2):mix(86,139,u*2-1);
        d[k]=R+P.hue*6-3;d[k+1]=G;d[k+2]=B-P.hue*8+4;d[k+3]=255;
        const g=clamp(168+(fib-.5)*60-late*30-po*120-sm*150,0,255);e[k]=e[k+1]=e[k+2]=g;e[k+3]=255;
      }
    }
    x.putImageData(im,0,0);y.putImageData(hm,0,0);return{map:c,h};
  });

  // ---- 窗光：窗格＋葉影，投在桌面上（只影響桌子，不會改變作品的顏色）
  const gobo=once(()=>{
    const S=512,r=rng(5),c=cv(S,S),x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,S,S);x.fillStyle='#fff';
    for(let i=0;i<2;i++)for(let j=0;j<3;j++)x.fillRect(96+i*166,52+j*140,154,128);
    x.fillStyle='rgba(0,0,0,.72)';x.strokeStyle='rgba(0,0,0,.6)';
    [[70,470,-.9,9],[455,20,2.35,9],[480,300,2.9,6]].forEach(([sx,sy,a,n])=>{let px=sx,py=sy;x.lineWidth=4;x.beginPath();x.moveTo(px,py);
      const L=[];for(let i=0;i<n;i++){a+=(r()-.5)*.35;px+=Math.cos(a)*26;py+=Math.sin(a)*26;x.lineTo(px,py);L.push([px,py,a+(i%2?1:-1)*(.7+r()*.4)])}x.stroke();
      L.forEach(([lx,ly,b])=>{const l=34+r()*16;x.beginPath();x.ellipse(lx+Math.cos(b)*l*.6,ly+Math.sin(b)*l*.6,l*.62,l*.24,b,0,7);x.fill()})});
    // 縮小再放大＝柔化邊緣，各瀏覽器都能用
    const s=cv(64,64),a=s.getContext('2d');a.imageSmoothingQuality='high';a.drawImage(c,0,0,64,64);
    const m=cv(S,S),y=m.getContext('2d');y.imageSmoothingQuality='high';y.drawImage(s,0,0,S,S);y.globalAlpha=.4;const s2=cv(150,150),b=s2.getContext('2d');b.imageSmoothingQuality='high';b.drawImage(c,0,0,150,150);y.drawImage(s2,0,0,S,S);
    return m;
  });

  // ---- 房間：360 度的虛化背景，白天和晚上各一張。每 1 度 8.5 px，垂直範圍 ±52 度
  const RW=3072,RH=888,HZ=RH/2;
  function room(night){
    const r=rng(23),W=RW,H=RH,c=cv(W,H),x=c.getContext('2d');
    const G=(y0,y1,...s)=>{const g=x.createLinearGradient(0,y0,0,y1);s.forEach((q,i)=>g.addColorStop(i/(s.length-1),q));return g};
    const glow=(cx,cy,R,rgb,a)=>{const g=x.createRadialGradient(cx,cy,0,cx,cy,R);g.addColorStop(0,`rgba(${rgb},${a})`);g.addColorStop(.4,`rgba(${rgb},${a*.4})`);g.addColorStop(1,`rgba(${rgb},0)`);x.fillStyle=g;x.fillRect(cx-R,cy-R,2*R,2*R)};
    const D=night;
    x.fillStyle=D?G(0,H,'#191822','#2b2730','#33292a'):G(0,H,'#b9a992','#d3c3ab','#a99379');x.fillRect(0,0,W,H);
    // 地板與踢腳
    x.fillStyle=D?G(620,H,'#2a1d17','#120d0b'):G(620,H,'#8b6748','#54392a');x.fillRect(0,620,W,H-620);x.fillStyle=D?'#3a3436':'#e4d9c7';x.fillRect(0,602,W,18);
    const win=(wx,wy,ww,wh)=>{
      x.fillStyle=D?G(wy,wy+wh,'#16213f','#2b3a63','#5a4a63'):G(wy,wy+wh,'#fdf3df','#fff8ea','#f3ecd2');x.fillRect(wx,wy,ww,wh);
      if(D)for(let i=0;i<46;i++){x.fillStyle=['#ffcf8a','#ff9d5c','#9fc0ff','#ffe6bd'][i%4];x.globalAlpha=.75;x.fillRect(wx+r()*ww,wy+wh*(.5+r()*.48),6,6)}
      else for(let i=0;i<120;i++){x.fillStyle=['#a9bf7c','#c8d39a','#86a565','#e3e2b4'][i%4];x.globalAlpha=.5;const q=r();x.beginPath();x.arc(wx+r()*ww,wy+wh*(1-q*q*.62),8+r()*20,0,7);x.fill()}
      x.globalAlpha=1;x.fillStyle=D?'#4b4247':'#f1e6d3';for(let i=0;i<=3;i++)x.fillRect(wx+ww*i/3-5,wy,10,wh);x.fillRect(wx,wy+wh*.36,ww,8);x.fillRect(wx-10,wy-12,ww+20,14);x.fillRect(wx-20,wy+wh,ww+40,16);
      // 紗簾
      for(const s of[0,1]){const cx=s?wx+ww-46:wx-64;for(let i=0;i<11;i++){x.fillStyle=D?(i%2?'rgba(92,82,92,.85)':'rgba(66,58,70,.85)'):(i%2?'rgba(255,250,240,.86)':'rgba(230,217,198,.86)');x.fillRect(cx+i*10,wy-22,10,wh+130)}}
    };
    const shelf=(sx,sy,w,n)=>{const col=D?['#6b4a3c','#33405e','#7c3f2a','#6d665c','#3b3a44','#54604c']:['#e8dcc6','#ee7b46','#4a6fc0','#f5efe2','#c9543b','#8ea27c','#38405a','#e7b670'];
      for(let k=0;k<n;k++){const y=sy+k*92;x.fillStyle=D?'#4a3529':'#a67a52';x.fillRect(sx,y,w,9);let p=sx+8;while(p<sx+w-22){if(r()<.16){p+=26+r()*22;continue}const bw=8+r()*10,bh=42+r()*28;x.fillStyle=col[r()*col.length|0];x.fillRect(p,y-bh,bw,bh);p+=bw+1}}};
    const leaf=(cx,cy,R,n)=>{const g=D?['#1f2c22','#2a3b2b','#17211a']:['#5c7d4c','#7b9a5f','#476a40','#98b377'];for(let i=0;i<n;i++){const a=-Math.PI/2+(r()-.5)*3,l=R*(.45+r()*.6);x.strokeStyle=x.fillStyle=g[i%g.length];x.save();x.translate(cx,cy);x.rotate(a);x.beginPath();x.ellipse(l*.72,0,l*.36,l*.13,0,0,7);x.fill();x.lineWidth=2;x.beginPath();x.moveTo(0,0);x.lineTo(l*.7,0);x.stroke();x.restore()}};
    const frame=(fx,fy,w,h,a,b)=>{x.fillStyle=D?'#5b5350':'#fbf6ec';x.fillRect(fx,fy,w,h);x.fillStyle=a;x.fillRect(fx+8,fy+8,w-16,h-16);x.fillStyle=b;x.beginPath();x.arc(fx+w*.5,fy+h*.55,w*.24,0,7);x.fill()};
    const o=D?'#8a4326':'#f07a3e',b=D?'#2f4379':'#4c74d0',cr=D?'#6f675c':'#f3e4cb';
    // 正前方（中央 x=1536）：左邊書架與掛畫、右邊窗戶；其他方向也有東西，轉一圈都不會空
    win(1610,190,330,330);shelf(1190,270,250,4);frame(1476,250,74,100,cr,o);frame(1482,372,62,62,b,cr);
    leaf(2060,560,190,34);x.fillStyle=D?'#5a4a40':'#e9dfd0';x.fillRect(2022,556,78,70);
    shelf(2240,250,300,4);frame(2620,230,110,150,o,cr);frame(2750,290,80,80,cr,b);win(40,190,330,330);leaf(500,570,150,26);x.fillStyle=D?'#4a3528':'#b0633d';x.fillRect(470,566,62,58);
    frame(620,240,90,120,b,cr);frame(728,240,90,120,cr,o);shelf(880,360,230,3);
    // 沙發與立燈
    x.fillStyle=D?'#2d3246':'#7f8fae';x.fillRect(2560,480,380,150);x.fillStyle=D?'#7a3f28':'#ec8a55';x.fillRect(2620,470,80,70);
    x.fillStyle=D?'#1c191b':'#6d5a48';x.fillRect(1141,330,6,290);x.fillStyle=D?'#ffd9a0':'#fff0d3';x.beginPath();x.moveTo(1112,250);x.lineTo(1176,250);x.lineTo(1196,336);x.lineTo(1092,336);x.fill();
    if(D){glow(1144,300,330,'255,170,90',.75);glow(1144,300,130,'255,215,150',.7);glow(2700,300,300,'255,150,80',.28)}
    else{glow(1775,330,520,'255,240,205',.6);glow(205,330,520,'255,240,205',.6);glow(1144,300,150,'255,226,170',.4)}
    // 縮小再放大＝大光圈的模糊
    const s1=cv(W/16,H/16|0),a1=s1.getContext('2d');a1.imageSmoothingQuality='high';const m=cv(W/4,H/4),am=m.getContext('2d');am.imageSmoothingQuality='high';am.drawImage(c,0,0,m.width,m.height);a1.drawImage(m,0,0,s1.width,s1.height);
    am.drawImage(s1,0,0,m.width,m.height);x.imageSmoothingQuality='high';x.drawImage(m,0,0,W,H);
    // 散景光點：燈串沿著牆面垂掛，窗外是樹葉間的亮點
    const bok=(cx,cy,R,rgb,a)=>{const g=x.createRadialGradient(cx,cy,0,cx,cy,R);g.addColorStop(0,`rgba(${rgb},${a*.72})`);g.addColorStop(.82,`rgba(${rgb},${a*.85})`);g.addColorStop(.92,`rgba(${rgb},${a})`);g.addColorStop(1,`rgba(${rgb},0)`);x.fillStyle=g;x.beginPath();x.arc(cx,cy,R,0,7);x.fill()};
    x.globalCompositeOperation='lighter';
    for(let s=0;s<8;s++){const x0=s*W/8,w=W/8;for(let i=0;i<9;i++){const t=(i+.5)/9,cy=168+Math.sin(t*Math.PI)*62+(s%2)*14;if(D)glow(x0+t*w,cy,58,'255,150,70',.35);bok(x0+t*w+(r()-.5)*8,cy+(r()-.5)*10,12+r()*5,D?'255,190,110':'255,206,140',D?.8:.34)}}
    for(const wx of[1610,40])for(let i=0;i<26;i++)bok(wx+20+r()*290,(D?390:300)+r()*(D?120:200),9+r()*14,D?['255,176,96','150,185,255','255,222,170'][i%3]:['255,248,214','228,238,176'][i%2],D?.42:.2);
    x.globalCompositeOperation='source-over';return c;
  }
  const rooms=once(()=>[room(false),room(true)]);

  // ---- 場景材質：一般的 PBR 材質，加上窗光、亮度校正，以及擋到鏡頭時的淡出
  function envMat(U,o){
    const m=new T3.MeshStandardMaterial(Object.assign({roughness:.7,metalness:0,envMapIntensity:.3},o)),fade={value:1};m.userData.fade=fade;
    if(o.color!=null)m.color.convertSRGBToLinear();
    m.onBeforeCompile=s=>{
      Object.assign(s.uniforms,U,{uFade:fade});
      s.vertexShader='varying vec3 vTW;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvTW=(modelMatrix*vec4(transformed,1.)).xyz;');
      s.fragmentShader='varying vec3 vTW;uniform sampler2D uGobo;uniform vec3 uSun;uniform float uDirG,uAmbG,uFade,uGoboS;uniform vec4 uAO[5];\n'+s.fragmentShader
        .replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(uFade<.99&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>uFade)discard;')
        .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
          vec2 gq=vTW.xz-uSun.xz/max(uSun.y,.2)*vTW.y,gd=normalize(uSun.xz+vec2(1e-4));gq=vec2(dot(gq,vec2(gd.y,-gd.x)),dot(gq,gd));
          float gb=texture2D(uGobo,gq/uGoboS+vec2(.35,.5)).r;
          reflectedLight.directDiffuse*=uDirG*mix(.2,1.3,gb);reflectedLight.directSpecular*=mix(.1,1.2,gb);float ao=1.;for(int i=0;i<5;i++){float q=length(vTW.xz-uAO[i].xy)/uAO[i].z;ao*=1.-uAO[i].w*(1.-smoothstep(.75,1.7,q))*exp(-max(vTW.y,0.)*.9);}
          reflectedLight.indirectDiffuse*=uAmbG*ao;`);
    };
    m.customProgramCacheKey=()=>'tabletop';return m;
  }

  // ---- 桌上的小物。每一組原點在桌面上，單位公分
  function props(U){
    const V=(x,y)=>new T3.Vector2(x,y),out={};
    const make=(name,f)=>{const g=new T3.Group(),mats={};
      const M=(k,o)=>mats[k]||(mats[k]=envMat(U,o)),add=(geo,m,p,q)=>{const e=new T3.Mesh(geo,m);if(p)e.position.set(...p);if(q)e.rotation.set(...q);e.castShadow=e.receiveShadow=true;g.add(e);return e};
      f(M,add,g);g.userData.mats=Object.values(mats);out[name]=g};
    const pencil=(M,add,k,col,len,parent)=>{const p=new T3.Group(),b=M('p'+k,{color:col,roughness:.42,flatShading:true}),w=M('pw',{color:0xe3bf8f,roughness:.8}),t=M('pt'+k,{color:col,roughness:.6});
      const e=(geo,m,y)=>{const q=add(geo,m);p.add(q);q.position.y=y};e(new T3.CylinderGeometry(.37,.37,len,6),b,len/2);e(new T3.CylinderGeometry(.13,.37,1.1,12),w,len+.55);e(new T3.ConeGeometry(.13,.42,12),t,len+1.3);parent.add(p);return p};
    // 陶杯＋色鉛筆
    make('mug',(M,add,g)=>{const c=M('c',{color:0xefe6d6,roughness:.38,envMapIntensity:.5,side:T3.DoubleSide});
      add(new T3.LatheGeometry([V(0,0),V(3.1,0),V(3.5,.25),V(3.75,1.2),V(3.8,8.6),V(3.72,8.85),V(3.55,8.8),V(3.45,8.4),V(3.4,1),V(0,.8)],56),c);
      add(new T3.LatheGeometry([V(3.79,1.3),V(3.83,1.4),V(3.86,3.6),V(3.8,3.7)],56),M('s',{color:0xd9683a,roughness:.5}));
      add(new T3.TorusGeometry(2.1,.42,14,30,Math.PI*1.08),c,[-3.65,4.9,0],[0,0,Math.PI/2-.12]);
      [[0xe8622f,.22,.1,14.4],[0x3f66c9,-.2,.16,15.2],[0xf0b440,.06,-.24,13.6],[0x6d9c6a,-.1,-.16,14.8],[0x2d2f3a,.26,-.14,13.9],[0xe58aa0,-.26,-.05,13.2]].forEach(([col,a,b,l],i)=>{const p=pencil(M,add,i,col,l,g);p.position.set(-Math.sin(a)*3+a*2.5,1,b*2.5);p.rotation.set(b,i,-a)})});
    // 疊起來的本子
    make('books',(M,add)=>{const pg=M('pg',{color:0xf4ecdc,roughness:.95});let y=0;
      [[0x33446e,18.2,25.7,1.5,.05],[0xe06a3a,14.8,21,1.1,-.1],[0xeadfc9,14.8,21,.8,.16]].forEach(([c,w,h,t,a],i)=>{const m=M('b'+i,{color:c,roughness:.6});
        add(new T3.BoxGeometry(w,.09,h),m,[0,y+.045,0],[0,a,0]);add(new T3.BoxGeometry(w-.3,t,h-.4),pg,[0,y+.09+t/2,0],[0,a,0]);add(new T3.BoxGeometry(w,.09,h),m,[0,y+t+.135,0],[0,a,0]);
        const s=add(new T3.BoxGeometry(.1,t+.18,h),m);s.position.set(-Math.cos(a)*w/2,y+t/2+.09,Math.sin(a)*w/2);s.rotation.y=a;y+=t+.18})});
    // 盆栽：葉片從中心往外彎
    make('plant',(M,add)=>{
      add(new T3.LatheGeometry([V(0,0),V(3.4,0),V(3.7,.3),V(4.6,7.2),V(4.65,7.7),V(4.3,7.7),V(4.1,6.8),V(0,6.7)],56),M('pot',{color:0xf1ebe1,roughness:.55,side:T3.DoubleSide}));
      add(new T3.CircleGeometry(4.15,32),M('soil',{color:0x3b2a20,roughness:1}),[0,6.75,0],[-Math.PI/2,0,0]);
      const r=rng(41),G=[0x55803f,0x6f9a4e,0x3f6a3b,0x86ab5c];
      for(let i=0;i<34;i++){const L=9+r()*8,wd=1.25+r()*.75,bend=.7+r()*1.1,a=i*2.39996+r()*.4,up=1.45-(i/34)*.75,n=12,P=[],I=[];let x=0,y=0,t=up;
        for(let k=0;k<=n;k++){const u=k/n,w=wd*Math.pow(Math.sin(Math.PI*Math.min(1,Math.max(.03,(u-.12)/.88*.97+.015))),.75)*(u<.12?.1:1);P.push(x,y+w*.22,-w, x,y,0, x,y+w*.22,w);t-=bend/n*(.5+u);x+=Math.cos(t)*L/n;y+=Math.sin(t)*L/n;
          if(k<n){const b=k*3;for(const s of[0,1])I.push(b+s,b+s+1,b+s+3,b+s+1,b+s+4,b+s+3)}}
        const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
        add(g,M('l'+i%4,{color:G[i%4],roughness:.5,side:T3.DoubleSide,envMapIntensity:.4}),[Math.cos(a)*.7,6.7,-Math.sin(a)*.7],[0,a,0])}});
    // 紙膠帶
    make('tape',(M,add)=>{const ring=(R,h)=>new T3.LatheGeometry([V(1.55,0),V(R,0),V(R,h),V(1.55,h),V(1.55,0)],64),core=new T3.CylinderGeometry(1.57,1.57,1.3,48,1,true),k=M('k',{color:0xc9a77c,roughness:.95,side:T3.DoubleSide});
      const one=(c,R,h,p,q,i)=>{add(ring(R,h),M('t'+i,{color:c,roughness:.62,flatShading:false,side:T3.DoubleSide}),p,q)};
      one(0x3f66c9,2.5,1.5,[0,0,0],null,0);one(0xf2c9a0,2.35,1.5,[.3,1.5,.2],null,1);one(0xe8622f,2.45,1.5,[4.6,0,1.6],null,2);
      const q=add(core,k,[4.6,.76,1.6]);q.castShadow=false});
    // 躺在桌上的鉛筆
    make('pencil',(M,add,g)=>{const p=pencil(M,add,0,0xe8622f,13,g);p.rotation.z=Math.PI/2;p.position.set(6.5,.34,0)});
    return out;
  }

  const FS=`varying vec2 vUv;uniform sampler2D tC,tD;uniform vec2 uPx;uniform float uN,uF,uFoc,uSafe,uMax,uAp;
  float lin(float d){return uN*uF/(uF-d*(uF-uN));}
  float coc(float z){float e=max(abs(z-uFoc)-uSafe,0.);return min(e/z*uAp,1.)*uMax;}
  void main(){
    vec3 c0=texture2D(tC,vUv).rgb;float d0=texture2D(tD,vUv).x,z0=lin(d0);bool sky=d0>.9999;float r0=sky?0.:coc(z0);
    vec3 a=c0*c0;float w=1.;
    for(int i=1;i<44;i++){float f=float(i),r=sqrt(f/44.)*uMax,t=f*2.39996;vec2 q=vUv+vec2(cos(t),sin(t))*r*uPx;
      float d=texture2D(tD,q).x,z=lin(d),rs=d>.9999?0.:coc(z);if(z>z0)rs=min(rs,r0);
      float k=smoothstep(r-1.5,r+1.5,rs);if(d>.9999)k=sky?0.:smoothstep(r-1.5,r+1.5,r0);
      vec3 s=texture2D(tC,q).rgb;if(sky){a+=mix(c0*c0,s*s,k);w+=1.;}else{a+=s*s*k;w+=k;}}
    vec3 c=sqrt(a/w);
    vec2 v=vUv-.5;c*=1.-dot(v,v)*.42;                      // 暗角
    c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/200.;
    gl_FragColor=vec4(c,1.);}`;

  // 建立一個場景。dirG／ambG：各頁的曝光不同，用來把桌面調到一樣亮
  function create({renderer,scene,camera,controls,dl,amb,dirG=1,ambG=1,gobo:gs=62}){
    const gx=new T3.CanvasTexture(gobo()),U={uGobo:{value:gx},uSun:{value:new T3.Vector3(0,1,0)},uDirG:{value:dirG},uAmbG:{value:ambG},uGoboS:{value:gs},uAO:{value:[...Array(5)].map(()=>new T3.Vector4(0,0,1,0))}};
    const root=new T3.Group();scene.add(root);let P=null,sky=null,rt=null,one=null,quad=null,qs=null,qc=null,rad=5,base=1,lite=false,last=0,slow=0,cnt=0;
    const gl2=renderer.capabilities.isWebGL2,sz=new T3.Vector2(),v=new T3.Vector3(),f=new T3.Vector3();
    // 第一次用到才產生，網站開啟速度不受影響
    function init(){
      const w=wood(),an=renderer.capabilities.getMaxAnisotropy(),tx=(c,srgb)=>{const t=new T3.CanvasTexture(c);t.wrapS=t.wrapT=T3.RepeatWrapping;t.anisotropy=an;if(srgb)t.encoding=T3.sRGBEncoding;return t};
      const map=tx(w.map,true),h=tx(w.h),TW=170,TD=104,geo=new T3.PlaneGeometry(TW,TD),uv=geo.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*TW/TILE+.31,uv.getY(i)*TD/TILE+.12);
      const top=new T3.Mesh(geo,envMat(U,{map,bumpMap:h,bumpScale:.018,roughnessMap:h,roughness:.78,envMapIntensity:.42}));top.rotation.x=-Math.PI/2;top.receiveShadow=true;
      const side=new T3.Mesh(new T3.BoxGeometry(TW,3,TD),envMat(U,{color:0x8a6040}));side.position.y=-1.53;root.add(top,side);
      P=props(U);Object.values(P).forEach(g=>root.add(g));
      const [d,n]=rooms().map(c=>{const t=new T3.CanvasTexture(c);t.wrapS=T3.RepeatWrapping;t.minFilter=T3.LinearFilter;t.generateMipmaps=false;return t});
      sky=new T3.Mesh(new T3.SphereGeometry(1,48,32),new T3.ShaderMaterial({side:T3.BackSide,depthWrite:false,depthTest:false,uniforms:{uD:{value:d},uN:{value:n},uNight:{value:0},uTint:{value:new T3.Color(1,1,1)}},
        vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:`varying vec3 vD;uniform sampler2D uD,uN;uniform float uNight;uniform vec3 uTint;
        void main(){vec3 d=normalize(vD);vec2 q=vec2(atan(d.x,-d.z)/6.28318+.5+.085,clamp(.5+asin(d.y)/1.8151,.004,.996));
          gl_FragColor=vec4(mix(texture2D(uD,q).rgb*uTint,texture2D(uN,q).rgb,uNight),1.);}`}));
      sky.renderOrder=-10;sky.frustumCulled=false;root.add(sky);
      root.traverse(o=>o.layers.set(ENV));[dl,amb].forEach(l=>l.layers.enable(ENV));
      if(gl2){one=new T3.WebGLRenderTarget(1,1);one.texture.encoding=T3.sRGBEncoding;
        rt=new T3.WebGLRenderTarget(4,4,{minFilter:T3.LinearFilter,magFilter:T3.LinearFilter});rt.texture.encoding=T3.sRGBEncoding;rt.texture.generateMipmaps=false;rt.depthTexture=new T3.DepthTexture(4,4,T3.UnsignedIntType);
        quad=new T3.ShaderMaterial({depthTest:false,depthWrite:false,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:FS,
          uniforms:{tC:{value:rt.texture},tD:{value:rt.depthTexture},uPx:{value:new T3.Vector2()},uN:{value:1},uF:{value:1},uFoc:{value:30},uSafe:{value:5},uMax:{value:10},uAp:{value:1.5}}});
        qs=new T3.Scene();const m=new T3.Mesh(new T3.PlaneGeometry(2,2),quad);m.frustumCulled=false;qs.add(m);qc=new T3.Camera()}
      place();
    }
    // 小物依作品大小往外排，作品越大離得越開。az＝預設鏡頭的方位，讓小物一開始就在作品後方兩側
    let az=.49,spread=1;
    function place(){if(!P)return;const e=rad,L=(k,s,b,ry)=>{const g=P[k],x=Math.sign(s)*(Math.abs(s)*spread+e),z=b+e*.75;g.position.set(Math.cos(az)*x-Math.sin(az)*z,0,-Math.sin(az)*x-Math.cos(az)*z);g.rotation.y=az+ry;const A={mug:3.8,plant:3.7,tape:3.4}[k],i=['mug','plant','tape'].indexOf(k);if(A)(g._ao=U.uAO.value[i],g._ao.set(g.position.x+(k==='tape'?Math.cos(az+ry)*2:0),g.position.z-(k==='tape'?Math.sin(az+ry)*2:0),A,.6))};
      L('mug',-8,10,.5);L('books',-23,18,.35);L('plant',11.5,13,0);L('tape',6,4.5,.3);L('pencil',-13,3.5,.95)}
    function render(){
      if(!sky)init();
      U.uSun.value.copy(dl.position).normalize();
      const nt=1-sstep(.2,.36,amb.intensity/base),tn=sky.material.uniforms;tn.uNight.value=nt;U.uDirG.value=dirG*(1+.5*nt);U.uAmbG.value=ambG*(1+.3*nt);
      tn.uTint.value.setRGB(1,1,1).lerp(dl.color,.55).multiplyScalar(clamp(.45+.55*amb.intensity/base/.5,.5,1.12));
      sky.position.copy(camera.position);
      // 轉到小物後面時，把擋在鏡頭和作品中間的小物淡出
      f.copy(controls.target).sub(camera.position);const foc=f.length();f.y=0;const fl=f.length()||1;f.divideScalar(fl);
      Object.values(P).forEach(g=>{v.copy(g.position).sub(controls.target);v.y=0;const k=sstep(-rad*.9-3,-rad*.3+1,v.dot(f));g.visible=k>.02;g.userData.mats.forEach(m=>{m.userData.fade.value=k});if(g._ao)g._ao.w=.6*k;if(g._s!==(k>.5)){g._s=k>.5;g.traverse(o=>{if(o.isMesh)o.castShadow=g._s})}});
      const ac=renderer.autoClear;
      // 裝置跑不動時（連續 40 格平均低於約 20 fps）自動關掉景深，改成一次畫完
      const nw=performance.now(),dt=nw-last;last=nw;if(!lite&&dt<400){slow+=dt;if(++cnt===40){lite=slow/40>50;slow=cnt=0}}
      if(!gl2||lite){camera.layers.enable(ENV);renderer.render(scene,camera);camera.layers.set(0);return}
      renderer.getDrawingBufferSize(sz);if(rt.width!==sz.x||rt.height!==sz.y)rt.setSize(sz.x,sz.y);
      // 1. 更新影子（作品和小物都算進去） 2. 桌面與小物 3. 景深 4. 作品
      camera.layers.enable(ENV);renderer.setRenderTarget(one);renderer.render(scene,camera);
      const au=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;
      camera.layers.set(ENV);renderer.setRenderTarget(rt);renderer.render(scene,camera);renderer.setRenderTarget(null);
      const q=quad.uniforms;q.uPx.value.set(1/sz.x,1/sz.y);q.uN.value=camera.near;q.uF.value=camera.far;q.uFoc.value=foc;q.uSafe.value=rad*.8+1;q.uMax.value=sz.y*.026;q.uAp.value=1.9;
      renderer.render(qs,qc);
      camera.layers.set(0);renderer.autoClear=false;renderer.clearDepth();renderer.render(scene,camera);renderer.autoClear=ac;renderer.shadowMap.autoUpdate=au;
    }
    return{render,layout(o){rad=o.r;if(o.az!=null)az=o.az;if(o.spread)spread=o.spread;place()},show(on){root.visible=on},setBase(b){base=b}};
  }
  return{create};
})();
