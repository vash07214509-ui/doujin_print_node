// 紙張紋路：萊妮紙、象牙卡、棉絮紙、美術紙、牛皮紙（window.PaperKit）
// 每種紙先算出一塊可以無縫拼接的高低圖，再用在兩個地方：
//   立體預覽＝法線貼圖，光源一動紋路的明暗就跟著變；平面排版＝固定左上光的明暗底紋。
// 紋路全部由程式產生，沒有使用照片。
window.PaperKit=(function(){
  const N=1024;
  // mm：一塊紋路的實際寬度；bump：起伏強度；cav：凹處變暗的程度；th：紙厚 cm；fleck：每平方公分的纖維數
  const P={
    linen:{mm:55,bump:.95,cav:.12,th:.036,color:'#f6f4e3',edge:0xefecd9},
    ivory:{mm:62,bump:1.25,cav:.07,th:.05,color:'#f6f1e4',edge:0xeee8d8},
    cotton:{mm:60,bump:.95,cav:.08,th:.036,fleck:11,colors:{white:['#f4f4f3',0xecebe8,'92,88,84'],cream:['#eeeae0',0xe4dfd2,'100,88,70'],tan:['#cdc0a8',0xbfb196,'84,66,44']}},
    art:{mm:60,bump:.6,cav:.09,th:.04,color:'#f5f0e7',edge:0xede7da},
    kraft:{mm:64,bump:.5,cav:.06,th:.04,color:'#c9a27a',edge:0xb8916a,fleck:26,ink:'92,60,30'}
  };
  let tone='cream';
  const has=k=>!!P[k];
  const color=k=>k==='cotton'?P.cotton.colors[tone][0]:P[k].color;
  const edge=k=>k==='cotton'?P.cotton.colors[tone][1]:has(k)?P[k].edge:0xf3f0e8;
  const thick=k=>has(k)?P[k].th:.04;
  const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h||w;return c};
  // 可拼接的亂數格：fx、fy 是整塊紋路裡的格數
  function noise(seed,fx,fy){const r=rng(seed),t=new Float32Array(fx*fy);for(let i=0;i<t.length;i++)t[i]=r();
    return(x,y)=>{x*=fx;y*=fy;let i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j;a*=a*(3-2*a);b*=b*(3-2*b);i=(i%fx+fx)%fx;j=(j%fy+fy)%fy;const i1=i+1===fx?0:i+1,j1=j+1===fy?0:j+1,p=t[j*fx+i],q=t[j*fx+i1],u=t[j1*fx+i],v=t[j1*fx+i1];return p+(q-p)*a+(u+(v-u)*a-p-(q-p)*a)*b}}
  const H={
    // 橫直交織：每條線的粗細、深淺都不同，偶爾有一條特別明顯的長線
    linen(){
      const n=100,r=rng(21),mk=()=>Array.from({length:n},()=>{const q=r();return q>.92?1.65:q<.14?.2:.4+r()*.55}),A=mk(),B=mk(),prof=new Float32Array(257);for(let i=0;i<257;i++)prof[i]=Math.pow(Math.sin(Math.PI*i/256),.8);
      const wx=noise(1,14,9),wy=noise(2,9,14),jx=noise(7,50,60),jy=noise(8,60,50),ax=noise(3,100,16),ay=noise(4,16,100),big=noise(5,7,7),g=noise(6,300,300);
      return(x,y)=>{const u=((x*n+(wx(x,y)-.5)*.45+(jx(x,y)-.5)*.3)%n+n)%n,v=((y*n+(wy(x,y)-.5)*.45+(jy(x,y)-.5)*.3)%n+n)%n,i=u|0,j=v|0,fu=prof[(u-i)*256|0],fv=prof[(v-j)*256|0];
        const a=A[i]*(.1+ax(x,y)*1.8),b=B[j]*(.1+ay(x,y)*1.8),over=(i+j)&1;
        return fu*fv*.3+fu*a*(over?.62:.4)+fv*b*(over?.4:.62)+big(x,y)*.25+g(x,y)*.12}},
    // 不規則細皺：順著斜向拉長的短皺褶，疊上細顆粒
    ivory(){
      const wa=noise(11,22,22),wb=noise(12,22,22),wc=noise(18,90,90),wd=noise(19,90,90),r1=noise(13,30,46),r2=noise(14,62,100),r3=noise(15,150,190),g=noise(16,400,400),big=noise(17,12,12);
      const rd=v=>{v=1-Math.abs(2*v-1);return v*v};
      return(x,y)=>{const X=x+(wa(x,y)-.5)*.035+(wc(x,y)-.5)*.014,Y=y+x+(wb(x,y)-.5)*.035+(wd(x,y)-.5)*.014,m=big(x,y); // y+x：把皺褶轉成斜向，仍可拼接
        return rd(r1(X,Y))*.5*m+rd(r2(X,Y))*.42*(1.2-m)+r2(Y,X)*.5+r3(x,y)*.42+g(x,y)*.17}},
    cotton(){const a=noise(31,60,60),b=noise(32,190,190),c=noise(33,430,430);return(x,y)=>a(x,y)*.6+b(x,y)*.7+c(x,y)*.35},
    // 毛氈壓紋：柔和的不規則小凹凸
    art(){const wa=noise(41,20,20),wb=noise(42,20,20),a=noise(43,64,64),b=noise(44,130,130),c=noise(45,400,400);return(x,y)=>{const X=x+(wa(x,y)-.5)*.03,Y=y+(wb(x,y)-.5)*.03,v=a(X,Y);return v*v*(3-2*v)*1.1+b(X,Y)*.6+c(x,y)*.16}},
    kraft(){const a=noise(51,30,220),b=noise(52,220,60),c=noise(53,420,420);return(x,y)=>a(x,y)*.4+b(x,y)*.4+c(x,y)*.5}
  };
  const cache={};
  // data：RGB＝法線、A＝高度
  function relief(k){
    if(cache[k])return cache[k];
    const f=H[k](),h=new Float32Array(N*N);let lo=1e9,hi=-1e9;
    for(let y=0,i=0;y<N;y++)for(let x=0;x<N;x++,i++){const v=h[i]=f(x/N,y/N);if(v<lo)lo=v;if(v>hi)hi=v}
    const d=new Uint8Array(N*N*4),s=P[k].bump*1.6;
    for(let y=0,i=0;y<N;y++){const u=((y+N-1)%N)*N,w=((y+1)%N)*N;for(let x=0;x<N;x++,i++){
      const gx=(h[y*N+(x+1)%N]-h[y*N+(x+N-1)%N])*s,gy=(h[w+x]-h[u+x])*s,l=1/Math.sqrt(gx*gx+gy*gy+1),q=i*4;
      d[q]=127.5-gx*l*127.5;d[q+1]=127.5-gy*l*127.5;d[q+2]=127.5+l*127.5;d[q+3]=(h[i]-lo)/(hi-lo)*255}}
    return cache[k]={data:d};
  }
  const tx={};
  function normalTex(k){
    if(tx[k])return tx[k];const t=new THREE.DataTexture(relief(k).data,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return tx[k]=t}
  // 把紋路加到卡片材質上。w、h 是卡片大小（mm），紋路依實際尺寸重複
  function apply(m,k,w,h,covered){
    if(!has(k))return m;const mm=P[k].mm,rep={value:new THREE.Vector2(w/mm,h/mm)},cav={value:P[k].cav*(covered?.6:1)};
    m.normalMap=normalTex(k);m.normalScale.set(1,1).multiplyScalar((k==='linen'?1.45:1.25)*(covered?.55:1));
    const C=THREE.ShaderChunk,sw=s=>s.replace(/vUv/g,'(vUv*uPRep)');
    m.onBeforeCompile=s=>{s.uniforms.uPRep=rep;s.uniforms.uPCav=cav;
      s.fragmentShader=s.fragmentShader
        .replace('#include <normalmap_pars_fragment>','uniform vec2 uPRep;uniform float uPCav;\n'+sw(C.normalmap_pars_fragment))
        .replace('#include <normal_fragment_maps>',sw(C.normal_fragment_maps))
        .replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb*=1.-uPCav*(1.-smoothstep(.1,.75,texture2D(normalMap,vUv*uPRep).a));')};
    m.customProgramCacheKey=()=>'paper-relief';return m;
  }
  const shadeC={};
  // 平面用的明暗底紋
  function shade(k){
    if(shadeC[k])return shadeC[k];const s=relief(k).data,c=cv(N),x=c.getContext('2d'),im=x.createImageData(N,N),d=im.data,cav=P[k].cav;
    for(let i=0;i<d.length;i+=4){const v=Math.min(255,(.972+((s[i]-127.5)+(s[i+1]-127.5))/-127.5*.2-cav*.35*(1-s[i+3]/255))*255);d[i]=d[i+1]=d[i+2]=v;d[i+3]=255}
    x.putImageData(im,0,0);return shadeC[k]=c}
  // 散布的細短纖維，長 0.3–2 mm
  function flecks(x,k,w,h,s){
    const o=P[k],r=rng(77),n=w*h/(s*s)/100*o.fleck,ink=k==='cotton'?P.cotton.colors[tone][2]:o.ink;x.lineCap='round';
    for(let i=0;i<n;i++){const X=r()*w,Y=r()*h,a=r()*Math.PI*2,big=r(),l=(.3+big*big*big*1.7)*s,b=(r()-.5)*l*.35,cs=Math.cos(a),sn=Math.sin(a);
      x.strokeStyle=`rgba(${ink},${.14+Math.pow(r(),4)*.6})`;x.lineWidth=(.06+r()*.11)*s;x.beginPath();x.moveTo(X-cs*l/2,Y-sn*l/2);x.quadraticCurveTo(X-sn*b,Y+cs*b,X+cs*l/2,Y+sn*l/2);x.stroke()}}
  // 把印好的圖疊上紙色和纖維；flat＝平面排版，另外疊上明暗底紋。mm 是畫布代表的寬度
  const sheetC={};
  function sheet(c,k,mm,flat){
    const z=flat?1:Math.max(1,Math.min(2,2048/Math.max(c.width,c.height))),w=Math.round(c.width*z),h=Math.round(c.height*z),s=w/mm,key=[k,tone,w,h,flat?1:0].join();
    const o=cv(w,h),x=o.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(c,0,0,w,h);
    if(!sheetC[key]){const ks=Object.keys(sheetC);if(ks.length>5)delete sheetC[ks[0]];
      const g=cv(w,h),y=g.getContext('2d');y.fillStyle=color(k);y.fillRect(0,0,w,h);if(P[k].fleck)flecks(y,k,w,h,s);
      if(flat){const q=P[k].mm*s;y.globalCompositeOperation='multiply';y.imageSmoothingQuality='high';for(let Y=0;Y<h;Y+=q)for(let X=0;X<w;X+=q)y.drawImage(shade(k),X,Y,q+.5,q+.5)}
      sheetC[key]=g}
    x.globalCompositeOperation='multiply';x.drawImage(sheetC[key],0,0);return o;
  }
  return{has,color,edge,thick,apply,sheet,tone:v=>{if(v)tone=v;return tone}};
})();
