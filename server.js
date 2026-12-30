// 同人印刷測試室：Node.js 伺服器
// 啟動：npm start　　停止：在視窗按 Ctrl + C
const path = require('path');
const { spawn } = require('child_process');
const express = require('express');
const Datastore = require('@seald-io/nedb');

const app = express();
const PUBLIC = path.join(__dirname, 'public');

// ---- 資料庫（NeDB）：資料存在 data/scores.db，每行一筆，關掉伺服器也不會消失 ----
const scores = new Datastore({ filename: path.join(__dirname, 'data', 'scores.db'), timestampData: true });
const TOP = 5;

app.disable('x-powered-by');
app.use(express.json({ limit: '100kb' }));

// ---- API：網站之後存取資料都走 /api ----
app.get('/api/status', (req, res) => {
  res.json({ ok: true, name: '同人印刷測試室', node: process.version, time: new Date().toISOString() });
});
// 排行榜：淨賺多的在前面，同分時先完成的在前面
const topScores = () =>
  scores.findAsync({}, { name: 1, net: 1 }).sort({ net: -1, createdAt: 1 }).limit(TOP);

app.get('/api/scores', async (req, res) => {
  res.json({ ok: true, top: await topScores() });
});

// 擺攤遊戲結束後送來一筆成績；數字不合理就不收
app.post('/api/scores', async (req, res) => {
  const { name, money, cost, sold, made, love } = req.body || {};
  const cleanName = typeof name === 'string' ? [...name.replace(/\s+/g, ' ').trim()].slice(0, 8).join('') : '';
  const int = (v, max) => Number.isInteger(v) && v >= 0 && v <= max;
  if (!cleanName) return res.status(400).json({ ok: false, error: '請先填名字' });
  if (!int(money, 6000) || !int(cost, 2000) || !int(made, 200) || !int(sold, made) || !int(love, 200)) {
    return res.status(400).json({ ok: false, error: '成績的數字不對' });
  }
  const net = money - cost;
  const saved = await scores.insertAsync({ name: cleanName, net, money, cost, sold, made, love });
  const ahead = await scores.countAsync({
    $or: [{ net: { $gt: net } }, { net, createdAt: { $lt: saved.createdAt } }],
  });
  res.status(201).json({ ok: true, id: saved._id, rank: ahead + 1, top: await topScores() });
});

app.use('/api', (req, res) => res.status(404).json({ ok: false, error: '沒有這個 API' }));

// ---- 網頁：public/ 裡的檔案 ----
// no-cache：每次都先問伺服器檔案有沒有改，改完程式重新整理就看得到
app.use(express.static(PUBLIC, { setHeaders: (res) => res.set('Cache-Control', 'no-cache') }));
app.use((req, res) => res.status(404).type('text').send('找不到這個頁面'));

// ---- 錯誤處理：不要把程式細節丟給訪客 ----
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ ok: false, error: status >= 500 ? '伺服器發生錯誤' : '送來的資料格式不對' });
});

function openBrowser(url) {
  const [cmd, args] =
    process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]] :
    process.platform === 'darwin' ? ['open', [url]] : ['xdg-open', [url]];
  spawn(cmd, args, { stdio: 'ignore', detached: true }).on('error', () => {}).unref();
}

// 自己電腦上只開給本機；放到雲端主機時，主機會用 PORT 指定連接埠
const fixedPort = Number(process.env.PORT) || 0;
const host = fixedPort ? '0.0.0.0' : '127.0.0.1';

function start(port, triesLeft) {
  const server = app.listen(port, host);
  server.on('listening', () => {
    const url = `http://localhost:${port}`;
    console.log(`\n  網站已啟動：${url}\n  要關掉網站，請按 Ctrl + C\n`);
    if (process.argv.includes('--open')) openBrowser(url);
  });
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE' && !fixedPort && triesLeft > 0) return start(port + 1, triesLeft - 1);
    console.error('伺服器無法啟動：', err.message);
    process.exit(1);
  });
}

// 先把資料庫讀進來，再開始接受連線
scores.loadDatabaseAsync()
  .then(() => start(fixedPort || 3000, 10))
  .catch((err) => {
    console.error('排行榜資料檔 data/scores.db 讀不進來：', err.message);
    process.exit(1);
  });
