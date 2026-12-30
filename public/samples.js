// 範例圖：原創角色「金魚女孩」。全部用程式畫（canvas 路徑），壓克力、紙類、徽章三頁共用同一套圖。
window.SampleArt=(function(){
  const LN='#33182c',OR='#ff6b2c',RD='#e8431d',CR='#fff4e6',NV='#1c2a6b',BL='#3d63e8',AQ='#a9e2ec',YE='#ffc94a',SK='#ffe5d3',PK='#ff9d8f';
  const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=Math.round(w);c.height=Math.round(h);return c};
  const TAU=Math.PI*2;
  const SERIF='"Noto Serif TC","PMingLiU",serif',SANS='"Noto Sans TC","Microsoft JhengHei",sans-serif';

  // ---- 小工具
  function pen(x){
    x.lineJoin=x.lineCap='round';
    const p=(d,fill,w,col)=>{const q=d instanceof Path2D?d:new Path2D(d);if(fill){x.fillStyle=fill;x.fill(q)}if(w){x.lineWidth=w;x.strokeStyle=col||LN;x.stroke(q)}return q};
    const inside=(d,f)=>{x.save();x.clip(d instanceof Path2D?d:new Path2D(d));f();x.restore()};
    const at=(X,Y,s,r,f)=>{x.save();x.translate(X,Y);x.rotate(r||0);Array.isArray(s)?x.scale(s[0],s[1]):x.scale(s,s);f();x.restore()};
    const lg=(a,b,c,d,st)=>{const g=x.createLinearGradient(a,b,c,d);st.forEach(([o,k])=>g.addColorStop(o,k));return g};
    const rg=(a,b,r,st,r0=0)=>{const g=x.createRadialGradient(a,b,r0,a,b,r);st.forEach(([o,k])=>g.addColorStop(o,k));return g};
    const dot=(a,b,r,fill,w,r2,rot)=>{const q=new Path2D;q.ellipse(a,b,r,r2||r,rot||0,0,TAU);return p(q,fill,w)};
    return{x,p,inside,at,lg,rg,dot};
  }
  // 固定亂數，每次畫出來都一樣
  const rnd=s=>()=>(s=(s*16807)%2147483647)/2147483647;

  // ---- 魚鰭：從根部散開的薄紗，尾端漸白
  const FIN=[[0,'#e8431d'],[.34,'#ff6b2c'],[.66,'#ffab7c'],[.88,'#ffe6d6'],[1,'#fffaf5']];
  function fin(k,o){
    const {x,p,inside}=k,n=o.n||30,R=[];
    for(let i=0;i<=n;i++){const u=i/n,a=o.dir+(u-.5)*o.spread,q=Math.sin(Math.PI*Math.pow(u,o.skew||1)),
      L=o.len*(.42+.58*Math.pow(Math.max(0,q),.6))*(1-.13*Math.pow(Math.abs(Math.cos(u*Math.PI*(o.lobes||3))),5)),a2=a+o.curl*(.5+u*.5);
      const mx=o.x+Math.cos(a)*L*.5,my=o.y+Math.sin(a)*L*.5;R.push([mx,my,mx+Math.cos(a2)*L*.55,my+Math.sin(a2)*L*.55])}
    const q=new Path2D;q.moveTo(o.x,o.y);q.quadraticCurveTo(...R[0]);
    for(let i=1;i<=n;i++){const a=R[i-1],b=R[i];q.quadraticCurveTo(a[2],a[3],(a[2]+b[2])/2,(a[3]+b[3])/2)}
    const z=R[n];q.lineTo(z[2],z[3]);q.quadraticCurveTo(z[0],z[1],o.x,o.y);q.closePath();
    const g=x.createRadialGradient(o.x,o.y,0,o.x,o.y,o.len*1.02);(o.col||FIN).forEach(([s,c])=>g.addColorStop(s,c));
    p(q,g);
    inside(q,()=>{
      for(let i=0;i<n;i++){const a=R[i],b=R[i+1],s=Math.sin(i*(o.fold||.7));x.beginPath();x.moveTo(o.x,o.y);x.quadraticCurveTo(...a);x.lineTo(b[2],b[3]);x.quadraticCurveTo(b[0],b[1],o.x,o.y);x.fillStyle=s>0?`rgba(255,255,255,${s*.22})`:`rgba(196,40,20,${-s*.2})`;x.fill()}
      for(let i=2;i<n;i+=3){x.beginPath();x.moveTo(o.x,o.y);x.quadraticCurveTo(...R[i]);x.lineWidth=(o.w||6)*.38;x.strokeStyle='rgba(190,48,20,.42)';x.stroke()}
    });
    p(q,null,o.w||6);
  }

  // ---- 金魚（側面，頭朝左，約 -170…230 寬）
  function fish(x,X,Y,s,rot,flip,ink){
    const k=pen(x),{p,inside,at,rg,dot}=k,c=ink||{a:'#ffb37a',b:OR,c:RD};
    at(X,Y,[flip?-s:s,s],rot,()=>{
      const F=(dir,sp,len,cu,l)=>fin(k,{x:92,y:-6,dir,spread:sp,len,curl:cu,lobes:l||2,fold:.8,n:22,w:7,col:ink&&ink.fin});
      F(-.72,.85,205,.75);F(.78,.9,225,-.8);F(.04,.6,175,.35);
      fin(k,{x:-8,y:-66,dir:-1.05,spread:1.25,len:112,curl:.8,lobes:3,n:18,w:7,col:ink&&ink.fin});
      const b='M-150 6C-146-62-78-100-10-94C52-88 92-46 108-8C96 42 46 90-18 92C-88 94-150 60-150 6Z';
      p(b,rg(-50,-40,190,[[0,c.a],[.45,c.b],[1,c.c]]));
      inside(b,()=>{
        p('M-10-104C10-70 50-66 76-92L90-120-20-130ZM-60 100C-50 52-4 44 30 100Z',CR);
        p('M-160 40C-90 96 40 100 120 10L120 120-160 120Z','rgba(160,24,30,.2)');
        x.lineWidth=4;x.strokeStyle='rgba(150,30,20,.42)';
        for(let c=0;c<5;c++)for(let r=0;r<5;r++){x.beginPath();x.arc(-24+c*27,-56+r*28+(c%2)*14,15,-1.2,1.2);x.stroke()}
        p('M-122-40Q-92-78-46-80',null,11,'rgba(255,255,255,.7)');
      });
      p(b,null,8);
      p('M-62-52Q-34-4-64 48',null,5,'rgba(120,20,30,.55)');
      fin(k,{x:-34,y:34,dir:1.15,spread:.95,len:86,curl:-.7,lobes:2,n:14,w:6,col:ink&&ink.fin});
      dot(-98,-12,25,'#fff',6);dot(-102,-11,16,LN);dot(-108,-18,6,'#fff');
      dot(-78,26,13,'rgba(255,120,120,.65)',0,8);p('M-146 22Q-134 32-124 24',null,6);
    });
  }

  // ---- 角色：頭（原點在臉中央，下巴約 +190）
  function eye(k,s,mood){
    const {x,p,inside,at,lg,dot}=k;
    at(s*98,58,[s,1],0,()=>{
      if(mood==='happy'||(mood==='wink'&&s>0)){p('M-44 14Q0-42 46 12',null,15);p('M46 12L62 2',null,9);return}
      const w='M-42 6C-42-46-20-60 4-60C34-60 46-34 45 4C44 40 26 58 2 58C-24 58-42 40-42 6Z';
      p(w,'#fff');
      inside(w,()=>{
        dot(2,4,41,lg(0,-60,0,62,[[0,'#141a4e'],[.42,'#2748c8'],[.75,'#46a6ee'],[1,'#b8f3f4']]),0,58);
        dot(2,0,17,'#10133d',0,26);
        p('M-46-66H60V-30Q6-52-46-22Z','rgba(18,14,50,.5)');
        x.save();x.scale(s,1);dot(-14,-24,15,'#fff',0,19);dot(17,28,8,'#fff');x.restore();
        p('M-22 40Q2 56 26 40',null,6,'rgba(255,255,255,.55)');
      });
      p('M-42-26C-34-54-16-66 6-66C36-66 50-42 54-14',null,13);p('M50-24L70-34M54-8L72-12',null,8);
      p('M-18 62Q4 68 24 58',null,5);
    });
  }
  const FACE='M-196-30C-204 76-138 160-42 188Q0 198 42 188C138 160 204 76 196-30C190-180-190-180-196-30Z';
  const HAIRG=k=>k.lg(0,-280,0,190,[[0,'#ff8a45'],[.45,'#f9562a'],[1,'#d9341f']]);
  // 雙馬尾＝金魚尾鰭
  function tails(k,sway=0){
    [-1,1].forEach(s=>k.at(s*196,-132,[s,1],0,()=>{
      fin(k,{x:0,y:0,dir:1.22+sway*s,spread:.8,len:400,curl:-.55,lobes:2,fold:.6,n:30,w:9});
      fin(k,{x:0,y:0,dir:.5+sway*s,spread:.95,len:345,curl:.55,lobes:3,fold:.75,n:30,w:9});
      fin(k,{x:0,y:0,dir:-.55+sway*s,spread:.6,len:190,curl:.7,lobes:2,n:16,w:8});
    }));
  }
  function backHair(k){k.p('M-226-40C-250 60-240 130-206 196C-176 214-150 206-130 190L130 190C150 206 176 214 206 196C240 130 250 60 226-40Z',k.lg(0,0,0,210,[[0,'#cf3420'],[1,'#a82424']]),9)}
  function head(k,o={}){
    const {x,p,inside,at,dot}=k,mood=o.mood||'smile';
    // 耳朵、臉
    p(FACE,SK);inside(FACE,()=>{
      p('M-210-40C-190 6-120-6-92 6C-60 30-20-6 8 12C50 34 80-2 120 12C160 20 190 0 210-20V-200H-210Z','rgba(238,130,110,.4)');
      p('M-210 60C-160 190 160 190 210 60V220H-210Z','rgba(255,170,140,.22)');
      [-1,1].forEach(s=>{dot(s*142,112,37,'rgba(255,110,96,.46)',0,23);[-14,2,18].forEach(d=>p(`M${s*142+d} 104l-8 16`,null,4.5,'rgba(226,70,60,.6)'))});
    });
    p(FACE,null,9);
    eye(k,-1,mood);eye(k,1,mood);
    p('M-3 94l5 5',null,6,'#c9705c');
    if(mood==='smile')p('M-28 122Q0 134 28 122Q22 164 0 164Q-22 164-28 122Z','#c62f33',7);
    else if(mood==='shy')p('M-20 132Q-10 144 0 132Q10 144 20 132',null,7);
    else{p('M-40 116Q0 132 40 116Q34 172 0 172Q-34 172-40 116Z','#b8262f',7);inside('M-40 116Q0 132 40 116Q34 172 0 172Q-34 172-40 116Z',()=>{dot(0,176,28,'#ff8a86',0,22)});p('M12 122l8 15 9-17Z','#fff')}
    // 瀏海與頭頂
    const H='M-236 74C-262-60-232-262 0-276C232-262 262-60 236 74C234 116 224 146 206 172C204 118 194 60 176 8C172-6 166-20 158-34C160-4 152 22 138 42C126 4 104-28 76-54C82-14 72 20 48 48C30 6 6-32-26-60C-20-22-36 14-66 40C-72 6-84-22-104-46C-112-6-134 26-166 46C-184 88-200 124-206 172C-224 146-234 116-236 74Z';
    p(H,HAIRG(k));
    inside(H,()=>{
      p('M-250 80C-236 10-216-40-190-70C-206 0-196 90-200 190H-260ZM250 80C236 10 216-40 190-70C206 0 196 90 200 190H260Z','rgba(150,16,30,.28)');
      // 光澤帶
p('M-214-34C-190-104-120-158-34-168L-22-138-44-144-60-112-84-132-112-88-132-108-160-52-176-72-196-24ZM10-169C104-164 178-112 212-40L194-30 180-70 160-50 136-104 114-86 92-128 66-108 46-142 22-138Z','rgba(255,222,160,.8)');
      p('M0-280C-16-220-34-190-70-160M0-280C14-220 40-190 74-164M-104-46C-104-84-96-112-84-138M76-54C78-84 72-112 60-136M158-34C160-70 150-104 134-134M-26-60C-14-84-8-104-8-130M-176 0C-180-40-172-80-158-110',null,5.5,'rgba(130,20,34,.55)');
    });
    p(H,null,9);
    // 呆毛（小魚鰭）
    p('M-6-270C-40-330-4-372 56-366C34-346 44-318 22-272Z',HAIRG(k),8);p('M6-278C2-314 14-338 34-352',null,4.5,'rgba(130,20,34,.55)');
    // 髮飾：水藍蝴蝶結＋鈴鐺
    [-1,1].forEach(s=>at(s*206,-134,[s,1],0,()=>{
      p('M0 0C-26-54-74-64-84-38C-92-10-52 16 0 0ZM0 0C16-58 62-76 80-52C92-24 48 12 0 0Z',BL,8);p('M-62-34Q-36-26-14-8M58-46Q34-28 14-10',null,5,'#9fc0ff');
      p('M-4 6C-22 34-26 56-22 74L-4 60 8 76C12 48 10 24 6 6Z',BL,7);
      dot(0,0,24,YE,7);p('M-14 4H14',null,5);dot(0,11,4,LN);dot(-8,-9,5,'#fff');
    }));
  }

  // 裝金魚的水袋（原點在手上）
  function bag(k,s=1){const {x,p,inside,at,dot,lg}=k;at(0,0,s,0,()=>{
    p('M0 0L-18 62M0 0L16 62',null,7,'#e8431d');
    const b='M-22 66C-90 96-108 160-96 214C-84 268-40 288 0 288C40 288 86 268 98 214C110 160 88 96 22 66C38 54 44 40 40 30C16 44-16 44-40 30C-44 42-38 54-22 66Z';
    p(b,'#f3fcff');inside(b,()=>{p('M-120 146Q-60 126 0 146T120 142V300H-120Z',lg(0,130,0,290,[[0,'#c8f1f6'],[1,'#6cc6e6']]));p('M-120 146Q-60 126 0 146T120 142',null,6,'#fff');
      fish(x,6,204,.37,-.12);dot(-60,186,6,'#fff');dot(-50,168,4,'#fff');dot(66,240,5,'#fff');p('M-76 130Q-84 170-78 214',null,11,'rgba(255,255,255,.9)')});
    p(b,null,8);p('M-26 64Q0 74 26 64',null,12,RD);
  })}

  // 浴衣布料花紋：同心水紋和白點
  function cloth(k,x0,y0,x1,y1){const {x,dot}=k;for(let j=0,Y=y0;Y<y1;Y+=62,j++)for(let X=x0+(j%2)*48;X<x1;X+=96){
    if((j+Math.round(X/48))%3){[20,12].forEach(r=>{x.beginPath();x.arc(X,Y,r,0,TAU);x.lineWidth=4;x.strokeStyle='rgba(190,222,255,.62)';x.stroke()});dot(X,Y,4,'#fff')}
    else fishMark(k,X,Y,.13)}}
  function fishMark(k,X,Y,s){k.at(X,Y,s,-.6,()=>{k.p('M-150 6C-140-80-20-100 90-10C120-60 190-110 230-90C200-50 200 40 236 90C180 100 120 60 90 14C-10 90-140 80-150 6Z','#ff8a52')})}

  // ---- 全身（座標 1120×1336）
  function girl(x,o={}){
    x.save();x.translate(60,-62);
    const k=pen(x),{p,inside,at,dot,lg}=k,NVG=lg(0,660,0,1240,[[0,'#2c45a8'],[1,'#1b2968']]);
    at(500,452,1.02,0,()=>{tails(k);backHair(k)});
    // 腿和木屐
    [[430,-1],[570,1]].forEach(([X,s])=>{
      p(`M${X-36} 1170V1300Q${X} 1326 ${X+36} 1300V1170Z`,SK,9);p(`M${X-34} 1200H${X+34}V1240Q${X} 1252 ${X-34} 1240Z`,'rgba(226,110,90,.35)');
      p(`M${X-58} 1322Q${X-60} 1284 ${X} 1282Q${X+60} 1284 ${X+58} 1322Z`,SK,9);
      p(`M${X-66} 1318H${X+66}Q${X+74} 1346 ${X+60} 1350H${X-60}Q${X-74} 1346 ${X-66} 1318Z`,'#a8553a',9);p(`M${X-46} 1350h30v34h-30zM${X+16} 1350h30v34h-30z`,'#7c3a30',9);
      p(`M${X-40} 1318Q${X-14} 1290 ${X} 1290Q${X+14} 1290 ${X+40} 1318`,null,11,RD)});
    // 腰帶的大蝴蝶結（露在身後，像魚鰭）
    at(500,930,1,0,()=>[-1,1].forEach(s=>at(s*70,-10,[s,1],0,()=>{fin(k,{x:0,y:0,dir:.42,spread:.9,len:240,curl:.5,lobes:2,n:20,w:8,col:[[0,'#f2a51e'],[.5,'#ffc94a'],[1,'#fff0bd']]});fin(k,{x:0,y:0,dir:-.42,spread:.8,len:190,curl:-.3,lobes:2,n:18,w:8,col:[[0,'#f2a51e'],[.5,'#ffc94a'],[1,'#fff0bd']]})})));
    // 浴衣
    const Y='M400 640C376 700 366 780 366 860C350 980 322 1090 300 1200C420 1236 580 1236 700 1200C678 1090 650 980 634 860C634 780 624 700 600 640Z';
    p(Y,NVG);inside(Y,()=>{cloth(k,310,700,720,1230);p('M640 860C600 960 610 1100 640 1240H720V860ZM366 860V930Q500 970 634 930V860Z','rgba(10,14,60,.34)');
      p('M290 1176Q500 1246 710 1176V1250H290Z',OR);p('M290 1176Q500 1246 710 1176',null,7,CR)});
    p('M520 1000C540 1080 552 1150 556 1226',null,7);p(Y,null,9);
    // 領口與腰帶
    p('M448 636L500 740 552 636Z',SK,7);p('M404 640L436 620 524 786 488 846Z',CR,7);p('M596 640L564 620 470 790 506 852Z',CR,7);
    p('M364 846Q500 884 636 846L640 960Q500 1000 360 960Z',lg(0,850,0,980,[[0,'#ffd35c'],[1,'#f7a72b']]),9);p('M362 902Q500 942 638 902',null,16,RD);dot(500,928,25,CR,8);dot(500,928,10,BL);
    // 手臂：左邊揮手，右邊提水袋
    const L='M392 672C330 690 262 716 212 762C196 830 214 906 262 950C312 900 366 860 410 838Z';
    p('M226 806C196 780 176 742 172 706C160 676 170 640 196 640C222 638 236 664 238 690C246 726 262 752 284 772Z',SK,9);p('M178 700C160 690 146 668 152 658C158 650 170 660 176 668C168 640 160 606 172 602C184 598 188 624 192 640C190 612 190 584 204 584C218 584 216 612 216 640C222 618 230 594 242 598C254 604 246 630 240 652C250 640 262 634 268 642C274 654 254 676 242 700Z',SK,8);p('M186 690C196 672 220 672 232 690',null,5,'rgba(201,112,92,.8)');p('M186 692H236V716H190Z',SK);
    p(L,NVG);inside(L,()=>{cloth(k,190,690,420,960);p('M212 762C196 830 214 906 262 950',null,46,OR);p('M236 768C224 830 240 890 278 930',null,7,CR);p('M410 838C360 850 300 890 262 950H420Z','rgba(10,14,60,.3)')});p(L,null,9);
    at(806,846,1,0,()=>bag(k,.98));
    const R='M608 672C670 686 730 716 778 758C800 826 782 900 736 948C688 900 636 862 590 838Z';
    p('M764 796C796 800 826 812 834 836C838 862 820 882 796 878C772 876 758 862 748 850Z',SK,9);p('M806 878Q800 862 808 850M822 870Q814 856 820 844',null,5);
    p(R,NVG);inside(R,()=>{cloth(k,590,690,800,960);p('M778 758C800 826 782 900 736 948',null,46,OR);p('M754 766C770 830 754 888 720 928',null,7,CR);p('M590 838C640 850 700 890 736 950H580Z','rgba(10,14,60,.3)')});p(R,null,9);
    at(500,452,1.02,o.tilt||0,()=>head(k,o));x.restore();
  }
  // 只有頭和雙馬尾（貼紙、徽章、漫畫用），原點在臉中央
  function bust(x,X,Y,s,rot,o={}){const k=pen(x);k.at(X,Y,s,rot||0,()=>{tails(k,o.sway||0);backHair(k);
    if(o.body){const Y='M-104 176C-190 210-250 260-270 380H270C250 260 190 210 104 176Z';k.p(Y,k.lg(0,190,0,380,[[0,'#2c45a8'],[1,'#1b2968']]));k.inside(Y,()=>cloth(k,-270,220,270,400));k.p(Y,null,9);k.p('M-54 172L0 280 54 172Z',SK,7);k.p('M-104 184L-62 160 34 330 0 392Z',CR,7);k.p('M104 184L62 160-44 340-10 400H40Z',CR,7)}
    head(k,o)})}

  // ---- 場景零件
  // 水面漣漪
  function ripple(k,X,Y,r,col,w=4,n=3,flat=1){const {x}=k;x.strokeStyle=col;x.lineCap='round';for(let i=1;i<=n;i++){const R=r*i/n;for(let j=0;j<3;j++){x.beginPath();x.ellipse(X,Y,R,R*flat,0,j*2.1+i*.9,j*2.1+i*.9+1.55);x.lineWidth=w*(1.25-i/n*.6);x.stroke()}}}
  // 青海波
  function waves(k,x0,y0,x1,y1,r,cols){const {x,dot}=k;let j=0;for(let Y=y0;Y<y1+r;Y+=r*.5,j++)for(let X=x0-r+(j%2)*r;X<x1+r*2;X+=r*2){[1,.74,.48,.22].forEach((q,i)=>dot(X,Y+r,r*q,cols[i%cols.length]))}}
  function lantern(k,X,Y,s,col=OR,t=''){const {x,p,inside,at,dot,lg}=k;at(X,Y,s,0,()=>{
    const g=x.createRadialGradient(0,80,10,0,80,190);g.addColorStop(0,'rgba(255,214,120,.5)');g.addColorStop(1,'rgba(255,214,120,0)');x.fillStyle=g;x.fillRect(-190,-110,380,380);
    const b='M-40 18C-84 38-84 122-40 142H40C84 122 84 38 40 18Z';p(b,lg(-80,0,80,0,[[0,col],[.45,'#ffd98a'],[1,col]]));inside(b,()=>{for(let i=0;i<5;i++)p(`M-90 ${36+i*22}Q0 ${50+i*22} 90 ${36+i*22}`,null,3.5,'rgba(120,30,30,.45)')});p(b,null,7);
    p('M-34 4H34V20H-34ZM-34 140H34V156H-34Z',LN,5);p('M0 156V196',null,6,RD);
    if(t){x.fillStyle=LN;x.font=`900 58px ${SERIF}`;x.textAlign='center';x.fillText(t,0,102)}})}
  function firework(k,X,Y,r,cols,n=20){const {x,dot}=k;x.lineCap='round';for(let i=0;i<n;i++){const a=i/n*TAU;[[.24,.52,cols[0],1],[.6,.86,cols[1],.8]].forEach(([p,q,c,w],j)=>{const b=a+j*Math.PI/n;x.beginPath();x.moveTo(X+Math.cos(b)*r*p,Y+Math.sin(b)*r*p);x.lineTo(X+Math.cos(b)*r*q,Y+Math.sin(b)*r*q);x.lineWidth=r*.035*w;x.strokeStyle=c;x.stroke()});dot(X+Math.cos(a)*r,Y+Math.sin(a)*r,r*.028,cols[2])}dot(X,Y,r*.07,cols[2])}
  function lotus(k,X,Y,s){const {p,at}=k;at(X,Y,s,0,()=>{[[-1,1],[1,1]].forEach(([a])=>at(0,0,[a,1],0,()=>{p('M0 0C40-10 92-20 116-56C70-66 24-40 0 0Z','#ff9fae',6);p('M0 0C30-24 70-60 74-100C34-88 6-50 0 0Z','#ffc3c8',6)}));p('M0 4C-34-36-30-84 0-118C30-84 34-36 0 4Z','#fff0ee',6)})}
  function pad(k,X,Y,r,rot=0,flat=.5,col='#3f9d86'){const {x,p}=k,at=k.at;at(X,Y,[r/100,r/100*flat],0,()=>{at(0,0,1,rot,()=>{const q=new Path2D;q.moveTo(0,0);q.arc(0,0,100,.22,TAU-.22);q.closePath();p(q,col,7);for(let i=1;i<9;i++){const a=.22+i*(TAU-.44)/9;p(`M0 0L${Math.cos(a)*78} ${Math.sin(a)*78}`,null,4,'rgba(20,70,70,.45)')}})})}
  function cloud(k,X,Y,s,c){k.at(X,Y,s,0,()=>k.p('M-150 0A34 34 0 0 1-116-40A52 52 0 0 1-22-66A44 44 0 0 1 58-52A36 36 0 0 1 116-28A20 20 0 0 1 150 0Z',c))}
  function txt(x,t,X,Y,px,font,col,w,sc,al='left'){x.font=`900 ${px}px ${font}`;x.textAlign=al;x.lineJoin='round';if(w){x.lineWidth=w;x.strokeStyle=sc;x.strokeText(t,X,Y)}x.fillStyle=col;x.fillText(t,X,Y)}
  function vert(x,t,X,Y,px,font,col,w,sc,gap=1.06){[...t].forEach((c,i)=>txt(x,c,X,Y+i*px*gap,px,font,col,w,sc,'center'))}
  function gray(c){const x=c.getContext('2d');x.save();x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='saturation';x.fillStyle='#808080';x.fillRect(0,0,c.width,c.height);x.restore();return c}

  // ---- 壓克力
  function stand(){const c=canvas(1120,1336);girl(c.getContext('2d'));return c}
  // 多插式：最後面的夜空和最前面的水邊
  function layerBack(q){const W=620,H=640,c=canvas(W*q,H*q),x=c.getContext('2d');x.scale(q,q);const k=pen(x),{p,inside,dot,lg}=k;
    const f='M0 640V300C0 110 140 0 310 0C480 0 620 110 620 300V640Z';inside(f,()=>{
      x.fillStyle=lg(0,0,0,640,[[0,'#17205c'],[.5,'#3149b8'],[.8,'#ff9566'],[1,'#ffc98f']]);x.fillRect(0,0,W,H);
      const g=k.rg(430,190,190,[[0,'rgba(255,240,190,.75)'],[1,'rgba(255,240,190,0)']]);x.fillStyle=g;x.fillRect(200,0,420,420);dot(430,190,82,'#fff0bf');dot(404,168,14,'#fbdc97');dot(456,214,20,'#fbdc97');
      const r=rnd(7);for(let i=0;i<46;i++)dot(r()*620,r()*330,1+r()*2.4,'rgba(255,255,255,.85)');
      firework(k,150,170,104,['#ffc94a','#ff7a3c','#fff']);firework(k,330,84,56,['#a9e2ec','#6f9bff','#fff'],16);
      cloud(k,510,330,.8,'rgba(255,214,190,.75)');cloud(k,70,370,.8,'rgba(255,214,190,.6)');
      p('M0 520C60 470 120 480 180 500C250 440 350 440 420 494C480 460 560 460 620 500V640H0Z','#4a55a8');p('M0 580C90 540 190 560 300 556C430 540 530 566 620 548V640H0Z','#232c6e');
      // 鳥居
      p('M62 640V440H86V640ZM196 640V440H220V640Z',RD);p('M44 464H238V484H44Z',RD);p('M22 410Q141 442 260 410L254 440Q141 462 28 440Z',RD);p('M22 410Q141 442 260 410L262 400Q141 430 20 400Z','#2a1740');
      p('M0 44Q310 170 620 44',null,4,LN);[[96,82],[232,108],[388,108],[524,82]].forEach(([a,b],i)=>lantern(k,a,b,.42,i%2?RD:OR));
    });inside(f,()=>p(f,null,18,CR));return c}
  function layerFront(q){const W=660,H=230,c=canvas(W*q,H*q),x=c.getContext('2d');x.scale(q,q);const k=pen(x),{p,inside,lg,dot}=k;
    pad(k,236,150,74,.6,.62);pad(k,432,148,66,2.6,.62);lotus(k,232,134,.6);lotus(k,436,134,.5);
    fish(x,104,84,.38,.2,true);fish(x,548,88,.36,.15);
    const w='M8 230V150C40 112 84 116 108 148C126 118 172 108 206 146C232 118 276 118 304 150C330 122 372 118 402 150C430 116 474 116 500 148C530 112 572 116 596 148C616 126 640 128 652 146V230Z';
    p(w,BL);inside(w,()=>{waves(k,0,150,660,230,37,['#5b83f5','#dff4fb','#2f50cf','#a9e2ec'])});p(w,null,6);return c}
  // 自訂底座：俯視的小水池
  function base(){const c=canvas(1200,600),x=c.getContext('2d');x.scale(2,2);const k=pen(x),{p,inside,dot,lg}=k,q=new Path2D;q.ellipse(300,150,288,138,0,0,TAU);
    p(q,lg(0,10,0,290,[[0,'#8fdbe8'],[1,'#3f74dc']]));inside(q,()=>{ripple(k,300,150,230,'rgba(255,255,255,.65)',6,4,.48);pad(k,120,110,58,.7,.55);pad(k,176,72,34,2,.55);pad(k,482,196,62,3.4,.55);lotus(k,108,112,.42);lotus(k,496,192,.42);fish(x,240,212,.32,-.1);fish(x,400,90,.27,.12,true)});
    p(q,null,18,CR);p(q,null,5);return c}

  // ---- 本子
  const BW=740,BH=1050;
  const book=(q,f)=>{const c=canvas(BW*q,BH*q),x=c.getContext('2d');x.scale(q,q);f(x,pen(x));return c};
  function deep(x,k){x.fillStyle=k.lg(0,0,0,BH,[[0,'#141c55'],[.55,'#2442b0'],[1,'#3f79dd']]);x.fillRect(0,0,BW,BH)}
  function cover(){return book(2.5,(x,k)=>{const {p,inside,dot}=k;deep(x,k);
    dot(400,470,318,k.lg(0,150,0,790,[[0,'#ffd36a'],[.5,'#ff8f45'],[1,'#ef4a22']]));
    x.save();x.beginPath();x.arc(400,470,318,0,TAU);x.clip();for(let i=0;i<22;i++){x.beginPath();x.moveTo(400,470);x.arc(400,470,330,i*TAU/22,i*TAU/22+TAU/44);x.fillStyle='rgba(255,240,200,.16)';x.fill()}x.restore();
    ripple(k,400,470,430,'rgba(200,232,255,.35)',5,8);
    const r=rnd(11);for(let i=0;i<34;i++){const a=r()*BW,b=r()*BH;dot(a,b,3+r()*8,null,0);x.beginPath();x.arc(a,b,3+r()*9,0,TAU);x.lineWidth=2;x.strokeStyle='rgba(210,240,255,.5)';x.stroke()}
    fish(x,604,150,.6,-.35);fish(x,120,780,.44,.5,true);
    bust(x,408,520,1.06,-.06,{body:1,mood:'smile'});
    waves(k,0,850,BW,BH,74,['#1c2f8e','#dff1fb','#2b4fc4','#ff7a3c']);
    fish(x,636,846,.5,.2);
    p('M0 0H118V640L59 604 0 640Z',CR);vert(x,'金魚祭',59,186,92,SERIF,RD,0,0,1.12);vert(x,'夏夜的水袋',59,446,23,SERIF,NV,0,0,1.25);dot(59,56,27,RD);txt(x,'壱',59,66,28,SERIF,CR,0,0,'center');
    x.fillStyle=CR;x.fillRect(0,962,BW,88);txt(x,'KINGYO MATSURI',40,1018,34,SERIF,NV);txt(x,'同人誌範例',BW-40,1016,24,SANS,RD,0,0,'right');
  })}
  function back(){return book(2.5,(x,k)=>{const {dot,p}=k;deep(x,k);
    [[190,250,150],[560,470,210],[230,760,170]].forEach(([a,b,r])=>ripple(k,a,b,r,'rgba(200,232,255,.42)',5,4));
    pad(k,130,170,92,.5,1,'#3b8f8a');pad(k,628,650,104,2.4,1,'#3b8f8a');pad(k,540,748,52,4,1,'#4ba593');lotus(k,634,662,.8);lotus(k,120,176,.62);
    k.at(370,470,1,0,()=>bag(k,1.05));
    fish(x,560,300,.4,-.5);fish(x,190,560,.46,.35,true);
    waves(k,0,900,BW,BH,74,['#1c2f8e','#dff1fb','#2b4fc4','#ff7a3c']);
    x.fillStyle=CR;x.fillRect(0,1000,BW,50);txt(x,'金魚祭・封底範例',BW/2,1034,22,SANS,NV,0,0,'center');
  })}
  // 漫畫內頁（黑白＋網點），四種分鏡輪流
  function tone(k,X,Y,W,H,st,f){const {x}=k;x.fillStyle='#3a3a3a';for(let b=0,j=0;b<H;b+=st*.5,j++)for(let a=(j%2)*st*.5;a<W;a+=st){const r=st*.42*f(a/W,b/H);if(r>.3){x.beginPath();x.arc(X+a,Y+b,r,0,TAU);x.fill()}}}
  function rays(k,X,Y,R,r0,n,sd){const {x}=k,r=rnd(sd);x.fillStyle='#1a1a1a';for(let i=0;i<n;i++){const a=(i+r()*.8)/n*TAU,w=.006+r()*.012,s=r0*(1+r()*.45);x.beginPath();x.moveTo(X+Math.cos(a)*s,Y+Math.sin(a)*s);x.lineTo(X+Math.cos(a-w)*R,Y+Math.sin(a-w)*R);x.lineTo(X+Math.cos(a+w)*R,Y+Math.sin(a+w)*R);x.fill()}}
  function say(k,X,Y,a,b,t,tx,ty,px=30){const {x,p}=k;const g=Math.atan2(ty-Y,tx-X),q=new Path2D;q.ellipse(X,Y,a,b,0,g+.16,g-.16+TAU);q.lineTo(tx,ty);q.closePath();p(q,'#fff',5,'#1a1a1a');const L=t.split('/');L.forEach((s,i)=>vert(x,s,X+(L.length-1)*px*.62-i*px*1.24,Y-(s.length*px*1.1)/2+px*.86,px,SANS,'#1a1a1a',0,0,1.1))}
  function page(n){const c=canvas(925,1312.5),x=c.getContext('2d'),k=pen(x),{p,dot}=k;x.scale(1.25,1.25);x.fillStyle='#fffefb';x.fillRect(0,0,BW,BH);
    const cell=(X,Y,W,H,f)=>{x.save();x.beginPath();x.rect(X,Y,W,H);x.clip();x.fillStyle='#fff';x.fillRect(X,Y,W,H);x.translate(X,Y);f(W,H);x.restore();x.lineWidth=5;x.strokeStyle='#1a1a1a';x.lineJoin='miter';x.strokeRect(X,Y,W,H)};
    const m=56,w=BW-2*m,sfx=(t,X,Y,px,rot)=>k.at(X,Y,1,rot,()=>txt(x,t,0,0,px,SANS,'#1a1a1a',14,'#fff','center'));
    const water=(W,H,y)=>{tone(k,0,y,W,H-y,11,(a,b)=>.25+b*.7);ripple(k,W*.5,y+(H-y)*.45,W*.42,'#fff',7,4,.35)};
    [()=>{
      cell(m,56,w,360,(W,H)=>{tone(k,0,0,W,H*.72,11,(a,b)=>1-b*.95);dot(W*.76,104,58,'#fff');firework(k,W*.3,130,112,['#fff','#fff','#fff']);p(`M0 ${H}V300Q160 230 300 290T${W} 270V${H}Z`,'#222');[90,250,410,560].forEach((a,i)=>lantern(k,a,210+(i%2)*16,.55,'#ddd'))});
      cell(m,436,300,540,(W,H)=>{tone(k,0,0,W,H,11,(a,b)=>.18+b*.4);bust(x,150,350,.52,-.05,{body:1,mood:'happy'});say(k,222,96,58,80,'開始/了！',176,196)});
      cell(m+320,436,w-320,260,(W,H)=>{rays(k,W/2,H/2,320,112,80,3);fish(x,W/2-8,H/2,.62,-.1)});
      cell(m+320,716,w-320,260,(W,H)=>{water(W,H,120);ripple(k,W/2,190,120,'#1a1a1a',4,3,.4);sfx('嘩啦',W/2,92,60,-.12)});
    },()=>{
      cell(m,56,300,300,(W,H)=>{tone(k,0,0,W,H,11,()=>.4);fish(x,150,170,.7,.1,true)});
      cell(m+320,56,w-320,300,(W,H)=>{bust(x,150,190,.5,.05,{mood:'shy',body:1});say(k,250,76,40,62,'咦？',214,150,28)});
      cell(m,376,w,370,(W,H)=>{rays(k,W/2,H/2,520,190,130,9);bust(x,W/2,H/2+18,.72,0,{mood:'happy',body:1});sfx('好可愛！',W/2,84,64,-.04)});
      cell(m,766,w,210,(W,H)=>{water(W,H,40);[[130,120,.36,0],[330,90,.3,.1],[500,140,.4,-.1]].forEach(([a,b,s,r],i)=>fish(x,a,b,s,r,i%2>0))});
    },()=>{
      cell(m,56,w,560,(W,H)=>{tone(k,0,0,W,H,12,(a,b)=>.7-b*.55);ripple(k,W*.5,300,300,'#fff',8,6);x.save();x.translate(W/2-215,40);x.scale(.385,.385);girl(x,{mood:'happy'});x.restore();say(k,88,140,56,104,'你要不要/一起來？',182,200,28)});
      cell(m,636,304,340,(W,H)=>{tone(k,0,0,W,H,11,(a,b)=>.2+a*.5);k.at(W/2,28,1,.05,()=>bag(k,.98))});
      cell(m+324,636,w-324,340,(W,H)=>{bust(x,152,226,.52,-.08,{mood:'wink',body:1});tone(k,0,0,W,70,11,(a,b)=>.8*(1-b))});
    },()=>{
      cell(m,56,w,250,(W,H)=>{x.fillStyle='#1c1c1c';x.fillRect(0,0,W,H);const r=rnd(5);for(let i=0;i<70;i++)dot(r()*W,r()*H,1+r()*2.4,'#fff');dot(W*.5,120,70,'#fff');p(`M0 ${H}V200Q150 160 320 196T${W} 180V${H}Z`,'#777')});
      cell(m,326,w,420,(W,H)=>{water(W,H,0);pad(k,90,330,84,.5,.7,'#bbb');lotus(k,92,318,.7);fish(x,440,120,.7,-.2);fish(x,190,170,.5,.15,true);fish(x,420,320,.52,.1)});
      cell(m,766,w,210,(W,H)=>{tone(k,0,0,W,H,11,(a)=>.6*(1-a));bust(x,470,120,.42,.05,{mood:'smile',body:1});say(k,170,104,70,78,'明年/也要來喔',330,112,26)});
    }][(n-1)%4]();
    gray(c);txt(x,String(n),n%2?BW-m:m,1018,24,SANS,'#1a1a1a',0,0,n%2?'right':'left');txt(x,'金魚祭',n%2?m:BW-m,1018,18,SERIF,'#777',0,0,n%2?'left':'right');return c}

  // 內封面、內封底：淡色的扉頁
  function endpaper(t){return book(1,(x,k)=>{x.fillStyle='#fff6ea';x.fillRect(0,0,BW,BH);waves(k,0,820,BW,BH,74,['#ffe3cf','#fff6ea','#ffd3b8','#fff6ea']);ripple(k,370,470,210,'rgba(232,67,29,.28)',5,4,.6);fish(x,358,462,.62,-.1);txt(x,t,BW/2,650,30,SERIF,'#b98f7c',0,0,'center')})}

  // ---- 卡片／明信片：白天的水面，留白多，炫光紙才看得到光澤
  function cardFront(w,h){const c=canvas(w,h),x=c.getContext('2d'),k=pen(x),{dot,p}=k,u=Math.min(w,h),land=w>h*1.1,sq=!land&&h<w*1.1;
    x.fillStyle=k.lg(0,0,0,h,[[0,'#fffaf0'],[.5,'#e9f7f8'],[1,'#a5deea']]);x.fillRect(0,0,w,h);
    const cx=land?w*.68:w*.52,cy=land?h*.5:sq?h*.53:h*.52;
    dot(cx,cy,u*.4,k.lg(0,cy-u*.4,0,cy+u*.4,[[0,'#ffd98a'],[1,'#ff9360']]));ripple(k,cx,cy,u*.62,'rgba(255,255,255,.95)',u*.012,6);
    const s=u/1000;
    bust(x,cx,cy+u*.03,s*.84,-.05,{mood:'happy',body:1});
    // 身體下緣沒入水波
    const y0=cy+u*.30;x.save();x.beginPath();x.moveTo(0,h);x.lineTo(0,y0+u*.03);for(let i=0;i<=40;i++)x.lineTo(w*i/40,y0+Math.sin(i*.9)*u*.012);x.lineTo(w,h);x.closePath();x.fillStyle=k.lg(0,y0,0,h,[[0,'#d9f3f6'],[1,'#8fd2e6']]);x.fill();x.lineWidth=u*.01;x.strokeStyle='#fff';x.stroke();x.clip();
    ripple(k,cx,y0+u*.07,u*.5,'rgba(255,255,255,.95)',u*.012,4,.3);x.restore();
    k.at(land?w*.14:w*.16,land?h*.8:h*.88,s,0,()=>{pad(k,0,0,140,.5,.62,'#55b39b');lotus(k,0,-10,1)});fish(x,land?w*.44:w*.68,land?h*.86:h*.87,s*.62,-.08);
    fish(x,land?w*.91:w*.84,land?h*.16:h*.13,s*.44,-.3);
    const T=land?[w*.07,h*.27,u*.15]:sq?[w*.07,h*.16,u*.105]:[w*.08,h*.115,u*.15];
    txt(x,'夏日金魚',T[0],T[1],T[2],SERIF,RD,T[2]*.16,'#fff');txt(x,'SUMMER GREETINGS',T[0]+T[2]*.04,T[1]+T[2]*.5,T[2]*.27,SERIF,NV,T[2]*.09,'#fff');return c}
  function cardBack(w,h,post){const c=canvas(w,h),x=c.getContext('2d'),k=pen(x),{p,dot}=k,u=Math.min(w,h),s=u/1000,land=w>h;
    if(!post){waves(k,0,-u*.1,w,h,u*.1,['#2442b0','#dff1fb','#3d63e8','#a9e2ec']);const R=u*.3;dot(w/2,h/2,R,CR);x.beginPath();x.arc(w/2,h/2,R*.92,0,TAU);x.lineWidth=u*.012;x.strokeStyle=RD;x.stroke();fish(x,w/2-u*.03,h/2-u*.04,s*.84,-.12);txt(x,'金魚祭',w/2,h/2+u*.2,u*.085,SERIF,NV,0,0,'center');return c}
    x.fillStyle='#fffdf8';x.fillRect(0,0,w,h);const m=u*.07;
    for(let i=0;i<5;i++){x.lineWidth=u*.006;x.strokeStyle=RD;x.strokeRect(m+i*u*.078,m,u*.062,u*.082)}
    const sw=u*.2,sh=u*.24,sx=w-m-sw,sy=m;x.save();x.beginPath();x.rect(sx,sy,sw,sh);x.clip();x.fillStyle=AQ;x.fillRect(sx,sy,sw,sh);waves(k,sx,sy+sh*.62,sx+sw,sy+sh,u*.034,['#3d63e8','#dff1fb','#5b83f5','#a9e2ec']);fish(x,sx+sw*.46,sy+sh*.42,s*.4,-.1);x.restore();x.lineWidth=u*.012;x.setLineDash([u*.012,u*.014]);x.strokeStyle='#fffdf8';x.strokeRect(sx,sy,sw,sh);x.setLineDash([]);x.lineWidth=u*.004;x.strokeStyle='#8c8781';x.strokeRect(sx-u*.012,sy-u*.012,sw+u*.024,sh+u*.024);
    txt(x,'POST CARD',m,m+u*.17,u*.052,SERIF,NV);
    x.save();x.globalAlpha=.8;x.lineWidth=u*.006;x.strokeStyle=RD;x.beginPath();x.arc(sx-u*.03,sy+sh*.86,u*.075,0,TAU);x.stroke();x.beginPath();x.arc(sx-u*.03,sy+sh*.86,u*.06,0,TAU);x.stroke();txt(x,'金魚',sx-u*.03,sy+sh*.86+u*.018,u*.046,SERIF,RD,0,0,'center');x.restore();
    const ln=(a,b,d,e)=>{x.beginPath();x.moveTo(a,b);x.lineTo(d,e);x.lineWidth=u*.0035;x.strokeStyle='#a9a39a';x.stroke()};
    if(land){ln(w*.5,h*.36,w*.5,h-m);for(let i=0;i<4;i++)ln(w*.55,h*(.56+i*.11),w-m,h*(.56+i*.11));ripple(k,w*.26,h*.72,u*.2,'rgba(61,99,232,.22)',u*.008,4,.5);fish(x,w*.26,h*.7,s*.62,-.06)}
    else{ln(m,h*.56,w-m,h*.56);for(let i=0;i<4;i++)ln(m,h*(.65+i*.075),w-m,h*(.65+i*.075));ripple(k,w*.5,h*.42,u*.24,'rgba(61,99,232,.22)',u*.008,4,.4);fish(x,w*.48,h*.41,s*.56,-.06)}
    return c}

  // ---- 貼紙
  function stickers(){const mk=(w,h,f)=>{const c=canvas(w*1.6,h*1.6),x=c.getContext('2d');x.scale(1.6,1.6);f(x,pen(x));return c};
    return [
      mk(490,360,x=>bust(x,245,196,.5,-.04,{mood:'wink'})),
      mk(500,370,x=>fish(x,176,190,1)),
      mk(230,320,(x,k)=>k.at(113,8,1,0,()=>bag(k,1.02))),
      mk(420,320,(x,k)=>{const {p,inside,dot}=k,b='M60 20H360C394 20 410 44 410 76V176C410 210 392 232 358 232H214C196 262 160 296 112 304C134 280 140 258 138 232H60C26 232 10 210 10 176V76C10 44 26 20 60 20Z';p(b,YE);inside(b,()=>{for(let i=0;i<9;i++)for(let j=0;j<7;j++)dot(20+i*50+(j%2)*25,214-j*22,Math.max(0,8-j*1.5),'rgba(255,122,50,.55)')});p(b,null,9);k.at(210,126,1,-.05,()=>txt(x,'好耶！',12,38,104,SANS,RD,20,'#fff','center'))}),
      // 刨冰
      mk(280,340,(x,k)=>{const {p,inside,dot,lg}=k,i='M32 170C10 120 56 104 62 84C72 40 110 18 142 18C178 18 210 44 216 84C224 104 270 120 248 170Z';p('M172 40L236 8',null,16);p('M172 40L236 8',null,7,CR);p(i,'#f4fdff');inside(i,()=>{p('M20 0H260V104C240 92 226 126 206 120C190 112 182 146 160 142C142 138 136 112 116 118C100 126 92 146 74 138C58 128 50 110 30 118Z',lg(0,20,0,140,[[0,'#ff8a5c'],[1,RD]]));p('M92 60Q106 40 132 38',null,10,'rgba(255,255,255,.75)');[[70,152],[128,160],[196,150]].forEach(([a,b])=>dot(a,b,6,AQ))});p(i,null,9);
        const c='M20 168H260C256 226 220 262 180 272V296H214V322H66V296H100V272C60 262 24 226 20 168Z';p(c,lg(20,0,260,0,[[0,'#7fc4f2'],[.5,'#dff4fb'],[1,'#5f92ee']]));inside(c,()=>{p('M10 196Q36 182 60 196T112 196T164 196T216 196T268 196',null,8,BL);p('M58 214Q70 244 98 256',null,9,'#fff')});p(c,null,9);dot(142,24,17,RD,8);dot(136,19,5,'#fff')}),
      // 蘋果糖
      mk(210,340,(x,k)=>{const {p,inside,dot,rg}=k;p('M105 190V326',null,24);p('M105 190V326',null,11,'#e9c08a');const a='M105 40C150 14 200 46 196 112C192 176 150 206 105 200C60 206 18 176 14 112C10 46 60 14 105 40Z';p(a,rg(80,80,140,[[0,'#ff8a5c'],[.5,RD],[1,'#b01f24']]));inside(a,()=>{p('M36 110Q36 66 74 56',null,14,'rgba(255,255,255,.85)');dot(38,134,7,'rgba(255,255,255,.85)');p('M10 160Q104 216 200 160V220H0Z','#ffc070')});p(a,null,9)})
    ]}

  // ---- 徽章：重點都放在中央，圓形、方形、愛心都不會切到
  function badge(){const n=1200,c=canvas(n,n),x=c.getContext('2d'),k=pen(x),{dot}=k;x.fillStyle='#2442b0';x.fillRect(0,0,n,n);
    waves(k,0,-100,n,n,100,['#2442b0','#8fc5ee','#3d63e8','#a9e2ec']);
    dot(600,600,452,CR);dot(600,600,428,k.lg(0,200,0,1000,[[0,'#ffd36a'],[1,'#ff7a3c']]));
    x.save();x.beginPath();x.arc(600,600,428,0,TAU);x.clip();for(let i=0;i<24;i++){x.beginPath();x.moveTo(600,600);x.arc(600,600,440,i*TAU/24,i*TAU/24+TAU/48);x.fillStyle='rgba(255,246,214,.3)';x.fill()}
    bust(x,600,614,.92,0,{mood:'wink',body:1});x.restore();
    bust(x,600,614,.92,0,{mood:'wink'});return c}

  // ---- 鮮豔色範例：螢光色的金魚，最容易印不出來
  function vivid(){const n=1200,c=canvas(n,n),x=c.getContext('2d'),k=pen(x);
    [['#00e5ff','#2b3cff'],['#39ff14','#00c853'],['#ff2bd6','#8a2bff'],['#ffe600','#ff5a00']].forEach(([a,b],i)=>{const X=i%2*600,Y=(i>>1)*600;x.fillStyle=k.lg(X,Y,X+600,Y+600,[[0,a],[1,b]]);x.fillRect(X,Y,600,600)});
    ripple(k,600,600,560,'rgba(255,255,255,.55)',12,6);
    const f=(a,b,d)=>({a,b,c:d,fin:[[0,d],[.45,b],[.85,a],[1,'#fff']]});
    fish(x,300,300,.98,-.2,false,f('#fff36b','#ffe600','#ff8a00'));fish(x,900,310,.98,.2,true,f('#ff9bf0','#ff2bd6','#a800ff'));
    fish(x,300,900,.98,.15,false,f('#a8fff6','#00f0ff','#0077ff'));fish(x,900,900,.98,-.15,true,f('#c8ff8a','#39ff14','#00a844'));return c}

  // 網頁字型比圖晚載入時，等字型好了再通知各頁重畫
  const CH='金魚祭夏夜的水袋壱同人誌範例封底內面日好耶開始了咦可愛你要不一起來明年也喔嘩啦！？・KINGYOMATSURIPOSTCARDEGabcdef0123456789';
  const ready=document.fonts&&document.fonts.load?Promise.race([Promise.all(['"Noto Serif TC"','"Noto Sans TC"'].map(f=>document.fonts.load(`900 40px ${f}`,CH))),new Promise((_,n)=>setTimeout(n,15000))]).then(()=>true,()=>false):Promise.resolve(false);
  return{ready,stand,layerBack,layerFront,base,cover,back,page,endpaper,cardFront,cardBack,stickers,badge,vivid};
})();
