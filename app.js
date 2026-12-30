/* PET Arena – giao diện, chấm điểm, làm lại câu sai, gửi bài (phần game ở arena.js) */
'use strict';

/* ============ TIỆN ÍCH ============ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ia = 'autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"';
const lsGet = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

// Từ mới: {{khoá}} hoặc {{khoá|chữ hiển thị}} → nút bấm xem nghĩa
const VRE = /\{\{([^}|]+)(?:\|([^}]+))?\}\}/g;
const vt = s => String(s || '').replace(VRE, (_, k, shown) =>
  VOCAB[k] ? `<button type="button" class="vw" data-v="${esc(k)}">${esc(shown || k)}</button>` : esc(shown || k));
const unv = s => String(s || '').replace(VRE, (_, k, shown) => shown || k);
// "câu tiếng Anh\ndòng dịch tiếng Việt" → câu chính + dòng dịch nhỏ, mờ
const biLine = s => { const [en, vi] = String(s || '').split('\n'); return esc(en) + (vi ? `<small class="vsub">${esc(vi)}</small>` : ''); };
const plain = s => unv(s).replace(/<div class="wordbox">[\s\S]*?<\/div>/g, ' ').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

/* ============ TỪ MỚI: bong bóng nghĩa + phát âm ============ */
let VOICE = null;
function pickVoice(){
  try {
    const vs = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang));
    VOICE = vs.find(v => /^en[-_]GB/i.test(v.lang) && /female|libby|sonia|serena|kate|hazel|google uk english female/i.test(v.name)) ||
      vs.find(v => /^en[-_]GB/i.test(v.lang)) || vs.find(v => /^en[-_]US/i.test(v.lang)) || vs[0] || null;
  } catch (e) {}
}
if ('speechSynthesis' in window){ pickVoice(); try { speechSynthesis.onvoiceschanged = pickVoice; } catch (e) {} }
function say(text){
  try {
    if (!('speechSynthesis' in window) || !text) return;
    speechSynthesis.cancel(); try { speechSynthesis.resume(); } catch (e) {}
    const u = new SpeechSynthesisUtterance(text);
    u.lang = VOICE ? VOICE.lang : 'en-GB'; if (VOICE) u.voice = VOICE; u.rate = .85;
    speechSynthesis.speak(u);
  } catch (e) {}
}
function showPop(btn){
  const v = VOCAB[btn.dataset.v]; if (!v) return;
  const p = $('#pop');
  p.classList.remove('picker', 'sheet'); p.onclick = null;
  p.innerHTML = `<div class="pw"><b>${esc(v.w)}</b> <button type="button" class="say" aria-label="Nghe lại">🔊</button></div>
    <div class="pi">${esc(v.ipa || '')}</div><div class="pv">${esc(v.vi)}</div>`;
  p.hidden = false;
  const r = btn.getBoundingClientRect(), pw = Math.min(280, window.innerWidth - 24);
  p.style.width = pw + 'px';
  let left = r.left + r.width / 2 - pw / 2 + window.scrollX;
  left = Math.max(12 + window.scrollX, Math.min(left, window.scrollX + window.innerWidth - pw - 12));
  p.style.left = left + 'px';
  const h = p.offsetHeight;
  const below = r.bottom + 8 + h < window.innerHeight || r.top < h + 16;
  p.style.top = (below ? r.bottom + 8 : r.top - h - 8) + window.scrollY + 'px';
  $('.say', p).onclick = () => say(v.w);
  say(v.w);
}
const hidePop = () => { const p = $('#pop'); if (p){ p.hidden = true; p.classList.remove('picker', 'sheet'); p.onclick = null; } };
document.addEventListener('click', e => {
  const b = e.target.closest('.vw');
  if (b){ e.preventDefault(); e.stopPropagation(); showPop(b); return; }
  if (!e.target.closest('#pop')) hidePop();
}, true);
window.addEventListener('resize', hidePop);

/* ============ CHỖ LÀM BÀI TRONG CÂU ============ */
// ((a/*b)) chọn · [[x|y]] gõ chữ · [[N:sg/pl]] gõ "a/an + số ít" hoặc "số + số nhiều"
const TOK = /\(\(([^)]*)\)\)|\[\[([^\]]*)\]\]/g;
function parseTok(m){
  if (m[1] != null){
    const raw = m[1].split('/').map(x => x.trim());
    const opts = raw.map(x => x.replace(/^\*/, '')), correct = raw.map((x, i) => x.startsWith('*') ? i : -1).filter(i => i >= 0);
    return { kind: 'ch', opts, correct, need: correct.length };
  }
  const g = m[2].trim();
  // [[N:shelf/shelves]] = a/an + số ít hoặc số + số nhiều · [[N:shelf/shelves=3]] = phải đúng số lượng trong tranh (=2|3: nhiều số đều đúng)
  if (g.startsWith('N:')){
    const [form, cnt] = g.slice(2).split('=');
    const [sg, pl] = form.split('/').map(x => x.trim());
    return { kind: 'noun', sg, pl, cnt: cnt ? cnt.split('|').map(Number) : null };
  }
  return { kind: 'gap', alts: g.split('|').map(x => x.trim()).filter(Boolean) };
}
const toks = t => Array.from(String(t || '').matchAll(TOK)).map(parseTok);

const NUMW = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 };
const nrm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’‘`]/g, "'")
  .replace(/[–—−]/g, '-').replace(/[.,!?;:"]+/g, ' ').replace(/\s+/g, ' ').trim();
const vowelStart = w => /^[aeiou]/i.test(w) && !/^(uni|use|eu|one)/i.test(w);
function lev(a, b){
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
// Ô ghi tên tranh (bài 2): "a lorry" / "an umbrella" / "three lorries" / "3 lorries"
// Đáp án hiển thị của ô danh từ: có số lượng → "three shelves" / "a sofa"; không có → "a shelf / (số đếm) shelves"
const NUMWORD = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const aAn = sg => (vowelStart(sg) ? 'an ' : 'a ') + sg;
const nounAns = (tok, full) => !tok.cnt ? (full ? `${aAn(tok.sg)} / (số đếm) ${tok.pl}` : aAn(tok.sg))
  : tok.cnt.map(n => n === 1 ? aAn(tok.sg) : (NUMWORD[n] || n) + ' ' + tok.pl).join(' / ');
function nounCheck(ans, sg, pl, cnt){
  const s = nrm(ans); if (!s) return { ok: false, why: 'empty' };
  const m = s.match(/^(a|an|one|\d+|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\s+(.+)$/);
  const det = m ? m[1] : '', noun = m ? m[2] : s;
  const n = !det ? 0 : /^\d+$/.test(det) ? Number(det) : det === 'a' || det === 'an' ? 1 : NUMW[det];
  const isSg = noun === sg, isPl = noun === pl;
  if (!isSg && !isPl){
    const close = [sg, pl].some(w => lev(w, noun) <= Math.max(1, Math.floor(w.length / 4)));
    return { ok: false, why: close ? 'spell' : 'word' };
  }
  if (!det) return { ok: false, why: 'noart' };
  if (cnt && !cnt.includes(n)) return { ok: false, why: 'count' };
  if (isSg){
    if (n !== 1) return { ok: false, why: 'needpl' };
    if (det === 'a' && vowelStart(sg)) return { ok: false, why: 'aan' };
    if (det === 'an' && !vowelStart(sg)) return { ok: false, why: 'aan' };
    return { ok: true };
  }
  if (n === 1) return { ok: false, why: 'sgpl' };
  return { ok: true };
}
const NOUN_HINT = {
  empty: 'Em chưa làm câu này.',
  noart: 'Danh từ đếm được cần có <b>a / an</b> hoặc <b>số đếm</b> (two, three…) đứng trước.',
  aan: 'Xem lại <b>a</b> hay <b>an</b>: “an” đứng trước từ bắt đầu bằng âm nguyên âm (a, e, i, o, u).',
  needpl: 'Có số đếm từ 2 trở lên thì danh từ phải ở <b>số nhiều</b>. Nhớ số nhiều đặc biệt (man → ?, woman → ?, shelf → ?).',
  sgpl: '<b>a / an</b> chỉ đi với danh từ <b>số ít</b>. Muốn dùng số nhiều thì đếm xem có mấy cái.',
  count: 'Đếm lại trong tranh xem có <b>mấy</b> cái (chữ cái chỉ vào nhóm đồ vật đó).',
  spell: 'Gần đúng rồi! So lại chính tả với từ trong khung.',
  word: 'Nhìn kỹ chữ cái trong tranh rồi chọn lại từ trong khung.',
};

/* ============ ĐIỀU HƯỚNG ============ */
const WEEK_NO = parseInt(new URLSearchParams(location.search).get('w'), 10);
// ?w=2&preview: cô xem trước bài chưa mở (học sinh không thấy link này trên trang chủ)
// ?sua=1.2,3.4 : 🖍️ sửa bài trên lớp (link trong mail tổng kết + Mia) → /sua.js; không đăng nhập, không lưu, không gửi
const SUA = new URLSearchParams(location.search).get('sua');
function suaBoot(){
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = '/sua.css?v=1'; document.head.appendChild(css);
  const go = () => { const s = document.createElement('script'); s.src = '/sua.js?v=2'; document.body.appendChild(s); };
  css.onload = css.onerror = go;
}
const PREVIEW = new URLSearchParams(location.search).has('preview') || SUA !== null;
const LESSON = WEEK_NO && (WEEK_NO <= OPEN_WEEK || PREVIEW) ? LESSONS[WEEK_NO] : null;
const ME_KEY = 'pet-me';
// Bài làm lưu theo Unit (không theo số tuần) để đổi thứ tự tuần không lẫn bài: pet-unit5, pet-unit1…
const storeKey = w => 'pet-' + String(LESSONS[w].code).toLowerCase().replace(/\s+/g, '');
// 18/11: Unit 5 chen vào tuần 1 → chuyển bài cũ đã lưu theo tuần (pet-w1 = Unit 1, pet-w2 = Unit 8) sang khoá theo Unit
[['pet-w1', 'pet-unit1'], ['pet-w2', 'pet-unit8']].forEach(([a, b]) => {
  const v = lsGet(a); if (!v) return;
  if (!lsGet(b)) lsSet(b, v);
  try { localStorage.removeItem(a); } catch (e) {}
});

// Sao thành tích của 1 bài đã xong: ≥90% → 3 sao, ≥70% → 2 sao, còn lại 1 sao
function starsOf(s){
  if (!s || s.phase !== 'done') return 0;
  const r = s.r2 || s.r1; if (!r || !r.total) return 3;
  const p = r.score / r.total;
  return p >= .9 ? 3 : p >= .7 ? 2 : 1;
}
const starRow = n => [1, 2, 3].map(i => `<span class="${i <= n ? '' : 'off'}">⭐</span>`).join('');

/* ============ TÀI KHOẢN YUMI (đăng nhập + bảng xếp hạng, script chung /yumi-auth.js) ============ */
// YA = null khi công tắc chung chưa bật (hoặc script chung không tải được) → trang chạy như cũ, gõ tên.
const YA = window.YumiAuth && YumiAuth.ready() ? YumiAuth : null;
const YA_OPTS = { mascot: 'img/ai/coach.webp', title: 'PET Arena ⚡', sub: 'Log in to enter the Arena 🎮',
  theme: { bg: 'linear-gradient(160deg,#121a3a 0%,#0b1024 55%,#1b0f33 100%)', card: 'linear-gradient(180deg,#19213d,#131a30)',
    text: '#e8ecf8', acc: '#0891b2', acc2: '#c026d3', dark: true,
    font: '"Be Vietnam Pro",system-ui,sans-serif', head: '"Chakra Petch","Be Vietnam Pro",system-ui,sans-serif' } };
const yaChar = () => { const m = YA && YA.me(); return !!(m && /^teen:\{/.test(m.avatar || '')); }; // đã có nhân vật tủ đồ
function yaSync(){ // tên + lớp lấy theo tài khoản; có nhân vật thì avatar = nhân vật
  const m = YA && YA.me(); if (!m) return;
  lsSet(ME_KEY, Object.assign(lsGet(ME_KEY) || {}, { name: m.fullName || m.name, cls: m.cls }, yaChar() ? { av: 'char' } : {}));
}
function yaAvatar(){ // gửi avatar lên bảng xếp hạng (ảnh tự chụp thì không gửi)
  const a = AV || (lsGet(ME_KEY) || {}).av; if (!YA || !a || /^data:/.test(a) || a === 'char') return;
  YA.setAvatar(/^pic:\d+$/.test(a) ? new URL(`img/ai/av-${a.slice(4)}.webp`, location.href).pathname : a);
}
function yaHome(){
  if (!YA) return;
  const card = $('#app .player'); if (!card) return;
  const row = document.createElement('div'); row.className = 'yarow';
  row.appendChild(YA.trophy({ theme: YA_OPTS.theme }));
  const out = document.createElement('button'); out.type = 'button'; out.className = 'linkbtn'; out.textContent = 'Log out';
  out.onclick = async () => { if (await modal('Log out of PET Arena?<br><small class="muted">Đăng xuất? Lần sau em phải nhập lại nickname + PIN.</small>', 'Log out', 'Stay')) YA.logout(true); };
  if (window.YumiAvatar) row.appendChild(YumiAvatar.button({ style: 'teen', theme: YA_OPTS.theme, onSave: () => { yaSync(); renderHome(); } }));
  row.appendChild(out); card.appendChild(row);
  yaAvatar();
  // lần đầu: tạo nhân vật (chỉ đồ miễn phí) → vẽ lại sảnh với nhân vật, rồi mới hiện bảng xếp hạng
  const done = () => YA.autoBoard({ theme: YA_OPTS.theme });
  if (window.YumiAvatar) YumiAvatar.ensure({ style: 'teen', theme: YA_OPTS.theme }).then(v => { if (v) { yaSync(); renderHome(); } else done(); }).catch(done);
  else done();
}

// Trang chủ = sảnh chính kiểu game (arena.js): thẻ người chơi + rank, missions, Word Rush, thành tựu
function renderHome(){
  document.title = 'PET Arena';
  document.documentElement.classList.add('hc-home', 'hc-dark');
  document.body.classList.add('home');
  $('#app').innerHTML = lobbyHtml();
  afterHome();
  yaHome();
}

/* ============ DANH SÁCH CÂU HỎI ============ */
// Mỗi chỗ trống = 1 câu chấm điểm. k = "<bài>-<câu><a,b…>"
let QS = [];
function itemsOfEx(e){
  if (e.type === 'speak') return [];
  if (e.type === 'text') return e.paras.map((p, j) => Object.assign({ n: 'p' + (j + 1) }, p));
  if (e.type !== 'label') return e.items.map((it, j) => Object.assign({ n: String(j + 1) }, it));
  const out = [];
  e.groups.forEach(g => {
    if (/\[\[/.test(g.head)) out.push({ n: g.n, t: g.head, h: g.h, head: true, grp: g.n });
    g.rows.forEach(r => { if (r.t) out.push({ n: g.n + r.l, t: r.t, h: r.h, grp: g.n }); });
  });
  return out;
}
function buildQS(){
  QS = [];
  LESSON.ex.forEach(e => { let c = 0; itemsOfEx(e).forEach(it => {
    const ts = toks(it.t);
    ts.forEach((tok, ti) => {
      // bài đoạn văn: đánh số chỗ trống liên tục 1, 2, 3…
      const label = e.type === 'text' ? String(++c) : it.n + (ts.length > 1 ? 'abcdefgh'[ti] : '');
      QS.push({ k: e.id + '-' + label, e, it, ti, tok, label, h: Array.isArray(it.h) ? it.h[ti] : it.h });
    });
  }); });
}
const qOf = k => QS.find(q => q.k === k);
const tokText = tok => tok.kind === 'ch' ? tok.correct.map(i => tok.opts[i]).join(' + ')
  : tok.kind === 'noun' ? nounAns(tok, true) : tok.alts[0];
const correctText = q => { const c = tokText(q.tok); return q.tok.kind === 'ch' ? unv(c).replace(/^–$/, '– (không mạo từ)') : c; };
// Câu hỏi dạng chữ (cho mail): chỗ đang hỏi = ___ hoặc (lựa chọn), chỗ khác = …
function qText(q){
  const e = q.e, lines = String(q.it.t).split(/<br\s*\/?>/i);
  let i = -1, pick = '';
  const marked = lines.map(line => line.replace(TOK, m0 => {
    i++;
    if (i !== q.ti) return '…';
    const m = [...m0.matchAll(TOK)][0], tk = parseTok(m);
    return tk.kind === 'ch' ? '[' + tk.opts.map(unv).join(' / ') + ']' : '___';
  }));
  pick = marked.find(l => /___|\[/.test(l)) || marked.join(' ');
  // đoạn văn dài: chỉ lấy câu có chỗ trống
  if (e.type === 'text'){ const ss = plain(pick).split(/(?<=[.!?:])\s+/); pick = ss.find(x => /___/.test(x)) || pick; }
  const pre = e.type === 'label' ? `Picture ${q.it.grp}${q.it.head ? ' – topic' : ' – ' + q.it.n.slice(-1)}: ` : e.type === 'pics' ? 'Picture: ' : '';
  return pre + plain(pick) + (q.it.v ? ' (' + plain(q.it.v) + ')' : '');
}

/* ============ TRẠNG THÁI BÀI ============ */
let S = null;
// phase: work → (Submit) review: xem đúng/sai, khoá hết → (Làm lại câu sai) retry: chỉ hiện câu sai + gợi ý → (Nộp lần 2) done
const blank = () => ({ name: '', cls: '', startedAt: null, leaves: 0, a: {}, tick: {}, rec: {}, phase: 'work', r1: null, r2: null, sid: '', sent1: false, sent2: false, retryAt: null });
const save = () => { if (SUA === null && !window.T_VIEW) lsSet(storeKey(WEEK_NO), S); };

/* ============ GHI ÂM (giống KET; lưu IndexedDB để không mất khi đóng trang) ============ */
// RECS = các ô ghi âm của bài: đọc to (1 file/bài) và bài nói (1 file/câu)
let RECS = [];
function buildRecs(){
  RECS = [];
  LESSON.ex.forEach(e => {
    if (e.readAloud) RECS.push({ qk: e.id + '-ra', e, kind: 'ra', max: 150, code: 'Ex' + exNo(e), label: `Exercise ${exNo(e)} – Read aloud` });
    if (e.type === 'speak') e.prompts.forEach((p, j) => RECS.push({ qk: e.id + '-' + (j + 1), e, j, kind: 'sp', max: 60,
      code: 'Ex' + exNo(e) + '-' + (j + 1), label: `Exercise ${exNo(e)} – ${j + 1}. ${plain(p.lead)}` }));
  });
}
const fmtSec = s => { s = Math.max(0, Math.round(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
let IDBP = null;
function idb(){
  if (!IDBP) IDBP = new Promise((res, rej) => {
    if (!window.indexedDB) return rej(new Error('no indexedDB'));
    const r = indexedDB.open('pet-adventure', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('rec');
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
  return IDBP;
}
const within = (p, ms = 4000) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);
async function idbPut(k, v){ const d = await idb(); return new Promise((res, rej) => { const t = d.transaction('rec', 'readwrite'); t.objectStore('rec').put(v, k); t.oncomplete = () => res(); t.onerror = () => rej(t.error); }); }
async function idbGet(k){ const d = await idb(); return new Promise((res, rej) => { const q = d.transaction('rec').objectStore('rec').get(k); q.onsuccess = () => res(q.result || null); q.onerror = () => rej(q.error); }); }
const RECBLOB = {};
const recId = qk => String(LESSON.code).toLowerCase().replace(/\s+/g, '') + '-' + qk;
async function storeRec(qk, blob){ RECBLOB[qk] = blob; try { await within(blob.arrayBuffer().then(buf => idbPut(recId(qk), { buf, type: blob.type }))); } catch (e) {} }
async function loadRec(qk){
  if (RECBLOB[qk]) return RECBLOB[qk];
  try { const v = await within(idbGet(recId(qk))); if (v && v.buf) return (RECBLOB[qk] = new Blob([v.buf], { type: v.type || 'audio/webm' })); } catch (e) {}
  return null;
}
const extOf = t => /mp4|aac|m4a/.test(t) ? 'm4a' : /ogg/.test(t) ? 'ogg' : /wav/.test(t) ? 'wav' : 'webm';
function pickMime(){
  const c = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/ogg'];
  if (!window.MediaRecorder || !MediaRecorder.isTypeSupported) return '';
  return c.find(m => MediaRecorder.isTypeSupported(m)) || '';
}
function stopAllAudio(){ $$('audio').forEach(a => { try { a.pause(); } catch (e) {} }); try { speechSynthesis.cancel(); } catch (e) {} }
document.addEventListener('play', ev => $$('audio').forEach(a => { if (a !== ev.target) a.pause(); }), true);
let REC = null, recMsg = {};
// 07/12: máy tính không có micro / micro bị chặn → không ghi được → vẫn cho nộp (mail báo cô phần thiếu)
let recFail = '';
const REC_FAIL_VI = { unsupported: 'trình duyệt không hỗ trợ ghi âm', blocked: 'micro bị chặn', nomic: 'máy không có micro' };
async function probeRec(){ // đoán trước máy có ghi được không (không bật micro)
  if (recFail) return recFail;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) return (recFail = 'unsupported');
  try { const p = await navigator.permissions.query({ name: 'microphone' }); if (p.state === 'denied') return (recFail = 'blocked'); } catch (e) {}
  try { const ds = await navigator.mediaDevices.enumerateDevices(); if (!ds.some(d => d.kind === 'audioinput')) return (recFail = 'nomic'); } catch (e) {}
  muteAway = true; // thử mở micro thật 1 lần (hộp xin quyền không tính là rời trang)
  try { const st = await navigator.mediaDevices.getUserMedia({ audio: true }); st.getTracks().forEach(t => t.stop()); }
  catch (e){ recFail = e && (e.name === 'NotAllowedError' || e.name === 'SecurityError') ? 'blocked' : 'nomic'; }
  finally { releaseAway(); }
  return recFail;
}
async function recStart(qk){
  if (REC || S.phase !== 'work') return;
  const sl = RECS.find(x => x.qk === qk); if (!sl) return;
  stopAllAudio(); recMsg[qk] = '';
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder){
    recFail = 'unsupported';
    recMsg[qk] = 'This browser can’t record. Open the page in Chrome or Safari.\nTrình duyệt này không ghi âm được. Hãy mở trang bằng Chrome (Android, máy tính) hoặc Safari (iPhone, iPad).'; paintRec(); return;
  }
  let stream;
  muteAway = true; // hộp xin quyền micro không tính là rời trang
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
  catch (e){
    releaseAway();
    const denied = e && (e.name === 'NotAllowedError' || e.name === 'SecurityError');
    recFail = denied ? 'blocked' : 'nomic';
    recMsg[qk] = denied ? 'The microphone is blocked. Tap 🔒 next to the address, allow Microphone, then try again.\nMicro đang bị chặn. Bấm biểu tượng 🔒 cạnh địa chỉ trang, cho phép Micro rồi thử lại.'
      : 'No microphone found. Check your mic or headphones and try again.\nKhông tìm thấy micro. Kiểm tra micro hoặc tai nghe rồi thử lại.';
    paintRec(); return;
  }
  releaseAway();
  if (REC){ stream.getTracks().forEach(t => t.stop()); return; }
  const mime = pickMime(); let mr;
  try { mr = new MediaRecorder(stream, Object.assign({ audioBitsPerSecond: 48000 }, mime ? { mimeType: mime } : {})); } catch (e){ mr = new MediaRecorder(stream); }
  const r = { qk, mr, stream, chunks: [], t0: Date.now(), max: sl.max };
  REC = r;
  mr.ondataavailable = e => { if (e.data && e.data.size) r.chunks.push(e.data); };
  mr.onstop = () => recDone(r);
  mr.start(1000);
  r.timer = setInterval(() => {
    const s = (Date.now() - r.t0) / 1000, tm = $('#rt-' + qk);
    if (tm) tm.textContent = fmtSec(s);
    if (s >= r.max) recStop();
  }, 250);
  paintRec();
}
function recStop(){ if (REC && REC.mr.state !== 'inactive') REC.mr.stop(); }
async function recDone(r){
  clearInterval(r.timer);
  try { r.stream.getTracks().forEach(t => t.stop()); } catch (e) {}
  if (REC === r) REC = null;
  const type = r.mr.mimeType || (r.chunks[0] && r.chunks[0].type) || 'audio/webm';
  const dur = Math.min(r.max, (Date.now() - r.t0) / 1000);
  const blob = new Blob(r.chunks, { type });
  if (blob.size < 500 || dur < 1){ recMsg[r.qk] = 'Too short. Please record again.\nBản ghi ngắn quá. Em ghi lại nhé.'; paintRec(); return; }
  S.rec[r.qk] = { mime: type.split(';')[0], ext: extOf(type), dur: Math.round(dur), size: blob.size, at: Date.now() };
  save();
  await storeRec(r.qk, blob);
  paintRec(); progress();
}
function paintRec(){
  RECS.forEach(sl => {
    const box = $('#sq-' + sl.qk); if (!box) return;
    const r = S.rec[sl.qk], recording = REC && REC.qk === sl.qk, lock = S.phase !== 'work';
    box.className = 'sq' + (r ? ' done' : '') + (recording ? ' live' : '');
    box.innerHTML = `<div class="sqr">
        ${recording ? `<span class="dot"></span><b id="rt-${sl.qk}">0:00</b><span class="muted small">/ ${fmtSec(sl.max)}</span><button type="button" class="btn sm red" data-stop="1">⏹ Stop</button>`
          : lock ? '' : `<button type="button" class="btn sm ${r ? 'ghost' : 'orange'}" data-rec="${sl.qk}" ${REC ? 'disabled' : ''}>🎙 ${r ? 'Record again' : 'Record'}</button>`}
        ${r && !recording ? `<audio controls preload="none" id="pb-${sl.qk}"></audio>` : ''}
        <span class="sqs-st">${r && !recording ? '✅ ' + fmtSec(r.dur) : recording ? '' : '<span class="muted small">🎙 not recorded yet</span>'}</span>
      </div>${recMsg[sl.qk] ? `<div class="err">${biLine(recMsg[sl.qk])}</div>` : ''}`;
    if (r && !recording) loadRec(sl.qk).then(b => {
      const a = $('#pb-' + sl.qk);
      if (a && b){ a.src = URL.createObjectURL(b); }
      else if (a && !b){ a.replaceWith(Object.assign(document.createElement('span'), { className: 'err', innerHTML: biLine('⚠️ This recording is gone from your device. Please record again.\nMáy không còn bản ghi này, em ghi lại nhé.') })); if (S.phase === 'work'){ delete S.rec[sl.qk]; save(); progress(); } }
    });
  });
}
function paintTicks(){
  $$('.tk').forEach(t => {
    const v = S.tick[t.dataset.tk];
    $$('.tkb', t).forEach(b => { b.classList.toggle('on', b.dataset.v === v); b.disabled = S.phase !== 'work'; });
  });
}

/* ============ DỰNG BÀI ============ */
const exVocab = {}; // từ mới nằm trong các lựa chọn (không bấm được trong nút) → hiện thành dòng riêng
function renderT(t, keys, example){
  const parts = []; let i = 0;
  const s = String(t || '').replace(TOK, m0 => { parts.push(m0); return '\u0000' + (parts.length - 1) + '\u0000'; });
  return vt(s).replace(/\u0000(\d+)\u0000/g, (_, n) => {
    const m = [...parts[n].matchAll(TOK)][0], tok = parseTok(m), k = keys ? keys[i++] : null;
    if (tok.kind === 'ch'){
      return `<span class="ch${example ? ' exm' : ''}"${k ? ` data-k="${k}"` : ''}>${tok.opts.map((o, oi) =>
        `<button type="button" class="opt${example && tok.correct.includes(oi) ? ' on' : ''}" data-i="${oi}"${example ? ' disabled' : ''}>${esc(unv(o))}</button>`).join('<span class="sl">/</span>')}</span>`;
    }
    if (example) return `<span class="exv">${esc(tok.kind === 'gap' ? tok.alts[0] : tok.sg)}</span>`;
    const q = qOf(k), num = q && q.e.type === 'text' ? `<sup class="bnum">${q.label}</sup>` : '';
    // bài kéo thả: chỗ trống là ô thả (chạm để chọn từ)
    if (q && q.e.drag) return `${num}<span class="gw"><button type="button" class="slot" data-k="${k}" aria-label="Gap ${esc(q.label)}"></button></span>`;
    // ô trống giãn theo đáp án dài nhất (không để chữ bị che)
    const w = tok.kind === 'gap' ? Math.max(...tok.alts.map(a => a.length)) : 0;
    const st = w > 7 ? ` style="width:min(${Math.min(w > 24 ? 26 : 13, w * .62 + 2).toFixed(1)}em,calc(100vw - 100px))"` : '';
    return `${num}<span class="gw"><input class="txt ${tok.kind === 'noun' ? 'noun' : 'gap'}" data-k="${k}" ${ia}${st} aria-label="Answer ${esc(k)}"></span>`;
  });
}
const keysOf = (e, it) => QS.filter(q => q.e === e && q.it.n === it.n).map(q => q.k);
const fixBox = (e, it) => `<div class="fix" data-fix="${e.id}-${it.n}"></div>`;

const exNo = e => LESSON.ex.indexOf(e) + 1;
function exHead(e){
  const ws = [];
  JSON.stringify(e.examples || []).concat(JSON.stringify(e.items || [])).replace(/\(\(([^)]*)\)\)/g, (_, inner) => {
    inner.replace(/\{\{([^}|]+)/g, (__, k) => { if (VOCAB[k] && !ws.includes(k)) ws.push(k); });
  });
  return `<div class="ex-head"><span class="badge">Exercise ${exNo(e)}</span><h2>${e.title}</h2></div>
    ${e.track ? `<div class="listen"><audio controls preload="none" src="audio/${e.track}.mp3"></audio></div>` : ''}
    <p class="how">${unv(e.how)}${e.howVi ? `<small class="vsub">${e.howVi}</small>` : ''}</p>
    ${ws.length ? `<div class="words"><span class="wl">📒 New words:</span> ${ws.map(w => vt(`{{${w}}}`)).join(' ')}</div>` : ''}
    ${e.box && e.type !== 'label' && !e.drag ? `<div class="wordbox">${e.box.map(w => w.startsWith('~') ? `<span><s>${vt(w.slice(1))}</s></span>` : `<span>${vt(w)}</span>`).join('')}</div>` : ''}
    ${e.img ? `<img class="eximg" src="img/${e.img}" alt="" loading="lazy">` : ''}`;
}
// nút ✓/✗ (ý kiến riêng, không chấm điểm)
const tickBtns = k => `<span class="tk" data-tk="${k}"><button type="button" class="tkb" data-v="y" aria-label="Important">✓</button><button type="button" class="tkb" data-v="n" aria-label="Not important">✗</button></span>`;
/* ============ KÉO THẢ / CHẠM ĐỂ ĐIỀN (bài drag: true, chuyển từ B2 First) ============
   Khay từ: e.box (chung cả bài, đứng cột phải, dính khi cuộn) hoặc it.box (riêng từng câu, nằm trên câu).
   Mỗi thẻ chỉ nằm ở 1 chỗ trong cùng phạm vi (scope = cả bài hoặc từng câu). Từ ~ = từ ở câu ví dụ, không có thẻ. */
const scopeOf = q => q.it && q.it.box ? q.e.id + '-' + q.it.n : q.e.id;
const chipsOf = (e, it) => ((it && it.box) || e.box || []).filter(w => !w.startsWith('~')).map(w => ({ w: unv(w), key: (w.match(/^\{\{([^}|]+)/) || [])[1] }));
const chipsOfQ = q => chipsOf(q.e, q.it && q.it.box ? q.it : null);
function bankOf(e, it){
  const sc = it ? e.id + '-' + it.n : e.id;
  return `<div class="bank${it ? ' ibank' : ''}" data-bank="${sc}">
    ${it ? '' : `<div class="bank-h">👆 Drag a word into a gap<span class="bh2"> – or tap it, then tap a gap</span>.</div>`}
    <div class="chips">${chipsOf(e, it).map(c => `<div class="chip" data-sc="${sc}" data-w="${esc(c.w)}" role="button" tabindex="0">${esc(c.w)}</div>`).join('')}</div>
  </div>`;
}
let SEL = null; // thẻ đang chọn: { sc, w }
const slotOpen = k => !!S && ((S.phase === 'work' && !qLocked(k)) || (S.phase === 'retry' && S.r1 && !S.r1.items[k].ok));
function paintSlots(){
  $$('.slot').forEach(b => {
    const q = qOf(b.dataset.k); if (!q) return;
    const v = String(S.a[q.k] || '');
    b.innerHTML = v ? esc(v) : '<span class="sph">&nbsp;</span>';
    b.classList.toggle('filled', !!v);
    b.disabled = !slotOpen(q.k);
    b.classList.toggle('target', !!SEL && SEL.sc === scopeOf(q) && !b.disabled);
  });
  $$('.chip').forEach(c => {
    c.classList.toggle('used', QS.some(q => scopeOf(q) === c.dataset.sc && String(S.a[q.k] || '') === c.dataset.w));
    c.classList.toggle('sel', !!SEL && SEL.sc === c.dataset.sc && SEL.w === c.dataset.w);
    c.classList.toggle('off', !(S.phase === 'work' || S.phase === 'retry'));
  });
}
function setSlot(k, v){
  if (!slotOpen(k)) return;
  const q0 = qOf(k), sc = scopeOf(q0), moved = [];
  if (v) QS.forEach(q => { if (q.k !== k && scopeOf(q) === sc && S.a[q.k] === v && slotOpen(q.k)){ S.a[q.k] = ''; moved.push(q); } }); // 1 thẻ chỉ ở 1 chỗ
  S.a[k] = v || '';
  const el = $(`.slot[data-k="${k}"]`); if (el) el.classList.remove('bad', 'ok');
  save(); paintSlots(); progress(); if (S.phase === 'retry') topProgress();
  if (v && el){ sfx('pop'); el.classList.remove('popin'); void el.offsetWidth; el.classList.add('popin'); }
  moved.forEach(q => {
    toast(`↪️ “${esc(v)}” moved from gap ${esc(q.label)} – that gap is empty now.`, 3000);
    const o = $(`.slot[data-k="${q.k}"]`); if (o){ o.classList.remove('flash'); void o.offsetWidth; o.classList.add('flash'); }
  });
}
// chạm vào ô trống (chưa chọn thẻ) → bảng chọn (điện thoại: khay trượt từ dưới lên)
function openPicker(slot){
  const q = qOf(slot.dataset.k), sc = scopeOf(q), cur = String(S.a[q.k] || '');
  const usedAt = {}; QS.forEach(x => { if (scopeOf(x) === sc && x.k !== q.k && S.a[x.k]) usedAt[String(S.a[x.k])] = x.label; });
  const p = $('#pop'), sheet = window.innerWidth <= 700;
  p.classList.add('picker'); p.classList.toggle('sheet', sheet);
  p.innerHTML = `<div class="pk-h">Gap ${esc(q.label)} · Choose a word:${sheet ? '<button type="button" class="pk-x" aria-label="Close">✕</button>' : ''}</div>
    <div class="pks">${chipsOfQ(q).map(c => `<button type="button" class="pk${c.w === cur ? ' on' : ''}${usedAt[c.w] ? ' used' : ''}" data-w="${esc(c.w)}">${esc(c.w)}</button>`).join('')}</div>
    ${cur ? '<button type="button" class="pk clr" data-w="">✖ Clear</button>' : ''}`;
  p.hidden = false;
  if (sheet){
    p.style.left = p.style.top = p.style.width = '';
    const r = slot.getBoundingClientRect(), room = window.innerHeight - p.offsetHeight;
    if (r.bottom > room - 8 || r.top < 70) window.scrollBy({ top: r.top - Math.max(70, Math.min(room - r.height - 16, window.innerHeight * .28)) });
  } else {
    const r = slot.getBoundingClientRect(), pw = Math.min(320, window.innerWidth - 24);
    p.style.width = pw + 'px';
    p.style.left = Math.max(12 + window.scrollX, Math.min(r.left + window.scrollX, window.scrollX + window.innerWidth - pw - 12)) + 'px';
    const h = p.offsetHeight, below = r.bottom + 8 + h < window.innerHeight || r.top < h + 16;
    p.style.top = (below ? r.bottom + 8 : r.top - h - 8) + window.scrollY + 'px';
  }
  p.onclick = ev => {
    if (ev.target.closest('.pk-x')){ hidePop(); return; }
    const b = ev.target.closest('.pk'); if (!b) return; setSlot(q.k, b.dataset.w); hidePop();
  };
}
// kéo thả bằng pointer (chuột + cảm ứng)
let DRAG = null, dragAt = 0;
document.addEventListener('pointerdown', ev => {
  const chip = ev.target.closest('.chip');
  if (!chip || !S || !(S.phase === 'work' || S.phase === 'retry')) return;
  DRAG = { chip, id: ev.pointerId, x: ev.clientX, y: ev.clientY, on: false, vy: 0 };
});
function dragTick(){
  if (!DRAG || !DRAG.on) return;
  if (DRAG.vy) window.scrollBy(0, DRAG.vy);
  requestAnimationFrame(dragTick);
}
document.addEventListener('pointermove', ev => {
  if (!DRAG || ev.pointerId !== DRAG.id) return;
  if (!DRAG.on){
    if (Math.hypot(ev.clientX - DRAG.x, ev.clientY - DRAG.y) < 8) return;
    DRAG.on = true; hidePop();
    const g = DRAG.ghost = document.createElement('div');
    g.className = 'dghost'; g.textContent = DRAG.chip.dataset.w;
    document.body.appendChild(g); document.body.classList.add('dragging');
    requestAnimationFrame(dragTick);
  }
  ev.preventDefault();
  DRAG.ghost.style.left = ev.clientX + 'px'; DRAG.ghost.style.top = ev.clientY + 'px';
  // tự cuộn ở mép màn hình (chưa kéo ra khỏi khay thì không cuộn)
  const side = DRAG.chip.closest('.dz-side, .ibank'), sr = side && side.getBoundingClientRect();
  const inSide = sr && ev.clientX >= sr.left && ev.clientX <= sr.right && ev.clientY >= sr.top && ev.clientY <= sr.bottom;
  if (!inSide) DRAG.out = true;
  DRAG.vy = !DRAG.out ? 0 : ev.clientY < 80 ? -14 : ev.clientY > window.innerHeight - 90 ? 14 : 0;
  const over = (document.elementFromPoint(ev.clientX, ev.clientY) || document.body).closest('.slot');
  $$('.slot.over').forEach(s => { if (s !== over) s.classList.remove('over'); });
  if (over && !over.disabled && scopeOf(qOf(over.dataset.k)) === DRAG.chip.dataset.sc) over.classList.add('over');
}, { passive: false });
function dragEnd(ev, drop){
  if (!DRAG || ev.pointerId !== DRAG.id) return;
  const d = DRAG; DRAG = null;
  if (!d.on) return;
  d.ghost.remove(); document.body.classList.remove('dragging'); dragAt = Date.now();
  const over = $('.slot.over'); $$('.slot.over').forEach(s => s.classList.remove('over'));
  if (drop && over){ SEL = null; setSlot(over.dataset.k, d.chip.dataset.w); }
}
document.addEventListener('pointerup', ev => dragEnd(ev, true));
document.addEventListener('pointercancel', ev => dragEnd(ev, false));

function exList(e){
  const ex = (e.examples || []).map((t, j) => `<div class="it example${e.conv ? ' conv' : ''}"><span class="cn">▶</span><div class="itb">${e.exBox ? `<div class="wordbox">${e.exBox.map(w => `<span>${vt(w)}</span>`).join('')}</div>` : ''}${renderT(t, null, true)}${e.tick ? tickBtns(e.id + '-ex' + (j || '')) : ''}</div></div>`).join('');
  return `<div class="items">${ex}${itemsOfEx(e).map(it => `<div class="it${e.conv ? ' conv' : ''}" data-item="${e.id}-${it.n}">
      <span class="cn">${it.n}</span><div class="itb">${e.drag && it.box ? bankOf(e, it) : ''}${renderT(it.t, keysOf(e, it))}${it.v ? ` <span class="vb">(${vt(it.v)})</span>` : ''}${e.tick ? tickBtns(e.id + '-' + it.n) : ''}${fixBox(e, it)}</div></div>`).join('')}</div>
    ${e.readAloud ? `<div class="recbox"><h3>🎙 Read aloud</h3><p class="how">Now read all the sentences above aloud (with your answers) and record yourself.</p>
      <div class="sq" id="sq-${e.id}-ra"></div></div>` : ''}`;
}
// đoạn văn có chỗ trống đánh số
function exText(e){
  return `<div class="ptext">${itemsOfEx(e).map(it => `<p class="para" data-item="${e.id}-${it.n}">${renderT(it.t, keysOf(e, it))}</p>${fixBox(e, it)}`).join('')}</div>`;
}
// nói về bản thân: mỗi câu 1 ô ghi âm
function exSpeak(e){
  return `<div class="sqs">${e.prompts.map((p, j) => `<div class="spq"><div class="spl"><span class="cn">${j + 1}</span> <b>${vt(p.lead)}</b></div>
      <div class="spm">💬 e.g. <i>${vt(p.ex)}</i></div><div class="sq" id="sq-${e.id}-${j + 1}"></div></div>`).join('')}</div>`;
}
function exPics(e){
  const card = (it, ex) => `<div class="pc${ex ? ' example' : ''}"${ex ? '' : ` data-item="${e.id}-${it.n}"`}>
      <img src="img/${it.img}" alt="" loading="lazy">
      <div class="pct"><span class="cn">${ex ? '▶' : it.n}</span> ${renderT(it.t, ex ? null : keysOf(e, it), ex)}</div>${ex ? '' : fixBox(e, it)}</div>`;
  return `<div class="picgrid">${(e.examples || []).map(it => card(it, true)).join('')}${itemsOfEx(e).map(it => card(it)).join('')}</div>`;
}
function exLabel(e){
  const its = itemsOfEx(e);
  return `<div class="wordbox">${e.box.map(w => w.startsWith('~') ? `<s>${vt(w.slice(1))}</s>` : `<span>${vt(w)}</span>`).join('')}</div>
    <div class="lgroups">${e.groups.map(g => {
      const head = its.find(it => it.grp === g.n && it.head);
      return `<div class="lg" data-grp="${e.id}-${g.n}"><img src="img/${g.img}" alt="Picture ${g.n}" loading="lazy">
        <div class="lrows">
          <div class="lr lhead"${head ? ` data-item="${e.id}-${head.n}"` : ''}><span class="cn">${g.n}</span>${head ? renderT(head.t, keysOf(e, head)) : `<span class="exv">${esc(g.head)}</span>`}${head ? fixBox(e, head) : ''}</div>
          ${g.rows.map(r => {
            const it = its.find(x => x.n === g.n + r.l);
            return `<div class="lr"${it ? ` data-item="${e.id}-${it.n}"` : ''}><span class="ll">${r.l}</span>${it ? renderT(it.t, keysOf(e, it)) + fixBox(e, it) : `<span class="exv">${esc(r.ex)}</span>`}</div>`;
          }).join('')}
        </div></div>`;
    }).join('')}</div>`;
}

function buildLesson(){
  document.title = `Mission ${String(WEEK_NO).padStart(2, '0')} · ${LESSON.title} – PET Arena`;
  $('#heroSub').textContent = `MISSION ${String(WEEK_NO).padStart(2, '0')} · ${LESSON.code}: ${LESSON.title}`;
  buildQS(); buildRecs();
  const allWords = (LESSON.newWords || []).filter(k => VOCAB[k]);
  $('#app').innerHTML = `
    <section class="card start" id="start">
      <div class="pl-tag">PLAYER SETUP</div>
      <h2>Who’s playing? 🎮</h2>
      <p class="muted" style="margin:0">Type your name and class, choose an avatar, then tap <b>Start</b>.<small class="vsub">Điền tên, lớp, chọn avatar rồi bấm Start.</small></p>
      <div class="field"><label for="inName">Full name</label><input id="inName" autocomplete="name" placeholder="e.g. Nguyễn Minh Anh"></div>
      <div class="field"><label for="inCls">Class</label><input id="inCls" placeholder="e.g. PET01"></div>
      ${avPickerHtml()}
      <div class="err" id="startErr"></div>
      <button class="btn" id="startBtn" type="button">START MISSION ▶</button>
    </section>
    <div id="work" hidden>
      <div class="topbar" id="topbar" hidden></div>
      <div id="summaryBox"></div>
      <div class="card who" id="whoBar"></div>
      <section class="card guide" id="guide">
        ${allWords.length ? `<details class="gram nw"><summary>📒 New words (${allWords.length}) ▸</summary><div class="gbody">
          <div class="note">✍️ Copy the new words into your notebook. Tap a yellow word to hear it.<small class="vsub">Chép từ mới vào vở nha! Chạm từ màu vàng để xem nghĩa.</small></div>
          <div class="vgrid">${allWords.map(k => `<div class="vi">${vt('{{' + k + '}}')}<span class="vipa">${esc(VOCAB[k].ipa)}</span><span class="vmean">${esc(VOCAB[k].vi)}</span></div>`).join('')}</div></div></details>` : ''}
        ${LESSON.grammar ? `<details class="gram"><summary>📘 Grammar: ${esc(LESSON.title)} ▸</summary><div class="gbody">${LESSON.grammar}</div></details>` : ''}
      </section>
      ${LESSON.ex.map(e => { const body = e.type === 'label' ? exLabel(e) : e.type === 'pics' ? exPics(e) : e.type === 'text' ? exText(e) : e.type === 'speak' ? exSpeak(e) : exList(e);
        return `<section class="card ex" id="ex${e.id}">${exHead(e)}${e.drag && e.box ? `<div class="dz"><div class="dz-work">${body}</div><aside class="dz-side">${bankOf(e)}</aside></div>` : body}</section>`; }).join('')}
    </div>`;

  // gõ chữ
  $$('input.txt').forEach(el => {
    el.value = S.a[el.dataset.k] || '';
    el.addEventListener('input', () => {
      if (el.disabled || S.phase === 'done' || S.phase === 'review') return;
      S.a[el.dataset.k] = el.value; if (S.phase === 'retry'){ el.classList.remove('bad'); topProgress(); }
      save(); progress();
    });
    // Enter → nhảy sang ô tiếp theo
    el.addEventListener('keydown', ev => {
      if (ev.key !== 'Enter') return; ev.preventDefault();
      const all = $$('input.txt').filter(x => !x.disabled && x.offsetParent !== null), i = all.indexOf(el);
      if (all[i + 1]) all[i + 1].focus(); else el.blur();
    });
  });
  // chạm lựa chọn
  $('#app').addEventListener('click', ev => {
    // kéo thả: chạm thẻ từ → chọn; chạm ô trống → đặt thẻ đang chọn, hoặc mở bảng chọn
    const chip = ev.target.closest('.chip');
    if (chip){
      if (Date.now() - dragAt < 400 || !(S.phase === 'work' || S.phase === 'retry')) return;
      SEL = SEL && SEL.sc === chip.dataset.sc && SEL.w === chip.dataset.w ? null : { sc: chip.dataset.sc, w: chip.dataset.w };
      if (SEL) sfx('tick'); paintSlots(); return;
    }
    const slot = ev.target.closest('.slot');
    if (slot){
      if (slot.disabled || Date.now() - dragAt < 400) return;
      const q = qOf(slot.dataset.k);
      if (SEL && SEL.sc === scopeOf(q)){ const w = SEL.w; SEL = null; setSlot(q.k, w); }
      else openPicker(slot);
      return;
    }
    // ✓/✗ (không chấm điểm)
    const tb = ev.target.closest('.tkb');
    if (tb && !tb.disabled && S.phase === 'work'){
      const k = tb.closest('.tk').dataset.tk;
      S.tick[k] = S.tick[k] === tb.dataset.v ? undefined : tb.dataset.v; save(); paintTicks(); progress(); return;
    }
    // ghi âm
    const rc = ev.target.closest('[data-rec]'); if (rc){ recStart(rc.dataset.rec); return; }
    if (ev.target.closest('[data-stop]')){ recStop(); return; }
    const b = ev.target.closest('.ch[data-k] .opt'); if (!b || b.disabled) return;
    const k = b.closest('.ch').dataset.k, q = qOf(k), i = Number(b.dataset.i);
    if (!((S.phase === 'work' && !qLocked(k)) || (S.phase === 'retry' && !S.r1.items[k].ok))) return;
    let cur = Array.isArray(S.a[k]) ? S.a[k].slice() : [];
    if (q.tok.need <= 1){ if (cur[0] === i) return; cur = [i]; }
    else if (cur.includes(i)) cur = cur.filter(x => x !== i);
    else { cur.push(i); if (cur.length > q.tok.need) cur.shift(); }
    S.a[k] = cur; save(); paintChoices(); sfx('tick'); progress(); if (S.phase === 'retry') topProgress();
  });
  const me = lsGet(ME_KEY) || {};
  $('#inName').value = S.name || me.name || ''; $('#inCls').value = S.cls || me.cls || '';
  bindAvPicker(me);
  $('#avPick').addEventListener('click', () => yaAvatar()); // chạy sau bộ chọn của arena.js → AV đã đổi
  if (YA && YA.me()){ // đã đăng nhập: tên + lớp theo tài khoản, ẩn 2 ô gõ
    const m = YA.me();
    $('#inName').value = m.fullName || m.name; $('#inCls').value = m.cls || '-';
    ['inName', 'inCls'].forEach(id => { $('#' + id).closest('.field').hidden = true; });
    $('#start h2').textContent = `👋 Hi ${m.name}!`;
    $('#start p.muted').innerHTML = 'Choose your avatar and tap <b>START MISSION</b>.<small class="vsub">Chọn avatar rồi bấm START MISSION.</small>';
    if (yaChar()){ AV = 'char'; const f = $('#avPick') && $('#avPick').closest('.field'); if (f) f.hidden = true; } // có nhân vật: boot() vào thẳng bài
  }
  $('#startBtn').addEventListener('click', onStart);
  ['inName', 'inCls'].forEach(id => $('#' + id).addEventListener('keydown', e => { if (e.key === 'Enter') onStart(); }));
}

/* ============ TÊN HỌC SINH ============ */
function onStart(){
  const n = $('#inName').value.trim(), c = $('#inCls').value.trim();
  if (n.length < 2){ $('#startErr').innerHTML = 'Please type your full name.<small class="vsub">Em hãy nhập họ và tên.</small>'; return; }
  if (!c){ $('#startErr').innerHTML = 'Please type your class.<small class="vsub">Em hãy nhập lớp.</small>'; return; }
  $('#startErr').textContent = '';
  S.name = n.slice(0, 80); S.cls = c.slice(0, 30);
  if (!S.startedAt) S.startedAt = new Date().toISOString();
  save(); lsSet(ME_KEY, { name: S.name, cls: S.cls, av: AV });
  sfx('pop'); showWork(); window.scrollTo({ top: 0 });
}
function renderWho(){
  const when = S.phase === 'done' ? (S.r2 || S.r1).at : null;
  $('#whoBar').innerHTML = `<span class="whoname">${avHtml(AV || (lsGet(ME_KEY) || {}).av)} <b>${esc(S.name)}</b> · Class <b>${esc(S.cls)}</b></span>` +
    (when ? `<span class="muted small">Submitted ${new Date(when).toLocaleString('vi-VN')}</span>`
      : S.phase === 'work' && !YA ? '<button class="linkbtn" type="button" id="editName">Edit name / class</button>' : '');
  const b = $('#editName'); if (b) b.onclick = () => { $('#work').hidden = true; $('#bar').hidden = true; $('#start').hidden = false; $('#inName').focus(); };
}
function showWork(){ $('#start').hidden = true; $('#work').hidden = false; $('#bar').hidden = false; renderWho(); progress(); }
// New words + Grammar: chỉ hiện lúc làm lần 1 (sau khi nộp: gợi ý dưới từng câu là đủ)
function paintGuide(){ const g = $('#guide'); if (g) g.hidden = S.phase !== 'work'; }

/* ============ TIẾN ĐỘ ============ */
const answered = q => q.tok.kind === 'ch' ? (S.a[q.k] || []).length === q.tok.need : !!String(S.a[q.k] || '').trim();
function progress(){
  const bar = $('#bar'); if (!bar) return;
  bar.hidden = S.phase === 'review' || S.phase === 'retry' || $('#work').hidden; // sau lần 1: nút ở thanh ghim đầu màn hình
  if (S.phase === 'done'){
    const R = S.quest ? S.r1 : S.r2 || S.r1;
    $('#progT').textContent = `Done · ${R.score}/${R.total} correct${S.quest ? ' (first try)' : ''}`;
    $('#progF').style.width = (R.total ? R.score / R.total * 100 : 100) + '%';
    $('#submitBtn').hidden = true;
  } else if (S.phase === 'work'){
    const ticks = $$('.tk').map(t => t.dataset.tk);
    const all = QS.length + RECS.length + ticks.length;
    const d = QS.filter(answered).length + RECS.filter(sl => S.rec[sl.qk]).length + ticks.filter(k => S.tick[k]).length;
    $('#progT').textContent = `Done ${d}/${all}`;
    $('#progF').style.width = (all ? d / all * 100 : 0) + '%';
    $('#submitBtn').textContent = 'Submit ✔'; $('#submitBtn').hidden = false;
  }
  if (LESSON && LESSON.quest && !Q_FB) qSync(); // chế độ từng câu: nút Check sáng khi đã trả lời
}

/* ============ CHẤM ĐIỂM ============ */
const ansText = q => {
  const v = S.a[q.k];
  if (q.tok.kind === 'ch') return (Array.isArray(v) ? v.slice().sort((a, b) => a - b) : []).map(i => unv(q.tok.opts[i])).join(' + ');
  return String(v || '').trim();
};
function isOk(q){
  const v = S.a[q.k];
  if (q.tok.kind === 'ch'){ const a = (Array.isArray(v) ? v : []).slice().sort((x, y) => x - y); return a.length === q.tok.need && a.every((x, i) => x === q.tok.correct[i]); }
  if (q.tok.kind === 'noun') return nounCheck(v, q.tok.sg, q.tok.pl, q.tok.cnt).ok;
  const y = nrm(v); return !!y && q.tok.alts.some(a => nrm(a) === y);
}
function gradeNow(){
  const items = {};
  QS.forEach(q => { items[q.k] = { ans: ansText(q), v: S.a[q.k] == null ? null : JSON.parse(JSON.stringify(S.a[q.k])), ok: isOk(q) }; });
  const ks = Object.keys(items);
  return { items, score: ks.filter(k => items[k].ok).length, total: ks.length };
}

/* ============ SAU LẦN 1: thanh ghim, chỉ hiện câu sai, gợi ý ============ */
const wrongKeys = () => S.r1 ? Object.keys(S.r1.items).filter(k => !S.r1.items[k].ok) : [];
const sameAns = (k) => JSON.stringify(S.a[k] ?? null) === JSON.stringify(S.r1.items[k].v ?? null) || (!S.r1.items[k].v && !ansText(qOf(k)));
// Gợi ý ngữ pháp, không có đáp án (chỉ hiện lúc làm lại)
function hintFor(k){
  const q = qOf(k), r = S.r1.items[k];
  if (!r.ans) return 'Em chưa làm câu này.';
  if (q.tok.kind === 'noun') return NOUN_HINT[nounCheck(r.ans, q.tok.sg, q.tok.pl, q.tok.cnt).why] || NOUN_HINT.word;
  if (q.tok.kind === 'ch' && q.tok.need > 1 && (r.v || []).length !== q.tok.need) return `Nhớ chọn đủ <b>${q.tok.need}</b> từ. ` + (q.h || '');
  if (q.tok.kind === 'gap' && q.e.only && !q.e.only.includes(nrm(r.ans))) return 'Chỉ gõ 1 trong các từ: <b>' + q.e.only.join(', ') + '</b>. ' + (q.h || '');
  return q.h || 'Đọc kĩ lại cả câu rồi thử lại nhé.';
}
function focusWrong(on){
  document.body.classList.toggle('retrying', !!on);
  $$('.rt-hide').forEach(x => x.classList.remove('rt-hide'));
  if (!on) return;
  const wrongItems = new Set(wrongKeys().map(k => { const q = qOf(k); return q.e.id + '-' + q.it.n; }));
  $$('section.card.ex').forEach(sec => {
    const its = $$('[data-item]', sec);
    if (!its.some(x => wrongItems.has(x.dataset.item))){ sec.classList.add('rt-hide'); return; }
    its.forEach(x => { if (!wrongItems.has(x.dataset.item)) x.classList.add('rt-hide'); });
    $$('.example', sec).forEach(x => x.classList.add('rt-hide'));
    $$('.lg', sec).forEach(g => { if (!$$('[data-item]', g).some(x => wrongItems.has(x.dataset.item))) g.classList.add('rt-hide'); });
  });
}
function renderTop(){
  const tb = $('#topbar'); if (!tb) return;
  if (S.phase !== 'review' && S.phase !== 'retry'){ tb.hidden = true; return; }
  tb.hidden = false;
  if (S.phase === 'review'){
    tb.innerHTML = `<div class="tt">Try 1: ${S.r1.score}/${S.r1.total} · ❌ ${wrongKeys().length} wrong</div><button class="btn orange two" type="button" id="retryBtn">🔁 Fix wrong answers<small>Làm lại câu sai</small></button>`;
    $('#retryBtn').onclick = startRetry;
  } else {
    // nút nộp lần 2 đặt bên TRÁI (khác chỗ nút "Làm lại câu sai" vừa bấm bên phải)
    tb.innerHTML = `<button class="btn orange two" type="button" id="submit2Btn">Submit again ✔<small>Nộp lần 2</small></button><div class="tt" id="topT"></div>`;
    $('#submit2Btn').onclick = onSubmit;
    topProgress();
  }
}
function topProgress(){
  const el = $('#topT'); if (!el) return;
  const w = wrongKeys(), fixed = fixedCount();
  el.textContent = `✏️ Fixed ${fixed}/${w.length}`;
  const b = $('#submit2Btn'); if (b) b.classList.toggle('dim', !fixed); // chưa sửa câu nào: nút mờ
}
// số câu sai em đã sửa (khác câu trả lời lần 1)
function fixedCount(){ return wrongKeys().filter(k => !sameAns(k)).length; }
function startRetry(){
  S.phase = 'retry'; S.retryAt = new Date().toISOString(); save();
  paintAll(); window.scrollTo({ top: 0 });
}

/* ============ HIỂN THỊ KẾT QUẢ ============ */
function paintChoices(){
  QS.filter(q => q.tok.kind === 'ch').forEach(q => {
    const box = $(`.ch[data-k="${q.k}"]`); if (!box) return;
    const sel = Array.isArray(S.a[q.k]) ? S.a[q.k] : [];
    const R = S.phase === 'done' ? (S.r2 || S.r1).items[q.k] : S.r1 ? S.r1.items[q.k] : null;
    if (S.phase === 'work'){ // (chế độ từng câu) đã Check → khoá; hiện đáp án đúng khi đã mở đáp án
      const lk = qLocked(q.k), rev = !!(S.qv && S.qv[q.k]), whole = isOk(q),
        many = !rev && !whole && q.tok.need > 1; // chọn nhiều từ: sai 1 từ thì không tô đỏ cả từ đúng (thanh dưới báo mấy từ đúng)
      box.classList.toggle('open', !lk);
      $$('.opt', box).forEach(b => { const i = Number(b.dataset.i), on = sel.includes(i), c = q.tok.correct.includes(i), good = rev ? c : whole;
        b.disabled = lk; b.classList.toggle('on', on);
        b.classList.toggle('ok', lk && on && good); b.classList.toggle('bad', lk && on && !good && !many);
        b.classList.toggle('right', lk && rev && !whole && c && !on); });
      return;
    }
    const open = S.phase === 'work' || (S.phase === 'retry' && !R.ok);
    const showMark = S.phase !== 'work' && (S.phase !== 'retry' || R.ok || sameAns(q.k));
    box.classList.toggle('open', open);
    $$('.opt', box).forEach(b => {
      const i = Number(b.dataset.i), on = sel.includes(i);
      b.disabled = !open;
      b.classList.toggle('on', on);
      b.classList.toggle('ok', showMark && on && (S.phase === 'done' ? R.ok || q.tok.correct.includes(i) : R.ok));
      b.classList.toggle('bad', showMark && on && !(S.phase === 'done' ? R.ok || q.tok.correct.includes(i) : R.ok));
      b.classList.toggle('right', S.phase === 'done' && !R.ok && q.tok.correct.includes(i) && !on);
    });
  });
}
// chế độ từng câu: ô đã Check → tô ✓/✗, đã mở đáp án thì ghi đáp án bên cạnh
function qMark(el, q){
  if (!qLocked(q.k)) return;
  const rev = S.qv && S.qv[q.k], ok = rev ? isOk(q) : !!(S.qok && S.qok[q.k]); el.classList.add(ok ? 'ok' : 'bad');
  if (rev && !ok) el.insertAdjacentHTML('afterend', `<span class="sol">→ ${esc(q.tok.kind === 'noun' ? nounAns(q.tok) : q.tok.alts[0])}</span>`);
}
function paintMarks(){
  QS.filter(q => q.tok.kind !== 'ch').forEach(q => {
    const sl = $(`.slot[data-k="${q.k}"]`);
    if (sl){
      sl.classList.remove('ok', 'bad'); const old = sl.parentNode.querySelector('.sol'); if (old) old.remove();
      if (S.phase === 'work'){ qMark(sl, q); return; }
      if (S.phase === 'review' || S.phase === 'retry'){ const r1 = S.r1.items[q.k]; if (r1.ok || sameAns(q.k)) sl.classList.add(r1.ok ? 'ok' : 'bad'); return; }
      const R = (S.r2 || S.r1).items[q.k]; sl.classList.add(R.ok ? 'ok' : 'bad');
      if (!R.ok) sl.insertAdjacentHTML('afterend', `<span class="sol">→ ${esc(q.tok.alts[0])}</span>`);
      return;
    }
    const el = $(`input.txt[data-k="${q.k}"]`); if (!el) return;
    el.classList.remove('ok', 'bad');
    const sol = el.parentNode.querySelector('.sol'); if (sol) sol.remove();
    if (S.phase === 'work'){ el.disabled = qLocked(q.k); el.value = S.a[q.k] || ''; qMark(el, q); return; }
    if (S.phase === 'review' || S.phase === 'retry'){
      const r1 = S.r1.items[q.k];
      el.disabled = r1.ok || S.phase === 'review';
      if (r1.ok || sameAns(q.k)) el.classList.add(r1.ok ? 'ok' : 'bad');
      return;
    }
    const R = (S.r2 || S.r1).items[q.k];
    el.value = R.ans || ''; el.disabled = true; el.classList.add(R.ok ? 'ok' : 'bad');
    if (!R.ok) el.insertAdjacentHTML('afterend', `<span class="sol">→ ${esc(q.tok.kind === 'noun' ? nounAns(q.tok) : q.tok.alts[0])}</span>`);
  });
  // gợi ý (chỉ lúc làm lại) gom theo câu
  $$('[data-fix]').forEach(f => { f.innerHTML = ''; });
  if (S.phase === 'retry'){
    const by = {};
    wrongKeys().forEach(k => { const q = qOf(k), id = q.e.id + '-' + q.it.n; (by[id] = by[id] || []).push(q); });
    Object.entries(by).forEach(([id, qs]) => {
      const f = $(`[data-fix="${id}"]`); if (!f) return;
      f.innerHTML = qs.map(q => `<div class="again">💡 ${qs.length > 1 || toks(q.it.t).length > 1 ? `<b>(${q.e.type === 'text' ? q.label : q.ti + 1})</b> ` : ''}${hintFor(q.k)}</div>`).join('');
    });
  }
  qHints();
  // đánh số chỗ trống khi câu có nhiều chỗ và đang làm lại
  $$('.gw, .ch[data-k]').forEach(w => w.removeAttribute('data-n'));
  if (S.phase === 'retry') wrongKeys().forEach(k => {
    const q = qOf(k); if (toks(q.it.t).length < 2 || q.e.type === 'text') return;
    const el = $(`input.txt[data-k="${k}"], .slot[data-k="${k}"]`), w = el ? el.parentNode : $(`.ch[data-k="${k}"]`);
    if (w) w.setAttribute('data-n', q.ti + 1);
  });
}
// Meme cảm xúc của cô sau lần nộp 1: img/meme/<mức>-<số>.gif. MEMES = số ảnh mỗi mức (thêm ảnh thì tăng số).
// Chọn ngẫu nhiên, ưu tiên ảnh em chưa gặp ở các bài trước; giữ cố định khi mở lại trang.
const MEMES = { wow: 7, good: 8, ok: 8, oops: 6 };
const SEEN_KEY = 'pet-memes-seen';
function memeOf(R){
  const pct = R.total ? R.score / R.total : 1;
  const tier = pct === 1 ? 'wow' : pct >= .8 ? 'good' : pct >= .5 ? 'ok' : 'oops';
  if (!S.meme || !S.meme.startsWith(tier + '-')){
    const all = Array.from({ length: MEMES[tier] }, (_, i) => tier + '-' + (i + 1));
    let seen = lsGet(SEEN_KEY); if (!Array.isArray(seen)) seen = [];
    let pool = all.filter(m => !seen.includes(m));
    if (!pool.length){ seen = seen.filter(m => !m.startsWith(tier + '-')); pool = all; }
    S.meme = pool[Math.floor(Math.random() * pool.length)];
    seen.push(S.meme); lsSet(SEEN_KEY, seen); save();
  }
  return `<img class="meme" src="img/meme/${S.meme}.gif" alt="">`;
}
function renderSummary(){
  const box = $('#summaryBox');
  if (S.phase === 'work'){ box.innerHTML = ''; return; }
  if (S.phase === 'review' || S.phase === 'retry'){
    // sau lần 1: chỉ meme + điểm
    box.innerHTML = `<div class="card summary retry">${memeOf(S.r1)}
      <div class="sumr"><div class="score">${S.r1.score}<span>/${S.r1.total}</span></div>
      ${teaseLine1()}
      <div class="status" id="sendStatus"></div></div></div>`;
    updateStatus();
    return;
  }
  // xong: điểm + XP + câu khen + cô đã nhận bài + Let's review (đúng hết ngay lần 1 thì vẫn có meme)
  const R = S.quest ? S.r1 : S.r2 || S.r1; // chế độ từng câu: điểm = lần trả lời đầu tiên
  box.innerHTML = `<div class="card summary">${S.r2 && !S.quest ? '' : memeOf(S.r1)}
    <div class="sumr"><div class="score">${R.score}<span>/${R.total}</span></div>
    ${S.quest ? `<div class="muted small">First try${S.r2 ? ` · 🎧 after listening again: ${S.r2.score}/${S.r2.total}` : ''}</div>` : S.r2 ? praiseLine2() : teaseLine1()}
    ${xpLine()}
    <div class="status" id="sendStatus"></div>
    ${R.score < R.total ? '<div class="big">Let’s review the answers below 👇</div>' : ''}</div></div>`;
  updateStatus();
}
function paintAll(){ paintGuide(); paintSlots(); paintMarks(); paintChoices(); paintTicks(); paintRec(); focusWrong(S.phase === 'retry'); renderTop(); renderSummary(); renderWho(); progress(); qSync(); }

/* ============ CHẾ ĐỘ CHƠI TỪNG CÂU (LESSON.quest – chuyển từ B2 First; cô chọn thử ở tuần 5, 29/12) ============
   1 câu / màn hình → Check (khoá câu, ✅/❌ + đáp án + 💡 ngay) → Continue.
   Bài nghe nguyên bộ (e.track) và đoạn văn = 1 màn.
   Bài nghe sai → 🎧 Try again 1 lần (mở lại câu sai) → Check → đáp án.
   Nộp: lần 1 = câu trả lời ĐẦU TIÊN (S.qa1 / S.qok); nghe lại sửa đúng thêm → lần 2 = bài cuối, gửi luôn. Không có bước Fix. */
const qLocked = k => !!(S && S.ql && S.ql[k]);
const qOn = () => !IS_TESTER && !!(LESSON && LESSON.quest) && !!S && !!S.startedAt && S.phase === 'work' && !!$('#work') && !$('#work').hidden;
let Q_FB = null; // kết quả vừa Check: {i, ok, n, t, redo, say}, chờ Continue / Try again
function qSteps(){
  const out = [];
  LESSON.ex.forEach(e => {
    const sec = $('#ex' + e.id); if (!sec) return;
    const all = QS.filter(q => q.e === e).map(q => q.k); if (!all.length) return;
    if (e.track || e.type === 'text'){ out.push({ id: e.id, e, sec, el: sec, keys: all, listen: !!e.track }); return; }
    itemsOfEx(e).forEach(it => {
      const keys = keysOf(e, it); if (!keys.length) return;
      out.push({ id: e.id + '-' + it.n, e, sec, el: $(`[data-item="${e.id}-${it.n}"]`, sec) || sec, keys, listen: !!it.snd });
    });
  });
  return out;
}
const qxOf = s => (S.qx || {})[s.id];
const qStepDone = s => s.keys.every(qLocked) && (!s.listen || qxOf(s) === 'v');
const qStepReady = s => s.keys.every(k => qLocked(k) || answered(qOf(k)));
const keyEl = k => $(`[data-k="${k}"]`);
const Q_RIGHT = ['Awesome!', 'Great job!', 'You got it!', 'Nice one!', 'Perfect!', 'Brilliant!', 'Yes! Keep going!'];
const Q_WRONG = ['Not quite – see the answer!', 'Almost! Look at the answer.', 'Oops! Check the right answer.', 'No problem – learn it and go on!'];
const qPick = a => a[Math.floor(Math.random() * a.length)];
function qSync(){
  const on = qOn(); document.body.classList.toggle('quest', on);
  let bar = $('#qbar'), top = $('#qtop');
  if (!on){
    if (bar) bar.hidden = true; if (top) top.hidden = true; const c = $('#qend'); if (c) c.remove();
    $$('.q-cur,.q-hide,.q-ok,.q-bad,.q-show').forEach(x => x.classList.remove('q-cur', 'q-hide', 'q-ok', 'q-bad', 'q-show')); return;
  }
  if (!bar){ bar = document.createElement('div'); bar.id = 'qbar'; document.body.appendChild(bar);
    bar.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b || b.disabled) return;
      if (b.id === 'qCheck') qCheck(); if (b.id === 'qNext') qNext(); if (b.id === 'qRedo') qRedo(); if (b.id === 'qSubmit') qSubmit(); }); }
  if (!top){ top = document.createElement('div'); top.id = 'qtop'; const w = $('#work'); w.insertBefore(top, w.firstChild);
    top.addEventListener('click', ev => { if (!ev.target.closest('#qGram')) return; const gc = $('#guide'); if (!gc) return;
      gc.dataset.user = 1; gc.classList.add('q-show'); const d = $('details.gram:not(.nw)', gc); if (d) d.open = true; gc.scrollIntoView({ behavior: 'smooth', block: 'start' }); }); }
  bar.hidden = false; top.hidden = false;
  const steps = qSteps(); if (!steps.length) return;
  let i = Q_FB ? Q_FB.i : steps.findIndex(s => !qStepDone(s)); const end = i < 0;
  if (end) i = steps.length - 1;
  const cur = steps[i];
  if (!Q_FB && !end && cur.listen && qxOf(cur) === 'w'){ // mở lại trang lúc đang chờ nghe lại
    const n = cur.keys.filter(k => S.qok && S.qok[k]).length; Q_FB = { i, ok: false, n, t: cur.keys.length, redo: true, say: 'Listen again and fix the ❌ answers.' }; }
  $$('section.card.ex').forEach(sec => sec.classList.toggle('q-cur', !end && sec === cur.sec));
  $$('.q-hide').forEach(x => x.classList.remove('q-hide'));
  const inEx = steps.filter(s => s.sec === cur.sec), pos = inEx.indexOf(cur) + 1;
  if (!end && cur.el !== cur.sec){
    let after = false; // hội thoại (e.conv): giữ các câu đã làm để đọc mạch chuyện, chỉ giấu câu phía sau
    $$('[data-item]', cur.sec).forEach(el => { if (el === cur.el) after = true; else if (after || !cur.e.conv) el.classList.add('q-hide'); });
    if (pos > 1) $$('.example', cur.sec).forEach(x => x.classList.add('q-hide')); // câu mẫu chỉ hiện ở câu đầu
  }
  // New words + Grammar: hiện ở câu đầu bài (sau phần warm-up lặp lại), sau đó ẩn, mở lại bằng nút 📘
  const gc = $('#guide');
  if (gc){ if (!end && !Q_FB && !cur.e.warm && !steps.some(s => !s.e.warm && qStepDone(s))) gc.classList.add('q-show'); else if (!gc.dataset.user) gc.classList.remove('q-show'); }
  const done = steps.filter(qStepDone).length;
  top.innerHTML = `<div class="qt-row"><span class="qt-ex">${end ? '🏁 Finished' : `Ex ${exNo(cur.e)}${inEx.length > 1 ? ` · ${pos}/${inEx.length}` : ''}`}</span>`
    + `<span class="qt-fire${(S.qs || 0) >= 2 ? ' hot' : ''}">🔥 ${S.qs || 0}</span>`
    + (LESSON.grammar ? '<button type="button" class="qt-btn" id="qGram">📘 Grammar</button>' : '') + '</div>'
    + `<div class="qt-track"><div class="qt-fill" style="width:${done / steps.length * 100}%"></div></div>`;
  if (end){ qEnd(steps); return; }
  const c = $('#qend'); if (c) c.remove();
  if (Q_FB){
    const fb = Q_FB;
    bar.className = 'qbar ' + (fb.ok ? 'right' : 'wrong');
    bar.innerHTML = `<div class="qb-in"><div class="qb-msg">${avHtml(AV || (lsGet(ME_KEY) || {}).av, 'qav')}<div><b>${fb.ok ? '✅ ' : '❌ '}${esc(fb.say)}</b>`
      + `${fb.t > 1 ? `<div class="qb-sub">${fb.n}/${fb.t} correct</div>` : ''}${fb.ok && (S.qs || 0) >= 3 ? `<div class="qb-sub">🔥 ${S.qs} in a row!</div>` : ''}</div></div>`
      + (fb.redo ? '<button type="button" class="btn qb-btn" id="qRedo">🎧 Try again</button>' : '<button type="button" class="btn qb-btn" id="qNext">Continue →</button>') + '</div>';
    if (cur.el !== cur.sec){ cur.el.classList.toggle('q-ok', fb.ok); cur.el.classList.toggle('q-bad', !fb.ok); }
    return;
  }
  const ready = qStepReady(cur), redo = cur.listen && qxOf(cur) === 'r';
  bar.className = 'qbar';
  bar.innerHTML = `<div class="qb-in"><div class="qb-msg qb-hint">${redo ? '🎧 Listen again. Fix the answers without ✅, then tap Check.'
      : cur.listen ? (ready ? 'Ready? Tap Check.' : '🎧 Listen and answer, then tap Check.') : ready ? 'Ready? Tap Check.' : 'Answer, then tap Check.'}</div>`
    + `<button type="button" class="btn qb-btn" id="qCheck"${ready ? '' : ' disabled'}>Check</button></div>`;
}
function qCheck(){
  const steps = qSteps(), i = steps.findIndex(s => !qStepDone(s)); if (i < 0 || Q_FB) return;
  const s = steps[i]; if (!qStepReady(s)) return;
  ['ql', 'qok', 'qa1', 'qv', 'qx'].forEach(f => { S[f] = S[f] || {}; });
  let n = 0; const t = s.keys.length;
  if (s.listen && qxOf(s) === 'r'){ // nghe lần 2: khoá, hiện đáp án (không tính chuỗi 🔥)
    s.keys.forEach(k => { S.ql[k] = 1; S.qv[k] = 1; if (isOk(qOf(k))) n++; });
    S.qx[s.id] = 'v'; Q_FB = { i, ok: n === t, n, t, say: n === t ? 'All fixed! Well done!' : 'Here are the answers.' };
  } else {
    s.keys.forEach(k => { const q = qOf(k), ok = isOk(q); S.ql[k] = 1; S.qok[k] = ok;
      S.qa1[k] = { ans: ansText(q), v: S.a[k] == null ? null : JSON.parse(JSON.stringify(S.a[k])) }; if (ok) n++; });
    const ok = n === t;
    S.qs = ok ? (S.qs || 0) + 1 : 0; S.qbest = Math.max(S.qbest || 0, S.qs);
    if (!s.listen || ok){ s.keys.forEach(k => { S.qv[k] = 1; }); if (s.listen) S.qx[s.id] = 'v'; } // không phải bài nghe → hiện đáp án ngay
    else S.qx[s.id] = 'w';
    const mq = t === 1 && !ok && s.listen && qOf(s.keys[0]).tok.need > 1 ? qOf(s.keys[0]) : null; // chọn nhiều từ: báo số từ đúng
    const mn = mq ? (S.a[mq.k] || []).filter(x => mq.tok.correct.includes(x)).length : 0;
    Q_FB = { i, ok, n, t, redo: s.listen && !ok, say: mq ? `${mn} of ${mq.tok.need} words ${mn === 1 ? 'is' : 'are'} right. Listen again.` : s.listen && !ok ? 'Listen again and fix the ❌ answers.' : qPick(ok ? Q_RIGHT : Q_WRONG) };
  }
  save(); sfx(Q_FB.ok ? 'ok' : 'bad');
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  paintAll();
  const w = s.keys.find(k => !isOk(qOf(k))), el = w && keyEl(w); // câu ❌ đầu tiên (đáp án / gợi ý ngay cạnh)
  setTimeout(() => (el || s.el).scrollIntoView({ behavior: 'smooth', block: 'center' }), 60);
}
function qRedo(){ // bài nghe sai → mở lại câu sai, nghe lại rồi Check lần 2
  if (!Q_FB) return; const s = qSteps()[Q_FB.i]; if (!s || !s.listen) return;
  S.qx[s.id] = 'r'; S.qr = S.qr || {};
  s.keys.filter(k => !S.qok[k]).forEach(k => { delete S.ql[k]; S.qr[k] = 1; });
  Q_FB = null; save(); paintAll();
  const w = s.keys.find(k => !S.ql[k]), el = w && keyEl(w);
  if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60);
}
function qNext(){
  if (!Q_FB) return; const steps = qSteps(), prev = steps[Q_FB.i]; Q_FB = null;
  if (prev) prev.el.classList.remove('q-ok', 'q-bad'); stopAllAudio();
  const nx = steps.find(s => !qStepDone(s));
  if (prev && (!nx || nx.sec !== prev.sec)){ confetti(60); toast(`🎉 Exercise ${exNo(prev.e)} done!`, 1600); }
  const gc = $('#guide'); if (gc && gc.dataset.user){ delete gc.dataset.user; $$('details', gc).forEach(d => { d.open = false; }); } // xem Grammar xong, sang câu mới thì gập lại
  paintAll();
  if (nx) setTimeout(() => { const newEx = !prev || nx.sec !== prev.sec, t = newEx ? nx.sec : nx.el;
    t.scrollIntoView({ behavior: 'smooth', block: newEx ? 'start' : 'center' });
    const inp = $$('input.txt', nx.el).find(x => !x.disabled); if (inp) inp.focus({ preventScroll: true }); }, 60);
}
function qEnd(steps){
  const keys = steps.flatMap(s => s.keys), ok = keys.filter(k => S.qok && S.qok[k]).length, p = keys.length ? ok / keys.length : 1;
  const stars = p >= .9 ? 3 : p >= .7 ? 2 : 1, bar = $('#qbar');
  let card = $('#qend');
  if (!card){ card = document.createElement('section'); card.id = 'qend'; card.className = 'card'; $('#work').appendChild(card);
    if (!qEnd.shown){ qEnd.shown = 1; confetti(); sfx('win'); } }
  card.innerHTML = `<div class="qe-av">${avHtml(AV || (lsGet(ME_KEY) || {}).av, 'qav big')}</div><h2>${stars === 3 ? 'Amazing!' : stars === 2 ? 'Well done!' : 'Good effort!'}</h2>`
    + `<div class="qe-stars">${'⭐'.repeat(stars)}<span class="dim">${'⭐'.repeat(3 - stars)}</span></div>`
    + `<div class="qe-st"><div><b>${ok}/${keys.length}</b><span>first try</span></div><div><b>🔥 ${S.qbest || 0}</b><span>best streak</span></div></div>`
    + `<p class="muted">${ok < keys.length ? 'Submit your homework now.' : 'All correct! Submit your homework.'}</p>`;
  bar.className = 'qbar right';
  bar.innerHTML = `<div class="qb-in"><div class="qb-msg">${avHtml(AV || (lsGet(ME_KEY) || {}).av, 'qav')}<b>🏁 All done!</b></div><button type="button" class="btn qb-btn" id="qSubmit">Submit ✔</button></div>`;
  setTimeout(() => card.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60);
}
function qSubmit(){
  if (S.phase !== 'work' || !qSteps().every(qStepDone)) return;
  stopAllAudio();
  const at = new Date().toISOString(), fin = gradeNow(), items = {};
  QS.forEach(q => { const a = (S.qa1 || {})[q.k] || { ans: ansText(q), v: null }; items[q.k] = { ans: a.ans, v: a.v, ok: !!(S.qok || {})[q.k] }; });
  const ks = Object.keys(items), score = ks.filter(k => items[k].ok).length;
  S.r1 = { at, leaves: S.leaves || 0, score, total: ks.length, items }; S.sid = makeSid(); S.quest = 1;
  if (fin.score > score){ // nghe lại sửa đúng thêm → lần 2 = bài cuối (câu đúng lần 1 giữ nguyên)
    ks.forEach(k => { if (items[k].ok) fin.items[k] = items[k]; });
    S.r2 = { at, leaves: S.leaves || 0, score: ks.filter(k => fin.items[k].ok).length, total: ks.length, items: fin.items }; S.retryAt = at;
  }
  S.phase = 'done'; save(); paintAll(); window.scrollTo({ top: 0, behavior: 'smooth' });
  send(); afterSubmit();
}
// gợi ý 💡 lúc đang chơi: câu sai đã hiện đáp án, hoặc câu nghe sai đang chờ nghe lại
function qHints(){
  if (!LESSON.quest || S.phase !== 'work') return;
  const by = {};
  QS.forEach(q => { const k = q.k, rev = S.qv && S.qv[k];
    const show = (rev && !isOk(q)) || (!rev && S.qok && S.qok[k] === false && (qLocked(k) || (S.qr && S.qr[k])));
    if (show && q.h){ const id = q.e.id + '-' + q.it.n; (by[id] = by[id] || []).push(q); } });
  Object.entries(by).forEach(([id, qs]) => { const f = $(`[data-fix="${id}"]`); if (!f) return;
    f.innerHTML = qs.map(q => `<div class="again">💡 ${toks(q.it.t).length > 1 && q.e.type !== 'text' ? `<b>(${q.ti + 1})</b> ` : ''}${q.h}</div>`).join(''); });
}
document.addEventListener('keydown', ev => { // Enter ngoài ô gõ → Continue / Try again / Check
  if (ev.key !== 'Enter' || ev.isComposing || !document.body.classList.contains('quest') || modalOpen()) return;
  if (ev.target.closest && ev.target.closest('input,textarea,button,a,summary')) return;
  const b = $('#qNext') || $('#qRedo') || $('#qCheck:not([disabled])') || $('#qSubmit'); if (b){ ev.preventDefault(); b.click(); }
});

/* ============ CHỐNG NỘP NHẦM + LINK LÀM LẠI CỦA CÔ ============ */
// Còn trống quá tỉ lệ này thì không cho nộp lần 1; làm chưa đủ số phút này thì chưa cho nộp.
const MAX_EMPTY = 0.25;
const MIN_MINUTES = 3;
// Link cho em làm lại 1 bài đã nộp: link bài đó + &lamlai=yumi-lamlai (mở trên đúng máy em đã làm).
// Mỗi mã chỉ dùng 1 lần trên mỗi máy; cần làm lại lần nữa thì thêm số: yumi-lamlai2, yumi-lamlai3…
const RESET_CODE = 'yumi-lamlai';
const modalOpen = () => { const m = $('#modal'); return !!m && !m.hidden; };
// Hộp xác nhận trên trang (thay confirm của trình duyệt). yes = nút phụ (Nộp), no = nút chính (Làm tiếp). Không có yes = chỉ thông báo.
function modal(msg, yes, no){
  if (!$('#modal')) document.body.insertAdjacentHTML('beforeend', '<div class="modal" id="modal" hidden><div class="mbox" role="dialog" aria-modal="true"><div class="mmsg" id="mMsg"></div><div class="mbtns"><button class="btn ghost" type="button" id="mYes"></button><button class="btn" type="button" id="mNo"></button></div></div></div>');
  return new Promise(res => {
    const m = $('#modal'), y = $('#mYes'), n = $('#mNo');
    $('#mMsg').innerHTML = msg;
    y.hidden = !yes; y.textContent = yes || ''; n.textContent = no;
    y.disabled = true; setTimeout(() => { y.disabled = false; }, 900); // chạm 2 lần liên tiếp không nộp được
    const done = v => { m.hidden = true; y.onclick = n.onclick = null; res(v); };
    y.onclick = () => done(true); n.onclick = () => done(false);
    m.hidden = false; n.focus();
  });
}
// Lần 1: chặn khi làm quá ít / quá nhanh, rồi hỏi lại
async function guard1(left, total){
  if (modalOpen()) return false;
  if (IS_TESTER) return S.phase === 'work'; // tester: nộp lúc nào cũng được
  if (left > total * MAX_EMPTY){
    sfx('bad');
    await modal(`📝 ${tease('empty', { x: total - left, n: total, e: left })}`, '', 'OK, I’ll keep going 😅');
    return false;
  }
  const mins = S.startedAt ? (Date.now() - new Date(S.startedAt)) / 60000 : MIN_MINUTES;
  if (mins < MIN_MINUTES){
    sfx('bad');
    await modal(`⏱️ ${tease('early', { m: Math.max(1, Math.floor(mins)), n: total, r: Math.ceil(MIN_MINUTES - mins) })}`, '', 'OK, I’ll check again 🧐');
    return false;
  }
  const go = await modal(left ? `You still have <b>${left}</b> unanswered.<br>Submit to your teacher?<small>Em còn ${left} câu chưa làm. Chắc chắn nộp bài?</small>`
    : 'Have you checked everything?<br>Submit to your teacher?<small>Em kiểm tra kĩ chưa? Nộp bài cho cô nhé?</small>', 'Submit', 'Keep working ✏️');
  return go && S.phase === 'work';
}
// Lần 2: phải sửa ít nhất 1 câu sai
async function guard2(){
  if (modalOpen()) return false;
  if (IS_TESTER) return S.phase === 'retry';
  const w = wrongKeys().length, c = fixedCount();
  if (!c){ sfx('bad'); await modal(`✏️ ${tease('nofix')}<small>Fix the wrong answers first. · Sửa các câu sai rồi mới nộp lần 2 nhé!</small>`, '', 'OK, I’ll fix them 😅'); return false; }
  const go = await modal(`You fixed <b>${c}/${w}</b>.<br>Submit again? Then you’ll see the answers.<small>Em đã sửa ${c}/${w} câu. Nộp lần 2? Nộp xong sẽ hiện đáp án, không sửa được nữa.</small>`, 'Submit again', 'Keep fixing ✏️');
  return go && S.phase === 'retry';
}
// ?lamlai=MÃ: xoá bài đã nộp (giữ tên, lớp) của bài đang mở. Trả về true nếu vừa xoá.
function applyRedo(key){
  let qp; try { qp = new URLSearchParams(location.search); } catch (e) { return false; }
  const tok = qp.get('lamlai'); if (tok === null) return false;
  qp.delete('lamlai');
  try { history.replaceState(null, '', location.pathname + (qp.toString() ? '?' + qp : '') + location.hash); } catch (e) {} // tải lại trang không xoá nữa
  if (!tok.startsWith(RESET_CODE) || !S.r1) return false;
  const UK = 'pet-lamlai-used', id = key + ':' + tok, got = lsGet(UK), used = Array.isArray(got) ? got : [];
  if (used.includes(id)) return false;
  used.push(id); lsSet(UK, used);
  S = Object.assign(blank(), { name: S.name, cls: S.cls, redo: (S.redo || 0) + 1 });
  save(); return true;
}
const redoTitle = () => S.redo ? ' – LÀM LẠI' + (S.redo > 1 ? ' lần ' + S.redo : '') : '';
const REDO_MSG = '<div class="okmsg">✅ Your teacher reopened this mission. Tap <b>Start</b> to begin!<small class="vsub">Cô đã cho em làm lại bài.</small></div>';

/* ============ NỘP BÀI ============ */
async function onSubmit(){
  if (REC){ alert('You are recording. Tap ⏹ Stop first.\n(Em đang ghi âm. Bấm ⏹ Stop trước nhé.)'); return; }
  if (S.phase === 'work'){
    const noRec = IS_TESTER ? [] : RECS.filter(sl => !S.rec[sl.qk]);
    let skipRec = null;
    if (noRec.length){
      if (modalOpen()) return;
      const why = await probeRec();
      if (!why){
        alert('Not recorded yet: ' + noRec.map(sl => sl.label).join('; ') + '.\nRecord all of them, then submit.\n(Phải ghi âm đủ mới nộp được nhé.)');
        const box = $('#sq-' + noRec[0].qk); if (box) box.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      const ok = await modal(`🎙 This device can’t record (${why === 'blocked' ? 'microphone blocked' : why === 'nomic' ? 'no microphone' : 'browser can’t record'}).<br>Submit without the ${noRec.length} recording${noRec.length > 1 ? 's' : ''}?`
        + `<small>Máy này không ghi âm được (${REC_FAIL_VI[why]}). Em vẫn nộp được, cô sẽ được báo là em chưa ghi âm.</small>`, 'Submit anyway', 'Cancel');
      if (!ok || S.phase !== 'work') return;
      skipRec = { why, list: noRec.map(sl => sl.label) };
    }
    const left = QS.filter(q => !answered(q)).length;
    stopAllAudio();
    if (!(await guard1(left, QS.length))) return;
    const g = gradeNow(), at = new Date().toISOString();
    S.r1 = { at, leaves: S.leaves || 0, score: g.score, total: g.total, items: g.items };
    if (skipRec) S.recSkip = skipRec;
    S.sid = makeSid();
    S.phase = g.score === g.total ? 'done' : 'review';
    save(); paintAll(); window.scrollTo({ top: 0, behavior: 'smooth' });
    send(); afterSubmit();
    return;
  }
  if (S.phase === 'retry'){
    if (!(await guard2())) return;
    const g = gradeNow();
    // câu đúng ở lần 1 giữ nguyên kết quả
    Object.keys(S.r1.items).forEach(k => { if (S.r1.items[k].ok) g.items[k] = S.r1.items[k]; });
    const ks = Object.keys(g.items);
    S.r2 = { at: new Date().toISOString(), leaves: S.leaves || 0, score: ks.filter(k => g.items[k].ok).length, total: ks.length, items: g.items };
    S.phase = 'done'; save(); paintAll(); window.scrollTo({ top: 0, behavior: 'smooth' });
    send(); afterSubmit();
  }
}

/* ============ GỬI BÀI ============ */
let sendState = null, sendErr = '';
function updateStatus(){
  const el = $('#sendStatus'); if (!el) return;
  const allSent = S.sent1 && (!S.r2 || S.sent2);
  const st = allSent && sendState !== 'sending' ? 'ok' : sendState;
  el.className = 'status ' + (st || '');
  if (st === 'ok') el.innerHTML = S.phase === 'retry' || S.phase === 'review' ? '' : '✅ Your teacher got your work!';
  else if (!st) el.innerHTML = '';
  else if (st === 'sending') el.innerHTML = '⏳ Sending…';
  else el.innerHTML = `⚠️ Not sent yet${sendErr ? ` (${esc(sendErr)})` : ''}. Check your internet, then tap: <button class="btn sm" type="button" id="resendBtn">Send again</button><small class="vsub">Chưa gửi được bài. Em kiểm tra mạng rồi bấm Send again.</small>`;
  const rb = $('#resendBtn'); if (rb) rb.onclick = send;
}
const secsBetween = (a, b) => a && b ? Math.max(0, Math.round((new Date(b) - new Date(a)) / 1000)) : null;

// Giống các trang BTVN khác: lần 1 gửi ngay; lần 2 gửi kèm kết quả lần 1 để mail so sánh 2 lần.
const makeSid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const base = () => ({ app: 'btvn', unit: 'PET', title: `PET ${LESSON.code} ${LESSON.title} – Week ${WEEK_NO}` + redoTitle(), name: S.name, cls: S.cls, sid: S.sid || '', redo: S.redo || 0 });
// withRec: mail lần 1 có thêm các dòng ghi âm (cô chấm, file đính kèm); mail lần 2 chỉ so sánh câu chấm điểm
function itemsOf(R, withRec){
  const out = [];
  LESSON.ex.forEach(e => {
    QS.filter(q => q.e === e).forEach(q => out.push({ sec: String(exNo(e)), n: q.label, q: qText(q), ans: R.items[q.k].ans, correct: correctText(q), ok: R.items[q.k].ok }));
    if (withRec) RECS.filter(sl => sl.e === e).forEach(sl => {
      const m = S.rec[sl.qk];
      out.push({ sec: String(exNo(e)), n: sl.kind === 'ra' ? '🎙' : 'Q' + (sl.j + 1),
        q: sl.kind === 'ra' ? 'Read aloud – đọc to các câu đã làm' : plain(e.prompts[sl.j].lead) + ' (nói về bản thân)',
        ans: m ? '🎙 ' + fmtSec(m.dur) : '(chưa ghi âm)', correct: 'cô chấm', ok: null });
    });
  });
  return out;
}
function sectionsOf(items, withRec){
  return LESSON.ex.filter(e => withRec || e.type !== 'speak').map(e => {
    const id = String(exNo(e)), its = items.filter(x => x.sec === id), graded = its.filter(x => x.ok !== null);
    const nRec = withRec ? RECS.filter(sl => sl.e === e).length : 0;
    return { id, title: `Exercise ${id} · ${plain(e.title)}${nRec ? ` (🎙 ${nRec} file ghi âm đính kèm)` : ''}`,
      score: graded.filter(x => x.ok).length, total: graded.length, pending: e.type === 'speak' };
  });
}
const blobToB64 = b => new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(',')[1] || ''); fr.onerror = () => rej(fr.error); fr.readAsDataURL(b); });
async function payload1(){
  const items = itemsOf(S.r1, true), audios = [];
  for (const sl of RECS){
    const m = S.rec[sl.qk], blob = m ? await loadRec(sl.qk) : null;
    if (blob) audios.push({ code: sl.code, label: sl.label, mime: m.mime, ext: m.ext, dur: m.dur, b64: await blobToB64(blob) });
  }
  // ✓/✗ (không chấm điểm): gửi kèm để cô xem
  const extras = LESSON.ex.filter(e => e.tick).map(e => {
    const rows = [];
    (e.examples || []).forEach((t, j) => rows.push([e.id + '-ex' + (j || ''), t]));
    itemsOfEx(e).forEach(it => rows.push([e.id + '-' + it.n, it.t]));
    const filled = t => plain(String(t).replace(TOK, m0 => { const tk = parseTok([...m0.matchAll(TOK)][0]); return tk.kind === 'gap' ? tk.alts[0] : tk.kind === 'ch' ? tk.opts[tk.correct[0]] : tk.sg; }));
    return { label: `Exercise ${exNo(e)} – ✓/✗ ${plain(e.title)}`,
      text: rows.map(([k, t]) => (S.tick[k] === 'y' ? '✓ ' : S.tick[k] === 'n' ? '✗ ' : '– ') + filled(t)).join('\n') };
  });
  if (S.recSkip) extras.unshift({ label: '⚠️ Chưa ghi âm – máy không ghi âm được',
    text: `Máy của em: ${REC_FAIL_VI[S.recSkip.why] || S.recSkip.why}. Em nộp thiếu ${S.recSkip.list.length} phần ghi âm:\n` + S.recSkip.list.map(x => '– ' + x).join('\n') });
  return Object.assign(base(), {
    attempt: 1, canRetry: S.quest ? !!S.r2 : S.r1.score < S.r1.total, // chế độ từng câu: không có bước sửa riêng
    startedAt: S.startedAt, submittedAt: S.r1.at, timeTakenSec: secsBetween(S.startedAt, S.r1.at), leaves: S.r1.leaves,
    score: S.r1.score, total: S.r1.total, sections: sectionsOf(items, true), items, extras, audios, wantsAudio: RECS.length > 0, audio: null,
  });
}
function payload2(){
  const items = itemsOf(S.r2), first = itemsOf(S.r1);
  return Object.assign(base(), {
    attempt: 2, startedAt: S.retryAt || S.r1.at, submittedAt: S.r2.at, timeTakenSec: secsBetween(S.retryAt || S.r1.at, S.r2.at), leaves: Math.max(0, S.r2.leaves - S.r1.leaves),
    score: S.r2.score, total: S.r2.total, sections: sectionsOf(items, false), items,
    first: { score: S.r1.score, total: S.r1.total, sections: sectionsOf(first, false), items: first,
      startedAt: S.startedAt, submittedAt: S.r1.at, timeTakenSec: secsBetween(S.startedAt, S.r1.at), leaves: S.r1.leaves },
  });
}
async function post(p){
  const tk = window.YumiAuth && YumiAuth.token(); if (tk) p.token = tk; // đã đăng nhập → máy chủ ghi đúng tên + tính XP
  const r = await fetch(SCRIPT_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(p) });
  const j = await r.json();
  if (!j.ok && j.auth && window.YumiAuth){ await YumiAuth.authFailed(YA_OPTS); return post(p); } // hết phiên → đăng nhập lại rồi gửi lại
  if (!j.ok) throw new Error(j.error || 'máy chủ báo lỗi');
}
let sending = false;
async function send(){
  if (sending || !S.r1) return;
  sending = true; sendState = 'sending'; sendErr = ''; updateStatus();
  try {
    for (;;){
      if (!S.sent1){ await post(await payload1()); S.sent1 = true; save(); continue; }
      if (S.r2 && !S.sent2){ await post(payload2()); S.sent2 = true; save(); continue; }
      break;
    }
    sendState = 'ok';
  } catch (err){ sendState = 'err'; sendErr = err && err.message ? err.message : String(err); }
  sending = false; updateStatus();
}

/* ============ ĐẾM SỐ LẦN RỜI TRANG ============ */
let away = false, muteAway = false;
function releaseAway(){ setTimeout(() => { muteAway = false; away = false; }, 800); }
const tracking = () => S && !!S.startedAt && (S.phase === 'work' || S.phase === 'retry') && $('#work') && !$('#work').hidden;
function goAway(){ if (muteAway || away || REC || !tracking()) return; away = true; S.leaves = (S.leaves || 0) + 1; save(); }
function comeBack(){
  if (document.hidden || !document.hasFocus()) return;
  const was = away; away = false;
  if (was && tracking() && (S.leaves || 0) > 5) toast(`🕵️ ${tease('away')} <small>(left the page ${S.leaves} times)</small>`, 7000); // câu chọc hiện lâu hơn (7 s)
}
document.addEventListener('visibilitychange', () => document.hidden ? goAway() : comeBack());
window.addEventListener('blur', goAway);
window.addEventListener('focus', comeBack);

/* ============ KHỞI ĐỘNG ============ */
/* ============ CHẶN TRÌNH DUYỆT TRONG ZALO ============ */
// Mở link ngay trong Zalo thì bài làm lưu trong Zalo, mở lại bằng trình duyệt khác sẽ mất → không cho làm,
// hướng dẫn mở bằng Chrome (Android) / Safari (iPhone). Cô xem thử màn này: thêm ?zalo vào link.
const IN_ZALO = /\bZalo/i.test(navigator.userAgent) || new URLSearchParams(location.search).has('zalo');
function zaloBlock(){
  const ios = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && 'ontouchend' in document);
  const br = ios ? 'Safari' : 'Chrome';
  $('#bar').hidden = true; $('#back').hidden = true;
  document.title = 'Mở bằng trình duyệt – PET Arena';
  $('#app').innerHTML = `<section class="card zalo">
    <div class="zic">🚫</div>
    <h2>Không làm bài trong Zalo nhé!</h2>
    <p>Làm bài ngay trong Zalo sẽ <b>không lưu được kết quả</b> (mở lại hoặc đổi máy là mất bài). Em mở link bằng <b>${br}</b> để làm nha.</p>
    <ol class="zsteps">
      <li>Nhấn vào nút <span class="zkey">⋯</span> (3 chấm) ở <b>góc trên bên phải</b> màn hình.</li>
      <li>Chọn <b>“Mở bằng trình duyệt”</b> (hoặc “Open in browser”).</li>
      <li>Chọn <b>${br}</b>${ios ? '' : ' (nếu máy hỏi chọn trình duyệt)'}. Lần sau luôn mở link bằng <b>${br}</b> trên <b>cùng một máy</b> để không mất bài.</li>
    </ol>
    <p class="muted small">Không thấy nút 3 chấm? Bấm <b>Sao chép link</b> rồi dán vào ${br}.</p>
    <button class="btn" type="button" id="zCopy">📋 Sao chép link</button> <span class="zok" id="zOk"></span>
  </section>`;
  $('#zCopy').onclick = async () => {
    const url = location.href.replace(/([?&])zalo(=[^&]*)?(&|$)/, (m, a, b, c) => c ? a : '').replace(/[?&]$/, '');
    let ok = false;
    try { await navigator.clipboard.writeText(url); ok = true; } catch (e) {
      const t = document.createElement('textarea'); t.value = url; document.body.appendChild(t); t.select();
      try { ok = document.execCommand('copy'); } catch (e2) {} t.remove();
    }
    $('#zOk').textContent = ok ? '✅ Đã chép! Mở ' + br + ' và dán vào ô địa chỉ.' : url;
  };
}

/* 👁 tester (cô 30/12): thấy mọi câu từ đầu đến cuối, không từng câu, không khoá, có nút Show answers (/tester.js) */
function testerBoot(){
  const m = YA && YA.me(); if (!m || !TESTERS_OPEN_ALL.includes(String(m.user || '').toLowerCase())) return false;
  if (!IS_TESTER && !sessionStorage.getItem('t-reload')){ sessionStorage.setItem('t-reload', '1'); location.reload(); return true; } // vừa đăng nhập: nạp lại để mở hết tuần
  setTimeout(() => { const s = document.createElement('script'); s.src = '/tester.js?v=1'; document.body.appendChild(s); }, 0);
  return false;
}
function boot(){
  if (SUA !== null && LESSON && !VMODE) return suaBoot();
  if (YA && !YA.me()){ YA.require(YA_OPTS).then(() => { yaSync(); boot(); }); return; } // bắt đăng nhập trước
  yaSync(); if (testerBoot()) return;
  if (VMODE) return vocabBoot(); // nhiệm vụ từ vựng (vocab.js)
  if (!LESSON){
    $('#bar').hidden = true;
    if (WEEK_NO) { $('#app').innerHTML = '<div class="card">🔒 This mission is locked. <a href="./">← Back to Lobby</a><small class="vsub">Mission này chưa mở.</small></div>'; return; }
    renderHome(); return;
  }
  $('#back').hidden = false;
  S = Object.assign(blank(), lsGet(storeKey(WEEK_NO)) || {});
  const redone = applyRedo(storeKey(WEEK_NO)); // mở link làm lại của cô
  buildLesson();
  $('#submitBtn').addEventListener('click', onSubmit);
  if (S.startedAt && S.name) showWork();
  else if (YA && YA.me() && yaChar()){ // đã đăng nhập + có nhân vật: bỏ màn START, vào thẳng bài
    onStart();
    if (redone) toast('✅ Your teacher reopened this mission.<small>Cô đã cho em làm lại bài.</small>');
  } else if (redone) $('#startErr').insertAdjacentHTML('beforebegin', REDO_MSG);
  paintAll();
  if (S.r1 && (!S.sent1 || (S.r2 && !S.sent2))) send(); // lần trước chưa gửi được → gửi lại
}
(function start(){
  initArena(); // gắn nút âm thanh 1 lần (boot() chạy lại sau khi đăng nhập)
  if (IN_ZALO){ zaloBlock(); return; }
  boot();
})();
