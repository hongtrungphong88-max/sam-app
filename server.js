// Máy chủ nhỏ cho app tính tiền Sâm. Không cần cài thêm gì, chỉ cần Node.js.
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const PORT = process.env.PORT || 3000, FILE = path.join(__dirname, 'data.json');
const RULE_KEYS = { sam: 30000, chay: 25000, tu: 30000, thoi2: 20000, trang: 40000 };
let st = { v: 1, rate: 2000, players: [], rounds: [], rules: Object.assign({}, RULE_KEYS) };
try { st = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch (e) {}
if (!st.rules) st.rules = Object.assign({}, RULE_KEYS);
const save = () => { try { fs.writeFileSync(FILE, JSON.stringify(st)); } catch (e) {} };
const uid = () => Math.random().toString(36).slice(2, 9);

function act(a) {
  const res = {};
  if (a.t === 'join') {
    const name = String(a.name || '').trim().replace(/\s+/g, ' ').slice(0, 20);
    if (name) {
      const ex = st.players.find(p => p.name.toLowerCase() === name.toLowerCase());
      if (ex) { res.id = ex.id; res.dup = true; }
      else if (st.players.length >= 5) res.err = 'full';
      else { const p = { id: uid(), name }; st.players.push(p); res.id = p.id; }
    }
  } else if (a.t === 'rename') {
    const p = st.players.find(p => p.id === a.id), n = String(a.name || '').trim().slice(0, 20);
    if (p && n) p.name = n;
  } else if (a.t === 'del') {
    if (!st.rounds.length) st.players = st.players.filter(p => p.id !== a.id);
  } else if (a.t === 'rate') {
    const r = parseInt(a.rate); if (r > 0 && r <= 10000000) st.rate = r;
  } else if (a.t === 'round') {
    const n = st.players.length, w = parseInt(a.w);
    if (Array.isArray(a.lose) && w >= 0 && w < n) {
      const lose = st.players.map((_, i) => i === w ? 0 : Math.abs(parseInt(a.lose[i])) || 0);
      const tot = lose.reduce((x, y) => x + y, 0);
      if (tot) { const scores = lose.map(x => -x); scores[w] = tot; st.rounds.push({ id: uid(), w, lose, scores, t: Date.now() }); }
    }
  } else if (a.t === 'rules') {
    Object.keys(RULE_KEYS).forEach(k => { const x = parseInt(a.rules && a.rules[k]); if (x >= 0 && x <= 100000000) st.rules[k] = x; });
  } else if (a.t === 'event') {
    const n = st.players.length, f = parseInt(a.from), t = parseInt(a.to), m = parseInt(a.amount);
    if (m > 0 && f >= -1 && t >= -1 && f < n && t < n && f !== t && !(f === -1 && t === -1))
      st.rounds.push({ id: uid(), kind: 'event', label: String(a.label || 'Khoản khác').slice(0, 30), from: f, to: t, amount: m, scores: [], t: Date.now() });
  } else if (a.t === 'restore') {
    // Khôi phục điểm từ điện thoại khi máy chủ miễn phí vừa "ngủ dậy" và bị mất dữ liệu
    const s = a.state;
    if (!st.players.length && !st.rounds.length && s && Array.isArray(s.players) && Array.isArray(s.rounds) && s.players.length <= 5 && s.rounds.length <= 2000) {
      st.players = s.players.slice(0, 5).map(p => ({ id: String(p.id).slice(0, 20), name: String(p.name || '').slice(0, 20) })).filter(p => p.name);
      st.rounds = s.rounds.filter(r => r && typeof r === 'object' && JSON.stringify(r).length < 2000);
      const rt = parseInt(s.rate); if (rt > 0 && rt <= 10000000) st.rate = rt;
      if (s.rules) Object.keys(RULE_KEYS).forEach(k => { const x = parseInt(s.rules[k]); if (x >= 0 && x <= 100000000) st.rules[k] = x; });
    }
  } else if (a.t === 'delround') {
    st.rounds = st.rounds.filter(r => r.id !== a.id);
  } else if (a.t === 'reset') {
    st.rounds = [];
  }
  st.v++; save();
  return res;
}

http.createServer((req, res) => {
  const send = (code, type, body) => { res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' }); res.end(body); };
  if (req.url.startsWith('/api/state')) return send(200, 'application/json', JSON.stringify(st));
  if (req.url === '/api/action' && req.method === 'POST') {
    let b = ''; req.on('data', c => { b += c; if (b.length > 1e5) req.destroy(); });
    req.on('end', () => { let r = {}; try { r = act(JSON.parse(b)); } catch (e) {} send(200, 'application/json', JSON.stringify(Object.assign({}, st, { res: r }))); });
    return;
  }
  fs.readFile(path.join(__dirname, 'index.html'), (e, d) => e ? send(500, 'text/plain', 'Thiếu index.html') : send(200, 'text/html; charset=utf-8', d));
}).listen(PORT, '0.0.0.0', () => {
  console.log('\nApp tính tiền Sâm đang chạy. Mở link này trên điện thoại (cùng Wi-Fi):\n');
  Object.values(os.networkInterfaces()).flat().filter(i => i.family === 'IPv4' && !i.internal).forEach(i => console.log('   http://' + i.address + ':' + PORT));
  console.log('\nDừng app: bấm Ctrl+C\n');
});
