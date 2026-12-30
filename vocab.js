/* =====================================================================
   PET Arena – NHIỆM VỤ TỪ VỰNG  (?w=tuần&m=vocab, dữ liệu VOCAB_LESSONS trong lessons.js)
   Bước 1 Learn: đọc truyện, bấm đủ các từ vàng xem nghĩa, xác nhận đã chép vở.
   4 vòng: Recognition (chọn nghĩa) · Meaning recall (lật thẻ, tự đánh giá) · Form recall (gõ từ)
           · Context (điền từ vào câu, đổi dạng). Sai → hỏi lại cuối vòng (tối đa 1 lần). Điểm = lần đầu.
   Xong 4 vòng: gửi 1 mail cho cô, tính XP / xu như bài Grammar, mở Flashcards ở đầu mission.
   Nạp TRƯỚC app.js, chỉ khai báo; app.js boot() gọi vocabBoot() khi có &m=vocab.
   ===================================================================== */
const VMODE = new URLSearchParams(location.search).get('m') === 'vocab';
// Các loại vòng. Bài nào cũng dùng VROUNDS (tính lại trong vocabBoot theo VL.rounds; không khai báo = 4 vòng gốc rec/mean/form/ctx; 'old' = từ các tuần trước, cần VL.old).
// 'pic' cần hình: img/vocab/<VL.img>/<khoá, dấu cách → ->.webp
const VROUND_DEFS = [
  { id: 'rec', icon: '👀', name: 'Recognition', how: 'Look at the word and listen. Tap the correct meaning.', vi: 'Nhìn từ, nghe phát âm rồi chọn nghĩa đúng.' },
  { id: 'mean', icon: '🧠', name: 'Meaning recall', how: 'Read the word and the example. Say the meaning in your head, then flip the card and check. Be honest!',
    vi: 'Đọc từ và câu ví dụ, tự nhớ nghĩa trong đầu rồi lật thẻ để kiểm tra. Trung thực nhé!' },
  { id: 'old', icon: '🔁', name: 'Do you remember?', how: 'These are words from earlier weeks. Read the meaning and the sentence. Type the word.', vi: 'Từ của các tuần trước. Đọc nghĩa và câu, rồi gõ từ còn thiếu.' },
  { id: 'pic', icon: '🖼️', name: 'Picture match', how: 'Listen and read the word. Tap the picture that shows it.', vi: 'Nghe và đọc từ, chạm vào hình đúng với từ đó.' },
  { id: 'form', icon: '⌨️', name: 'Form recall', how: 'Read the meaning. Type the missing English word or phrase.', vi: 'Đọc nghĩa rồi gõ từ / cụm từ tiếng Anh còn thiếu.' },
  { id: 'ctx', icon: '🧩', name: 'Context', how: 'Complete each sentence. Change the form if needed (die → died, let → lets…).', vi: 'Điền từ vào câu. Nhớ đổi dạng từ khi cần.' },
];
let VROUNDS = VROUND_DEFS.filter(r => r.id !== 'pic');
let VL = null, VS = null, VG = null; // bài từ vựng, trạng thái đã lưu, vòng đang chơi
const vres = id => (VS && VS.res && VS.res[id]) || { score: 0, total: 0, wrong: [] };
// thẻ của 1 vòng: 'old' = từ các tuần trước (VL.old: {wk, k, c, w?, vi?} chồng lên thẻ gốc), vòng khác = từ của bài
const voldCards = () => (VL.old || []).map(o => Object.assign({}, VOCAB_LESSONS[o.wk].cards.find(c => c.k === o.k), o));
const vcards = R => R && R.id === 'old' ? voldCards() : VL.cards;
const vimg = c => VL && VL.img ? `img/vocab/${VL.img}/${c.k.replace(/\s+/g, '-')}.webp` : '';
// 2 thẻ gần nghĩa / cùng hình → không làm đáp án nhiễu của nhau
const vnd = (a, b) => (a.nd || []).includes(b.k) || (b.nd || []).includes(a.k);
const vKey = w => 'pet-vocab-' + String(VOCAB_LESSONS[w].code).toLowerCase().replace(/\s+/g, '');
const vsave = () => lsSet(vKey(WEEK_NO), VS);
const vblank = () => ({ name: '', cls: '', startedAt: null, leaves: 0, phase: 'learn', seen: {}, noted: false, res: {}, r1: null, sid: '', sent1: false });
// dạng "bài" cho sảnh chính / thống kê (arena.js)
const vocabAsLesson = w => { const V = VOCAB_LESSONS[w]; return { code: V.code, title: V.title, newWords: V.cards.map(c => c.k), vocab: true }; };
const vocabState = w => lsGet(vKey(w)) || {};

/* ---------- chấm chữ ---------- */
const vnorm = s => nrm(s).replace(/-/g, ' ').replace(/\bsb\b/g, 'somebody').replace(/\bsth\b/g, 'something').replace(/\s+/g, ' ').trim();
const vsame = (a, alts) => alts.some(x => vnorm(x) === vnorm(a));
const fTarget = c => (c.f.match(/\{([^}]+)\}/) || [])[1] || c.w;
const fAlts = c => [fTarget(c), c.f.replace(/[{}]/g, '')].concat(c.fa || []);
const fHint = c => esc(c.f).replace(/\{([^}]+)\}/, (_, t) => `<b class="vx-blank">${t.replace(/[A-Za-z]/g, (ch, i) => i === 0 ? ch : '_')}</b>`);
const cParts = c => { const m = c.c.match(/^(.*?)\[\[([^\]]+)\]\](.*)$/); return { pre: m[1], alts: m[2].split('|'), post: m[3] }; };
const cPlain = c => { const p = cParts(c); return p.pre + '___' + p.post; };

/* ---------- vào nhiệm vụ ---------- */
function vocabBoot(){
  VL = (WEEK_NO <= OPEN_WEEK || PREVIEW) ? VOCAB_LESSONS[WEEK_NO] : null;
  $('#bar').hidden = true;
  if (!VL){ $('#app').innerHTML = '<div class="card">🔒 This mission is locked. <a href="./">← Back to Lobby</a></div>'; return; }
  $('#back').hidden = false;
  document.title = `Vocab ${String(WEEK_NO).padStart(2, '0')} · ${VL.title} – PET Arena`;
  $('#heroSub').textContent = `MISSION ${String(WEEK_NO).padStart(2, '0')} · VOCAB · ${VL.code}: ${VL.title}`;
  VROUNDS = (VL.rounds || ['rec', 'mean', 'form', 'ctx']).map(id => VROUND_DEFS.find(r => r.id === id));
  VS = Object.assign(vblank(), vocabState(WEEK_NO));
  // bài đổi bộ vòng khi em đang làm dở → về vòng đầu của bộ mới (giữ từ đã xem + đã chép vở)
  if (!['learn', 'done'].concat(VROUNDS.map(r => r.id)).includes(VS.phase)){ VS.phase = VS.noted ? VROUNDS[0].id : 'learn'; VS.res = {}; }
  // bài đổi số từ khi em đang làm dở → vòng đã xong của bản cũ làm lại (số thứ tự từ không còn khớp)
  if (VS.phase !== 'done') VROUNDS.forEach(r => { if (VS.res[r.id] && VS.res[r.id].total !== vcards(r).length) delete VS.res[r.id]; });
  const pi = VROUNDS.findIndex(r => r.id === VS.phase), miss = pi > 0 && VROUNDS.slice(0, pi).find(r => !VS.res[r.id]);
  if (miss) VS.phase = miss.id;
  const me = lsGet(ME_KEY) || {};
  if (!VS.name && me.name){ VS.name = me.name; VS.cls = me.cls || ''; }
  if (!VS.startedAt){ VS.startedAt = new Date().toISOString(); }
  vsave();
  vtrack();
  vrender();
  if (VS.r1 && !VS.sent1) vsend(); // lần trước chưa gửi được → gửi lại
}

/* ---------- vẽ trang theo bước ---------- */
function vsteps(){
  if (IS_TESTER) return vtSteps();
  const order = ['learn'].concat(VROUNDS.map(r => r.id), ['done']);
  const cur = VG && VG.practice ? 'done' : VS.phase, ci = order.indexOf(cur);
  const items = [['learn', '📖', 'Learn']].concat(VROUNDS.map((r, i) => [r.id, r.icon, 'Round ' + (i + 1)]), [['done', '🃏', 'Flashcards']]);
  return `<div class="vx-steps">${items.map(([id, ic, lb], i) => {
    const st = i < ci || cur === 'done' ? 'done' : i === ci ? 'on' : 'lock';
    return `<span class="vx-step ${st}"><i>${st === 'done' && id !== 'done' ? '✓' : st === 'lock' && id === 'done' ? '🔒' : ic}</i>${lb}</span>`; }).join('')}</div>`;
}
function vrender(){
  if (IS_TESTER && !(VG && VG.practice)) return vtAll();
  if (VS.phase === 'learn') return vlearn();
  if (VS.phase === 'done' && !(VG && VG.practice)) return vdone();
  vintro();
}
/* 👁 tester (cô 30/12): 📋 All = mọi từ + mọi câu + đáp án trên 1 trang; bấm bước nào cũng vào thẳng, không khoá, không lưu, không gửi */
let VT = 'all';
const vtSteps = () => `<div class="vx-steps">${[['all', '📋', 'All'], ['learn', '📖', 'Learn']].concat(VROUNDS.map((r, i) => [r.id, r.icon, 'Round ' + (i + 1)]), [['done', '🃏', 'Flashcards']])
  .map(([id, ic, lb]) => `<button type="button" class="vx-step vt ${VT === id ? 'on' : 'done'}" data-vt="${id}"><i>${ic}</i>${lb}</button>`).join('')}</div>`;
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-vt]'); if (b && VL) vtGo(b.dataset.vt); });
function vtGo(id){
  VT = id; VG = null;
  if (id === 'all') return vtAll();
  if (id === 'learn') return vlearn();
  if (id === 'done'){ vwrap(vflashHtml()); return vflashBind(); }
  VG = { i: VROUNDS.findIndex(r => r.id === id), practice: true }; vintro();
}
function vtAll(){
  VT = 'all'; VG = null;
  const sent = c => { const p = cParts(c); return `${esc(p.pre)}<b class="vt-a">${esc(p.alts[0])}</b>${esc(p.post)}${p.alts.length > 1 ? ` <small>(= ${p.alts.slice(1).map(esc).join(' / ')})</small>` : ''}`; };
  const has = id => VROUNDS.some(r => r.id === id), rn = id => 'R' + (VROUNDS.findIndex(r => r.id === id) + 1);
  const story = `<section class="card vx-learn"><h2 class="vx-h">📖 ${esc(VL.story.title)}</h2><div class="vx-story">${VL.story.paras.map(p => `<p>${vt(p)}</p>`).join('')}</div></section>`, end = VL.learn === 'cards';
  vwrap(`${end ? '' : story}
    ${VL.old && has('old') ? `<section class="card vt-list"><h2 class="sech">🔁 ${rn('old')} · Earlier words <span class="cnt">${VL.old.length}</span></h2>${voldCards().map((c, i) => `<div class="vt-row"><b class="vt-n">${i + 1}</b><div><b class="vt-w">${esc(c.w)}</b> ${esc(c.vi)}<div>${sent(c)}</div></div></div>`).join('')}</section>` : ''}
    <section class="card vt-list"><h2 class="sech">📒 Words and answers <span class="cnt">${VL.cards.length}</span></h2>
    ${VL.cards.map((c, i) => `<div class="vt-row"><b class="vt-n">${i + 1}</b>${has('pic') && vimg(c) ? `<img src="${vimg(c)}" alt="" loading="lazy">` : ''}<div><b class="vt-w">${esc(c.w)}</b> <button class="vx-say" type="button" data-vsay="${i}" aria-label="Listen">🔊</button> <small>${esc(c.ipa)}</small>
      <div>${esc(c.vi)} · ${esc(c.en)}</div><div class="vt-ex">“${esc(c.ex)}”</div>
      ${has('form') ? `<div><i class="vt-r">${rn('form')}</i>${fHint(c)} → <b class="vt-a">${esc(fTarget(c))}</b>${(c.fa || []).length ? ` <small>(= ${c.fa.map(esc).join(' / ')})</small>` : ''}</div>` : ''}
      ${has('ctx') ? `<div><i class="vt-r">${rn('ctx')}</i>${sent(c)}</div>` : ''}</div></div>`).join('')}</section>${end ? story : ''}`);
  $$('[data-vsay]').forEach(b => { b.onclick = () => { const c = VL.cards[+b.dataset.vsay]; say(c.say || c.w); }; });
}
const vwrap = html => { $('#app').innerHTML = vsteps() + html; window.scrollTo({ top: 0 }); };

/* ---------- Bước 1: đọc truyện, bấm từ, chép vở ---------- */
let vlearnBound = false, vupd = null;
function vlearn(){
  if (VL.learn === 'cards') return vlcard();
  const n = VL.cards.filter(c => VS.seen[c.k]).length, all = IS_TESTER || n === VL.cards.length;
  const needName = !VS.name && !(typeof YA !== 'undefined' && YA && YA.me());
  vwrap(`<section class="card vx-learn">
      <div class="pl-tag">STEP 1 · READ & LEARN</div>
      <h2 class="vx-h">📖 ${esc(VL.story.title)}</h2>
      <div class="vx-note">✍️ <b>Tap every yellow word</b> to see its meaning and hear it. <b>${VL.old ? 'Copy each new word and its meaning into your notebook.' : 'Copy each new word, its meaning and an example into your notebook.'}</b>
        <span class="vx-vi">Bấm vào từng từ màu vàng để xem nghĩa, nghe đọc. ${VL.old ? 'Chép từ mới và nghĩa vào vở.' : 'Chép từ mới, nghĩa và 1 câu ví dụ vào vở để nhớ lâu.'}</span></div>
      <div class="vx-story">${VL.story.paras.map(p => `<p>${vt(p)}</p>`).join('')}</div>
    </section>
    <section class="card vx-words">
      <h2 class="sech" style="margin:0 0 10px">📒 New words <span class="cnt" id="vxSeen">${n}/${VL.cards.length}</span></h2>
      ${vchipGroups().map(([lb, cs]) => `${lb ? `<div class="vx-setlb">${esc(lb)} <span class="muted small">(${cs.length} words)</span></div>` : ''}<div class="vx-chips">${cs.map(c => `<button type="button" class="vx-chip${VS.seen[c.k] ? ' seen' : ''}" data-k="${esc(c.k)}">${VS.seen[c.k] ? '✓ ' : ''}${esc(c.w)}</button>`).join('')}</div>`).join('')}
      <p class="muted small" style="margin:8px 0 0">Words you have checked turn green. Tap a word here to hear it again.</p>
      ${needName ? `<div class="field"><label for="vxName">Full name</label><input id="vxName" autocomplete="name" placeholder="e.g. Nguyễn Minh Anh"></div>
        <div class="field"><label for="vxCls">Class</label><input id="vxCls" placeholder="e.g. PET01"></div>` : ''}
      <label class="vx-check"><input type="checkbox" id="vxNoted"${VS.noted ? ' checked' : ''}${all ? '' : ' disabled'}> ✍️ I have copied all the new words into my notebook.</label>
      <div class="err" id="vxErr">${all ? '' : 'Check all the yellow words first (' + n + '/' + VL.cards.length + ').'}</div>
      <button class="btn" id="vxGo" type="button"${IS_TESTER || all && VS.noted ? '' : ' disabled'}>START ROUND 1 ▶</button>
    </section>`);
  const upd = () => {
    if (IS_TESTER) return;
    const k = VL.cards.filter(c => VS.seen[c.k]).length, ok = k === VL.cards.length;
    $('#vxSeen').textContent = k + '/' + VL.cards.length;
    $('#vxNoted').disabled = !ok; if (!ok) { $('#vxNoted').checked = false; VS.noted = false; }
    $('#vxErr').textContent = ok ? '' : 'Check all the yellow words first (' + k + '/' + VL.cards.length + ').';
    $('#vxGo').disabled = !(ok && VS.noted);
  };
  // bấm từ vàng (bong bóng nghĩa do app.js mở, app.js chặn sự kiện ở document) → nghe ở window để đánh dấu đã xem
  vupd = upd;
  if (!vlearnBound){ vlearnBound = true; window.addEventListener('click', ev => {
    const b = ev.target.closest && ev.target.closest('.vw'); if (!b || !VL || !VL.cards.some(c => c.k === b.dataset.v)) return;
    if (!VS.seen[b.dataset.v]){ VS.seen[b.dataset.v] = 1; vsave(); sfx('tick'); }
    $$(`.vx-chip[data-k="${CSS.escape(b.dataset.v)}"]`).forEach(x => { x.classList.add('seen'); x.textContent = '✓ ' + VL.cards.find(c => c.k === b.dataset.v).w; });
    if ($('#vxSeen') && vupd) vupd();
  }, true); }
  $$('.vx-chip').forEach(x => x.onclick = () => { const c = VL.cards.find(y => y.k === x.dataset.k); say(c.say || c.w); });
  $('#vxNoted').onchange = ev => { VS.noted = ev.target.checked; vsave(); upd(); };
  $('#vxGo').onclick = () => {
    if (IS_TESTER) return vtGo(VROUNDS[0].id);
    if (needName){
      const nm = $('#vxName').value.trim(), cl = $('#vxCls').value.trim();
      if (nm.length < 2 || !cl){ $('#vxErr').textContent = 'Type your full name and class.'; return; }
      VS.name = nm.slice(0, 80); VS.cls = cl.slice(0, 30); lsSet(ME_KEY, Object.assign(lsGet(ME_KEY) || {}, { name: VS.name, cls: VS.cls }));
    }
    VS.phase = VROUNDS[0].id; vsave(); sfx('pop'); vintro();
  };
}

/* ---------- Bước 1 kiểu mới (VL.learn = 'cards', cô 30/12): mỗi màn 1 từ (hình · đọc · nghĩa · 1 câu), hết mỗi bộ có màn chép vở; truyện chỉ còn ở cuối bài ---------- */
const vlSteps = () => vchipGroups().flatMap(([lb, cs], g) => cs.map((c, i) => ({ g, c, i, n: cs.length })).concat({ g, copy: cs, lb }));
// tô đậm từ đang học trong câu ví dụ (affect → affects)
const vlEx = c => esc(c.ex).replace(new RegExp('\\b' + c.w.replace(/[^A-Za-z ]/g, '.') + '\\w*', 'i'), m => `<b>${m}</b>`);
function vlcard(){
  const st = vlSteps(), G = vchipGroups().length; VS.lp = Math.max(0, Math.min(VS.lp || 0, st.length - 1));
  const p = VS.lp, s = st[p], last = p === st.length - 1, set = G > 1 ? `SET ${s.g + 1} OF ${G}` : 'NEW WORDS';
  const go = d => { VS.lp = p + d; vsave(); sfx('tick'); vlcard(); };
  const html = body => { $('#app').innerHTML = (IS_TESTER ? vtSteps() : '') + body; window.scrollTo({ top: 0 }); };
  if (s.c){
    const c = s.c, nx = st[p + 1] && st[p + 1].c;
    html(`<section class="card vl-card">
      <div class="vx-top"><b>📖 ${set}</b><span>${s.i + 1}/${s.n}</span></div><div class="vx-bar"><i style="width:${Math.round((s.i + 1) / s.n * 100)}%"></i></div>
      ${vimg(c) ? `<img class="vl-img" src="${vimg(c)}" alt="">` : ''}
      <div class="vx-q"><button class="vx-say" type="button" aria-label="Listen">🔊</button> ${esc(c.w)}</div>
      <div class="vx-ipa">${esc(c.ipa)}</div><div class="vx-mean">${esc(c.vi)}</div><div class="vx-ex">${vlEx(c)}</div>
      <div class="vx-row vl-nav"><button class="btn ghost" id="vlBack" type="button" aria-label="Previous word"${p ? '' : ' disabled'}>◀</button><button class="btn" id="vlNext" type="button">NEXT ▶</button></div></section>`);
    if (nx && vimg(nx)) new Image().src = vimg(nx);
    say(c.say || c.w); $('.vl-card .vx-say').onclick = () => say(c.say || c.w);
    // khoá nút 0,7 giây: không bấm lướt qua từ
    const b = $('#vlNext'); if (!IS_TESTER){ b.disabled = true; setTimeout(() => { b.disabled = false; }, 700); }
    b.onclick = () => { VS.seen[c.k] = 1; go(1); };
  } else {
    const ck = VS.copied || (VS.copied = {}), needName = last && !VS.name && !(typeof YA !== 'undefined' && YA && YA.me());
    html(`<section class="card vl-copy"><div class="vx-top"><b>✍️ ${set}</b><span>${s.copy.length} words</span></div>
      <h2 class="vx-h">Copy these words into your notebook</h2>
      <div class="vl-list">${s.copy.map((c, i) => `<button type="button" data-i="${i}"><b>${esc(c.w)}</b><span>${esc(c.vi)}</span></button>`).join('')}</div>
      ${needName ? `<div class="field"><label for="vxName">Full name</label><input id="vxName" autocomplete="name" placeholder="e.g. Nguyễn Minh Anh"></div>
        <div class="field"><label for="vxCls">Class</label><input id="vxCls" placeholder="e.g. PET01"></div>` : ''}
      <label class="vx-check"><input type="checkbox" id="vxNoted"${ck[s.g] ? ' checked' : ''}> I have copied all ${s.copy.length} words.</label><div class="err" id="vxErr"></div>
      <div class="vx-row vl-nav"><button class="btn ghost" id="vlBack" type="button" aria-label="Back to the words">◀</button><button class="btn" id="vxGo" type="button">${last ? 'START ROUND 1 ▶' : `NEXT: SET ${s.g + 2} ▶`}</button></div></section>`);
    $$('.vl-list button').forEach(b => { b.onclick = () => { const c = s.copy[+b.dataset.i]; say(c.say || c.w); }; });
    const go2 = $('#vxGo'), upd = () => { go2.disabled = !IS_TESTER && !ck[s.g]; }; upd();
    $('#vxNoted').onchange = ev => { ck[s.g] = ev.target.checked; vsave(); upd(); };
    go2.onclick = () => {
      if (!last) return go(1);
      if (IS_TESTER) return vtGo(VROUNDS[0].id);
      if (needName){
        const nm = $('#vxName').value.trim(), cl = $('#vxCls').value.trim();
        if (nm.length < 2 || !cl){ $('#vxErr').textContent = 'Type your full name and class.'; return; }
        VS.name = nm.slice(0, 80); VS.cls = cl.slice(0, 30); lsSet(ME_KEY, Object.assign(lsGet(ME_KEY) || {}, { name: VS.name, cls: VS.cls }));
      }
      VS.noted = true; VS.phase = VROUNDS[0].id; vsave(); sfx('pop'); vintro();
    };
  }
  $('#vlBack').onclick = () => go(-1);
}

/* ---------- Giới thiệu vòng ---------- */
function vintro(){
  const i = VG && VG.practice ? VG.i : VROUNDS.findIndex(r => r.id === VS.phase), R = VROUNDS[i];
  vwrap(`<section class="card vx-intro">
    <div class="pl-tag">${VG && VG.practice ? 'PRACTICE · ' : ''}ROUND ${i + 1} OF ${VROUNDS.length}</div>
    <div class="vx-big">${R.icon}</div><h2 class="vx-h">${R.name}</h2>
    <p class="vx-how">${R.how}<span class="vx-vi">${R.vi}</span></p>
    <p class="muted small">${vcards(R).length} words · wrong answers come back at the end of the round.</p>
    <button class="btn" id="vxStart" type="button">START ▶</button></section>`);
  $('#vxStart').onclick = () => { sfx('tick'); vround(i, VG && VG.practice); };
}

/* ---------- Một vòng chơi ---------- */
function vround(i, practice){
  VT = VROUNDS[i].id;
  VG = { i, R: VROUNDS[i], practice: !!practice, cards: vcards(VROUNDS[i]), queue: shuffle(vcards(VROUNDS[i]).map((_, j) => j)), first: {}, tries: {}, lock: false };
  vq();
}
function vprog(){
  const d = Object.keys(VG.first).length, ok = Object.values(VG.first).filter(x => x.ok).length, back = VG.queue.filter(j => VG.first[j]).length;
  return `<div class="vx-top"><b>${VG.R.icon} ${VG.R.name}</b><span>${d}/${VG.cards.length} · ✅ ${ok}${back ? ` · 🔁 ${back}` : ''}</span></div>
    <div class="vx-bar"><i style="width:${Math.round(d / VG.cards.length * 100)}%"></i></div>`;
}
// ghi kết quả 1 lượt; sai lần đầu → đưa về cuối hàng (tối đa 1 lần)
function vmark(j, ok, ans){
  VG.tries[j] = (VG.tries[j] || 0) + 1;
  if (!VG.first[j]) VG.first[j] = { ok, ans };
  if (!ok && VG.tries[j] < 2) VG.queue.push(j);
  sfx(ok ? 'ok' : 'bad');
}
function vnext(ms){ setTimeout(() => { VG.lock = false; vq(); }, ms); }
function vq(){
  if (!VG.queue.length) return vroundEnd();
  const j = VG.queue.shift(), c = VG.cards[j], again = !!VG.first[j];
  VG.cur = j;
  const tagAgain = again ? '<div class="vx-again">🔁 Try this one again</div>' : '';
  const id = VG.R.id;
  if (id === 'rec'){
    const opts = shuffle([j].concat(shuffle(VL.cards.map((_, x) => x).filter(x => x !== j && !(c.nd || []).includes(VL.cards[x].k))).slice(0, 3)));
    vwrap(`<section class="card vx-game">${vprog()}${tagAgain}
      <div class="vx-q"><button class="vx-say" type="button" aria-label="Listen">🔊</button> ${esc(c.w)}</div>
      <div class="vx-sub">What does it mean?</div>
      <div class="vx-opts">${opts.map(x => `<button class="vx-opt" type="button" disabled data-j="${x}">${esc(VL.cards[x].vi)}</button>`).join('')}</div></section>`);
    say(c.say || c.w); $('.vx-say').onclick = () => say(c.say || c.w);
    setTimeout(() => $$('.vx-opt').forEach(b => { b.disabled = false; }), 300);
    $$('.vx-opt').forEach(b => b.onclick = () => {
      if (VG.lock) return; VG.lock = true;
      const ok = Number(b.dataset.j) === j;
      $$('.vx-opt').forEach(x => { if (Number(x.dataset.j) === j) x.classList.add('ok'); });
      if (!ok) b.classList.add('bad');
      vmark(j, ok, VL.cards[Number(b.dataset.j)].vi); vnext(ok ? 750 : 1700);
    });
  } else if (id === 'pic'){
    const pool = VL.cards.map((_, x) => x).filter(x => x !== j && !vnd(c, VL.cards[x]));
    const opts = shuffle([j].concat(shuffle(pool).slice(0, 3)));
    vwrap(`<section class="card vx-game">${vprog()}${tagAgain}
      <div class="vx-q"><button class="vx-say" type="button" aria-label="Listen">🔊</button> ${esc(c.w)}</div>
      <div class="vx-sub">Tap the picture that shows this word.</div>
      <div class="vx-pics">${opts.map(x => `<button class="vx-pic" type="button" disabled data-j="${x}"><img src="${vimg(VL.cards[x])}" alt=""><span class="vx-pl">${esc(VL.cards[x].w)}</span></button>`).join('')}</div></section>`);
    say(c.say || c.w); $('.vx-say').onclick = () => say(c.say || c.w);
    setTimeout(() => $$('.vx-pic').forEach(b => { b.disabled = false; }), 300);
    $$('.vx-pic').forEach(b => b.onclick = () => {
      if (VG.lock) return; VG.lock = true;
      const ok = Number(b.dataset.j) === j;
      $$('.vx-pic').forEach(x => { x.classList.add('shown'); if (Number(x.dataset.j) === j) x.classList.add('ok'); });
      if (!ok) b.classList.add('bad');
      vmark(j, ok, VL.cards[Number(b.dataset.j)].w); vnext(ok ? 900 : 2200);
    });
  } else if (id === 'mean'){
    vwrap(`<section class="card vx-game">${vprog()}${tagAgain}
      <div class="vx-flip" id="vxFlip"><div class="vx-face front">
          <div class="vx-q"><button class="vx-say" type="button" aria-label="Listen">🔊</button> ${esc(c.w)}</div>
          <div class="vx-ex">“${esc(c.ex)}”</div>
          <div class="vx-sub">Say the meaning in your head… 🤔</div></div>
        <div class="vx-face back">${vimg(c) ? `<img class="vx-bimg" src="${vimg(c)}" alt="">` : ''}<div class="vx-mean">${esc(c.vi)}</div><div class="vx-en">${esc(c.en)}</div><div class="vx-ipa">${esc(c.ipa)}</div></div></div>
      <div class="vx-row" id="vxRow"><button class="btn" id="vxShow" type="button">🔄 FLIP</button></div></section>`);
    say(c.say || c.w); $('.vx-say').onclick = ev => { ev.stopPropagation(); say(c.say || c.w); };
    const flip = () => {
      if ($('#vxFlip').classList.contains('on')) return;
      $('#vxFlip').classList.add('on'); sfx('pop');
      $('#vxRow').innerHTML = '<button class="btn grey" id="vxNo" type="button" disabled>🔁 Not yet</button><button class="btn" id="vxYes" type="button" disabled>✅ I knew it</button>';
      setTimeout(() => { $$('#vxNo,#vxYes').forEach(b => { b.disabled = false; }); }, 500);
      $('#vxYes').onclick = () => { if (VG.lock) return; VG.lock = true; vmark(j, true, 'I knew it'); vnext(250); };
      $('#vxNo').onclick = () => { if (VG.lock) return; VG.lock = true; vmark(j, false, 'Not yet (chưa nhớ)'); vnext(250); };
    };
    $('#vxShow').onclick = flip; $('#vxFlip').onclick = flip;
  } else {
    const old = id === 'old', ctx = id === 'ctx' || old, p = ctx ? cParts(c) : null, alts = ctx ? p.alts : fAlts(c);
    const bank = ctx && !old ? `<div class="vx-bank">${VL.cards.map(x => `<span>${esc(x.w)}</span>`).join('')}</div>` : '';
    vwrap(`<section class="card vx-game">${vprog()}${tagAgain}
      ${old ? `<div class="vx-mean">${esc(c.vi)}</div>` : ''}
      ${ctx ? `<div class="vx-sent">${esc(p.pre)}<input class="vx-in" id="vxIn" ${ia} aria-label="Answer">${esc(p.post)}</div>${old ? `<div class="vx-pat">${fHint({ f: '{' + p.alts[0] + '}' })}</div>` : ''}`
        : `<div class="vx-mean">${esc(c.vi)}</div><div class="vx-en">${esc(c.en)}</div>
           <div class="vx-pat">${fHint(c)}</div><input class="vx-in wide" id="vxIn" ${ia} placeholder="Type the missing part" aria-label="Answer">`}
      <div class="vx-fb" id="vxFb"></div>
      <div class="vx-row"><button class="btn" id="vxCheck" type="button">CHECK ✔</button></div>
      ${bank ? `<details class="vx-bankd"><summary>📒 Word list</summary>${bank}</details>` : ''}</section>`);
    const inp = $('#vxIn'); setTimeout(() => inp.focus(), 50);
    let shown = false, firstAns = null;
    const check = () => {
      if (VG.lock) return;
      const v = inp.value.trim(); if (!v) { inp.focus(); return; }
      const ok = vsame(v, alts);
      if (!shown){
        firstAns = v;
        if (ok){ VG.lock = true; inp.classList.add('ok'); $('#vxFb').innerHTML = `<span class="ok">✅ Correct!</span>`; say(ctx ? alts[0] : c.say || c.w); vmark(j, true, v); vnext(900); return; }
        // sai: hiện đáp án, em gõ lại đúng rồi mới đi tiếp (để nhớ mặt chữ)
        shown = true; inp.classList.add('bad'); sfx('bad');
        $('#vxFb').innerHTML = `<span class="bad">❌ Answer: <b>${esc(alts[0])}</b></span><span class="muted small">Type it once to remember it.</span>`;
        say(ctx ? alts[0] : c.say || c.w); inp.value = ''; inp.focus();
        return;
      }
      if (ok){ VG.lock = true; inp.classList.remove('bad'); inp.classList.add('ok'); vmark(j, false, firstAns); vnext(500); }
      else { inp.classList.add('shake'); setTimeout(() => inp.classList.remove('shake'), 400); }
    };
    $('#vxCheck').onclick = check;
    inp.addEventListener('keydown', ev => { if (ev.key === 'Enter'){ ev.preventDefault(); check(); } });
  }
}
// kết thúc 1 vòng
function vroundEnd(){
  const R = VG.R, js = Object.keys(VG.first).map(Number);
  const score = js.filter(j => VG.first[j].ok).length, total = VG.cards.length;
  const last = VG.i === VROUNDS.length - 1;
  if (!VG.practice){
    VS.res[R.id] = { score, total, wrong: js.filter(j => !VG.first[j].ok).map(j => ({ j, ans: VG.first[j].ans })) };
    if (last) return vfinish();
    VS.phase = VROUNDS[VG.i + 1].id; vsave();
  }
  const pct = score / total;
  vwrap(`<section class="card vx-intro">
    <div class="pl-tag">${VG.practice ? 'PRACTICE · ' : ''}ROUND ${VG.i + 1} CLEAR</div>
    <div class="vx-big">${pct === 1 ? '💎' : pct >= .8 ? '🔥' : pct >= .5 ? '💪' : '🌱'}</div>
    <div class="score">${score}<span>/${total}</span></div>
    <p class="vx-how">${pct === 1 ? 'Flawless round!' : pct >= .8 ? 'Great round!' : 'Keep going – the next round will help you remember.'}</p>
    ${last ? '<button class="btn" id="vxNext" type="button">BACK TO FLASHCARDS 🃏</button>'
      : `<button class="btn" id="vxNext" type="button">NEXT: ROUND ${VG.i + 2} · ${VROUNDS[VG.i + 1].name} ▶</button>`}</section>`);
  $('#vxNext').onclick = () => {
    if (last){ VG = null; return vrender(); }
    if (VG.practice){ VG = { i: VG.i + 1, practice: true }; VT = VROUNDS[VG.i].id; return vintro(); }
    VG = null; vintro();
  };
}

/* ---------- Xong 4 vòng: chấm, gửi bài, mở Flashcards ---------- */
function vfinish(){
  const score = VROUNDS.reduce((a, R) => a + vres(R.id).score, 0), total = VROUNDS.reduce((a, R) => a + vres(R.id).total, 0);
  VS.r1 = { at: new Date().toISOString(), leaves: VS.leaves || 0, score, total, items: {} };
  VS.phase = 'done'; VS.sid = VS.sid || makeSid(); vsave(); VG = null;
  vsend();
  vdone(true);
  if (score === total) sfx('win'); else sfx('ok'); // không pháo giấy che điểm
  setTimeout(checkRewards, 2200); // lên hạng / thành tựu = toast nhỏ
}
function vdone(fresh){
  const R = VS.r1, z = missionXP(VS);
  const parts = [['Accuracy', z.acc], ['Focus', z.focus], ['Flawless', z.flawless]].filter(p => p[1]);
  vwrap(`${vflashHtml()}
    <section class="card summary vx-sum">
      <div class="sumr"><div class="pl-tag">MISSION CLEAR${fresh ? ' 🎉' : ''}</div>
        <div class="score">${R.score}<span>/${R.total}</span></div>
        <div class="vx-rounds">${VROUNDS.map((r, i) => `<span class="tag${vres(r.id).score === vres(r.id).total ? ' ok' : ''}">${r.icon} R${i + 1} ${vres(r.id).score}/${vres(r.id).total}</span>`).join('')}</div>
        ${z.total ? `<div class="xpgain"><b>+${z.total} XP</b><span>${parts.map(p => `${p[0]} +${p[1]}`).join(' · ')}</span></div>` : ''}
        <div class="status" id="vxStatus"></div>
        <div class="vx-row left"><button class="btn ghost" id="vxPractice" type="button">🔁 PRACTICE AGAIN</button>
          <button class="btn ghost" id="vxStory" type="button">📖 READ THE STORY</button></div>
        <p class="muted small" style="margin:6px 0 0">Practice does not send a new result to your teacher.</p></div>
    </section>`);
  vstatus();
  vflashBind();
  $('#vxPractice').onclick = () => { VG = { i: 0, practice: true }; vintro(); };
  $('#vxStory').onclick = () => vstoryView();
}
function vstoryView(){
  vwrap(`<section class="card vx-learn"><div class="pl-tag">STORY</div><h2 class="vx-h">📖 ${esc(VL.story.title)}</h2>
    <div class="vx-story">${VL.story.paras.map(p => `<p>${vt(p)}</p>`).join('')}</div>
    <button class="btn" id="vxBack" type="button">← BACK TO FLASHCARDS</button></section>`);
  $('#vxBack').onclick = () => vdone();
}

/* ---------- Flashcards (chỉ mở sau khi xong 4 vòng) ----------
   Bài có VL.sets (thẻ có set: 1 | 2): flashcards tách theo bộ = theo buổi kiểm tra trên lớp, mặc định bộ 1 (ôn trước). */
let VF = { order: null, i: 0, set: 1 };
// nhóm chip ở bước Learn: [[nhãn bộ, thẻ], …]; bài không chia bộ → 1 nhóm không nhãn
const vchipGroups = () => VL.sets ? VL.sets.map((lb, i) => [lb, VL.cards.filter(c => c.set === i + 1)]) : [['', VL.cards]];
const vfcPool = () => VL.cards.map((_, j) => j).filter(j => !VL.sets || !VF.set || VL.cards[j].set === VF.set);
function vflashHtml(){
  if (!VF.order) VF.order = vfcPool();
  const tabs = VL.sets ? `<div class="vx-sets" role="tablist">${VL.sets.map((lb, i) => `<button type="button" class="vx-set${VF.set === i + 1 ? ' on' : ''}" data-set="${i + 1}">${esc(lb)} <small>(${VL.cards.filter(c => c.set === i + 1).length})</small></button>`).join('')}
      <button type="button" class="vx-set${VF.set === 0 ? ' on' : ''}" data-set="0">All <small>(${VL.cards.length})</small></button></div>
    <p class="muted small" style="margin:0 0 8px">📝 Review <b>${esc(VL.sets[0])}</b> first – those words are on the first test in class. <b>${esc(VL.sets[1])}</b> is for the second test.</p>` : '';
  return `<section class="card vx-fc">
    <h2 class="sech" style="margin:0 0 10px">🃏 Flashcards <span class="cnt" id="vxFcN"></span></h2>
    ${tabs}
    <div class="vx-flip big" id="vxFc"><div class="vx-face front" id="vxFcF"></div><div class="vx-face back" id="vxFcB"></div></div>
    <div class="vx-row"><button class="btn ghost" id="vxPrev" type="button" aria-label="Previous">◀</button>
      <button class="btn" id="vxTurn" type="button">🔄 FLIP</button>
      <button class="btn ghost" id="vxNextC" type="button" aria-label="Next">▶</button>
      <button class="btn ghost" id="vxMix" type="button" title="Shuffle">🔀</button></div>
    <p class="muted small" style="text-align:center;margin:6px 0 0">Tap the card to flip it. Use the flashcards to review before class.</p></section>`;
}
function vflashBind(){
  $$('.vx-set').forEach(b => b.onclick = () => {
    VF.set = Number(b.dataset.set); VF.order = vfcPool(); VF.i = 0; sfx('tick');
    $$('.vx-set').forEach(x => x.classList.toggle('on', x === b)); paint();
  });
  const paint = () => {
    const c = VL.cards[VF.order[VF.i]];
    $('#vxFc').classList.remove('on');
    $('#vxFcF').innerHTML = `<div class="vx-q"><button class="vx-say" type="button" aria-label="Listen">🔊</button> ${esc(c.w)}</div><div class="vx-ipa">${esc(c.ipa)}</div>`;
    $('#vxFcB').innerHTML = `${vimg(c) ? `<img class="vx-bimg" src="${vimg(c)}" alt="">` : ''}<div class="vx-mean">${esc(c.vi)}</div><div class="vx-en">${esc(c.en)}</div><div class="vx-ex">“${esc(c.ex)}”</div>`;
    $('#vxFcN').textContent = (VF.i + 1) + '/' + VF.order.length;
    $('#vxFcF .vx-say').onclick = ev => { ev.stopPropagation(); say(c.say || c.w); };
  };
  const turn = () => { $('#vxFc').classList.toggle('on'); sfx('tick'); };
  const go = d => { VF.i = (VF.i + d + VF.order.length) % VF.order.length; paint(); };
  $('#vxFc').onclick = turn; $('#vxTurn').onclick = turn;
  $('#vxPrev').onclick = () => go(-1); $('#vxNextC').onclick = () => go(1);
  $('#vxMix').onclick = () => { VF.order = shuffle(VF.order); VF.i = 0; paint(); sfx('pop'); };
  paint();
}

/* ---------- Gửi bài (1 lần, khi xong 4 vòng) ---------- */
let vsending = false, vstate = null, verr = '';
function vstatus(){
  const el = $('#vxStatus'); if (!el) return;
  const st = VS.sent1 ? 'ok' : vstate;
  el.className = 'status ' + (st || '');
  el.innerHTML = st === 'ok' ? '✅ Your teacher has received your result!' : st === 'sending' ? '⏳ Sending your result…'
    : st === 'err' ? `⚠️ Not sent yet${verr ? ` (${esc(verr)})` : ''}. Check your internet, then tap: <button class="btn sm" type="button" id="vxResend">Send again</button>` : '';
  const b = $('#vxResend'); if (b) b.onclick = vsend;
}
function vpayload(){
  const me = lsGet(ME_KEY) || {};
  const sections = VROUNDS.map((R, i) => ({ id: String(i + 1), title: `Round ${i + 1} · ${R.name}${R.id === 'mean' ? ' (học sinh tự đánh giá)' : ''}`,
    score: vres(R.id).score, total: vres(R.id).total }));
  const q = { rec: c => `${c.w} → chọn nghĩa`, mean: c => `${c.w} → tự nhớ nghĩa`, pic: c => `${c.w} → chọn hình`, form: c => `${c.vi} → ${c.f.replace(/[{}]/g, '')}`, ctx: c => cPlain(c), old: c => cPlain(c) };
  const right = { rec: c => c.vi, mean: c => c.vi, pic: c => "hình “" + c.w + "”", form: c => fTarget(c), ctx: c => cParts(c).alts[0], old: c => `${cParts(c).alts[0]} – ${c.vi}` };
  const items = [];
  VROUNDS.forEach((R, i) => vres(R.id).wrong.forEach(x => { const c = vcards(R)[x.j]; if (!c) return;
    items.push({ sec: String(i + 1), n: c.w, q: q[R.id](c), ans: x.ans, correct: right[R.id](c), ok: false }); }));
  const hard = VL.cards.filter((c, j) => VROUNDS.filter(R => R.id !== 'old' && vres(R.id).wrong.some(x => x.j === j)).length >= 2).map(c => c.w);
  return { app: 'btvn', unit: 'PET', title: `PET Vocab ${VL.code} ${VL.title} – Week ${WEEK_NO}`, name: VS.name || me.name || '', cls: VS.cls || me.cls || '',
    sid: VS.sid, redo: 0, attempt: 1, canRetry: false,
    startedAt: VS.startedAt, submittedAt: VS.r1.at, timeTakenSec: secsBetween(VS.startedAt, VS.r1.at), leaves: VS.r1.leaves,
    score: VS.r1.score, total: VS.r1.total, sections, items,
    extras: [{ label: 'Chép từ mới vào vở', text: VS.noted ? 'Học sinh đã bấm xác nhận đã chép ' + VL.cards.length + ' từ mới vào vở.' : 'Chưa xác nhận.' },
      { label: 'Từ sai từ 2 vòng trở lên (nên ôn lại)', text: hard.join(', ') || 'Không có' },
      { label: 'Ghi chú', text: 'Mỗi vòng ' + VL.cards.length + ' từ' + (VL.old ? ' (vòng 1: ' + VL.old.length + ' từ của các tuần trước)' : '') + '. Bảng chỉ liệt kê các từ sai ở lần trả lời đầu (sau đó em được làm lại cuối vòng).' + (VROUNDS.some(R => R.id === 'mean') ? ' Vòng nhớ nghĩa là học sinh tự đánh giá.' : '') }],
    audios: [], wantsAudio: false, audio: null };
}
async function vsend(){
  if (vsending || !VS.r1 || VS.sent1) return;
  vsending = true; vstate = 'sending'; verr = ''; vstatus();
  try { await post(vpayload()); VS.sent1 = true; vsave(); vstate = 'ok'; }
  catch (err){ vstate = 'err'; verr = err && err.message ? err.message : String(err); }
  vsending = false; vstatus();
}

/* ---------- Đếm số lần rời trang (khi đang học / chơi) ---------- */
let vaway = false;
function vtrack(){
  const on = () => VS && VS.phase !== 'done' && !(VG && VG.practice);
  const go = () => { if (vaway || !on()) return; vaway = true; VS.leaves = (VS.leaves || 0) + 1; vsave(); };
  const back = () => {
    if (document.hidden || !document.hasFocus()) return;
    const was = vaway; vaway = false;
    if (was && on() && VS.leaves > 5) toast(`🕵️ ${tease('away')} <small>(left the page ${VS.leaves} times)</small>`);
  };
  document.addEventListener('visibilitychange', () => document.hidden ? go() : back());
  window.addEventListener('blur', go); window.addEventListener('focus', back);
}
