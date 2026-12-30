// 擺攤遊戲的模型：人物（客人、路人、鄰攤）、自己的雙手、整個會場。全部由程式產生，沒有外部模型檔
// 做法：把很多小零件（圓角方塊、橢圓球、漸細的管子）合併成一個帶頂點顏色的形狀，畫起來快，細節也夠
window.StallModels=function(T,R,scene,keep){
  const TAU=Math.PI*2,sat=x=>x<0?0:x>1?1:x,lerp=(a,b,t)=>a+(b-a)*t;
  let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647},pick=a=>a[rnd()*a.length|0];

  // ---- 基本形狀
  function box(w,h,d,r=.01){ // 圓角方塊
    const g=new T.BoxGeometry(1,1,1,5,5,5),p=g.attributes.position,n=g.attributes.normal,H=[w/2,h/2,d/2];r=Math.min(r,...H);
    for(let i=0;i<p.count;i++){const v=[p.getX(i),p.getY(i),p.getZ(i)].map((q,k)=>{const a=Math.abs(q);return Math.sign(q)*(a>.4?H[k]:a>.2?H[k]-r*.3:(H[k]-r)*(a/.1))}),c=v.map((q,k)=>Math.max(-(H[k]-r),Math.min(H[k]-r,q))),q=v.map((a,k)=>a-c[k]),l=Math.hypot(...q)||1,m=q.map(a=>a/l);
      p.setXYZ(i,c[0]+m[0]*r,c[1]+m[1]*r,c[2]+m[2]*r);n.setXYZ(i,m[0],m[1],m[2])}
    return g;
  }
  const ell=(a,b,c,s=20)=>{const g=new T.SphereGeometry(1,s,Math.ceil(s*.7));g.scale(a,b,c);return g};
  const cyl=(r,h,r2=r,s=18)=>new T.CylinderGeometry(r2,r,h,s);
  // 沿著曲線的管子：r(t) 是粗細，flat 是厚度比例，out 是朝外的方向（頭髮用）
  function tube(p0,p1,p2,r,flat=1,segs=10,out,rad=8){
    const V=a=>new T.Vector3(...a),A=V(p0),B=V(p1),C=V(p2),P=[],I=[],q=new T.Vector3(),d=new T.Vector3(),s=new T.Vector3(),o=new T.Vector3();
    for(let j=0;j<=segs;j++){const t=j/segs,u=1-t;q.set(0,0,0).addScaledVector(A,u*u).addScaledVector(B,2*u*t).addScaledVector(C,t*t);d.set(0,0,0).addScaledVector(A,-2*u).addScaledVector(B,2*u-2*t).addScaledVector(C,2*t).normalize();
      o.copy(out?V(out):Math.abs(d.z)<.8?new T.Vector3(0,0,1):new T.Vector3(0,1,0));if(out)o.copy(q).sub(V(out));o.addScaledVector(d,-o.dot(d)).normalize();s.crossVectors(d,o).normalize();
      const w=r(t);for(let i=0;i<rad;i++){const a=i/rad*TAU;P.push(q.x+s.x*Math.cos(a)*w+o.x*Math.sin(a)*w*flat,q.y+s.y*Math.cos(a)*w+o.y*Math.sin(a)*w*flat,q.z+s.z*Math.cos(a)*w+o.z*Math.sin(a)*w*flat)}
      if(j<segs)for(let i=0;i<rad;i++){const a=j*rad+i,b=j*rad+(i+1)%rad;I.push(a,a+rad,b,b,a+rad,b+rad)}}
    const n=P.length/3;P.push(...p0,...p2);for(let i=0;i<rad;i++){const e=segs*rad;I.push(n,i,(i+1)%rad,n+1,e+(i+1)%rad,e+i)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g;
  }
  const lathe=(pts,sz=1,s=28)=>{const g=new T.LatheGeometry(pts.map(([x,y])=>new T.Vector2(x,y)),s);g.scale(1,1,sz);g.computeVertexNormals();return g};
  const E=new T.Euler(),Q=new T.Quaternion(),M4=new T.Matrix4();
  const mat=t=>M4.compose(new T.Vector3(...(t.p||[0,0,0])),Q.setFromEuler(E.set(...(t.r||[0,0,0]))),new T.Vector3(...(t.s||[1,1,1])));
  const tf=(g,t)=>g.applyMatrix4(mat(t));
  const cc={},lin=c=>cc[c]||(cc[c]=new T.Color(c).convertSRGBToLinear());
  // 合併 [形狀, 顏色, {p,r,s}]
  function mold(list,uv){
    let nv=0,ni=0;for(const [g] of list){nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count}
    const P=new Float32Array(nv*3),N=new Float32Array(nv*3),C=new Float32Array(nv*3),U=uv&&new Float32Array(nv*2),I=new Uint32Array(ni);let a=0,b=0;
    for(const [g,c,t] of list){if(t)tf(g,t);const p=g.attributes.position,n=g.attributes.normal,k=c?lin(c):null,vc=g.attributes.color,m=p.count;P.set(p.array.subarray(0,m*3),a*3);N.set(n.array.subarray(0,m*3),a*3);
      if(vc&&!c)C.set(vc.array,a*3);else for(let i=0;i<m;i++){C[(a+i)*3]=k?k.r:1;C[(a+i)*3+1]=k?k.g:1;C[(a+i)*3+2]=k?k.b:1}
      if(U&&g.attributes.uv)U.set(g.attributes.uv.array,a*2);
      if(g.index)for(let i=0;i<g.index.count;i++)I[b++]=g.index.array[i]+a;else for(let i=0;i<m;i++)I[b++]=a+i;a+=m;g.dispose()}
    const o=new T.BufferGeometry();o.setAttribute('position',new T.BufferAttribute(P,3));o.setAttribute('normal',new T.BufferAttribute(N,3));o.setAttribute('color',new T.BufferAttribute(C,3));if(U)o.setAttribute('uv',new T.BufferAttribute(U,2));o.setIndex(new T.BufferAttribute(I,1));return o;
  }

  // ---- 材質：像公仔一樣的霧面，邊緣有一圈柔光
  const rim=(m,k)=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>',`gl_FragColor.rgb+=vec3(1.,.9,.78)*pow(1.-saturate(dot(normalize(normal),normalize(vViewPosition))),3.)*${k.toFixed(2)};\n#include <dithering_fragment>`)};m.customProgramCacheKey=()=>'rim'+k;return m};
  const std=x=>{const m=new T.MeshStandardMaterial({roughness:.7,metalness:0,envMapIntensity:.75,...x});if(typeof x.color==='string')m.color.copy(lin(x.color));return keep(m)};
  const clay=rim(std({vertexColors:true,roughness:.62}),.1),fuzzy=rim(std({vertexColors:true,roughness:1}),.32),shiny=std({vertexColors:true,roughness:.2}),white=std({color:'#fdfaf3',roughness:.6});
  // 臉和頭髮：下半張臉不要被頭頂的燈照得灰灰的，補一點暖色的透光
  const glow=m=>{const f=m.onBeforeCompile,k=m.customProgramCacheKey();m.onBeforeCompile=s=>{f&&f(s);s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vec3(.36,.29,.265);')};m.customProgramCacheKey=()=>'glow'+(k.length<20?k:'');return m};
  const skin=glow(rim(std({vertexColors:true,roughness:.62}),.06));
  // 環境反光：用發光的天花板燈管做一張小環境圖，壓克力和徽章才有會場的反光
  {const s=new T.Scene(),b=(w,h,d,x,y,z,c,k)=>{const m=new T.MeshBasicMaterial({color:lin(c).clone().multiplyScalar(k),side:T.DoubleSide}),e=new T.Mesh(new T.BoxGeometry(w,h,d),m);e.position.set(x,y,z);s.add(e)};
    b(20,9,20,0,3,0,'#dfd2c4',.6);b(20,.1,20,0,-1.4,0,'#b8a796',.5);for(let i=-3;i<=3;i++)b(.7,.1,14,i*2.6,6.6,0,'#fff6e8',3.6);b(.1,4,12,-9.6,3,0,'#dfeaff',1.6);
    const pm=new T.PMREMGenerator(R),rt=pm.fromScene(s,.03);scene.environment=rt.texture;keep(rt);pm.dispose();s.traverse(e=>{if(e.isMesh){e.geometry.dispose();e.material.dispose()}})}
  const FOG='#f3cfa8';scene.background=lin(FOG).clone();scene.fog=new T.Fog(0,6,26);scene.fog.color.copy(lin(FOG));
  scene.add(new T.HemisphereLight(0xfff8f0,0xc7a78c,.3));
  const mesh=(g,m,cast)=>{const e=new T.Mesh(g,m);e.castShadow=!!cast;e.receiveShadow=true;return e};
  const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=keep(new T.CanvasTexture(c));t.encoding=T.sRGBEncoding;t.anisotropy=4;return t};

  // ---- 臉：動畫風的眼睛、眉毛、嘴巴，畫在臉部的弧面上
  const LINE='#3a2026';
  function drawFace(x,w,h,eye,kind){
    x.setTransform(w/640,0,0,h/490,0,0);x.lineCap=x.lineJoin='round';const cy=232;
    for(const s of [-1,1]){x.save();x.translate(320+s*112,cy);x.scale(s,1);
      if(kind==='joy'||kind==='blink'){x.strokeStyle=LINE;x.lineWidth=11;x.beginPath();if(kind==='joy'){x.moveTo(-40,18);x.quadraticCurveTo(2,-46,44,14)}else{x.moveTo(-40,8);x.quadraticCurveTo(2,40,44,4);x.moveTo(40,8);x.lineTo(54,14)}x.stroke()}
      else{const top=kind==='mad'?-22:-52;x.save();x.beginPath();x.moveTo(-40,top+20);x.quadraticCurveTo(0,top-14,42,top+18);x.quadraticCurveTo(48,30,22,50);x.quadraticCurveTo(-6,60,-30,44);x.quadraticCurveTo(-46,14,-40,top+20);x.closePath();x.fillStyle='#fffdf9';x.fill();x.clip();
        const g=x.createLinearGradient(0,-52,0,54);g.addColorStop(0,'#1d1420');g.addColorStop(.42,eye[0]);g.addColorStop(1,eye[1]);x.fillStyle=g;x.beginPath();x.ellipse(0,2,32,50,0,0,TAU);x.fill();x.fillStyle='rgba(20,10,20,.85)';x.beginPath();x.ellipse(0,-2,13,22,0,0,TAU);x.fill();
        x.fillStyle='rgba(255,255,255,.35)';x.beginPath();x.ellipse(0,38,22,14,0,0,TAU);x.fill();x.fillStyle='rgba(40,20,40,.28)';x.fillRect(-60,top-20,130,34);x.restore();
        x.fillStyle='#fff';x.beginPath();x.ellipse(-s*11,-18,10,13,0,0,TAU);x.fill();x.beginPath();x.arc(s*13,22,5.5,0,TAU);x.fill();
        x.strokeStyle=LINE;x.lineWidth=13;x.beginPath();x.moveTo(-42,top+22);x.quadraticCurveTo(0,top-18,45,top+18);x.stroke();x.lineWidth=8;x.beginPath();x.moveTo(42,top+14);x.lineTo(58,top+6);x.moveTo(44,top+24);x.lineTo(58,top+22);x.stroke();
        x.lineWidth=4;x.globalAlpha=.6;x.beginPath();x.moveTo(-20,53);x.quadraticCurveTo(4,60,26,48);x.stroke();x.beginPath();x.moveTo(-28,top-8);x.quadraticCurveTo(6,top-30,38,top-8);x.stroke();x.globalAlpha=1}
      x.strokeStyle='#5a3530';x.lineWidth=8;x.beginPath();if(kind==='mad'){x.moveTo(-44,-54);x.quadraticCurveTo(0,-76,42,-94)}else{const u=kind==='joy'?-12:0;x.moveTo(-34,-92+u);x.quadraticCurveTo(4,-112+u,42,-92+u)}x.stroke();
      const b=x.createRadialGradient(20,82,2,20,82,44);b.addColorStop(0,kind==='mad'?'rgba(255,80,50,.5)':'rgba(255,110,100,.42)');b.addColorStop(1,'rgba(255,110,100,0)');x.fillStyle=b;x.fillRect(-40,30,120,100);x.restore()}
    x.fillStyle='rgba(190,90,70,.55)';x.beginPath();x.ellipse(320,cy+58,6,4,0,0,TAU);x.fill();x.strokeStyle='#8c3a36';x.lineWidth=7;x.beginPath();
    if(kind==='joy'){x.moveTo(280,cy+90);x.quadraticCurveTo(320,cy+100,360,cy+90);x.quadraticCurveTo(352,cy+146,320,cy+146);x.quadraticCurveTo(288,cy+146,280,cy+90);x.closePath();x.fillStyle='#a5313a';x.fill();x.stroke();x.fillStyle='#ff8d8d';x.beginPath();x.ellipse(320,cy+132,20,10,0,0,TAU);x.fill()}
    else if(kind==='mad'){x.moveTo(292,cy+114);x.quadraticCurveTo(320,cy+88,348,cy+114);x.stroke()}else{x.moveTo(296,cy+98);x.quadraticCurveTo(320,cy+118,344,cy+98);x.stroke()}
  }
  const EYES=[['#7a3c14','#f0a24a'],['#1f3f9c','#7cc4ff'],['#1f6b4c','#8fe0a8'],['#6a2a7c','#e39bff'],['#8c1f2c','#ff9a8a']],faceM={};
  const faces=i=>faceM[i]||(faceM[i]=Object.fromEntries(['ok','mad','joy','blink'].map(k=>[k,glow(std({map:canvas(512,392,(x,w,h)=>drawFace(x,w,h,EYES[i],k)),transparent:true,roughness:.62,polygonOffset:true,polygonOffsetFactor:-2}))])));
  const faceG=keep((()=>{const g=new T.SphereGeometry(1,28,20,Math.PI/2-.98,1.96,Math.PI/2-.72,1.5);g.scale(.2015,.2065,.1965);return g})());

  // ---- 頭髮：頭皮＋一束一束的髮片。座標以頭的中心為原點
  const O=[0,0,0],taper=(w,a=.25)=>t=>w*Math.pow(Math.sin(Math.PI*Math.min(1,a+t*(1-a))),.75)+.002;
  function hair(L,st,c){
    const hi=c,cap=new T.SphereGeometry(1,30,20,Math.PI/2+1.02,TAU-2.04,0,2.02);cap.scale(.219,.222,.214);L.push([cap,hi]);
    const topc=new T.SphereGeometry(1,30,10,0,TAU,0,1.0);topc.scale(.2205,.2235,.2155);L.push([topc,hi]);
    const lock=(p0,p1,p2,w,f=.34,s=10)=>L.push([tube(p0,p1,p2,taper(w),f,s,O),hi]);
    const at=(a,y,k=1)=>{const r=Math.sqrt(Math.max(.02,1-(y/.225)*(y/.225)));return[Math.sin(a)*.222*r*k,y,Math.cos(a)*.216*r*k]};
    const part=st==='side'||st==='pony'?.35:0;
    for(let i=-4;i<=4;i++){const a=i*.235,q=Math.abs(i),tip=(st==='hime'?.052:.045+.012*(i&1?1:-1))-(q>2?.05*(q-2):0);lock(at(part+a*.35,.19,1.02),at(a*.95+part*.4,.165,1.12),at(a*1.04-(part?.12:0),tip,1.05),.052)}
    for(const s of [-1,1]){const n=st==='short'||st==='spiky'?-.06:st==='hime'?-.2:-.15;lock(at(s*1.12,.12,1.03),at(s*1.22,0,1.13),[s*.2,n,.075],.04,.5);lock(at(s*1.4,.13,1.03),at(s*1.5,-.02,1.1),[s*.205,n+.02,.02],.045,.5)}
    const back=(y,n,w,out=1.08)=>{for(let i=0;i<n;i++){const a=Math.PI+(i-(n-1)/2)*(2.7/n),e=at(a,-.1,out);lock(at(a,.1,1.0),at(a,-.04,1.16),[e[0]*(y<-.3?.95:1),y+Math.sin(i*5)*.012,e[2]*(y<-.3?1.0:.92)],w,.45,12)}};
    if(st==='bob'||st==='hime')back(-.2,8,.062,1.2);
    if(st==='short'||st==='side')back(-.135,8,.056,.98);
    if(st==='long')back(-.47,9,.066,1.12);
    if(st==='spiky'){back(-.12,7,.055,1);for(let i=0;i<13;i++){const a=i*2.4,y=.06+(i%4)*.045,p=at(a,y,.95),q=at(a,y,1.12),o=at(a,y+.035,1.3);if(Math.cos(a)>.75&&y<.12)continue;lock(p,q,o,.055,.6)}}
    if(st==='pony'||st==='twin'||st==='bun')back(-.1,8,.055,.93);
    if(st==='pony'){L.push([ell(.034,.034,.026),OR2,{p:[0,.13,-.215]}]);for(let i=-2;i<=2;i++)lock([i*.012,.13,-.215],[i*.05,.12,-.37],[i*.045,-.25+Math.abs(i)*.03,-.3],.05,.7,14)}
    if(st==='twin')for(const s of [-1,1]){L.push([ell(.03,.034,.03),OR2,{p:[s*.185,.13,-.08]}]);for(let i=-1;i<=1;i++)lock([s*.19,.13,-.08+i*.012],[s*.37,.17,-.09+i*.05],[s*(.31+i*.015),-.26+Math.abs(i)*.04,-.05+i*.05],.05,.75,14)}
    if(st==='bun')for(const s of [-1,1]){L.push([ell(.075,.072,.072),hi,{p:[s*.145,.2,-.05]}]);L.push([tube([s*.1,.16,0],[s*.13,.2,.05],[s*.2,.2,-.02],()=>.012,1,10),hi])}
  }
  const OR2='#ff5a1f';
  // ---- 人物。p:{hair,hc,eye,skin,top,sub,bottom,skirt,outfit,acc}
  const SKIN=['#ffdfcc','#f8d2b8','#ffe8da'],geo=new Map();
  function parts(p){
    if(geo.has(p))return geo.get(p);const sk=SKIN[p.skin||0],top=p.top,sub=p.sub||'#fffaf0',bot=p.bottom||'#39405a',H=[],B=[],has=a=>(p.acc||[]).includes(a);
    // 頭
    H.push([ell(.2,.205,.195,32),sk]);for(const s of [-1,1])H.push([ell(.022,.04,.03,12),sk,{p:[s*.198,-.02,-.005],r:[0,0,s*.15]}]);
    hair(H,p.hair,p.hc);
    if(has('glasses'))for(const s of [-1,1]){H.push([new T.TorusGeometry(.049,.0052,8,28),'#2b2530',{p:[s*.069,.008,.203],r:[0,s*.3,0]}],[tube([s*.115,.015,.185],[s*.19,.02,.13],[s*.21,0,.02],()=>.004,1,8),'#2b2530']);if(s>0)H.push([tube([-.022,.012,.212],[0,.02,.216],[.022,.012,.212],()=>.004,1,6),'#2b2530'])}
    if(has('cat')){H.push([new T.TorusGeometry(.226,.009,8,36,Math.PI),'#2b2530',{p:[0,.005,.005]}]);for(const s of [-1,1])H.push([tube([s*.12,.18,0],[s*.15,.26,0],[s*.165,.325,0],t=>.058*(1-t)+.004,.45,8),p.hc],[tube([s*.122,.195,.02],[s*.148,.25,.02],[s*.16,.296,.012],t=>.034*(1-t)+.002,.35,8),'#ffb3c4'])}
    if(has('beret'))H.push([ell(.2,.07,.19,24),top,{p:[.03,.215,-.02],r:[.05,0,-.2]}],[cyl(.008,.03),top,{p:[.045,.29,-.02]}]);
    if(has('cap')){const g=new T.SphereGeometry(1,28,12,0,TAU,0,1.32);g.scale(.234,.225,.228);H.push([g,top,{p:[0,.03,0]}],[box(.25,.014,.15,.007),sub,{p:[0,.092,.27],r:[.16,0,0]}],[ell(.014,.01,.014,10),sub,{p:[0,.257,0]}])}
    if(has('witch'))H.push([cyl(.32,.012,.32,36),'#33264f',{p:[0,.13,0],r:[-.1,0,0]}],[tube([0,.12,0],[.01,.32,-.03],[.1,.47,-.09],t=>.2*(1-t)+.012,1,14,undefined,20),'#33264f'],[cyl(.195,.04,.185,32),OR2,{p:[0,.165,-.004],r:[-.1,0,0]}]);
    if(has('ribbon'))for(const s of [-1,1])H.push([ell(.055,.036,.022,14),OR2,{p:[.1+s*.045,.215,.06],r:[0,.3,s*.35-.35]}],s>0?[ell(.018,.018,.018,10),'#d9431a',{p:[.1,.212,.07]}]:[ell(.001,.001,.001,6),OR2]);
    if(has('mask')){const g=new T.SphereGeometry(1,20,10,Math.PI/2-.72,1.44,Math.PI/2+.2,.72);g.scale(.209,.215,.21);H.push([g,'#f4f7fb'])}
    if(has('phones')){H.push([new T.TorusGeometry(.232,.012,8,36,Math.PI),'#f4f0ea',{p:[0,0,-.01]}]);for(const s of [-1,1])H.push([cyl(.05,.035,.05,20),OR2,{p:[s*.225,-.02,-.01],r:[0,0,Math.PI/2]}])}
    // 身體
    const long=p.outfit==='dress'||p.outfit==='yukata',body=[[0,-.05],[.128,-.05],[.134,0],[.122,.12],[.13,.26],[.134,.345],[.118,.41],[.078,.452],[.046,.465],[0,.466]];
    B.push([lathe(body,.78),top],[cyl(.044,.1,.04),sk,{p:[0,.49,0]}]);
    if(p.outfit==='tee')B.push([new T.TorusGeometry(.053,.008,8,24),sub,{p:[0,.458,.002],r:[Math.PI/2,0,0]}],[tube([-.03,.27,.112],[0,.325,.116],[.03,.27,.112],()=>.012,.5,8),sub],[ell(.02,.02,.008,12),sub,{p:[0,.3,.113]}]);
    if(p.outfit==='hoodie')B.push([tube([-.09,.44,.03],[0,.36,.17],[.09,.44,.03],()=>.028,.8,14),top],[ell(.12,.085,.06,20),top,{p:[0,.4,-.105]}],[box(.17,.085,.03,.014),top,{p:[0,.06,.094]}],...[-1,1].map(s=>[tube([s*.025,.4,.105],[s*.03,.36,.122],[s*.028,.31,.118],()=>.0045,1,6),sub]),[lathe([[.125,-.065],[.139,-.06],[.139,-.02],[.13,-.015]],.79),sub]);
    if(p.outfit==='jacket')B.push([ell(.07,.2,.05,20),sub,{p:[0,.22,.072]}],...[-1,1].flatMap(s=>[[tube([s*.05,.45,.05],[s*.085,.3,.13],[s*.07,-.05,.105],()=>.02,.5,12),top],[box(.05,.075,.012,.005),top,{p:[s*.055,.42,.083],r:[-.3,s*.4,s*.5]}],[box(.05,.05,.012,.005),sub,{p:[s*.085,.1,.1],r:[0,s*.5,0]}]]));
    if(p.outfit==='sailor')B.push([lathe([[.05,.47],[.1,.44],[.142,.385],[.138,.375],[.09,.43]],.84),sub],[box(.19,.12,.012,.005),sub,{p:[0,.38,-.108],r:[.1,0,0]}],...[-1,1].flatMap(s=>[[ell(.038,.022,.014,12),OR2,{p:[s*.034,.345,.113],r:[0,0,s*.35]}],[tube([0,.345,.115],[s*.02,.3,.125],[s*.035,.25,.115],t=>.013*(.6+t*.5),.35,8),OR2]]),[ell(.013,.013,.013,10),'#d9431a',{p:[0,.345,.122]}]);
    if(p.outfit==='yukata')B.push([lathe([[.128,.1],[.142,.1],[.146,.16],[.142,.22],[.128,.22]],.8),sub],...[-1,1].map(s=>[tube([s*.06,.46,.03],[s*.05,.36,.12],[-s*.05,.2,.115],()=>.017,.5,12),s>0?sub:top]),[ell(.075,.055,.04,16),sub,{p:[0,.16,-.13]}]);
    if(p.outfit==='shirt')B.push([box(.012,.44,.012,.004),sub,{p:[0,.2,.102]}],...[0,1,2,3].map(i=>[ell(.006,.006,.004,8),bot,{p:[0,.36-i*.09,.112]}]),...[-1,1].map(s=>[box(.052,.03,.014,.005),sub,{p:[s*.034,.45,.058],r:[-.4,s*.45,s*.5]}]));
    if(has('lanyard'))B.push(...[-1,1].map(s=>[tube([s*.055,.455,.02],[s*.06,.34,.125],[0,.2,.12],()=>.005,.5,12),OR2]),[box(.062,.082,.006,.003),'#fffdf8',{p:[0,.155,.118]}],[box(.062,.02,.007,.002),BLUE,{p:[0,.187,.1185]}]);
    if(has('pack')){B.push([box(.21,.27,.11,.045),sub,{p:[0,.23,-.155]}],[box(.16,.11,.04,.018),bot,{p:[0,.16,-.215]}]);for(const s of [-1,1])B.push([tube([s*.08,.44,-.06],[s*.1,.5,.09],[s*.105,.16,.095],()=>.014,.5,14),bot])}
    if(has('tote'))B.push([box(.045,.2,.2,.012),'#f6eedd',{p:[.185,.02,.02],r:[0,0,.06]}],[ell(.004,.05,.05,20),OR2,{p:[.211,.02,.02],r:[0,0,.06]}],[tube([-.07,.45,.01],[.09,.3,.17],[.19,.11,.05],()=>.009,.5,14),'#e9dcc0'],[tube([-.07,.45,-.02],[.06,.32,-.16],[.19,.11,-.02],()=>.009,.5,14),'#e9dcc0']);
    if(p.skirt||long){const y=long?-.36:-.17,g=lathe([[.12,.04],[.14,0],[long?.165:.185,y*.5],[long?.19:.235,y],[long?.185:.228,y-.004],[.12,-.03]],.86,72),q=g.attributes.position;if(p.outfit!=='yukata')for(let i=0;i<q.count;i++){const a=Math.atan2(q.getX(i),q.getZ(i)),k=1+.055*Math.sin(a*18)*sat(-q.getY(i)*7);q.setX(i,q.getX(i)*k);q.setZ(i,q.getZ(i)*k)}g.computeVertexNormals();B.push([g,long?top:bot])}
    // 手腳
    const sleeve=p.outfit==='hoodie'||p.outfit==='jacket'||p.outfit==='yukata',arm=s=>[mold([[tube([0,.01,0],[s*.012,-.09,0],[0,-.19,0],t=>.046-.008*t,1,10,undefined,12),sleeve||t0(p)?top:sk],...(sleeve||t0(p)?[]:[[tube([0,.02,0],[s*.008,-.05,0],[s*.004,-.1,0],t=>.054+.004*t,1,8,undefined,14),top]])]),
      mold([[tube([0,.02,0],[0,-.07,0],[0,-.15,0],t=>(p.outfit==='yukata'?.04+.045*t:.039-.006*t),1,10,undefined,12),sleeve?top:sk],...(sleeve?[[cyl(.036,.024,.038,16),sub,{p:[0,-.145,0]}]]:[]),[ell(.029,.036,.023,14),sk,{p:[0,-.182,.003]}],[tube([-s*.018,-.168,.012],[-s*.032,-.185,.022],[-s*.026,-.208,.024],()=>.0095,1,7),sk],...[0,1,2,3].map(i=>[tube([0,-.2,-.018+i*.012],[0,-.218,-.018+i*.012],[-s*.004,-.232,-.015+i*.011],()=>.0092,1,6),sk])])];
    const bare=p.skirt||long,leg=s=>mold([[tube([0,.02,0],[0,-.2,.004],[0,-.41,0],t=>(bare?.05:.062)-.016*t,1,10,undefined,14),bare?sk:bot],...(bare?[[tube([0,-.22,.002],[0,-.32,.002],[0,-.42,0],()=>.0415,1,6,undefined,14),p.sock||'#fffaf0']]:[[cyl(.05,.025,.05,16),bot,{p:[0,-.4,0]}]]),[ell(.045,.036,.074,18),p.shoe||'#2f3140',{p:[0,-.455,.028]}],[box(.088,.022,.148,.01),'#f4efe6',{p:[0,-.485,.027]}]]);
    const g={head:mold(H),body:mold(B),arm:[-1,1].map(arm),leg:[-1,1].map(leg),eye:p.eye||0,face:!has('mask')};Object.values(g).flat(2).forEach(x=>x&&x.isBufferGeometry&&keep(x));geo.set(p,g);return g;
  }
  const BLUE='#3d63e8',t0=p=>p.outfit==='shirt';
  function person(p){
    const g=parts(p),root=new T.Group(),body=new T.Group(),head=new T.Group();body.position.y=.5;head.position.y=.5;
    const f=mesh(faceG,faces(g.eye).ok),hm=new T.Group();hm.position.y=.2;hm.add(mesh(g.head,skin),f);head.add(hm);body.add(mesh(g.body,clay),head);root.add(body);
    if(!g.face)f.renderOrder=-1;
    const arms=[0,1].map(i=>{const a=new T.Group(),e=new T.Group();a.position.set((i?1:-1)*.135,.385,0);e.position.y=-.18;a.add(mesh(g.arm[i][0],clay),e);e.add(mesh(g.arm[i][1],clay));body.add(a);return{a,e}});
    const legs=[0,1].map(i=>{const l=mesh(g.leg[i],clay);l.position.set((i?1:-1)*.066,.5,0);root.add(l);return l});
    const sh=new T.Mesh(blobG,blobM);sh.position.y=.004;root.add(sh);
    let cur='ok';const me={root,body,head,arms,legs,face(k){if(k!==cur){cur=k;f.material=faces(g.eye)[k]}},
      pose({walk=0,phase=0,breath=0,reach=0,look=0,tilt=0,joy=0,mad=0,sit=0,held=0,c=0}){
        const sw=Math.sin(phase)*walk;if(!sit){legs[0].rotation.x=sw*.62;legs[1].rotation.x=-sw*.62;body.position.y=.5+Math.abs(Math.cos(phase))*walk*.018}
        body.rotation.z=Math.sin(phase)*walk*.03+Math.sin(c*.7)*.012;body.rotation.x=reach*.1+walk*.05;body.scale.y=1+breath*.006;head.rotation.x=look;head.rotation.z=tilt;head.rotation.y=mad?Math.sin(c*5)*.12:Math.sin(c*.45)*.1*(1-walk);
        const h=held?1:0;for(const i of [0,1]){const s=i?1:-1,{a,e}=arms[i],r=i===1?reach:reach*.6;let x=(s*sw*.5)-.04,el=-.18-walk*.25,z=s*.1,y=0;
          x=lerp(x,-.5,h);el=lerp(el,-1.5,h);y=lerp(y,-s*.25,h);x=lerp(x,-1.28,r);el=lerp(el,-.22,r);y=lerp(y,-s*.1,r);z=lerp(z,0,r);
          if(mad&&!r){x=-.62;el=-1.75;y=-s*.95;z=s*.12}if(joy&&i===1&&!r){x=-2.5+Math.sin(c*13)*.12;el=-.4;z=.35+Math.sin(c*13)*.25}if(sit){x=-.78;el=-.75;y=-s*.35;z=s*.12}
          a.rotation.set(x,y,z,'YXZ');e.rotation.x=el}
      }};return me;
  }
  const blobT=canvas(128,128,(x)=>{const g=x.createRadialGradient(64,64,6,64,64,62);g.addColorStop(0,'rgba(60,30,20,.55)');g.addColorStop(1,'rgba(60,30,20,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}),blobM=keep(new T.MeshBasicMaterial({map:blobT,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1})),blobG=keep(new T.PlaneGeometry(.62,.5));blobG.rotateX(-Math.PI/2);
  const sit=g=>g.legs.forEach(l=>{l.rotation.x=-1.45});

  const cast=[
    {hair:'twin',hc:'#f28a3c',eye:1,top:'#fffaf0',sub:'#3d63e8',bottom:'#3d63e8',outfit:'sailor',skirt:1,shoe:'#5b3a2e',acc:['tote']},
    {hair:'short',hc:'#2c2530',eye:0,skin:1,top:'#ffcf3f',sub:'#fffaf0',bottom:'#3f4a6b',outfit:'hoodie',shoe:'#d9431a',acc:['glasses','pack']},
    {hair:'hime',hc:'#3a2a52',eye:3,skin:2,top:'#ff8fb1',sub:'#fff3f6',outfit:'dress',shoe:'#6b2e3e',acc:['ribbon']},
    {hair:'spiky',hc:'#8f97c9',eye:4,top:'#33384e',sub:'#f6f1e6',bottom:'#6f5a48',outfit:'jacket',shoe:'#f4efe6',acc:['phones']},
    {hair:'bob',hc:'#7a4326',eye:2,skin:1,top:'#5fb7a5',sub:'#fffaf0',bottom:'#f1e3c8',outfit:'tee',skirt:1,shoe:'#7a4326',acc:['cat','tote']},
    {hair:'long',hc:'#e9c46a',eye:1,skin:2,top:'#5b4a8c',sub:'#ffcf3f',outfit:'dress',shoe:'#33264f',acc:['witch']},
    {hair:'side',hc:'#4a2f28',eye:2,top:'#e8f0fa',sub:'#ffffff',bottom:'#2f3a55',outfit:'shirt',shoe:'#5b3a2e',acc:['lanyard']},
    {hair:'pony',hc:'#b5432e',eye:0,skin:1,top:'#ff7a45',sub:'#2f3a70',bottom:'#3f4a6b',outfit:'tee',shoe:'#fffaf0',acc:['cap']},
    {hair:'bun',hc:'#2c2530',eye:4,skin:0,top:'#d9434a',sub:'#ffd76a',outfit:'yukata',shoe:'#5b3a2e',acc:[]}];

  // ---- 自己的手：前臂往後連到畫面外，手掌朝下
  function myHand(s){
    const sk=SKIN[0],g=new T.Group(),f=new T.Group(),th=[];
    g.add(mesh(keep(mold([[tube([0,0,-.02],[0,-.012,-.18],[0,-.02,-1.2],t=>.026+.03*t,.92,12,undefined,16),sk],[tube([0,-.004,-.085],[0,-.012,-.6],[0,-.02,-1.2],t=>.049+.03*t,.95,18,undefined,20),BLUE],[tube([0,-.002,-.078],[0,-.004,-.093],[0,-.006,-.112],()=>.0455,.95,5,undefined,20),'#fffaf0'],
      [ell(.041,.0195,.05,24),sk,{p:[0,0,.022]}],[ell(.024,.018,.034,16),sk,{p:[-s*.024,-.004,.008],r:[0,-s*.35,0]}],[tube([-s*.03,-.002,.012],[-s*.058,-.004,.034],[-s*.05,-.008,.07],t=>.0135-.002*t,1,10,undefined,12),sk],[ell(.0068,.0035,.0085,10),'#ffcfc0',{p:[-s*.051,.003,.066],r:[.1,s*.3,0]}]])),clay,true));
    const F=[];for(let i=0;i<4;i++){const x=(i-1.5)*.0195*s,l=[.052,.061,.057,.043][i];F.push([tube([x,.001,.058],[x*1.05,.007,.058+l*.6],[x*1.08,-.008,.058+l*1.12],t=>.0112-.0022*t,1,10,undefined,12),sk],[ell(.0058,.003,.0075,10),'#ffcfc0',{p:[x*1.08,.0,.055+l*1.08],r:[.5,0,0]}])}
    const fm=mesh(keep(mold(F)),clay,true);fm.position.set(0,0,0);f.add(fm);f.position.set(0,0,.058);fm.position.z=-.058;g.add(f);let c=0;g.grip=v=>{c+=(v-c)*.35;f.rotation.x=c*.85};return g;
  }
  const noteT=canvas(200,96,(x,w,h)=>{x.fillStyle='#eaa1a8';x.fillRect(0,0,w,h);x.strokeStyle='#b9545f';x.lineWidth=5;x.strokeRect(8,8,w-16,h-16);x.fillStyle='#f8dcd8';x.beginPath();x.ellipse(136,48,34,28,0,0,TAU);x.fill();x.fillStyle='#a8434f';x.font='900 34px sans-serif';x.fillText('$',26,60);x.beginPath();x.arc(136,48,13,0,TAU);x.fill()}),noteM=std({map:noteT,roughness:.8,side:T.DoubleSide}),noteG=(()=>{const g=new T.PlaneGeometry(.13,.062,12,1),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*40)*.004);g.rotateX(-1.1);g.computeVertexNormals();return keep(g)})();
  const note=()=>mesh(noteG,noteM);

  // ---- 會場：地板、牆、屋頂桁架、吊燈、分區布條
  const opp=new T.Group(),rear=new T.Group(),near=new T.Group(),farAway=[];scene.add(opp,rear,near);
  {const fl=canvas(512,512,(x)=>{x.fillStyle='#cdb9a2';x.fillRect(0,0,512,512);for(let i=0;i<5200;i++){x.fillStyle=`rgba(${rnd()<.5?'90,66,48':'255,244,226'},${rnd()*.07})`;const r=rnd()*3;x.fillRect(rnd()*512,rnd()*512,r,r)}for(let i=0;i<16;i++){const a=rnd()*512,b=rnd()*512,r=40+rnd()*90,g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,'rgba(255,240,215,.13)');g.addColorStop(1,'rgba(255,240,215,0)');x.fillStyle=g;x.fillRect(a-r,b-r,2*r,2*r)}x.strokeStyle='rgba(110,82,60,.32)';x.lineWidth=2;x.strokeRect(0,0,512,512)});fl.wrapS=fl.wrapT=T.RepeatWrapping;fl.repeat.set(15,15);fl.anisotropy=8;
    const f=mesh(keep(new T.PlaneGeometry(44,44)),std({map:fl,roughness:.48,envMapIntensity:.55}));f.rotation.x=-Math.PI/2;scene.add(f);
    const L=[],tape=(x,z,w,d,c)=>L.push([new T.BoxGeometry(w,.002,d),c,{p:[x,.001,z]}]);tape(0,1.18,40,.045,'#ffcf3f');tape(0,2.95,40,.045,'#ffcf3f');
    for(const z of [-15,15])L.push([new T.BoxGeometry(44,7.4,.3),'#efe6d8',{p:[0,3.7,z]}],[new T.BoxGeometry(44,1.1,.36),'#e2723f',{p:[0,.55,z]}]);for(const x of [-18,18])L.push([new T.BoxGeometry(.3,7.4,32),'#ebe0d0',{p:[x,3.7,0]}],[new T.BoxGeometry(.36,1.1,32),'#e2723f',{p:[x,.55,0]}]);
    L.push([new T.BoxGeometry(44,.2,34),'#cfbfa9',{p:[0,7.4,0]}]);
    for(let z=-12;z<=12;z+=4){for(const y of [5.9,6.5])L.push([cyl(.045,38,.045,6),'#b48e6b',{p:[0,y,z],r:[0,0,Math.PI/2]}]);for(let x=-18;x<18;x+=1.2)L.push([cyl(.022,.85,.022,5),'#b48e6b',{p:[x+.3,6.2,z],r:[0,0,.78*((x/1.2|0)%2?1:-1)]}])}
    for(const x of [-9.5,9.5])for(const z of [-7.4,7.2])L.push([box(.55,7.4,.55,.04),'#dcbd98',{p:[x,3.7,z]}],[box(.59,1.2,.59,.04),'#e2723f',{p:[x,.6,z]}]);
    scene.add(mesh(keep(mold(L)),clay));
    const W=[];for(let i=-4;i<=4;i++)for(const z of [-14.8,14.8])W.push(...[-1,0,1].map(q=>[new T.BoxGeometry(.9,2.3,.05),q?'#bfe0f2':'#d3ecf7',{p:[i*3.6+q*.98,4.4,z]}]));for(let z=-10;z<=10;z+=4)for(let x=-12;x<=12;x+=4)W.push([box(1.7,.07,.24,.02),'#ffffff',{p:[x,5.55,z]}]);
    scene.add(new T.Mesh(keep(mold(W)),keep(new T.MeshBasicMaterial({vertexColors:true}))));
  }
  const FONT='900 150px "Noto Sans TC",sans-serif';
  function banner(par,x,y,z,ry,w,h,bg,fg,t,sub){const m=std({map:canvas(512,Math.round(512*h/w),(c,W,H)=>{c.fillStyle=bg;c.fillRect(0,0,W,H);c.fillStyle='rgba(255,255,255,.16)';c.beginPath();c.moveTo(W*.62,0);c.lineTo(W,0);c.lineTo(W,H);c.lineTo(W*.42,H);c.fill();c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';c.font=FONT.replace('150',H*(sub?.55:.62)|0);c.fillText(t,W/2,H*(sub?.4:.53),W*.88);if(sub){c.font=FONT.replace('150',H*.17|0);c.fillText(sub,W/2,H*.82,W*.88)}}),side:T.DoubleSide,roughness:.9}),g=new T.PlaneGeometry(w,h,14,4),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*5+x)*.03);g.computeVertexNormals();
    const e=mesh(keep(g),m);e.position.set(x,y,z);e.rotation.y=ry;par.add(e);const r=mesh(keep(mold([[cyl(.02,w+.1,.02,8),'#6f7480',{p:[0,h/2,0],r:[0,0,Math.PI/2]}],...[-1,1].map(s=>[cyl(.006,5.6-y,.006,5),'#8b8f99',{p:[s*w*.42,h/2+(5.6-y)/2,0]}])])),clay);r.position.copy(e.position);r.rotation.y=ry;par.add(r)}
  [['B',-4.2,'#3d63e8','#fff'],['C',0,'#ff5a1f','#fff'],['D',4.2,'#ffcf3f','#16171c']].forEach(([t,x,b,f])=>banner(opp,-x,2.72,3.5,Math.PI,1.15,.8,b,f,t,'同人誌區'));
  [['歡迎光臨',-5,'#ff8fb1'],['新刊發售中',5,'#5fb7a5']].forEach(([t,x,b])=>banner(opp,x,3.9,8,Math.PI,3.4,.85,b,'#fff',t));
  [['A',-3.4,'#ff8fb1','#fff'],['同人展',0,'#3d63e8','#fff'],['E',3.4,'#5fb7a5','#fff']].forEach(([t,x,b,f])=>banner(rear,x,3.3,-3.4,0,t.length>1?2.6:1.15,.8,b,f,t));

  // ---- 其他攤位：桌巾、書堆、立牌、網架、海報和攤主。四種造型重複使用
  const atlas=std({map:canvas(1024,1024,(x)=>{const P=[['#3d63e8','#ffcf3f'],['#ff8fb1','#fff'],['#ff5a1f','#ffe3b0'],['#5fb7a5','#fffaf0'],['#5b4a8c','#ff9ad0'],['#ffcf3f','#ff5a1f'],['#24304f','#7cc4ff'],['#fffaf0','#ff5a1f']],H=['#7a4326','#2c2530','#f28a3c','#8f97c9'];
    for(let i=0;i<16;i++){const X=(i%4)*256,Y=(i>>2)*256,[a,b]=P[(i*3+(i>>2))%8],hc=H[i%4];x.save();x.beginPath();x.rect(X,Y,256,256);x.clip();x.translate(X,Y);x.fillStyle=a;x.fillRect(0,0,256,256);x.fillStyle=b;x.globalAlpha=.9;if(i%3===0){x.beginPath();x.arc(128,104,86,0,TAU);x.fill()}else if(i%3===1)for(let k=0;k<6;k++)x.fillRect(k*48-10,0,22,256);else{x.beginPath();for(let k=0;k<24;k++){const r=k%2?70:170,g=k/24*TAU;x.lineTo(128+Math.cos(g)*r,110+Math.sin(g)*r)}x.fill()}x.globalAlpha=1;
      x.fillStyle=hc;x.beginPath();x.ellipse(128,112,62,70,0,0,TAU);x.fill();if(i%2){x.beginPath();x.ellipse(60,150,20,58,.3,0,TAU);x.ellipse(196,150,20,58,-.3,0,TAU);x.fill()}x.fillStyle=P[(i+3)%8][0];x.beginPath();x.ellipse(128,248,78,66,0,0,TAU);x.fill();x.fillStyle='#ffdcc4';x.beginPath();x.ellipse(128,126,46,48,0,0,TAU);x.fill();x.fillStyle=hc;x.beginPath();x.moveTo(80,122);x.quadraticCurveTo(90,60,128,64);x.quadraticCurveTo(170,58,178,122);x.quadraticCurveTo(160,96,140,92);x.quadraticCurveTo(110,112,80,122);x.fill();
      x.fillStyle='#33182c';x.beginPath();x.ellipse(110,132,7,11,0,0,TAU);x.ellipse(147,132,7,11,0,0,TAU);x.fill();x.strokeStyle='#8c3a36';x.lineWidth=3;x.beginPath();x.arc(128,148,8,.3,2.8);x.stroke();x.fillStyle=i%2?'#fff':'#16171c';x.fillRect(0,216,256,40);x.fillStyle=i%2?'#16171c':'#fff';x.font='900 28px "Noto Sans TC",sans-serif';x.textAlign='center';x.fillText(['新刊','既刊','無料','限定'][i%4],128,246);x.restore()}}),roughness:.6});
  const cell=(w,h,i,t)=>{const g=new T.PlaneGeometry(w,h),u=g.attributes.uv,k=i%16;for(let j=0;j<4;j++)u.setXY(j,((k%4)+.02+u.getX(j)*.96)/4,1-((k>>2)+.02+(1-u.getY(j))*.96)/4);return[g,'#ffffff',t]};
  function bake(p,pose){const g=person(p);if(pose.sit)sit(g);g.pose(pose);g.root.position.set(...(pose.at||[0,0,0]));if(pose.ry)g.root.rotation.y=pose.ry;g.root.updateMatrixWorld(true);const C=[],H=[],F=[];g.root.traverse(m=>{if(!m.isMesh||m.material===blobM)return;const q=m.geometry.clone().applyMatrix4(m.matrixWorld);const c=m.material===clay,h=m.material===skin;(c?C:h?H:F).push([q,c||h?null:'#ffffff'])});return{c:keep(mold(C)),h:keep(mold(H)),f:keep(mold(F,true)),m:faces(parts(p).eye)[pose.face||'ok']}}
  const kits=['#ff8fb1','#5fb7a5','#ffcf3f','#5b4a8c'].map((c,v)=>{
    const L=[[box(1.86,.72,.6,.02),c,{p:[0,.37,0]}],[box(1.9,.025,.64,.01),c,{p:[0,.735,0]}],[box(1.87,.16,.61,.02),'#fffaf0',{p:[0,.63,0]}]],A=[],CO=['#ff5a1f','#3d63e8','#ffcf3f','#ff8fb1','#5fb7a5','#fffaf0','#5b4a8c'];
    for(let i=0;i<5;i++){const x=-.72+i*.3,n=3+(rnd()*6|0),k=v*4+i;for(let j=0;j<n;j++)L.push([new T.BoxGeometry(.15,.011,.2),j%2?'#fffaf0':pick(CO),{p:[x,.755+j*.012,.14],r:[0,(rnd()-.5)*.15,0]}]);A.push(cell(.145,.2,k,{p:[x,.756+n*.012,.14],r:[-Math.PI/2,0,0]}))}
    if(v%2===0){for(let i=0;i<7;i++){const x=-.8+i*.12;A.push(cell(.1,.17,i*3+v,{p:[x,.84,-.08+(i%2)*.06]}));L.push([cyl(.04,.008,.04,12),'#e8f3f8',{p:[x,.752,-.08+(i%2)*.06]}])}L.push([box(.62,.02,.24,.006),'#d9a871',{p:[.5,.93,-.1]}],[box(.02,.18,.24,.006),'#c08f58',{p:[.2,.84,-.1]}],[box(.02,.18,.24,.006),'#c08f58',{p:[.8,.84,-.1]}]);for(let i=0;i<3;i++)A.push(cell(.14,.2,i+v+5,{p:[.3+i*.2,1.045,-.1],r:[-.15,0,0]}))}
    else{const x0=.42;for(let i=0;i<=6;i++)L.push([cyl(.004,.8,.004,5),'#4a4e5a',{p:[x0-.36+i*.12,1.14,-.16]}],[cyl(.004,.72,.004,5),'#4a4e5a',{p:[x0,.76+i*.127,-.16],r:[0,0,Math.PI/2]}]);for(let i=0;i<8;i++)A.push(cell(.13,.16,i*5+v,{p:[x0-.25+(i%4)*.165,1.35-(i>>2)*.3,-.145]}));for(let i=0;i<4;i++)A.push(cell(.11,.18,i+v*2,{p:[-.7+i*.14,.845,-.1]}))}
    L.push([cyl(.012,1.75,.012,8),'#d5d8de',{p:[-.98,.87,-.3]}],[box(.26,.02,.2,.006),'#4a4e5a',{p:[-.98,.01,-.3]}],[box(.48,.68,.008,.003),c,{p:[-.98,1.42,-.29]}]);A.push(cell(.46,.66,v*5+2,{p:[-.98,1.42,-.284]}));
    L.push([box(.34,.24,.26,.01),'#c99a63',{p:[-.45,.12,-.62]}],[box(.4,.03,.38,.012),'#4a4e5a',{p:[.1,.44,-.62]}],[box(.4,.2,.025,.01),'#4a4e5a',{p:[.1,.72,-.82]}]);
    const s=bake(cast[[4,6,1,2][v]],{sit:1,at:[.1,-.02,-.55],look:.1,tilt:[.08,-.06,.05,-.1][v],face:v%2?'joy':'ok'});return{l:keep(mold(L)),a:keep(mold(A,true)),s}});
  const stall=(par,x,z,ry,v,far)=>{const k=kits[(v+40)%4],g=new T.Group();g.add(mesh(k.l,clay),mesh(k.a,atlas),mesh(k.s.c,clay),mesh(k.s.h,skin),mesh(k.s.f,k.s.m));g.position.set(x,0,z);g.rotation.y=ry;par.add(g);if(far)farAway.push(g)};
  for(let i=-3;i<=3;i++){stall(opp,i*2.35+.35,3.75,Math.PI,i);stall(opp,i*2.35+.35,5.35,0,i+1,1);stall(opp,i*2.35,8.6,Math.PI,i+2,1);stall(rear,i*2.35-.4,-5.3,0,i+1);if(i)stall(near,i*2.42,0,0,i+2);stall(rear,i*2.35+1.175,-2.35,Math.PI,i+3)}

  // ---- 走道上的人潮：走走停停，有的會停下來逛對面攤位
  const extra=cast.map((p,i)=>({...p,top:['#ff8fb1','#3d63e8','#ffcf3f','#5fb7a5','#d9434a','#8f97c9','#ff7a45','#6f9be8','#3d63e8'][i],hc:['#2c2530','#7a4326','#e9c46a','#2c2530','#b5432e','#4a2f28','#f28a3c','#2c2530','#8b6df0'][i],acc:p.acc.filter(a=>a!=='witch').concat(i%2?['tote']:[])}));
  const walkers=[];for(let i=0;i<13;i++){const g=person([extra,cast][i%2][(i*4+1)%9]),d=i%2?1:-1,z=i<9?1.72+(i%4)*.34:-3.3-(i%3)*.4;scene.add(g.root);walkers.push({g,d,z,x:-6+i*1.13+(i%3)*.4,v:.42+rnd()*.35,stop:0,wait:2+rnd()*7,ph:rnd()*9,ry:d*Math.PI/2,shop:(i%4)>1})}
  let few=false,lit=1;
  function crowd(dt,c,calm){
    for(let i=0;i<walkers.length;i++){const w=walkers[i],r=w.g.root;r.visible=(w.z>0?lit<0:lit>0)&&!(few&&i%2);if(!r.visible)continue;let go=1;
      if(!calm){w.wait-=dt;if(w.stop>0){w.stop-=dt;go=0}else if(w.wait<0&&w.shop&&Math.abs(w.x)<4){w.stop=2.5+rnd()*4;w.wait=w.stop+4+rnd()*8;go=0}w.x+=w.d*w.v*dt*go;if(Math.abs(w.x)>7.5){w.x=-7.5*w.d}w.ph+=dt*w.v*13*go}
      const to=go?w.d*Math.PI/2:w.z>0?0:Math.PI;w.ry+=(to-w.ry)*Math.min(1,dt*6);r.position.set(w.x,0,w.z);r.rotation.y=w.ry;w.g.pose({walk:calm?0:go,phase:w.ph,look:go?0:.18,tilt:Math.sin(c+i)*.04,c:c+i*3,breath:Math.sin(c*2+i)})}
  }
  // 只畫鏡頭看得到的那一側：cos(視角)<0 是攤主這邊
  const side=v=>{lit=v>0?1:-1;opp.visible=v<.3;rear.visible=v>-.3};
  const thin=()=>{few=true;farAway.forEach(g=>{g.visible=false})};
  return{box,ell,cyl,tube,tf,mold,clay,fuzzy,shiny,white,std,person,sit,cast,myHand,note,crowd,side,thin};
};
