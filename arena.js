/* =====================================================================
   PET ARENA – lớp game (phong cách rank / esports cho học sinh ~16 tuổi)
   Âm thanh, pháo hoa, XP + Rank, sảnh chính (lobby), thành tựu, Word Rush,
   avatar, câu chọc / khen của cô.
   Nạp TRƯỚC app.js. Các hàm ở đây chỉ được GỌI sau khi app.js đã chạy
   (dùng chung $, lsGet, LESSONS, VOCAB, S, say… của app.js).
   ===================================================================== */
const SND_KEY = 'pet-sound', BADGE_KEY = 'pet-badges', RUSH_KEY = 'pet-rush', RANK_KEY = 'pet-rank', TEASE_KEY = 'pet-tease';

/* ---------- Âm thanh (WebAudio, không cần file) ---------- */
let AC = null;
const soundOn = () => lsGet(SND_KEY) !== false;
const TUNES = {
  tick: [[1046, .04]], pop: [[740, .05], [1110, .06]], ok: [[587, .07], [880, .07], [1175, .12]],
  bad: [[180, .18]], win: [[523, .09], [659, .09], [784, .09], [1047, .3]],
  badge: [[784, .08], [988, .08], [1175, .08], [1568, .3]], rank: [[392, .1], [523, .1], [659, .1], [784, .1], [1047, .4]],
};
function sfx(kind){
  if (!soundOn() || !TUNES[kind]) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === 'suspended') AC.resume();
    let t = AC.currentTime + .01;
    TUNES[kind].forEach(([f, d]) => {
      const o = AC.createOscillator(), g = AC.createGain();
      o.type = kind === 'bad' ? 'square' : kind === 'tick' ? 'sine' : 'sawtooth'; o.frequency.value = f;
      const vol = kind === 'bad' ? .04 : kind === 'tick' ? .06 : .07;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .01);
      g.gain.exponentialRampToValueAtTime(.0001, t + d);
      o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d + .03); t += d * .9;
    });
  } catch (e) {}
}
function paintSnd(){
  const b = $('#sndBtn'); if (!b) return;
  b.textContent = soundOn() ? '🔊' : '🔇';
  b.title = soundOn() ? 'Sound off' : 'Sound on';
}
function initArena(){
  const b = $('#sndBtn');
  if (b){ b.addEventListener('click', () => { lsSet(SND_KEY, !soundOn()); paintSnd(); sfx('tick'); }); paintSnd(); }
}

/* ---------- Pháo hoa ---------- */
function confetti(n){
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  n = reduce ? 30 : (n || 140);
  const box = document.createElement('div'); box.className = 'confetti';
  const C = ['#22d3ee', '#e94bff', '#a3ff3c', '#ffd23f', '#ff4d6d', '#6fb6ff'];
  for (let i = 0; i < n; i++){
    const p = document.createElement('i');
    p.style.left = Math.random() * 100 + 'vw'; p.style.background = C[i % C.length];
    p.style.animationDelay = Math.random() * .7 + 's'; p.style.animationDuration = 2.2 + Math.random() * 1.8 + 's';
    p.style.setProperty('--dx', Math.round(Math.random() * 200 - 100) + 'px'); p.style.setProperty('--r', Math.round(Math.random() * 900) + 'deg');
    if (i % 4 === 0) p.style.width = '4px';
    box.appendChild(p);
  }
  document.body.appendChild(box); setTimeout(() => box.remove(), 5000);
}
// dòng nhắc nhỏ ở cuối màn hình, tự tắt, không chặn bấm. Nhiều dòng → xếp hàng hiện lần lượt (không bao giờ chồng nhau)
const TOASTQ = [];
function toast(html, ms = 2800){
  TOASTQ.push([html, ms]);
  if (TOASTQ.length === 1) toastNext();
}
function toastNext(){
  let t = $('#toast');
  if (!t){ document.body.insertAdjacentHTML('beforeend', '<div class="toast" id="toast" role="status" hidden></div>'); t = $('#toast'); }
  const [html, ms] = TOASTQ[0];
  t.innerHTML = html; t.hidden = false; t.classList.remove('show'); void t.offsetWidth; t.classList.add('show');
  setTimeout(() => { t.hidden = true; TOASTQ.shift(); if (TOASTQ.length) setTimeout(toastNext, 250); }, ms);
}

/* ---------- Hình vẽ bằng ChatGPT (img/ai/<tên>.webp). Chưa có file → dùng giao diện cũ (emoji / CSS) ---------- */
const AI = 'img/ai/';
// <img> có dự phòng: lỗi tải → thay bằng chữ / emoji trong data-fb (rỗng = bỏ hình)
const aiImg = (name, cls, fb = '') => `<img class="${cls}" src="${AI}${name}.webp" alt="" data-fb="${esc(fb)}" onerror="imgFail(this)">`;
function imgFail(el){
  const fb = el.dataset.fb, box = el.closest('[data-hide-on-fail]');
  if (box){ box.remove(); return; }
  if (fb) el.replaceWith(Object.assign(document.createElement('span'), { className: el.className + ' fb', textContent: fb }));
  else el.remove();
}

/* ---------- Avatar: hình vẽ sẵn, emoji hoặc ảnh trong máy (chỉ lưu trên máy em, không gửi đi) ---------- */
const PIC_AVATARS = Array.from({ length: 16 }, (_, i) => 'pic:' + (i + 1)); // img/ai/av-1…16.webp
const AVATARS = ['🦊', '🐺', '🦅', '🐉', '🦈', '🐯', '🦁', '🐼', '🦉', '👾', '🤖', '🥷', '😎', '🎮', '🎧', '⚡', '🔥', '🌙', '🛸', '🏀'];
let AV = '';
const avHtml = (av, c = 'av') => av === 'char' && window.YumiAvatar && window.YumiAuth && YumiAuth.me() && /^teen:\{/.test(YumiAuth.me().avatar || '')
    ? `<span class="${c} avchar">${YumiAvatar.html(YumiAuth.me().avatar, { crop: 'head' })}</span>` // nhân vật tủ đồ
  : /^data:image\//.test(av || '') ? `<img class="${c}" src="${av}" alt="">`
  : /^pic:\d+$/.test(av || '') ? aiImg('av-' + av.slice(4), c, '🎮')
  : `<span class="${c}">${esc(av || '🎮')}</span>`;
// ảnh trong máy → cắt vuông, thu nhỏ 160px
function loadAvatarFile(f, done){
  if (!f || !/^image\//.test(f.type)) return;
  const r = new FileReader();
  r.onload = () => { const im = new Image(); im.onload = () => {
    const s = Math.min(im.width, im.height), c = document.createElement('canvas'); c.width = c.height = 160;
    c.getContext('2d').drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, 160, 160);
    done(c.toDataURL('image/jpeg', 0.82)); }; im.src = r.result; };
  r.readAsDataURL(f);
}
const avPickerHtml = () => `<div class="field"><label>Choose your avatar</label>
  <div class="avrow"><div id="avPrev" class="avprev"></div><div class="avpick" id="avPick">${PIC_AVATARS.map(x => `<button type="button" class="avb pic" data-av="${x}" data-hide-on-fail>${aiImg('av-' + x.slice(4), 'avimg')}</button>`).join('')}${AVATARS.map(x => `<button type="button" class="avb" data-av="${x}">${x}</button>`).join('')}<button type="button" class="avb avup" id="avUp" title="Ảnh trong máy">📷</button><input type="file" id="avFile" accept="image/*" hidden></div></div>
  <div class="muted small">📷 = chọn ảnh trong máy của em (ảnh chỉ lưu trên máy này)</div></div>`;
function paintAvPick(){
  $$('#avPick .avb[data-av]').forEach(b => b.classList.toggle('on', b.dataset.av === AV));
  const up = $('#avUp'); if (up){ up.classList.toggle('on', /^data:/.test(AV)); up.innerHTML = /^data:/.test(AV) ? avHtml(AV, 'avimg') : '📷'; }
  const pv = $('#avPrev'); if (pv) pv.innerHTML = avHtml(AV, 'av big');
}
function bindAvPicker(me){
  AV = me.av || AVATARS[Math.floor(Math.random() * AVATARS.length)]; paintAvPick();
  $('#avPick').addEventListener('click', ev => { const b = ev.target.closest('.avb'); if (!b) return;
    if (b.id === 'avUp'){ $('#avFile').click(); return; } AV = b.dataset.av; paintAvPick(); sfx('tick'); });
  $('#avFile').addEventListener('change', ev => loadAvatarFile(ev.target.files[0], d => { AV = d; paintAvPick(); }));
}

/* ---------- XP + Rank ---------- */
// XP 1 mission (chỉ tính khi đã xong): độ chính xác lần 1 (tối đa 100) + sửa đúng ở lần 2 (tối đa 50, theo tỉ lệ)
// + 20 nếu không rời trang lần nào + 50 nếu đúng hết ngay lần 1. Word Rush: 2 XP/câu đúng (3 lượt đầu mỗi ngày).
function missionXP(s){
  const z = { total: 0, acc: 0, fix: 0, focus: 0, flawless: 0 };
  if (!s || s.phase !== 'done' || !s.r1) return z;
  const r1 = s.r1;
  z.acc = r1.total ? Math.round(r1.score / r1.total * 100) : 100;
  // sửa đúng ở lần 2: theo tỉ lệ số câu, tối đa +50 (luôn thấp hơn đúng ngay từ đầu, để không ai cố tình làm ẩu lần 1)
  if (s.r2 && r1.total) z.fix = Math.round(Object.keys(r1.items || {}).filter(k => !r1.items[k].ok && s.r2.items[k] && s.r2.items[k].ok).length / r1.total * 50);
  if (!((s.r2 || r1).leaves)) z.focus = 20;
  if (r1.total && r1.score === r1.total) z.flawless = 50;
  z.total = z.acc + z.fix + z.focus + z.flawless;
  return z;
}
const RANKS = [
  { n: 'Bronze', x: 0, c: '#d08a4c' }, { n: 'Silver', x: 200, c: '#c3cddc' }, { n: 'Gold', x: 450, c: '#ffd23f' },
  { n: 'Platinum', x: 800, c: '#3ee0c8' }, { n: 'Diamond', x: 1250, c: '#6fb6ff' }, { n: 'Master', x: 1800, c: '#c86bff' },
  { n: 'Legend', x: 2500, c: '#ff4d8b' },
];
const ROMAN = ['III', 'II', 'I'];
function rankOf(xp){
  let i = 0; while (i < RANKS.length - 1 && xp >= RANKS[i + 1].x) i++;
  const R = RANKS[i], N = RANKS[i + 1];
  if (!N) return { i, tier: i * 3, name: R.n, div: '', label: R.n, c: R.c, next: null, pct: 100 };
  const span = (N.x - R.x) / 3, d = Math.min(2, Math.floor((xp - R.x) / span));
  return { i, tier: i * 3 + d, name: R.n, div: ROMAN[d], label: R.n + ' ' + ROMAN[d], c: R.c, next: N, pct: Math.round((xp - R.x) / (N.x - R.x) * 100) };
}
// huy hiệu hạng: hình img/ai/rank-1…7.webp (chưa có → khiên lục giác bằng CSS); bậc III/II/I in đè lên
const emblem = (rk, big) => `<div class="emb${big ? ' big' : ''}" style="--rc:${rk.c}">${aiImg('rank-' + (rk.i + 1), 'embi')}<b>${rk.div || '★'}</b></div>`;

/* ---------- Số liệu tổng ---------- */
function gameData(){
  const weeks = Object.keys(LESSONS).map(Number).filter(w => w <= OPEN_WEEK).sort((a, b) => a - b);
  // mỗi tuần: mission Grammar + (nếu có) mission Vocab (vocab.js)
  const states = [];
  weeks.forEach(w => {
    states.push({ w, L: LESSONS[w], s: lsGet(storeKey(w)) || {} });
    if (typeof VOCAB_LESSONS !== 'undefined' && VOCAB_LESSONS[w]) states.push({ w, L: vocabAsLesson(w), s: vocabState(w), vocab: true });
  });
  const rush = Object.assign({ plays: 0, best: 0, xp: 0, days: {} }, lsGet(RUSH_KEY) || {});
  const done = states.filter(x => x.s.phase === 'done');
  const pool = [];
  done.forEach(x => (x.L.newWords || []).forEach(k => { if (VOCAB[k] && !pool.includes(k)) pool.push(k); }));
  const accs = done.map(x => x.s.r1 && x.s.r1.total ? x.s.r1.score / x.s.r1.total : 1);
  // chuỗi tuần: 1 tuần tính là xong khi xong hết các mission của tuần đó
  const wdone = weeks.map(w => states.filter(x => x.w === w).every(x => x.s.phase === 'done'));
  let run = 0, maxStreak = 0;
  wdone.forEach(ok => { run = ok ? run + 1 : 0; maxStreak = Math.max(maxStreak, run); });
  // chuỗi hiện tại: đếm lùi từ tuần mới nhất (tuần đang mở chưa làm thì chưa tính là đứt)
  let streak = 0;
  for (let i = wdone.length - 1; i >= 0; i--){
    if (wdone[i]) streak++;
    else if (i === wdone.length - 1) continue;
    else break;
  }
  const missionsXP = done.reduce((a, x) => a + missionXP(x.s).total, 0);
  const xp = missionsXP + (rush.xp || 0) + (typeof battleXP === 'function' ? battleXP() : 0); // + thắng boss lần đầu
  return { weeks, states, done, rush, pool, words: pool.length, xp, rank: rankOf(xp), streak, maxStreak,
    acc: accs.length ? Math.round(accs.reduce((a, b) => a + b, 0) / accs.length * 100) : 0 };
}

/* ---------- Thành tựu ---------- */
// d = mô tả ngắn tiếng Anh
const BADGES = [
  { id: 'first', icon: '🎯', name: 'First Clear', d: 'Finish your first mission', test: d => d.done.length >= 1 },
  { id: 'flawless', icon: '💎', name: 'Flawless', d: 'All correct on try 1', test: d => d.done.some(x => x.s.r1 && x.s.r1.total && x.s.r1.score === x.s.r1.total) },
  { id: 'comeback', icon: '🔁', name: 'Comeback', d: 'Fix every mistake on try 2', test: d => d.done.some(x => x.s.r2 && x.s.r2.score === x.s.r2.total) },
  { id: 'locked', icon: '🎧', name: 'Locked In', d: 'Finish without leaving the page', test: d => d.done.some(x => !((x.s.r2 || x.s.r1 || {}).leaves)) },
  { id: 'fire', icon: '🔥', name: 'On Fire', d: '3 weeks in a row', test: d => d.maxStreak >= 3 },
  { id: 'rush', icon: '⚡', name: 'Word Rush 10/10', d: '10/10 in Word Rush', test: d => d.rush.best >= 10 },
  { id: 'vocab', icon: '📚', name: 'Vocab Hoarder', d: 'Learn 50 new words', test: d => d.words >= 50 },
  { id: 'gold', icon: '🥇', name: 'Gold Rank', d: 'Reach Gold rank', test: d => d.rank.i >= 2 },
];
const earnedBadges = d => BADGES.filter(b => b.test(d)).map(b => b.id);
// hình huy chương img/ai/badge-1…8.webp theo thứ tự BADGES (chưa có → emoji)
const badgeIcon = b => aiImg('badge-' + (BADGES.indexOf(b) + 1), 'bimg', b.icon);
const coachImg = () => aiImg('coach', 'coach');
// Thành tựu ở Lobby: gập thành 1 dòng "🏅 Achievements 2/8 ▸", mở ra là lưới icon nhỏ
function badgesHtml(d){
  const got = earnedBadges(d);
  return `<details class="card ach"><summary class="sech">🏅 Achievements <span class="cnt">${got.length}/${BADGES.length}</span><span class="chev">▸</span></summary>
    <div class="bgrid">${BADGES.map(b => { const on = got.includes(b.id);
      return `<div class="bdg${on ? ' on' : ''}"><span class="bic">${badgeIcon(b)}${on ? '' : '<i class="blk">🔒</i>'}</span><b>${b.name}</b><small>${b.d}</small></div>`; }).join('')}</div></details>`;
}
// Thành tựu mới / lên hạng → toast nhỏ (không popup chắn màn hình, không che điểm). Gọi cả hai, toast tự xếp hàng.
function checkBadges(){
  const d = gameData(), got = earnedBadges(d), seen = lsGet(BADGE_KEY) || [];
  const fresh = got.filter(id => !seen.includes(id));
  if (!fresh.length) return false;
  lsSet(BADGE_KEY, seen.concat(fresh));
  fresh.forEach(id => { const b = BADGES.find(x => x.id === id); toast(`🏅 Achievement: <b>${b.name}</b><small>${b.d}</small>`); });
  sfx('badge'); return true;
}
function checkRank(){
  const d = gameData(), last = lsGet(RANK_KEY);
  if (last === null || last === undefined){ lsSet(RANK_KEY, d.rank.tier); if (d.rank.tier === 0) return false; }
  else if (d.rank.tier <= last){ if (d.rank.tier < last) lsSet(RANK_KEY, d.rank.tier); return false; }
  lsSet(RANK_KEY, d.rank.tier);
  toast(`⬆️ RANK UP · <b style="color:${d.rank.c}">${d.rank.label}</b><small>${d.xp} XP${d.rank.next ? ` · ${d.rank.next.x - d.xp} XP to ${d.rank.next.n}` : ' · top rank!'}</small>`);
  sfx('rank'); return true;
}
const checkRewards = () => { checkRank(); checkBadges(); };

/* ---------- Sảnh chính (trang chủ) ---------- */
const two = n => String(n).padStart(2, '0');
function lobbyHtml(){
  const d = gameData(), me = lsGet(ME_KEY) || {}, rk = d.rank;
  const first = (typeof YA !== 'undefined' && YA && YA.me()) ? YA.me().name : String(me.name || '').trim().split(/\s+/).pop(); // đăng nhập → nguyên nickname
  const tw = thisWeek(d);
  // thẻ chào gọn 1 dòng + 1 nút TO "This week" (bài tập lên đầu); nút Ranking / Wardrobe do yaHome() gắn thêm bên dưới
  return `<section class="card player">
      <div class="pl-line">
        <div class="pl-av">${avHtml(me.av, 'av')}</div>
        <div class="pl-id"><h2>Hi ${first ? esc(first) : 'there'}! 👋</h2>
          <div class="pl-sub"><b style="color:${rk.c}">${rk.label}</b> · ${d.xp} XP${d.streak ? ` · 🔥 ${d.streak}` : ''}</div></div>
        <div class="pl-rank">${emblem(rk)}</div>
      </div>
      ${tw ? `<a class="btn tw${tw.done ? ' done' : ''}" id="twBtn" href="${tw.href}">${tw.label}<small>${esc(tw.sub)}</small></a>` : ''}
    </section>
    ${mapHtml(d)}
    ${rushCard(d)}
    ${badgesHtml(d)}`;
}
// Mission của TUẦN ĐANG MỞ (tuần mới nhất đã mở theo ngày), không phải tuần cũ nhất chưa xong.
// Trong tuần: Grammar trước rồi Vocab. Xong hết → "This week done – Review".
function thisWeek(d){
  const ws = d.states.filter(x => x.w === OPEN_WEEK); if (!ws.length) return null;
  const href = x => `?w=${x.w}${x.vocab ? '&m=vocab' : ''}`;
  const name = x => `Mission ${two(x.w)} · ${x.vocab ? 'Vocab' : x.L.code} · ${x.L.title}`;
  const x = ws.find(y => y.s.phase !== 'done');
  if (!x) return { href: href(ws[0]), label: '✅ This week done – Review', sub: name(ws[0]), done: true };
  const label = x.s.phase === 'retry' || x.s.phase === 'review' ? '✏️ This week: fix your mistakes' : x.s.startedAt ? '▶ This week: continue' : '▶ This week';
  return { href: href(x), label, sub: name(x) };
}
function afterHome(){
  drawMap(); setTimeout(drawMap, 300); // vẽ lại khi chữ / hình đã hiện
  const b = $('#rushBtn'); if (b) b.onclick = () => { sfx('tick'); startRush(); };
  const o = $('#mapOld'); if (o) o.onclick = () => { const m = $('#map'), on = m.classList.toggle('showold'); o.textContent = on ? 'Hide ▴' : o.dataset.t; drawMap(); };
  if (typeof afterHomeBattle === 'function') afterHomeBattle();
  setTimeout(checkRewards, 500);
}

/* ---------- Bản đồ season (giống B2 First) ----------
   Mỗi mission = 1 chặng, cũ ở trên → mới ở dưới (trong 1 tuần: Grammar rồi Vocab). Chặng chưa xong đầu tiên sáng lên + avatar đứng cạnh.
   Boss đã mở chen sau tuần B.after; Boss kế tiếp (khoá) hiện trước đích. Đích = kỳ thi PET. */
const MAP_XS = [50, 72, 50, 28];
function mapHtml(d){
  const me = lsGet(ME_KEY) || {};
  const list = d.states.slice().sort((x, y) => x.w - y.w || (x.vocab ? 1 : 0) - (y.vocab ? 1 : 0));
  // chặng sáng + avatar = mission chưa xong của TUẦN ĐANG MỞ (tuần cũ chưa làm chỉ có nhãn "Missed", vẫn bấm vào làm được)
  const curWeek = list.filter(x => x.w === OPEN_WEEK);
  const cur = curWeek.find(x => x.s.phase !== 'done') || null, here = cur || curWeek[curWeek.length - 1] || list[list.length - 1];
  const rows = list.map(x => ({ x, old: x.w < OPEN_WEEK && x.s.phase === 'done' })); // chặng cũ đã xong: gập lại
  const nOld = rows.filter(r => r.old).length;
  if (LESSONS[OPEN_WEEK + 1]) rows.push({ lock: OPEN_WEEK + 1 });
  if (typeof BOSSES !== 'undefined'){
    const bst = batState().boss || {}; let nextShown = false;
    BOSSES.forEach(B => {
      const row = { boss: B, open: bossOpen(B), rec: bst[B.id] || null };
      if (row.open){ let at = rows.length; rows.forEach((r, i) => { if (r.x && r.x.w <= B.after) at = i + 1; }); rows.splice(at, 0, row); }
      else if (!nextShown){ nextShown = true; rows.push(row); }
    });
  }
  rows.push({ exam: true });
  const node = (img, alt, go = '') => `<span class="node"><img src="img/ui/${img}.webp" alt="${alt}" onerror="this.replaceWith(document.createTextNode(this.alt))">${go}</span>`;
  const oldT = `✓ ${nOld} earlier stage${nOld === 1 ? '' : 's'} ▾`;
  return `<h2 class="sech">🗺️ Season map${nOld ? `<button class="linkbtn mold" type="button" id="mapOld" data-t="${oldT}">${oldT}</button>` : ''}</h2><section class="map" id="map"><svg class="mpath" id="mpath" aria-hidden="true"></svg>
    ${rows.map((r, i) => {
      const X = MAP_XS[i % MAP_XS.length];
      if (r.exam) return `<div class="mrow"><div class="st lock exam" style="left:${X}%">${node('node-4', '🎓')}<span class="slab"><b>FINAL BOSS</b><span>B1 Preliminary exam 🎓</span></span></div></div>`;
      if (r.boss){
        const B = r.boss, n = BOSSES.indexOf(B) + 1, win = r.rec && r.rec.win, bad = bossPool(B).wrong.length, s = bad === 1 ? '' : 's';
        const sub = !r.open ? `Opens after week ${B.after}${bad ? ` · ${bad} mistake${s} collected 👀` : ''}`
          : win ? '✔ Defeated' : r.rec ? 'Try again! ⚔️' : bad ? `${bad} mistake${s} want revenge ⚔️` : 'Ready to fight ⚔️';
        const sst = r.rec ? `<span class="sst">Best ${r.rec.best}/${r.rec.total || BOSS_N}</span>` : r.open ? `<span class="sst new">First win +${BOSS_XP} XP</span>` : '';
        const inner = `${node(B.img, '👹', r.open && !win ? '<em class="go">⚔️ FIGHT</em>' : '')}<span class="slab"><b>BOSS ${n} · ${esc(B.name)}</b><span>${sub}</span>${sst}</span>`;
        return r.open ? `<div class="mrow"><a class="st boss${win ? ' done' : ' cur'}" style="left:${X}%" href="#" data-boss="${B.id}">${inner}</a></div>`
          : `<div class="mrow"><div class="st boss lock" style="left:${X}%">${inner}</div></div>`;
      }
      if (r.lock) return `<div class="mrow"><div class="st lock" style="left:${X}%">${node('node-3', '🔒')}<span class="slab"><b>STAGE ${two(r.lock)}</b><span>Unlocks next week</span></span></div></div>`;
      const { w, L, s, vocab } = r.x, res = s.r2 || s.r1, isCur = cur === r.x;
      const tag = s.phase === 'done' ? `<span class="sst">${starRow(starsOf(s))}${res ? ' ' + res.score + '/' + res.total : ''} · +${missionXP(s).total} XP</span>`
        : s.phase === 'retry' || s.phase === 'review' ? '<span class="sst warn">✏️ Fix your mistakes</span>'
        : s.startedAt ? '<span class="sst">⏳ In progress</span>' : w < OPEN_WEEK ? '<span class="sst miss">Missed</span>' : '<span class="sst new">🆕 New</span>';
      const go = !isCur ? '' : s.phase === 'retry' || s.phase === 'review' ? 'FIX ✏️' : s.startedAt ? 'CONTINUE ▶' : 'PLAY ▶';
      return `<div class="mrow${r.old ? ' old' : ''}"><a class="st${vocab ? ' vocab' : ''}${s.phase === 'done' ? ' done' : ''}${isCur ? ' cur' : ''}" style="left:${X}%" href="?w=${w}${vocab ? '&m=vocab' : ''}">
        ${here === r.x ? `<span class="me">${avHtml(me.av, 'av')}</span>` : ''}
        ${node(vocab ? 'node-2' : 'node-1', vocab ? '📒' : '⚡', go ? `<em class="go">${go}</em>` : '')}
        <span class="slab"><b>STAGE ${two(w)} · ${vocab ? 'VOCAB' : 'GRAMMAR'}</b><span>${esc(L.title)}</span><small class="scode">${esc(L.code)}${w === OPEN_WEEK ? ' · <i>THIS WEEK</i>' : ''}</small>${tag}</span></a></div>`;
    }).join('')}</section>`;
}
// vẽ đường nối các chặng (sau khi Lobby đã hiện); đoạn đã đi qua sáng màu
function drawMap(){
  const m = $('#map'), svg = $('#mpath'); if (!m || !svg) return;
  const mr = m.getBoundingClientRect();
  const pts = $$('#map .node').filter(n => n.offsetParent).map(n => { /* bỏ chặng đang gập */ const r = n.getBoundingClientRect(); return [r.left - mr.left + r.width / 2, r.top - mr.top + r.height / 2]; });
  svg.setAttribute('width', mr.width); svg.setAttribute('height', mr.height); svg.setAttribute('viewBox', `0 0 ${mr.width} ${mr.height}`);
  const path = ps => ps.map((p, i) => { if (!i) return `M${p[0]},${p[1]}`; const q = ps[i - 1], my = (q[1] + p[1]) / 2; return ` C${q[0]},${my} ${p[0]},${my} ${p[0]},${p[1]}`; }).join('');
  const all = $$('#map .st').filter(x => x.offsetParent), firstOpen = all.findIndex(x => !x.classList.contains('done'));
  const doneN = firstOpen < 0 ? all.length - 1 : firstOpen; // đường sáng chạy tới chặng đang làm
  svg.innerHTML = `<path d="${path(pts)}" class="pth"/>${doneN ? `<path d="${path(pts.slice(0, doneN + 1))}" class="pth done"/>` : ''}`;
}
window.addEventListener('resize', () => { if (document.body.classList.contains('home')) drawMap(); });

/* ---------- Word Rush: 10 từ / 60 giây ---------- */
function rushCard(d){
  if (d.pool.length < 4) return ''; // còn khoá → ẩn hẳn
  return `<section class="card rush"><div class="rush-ic">${aiImg('word-rush', 'rimg', '⚡')}</div>
    <div class="rush-t"><b>WORD RUSH</b><span>${Math.min(10, d.pool.length)} words · 60 seconds · +2 XP per correct answer</span>
    ${d.rush.plays ? `<small>Best ${d.rush.best}/10 · Played ${d.rush.plays}×</small>` : ''}</div>
    <button class="btn" id="rushBtn" type="button">PLAY ▶</button></section>`;
}
const todayStr = () => new Date().toLocaleDateString('en-CA');
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const viShort = v => (v.vi.replace(/\s*\([^)]*\)/g, '').trim() || v.vi);
function startRush(){
  const d = gameData(); if (d.pool.length < 4) return;
  const keys = shuffle(d.pool).slice(0, 10);
  const others = shuffle(Object.keys(VOCAB).filter(k => !keys.includes(k)));
  const Q = keys.map((k, i) => {
    const mode = i % 2 ? 'vi' : 'en';
    const wrong = shuffle(d.pool.filter(x => x !== k)).concat(others).filter(x => viShort(VOCAB[x]) !== viShort(VOCAB[k]) && VOCAB[x].w !== VOCAB[k].w);
    return { k, mode, opts: shuffle([k].concat(wrong.slice(0, 3))) };
  });
  const G = { i: 0, score: 0, left: 60, lock: false, timer: null, over: false };
  const ov = document.createElement('div'); ov.className = 'fxov game';
  ov.innerHTML = `<div class="gcard"><div class="ghead"><b>⚡ WORD RUSH</b><span class="gsc" id="gSc">0</span><button class="gx" type="button" aria-label="Close">✕</button></div>
    <div class="gtime"><i id="gT"></i></div><div id="gBody"></div></div>`;
  document.body.appendChild(ov);
  const body = ov.querySelector('#gBody');
  const onKey = ev => { if (ev.key === 'Escape') close(); };
  const close = () => { clearInterval(G.timer); ov.remove(); document.removeEventListener('keydown', onKey); renderHome(); };
  document.addEventListener('keydown', onKey);
  ov.querySelector('.gx').onclick = close;
  function show(){
    const q = Q[G.i], v = VOCAB[q.k];
    body.innerHTML = `<div class="gno">${G.i + 1} / ${Q.length}</div>
      ${q.mode === 'en' ? `<div class="gq"><button class="gsay" type="button" aria-label="Listen">🔊</button> ${esc(v.w)}</div><div class="gh">What does it mean?</div>`
        : `<div class="gq vi">${esc(viShort(v))}</div><div class="gh">Which English word?</div>`}
      <div class="gopts">${q.opts.map(o => `<button class="gopt" type="button" disabled data-k="${esc(o)}">${esc(q.mode === 'en' ? viShort(VOCAB[o]) : VOCAB[o].w)}</button>`).join('')}</div>`;
    if (q.mode === 'en') say(v.w);
    const s = body.querySelector('.gsay'); if (s) s.onclick = () => say(v.w);
    G.lock = false;
    setTimeout(() => body.querySelectorAll('.gopt').forEach(b => { b.disabled = false; }), 300);
  }
  body.addEventListener('click', ev => {
    const b = ev.target.closest('.gopt'); if (!b || G.lock) return;
    G.lock = true;
    const q = Q[G.i], right = b.dataset.k === q.k;
    body.querySelectorAll('.gopt').forEach(x => { if (x.dataset.k === q.k) x.classList.add('ok'); });
    if (right){ G.score++; sfx('ok'); ov.querySelector('#gSc').textContent = G.score; }
    else { b.classList.add('bad'); sfx('bad'); }
    if (q.mode === 'vi') say(VOCAB[q.k].w);
    setTimeout(() => { if (G.over) return; G.i++; G.i < Q.length ? show() : end(); }, right ? 700 : 1400);
  });
  function end(){
    if (G.over) return; G.over = true; clearInterval(G.timer);
    if (window.YumiAvatar && G.score >= 5) YumiAvatar.gamePlayed('word-rush'); // +5 xu (≥5/10 câu đúng, máy chủ giới hạn 3 lượt/ngày)
    const r = Object.assign({ plays: 0, best: 0, xp: 0, days: {} }, lsGet(RUSH_KEY) || {});
    const t = todayStr(), n = r.days[t] || 0, gain = n < 3 ? G.score * 2 : 0; // mỗi ngày tính XP 3 lượt đầu
    r.plays++; r.best = Math.max(r.best, Q.length >= 10 ? G.score : 0); r.xp = (r.xp || 0) + gain; r.days = { [t]: n + 1 };
    lsSet(RUSH_KEY, r);
    const pct = G.score / Q.length;
    body.innerHTML = `<div class="gend">${pct >= .7 ? coachImg() : ''}<div class="gbig">${G.score} / ${Q.length}</div>
      <p class="gmsg">${pct === 1 ? 'Flawless run! 💎' : pct >= .7 ? 'Nice run, keep grinding! 💪' : 'GG. Play again to remember the words 🔁'}</p>
      <p class="muted small">${gain ? `+${gain} XP` : 'No more Word Rush XP today (3 plays). Keep playing to remember the words!'}</p>
      <div class="gbtns"><button class="btn" type="button" id="gAgain">PLAY AGAIN 🔁</button><button class="btn ghost" type="button" id="gClose">LOBBY</button></div></div>`;
    if (pct === 1){ confetti(); sfx('win'); } else sfx('ok');
    body.querySelector('#gAgain').onclick = () => { clearInterval(G.timer); ov.remove(); document.removeEventListener('keydown', onKey); startRush(); };
    body.querySelector('#gClose').onclick = close;
  }
  const bar = ov.querySelector('#gT');
  G.timer = setInterval(() => {
    G.left -= .25; bar.style.width = Math.max(0, G.left / 60 * 100) + '%';
    bar.classList.toggle('low', G.left <= 10);
    if (G.left <= 0){ G.lock = true; end(); }
  }, 250);
  show();
}

/* ---------- Sau khi nộp bài ---------- */
function afterSubmit(){
  const r = S.r2 || S.r1;
  if (S.phase === 'done' && r && r.score === r.total) sfx('win'); else sfx('ok'); // không pháo giấy: không che điểm / đáp án
  if (S.phase === 'done') setTimeout(checkRewards, 2200); // lên hạng / thành tựu = toast nhỏ ở cuối màn hình
}
// thẻ XP trong ô kết quả (khi đã xong)
function xpLine(){
  const z = missionXP(S); if (!z.total) return '';
  const parts = [['Accuracy', z.acc], ['Fix', z.fix], ['Focus', z.focus], ['Flawless', z.flawless]].filter(p => p[1]);
  return `<div class="xpgain"><b>+${z.total} XP</b><span>${parts.map(p => `${p[0]} +${p[1]}`).join(' · ')}</span></div>`;
}

/* ---------- Câu chọc / khen của cô (tiếng Anh + dòng dịch nhỏ, chọn ngẫu nhiên, không lặp câu vừa dùng) ---------- */
// Mỗi câu = [tiếng Anh, dịch tiếng Việt] (dịch rỗng = câu ngắn, không cần dịch)
const TEASE = {
  empty: [ // nộp khi còn trống > 25%
    ['Only <b>{x}/{n}</b> done and you want to leave? <b>{e} answers</b> still waiting 😏', 'Mới làm {x}/{n} câu đã đòi nộp? Còn {e} câu đang chờ kìa.'],
    ['<b>{e} blanks</b>? Going AFK mid-game? 🎮', 'Bỏ trống {e} câu mà đòi nộp, em tính AFK giữa trận à?'],
    ['I can’t mark empty boxes with my mind 🔮 Finish it!', 'Nộp kiểu này cô phải chấm bằng tâm linh. Làm nốt đi em!'],
    ['The map isn’t finished yet. <b>{e} answers</b> to go 🗺️', 'Chưa đi hết map mà đã muốn end game? Còn {e} câu nha.']],
  early: [ // nộp khi chưa đủ 3 phút
    ['<b>{m} min</b> for {n} answers? Speed hack? 🚩 Check again for <b>{r} more min</b>.', '{m} phút làm {n} câu? Soát lại thêm {r} phút nhé.'],
    ['This is homework, not a speedrun 😌 <b>{r} more min</b> before you can submit.', 'Đây là bài tập chứ không phải speedrun. Còn {r} phút nữa mới nộp được.'],
    ['That fast? Got a buff? 🤨 Read again for <b>{r} more min</b>.', 'Nhanh vậy chắc có buff hả? Đọc lại đề thêm {r} phút đi.'],
    ['That speed looks sus 🕵️ Check again for <b>{r} more min</b>.', 'Tốc độ này cô hơi nghi đó nha. Kiểm tra lại thêm {r} phút.']],
  away: [ // quay lại trang sau hơn 5 lần rời trang
    ['Which tab is more fun than my homework? 👀', 'Tab nào hấp dẫn hơn bài của cô vậy?'],
    ['That’s a lot of alt-tab 😏', 'Alt-tab hơi nhiều rồi đó nha.'],
    ['I can see everything 🕵️', 'Cô thấy hết đó nha.'],
    ['Chatting or googling? 🤭', 'Đang chat hay đang tra Google vậy?'],
    ['Leave the game too often = report 🚩', 'Rời trận nhiều quá là bị report đó nha.']],
  low1: [ // điểm lần 1 dưới 70%
    ['{s}/{t}… a bit of a feed game 😬 Fix your mistakes and bounce back!', 'Trận này hơi feed rồi đó em. Làm lại câu sai gỡ lại đi!'],
    ['{w} wrong – that’s a rank drop 📉 Show me a comeback!', 'Sai {w} câu là rớt hạng đó nha. Comeback cho cô xem nào!'],
    ['{s}/{t}? I know you can do better. Serious mode on! 😤', 'Cô biết em không chỉ có vậy. Bật mode nghiêm túc lên!'],
    ['A rough round 😅 Read the hints and get revenge!', 'Hơi toang nhẹ rồi. Đọc gợi ý rồi phục thù!']],
  fixAll: [ // lần 2: sửa đúng hết
    ['Huge comeback – every mistake fixed! MVP 🏆', 'Sửa sạch không trượt câu nào!'],
    ['Cleared 100%! Main character energy 😎', ''],
    ['Flawless comeback, approved! 🔥', 'Sửa hết luôn, cô duyệt!'],
    ['Fixed them all. Respect! 🫡', '']],
  fixSome: [ // lần 2: sửa đúng một phần
    ['{f} fixed – not bad at all! We’ll do the rest in class 💪', 'Gỡ lại được {f} câu! Mấy câu còn lại lên lớp cô cân.'],
    ['{f} answers revived ✨ Almost a rank up!', '{f} câu đã được hồi sinh. Cố thêm chút là lên hạng rồi!'],
    ['Real progress: {f} now green. Keep grinding! 📈', 'Tiến bộ thật sự, {f} câu xanh rồi đó.'],
    ['Never give up: +{f} answers 👏', 'Không bỏ cuộc là có điểm. +{f} câu, cô ghi nhận.']],
  fixNone: [ // lần 2: chưa sửa đúng câu nào
    ['No fixes this time. Check the answers below 👇', 'Lần này chưa sửa được câu nào. Xem đáp án bên dưới nha.'],
    ['Unlucky! Read the answers and bounce back next week 💪', 'Hơi xui thôi. Đọc kĩ đáp án rồi tuần sau gỡ lại cho cô.']],
  nofix: [ // bấm Nộp lần 2 khi chưa sửa câu nào
    ['Same answers again? I don’t need a copy 😑', 'Nộp lại y chang bản cũ? Cô không cần bản copy đâu.'],
    ['Nothing fixed yet – are you testing me? 🙄', 'Chưa sửa gì mà đòi nộp lần 2, em đang test cô à?'],
    ['Twins! Fix something first 👯', 'Hai bản giống nhau như sinh đôi, sửa đi rồi nộp!']],
  flawless: [ // đúng hết ngay lần 1
    ['Flawless! Not a scratch 💎', ''],
    ['Ace! You carried the team 🏆', ''],
    ['Perfect run, nothing to fix 😎', '']],
};
function tease(kind, vars = {}){
  const list = TEASE[kind], last = lsGet(TEASE_KEY) || {};
  let i; do { i = Math.floor(Math.random() * list.length); } while (list.length > 1 && i === last[kind]);
  last[kind] = i; lsSet(TEASE_KEY, last);
  const fill = t => t.replace(/\{(\w)\}/g, (_, k) => vars[k] !== undefined ? vars[k] : '');
  const [en, vi] = list[i];
  return fill(en) + (vi ? `<small class="vsub">${fill(vi)}</small>` : '');
}
// Lần 1 dưới 70% → câu chọc; đúng hết → câu khen; lần 2 → câu khen theo số câu đã sửa đúng. Giữ cố định khi mở lại trang.
function teaseLine1(){
  const R = S.r1; if (!R || !R.total) return '';
  if (R.score === R.total){ if (!S.tease1) { S.tease1 = tease('flawless'); save(); } return `<div class="tease good">${S.tease1}</div>`; }
  if (R.score / R.total >= .7) return '';
  if (!S.tease1){ S.tease1 = tease('low1', { s: R.score, t: R.total, w: R.total - R.score }); save(); }
  return `<div class="tease">${S.tease1}</div>`;
}
function praiseLine2(){
  if (!S.r2) return '';
  if (!S.tease2){
    const ks = Object.keys(S.r1.items).filter(k => !S.r1.items[k].ok);
    const f = ks.filter(k => S.r2.items[k] && S.r2.items[k].ok).length;
    S.tease2 = tease(f === ks.length ? 'fixAll' : f ? 'fixSome' : 'fixNone', { f }); save();
  }
  return `<div class="tease good">${S.tease2}</div>`;
}
