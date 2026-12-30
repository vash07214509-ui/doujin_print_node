// 3D 預覽共用的材質與造型：柔和影子、壓克力切片（圓滑輪廓＋倒角亮邊）、印刷層、珠鍊
// 需要先載入 three.js（r128），index.html 的壓克力、紙類、徽章頁都會用到
window.PrintKit=(function(){
  const T3=THREE;

  // ---- 柔和影子：離物體越遠越模糊（PCSS）。直接換掉 three.js 內建的 PCFSoft 演算法
  (function(){
    const k='shadowmap_pars_fragment',s=T3.ShaderChunk[k];
    const a=s.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )'),b=s.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )',a);
    if(a<0||b<0)return;
    T3.ShaderChunk[k]=s.slice(0,a)+`#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
      float ang=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
      float zr=shadowCoord.z-.0012,sum=0.,cnt=0.,mx=shadowRadius*.10;
      for(int i=0;i<12;i++){float fi=float(i),r=sqrt((fi+.5)/12.)*mx,t=fi*2.39996+ang;
        float d=unpackRGBAToDepth(texture2D(shadowMap,shadowCoord.xy+r*vec2(cos(t),sin(t))));
        if(d<zr){sum+=d;cnt+=1.;}}
      if(cnt<.5){shadow=1.;}else{
        float pen=clamp((zr-sum/cnt)*shadowRadius,1.2/shadowMapSize.x,mx),acc=0.;
        for(int i=0;i<24;i++){float fi=float(i),r=sqrt((fi+.5)/24.)*pen,t=fi*2.39996+ang;
          acc+=texture2DCompare(shadowMap,shadowCoord.xy+r*vec2(cos(t),sin(t)),zr);}
        shadow=acc/24.;}
    `+s.slice(b);
  })();
  // 影子相機半徑 r、深度 far → 換算成上面用的模糊係數；soft 越大越柔
  const softShadow=(light,r,far,soft=.2)=>{light.shadow.radius=far*soft/(2*r)};

  const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};

  // 攝影棚環境光：上方大柔光箱、側邊長條燈，給金屬和亮面反射用
  function studioEnv(renderer){
    const c=canvas(512,256),x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,256);
    g.addColorStop(0,'#f4f4f4');g.addColorStop(.42,'#b9bab9');g.addColorStop(.56,'#77787a');g.addColorStop(1,'#46464a');x.fillStyle=g;x.fillRect(0,0,512,256);
    x.filter='blur(5px)';x.fillStyle='#fff';x.fillRect(40,30,120,56);x.fillRect(300,44,26,110);x.fillRect(420,60,14,90);
    x.fillStyle='#1d1d20';x.fillRect(205,70,34,120);x.fillRect(360,100,22,90);x.filter='none';
    const t=new T3.CanvasTexture(c);t.mapping=T3.EquirectangularReflectionMapping;t.encoding=T3.sRGBEncoding;
    return new T3.PMREMGenerator(renderer).fromEquirectangular(t).texture;
  }

  // ---- 輪廓：把遮罩往外長 px 像素（透明白邊），再描出平滑的外形
  function grow(mask,px){
    const c=canvas(mask.width,mask.height),x=c.getContext('2d');
    if(px>0)for(const r of px>14?[px,px*.6,px*.25]:[px,px*.5])for(let i=0;i<40;i++){const a=i*Math.PI/20;x.drawImage(mask,Math.cos(a)*r,Math.sin(a)*r)}
    x.drawImage(mask,0,0);return c;
  }
  // 收圓：先多長 r 再縮回來，尖尖的凹角會變成刀具走得過去的圓弧
  function growSmooth(mask,px,r){
    if(r<1)return grow(mask,px);
    const inv=s=>{const c=canvas(s.width,s.height),x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,c.width,c.height);x.globalCompositeOperation='destination-out';x.drawImage(s,0,0);x.globalCompositeOperation='source-over';return c};
    return inv(grow(inv(grow(mask,px+r)),r));
  }
  // 去掉四周的透明空白，尺寸才會是圖案本身的大小。原本的整張圖留在 full
  function trim(c){
    const k=Math.min(1,512/Math.max(c.width,c.height)),s=canvas(c.width*k,c.height*k),x=s.getContext('2d');x.drawImage(c,0,0,s.width,s.height);
    const d=x.getImageData(0,0,s.width,s.height).data;let a=1e9,b=1e9,e=-1,f=-1;
    for(let j=0;j<s.height;j++)for(let i=0;i<s.width;i++)if(d[(j*s.width+i)*4+3]>40){a=Math.min(a,i);e=Math.max(e,i);b=Math.min(b,j);f=Math.max(f,j)}
    if(e<0)return c;
    const X=Math.max(0,Math.floor((a-1)/k)),Y=Math.max(0,Math.floor((b-1)/k)),w=Math.min(c.width,Math.ceil((e+2)/k))-X,h=Math.min(c.height,Math.ceil((f+2)/k))-Y;
    return w>c.width*.985&&h>c.height*.985?c:crop(c,[X/c.width,Y/c.height,w/c.width,h/c.height]);
  }
  function crop(c,b){
    const o=canvas(c.width*b[2],c.height*b[3]);o.getContext('2d').drawImage(c,-Math.round(c.width*b[0]),-Math.round(c.height*b[1]));
    o.srcW=(c.srcW||c.width)*b[2];o.srcH=(c.srcH||c.height)*b[3];o.pixel=c.pixel;o.full=c;o.box=b;return o;
  }
  // 沿著半透明邊界走一圈（marching squares）。回傳外框與孔洞的點，單位 cm，原點在底部中央
  function trace(shape,W,H){
    const k=Math.min(1,340/Math.max(shape.width,shape.height)),w=Math.ceil(shape.width*k)+4,h=Math.ceil(shape.height*k)+4;
    const c=canvas(w,h),x=c.getContext('2d');x.imageSmoothingQuality='high';x.filter='blur(.8px)';x.drawImage(shape,2,2,w-4,h-4);
    const d=x.getImageData(0,0,w,h).data,v=(i,j)=>i<=0||j<=0||i>=w-1||j>=h-1?0:d[(j*w+i)*4+3]/255;
    const SEG=[[],[3,0],[0,1],[3,1],[1,2],[3,0,1,2],[0,2],[3,2],[2,3],[2,0],[0,1,2,3],[2,1],[1,3],[1,0],[0,3],[]];
    const next=new Map(),pt=new Map(),L=.5;
    for(let j=0;j<h-1;j++)for(let i=0;i<w-1;i++){
      const a=v(i,j),b=v(i+1,j),e=v(i+1,j+1),f=v(i,j+1),n=(a>L?1:0)|(b>L?2:0)|(e>L?4:0)|(f>L?8:0),s=SEG[n];if(!s.length)continue;
      const id=q=>q===0?(j*w+i)*2:q===2?((j+1)*w+i)*2:q===3?(j*w+i)*2+1:(j*w+i+1)*2+1;
      const mk=q=>{const n2=id(q);if(!pt.has(n2)){const [p,r]=q===0?[a,b]:q===2?[f,e]:q===3?[a,f]:[b,e],t=(L-p)/(r-p);pt.set(n2,q===0?[i+t,j]:q===2?[i+t,j+1]:q===3?[i,j+t]:[i+1,j+t])}return n2};
      for(let m=0;m<s.length;m+=2)next.set(mk(s[m]),mk(s[m+1]));
    }
    const sx=W/(w-4),sy=H/(h-4),out=[],holes=[];
    while(next.size){
      const st=next.keys().next().value;let q=st,P=[];
      while(next.has(q)){const n=next.get(q);next.delete(q);const p=pt.get(q);P.push([(p[0]-1.5)*sx-W/2,H-(p[1]-1.5)*sy]);q=n}
      if(P.length<8)continue;
      for(let r=0;r<2;r++)P=P.map((p,i)=>{const a=P[(i+P.length-1)%P.length],b=P[(i+1)%P.length];return[(a[0]+2*p[0]+b[0])/4,(a[1]+2*p[1]+b[1])/4]});
      let len=0;for(let i=0;i<P.length;i++){const b=P[(i+1)%P.length];len+=Math.hypot(b[0]-P[i][0],b[1]-P[i][1])}
      const n=Math.max(16,Math.min(700,Math.round(len/.07))),R=[];let acc=0,m=0;
      for(let i=0;i<P.length&&m<n;i++){const a=P[i],b=P[(i+1)%P.length],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1e-9;while(m<n&&m*len/n<=acc+l){const t=(m*len/n-acc)/l;R.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);m++}acc+=l}
      let ar=0;for(let i=0;i<R.length;i++){const b=R[(i+1)%R.length];ar+=R[i][0]*b[1]-b[0]*R[i][1]}ar/=2;
      if(ar>.03)out.push(R);else if(ar<-.12)holes.push(R);
    }
    const inside=(p,R)=>{let r=false;for(let i=0,j=R.length-1;i<R.length;j=i++)if((R[i][1]>p[1])!==(R[j][1]>p[1])&&p[0]<(R[j][0]-R[i][0])*(p[1]-R[i][1])/(R[j][1]-R[i][1])+R[i][0])r=!r;return r};
    return out.map(o=>({o,h:holes.filter(q=>inside(q[0],o))}));
  }
  const ellipse=(a,b,n=128,dir=1)=>[...Array(n)].map((_,i)=>[Math.cos(dir*i*2*Math.PI/n)*a,Math.sin(dir*i*2*Math.PI/n)*b]);
  const slotHole=(w,d)=>{const P=[],a=w/2,b=d/2,r=(x0,y0,x1,y1)=>{for(let i=0;i<12;i++)P.push([x0+(x1-x0)*i/12,y0+(y1-y0)*i/12])};r(-a,-b,-a,b);r(-a,b,a,b);r(a,b,a,-b);r(a,-b,-a,-b);return P};

  // ---- 切片：輪廓擠出厚度，邊緣做一圈小倒角。front/back 是前後面，wall 是側面
  function slab(parts,T){
    const b=Math.min(.045,T*.2),z=T/2,ring=[[b,z,.15,.99],[b*.3,z-b*.3,.72,.69],[0,z-b,.995,.1],[0,-z+b,.995,-.1],[b*.3,-z+b*.3,.72,-.69],[b,-z,.15,-.99]];
    const P=[],N=[],F=[],CP=[];
    parts.forEach(({o,h})=>{
      [o,...h].forEach(R=>{
        const n=R.length,nr=R.map((p,i)=>{let x=0,y=0;for(let s=1;s<3;s++){const a=R[(i+n-s)%n],c=R[(i+s)%n];x+=c[0]-a[0];y+=c[1]-a[1]}const l=Math.hypot(x,y)||1;return[y/l,-x/l]});
        for(let i=0;i<n;i++){const j=(i+1)%n;for(let k=0;k<5;k++){
          const V=(m,q)=>{const g=ring[q],p=R[m],u=nr[m];P.push(p[0]-u[0]*g[0],p[1]-u[1]*g[0],g[1]);N.push(u[0]*g[2],u[1]*g[2],g[3]);F.push(k===2?0:1)};
          V(i,k);V(i,k+1);V(j,k+1);V(i,k);V(j,k+1);V(j,k)}}
      });
      const v=R=>R.map(p=>new T3.Vector2(p[0],p[1])),all=[...o,...h.flat()];
      T3.ShapeUtils.triangulateShape(v(o),h.map(v)).forEach(t=>t.forEach(i=>CP.push(all[i][0],all[i][1])));
    });
    const geo=(p,n,f)=>{const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(p,3));g.setAttribute('normal',new T3.Float32BufferAttribute(n,3));if(f)g.setAttribute('aEdge',new T3.Float32BufferAttribute(f,1));return g};
    const cap=s=>{const p=[],n=[];for(let i=0;i<CP.length;i+=6){const q=s>0?[0,2,4]:[0,4,2];q.forEach(k=>{p.push(CP[i+k],CP[i+k+1],s*z);n.push(0,0,s)})}return geo(p,n)};
    return{front:cap(1),back:cap(-1),wall:geo(P,N,F)};
  }

  // ---- 壓克力表面：本體幾乎透明，靠菲涅耳反光、柔光箱倒影和倒角亮線呈現質感
  const G_VS=`attribute float aEdge;varying vec3 vN,vW;varying float vE,vZ;
  void main(){vE=aEdge;vZ=position.z;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
  const G_FS=`varying vec3 vN,vW;varying float vE,vZ;uniform vec3 uTint,uL,uLc;uniform float uK,uWall,uAmb,uT,uFront;
  float box(vec2 p,vec2 c,vec2 s,float b){vec2 d=smoothstep(s+b,s-b,abs(p-c));return d.x*d.y;}
  float studio(vec3 r){float g=mix(.30,.95,smoothstep(-.5,.9,r.y));vec2 q=r.xy/max(.25,abs(r.z)+.35);
    return g*.7+box(q,vec2(-.75,.95),vec2(.55,.35),.16)*1.1+box(q,vec2(1.05,.35),vec2(.12,.75),.08)*.8;}
  void main(){
    vec3 V=normalize(cameraPosition-vW),N=normalize(vN);float side=1.;if(dot(N,V)<0.){N=-N;side=.55;}
    vec3 R=reflect(-V,N);float nv=max(dot(N,V),0.),fr=.04+.96*pow(1.-nv,5.);
    float rl=max(dot(R,uL),0.),lum=clamp(uAmb+dot(uLc,vec3(.33))*.5,.12,1.25);
    vec3 spec=vec3(studio(R)*fr*lum)+uLc*(pow(rl,420.)*1.3+pow(rl,40.)*.10)*side;
    vec3 body;float a;
    if(uWall>.5){
      // 切邊：厚壓克力的側面會一層一層映出周圍的亮處和暗處，朝下的面最暗（對照實品照片調的）
      float ny=normalize(vN).y,t=vZ/uT+.5,up=.5+.5*ny,w=N.x*.55+ny*.4+dot(V,N)*.5;
      float s1=smoothstep(.30,.62,.5+.5*sin(6.2832*(t*1.15+w*.45))),s2=smoothstep(.55,.8,.5+.5*sin(6.2832*(t*2.6-w*.8)+1.4));
      float thick=smoothstep(.25,.9,uT),b=mix(.50+.35*up,1.02,s1*.8);b=mix(b,.30+.40*up,s2*.6*thick);
      float dn=smoothstep(-.35,-.92,ny)*thick;b=mix(b,mix(.20,.34,s1),dn*.85);
      body=mix(vec3(.90,.935,.92),uTint*uTint,clamp(uK*2.4,0.,1.))*b*lum;
      a=mix(.30,.46+.34*(1.-b),thick)+dn*.12+.15*pow(1.-nv,1.5)+uK*.5;
      // 倒角：一條細亮線
      body=mix(body,vec3(1.05)*lum,vE*(.45+.5*up));a=mix(a,.55+.4*up,vE);
      spec+=vec3(studio(R)*.12*lum)*(.4+vE);a*=mix(.8,1.,side);
    }else{
      // 正面在圖案前面，不能蓋上一層白霧，只留清楚的燈光倒影
      body=mix(vec3(.93,.96,.95)*lum,uTint*uTint*lum,clamp(uK*4.,0.,1.));a=mix(.07,.008,uFront)+uK*.55;
      spec=mix(spec,uLc*pow(rl,420.)*1.3*side+vec3(studio(R)*max(fr-.035,0.)*lum),uFront);
      float win=box(R.xy,vec2(-.42,.30),vec2(.15,.30),.035)+box(R.xy+vec2(R.y*.35,0.),vec2(-.02,.36),vec2(.035,.34),.03)*.8;
      spec+=vec3(1.,.99,.97)*win*.34*lum*side*uFront;
    }
    a=clamp(a,0.,.95);float s=max(spec.r,max(spec.g,spec.b));
    gl_FragColor=vec4(body*a+spec*(1.-a*.3),clamp(a+s*.8,0.,1.));
  }`;
  const lightU={uL:{value:new T3.Vector3(0,1,0)},uLc:{value:new T3.Color(1,1,1)},uAmb:{value:.5}};
  function glass(wall,tint,k,side,T=.3,front=0){
    return new T3.ShaderMaterial({vertexShader:G_VS,fragmentShader:G_FS,transparent:true,depthWrite:false,side,shadowSide:T3.DoubleSide,blending:T3.CustomBlending,blendSrc:T3.OneFactor,blendDst:T3.OneMinusSrcAlphaFactor,
      uniforms:Object.assign({uTint:{value:new T3.Color(tint)},uK:{value:k},uWall:{value:wall?1:0},uT:{value:T},uFront:{value:front}},lightU)});
  }
  // 每一格畫面更新光源方向與亮度，讓反光跟著「光源」設定走
  function syncLight(dl,amb){lightU.uL.value.copy(dl.position).normalize();lightU.uLc.value.copy(dl.color).multiplyScalar(dl.intensity);lightU.uAmb.value=amb.intensity}

  // 透明壓克力的影子比印刷圖案淡：用網點方式只留下三成
  const clearDepth=new T3.ShaderMaterial({side:T3.DoubleSide,vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'#include <common>\n#include <packing>\nvoid main(){vec2 p=floor(gl_FragCoord.xy);if(mod(p.x+p.y*2.,5.)>1.5||mod(p.y,2.)>.5&&mod(p.x,2.)>.5)discard;gl_FragColor=packDepthToRGBA(gl_FragCoord.z);}'});
  function glassMesh(parts,T,tint,k){
    const s=slab(parts,T),g=new T3.Group();
    const add=(geo,m,o)=>{const q=new T3.Mesh(geo,m);q.renderOrder=o;g.add(q);return q};
    add(s.back,glass(0,tint,k*.8,T3.DoubleSide),1);add(s.wall,glass(1,tint,k,T3.BackSide,T),1);
    add(s.wall,glass(1,tint,k,T3.FrontSide,T),6);const f=add(s.front,glass(0,tint,k*.8,T3.DoubleSide,T,1),6);
    f.castShadow=true;f.customDepthMaterial=clearDepth;return g;
  }

  // ---- 印刷層：顏色往外延伸一圈避免黑邊，邊緣交給多重取樣，輪廓不再鋸齒
  function printMaps(c,texFn){
    const w=c.width,h=c.height,col=canvas(w,h),x=col.getContext('2d');
    const q=canvas(w/4,h/4),z=q.getContext('2d');for(const r of[6,3,1])for(let i=0;i<8;i++){const a=i*Math.PI/4;z.drawImage(c,Math.cos(a)*r,Math.sin(a)*r,q.width,q.height)}
    x.drawImage(q,0,0,w,h);
    x.drawImage(c,0,0);x.globalCompositeOperation='destination-over';x.fillStyle='#888';x.fillRect(0,0,w,h);
    const m=canvas(w,h),y=m.getContext('2d');y.drawImage(c,0,0);y.globalCompositeOperation='source-in';y.fillStyle='#fff';y.fillRect(0,0,w,h);y.globalCompositeOperation='destination-over';y.fillStyle='#000';y.fillRect(0,0,w,h);
    const map=texFn(col),alphaMap=texFn(m);alphaMap.encoding=T3.LinearEncoding;map.anisotropy=alphaMap.anisotropy=16;return{map,alphaMap};
  }
  function printMesh(geo,maps,opt={}){
    const q=new T3.Mesh(geo,new T3.MeshStandardMaterial(Object.assign({roughness:.5,metalness:0,envMapIntensity:.26,alphaTest:.12,side:T3.DoubleSide,shadowSide:T3.DoubleSide},maps,opt)));
    q.material.alphaToCoverage=true;q.customDepthMaterial=new T3.MeshDepthMaterial({depthPacking:T3.RGBADepthPacking,alphaMap:maps.alphaMap,alphaTest:.5,side:T3.DoubleSide});return q;
  }

  // ---- 珠鍊：一圈小金屬珠穿過吊孔，加一個圓筒扣頭。原點在吊孔
  function ballChain(){
    const g=new T3.Group(),m=new T3.MeshStandardMaterial({color:0xd4d5d8,metalness:1,roughness:.2,envMapIntensity:1.15}),L=4.6,A=.36,R=.105,n=52;
    // 下端收窄穿過吊孔（前後錯開），往上兩股分開，頂端是圓弧
    const ss=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},half=t=>{const d=t*(L+A*1.57);if(d>L){const a=(d-L)/A;return[A*Math.cos(a),L+A*Math.sin(a),0]}const u=d/L;return[A*ss(u*2.2)+.02,-.13+d+.13*u,.3*(1-ss(u*3.2))*ss(u*14)]};
    const p=t=>{const f=t<.5,[x,y,z]=half(f?t*2:2-t*2);return new T3.Vector3(f?x:-x,y,f?z:-z)};
    const S=[];for(let i=0;i<=900;i++)S.push(p(i/900));const D=[0];for(let i=1;i<S.length;i++)D.push(D[i-1]+S[i].distanceTo(S[i-1]));
    const at=d=>{let i=1;while(i<D.length-1&&D[i]<d)i++;return S[i-1].clone().lerp(S[i],(d-D[i-1])/((D[i]-D[i-1])||1))},len=D[D.length-1];
    const balls=new T3.InstancedMesh(new T3.SphereGeometry(R,18,12),m,n),mt=new T3.Matrix4();
    for(let i=0;i<n;i++){const q=at(len*i/n);mt.makeTranslation(q.x,q.y,q.z);balls.setMatrixAt(i,mt)}
    const cv=new T3.CatmullRomCurve3([...Array(60)].map((_,i)=>at(len*i/60)),true),wire=new T3.Mesh(new T3.TubeGeometry(cv,120,.032,6,true),m);
    const q0=at(len*.3),q1=at(len*.36),cl=new T3.Mesh(new T3.CylinderGeometry(.14,.14,q0.distanceTo(q1)+.12,18),m);
    cl.position.copy(q0).lerp(q1,.5);cl.quaternion.setFromUnitVectors(new T3.Vector3(0,1,0),q1.clone().sub(q0).normalize());
    [balls,wire,cl].forEach(o=>{o.castShadow=true;o.frustumCulled=false;g.add(o)});return g;
  }
  // 小於 256 px 的圖當成像素圖，整數倍放大保持方格銳利；其他圖縮到長邊 2048 以內
  function load(img,max=2048){
    const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height,m=Math.max(w,h),px=m<=256,k=px?Math.max(1,Math.floor(1024/m)):Math.min(1,max/m),c=canvas(w*k,h*k),x=c.getContext('2d');
    x.imageSmoothingEnabled=!px;x.imageSmoothingQuality='high';x.drawImage(img,0,0,c.width,c.height);c.srcW=w;c.srcH=h;c.pixel=px;return c;
  }
  const pixelRatio=()=>Math.min(2,Math.max(1.5,devicePixelRatio||1));
  return{softShadow,studioEnv,grow,growSmooth,trim,crop,trace,ellipse,slotHole,glassMesh,syncLight,printMaps,printMesh,ballChain,load,canvas,pixelRatio};
})();
