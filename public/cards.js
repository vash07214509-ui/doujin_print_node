// 圖卡插圖：全部用 SVG 畫，不用外部圖片。
// 用法：HTML 寫 <div class="pic" data-art="名稱"></div>，或在 JS 呼叫 artHTML('名稱')。
(function(){
  const K='#16171c',OR='#ff5a1f',BL='#3d63e8',PA='#f1ece2',YE='#ffd43b',PK='#ff8fb1',SK='#ffe3cf',WH='#fffdf8';
  // ---- 基本圖形：色塊故意和線稿錯開 3px，像套印沒對準的印刷品 ----
  const f=(d,c,o=3)=>`<path d="${d}" fill="${c}" stroke="none" transform="translate(${o} ${o})"/><path d="${d}"/>`;
  const l=(d,x='')=>`<path d="${d}" ${x}/>`;
  const rd=(x,y,w,h)=>`M${x} ${y}h${w}v${h}h${-w}z`;
  const r=(x,y,w,h,c,o)=>f(rd(x,y,w,h),c,o);
  const cp=(x,y,a)=>`M${x-a} ${y}a${a} ${a} 0 1 0 ${2*a} 0a${a} ${a} 0 1 0 ${-2*a} 0z`;
  const c=(x,y,a,k,o)=>f(cp(x,y,a),k,o);
  const dot=(x,y,a,k)=>`<circle cx="${x}" cy="${y}" r="${a}" fill="${k}" stroke="none"/>`;
  const fl=(d,k)=>`<path d="${d}" fill="${k}" stroke="none"/>`;
  const t=(x,y,s,z=15,k=K,a='middle')=>`<text x="${x}" y="${y}" font-size="${z}" fill="${k}" stroke="none" text-anchor="${a}">${s}</text>`;
  const g=(x,y,s,q,rot=0)=>`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${q}</g>`;
  const dash=(d,k=OR)=>l(d,`stroke="${k}" stroke-dasharray="6 5"`);
  const starD='M0-20L6-7 20-6 9 4 13 18 0 10-13 18-9 4-20-6-6-7z';
  const heartD='M0 15C-26-3-15-20-5-17-1-16 0-12 0-10 0-12 1-16 5-17 15-20 26-3 0 15z';
  const star=(x,y,s,k=YE,q=0)=>g(x,y,s,f(starD,k),q),heart=(x,y,s,k=OR,q=0)=>g(x,y,s,f(heartD,k),q);
  // 人物：原點在頭的中心
  const man=(x,y,s,k,hair=K,face=1)=>g(x,y,s,f('M-19 46Q-20 16 0 16T19 46z',k)+c(0,0,13,SK,0)+fl('M-14 0Q-15-16 0-16T14 0Q8-7 3-8-4-3-14 0z',hair)+(face?dot(-5,4,1.8,K)+dot(5,4,1.8,K)+l('M-3 8q3 3 6 0','stroke-width="2"'):''));
  const book=(x,y,s,k=OR,q=0)=>g(x,y,s,f('M-16-22h30v44h-30z',k)+l('M-10-22v44')+g(3,-3,.34,fl(starD,WH)),q);
  const open=(x,y,s,q=0)=>g(x,y,s,f('M0-14Q-14-22-32-16V16Q-14 10 0 18z',WH)+f('M0-14Q14-22 32-16V16Q14 10 0 18z',WH)+l('M-25-6h16M-25 1h16M9-6h16M9 1h16','stroke-width="2"'),q);
  // 壓克力小人偶（星星頭）
  const doll=(k=OR)=>f('M0-34C16-34 20-22 17-12 26-6 22 6 15 6L18 30H-18L-15 6C-22 6-26-6-17-12-20-22-16-34 0-34z',k)+dot(-6,-14,2.4,K)+dot(6,-14,2.4,K)+l('M-4-8q4 4 8 0','stroke-width="2"')+g(0,14,.38,fl(starD,WH));
  const base=(w=30)=>f(`M${-w} 0a${w} 7 0 1 0 ${2*w} 0a${w} 7 0 1 0 ${-2*w} 0z`,WH);
  const table=(x,y,w,k)=>r(x,y,w,10,WH)+r(x+5,y+10,w-10,34,k);
  const arrow=(x,y,k=K)=>l(`M${x-11} ${y}h20m-7-7l7 7-7 7`,`stroke="${k}"`);
  const bubble=(x,y,w,q)=>f(`M${x} ${y}h${w}v28h${-w+18}l-9 10v-10h-9z`,WH)+q;
  const cam=(x,y,s)=>g(x,y,s,f('M-32-16h16l6-10h20l6 10h16v40h-64z',WH)+c(0,4,13,BL)+dot(0,4,4,WH));
  const cal=(x,y,s,q)=>g(x,y,s,r(-30,-24,60,52,WH)+fl('M-30-24h60v13h-60z',OR)+l('M-30-11h60M-16-30v11M16-30v11')+q);
  const pin=(x,y,k,s,dx=14,a='start')=>g(x,y,.8,f('M0 0C-16-18-13-32 0-32S16-18 0 0z',k,2)+dot(0,-19,5,WH))+t(x+dx,y-8,s,15,K,a);
  const taiwan='M34-62C46-58 44-44 38-28 32-8 22 20 8 44 4 52 0 62-3 60-6 50-20 42-25 26-28 8-20-14-6-34 6-50 18-66 34-62z';
  // 小動作：cls 是動作名稱（style.css 的 .mv），d 是延遲秒數，讓同一張圖裡的東西輪流動
  const an=(cls,q,d=0)=>`<g class="mv ${cls.replace(/(^| )(?=.)/g,"$1mv-")}"${d?` style="--d:${d}s"`:''}>${q}</g>`;
  // 裁切用紙張
  const sheet=(x,y,w,h,k=WH)=>r(x,y,w,h,k);
  const count=n=>[...Array(6)].map((_,j)=>{const on=[],off=[];for(let k=0;k<20;k++){const i=j*20+k,x=17+k*10.8,y=74+j*10.5;i<n?on.push(dot(x,y,4,K)):off.push(`<circle cx="${x}" cy="${y}" r="3.2" stroke-width="1" opacity=".45"/>`)}
    return off.join('')+(on.length?an('bob',on.join(''),j*.18):'')}).join('');

  // 每張圖：[底色, 內容, 寬, 高, 替代文字]
  const A={
  // 測試頁設定選項用的小圖（120×84）
  ...(()=>{const S=(bg,q,al='')=>[bg,q,120,84,al],sil='M0-34C16-34 20-22 17-12 26-6 22 6 15 6L18 30H-18L-15 6C-22 6-26-6-17-12-20-22-16-34 0-34z';
    const sw=(k,x='')=>r(36,13,48,58,k)+x,pg=(w,h,k,s)=>r(60-w/2,42-h/2,w,h,k)+t(60,48,s,16,k===WH?K:WH);
    const bdg=(a,k=OR)=>c(60,42,a,k,2)+g(60,42,a/32,fl(starD,WH)),two=(q,p)=>g(38,44,.9,q)+g(84,44,.9,p),plain=k=>f(sil,k);
    const lay=(n,ks)=>ks.map((k,i)=>f(`M${60-n*8+i*16-14} 24l28-10v46l-28 10z`,k,0)).join('');
    const paper=(k,x)=>r(30,14,60,56,k)+x+star(60,42,1);
    return{
    k_up:S(PA,f('M30 22h60v44H30z',WH)+l('M34 60l16-18 11 11 9-8 16 15')+dot(76,33,4,YE)+c(88,62,12,OR,2)+l('M88 56v12M82 62h12','stroke="#fff"')),
    k_stand:S(BL,g(60,36,1,doll(OR))+g(60,69,1,base())),
    k_multi:S(YE,g(32,38,.72,doll(BL))+g(58,42,.78,doll(PK))+g(86,46,.82,doll(OR))+f('M14 64h84l12 11H22z',WH,0)),
    k_fan:S(OR,g(58,44,1,f('M8-34h10l10 6v64h-46z',WH,0)+doll(YE))+l('M20 76h80','stroke-width="4"')),
    k_charm:S(PK,l('M60 0v8')+c(60,13,6,WH,0)+g(60,51,.86,doll(BL))),
    k_sand:S(BL,r(32,8,56,66,WH)+fl('M34 46q12-8 26 0t27-3v30H34z','#9fc0ff')+l('M32 45q14-9 28 0t28-3')+[[42,56,OR],[54,64,YE],[68,55,PK],[79,64,OR],[76,49,YE]].map(([x,y,k])=>dot(x,y,3.5,k)).join('')+star(60,27,.55,OR)),
    k_base:S(PA,g(60,30,.7,doll(OR))+g(60,56,1.25,f('M-30 0a30 9 0 1 0 60 0a30 9 0 1 0-60 0z','#dfe7ff'))),
    k_base2:S(YE,g(60,30,.7,doll(OR))+g(60,58,1.6,f(starD,PK),0).replace('scale(1.6)','scale(2,.75)')),
    k_l2:S(PA,lay(1.5,['#9fc0ff',OR])),k_l4:S(PA,lay(3.2,[YE,OR,'#9fc0ff',WH])),
    k_dots:S(BL,[[30,30,OR],[52,56,YE],[66,26,PK],[88,48,WH],[34,62,PK],[92,22,YE]].map(([x,y,k])=>c(x,y,8,k,1)).join('')),
    k_stars:S(BL,star(32,34,.6)+star(62,54,.75,PK,12)+star(88,28,.6,WH,-10)+star(94,64,.45)+star(30,66,.4,OR)),
    k_one:S(PA,two(doll(OR),plain(WH))),k_two:S(YE,two(doll(OR),doll(BL))),
    k_none:S(PA,c(60,42,22,WH,0)+l('M45 57l30-30',`stroke="${OR}" stroke-width="4"`)),
    k_holo:S(K,g(60,42,.95,`<path d="${sil}" fill="url(#pc-holo)" stroke="#fff"/>`)+l('M22 24l9 5M20 46h10M98 24l-9 5M100 46H90','stroke="#fff"')),
    k_star:S(BL,g(60,44,.95,doll(PK))+star(24,24,.5)+star(98,26,.42)+star(96,62,.55)+star(26,62,.36)+star(70,28,.22)+star(48,54,.22)),
    k_rs1:S(PA,g(60,42,1.15,plain(WH))+g(60,42,.82,doll('#ffb08f'))+l('M47 26q4-8 11-9','stroke="#fff" stroke-width="5"')),
    k_rs2:S(PA,g(60,42,1.15,plain('#bfd0ff'))+g(60,42,.8,doll('#ffb08f'))+l('M41 24q5-13 17-15','stroke="#fff" stroke-width="5"')),
    k_rs3:S(PA,g(60,42,1.1,doll(OR))+f('M44 46h32v22H44z','#bfd0ff',0)+l('M49 52h10','stroke="#fff" stroke-width="4"')+l('M44 46h32v22H44z','stroke-dasharray="5 4"')),
    k_book:S(OR,book(36,42,1.15,YE,-6)+open(82,44,.8,6)),
    k_stk:S(PK,g(60,42,1.12,plain(WH))+g(60,42,.86,doll(BL))+f('M74 66l16-14 2 16z',YE,0)),
    k_card:S(BL,g(42,42,1,r(-20,-26,38,52,YE)+star(-1,0,.6,OR),-8)+g(80,46,1,r(-28,-18,54,36,WH)+l('M0-10v20M6-2h12M6 6h12','stroke-width="2"')+r(10,-13,10,8,PK,0),6)),
    k_a6:S(PA,pg(32,44,OR,'A6')),k_a5:S(PA,pg(45,63,BL,'A5')),k_b5:S(PA,pg(55,77,OR,'B5')),
    k_post:S(YE,r(38,9,44,65,WH)+star(60,41,.8,OR)),k_mini:S(YE,r(48,23,25,38,WH)+star(60.5,42,.45,OR)),k_sq:S(YE,r(34,16,52,52,WH)+star(60,42,.8,OR)),
    k_por:S(PA,r(43,14,34,54,BL)+star(60,41,.6)),k_lan:S(PA,r(32,24,56,36,BL)+star(60,42,.6)),
    k_stitch:S(OR,f('M60 14L22 23v48l38-9z',WH)+f('M60 14l38 9v48l-38-9z',WH)+l('M60 23v10M60 43v10',`stroke="${BL}" stroke-width="6"`)),
    k_glue:S(YE,f('M32 20h14v52H32z',BL)+f('M46 20h40v52H46z',OR)+f('M32 20l9-9h54l-9 9zM86 20l9-9v52l-9 9z',WH,0)+star(66,46,.6)),
    k_matte:S(PA,sw(BL,star(60,42,.85))),k_gloss:S(PA,sw(BL,fl('M44 15h18L38 55V31zM72 15h8L38 69V63z','#c9d5ff')+star(60,42,.85))),
    k_coat:S(PA,paper(WH,'')),k_art:S(PA,paper('#f3e6cf',l('M35 24q8-5 16 0t16 0 17 0M35 36q8-5 16 0t16 0 17 0M35 50q8-5 16 0t16 0 17 0M35 61q8-5 16 0t16 0 17 0','stroke="#cbb48f" stroke-width="1.5"'))),
    k_kraft:S(PA,paper('#c9a27a',l('M38 24l6 3M52 60l7-2M76 26l5 4M36 48l5-3M78 58l6 2M64 22l5-1','stroke="#8d6840" stroke-width="2"'))),
    k_glit:S(PA,paper('url(#pc-holo)','')),k_linen:S(PA,paper('#f3f1dc',l([...Array(11)].map((_,i)=>`M${34.5+i*5} 15v54`).join(''),'stroke="#c6c2a4" stroke-width="1.4"')+l([...Array(11)].map((_,i)=>`M31 ${19+i*4.6}h58`).join(''),'stroke="#d3cfb3" stroke-width="1.4"')+l('M49.5 15v54M31 37.4h58M74.5 15v54','stroke="#a9a480" stroke-width="2"'))),
    k_ivory:S(PA,r(34,18,60,56,'#d9cfb6')+paper('#f7efdc',l('M35 22l7 3 4-2M53 19l6 4 7-1M74 21l5 3 6-2M36 34l5 4M81 33l5 4M35 47l6 3 3-2M79 50l7 2M37 61l7 2 5-3M58 65l7-3 5 2M77 63l8-2','stroke="#cbbf9f" stroke-width="1.6"'))),
    k_cotton:S(PA,paper('#e6dfd0',l('M37 22l5 2M50 18l3 3M66 21l5-2M81 24l3 4M36 35l3-3M83 38l4-1M38 50l5 1M35 62l4-3M50 64l5 2M68 62l3 3M80 58l5-2M78 47l3 2M45 28l2 3','stroke="#8a7a60" stroke-width="1.7"'))),
    k_round:S(YE,bdg(30)+l('M40 32q5-11 15-14','stroke="#fff" stroke-width="4"')),
    k_square:S(BL,f('M42 14h36q10 0 10 10v36q0 10-10 10H42q-10 0-10-10V24q0-10 10-10z',PK)+g(60,42,.9,fl(starD,WH))),
    k_heart:S(PA,g(60,46,1.75,f(heartD,OR,2)+'').replace('stroke-width','data-w')),
    k_b32:S(PA,bdg(15.5)),k_b44:S(PA,bdg(21.5,BL)),k_b58:S(PA,bdg(28.5)),k_b75:S(PA,bdg(37,BL)),
    k_pin:S(PK,c(60,42,30,WH)+l('M42 47h38M42 47q-4-11 7-11h29','stroke-width="3.5"')+dot(42,47,4,BL)),
    k_magnet:S(YE,c(60,42,30,WH)+c(60,42,15,'#8e929c',0)+l('M52 38q3-6 9-6','stroke="#fff"'))}})(),
  // 首頁
  doujin:[PA,c(62,72,44,PK)+an('bob',open(62,86,.9),0.3)+an('beat',heart(62,52,.9))+c(180,72,44,YE)+r(156,44,42,54,WH)+an('rock',star(177,70,.75,OR),0.4)+an('write',g(206,82,1,f('M-5-34h10v40l-5 11-5-11z',BL),35))+c(298,72,44,'#a9bbff')+an('sway',man(280,66,.75,OR),0.5)+an('sway',man(318,66,.75,BL),0.9)+an('bob',book(299,88,.55,YE,8),0.7)+an('nudge',arrow(121,72))+an('nudge',arrow(239,72),0.4)+t(62,148,'喜歡作品',18)+t(180,148,'動手創作',18)+t(298,148,'分享同好',18),360,168,'喜歡作品，動手創作，再分享給同好'],
  event:[OR,l('M0 150h360',`stroke="${K}"`)+[[20,BL],[136,YE],[252,PK]].map(([x,k],i)=>an('sway',man(x+44,60,.85,[WH,BL,WH][i]),i*.6)+r(x,14,88,22,k)+t(x+44,30.5,['本子','立牌','貼紙'][i],14,i==0?WH:K)+l(`M${x+3} 36v50M${x+85} 36v50`)+table(x,92,88,k)).join('')+an('bob',book(38,80,.42,YE))+an('bob',book(88,80,.42,PK,6),0.2)+an('bob',g(156,80,.4,doll(OR)),0.6)+an('bob',g(206,80,.4,doll(BL)),0.8)+an('rock',star(272,82,.42,YE),1)+an('beat',heart(320,82,.5,OR),1.2)+an('bob',man(112,122,.9,PA,'#7a3b1d',0),0.4)+an('bob',man(238,122,.9,PA,K,0),1.1),360,168,'同人展：一排攤位，社團在桌後販售本子、立牌和貼紙'],
  t_acrylic:[BL,an('sway',g(80,72,1.25,doll(OR)))+g(80,112,1.1,base())+an('swing',g(176,66,1,l('M0-44v14')+c(0,-46,7,WH,0)+doll(YE)))+an('march',l('M132 116q44 14 88-4','stroke-dasharray="4 6"'))+l('M212 104l9 8-10 6')],
  t_paper:[OR,an('rock',open(82,76,1.7,-6))+an('twinkle',star(180,46,.8),0.5)+an('bob',g(178,92,1,r(-30,-18,60,38,WH)+l('M4-10v22M10-4h14M10 4h14','stroke-width="2"')+r(-24,-11,20,20,PK,2),8),.8)],
  t_badge:[YE,an('rock',c(82,70,46,OR)+g(82,70,1.5,fl(starD,WH)+l(starD))+l('M52 48q8-14 22-18','stroke="#fff" stroke-width="5"'))+an('flip',c(182,70,36,WH)+l('M160 76h44M160 76q-3-9 6-9h32','stroke-width="4"')+dot(160,76,5,BL),.8)],
  t_history:[PA,l('M14 92h212')+[[40,PK,24],[94,YE,36],[148,OR,50],[202,BL,64]].map(([x,k,h],i)=>an('grow',r(x-15,92-h,30,h,k),i*.25)+c(x,92,6,WH,0)).join('')+t(40,122,'1990s')+t(202,122,'現在')],
  t_terms:[PK,r(28,24,84,92,WH)+t(70,82,'出血',28)+an('march',dash('M36 32h68v76h-68z'))+an('nudge',r(130,40,84,30,YE)+t(172,61,'騎馬釘',18),.3)+an('nudge',r(130,84,84,30,BL)+t(172,105,'飯友',18,WH),.8)],
  t_vendor:[BL,r(74,20,92,34,WH)+r(48,52,144,46,OR)+an('twinkle',dot(172,68,5,YE))+dot(156,68,5,WH)+an('feed',r(72,84,96,40,WH)+star(98,106,.5)+heart(142,106,.6))+l('M66 84h108')],
  // 禮儀
  e_cash:[YE,an('rock',g(84,66,1,r(-46,-24,92,46,WH)+c(0,-1,14,PK)+t(0,4,'100',14),-9))+an('bob',c(166,54,20,OR)+t(166,60,'50',17),.3)+an('bob',c(188,92,17,WH)+t(188,98,'10',15),.6)+an('bob',c(146,98,15,WH)+t(146,103,'5',14),.9)],
  e_queue:[BL,[OR,YE,PK,WH].map((k,i)=>an('bob',man(44+i*44,62,.95,k,i%2?'#7a3b1d':K),(3-i)*.25)).join('')+an('nudge',l('M10 122h196m-10-9l12 9-12 9',`stroke="${WH}" stroke-width="4"`))+r(206,34,8,72,WH)+an('rock',r(192,24,36,24,OR)+t(210,41,'排隊',13,WH),1)],
  e_photo:[PK,an('rock',cam(78,80,1.3))+an('beat',bubble(136,26,84,t(178,46,'可以拍嗎',17)),.6)+an('sway',man(180,94,.9,BL),0.4)],
  e_aisle:[PA,fl('M90 0h60l40 140H50z','#ffd9c7')+l('M90 0L50 140M150 0l40 140')+an('rise',l('M120 116V40m-16 16l16-18 16 18',`stroke="${OR}" stroke-width="7"`))+r(6,56,50,44,BL)+r(186,56,50,44,YE)+t(31,84,'攤位',16,WH)+t(211,84,'攤位',16)],
  e_sample:[OR,an('bob',open(112,62,1.8))+an('tap',f('M150 128V98q0-7 6-7t6 7V84q0-7 6-7t6 7v10q0-6 6-6t6 6v6q0-5 5-5t5 5v28z',SK))+an('twinkle',l('M46 30q8-12 20-12M178 24q10 2 14 12',`stroke="${WH}"`))],
  e_price:[YE,an('rock',g(88,68,1.25,f('M-40-20h52l22 22-22 22h-52z',WH)+c(16,2,4,YE,0)+t(-14,9,'$250',19),-8))+an('beat',c(182,70,32,OR)+t(182,79,'不殺價',18,WH),.5)],
  e_age:[BL,an('beat',c(76,70,42,WH)+t(76,82,'18+',34,OR))+an('rock',g(174,72,1,r(-38,-26,76,52,YE)+r(-30,-17,24,32,WH,0)+dot(-18,-6,6,K)+fl('M-28 14q10-18 20 0z',K)+l('M4-12h24M4 0h24M4 12h16'),7),.6)],
  e_heart:[PK,an('sway',man(70,64,1.2,BL))+an('sway',man(182,64,1.2,YE,'#7a3b1d'),0.3)+an('beat',heart(126,46,1.3))+an('bob',open(126,104,.7),0.7)],
  e_trash:[PA,an('sway',f('M50 44Q36 116 62 120h50q26-4 12-76-18 10-37 0-18 10-37 0z',BL)+l('M66 42q20-26 40 0')+l('M72 78l10 14 22-24','stroke="#fff" stroke-width="6"'))+an('bob',g(180,82,1,f('M-14-22h28l-4 54h-20z',OR)+l('M4-22l6-20h10')+l('M-13-4h26')),.7)],
  // 年表
  h_puppet:[OR,an('puppet',g(120,78,1.1,f('M-34 46Q-30 4 0 4T34 46z',BL)+c(0,-14,18,SK)+fl('M-20-14Q-22-38 0-38T20-14Q8-26-20-14z',K)+c(0,-42,7,YE)+dot(-7,-10,2.2,K)+dot(7,-10,2.2,K)+l('M-5-3h10M-34 30L-56 8M34 30L56 8M0 12v32','stroke-width="3"'))+l('M56 8v66M184 8v66','stroke-width="1.5"'))+l('M0 0h240',`stroke="${K}" stroke-width="16"`)],
  h_first:[YE,r(50,20,140,28,OR)+t(120,40,'COMIC WORLD',17,WH)+l('M54 48v36M186 48v36')+an('sway',man(120,66,.7,BL))+table(46,86,148,PK)+an('bob',book(74,75,.42),0.4)+an('bob',book(166,75,.42,BL),0.8)],
  h_cwt:[BL,an('rock',g(120,70,1,f('M-84-36H84v24a12 12 0 0 0 0 24v24H-84V12a12 12 0 0 0 0-24z',WH)+l('M32-34v68','stroke-dasharray="5 6"')+t(-26,11,'CWT 1',30,OR)+t(53,5,'首場',13),-5))],
  h_ff:[PA,[0,1,2].map(j=>[0,1,2,3,4,5,6,7].map(i=>an('bob',r(18+i*26,16+j*24,17,12,[OR,BL,PK,YE][(i+j)%4],2),((i+j)*.12).toFixed(2))).join('')).join('')+t(120,120,'約 320 攤',26)],
  h_cos:[PK,an('sway',man(120,56,1.5,BL,OR)+f('M100 36l6-24 14 13 14-13 6 24z',YE))+an('twinkle',star(46,56,1))+an('twinkle',star(194,56,1,WH),0.9)+l('M60 116h120','stroke-width="4"')],
  h_typhoon:[BL,an('whirl',l('M80 66a22 22 0 1 1 22 22M124 66a22 22 0 1 1-22-22M58 66a44 44 0 0 0 26 40M146 66a44 44 0 0 0-26-40',`stroke="${WH}" stroke-width="8"`))+an('rock',g(196,78,1,f('M-28 0Q-28-28 0-28T28 0z',OR)+l('M0-28v58q0 9-9 9')))+an('rain',l('M26 20l-8 18M42 104l-8 18M168 14l-8 18M150 104l-8 18',`stroke="${WH}"`))],
  h_37:[YE,an('beat',t(18,54,'37',46,K,'start'))+t(82,52,'場同人活動',17,K,'start')+count(37)],
  h_120:[OR,an('beat',t(18,54,'120',46,K,'start'))+t(108,52,'場同人活動',17,K,'start')+count(120)],
  h_75:[PA,an('beat',t(18,54,'75',46,K,'start'))+t(82,52,'場同人活動',17,K,'start')+count(75)],
  h_out:[PA,f('M36 108V62Q120-10 204 62V108z',PK)+l('M36 62h168M78 108V62M120 108V20M162 108V62')+an('bob',man(99,75,.68,OR))+an('bob',man(141,75,.68,BL),0.4)+t(120,133,'花博公園',14)],
  h_full:[OR,[0,1].map(j=>[0,1,2,3,4,5,6,7].map(i=>{const on=(i+j*8)<7;const q=g(28+i*26,30+j*36,.55,c(0,0,11,on?YE:'none',on?3:0)+f('M-17 36Q-17 14 0 14T17 36z',on?YE:'none',on?3:0));return on?an('bob',q,i*.15):q}).join('')).join('')+t(120,122,'錄取不到一半',22)],
  h_goods:[BL,an('sway',g(56,72,1,doll(OR)))+g(56,106,.9,base())+an('rock',c(120,72,28,YE)+g(120,72,.9,fl(starD,WH)+l(starD)),.4)+an('swing',g(186,72,1,l('M0-44v12')+c(0,-46,6,WH,0)+doll(PK)))],
  // 同人展 vs 動漫展
  x_doujin:[OR,r(96,14,168,28,YE)+t(180,34,'我的社團',18)+l('M101 42v56M259 42v56')+an('sway',man(180,70,1,BL))+table(84,104,192,WH)+an('bob',book(112,91,.55,PK),0.3)+an('bob',g(232,90,.5,doll(YE)),0.6)+an('sway',man(50,86,1.1,PA,'#7a3b1d'),0.5)+an('sway',man(316,86,1.1,PA),0.9)+an('beat',bubble(18,18,60,heart(48,33,.55)),.4),360,160,'創作者在自己的攤位和讀者面對面'],
  x_expo:[BL,r(60,10,240,28,WH)+t(180,31,'官方首賣・限定品',18)+an('beam',fl('M130 38L70 118h90zM230 38l60 80h-90z','#6f8cf5'))+an('sway',man(150,70,.9,OR))+an('sway',man(214,70,.9,YE),0.4)+r(56,110,248,16,WH)+[24,72,120,168,216,264,312,350].map((x,i)=>an('bob',g(x,142,.8,fl(cp(0,0,13),K)+fl('M-19 46Q-20 16 0 16T19 46z',K)),(i*.37%1.2).toFixed(2))).join('')+r(6,50,38,54,PK)+t(25,82,'新刊',15)+r(314,50,38,54,YE)+t(333,82,'模型',15),360,160,'企業在舞台上宣傳，觀眾搶首賣'],
  // 主辦單位
  o_cwt:[OR,g(128,78,1.08,f(taiwan,PA))+an('hop',pin(160,30,BL,'台北'),0.0)+an('hop',pin(143,42,PK,'新竹',-14,'end'),0.25)+an('hop',pin(120,72,YE,'台中',-14,'end'),0.5)+an('hop',pin(118,120,BL,'高雄',-16,'end'),0.75)+t(276,74,'全年場次',19)+t(276,100,'最多',25,WH),360,150,'CWT 在台北、新竹、台中、高雄都有場次'],
  o_ff:[BL,f('M20 10h320v24q-20 14-40 0-20 14-40 0-20 14-40 0-20 14-40 0-20 14-40 0-20 14-40 0-20 14-40 0-20 14-40 0z',OR)+an('beam',fl('M180 34L110 112h140z','#6f8cf5'))+an('sway',man(180,66,1,YE)+g(206,84,1,c(0,-10,6,WH,0)+l('M0-4v28')))+r(90,110,180,14,WH)+[40,84,128,172,216,260,304].map((x,i)=>an('bob',g(x+4,140,.75,fl(cp(0,0,13),K)+fl('M-19 46Q-20 16 0 16T19 46z',K)),(i*.37%1.2).toFixed(2))).join('')+an('twinkle',star(52,76,.8))+an('twinkle',star(310,76,.8,PK),0.8),360,150,'FF 有舞台活動和嘉賓'],
  o_nice:[YE,f('M24 50L180 12 336 50V132H24z',WH)+[0,1].map(j=>[0,1,2,3,4,5,6].map(i=>i==3?'':an('bob',r(44+i*40,56+j*26,28,15,[OR,BL,PK][(i+j)%3],2),((i+j)*.14).toFixed(2))).join('')).join('')+an('rise',l('M178 106V58m-9 9l9-10 9 10',`stroke="${BL}" stroke-width="5"`))+t(180,126,'首屆約 2,532 攤',16),360,150,'NiCE 在大型展館，走道寬，首屆約 2,532 攤'],
  o_coo:[PK,[['韓國主題',BL,WH],['娃用手作',YE,K],['自製遊戲',OR,WH]].map(([s,k,tc],i)=>an('rock',g(74+i*106,72,1,r(-44,-46,88,92,k)+t(0,34,s,17,tc)+[heart(0,-10,1.1,PK),g(0,-10,.75,doll(PK)),g(0,-10,1,f('M-26-13h52q12 30 2 28T12 5h-24Q-18 16-28 15T-26-13z',WH)+l('M-18-3h10M-13-8v10','stroke-width="2.5"')+dot(12,-5,3,K)+dot(19,0,3,K))][i],[-4,3,-3][i]),i*.4)).join('')+t(180,144,'綜合場裡還有場內 Only',14),360,150,'CooMIC 綜合場裡的韓國、娃用、遊戲場內 Only'],
  o_gj:[PA,[['GJ','台中・綜合場',OR],['IF','台北・創集繪',BL],['BIO','歐美主題 Only',YE]].map(([a,b,k],i)=>an('rock',g(64+i*116,75,1,f('M-50-42h100v32a9 9 0 0 0 0 18v34h-100V8a9 9 0 0 0 0-18z',k)+t(0,2,a,36,i==2?K:WH)+t(0,30,b,14,i==2?K:WH)),i*.4)).join(''),360,150,'GJ、IF、BIO 三個場'],
  o_ffk:[BL,[[30,OR],[126,PA],[222,YE]].map(([x,k])=>f(`M${x} 104V54l46-30 46 30v50z`,k)+r(x+32,66,28,38,WH,2)).join('')+an('wave',l('M0 118q15-10 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0',`stroke="${WH}"`))+an('wave back',l('M0 134q15-10 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0',`stroke="${WH}"`)),360,150,'高雄駁二港邊倉庫'],
  o_only:[OR,an('beam',fl('M180-10L90 150h180z','#ff8a5c'))+an('rock',star(180,62,2.1))+[40,90,270,320].map((x,i)=>an('sway',man(x,92,.95,[BL,PK,YE,PA][i],i%2?'#7a3b1d':K),i*.3)+an('beat',heart(x,58,.45,WH),i*.3)).join('')+t(180,130,'只愛這一部',18),360,150,'一群粉絲圍著同一部作品'],
  // 名詞：同人展
  m_zine:[OR,an('rock',book(76,70,1.7,YE,-6))+an('bob',open(170,74,1.25,5),0.6)],
  m_circle:[BL,an('sway',man(66,62,1.1,OR),0.4)+an('sway',man(120,56,1.25,YE,'#7a3b1d'))+an('sway',man(174,62,1.1,PK),0.8)+r(66,104,108,24,WH)+t(120,121,'社團名',16)],
  m_all:[YE,an('rock',star(48,48,1,OR))+an('beat',heart(120,48,1.3,PK),0.3)+an('rock',book(190,50,.9,BL),0.6)+an('sway',g(76,102,.75,doll(BL)),0.9)+an('bob',c(140,102,20,OR),1.2)+an('rock',star(192,106,.8,WH),1.5)],
  m_only:[PA,[0,1,2,3,4].map(i=>an('rock',star(36+i*42,48,.8,OR),i*.15)).join('')+[0,1,2,3,4].map(i=>an('rock',star(36+i*42,98,.8,OR),i*.15+.3)).join('')],
  m_booth:[PK,r(48,16,144,26,BL)+t(120,34.5,'A01　攤位',16,WH)+l('M52 42v44M188 42v44')+an('sway',man(120,64,.8,YE))+table(44,88,152,OR)+an('bob',book(74,77,.45,BL),0.4)+an('bob',g(166,76,.42,doll(WH)),0.8)],
  // 名詞：壓克力
  m_stand:[BL,an('sway',g(120,64,1.4,doll(OR)))+g(120,112,1.5,base())+t(202,117,'底座',16,WH)+l('M166 112h16',`stroke="${WH}"`)],
  m_fan:[OR,an('thick',g(120,74,1.4,f('M8-34h10l8 6v64h-44z',WH,0)+doll(YE)))+l('M40 121h160','stroke-width="4"')+an('nudge',t(202,76,'加厚',16)+l('M160 72h20'))],
  m_multi:[YE,an('bob',g(74,60,1,doll(BL),0))+an('bob',g(120,68,1.1,doll(PK)),0.25)+an('bob',g(170,78,1.05,doll(OR)),0.5)+f('M34 100h142l36 20H70z',WH)],
  m_charm:[PK,an('swing',l('M120 6v16')+c(120,30,9,WH,0)+l('M120 39v8')+g(120,88,1.25,doll(BL))+dot(120,49,4,WH))],
  m_sand:[BL,r(72,16,96,108,WH)+an('slosh',fl('M75 78q24-14 48 0t45-4v50H75z','#9fc0ff')+l('M72 76q24-14 48 0t48-4'))+[[90,94,OR],[112,110,YE],[136,98,PK],[152,112,OR],[98,114,PK],[126,88,YE],[150,90,YE]].map(([x,y,k],i)=>an('drift',dot(x,y,5,k),i*.4)).join('')+an('bob',g(120,50,.7,doll(OR)))+an('rise',l('M50 40q-12 30 0 60m-8-9l9 10 7-11M190 40q12 30 0 60m-7-10l7 11 9-10',`stroke="${WH}"`))],
  m_one:[PA,an('flip',g(70,62,1.2,doll(OR)))+an('flip',g(170,62,1.2,doll('#fff').replace(/<circle.*$/,'')),0.5)+t(70,128,'正面')+t(170,128,'背面・白墨')+an('nudge',arrow(120,62))],
  m_two:[YE,an('flip',g(70,62,1.2,doll(OR)))+an('flip',g(170,62,1.2,doll(BL)),0.5)+t(70,128,'正面')+t(170,128,'背面')+an('nudge',arrow(120,62))],
  m_holo:[K,an('hue',g(120,72,1.55,'<path d="M0-34C16-34 20-22 17-12 26-6 22 6 15 6L18 30H-18L-15 6C-22 6-26-6-17-12-20-22-16-34 0-34z" fill="url(#pc-holo)" stroke="#fff"/>'))+an('twinkle',l('M46 40l14 8M40 80h16M194 40l-14 8M200 80h-16','stroke="#fff"'))],
  m_starfilm:[BL,an('sway',g(120,72,1.55,doll(PK)))+[[52,34,.6],[78,100,.4],[190,38,.55],[176,102,.7],[106,40,.3],[136,92,.3],[132,60,.25]].map(([x,y,s],i)=>an('twinkle',star(x,y,s,YE),i*.35)).join('')],
  // 名詞：紙類
  m_bleed:[PA,fl(rd(50,14,140,112),OR)+r(62,26,116,88,WH,0)+fl(rd(62,26,116,88),'#ffb296')+an('march',dash('M62 26h116v88H62z',K))+t(120,77,'多印 3 mm',19)],
  m_cut:[YE,r(64,18,112,104,WH)+an('march',l('M84 6v128M156 6v128M52 34h136M52 106h136',`stroke="${OR}" stroke-dasharray="7 5"`))+star(120,70,1.1,BL)+an('cut',g(196,34,.8,c(-7,16,8,'none',0)+c(9,16,8,'none',0)+l('M-4 9L9-20M6 9L-7-20')))],
  m_safe:[BL,r(50,14,140,112,WH)+an('march',dash('M66 30h108v80H66z',BL))+an('beat',star(120,58,.8)+t(120,98,'重要文字',18))],
  m_spread:[PK,an('bob',open(120,74,2.4)+fl('M56 62Q86 48 119 66T184 60V92Q152 82 120 98 88 82 56 92z',OR)+l('M120 40v78'))],
  m_stitch:[OR,f('M120 26L46 42v82l74-16z',WH)+f('M120 26l74 16v82l-74-16z',WH)+an('staple',l('M120 44v18M120 76v18',`stroke="${BL}" stroke-width="7"`))+t(82,90,'2',20)+t(158,90,'3',20)],
  m_glue:[YE,f('M72 34h28v84H72z',BL)+f('M100 34h72v84h-72z',OR)+f('M72 34l16-14h100l-16 14z',WH)+f('M172 34l16-14v84l-16 14z',WH)+t(86,64,'書',16,WH)+t(86,84,'背',16,WH)+an('rock',star(136,76,.9))],
  m_finish:[PA,r(28,20,80,84,BL)+r(132,20,80,84,BL)+an('shine',fl('M144 23h26l-36 60V42z','#c9d5ff')+fl('M184 23h12l-52 81h-10v-6z','#c9d5ff'))+an('rock',star(68,62,.9))+an('rock',star(176,68,.9),0.5)+t(68,128,'霧面')+t(172,128,'亮面')],
  m_size:[BL,r(28,10,91,120,WH)+t(114,22.5,'B5',12,K,'end')+an('grow',r(28,27,74,103,YE,0)+t(92,46,'A5',16,K,'end'),.3)+an('grow',r(28,57,52,73,OR,0)+t(54,98,'A6',18,WH),.6)+[['A6','105×148'],['A5','148×210'],['B5','182×257']].map(([a,b],i)=>t(136,42+i*32,a+'　'+b,14,WH,'start')).join('')],
  // 詢價準備
  v_size:[YE,an('thick',g(92,64,1.2,doll(OR)))+an('rise',l('M150 22v82M142 22h16M142 104h16'))+t(186,68,'幾 cm？',17)],
  v_qty:[BL,[0,1,2,3,4].map(i=>an('hop',r(134,98-i*17,70,14,[OR,YE,PK,WH,OR][i],2),i*.12)).join('')+r(38,98,62,14,OR,2)+t(69,84,'10 本',18,WH)+t(56,34,'問兩種',17,WH)],
  v_mat:[PK,an('fan1',g(100,110,1,f('M-20-86h40V0h-40z',YE),-28))+g(116,112,1,f('M-20-86h40V0h-40z',WH),-4)+an('fan2',g(132,112,1,f('M-20-86h40V0h-40z',BL),20))+dot(118,104,4,K)],
  v_page:[OR,[0,1,2,3].map(i=>an('bob',r(28+i*48,28,38,54,WH)+t(47+i*48,62,i+1,21),i*.25)).join('')+t(120,120,'騎馬釘：4 的倍數',18)],
  v_date:[PA,an('rock',cal(78,72,1.3,t(0,19,'截稿',18)))+an('nudge',arrow(130,70))+an('rock',cal(182,72,1.05,star(0,8,.55)),0.6)],
  v_file:[BL,f('M36 16h58l22 22v84H36z',WH)+l('M94 16v22h22')+an('rock',star(76,76,.9))+[['CMYK',38],['300 dpi',72],['出血',106]].map(([s,y])=>an('nudge',r(136,y-19,84,25,YE,2)+t(178,y-1,s,15),y/110)).join('')]
  };
  window.artHTML=function(n){
    const a=A[n];if(!a)return '';const [bg,q,w=240,h=140,alt]=a;
    return `<svg viewBox="0 0 ${w} ${h}" ${alt?`role="img" aria-label="${alt}"`:'aria-hidden="true"'} fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" font-weight="700"><rect width="${w}" height="${h}" fill="${bg}" stroke="none"/><rect width="${w}" height="${h}" fill="url(#pc-dot)" stroke="none"/>${q}</svg>`;
  };
  // 印刷廠商卡：五種品項的小圖示，能做的會亮起來
  const I={本子:'M12 7C9 5 6 5 3 6v12c3-1 6-1 9 1 3-2 6-2 9-1V6c-3-1-6-1-9 1zm0 0v12',壓克力:'M12 3a4 4 0 0 1 3 7l1 7H8l1-7a4 4 0 0 1 3-7zM5 20h14',徽章:'M4 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0M8 9q1-2 3-2',貼紙:'M4 4h16v10l-6 6H4zM20 14h-6v6',卡片:'M3 6h18v13H3zM15 9h3v3M6 12h5M6 15h5'};
  window.itemIcons=have=>Object.entries(I).map(([k,d])=>`<li class="${have.includes(k)?'on':''}"${have.includes(k)?'':' aria-hidden="true"'}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>${k}</li>`).join('');
  // 印刷廠商卡上方的彩色帶：有做的品項各放一張小貼紙
  window.itemBand=(have,i)=>{
    const L=Object.keys(I).filter(k=>have.includes(k)),n=L.length,st=Math.min(50,210/n),B=[OR,BL,YE,PK,PA][i%5],T=[WH,YE,PK,PA,OR].filter(x=>x!==B);
    return `<svg viewBox="0 0 240 92" role="img" aria-label="可以做：${L.join('、')}" fill="none" stroke="${K}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" font-weight="700"><rect width="240" height="92" fill="${B}" stroke="none"/><rect width="240" height="92" fill="url(#pc-dot)" stroke="none"/>${L.map((k,j)=>{const x=120+(j-(n-1)/2)*st,g=j%2?3:-3;return `<g class="mv mv-rock" style="--d:${(j*.35).toFixed(2)}s"><g transform="translate(${x} 38) rotate(${g})"><rect x="-17" y="-17" width="40" height="40" rx="3" fill="${K}" stroke="none"/><rect x="-20" y="-20" width="40" height="40" rx="3" fill="${T[j%T.length]===OR?WH:T[j%T.length]}"/><path d="${I[k]}" transform="translate(-14.4 -14.4) scale(1.2)" stroke-width="1.8"/></g></g><text x="${x}" y="80" text-anchor="middle" font-size="11.5" fill="${B===BL||B===OR?WH:K}" stroke="none">${k}</text>`}).join('')}</svg>`;
  };
  document.body.insertAdjacentHTML('beforeend',`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><pattern id="pc-dot" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><circle cx="2" cy="2" r=".9" fill="${K}" opacity=".13"/></pattern><linearGradient id="pc-holo" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#7cf5ff"/><stop offset=".3" stop-color="#c59bff"/><stop offset=".6" stop-color="#ff9ad0"/><stop offset="1" stop-color="#fff27a"/></linearGradient></defs></svg>`);
  document.querySelectorAll('[data-art]').forEach(e=>{e.innerHTML=artHTML(e.dataset.art)});
})();
