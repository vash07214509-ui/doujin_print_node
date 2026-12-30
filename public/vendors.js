// 印刷廠商頁：用 Vue 3 寫的（Composition API，不需要編譯）
// 選品項或地區時只改 ref，畫面由 Vue 自動更新
(function () {
  const { createApp, ref, computed, watch } = Vue;
  const AREAS = window.TW_AREAS; // tw-areas.js：各行政區的中心點

  // ---- 店家資料 ----
  // n 店名、a 所在地、t 品項、d 說明、c 聯絡方式、w 網址、ok 1＝官網確認 0＝名錄資料
  // s 可以去的地點：n 門市名、z 縣市＋行政區、ad 地址、p 電話、h 營業時間、no 這間門市沒登記的品項（s 是空的代表只接線上單）
  const VENDORS = [
    {n:'全方位數位輸出',a:'新北新莊、台北、台中共 6 間門市',t:['本子','貼紙','卡片','壓克力'],d:'官網有同人誌、書籍手冊、貼紙、卡片票券。南京東路店在同人名錄登記可做壓克力立牌。',c:[['電話','(02)2901-5008','tel:0229015008'],['LINE','@cdp29015008','https://line.me/R/ti/p/@cdp29015008'],['南京東路店','(02)3765-3988','tel:0237653988']],w:'http://www.cdprint.com.tw/',ok:1,
     s:[{n:'輔大店',no:'壓克力',z:'新北市新莊區',ad:'中正路587-1號',p:'(02)2901-5008',h:'平日 9–21、週六 13–21'},{n:'陽明店',no:'壓克力',z:'台北市北投區',ad:'立農街二段279號',p:'(02)2820-0577',h:'平日 9–21、週六 10–17'},{n:'南京東路店',z:'台北市松山區',ad:'南京東路五段49號',p:'(02)3765-3988',h:'平日 9–19:30'},{n:'敦北店',no:'壓克力',z:'台北市松山區',ad:'八德路三段12巷5弄15號',p:'(02)2570-2277',h:'平日 9–19:30'},{n:'小巨蛋店',no:'壓克力',z:'台北市松山區',ad:'南京東路四段133巷4弄7號',p:'(02)2545-6188',h:'平日 9–19:30'},{n:'河南店',no:'壓克力',z:'台中市西屯區',ad:'河南路二段336號',p:'(04)2452-1711',h:'平日 9–20、週六 10–18'}]},
    {n:'僑倫印刷',a:'台中市南區',t:['本子','卡片'],d:'有獨立版印刷、少量印刷、動漫周邊和數位燙印，官網會公告 FF、CWT 的截稿日。',c:[['電話','04-2260-6126','tel:0422606126'],['Email','service@chyaulun.com.tw','mailto:service@chyaulun.com.tw'],['LINE','@ebw5944h','https://line.me/R/ti/p/%40ebw5944h']],w:'https://www.chyaulun.com.tw/exhome/',ok:1,
     s:[{z:'台中市南區',ad:'復興北路433號',p:'04-2260-6126'}]},
    {n:'宏國印刷',a:'台中市西屯區',t:['本子'],d:'有同人誌專頁。騎馬釘 8–60 頁、膠裝 60–250 頁，也有線裝和精裝；數位印刷建議 10 本起。',c:[['電話','04-2359-8111','tel:0423598111'],['Email','printss@hkdc.com.tw','mailto:printss@hkdc.com.tw']],w:'https://www.hkdc.com.tw/webls-en-us/product-doujin-printing-np6-6-1.html',ok:1,
     s:[{z:'台中市西屯區',ad:'工業區36路34號',p:'04-2359-8111'}]},
    {n:'放點子數位輸出',a:'新北市板橋區',t:['本子','貼紙'],d:'同人誌 10 本起印，膠裝或騎馬釘，封面可上霧膜或亮膜，部落格有價格懶人包和場次截稿時間。',c:[['電話','(02)2254-1991','tel:0222541991'],['Email','fun@fun-idea.tw','mailto:fun@fun-idea.tw']],w:'https://fjdk1234.pixnet.net/blog/post/319750812',ok:1,
     s:[{z:'新北市板橋區',ad:'文化路一段285巷41號',p:'(02)2254-1991'}]},
    {n:'藍格印刷',a:'台北內湖總部，全台 7 處提貨',t:['本子','壓克力','徽章','貼紙'],d:'少量彩色膠裝書、壓克力立牌與人形立牌、壓克力鑰匙圈、彩色徽章、造型貼紙都有，可線上下單。',c:[['電話','(02)2970-3131','tel:0229703131'],['Facebook','blueco.com.tw','https://www.facebook.com/blueco.com.tw']],w:'https://ec.blueco.com.tw/',ok:1,
     s:[{n:'內湖總部',z:'台北市內湖區',ad:'成功路五段460號10樓',p:'(02)2970-3131'},{n:'三重提貨處',z:'新北市三重區',ad:'福德南路48號',p:'(02)2970-3131'},{n:'南京復興提貨處',z:'台北市中山區',ad:'遼寧街155巷2號',p:'(02)2970-3131'},{n:'板橋提貨處',z:'新北市板橋區',ad:'四川路一段205號',p:'(02)2970-3131'},{n:'桃園提貨處',z:'桃園市中壢區',ad:'中華路二段300號',p:'(02)2970-3131'},{n:'台中提貨處',z:'台中市西屯區',ad:'河南路二段40-7號',p:'(02)2970-3131'},{n:'台南提貨處',z:'台南市北區',ad:'北門路三段50號',p:'(02)2970-3131'},{n:'高雄提貨處',z:'高雄市三民區',ad:'建興路456號',p:'(02)2970-3131'}]},
    {n:'胖米好印',a:'新北市中和區',t:['壓克力','貼紙','卡片'],d:'壓克力商品、組合立牌、鑰匙圈、各類貼紙和卡票。官網提醒有人冒名詐騙，付款前先向官方客服確認。',c:[['電話','(02)7755-2046','tel:0277552046'],['LINE','@printmix','https://line.me/R/ti/p/@printmix']],w:'https://www.printmix.tw/',ok:1,
     s:[{z:'新北市中和區',ad:'板南路490號1樓',p:'(02)7755-2046',h:'10–22'}]},
    {n:'貼紙先生 Everprinter',a:'新北市新莊區（自有工廠）',t:['貼紙','卡片'],d:'專做客製貼紙，少量免刀模，也有紙膠帶、名片、DM 和紙卡。官網可以線上編輯、即時看價格，部分品項最快 1–2 天出貨。',c:[['電話','02-2203-1930','tel:0222031930'],['LINE','@everprinter','https://line.me/R/ti/p/%40592uzdjz'],['客服','週一至五 08:00–17:00',null]],w:'https://everprinter.com/',ok:1,
     s:[{z:'新北市新莊區',ad:'新樹路288-1號',p:'02-2203-1930',h:'平日 8–17'}]},
    {n:'稻荷家 INARI HOUSE',a:'線上接單',t:['壓克力'],d:'同人周邊代印，多數品項 1 件起訂，有壓克力立牌、壓克力鑰匙扣、掛軸、抱枕套等，官網有各場次下單時間表。',c:[['Email','inarihousetw@gmail.com','mailto:inarihousetw@gmail.com'],['LINE','官方帳號','https://lin.ee/ObURInM']],w:'https://inarihouse.com/',ok:1,
     s:[]},
    {n:'喔印 ALL!PRINT',a:'淡水工廠（預約來訪）／線上接單',t:['壓克力','貼紙'],d:'UV 印刷、壓克力周邊、雷射切割壓克力、轉印貼、標籤貼和盲包代印，1 件起印。官網有各品項的參考單價，下單前用 LINE 詢問。',c:[['LINE','@allprint_taiwan','https://line.me/R/ti/p/@allprint_taiwan'],['電話','0979-653-555','tel:0979653555'],['Email','allprint.taiwan@gmail.com','mailto:allprint.taiwan@gmail.com']],w:'https://manya-print.com/',ok:1,
     s:[]},
    {n:'健豪印刷',a:'台中總公司，另有台北、新北、新竹、台南、高雄門市',t:['本子','貼紙','卡片'],d:'大型線上印刷，有書籍線上估價、特殊貼紙、雷射貼紙、名片卡片。門市地址和電話來自官網。',c:[['電話','(04)2375-1958','tel:0423751958']],w:'https://www.gding.com.tw/',ok:1,
     s:[{n:'台中總公司',z:'台中市西區',ad:'忠明南路230號',p:'04-2375-1958',h:'平日 9–21、週六 9–18'},{n:'八德營業處',z:'台北市松山區',ad:'八德路四段78號',p:'02-2760-3586',h:'平日 9–21'},{n:'社子營業處',z:'台北市士林區',ad:'延平北路五段274號',p:'02-2815-1958',h:'平日 10–20'},{n:'中和旗艦店',z:'新北市中和區',ad:'中山路二段346號',p:'02-2242-1958',h:'平日 9–21、週六 9–18'},{n:'新莊營業處',z:'新北市新莊區',ad:'化成路11巷16號',p:'02-6626-1958',h:'平日 9–21、週六 9–18'},{n:'新竹旗艦店',z:'新竹縣竹北市',ad:'縣政二路41號',p:'03-611-1958',h:'平日 10–20'},{n:'台南營業處',z:'台南市永康區',ad:'小北路26號',p:'06-251-1958',h:'平日 9–21、週六 9–18'},{n:'高雄營業處',z:'高雄市左營區',ad:'民族一路663號',p:'07-349-7958',h:'平日 9–21、週六 9–18'}]},
    {n:'千業快速影印社',a:'台北市中正區（開封街）',t:['本子','卡片'],d:'台北車站附近的老牌同人誌印刷，名錄登記做書籍印刷、輸出，以及明信片、海報。沒有找到官網，連結是同人誌中心的店家頁。',c:[['電話','(02)2331-8887','tel:0223318887'],['地址','台北市中正區開封街一段2號7樓之6','https://www.google.com/maps/search/?api=1&query=%E5%8F%B0%E5%8C%97%E5%B8%82%E9%96%8B%E5%B0%81%E8%A1%97%E4%B8%80%E6%AE%B52%E8%99%9F']],w:'https://www.doujin.com.tw/shops/info/1',ok:0,
     s:[{z:'台北市中正區',ad:'開封街一段2號7樓之6',p:'(02)2331-8887'}]},
    {n:'樺舍印前同人誌製作部',a:'新北市深坑區',t:['本子','卡片'],d:'老牌同人誌印刷，名錄登記做書籍印刷、輸出，以及海報、明信片。',c:[['電話','(02)2662-0779','tel:0226620779']],w:'http://interprint.pixnet.net/blog',ok:0,
     s:[{z:'新北市深坑區',ad:'北深路三段260號3樓',p:'(02)2662-0779'}]},
    {n:'平誠印務',a:'台北市大安區',t:['本子','徽章','卡片'],d:'名錄登記做書籍輸出，周邊有胸章、海報、明信片。',c:[['電話','(02)2325-4567','tel:0223254567']],w:'http://pingcheng01.pixnet.net/blog',ok:0,
     s:[{z:'台北市大安區',ad:'和平東路二段339號2樓',p:'(02)2325-4567'}]},
    {n:'欣格數位印刷',a:'台南市東區',t:['本子', '徽章', '貼紙'],d:'官網有同人誌印刷、線裝和精裝、割型貼紙、白墨和燙金。胸章是同人名錄登記的品項，先問有沒有做。週六要預約。',c:[['電話', '06-290-0720', 'tel:062900720']],w:'https://062900720.tw66.com.tw/',ok:1,
     s:[{z:'台南市東區',ad:'崇明十街95號',p:'06-290-0720',h:'平日 10–19、週六預約'}]},
    {n:'合合樂印刷',a:'台南市北區',t:['本子'],d:'名錄登記做書籍輸出和印刷，周邊有資料夾、信封、扇子、手提袋。',c:[['電話', '(06)280-4955', 'tel:062804955'], ['Facebook', 'hhl.print', 'https://www.facebook.com/hhl.print/']],w:'https://www.doujin.com.tw/shops/info/14',ok:0,
     s:[{z:'台南市北區',ad:'文賢一路308號',p:'(06)280-4955'}]},
    {n:'上校文化印刷',a:'高雄市三民區',t:['本子'],d:'名錄登記做書籍輸出、印刷和紙品周邊。官網寫少量到大量都能印，也有裝訂和上膜。',c:[['電話', '(07)311-0100', 'tel:073110100']],w:'https://colonel.pages.tw/contact-us',ok:1,
     s:[{z:'高雄市三民區',ad:'九如二路617號',p:'(07)311-0100',h:'平日 8:30–18'}]},
    {n:'高毅數位影印輸出中心',a:'高雄市前金區',t:['本子'],d:'名錄登記做書籍輸出，適合少量影印裝訂。',c:[['電話', '(07)286-9786', 'tel:072869786']],w:'https://www.doujin.com.tw/shops/info/17',ok:0,
     s:[{z:'高雄市前金區',ad:'中正四路120號',p:'(07)286-9786'}]}
  ];
  VENDORS.forEach((v, i) => {
    v.id = 'V' + String(i + 1).padStart(2, '0');
    v.band = window.itemBand(v.t, i);
    v.s.forEach(b => { b.at = AREAS[b.z.slice(0, 3)][b.z.slice(3)]; });
  });

  const ITEMS = [['all', '全部'], ['本子', '本子'], ['壓克力', '壓克力'], ['徽章', '徽章'], ['貼紙', '貼紙'], ['卡片', '卡片／明信片']];
  const NEAR = 40; // 超過 40 公里就不算附近
  const KEY = 'doujin-vendor-area';

  // 兩點之間的直線距離（公里），haversine 公式
  function distance([lat1, lng1], [lat2, lng2]) {
    const r = Math.PI / 180, dLat = (lat2 - lat1) * r, dLng = (lng2 - lng1) * r;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(dLng / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(h));
  }

  // 瀏覽器不能定位時（例如放在別的網頁框架裡）就不顯示定位按鈕
  function canLocate() {
    if (!navigator.geolocation || !window.isSecureContext) return false;
    if (window.self === window.top) return true;
    const p = document.permissionsPolicy || document.featurePolicy;
    return !!p && p.allowsFeature('geolocation');
  }

  // ---- 一張店家卡片 ----
  const VendorCard = {
    props: { v: Object, near: String },
    setup: () => ({ out: h => /^http/.test(h) ? '_blank' : null }),
    template: `
<article class="vd box pc h-100">
  <div class="pic vd-pic" v-html="v.band"></div>
  <div class="vd-hd"><span class="vd-id">{{ v.id }}</span><span class="vd-ok" :class="{ y: v.ok }">{{ v.ok ? '官網確認' : '名錄資料' }}</span></div>
  <h3>{{ v.n }}</h3>
  <p class="vd-a">{{ v.a }}</p>
  <p class="vd-near" v-if="near">{{ near }}</p>
  <dl class="vd-c">
    <template v-for="[k, text, href] in v.c" :key="k">
      <dt>{{ k }}</dt>
      <dd><a v-if="href" :href="href" :target="out(href)" rel="noopener">{{ text }}</a><template v-else>{{ text }}</template></dd>
    </template>
  </dl>
  <details class="more"><summary>看接單說明</summary><p class="more-in">{{ v.d }}</p></details>
  <a class="vd-go" :href="v.w" target="_blank" rel="noopener">{{ v.w.includes('doujin.com.tw') ? '查看店家頁' : '前往官網' }} →</a>
</article>`
  };

  const App = {
    components: { VendorCard },
    setup() {
      const item = ref('all');     // 選的品項
      const county = ref('');      // 選的縣市
      const town = ref('');        // 選的行政區
      const gps = ref(null);       // 定位到的 [緯度, 經度]
      const busy = ref(false);
      const msg = ref('');

      // 記住上次選的地區（定位結果不會存）
      try {
        const [c, t] = JSON.parse(localStorage.getItem(KEY)) || [];
        if (AREAS[c] && AREAS[c][t]) { county.value = c; town.value = t; }
      } catch (e) { /* 不能存就算了 */ }
      watch([county, town], ([c, t]) => {
        try { c ? localStorage.setItem(KEY, JSON.stringify([c, t])) : localStorage.removeItem(KEY); } catch (e) { /* 同上 */ }
      });

      const towns = computed(() => county.value ? Object.keys(AREAS[county.value]) : []);
      const here = computed(() => gps.value || (town.value ? AREAS[county.value][town.value] : null));
      const place = computed(() => gps.value ? '你的位置' : county.value + town.value);

      // 每間店：找出離你最近的門市，再依距離排序；距離一樣時官網確認的排前面
      const list = computed(() => {
        const rows = VENDORS.map((v, i) => {
          const row = { v, i, show: item.value === 'all' || v.t.includes(item.value), km: Infinity, b: null };
          if (here.value) v.s.filter(b => b.no !== item.value).forEach(b => { const km = distance(here.value, b.at); if (km < row.km) { row.km = km; row.b = b; } });
          return row;
        });
        return here.value ? rows.sort((x, y) => (x.km === y.km ? 0 : x.km - y.km) || y.v.ok - x.v.ok || x.i - y.i) : rows;
      });
      const shown = computed(() => list.value.filter(r => r.show));
      const walkIn = computed(() => shown.value.filter(r => r.b));
      const far = computed(() => walkIn.value.length > 0 && walkIn.value[0].km > NEAR);
      const picks = computed(() => far.value ? walkIn.value.slice(0, 1) : walkIn.value.filter(r => r.km <= NEAR).slice(0, 3));
      const online = computed(() => shown.value.filter(r => !r.v.s.length).map(r => r.v));

      const kmText = r => !gps.value && r.b.z === county.value + town.value ? '同一區' : r.km < 3 ? '約 3 公里內' : `約 ${Math.round(r.km)} 公里`;
      const nearText = r => r.b ? `${r.b.n || r.b.z}・${kmText(r)}` : '';
      const mapUrl = r => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(r.b.z + r.b.ad);
      const tel = p => 'tel:' + p.replace(/\D/g, '');

      function pickCounty() { gps.value = null; busy.value = false; msg.value = ''; town.value = towns.value[0] || ''; }
      function pickTown() { gps.value = null; busy.value = false; msg.value = ''; }
      function clear() { county.value = ''; pickCounty(); }
      function locate() {
        busy.value = true; msg.value = '';
        const done = fn => x => { if (!busy.value) return; busy.value = false; fn(x); }; // 等待時改選縣市，就不採用定位結果
        navigator.geolocation.getCurrentPosition(done(p => {
          const at = [p.coords.latitude, p.coords.longitude];
          if (Math.min(...VENDORS.flatMap(v => v.s.map(b => distance(at, b.at)))) > 400) { msg.value = '你好像不在台灣，請改選縣市。'; return; }
          county.value = town.value = ''; gps.value = at;
        }), done(e => { msg.value = e.code === 1 ? '沒有取得定位權限，請改選縣市。' : '現在抓不到位置，請改選縣市。'; }), { timeout: 10000, maximumAge: 300000 });
      }

      // 最後一排沒排滿時，用一張提示卡補滿
      const tipClass = computed(() => { const k = shown.value.length % 3; return k ? 'd-none d-lg-block ' + (k === 1 ? 'col-lg-8' : 'col-lg-4') : 'd-none'; });
      const goPrep = () => document.querySelector('.pc-prep').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
      const count = computed(() => [shown.value.length, VENDORS.length].map(n => String(n).padStart(2, '0')).join(' / ') + ' 間');

      return { ITEMS, counties: Object.keys(AREAS), item, county, town, towns, here, place, gps, busy, msg, list, picks, far, online, count, tipClass,
        canLocate: canLocate(), kmText, nearText, mapUrl, tel, pickCounty, pickTown, clear, locate, goPrep };
    },
    template: `
<div class="vd-bar">
  <div class="seg" role="group" aria-label="品項"><button v-for="[k, label] in ITEMS" :key="k" type="button" :aria-pressed="item === k" @click="item = k">{{ label }}</button></div>
  <span class="vd-n">{{ count }}</span>
</div>

<section class="nb box" aria-labelledby="nb-t">
  <div class="nb-top">
    <h2 id="nb-t">找附近的店</h2>
    <div class="nb-form">
      <button v-if="canLocate" type="button" class="nb-loc" :disabled="busy" @click="locate">{{ busy ? '定位中…' : '用我的位置' }}</button>
      <select class="form-select" v-model="county" aria-label="縣市" @change="pickCounty"><option value="">選縣市</option><option v-for="c in counties" :key="c">{{ c }}</option></select>
      <select class="form-select" v-model="town" aria-label="行政區" :disabled="!county" @change="pickTown"><option v-if="!county" value="">選行政區</option><option v-for="t in towns" :key="t">{{ t }}</option></select>
      <button v-if="here" type="button" class="nb-x" @click="clear">清除</button>
    </div>
  </div>
  <p v-if="msg" class="nb-msg" role="alert">{{ msg }}</p>
  <div aria-live="polite">
    <template v-if="here">
      <p class="nb-sum" v-if="far"><b>{{ place }}</b>附近沒有名單上的店，最近的是這間，也可以問能不能寄送。</p>
      <p class="nb-sum" v-else-if="picks.length">離<b>{{ place }}</b>最近的 {{ picks.length }} 間：</p>
      <ol v-if="picks.length" class="nb-list row row-cols-1 row-cols-lg-3 g-3">
        <li class="col" v-for="(r, i) in picks" :key="r.v.id"><div class="nb-card h-100">
          <span class="nb-no" aria-hidden="true">{{ i + 1 }}</span>
          <span class="nb-km">{{ kmText(r) }}</span>
          <h3>{{ r.v.n }}<small v-if="r.b.n">{{ r.b.n }}</small></h3>
          <p>{{ r.b.z }}{{ r.b.ad }}</p>
          <p v-if="r.b.h" class="nb-h">{{ r.b.h }}</p>
          <div class="nb-go"><a :href="mapUrl(r)" target="_blank" rel="noopener">開地圖</a><a :href="tel(r.b.p)">{{ r.b.p }}</a></div>
        </div></li>
      </ol>
      <p class="nb-note">距離是用行政區中心估算的直線距離，出發前先打電話確認。<template v-if="gps">你的位置只在這個瀏覽器裡計算，不會傳出去。</template></p>
    </template>
    <p v-else class="nb-sum">選好縣市，就會列出最近的三間店。</p>
    <p v-if="here && online.length" class="nb-note">不用出門，線上接單：<template v-for="(v, i) in online" :key="v.id">{{ i ? '、' : '' }}<a :href="v.w" target="_blank" rel="noopener">{{ v.n }}</a></template></p>
  </div>
</section>

<div class="vd-grid row row-cols-1 row-cols-md-2 row-cols-lg-3 g-3">
  <div class="col" v-for="r in list" :key="r.v.id" :hidden="!r.show"><vendor-card :v="r.v" :near="nearText(r)"></vendor-card></div>
  <div :class="tipClass"><button type="button" class="vd-tip w-100 h-100" @click="goPrep"><span>找到想問的店家了嗎？</span><b>詢價前先準備六樣 ↓</b></button></div>
</div>`
  };

  createApp(App).mount('#vendor-app');
})();
