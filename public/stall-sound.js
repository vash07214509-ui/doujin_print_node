// 會場的聲音：人聲嗡嗡、開場廣播鈴、拿商品和收錢的聲音。全部即時合成，沒有音檔；右上角喇叭可以關掉
window.StallSound=(function(){
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
  let ac=null,out,room,bed=null,timer=0,playing=false;
  const me={on:true,play,start,stop,set(v){me.on=v;if(!v)hush();else if(playing)start()}};
  function init(){
    if(ac)return;ac=new AC();out=ac.createGain();out.gain.value=.55;out.connect(ac.destination);
    // 大空間的殘響
    const n=ac.sampleRate*1.6|0,b=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3.2)}
    room=ac.createConvolver();room.buffer=b;const w=ac.createGain();w.gain.value=.35;room.connect(w);w.connect(out);
  }
  let noiseB;const noise=()=>{if(!noiseB){const n=ac.sampleRate*3|0;noiseB=ac.createBuffer(1,n,ac.sampleRate);const d=noiseB.getChannelData(0);let q=0;for(let i=0;i<n;i++){q=q*.96+(Math.random()*2-1)*.2;d[i]=q}}const s=ac.createBufferSource();s.buffer=noiseB;s.loop=true;return s};
  // 遠處的人聲：帶通雜訊加上忽大忽小的音量，聽起來像很多人同時在講話
  function voice(){
    const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain(),p=ac.createStereoPanner?ac.createStereoPanner():ac.createGain(),b=120+Math.random()*170;o.type='sawtooth';o.frequency.value=b;g.gain.value=0;if(p.pan)p.pan.value=Math.random()*1.8-.9;
    const F=[[500,900],[320,2100],[700,1200],[400,800]],f=[0,1].map(()=>{const q=ac.createBiquadFilter();q.type='bandpass';q.Q.value=5;o.connect(q);q.connect(g);return q});let x=t;const n=3+Math.random()*6|0;
    for(let i=0;i<n;i++){const l=.1+Math.random()*.14,v=F[Math.random()*4|0];f.forEach((q,k)=>q.frequency.setTargetAtTime(v[k],x,.02));o.frequency.setTargetAtTime(b*(.9+Math.random()*.25),x,.04);g.gain.setTargetAtTime(.012+Math.random()*.016,x,.02);g.gain.setTargetAtTime(.001,x+l*.7,.03);x+=l}
    g.gain.setTargetAtTime(0,x,.04);g.connect(p);p.connect(room);o.start(t);o.stop(x+.4);
  }
  function tone(f,t,l,v,type='sine',to=out){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+l);o.connect(g);g.connect(to);o.start(t);o.stop(t+l+.05)}
  function puff(t,l,v,fr){const s=noise(),q=ac.createBiquadFilter(),g=ac.createGain();q.type='bandpass';q.frequency.value=fr;q.Q.value=.8;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+l);s.connect(q);q.connect(g);g.connect(out);s.start(t,Math.random());s.stop(t+l+.05)}
  function play(k){
    if(!me.on||!ac)return;const t=ac.currentTime+.01;
    if(k==='take')puff(t,.14,.5,2400);
    if(k==='coin'){tone(2090,t,.35,.07);tone(2780,t+.07,.5,.07);tone(4180,t+.07,.3,.02)}
    if(k==='sigh')puff(t,.4,.35,520);
    if(k==='gift')[784,988,1319].forEach((f,i)=>tone(f,t+i*.09,.4,.05,'triangle'));
    if(k==='chime')[659,523,587,392].forEach((f,i)=>tone(f,t+i*.42,1.1,.07,'sine',room));
  }
  function hush(){if(bed){const b=bed;bed=null;b.g.gain.setTargetAtTime(0,ac.currentTime,.12);setTimeout(()=>b.s.forEach(s=>{try{s.stop()}catch{}}),700)}clearInterval(timer)}
  function start(){
    playing=true;if(!me.on)return;const first=!ac;init();ac.resume&&ac.resume();if(bed)return;
    const g=ac.createGain(),s=[];g.gain.value=0;g.gain.setTargetAtTime(.5,ac.currentTime,.7);
    for(const [f,v,q] of [[260,.9,.7],[620,.55,.9],[1500,.12,.8]]){const n=noise(),b=ac.createBiquadFilter(),a=ac.createGain(),l=ac.createOscillator(),lg=ac.createGain();n.playbackRate.value=.8+Math.random()*.4;b.type='bandpass';b.frequency.value=f;b.Q.value=q;a.gain.value=v*.32;l.frequency.value=.13+Math.random()*.4;lg.gain.value=v*.1;l.connect(lg);lg.connect(a.gain);n.connect(b);b.connect(a);a.connect(g);n.start(0,Math.random()*2);l.start();s.push(n,l)}
    g.connect(out);g.connect(room);bed={g,s};clearInterval(timer);timer=setInterval(()=>{if(ac.state==='running'&&Math.random()<.75)voice()},260);if(first)play('chime');
  }
  function stop(){playing=false;if(ac)hush()}
  return me;
})();
