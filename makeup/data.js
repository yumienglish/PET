/* Bài học bù PET01 – 4 cặp thì (cô 27/12/2026: Thư, Trân nghỉ buổi ôn 1). Dữ liệu: cảnh giảng, câu luyện, 3 đề kiểm tra.
   Lời giảng: chữ thường = giọng Việt, [[...]] = giọng Anh. Câu luyện: mỗi điểm 3 câu (câu chính + 2 câu tương tự khi sai).
   k: mc chọn · ty gõ · or xếp từ · cl chạm manh mối · so phân loại · pk chọn thẻ · fx tìm lỗi rồi sửa. o[0] luôn là đáp án đúng (máy tự xáo);
   ~ đầu lựa chọn = đúng thì, sai chia theo chủ ngữ. c = manh mối. g = nghĩa từ. v = 3 dạng động từ. */
const TITLE = 'PET Make-up · 4 tense pairs';
const SKILL = {
  P1: ['Present simple', 'Việc lặp lại, thói quen → V(s/es).'],
  P2: ['Present continuous', 'Đang diễn ra ngay lúc này → am / is / are + V-ing.'],
  P3: ['No -ing verbs', 'need, know, want, like: không thêm -ing, kể cả khi nói về bây giờ.'],
  Q1: ['Past simple', 'Việc ngắn hoặc đã xong trong quá khứ → V2.'],
  Q2: ['Past continuous + when', 'Việc dài đang diễn ra thì bị cắt ngang → was / were + V-ing.'],
  Q3: ['while + long action', 'Sau while là việc dài (was / were + V-ing). Việc ngắn cắt ngang → V2.'],
  R1: ['Past simple: closed time', 'Thời gian đã đóng → V2, không dùng have / has.'],
  R2: ['Present perfect: open time', 'Còn nối với bây giờ → have / has + V3.'],
  R3: ['since / for', 'since + mốc bắt đầu · for + khoảng thời gian. Việc còn tới bây giờ → have / has + V3.'],
  F1: ['Past perfect', 'Việc này xảy ra trước một việc khác trong quá khứ → had + V3.'],
  F2: ['The second action', 'Việc xảy ra sau → V2.'],
  F3: ['had or has?', 'has / have nối với bây giờ. had lùi về trước một việc quá khứ.'] };
/* ---- cảnh giảng: b = từng nhịp {s lời, i ảnh, f công thức hiện thêm, e nét vẽ thêm trên đường thời gian, x hiệu ứng, n vị trí NOW, clr xóa nét cũ} ---- */
const D = (a, b, n, l) => ({ k: 'dots', a, b, n, l }), PT = (a, c, l, n) => ({ k: 'pt', a, c, l, n }), SP = (a, b, l, open) => ({ k: 'span', a, b, c: 'g', l, open });
const SCENES = {
  intro: { b: [
    { i: 'c-12', now: .5, s: 'Chào em. Hôm nay mình học bốn cặp thì, chỉ bằng bốn câu hỏi.' },
    { s: 'Mỗi câu tiếng Anh đều giấu một manh mối về thời gian. Tìm ra manh mối là chọn đúng thì.', e: [PT(.2, 'r'), SP(.3, .44), D(.6, .94, 5)] },
    { s: 'Học tới đâu, em làm thử tới đó. Cuối bài có một bài kiểm tra ngắn. Mình bắt đầu nhé!' }] },
  '1a': { b: [
    { i: 'a-1', now: .5, s: 'Đây là Linh. Sáng nào đi học, Linh cũng mặc đồng phục.', e: [D(.04, .96, 9, 'every day')] },
    { s: '[[Linh wears a uniform every day.]] Việc lặp đi lặp lại, mình dùng thì hiện tại đơn.', f: ['↻ again and again', 'V (s / es)'] },
    { i: 'a-2', clr: 1, s: 'Còn bây giờ thì sao? Linh đang thử áo khoác trong tiệm, ngay lúc này.', e: [SP(.36, .64, 'right now')] },
    { s: '[[Linh is trying on a coat right now.]] Việc đang diễn ra, mình dùng [[am, is, are]], cộng động từ thêm [[I N G]].', f: ['● now', 'am / is / are + V-ing'] },
    { s: 'Vậy câu hỏi số một là: việc này lặp lại, hay đang diễn ra ngay bây giờ?', big: 'Lặp lại hay đang diễn ra?' }] },
  '1b': { b: [
    { i: 'b-3', now: .5, s: 'Có vài động từ rất đặc biệt: [[need, know, want, like]].', f: ['need · know · want · like', '✗ -ing'], e: [SP(.36, .64, 'now')] },
    { s: 'Chúng không thêm [[I N G]]. Dù là ngay bây giờ, em vẫn nói: [[I need my gloves now.]]' }] },
  '2a': { b: [
    { i: 'a-5', now: .86, s: 'Tối qua, Nam vừa đi bộ vừa nhìn điện thoại. Việc này kéo dài một lúc.', e: [SP(.1, .62, 'look at his phone')] },
    { i: 'a-6', x: 'hit', s: 'Rồi, rầm! Cậu ấy đụng cột đèn. Việc này rất ngắn, và nó cắt ngang.', e: [Object.assign(PT(.44, 'r', 'hit a lamp'), { up: 1 })] },
    { s: '[[Nam was looking at his phone when he hit a lamp.]]' },
    { s: 'Việc dài: [[was]] hoặc [[were]], cộng động từ thêm [[I N G]]. Việc ngắn cắt ngang: quá khứ đơn.', f: ['〰 long', 'was / were + V-ing', '● short', 'V2'] },
    { s: 'Câu hỏi số hai: việc nào dài, việc nào ngắn?', big: 'Việc nào dài, việc nào ngắn?' }] },
  '2b': { b: [
    { i: 'b-8', x: 'rain', now: .86, s: 'Bây giờ tới [[while]]. Ngay sau [[while]] là việc dài.', e: [SP(.1, .62, 'have a picnic')] },
    { s: '[[While they were having a picnic, it started to rain.]]', e: [Object.assign(PT(.44, 'r', 'start to rain'), { up: 1 })], f: ['while', 'was / were + V-ing'] },
    { i: 'c-11', clr: 1, s: 'Còn việc đã xong hẳn, có mốc thời gian quá khứ, thì chỉ cần quá khứ đơn. [[Linh won a competition in 2019.]]', e: [PT(.3, 'r', 'in 2019')], f: ['yesterday · last … · … ago · in 2019', 'V2'] }] },
  '3a': { b: [
    { i: 'e-7', now: .84, s: 'Tối qua Hoa đi xem nhạc kịch. Tối qua đã qua rồi, giống như một chiếc hộp đã đóng.', e: [{ k: 'box', a: .3, b: .56, c: 'r', l: 'last night' }, { k: 'pt', a: .43, c: 'r' }] },
    { s: '[[Hoa went to a musical last night.]] Thời gian đã đóng thì dùng quá khứ đơn.', f: ['▣ closed', 'V2'] },
    { i: 'e-9', clr: 1, s: 'Còn đây là Duy. Từ trước tới nay, Duy đã đi xem xiếc ba lần. Khi nào? Không quan trọng.', e: [{ k: 'pt', a: .12, c: 'g' }, { k: 'pt', a: .32, c: 'g' }, { k: 'pt', a: .52, c: 'g' }, { k: 'arc', a: .3, b: .84, c: 'g', l2: '3 times' }] },
    { s: '[[Duy has been to a circus three times.]] Mình đang kể kinh nghiệm, tính tới bây giờ.' },
    { i: 'e-2', clr: 1, s: 'Và tuần này thì chưa hết. [[Nam has posted two videos so far this week.]] Bạn ấy vẫn còn đăng thêm được.', e: [{ k: 'open', a: .42, b: .84, c: 'g', l: 'so far' }, { k: 'pt', a: .53, c: 'g' }, { k: 'pt', a: .68, c: 'g' }] },
    { s: 'Còn nối với bây giờ thì dùng [[have]] hoặc [[has]], cộng động từ cột ba.', f: ['▷ open', 'have / has + V3'] },
    { s: 'Câu hỏi số ba: thời gian đã đóng, hay còn mở?', big: 'Đã đóng hay còn mở?' }] },
  '3b': { b: [
    { i: 'e-8', now: .84, s: '[[They became famous in 2022.]] Đây là lúc bắt đầu.', e: [PT(.24, 'r', 'in 2022')] },
    { s: 'Từ đó tới giờ, họ vẫn nổi tiếng. Đường này nối liền tới bây giờ. [[They have been famous since 2022.]]', e: [{ k: 'bar', a: .24, b: .84, c: 'g' }] },
    { s: '[[Since]] đi với mốc bắt đầu. [[For]] đi với khoảng thời gian. [[Since 2022. For four years.]]', f: ['since', '2022 · May · Monday', 'for', 'four years · a week'] }] },
  '4a': { b: [
    { i: 'a-8', now: .88, s: 'Nam chạy hết tốc lực tới phòng thi. Nhưng kìa, cửa phòng sắp đóng!' },
    { i: 'a-9', s: 'Khi cậu ấy tới nơi, bài thi đã bắt đầu rồi.', e: [PT(.26, 'g', 'start', '1'), PT(.56, 'r', 'arrive', '2')] },
    { s: '[[When Nam arrived, the exam had started.]]' },
    { s: 'Cả hai việc đều ở quá khứ. Việc xảy ra trước: [[had]], cộng động từ cột ba. Việc xảy ra sau: quá khứ đơn.', f: ['❶ first', 'had + V3', '❷ second', 'V2'] },
    { s: 'Câu hỏi số bốn: việc nào xảy ra trước?', big: 'Việc nào xảy ra trước?' }] },
  '4b': { b: [
    { i: 'c-8', now: .88, s: '[[After Vy had finished her homework, she went out.]] Sau [[after]] là việc số một.', e: [PT(.26, 'g', 'finish', '1'), PT(.56, 'r', 'go out', '2')], f: ['after', '❶ had + V3'] },
    { s: '[[Vy had finished her homework before she went out.]] Sau [[before]] là việc số hai.', f: ['before', '❷ V2'] },
    { i: 'b-12', clr: 1, s: 'Cẩn thận với [[has]] và [[had]]. [[Hoa was happy because she had passed the exam.]] Vui là chuyện quá khứ, thi đậu còn trước đó nữa, nên dùng [[had]].', e: [PT(.26, 'g', 'pass', '1'), PT(.56, 'r', 'be happy', '2')] }] },
  recap: { b: [
    { i: 'c-12', now: .84, s: 'Bốn cặp thì, bốn câu hỏi. Mình nhắc lại thật nhanh nhé.' },
    { i: 'a-2', clr: 1, now: .5, s: 'Một. Lặp lại, hay đang diễn ra?', e: [D(.04, .96, 9), SP(.38, .62)], big: '1 · Lặp lại hay đang diễn ra?' },
    { i: 'a-6', clr: 1, now: .86, s: 'Hai. Việc nào dài, việc nào ngắn?', e: [SP(.1, .62), PT(.44, 'r')], big: '2 · Việc nào dài, việc nào ngắn?' },
    { i: 'e-7', clr: 1, now: .84, s: 'Ba. Thời gian đã đóng, hay còn mở?', e: [{ k: 'box', a: .1, b: .34, c: 'r' }, { k: 'open', a: .5, b: .84, c: 'g' }], big: '3 · Đã đóng hay còn mở?' },
    { i: 'a-9', clr: 1, now: .88, s: 'Bốn. Việc nào xảy ra trước?', e: [PT(.26, 'g', '', '1'), PT(.56, 'r', '', '2')], big: '4 · Việc nào xảy ra trước?' },
    { s: 'Tiếp theo là bài kiểm tra hai mươi câu. Đọc kỹ, tìm manh mối rồi mới chọn. Chúc em làm tốt!' }] } };
/* ---- lời nhắc bằng giọng khi sai (theo kỹ năng) ---- */
const HINTS = {
  P1: 'Việc này lặp đi lặp lại, nên mình dùng hiện tại đơn.', P2: 'Việc này đang diễn ra, nên cần [[am, is]] hoặc [[are]], cộng động từ thêm [[I N G]].', P3: '[[Need, know, want, like]] thì không thêm [[I N G]].',
  Q1: 'Việc này ngắn, hoặc đã xong rồi, nên mình dùng quá khứ đơn.', Q2: 'Đây là việc dài, bị việc khác cắt ngang. Mình dùng [[was]] hoặc [[were]], cộng động từ thêm [[I N G]].', Q3: 'Nhớ nhé: sau [[while]] là việc dài. Việc ngắn thì dùng quá khứ đơn.',
  R1: 'Thời gian này đã đóng rồi, nên mình dùng quá khứ đơn.', R2: 'Việc này còn nối với bây giờ, nên mình dùng [[have]] hoặc [[has]], cộng động từ cột ba.', R3: '[[Since]] đi với mốc bắt đầu, [[for]] đi với khoảng thời gian.',
  F1: 'Việc này xảy ra trước, nên mình dùng [[had]], cộng động từ cột ba.', F2: 'Việc này xảy ra sau, nên mình chỉ dùng quá khứ đơn.', F3: '[[Has]] nối với bây giờ. [[Had]] thì lùi về trước một việc trong quá khứ.' };
const m = (s, o, c, x) => Object.assign({ k: 'mc', s, o, c }, x), y = (s, a, c, x) => Object.assign({ k: 'ty', s, a: [].concat(a), c }, x);
const cl = (w, a, x) => Object.assign({ k: 'cl', w, a }, x), so = (b, c, x) => Object.assign({ k: 'so', b, c }, x), or = (t, x) => Object.assign({ k: 'or', t }, x), pk = (q, s, o, x) => Object.assign({ k: 'pk', q, s, o }, x), fx = (w, a, o, x) => Object.assign({ k: 'fx', w, a, o }, x);
const BP = ['V (s / es)', 'am / is / are + V\u2011ing'], BR = ['CLOSED → V2', 'OPEN → have / has + V3'], BS = ['since', 'for'];
/* ---- 4 vụ ---- */
const CASES = [
  { n: 1, name: 'Again and again, or now?', vi: 'Lặp lại hay đang diễn ra?', img: 'a-2', st: ['1a',
    ['P1', cl(['Linh', 'plays', 'the guitar', 'every evening.'], 3, { i: 'a-4' }), cl(['My dad', 'usually', 'goes', 'to work by bus.'], 1), cl(['We', 'have', 'English', 'on Mondays.'], 3)],
    ['P1', so(BP, [['every day', 0], ['right now', 1], ['usually', 0], ['Look!', 1], ['hardly ever', 0], ['at the moment', 1]], { g: 'hardly ever = hiếm khi · at the moment = ngay lúc này' }), so(BP, [['always', 0], ['now', 1], ['never', 0], ['Listen!', 1]]), so(BP, [['at the moment', 1], ['often', 0], ['on Sundays', 0], ['Look!', 1]])],
    ['P1', m('Duy ___ a suit to work every day.', ['wears', 'is wearing', '~wear'], 'every day', { i: 'b-1', g: 'suit = bộ com-lê' }), m('Anna is a designer. She ___ clothes every day.', ['designs', 'is designing', '~design'], 'every day', { i: 'b-4', g: 'design = thiết kế' }), m('My school always ___ at seven.', ['starts', 'is starting', '~start'], 'always')],
    ['P2', m('Put on your gloves! It ___.', ['is snowing', 'snows', '~are snowing'], 'Put on your gloves!', { i: 'b-3', g: 'gloves = găng tay' }), m('Be quiet! The baby ___.', ['is sleeping', 'sleeps', '~are sleeping'], 'Be quiet!'), m('Duy isn\'t at work today. He ___ TV at the moment.', ['is watching', 'watches', '~are watching'], 'at the moment', { i: 'b-2' })],
    '1b',
    ['P3', fx(['I', 'am needing', 'a new phone', 'now.'], 1, ['need', '~needs', 'am need'], { i: 'a-6' }), fx(['She', 'is knowing', 'the answer', 'now.'], 1, ['knows', '~know', 'is know']), fx(['We', 'are wanting', 'some water', 'now.'], 1, ['want', '~wants', 'are want'])],
    ['P2', y('Listen! They ___ your song. (play)', 'are playing', 'Listen!', { i: 'e-8' }), y('Look! Nam ___ in the rain. (dance)', 'is dancing', 'Look!'), y('I ___ a film at the moment. (watch)', 'am watching', 'at the moment')],
    ['P1', y('Linh ___ to school by bike every day. (go)', 'goes', 'every day'), y('My brother ___ football on Sundays. (play)', 'plays', 'on Sundays'), y('Mai often ___ videos online. (watch)', 'watches', 'often')]] },
  { n: 2, name: 'Long or short?', vi: 'Việc nào dài, việc nào ngắn?', img: 'a-6', st: ['2a',
    ['Q2', pk('Which action is LONG?', 'Mai was cooking when the lights went out.', ['cook', 'the lights go out'], { i: 'b-7', g: 'the lights go out = đèn tắt, mất điện' }), pk('Which action is LONG?', 'I was watching a film when the phone rang.', ['watch a film', 'the phone rings']), pk('Which action is LONG?', 'They were walking home when they saw a dog.', ['walk home', 'see a dog'])],
    ['Q2', m('Mai ___ dinner when the lights suddenly went out.', ['was cooking', 'cooked', '~were cooking'], 'when the lights suddenly went out', { i: 'b-7', g: 'suddenly = bỗng nhiên' }), m('We ___ a picnic when it suddenly started to rain.', ['were having', 'had', '~was having'], 'when it suddenly started to rain', { i: 'b-8' }), m('I ___ home when I suddenly saw a snake.', ['was walking', 'walked', '~were walking'], 'when I suddenly saw a snake')],
    ['Q1', m('She was singing when she ___ off the stage.', ['fell', 'was falling', 'falls'], 'was singing = việc dài', { i: 'c-3', g: 'stage = sân khấu', v: 'fall – fell – fallen' }), m('We were watching TV when the phone ___.', ['rang', 'was ringing', 'rings'], 'were watching = việc dài', { v: 'ring – rang – rung' }), m('He was running when he ___ his leg.', ['broke', 'was breaking', 'breaks'], 'was running = việc dài', { v: 'break – broke – broken' })],
    '2b',
    ['Q3', or(['While', 'we', 'were camping,', 'a monkey', 'took', 'our food.'], { g: 'camp = cắm trại' }), or(['While', 'I', 'was cooking,', 'the phone', 'rang.']), or(['While', 'they', 'were playing,', 'it', 'started', 'to rain.'])],
    ['Q1', m('Duy ___ a new laptop last week.', ['bought', 'was buying', 'buys'], 'last week', { v: 'buy – bought – bought' }), m('I ___ to Da Lat two years ago.', ['went', 'was going', 'go'], 'two years ago', { v: 'go – went – gone' }), m('They ___ the match 3–1 yesterday.', ['won', 'were winning', 'win'], 'yesterday', { v: 'win – won – won' })],
    ['Q2', y('I ___ a film when the phone suddenly rang. (watch)', 'was watching', 'when the phone suddenly rang', { i: 'b-2' }), y('They ___ football when it suddenly started to rain. (play)', 'were playing', 'when it suddenly started to rain'), y('Mai ___ when the dog suddenly jumped on her bed. (sleep)', 'was sleeping', 'when the dog suddenly jumped')],
    ['Q3', fx(['While she', 'was running,', 'she', 'was falling', 'over.'], 3, ['fell', 'falls', 'fall'], { v: 'fall – fell – fallen', g: 'fall over = té ngã' }), fx(['While we', 'were eating,', 'the lights', 'were going', 'out.'], 3, ['went', 'go', 'goes'], { v: 'go – went – gone' }), fx(['While he', 'was cooking,', 'he', 'was cutting', 'his finger.'], 3, ['cut', 'cuts', 'cutted'], { v: 'cut – cut – cut' })]] },
  { n: 3, name: 'Closed or open?', vi: 'Thời gian đã đóng hay còn mở?', img: 'e-9', st: ['3a',
    ['R1', so(BR, [['yesterday', 0], ['so far', 1], ['two days ago', 0], ['since 2022', 1], ['in 2022', 0], ['all my life', 1]], { g: 'so far = tính tới giờ · all my life = cả đời mình tới nay' }), so(BR, [['last night', 0], ['so far', 1], ['since May', 1], ['last year', 0]], { g: 'so far = tính tới giờ' }), so(BR, [['since 2020', 1], ['in 2020', 0], ['an hour ago', 0], ['up to now', 1]], { g: 'up to now = cho tới giờ' })],
    ['R1', m('The show ___ ten minutes ago.', ['started', 'has started', 'starts'], 'ten minutes ago', { i: 'e-1' }), m('We ___ the tickets last Saturday.', ['bought', 'have bought', 'buy'], 'last Saturday', { i: 'e-4', v: 'buy – bought – bought' }), m('I ___ my best friend in 2023.', ['met', 'have met', 'meet'], 'in 2023', { v: 'meet – met – met' })],
    ['R2', m('Nam ___ three videos so far this week.', ['has posted', 'is posting', '~have posted'], 'so far this week', { i: 'e-2', g: 'so far = tính tới giờ' }), m('I ___ a fashion show. I want to see one someday!', ['have never seen', 'didn\'t see', '~has never seen'], 'never (từ trước tới nay)', { i: 'e-10', v: 'see – saw – seen' }), m('Have you ever ___ sushi?', ['eaten', 'ate', 'eat'], 'Have … ever', { i: 'c-10', v: 'eat – ate – eaten' })],
    '3b',
    ['R3', so(BS, [['2022', 0], ['two weeks', 1], ['Monday', 0], ['ten years', 1], ['June', 0], ['a long time', 1]]), so(BS, [['last year', 0], ['three days', 1], ['eight o\'clock', 0], ['six months', 1]]), so(BS, [['five minutes', 1], ['2020', 0], ['a week', 1], ['yesterday', 0]])],
    ['R3', m('Danny started this channel in 2023. He ___ it for three years.', ['has had', 'has', '~have had'], 'for three years', { i: 'e-5', g: 'channel = kênh (video)', v: 'have – had – had' }), m('Vy ___ here since 2020.', ['has lived', 'lives', '~have lived'], 'since 2020'), m('I ___ her since primary school.', ['have known', 'know', '~has known'], 'since primary school', { v: 'know – knew – known' })],
    ['R1', y('Hoa ___ her profile last month. (update)', 'updated', 'last month', { i: 'e-6', g: 'update = cập nhật' }), y('We ___ that film last week. (see)', 'saw', 'last week', { v: 'see – saw – seen' }), y('I ___ my phone yesterday. (lose)', 'lost', 'yesterday', { v: 'lose – lost – lost' })],
    ['R2', y('I ___ this film twice so far. (see)', 'have seen', 'so far', { i: 'c-2', v: 'see – saw – seen', g: 'twice = 2 lần' }), y('She ___ three books so far this month. (read)', 'has read', 'so far this month', { v: 'read – read – read' }), y('We ___ here since 2021. (live)', ['have lived', 'have been living'], 'since 2021')]] },
  { n: 4, name: 'Which came first?', vi: 'Việc nào xảy ra trước?', img: 'a-9', st: ['4a',
    ['F1', pk('Which happened FIRST?', 'The train had left before Vy got to the station.', ['The train left.', 'Vy got to the station.'], { i: 'b-11' }), pk('Which happened FIRST?', 'When Duy arrived, everyone had gone home.', ['Everyone went home.', 'Duy arrived.'], { i: 'c-7' }), pk('Which happened FIRST?', 'Mai was full because she had eaten a pizza.', ['Mai ate a pizza.', 'Mai was full.'], { g: 'full = no bụng' })],
    ['F1', m('He had no essay because the dog ___ it.', ['had eaten', 'has eaten', 'eats'], 'He had no essay (quá khứ)', { i: 'c-9', g: 'essay = bài luận', v: 'eat – ate – eaten' }), m('The classroom was empty. Everyone ___ home.', ['had gone', 'has gone', 'goes'], 'was empty (quá khứ)', { i: 'c-7', g: 'empty = trống', v: 'go – went – gone' }), m('Nam was sad because he ___ his phone.', ['had lost', 'has lost', 'loses'], 'was sad (quá khứ)', { v: 'lose – lost – lost' })],
    '4b',
    ['F2', m('After we had eaten, we ___ for a walk.', ['went', 'had gone', 'go'], 'After we had eaten = việc 1', { v: 'go – went – gone' }), m('After she had locked the door, she ___ to bed.', ['went', 'had gone', 'goes'], 'After she had locked = việc 1', { g: 'lock = khóa', v: 'go – went – gone' }), m('He had saved a lot of money before he ___ a bike.', ['bought', 'had bought', 'buys'], 'before + việc 2', { g: 'save = để dành', v: 'buy – bought – bought' })],
    ['F1', or(['When', 'we', 'arrived,', 'the lesson', 'had begun.'], { i: 'a-8', v: 'begin – began – begun' }), or(['When', 'I', 'called,', 'she', 'had left.'], { v: 'leave – left – left' }), or(['When', 'they', 'got there,', 'the film', 'had started.'])],
    ['F3', m('Hoa was happy because she ___ the exam.', ['had passed', 'has passed', 'passes'], 'was happy (quá khứ)', { i: 'b-12', g: 'pass = thi đậu' }), m('Look! Someone ___ the window. We must tell the teacher.', ['has broken', 'had broken', 'breaks'], 'Look! (bây giờ còn thấy)', { v: 'break – broke – broken' }), m('Linh was tired because she ___ all day.', ['had worked', 'has worked', 'works'], 'was tired (quá khứ)')],
    ['F1', y('By the time Nam arrived, the exam ___. (start)', ['had started', 'had already started'], 'By the time Nam arrived', { i: 'a-9', g: 'by the time = trước lúc, tới lúc' }), y('By the time we got home, Dad ___ dinner. (cook)', ['had cooked', 'had already cooked'], 'By the time we got home', { g: 'by the time = trước lúc, tới lúc' }), y('By the time we got there, the shop ___. (close)', ['had closed', 'had already closed'], 'By the time we got there', { g: 'by the time = trước lúc, tới lúc' })],
    ['F3', fx(['When', 'we', 'arrived,', 'the bus', 'has left.'], 4, ['had left', 'have left', 'leaves'], { v: 'leave – left – left' }), fx(['She', 'was tired', 'because she', 'has slept', 'badly.'], 3, ['had slept', 'have slept', 'sleeps'], { v: 'sleep – slept – slept' }), fx(['The garden', 'was white', 'because it', 'has snowed', 'all night.'], 3, ['had snowed', 'have snowed', 'snows'])]] }];
/* ---- 3 đề kiểm tra (20 câu, mỗi vụ 5 câu) ---- */
const TESTS = [[
  ['P1', m('My mum hardly ever ___ coffee.', ['drinks', 'is drinking', '~drink'], 'hardly ever', { g: 'hardly ever = hiếm khi' })],
  ['P2', m('Sorry, I can\'t talk now. I ___ lunch.', ['am having', 'have', '~is having'], 'can\'t talk now')],
  ['P3', m('Duy ___ a pen now. Can you help him?', ['needs', 'is needing', '~need'], 'need')],
  ['P2', y('Look! It ___. (rain)', 'is raining', 'Look!')],
  ['P1', y('Duy ___ his teeth twice a day. (brush)', 'brushes', 'twice a day')],
  ['Q2', m('We ___ dinner when someone suddenly knocked on the door.', ['were having', 'have', '~was having'], 'when someone suddenly knocked', { g: 'knock = gõ cửa' })],
  ['Q1', m('I was riding home when I ___ an accident.', ['saw', 'was seeing', 'see'], 'was riding = việc dài', { v: 'see – saw – seen' })],
  ['Q3', m('While Mai ___, her brother took her phone.', ['was sleeping', 'is sleeping', '~were sleeping'], 'While')],
  ['Q1', y('They ___ to Hue last summer. (go)', 'went', 'last summer', { v: 'go – went – gone' })],
  ['Q2', y('Nam ___ his essay when his pen suddenly stopped working. (write)', 'was writing', 'when his pen suddenly stopped')],
  ['R1', m('The match ___ five minutes ago.', ['finished', 'has finished', 'finishes'], 'five minutes ago')],
  ['R2', m('I ___ four emails so far today.', ['have sent', 'am sending', '~has sent'], 'so far today', { v: 'send – sent – sent' })],
  ['R2', m('She ___ a famous person in her life.', ['has never met', 'is never meeting', '~have never met'], 'never … in her life', { v: 'meet – met – met' })],
  ['R3', m('We have lived here ___ ten years.', ['for', 'since', 'in'], 'ten years = khoảng thời gian')],
  ['R3', y('Linh ___ this phone since 2022. (have)', 'has had', 'since 2022', { v: 'have – had – had' })],
  ['F1', m('When we got to the station, we were sad. The bus ___.', ['had left', 'has left', 'leaves'], 'When we got … (việc sau)', { v: 'leave – left – left' })],
  ['F3', m('The street was wet because it ___.', ['had rained', 'has rained', 'rains'], 'was wet (quá khứ)')],
  ['F2', m('After I had finished my homework, I ___ to bed.', ['went', 'had gone', 'go'], 'After I had finished = việc 1', { v: 'go – went – gone' })],
  ['F1', y('By the time the teacher came, we ___ the room. (clean)', ['had cleaned', 'had already cleaned'], 'By the time the teacher came')],
  ['F1', pk('Which happened FIRST?', 'When Duy came, Mai had cooked dinner.', ['Mai cooked dinner.', 'Duy came.'])]
], [
  ['P1', m('Our English lesson always ___ at seven.', ['starts', 'is starting', '~start'], 'always')],
  ['P2', m('Where\'s Linh? – She ___ on the phone right now.', ['is talking', 'talks', '~are talking'], 'right now')],
  ['P3', m('I ___ the answer now. It\'s B!', ['know', 'am knowing', '~knows'], 'know')],
  ['P2', y('Listen! Someone ___ the piano. (play)', 'is playing', 'Listen!')],
  ['P1', y('My sister ___ English on Mondays. (study)', 'studies', 'on Mondays')],
  ['Q2', m('The students ___ a test when the bell suddenly rang.', ['were doing', 'do', '~was doing'], 'when the bell suddenly rang')],
  ['Q1', m('He was climbing a tree when he ___ a snake.', ['saw', 'was seeing', 'sees'], 'was climbing = việc dài', { v: 'see – saw – seen' })],
  ['Q3', m('While we ___ for the bus, we met our teacher.', ['were waiting', 'are waiting', '~was waiting'], 'While')],
  ['Q1', y('I ___ a new bag yesterday. (buy)', 'bought', 'yesterday', { v: 'buy – bought – bought' })],
  ['Q2', y('Mai ___ home when it suddenly started to rain. (walk)', 'was walking', 'when it suddenly started to rain')],
  ['R1', m('My aunt ___ a baby in 2024.', ['had', 'has had', 'has'], 'in 2024', { v: 'have – had – had' })],
  ['R2', m('Duy ___ two goals so far in this match.', ['has scored', 'is scoring', '~have scored'], 'so far', { g: 'score a goal = ghi bàn' })],
  ['R2', m('Have you ever ___ a horse?', ['ridden', 'rode', 'ride'], 'Have … ever', { v: 'ride – rode – ridden' })],
  ['R3', m('They have been friends ___ 2019.', ['since', 'for', 'in'], '2019 = mốc bắt đầu')],
  ['R2', y('I ___ this book three times so far. (read)', 'have read', 'so far', { v: 'read – read – read' })],
  ['F1', m('I was hungry because I ___ my lunch at home.', ['had left', 'have left', 'leave'], 'was hungry (quá khứ)', { v: 'leave – left – left' })],
  ['F3', m('The kitchen was dirty. Nobody ___ it.', ['had cleaned', 'has cleaned', 'cleans'], 'was dirty (quá khứ)')],
  ['F2', m('After they had eaten, they ___ football.', ['played', 'had played', 'play'], 'After they had eaten = việc 1')],
  ['F1', y('By the time we got to the cinema, the film ___. (start)', ['had started', 'had already started'], 'By the time we got to the cinema')],
  ['F1', pk('Which happened FIRST?', 'Before Vy went to school, she had fed the dog.', ['Vy fed the dog.', 'Vy went to school.'], { g: 'feed – fed – fed = cho ăn' })]
], [
  ['P1', m('My grandfather ___ up at five every morning.', ['gets', 'is getting', '~get'], 'every morning')],
  ['P2', m('Don\'t turn off the TV. I ___ it!', ['am watching', 'watch', '~is watching'], 'Don\'t turn off the TV', { g: 'turn off = tắt' })],
  ['P3', m('Mai ___ to go home now.', ['wants', 'is wanting', '~want'], 'want')],
  ['P2', y('Be quiet! The students ___ a test. (do)', 'are doing', 'Be quiet!')],
  ['P1', y('He often ___ his homework late at night. (do)', 'does', 'often')],
  ['Q2', m('My parents ___ TV when I came home last night.', ['were watching', 'are watching', '~was watching'], 'when I came home')],
  ['Q1', m('She was cooking when she ___ her hand.', ['burned', 'was burning', 'burns'], 'was cooking = việc dài', { g: 'burn = làm bỏng' })],
  ['Q3', m('While Duy ___ a video, the cat jumped on his head.', ['was making', 'is making', '~were making'], 'While')],
  ['Q1', y('We ___ a great film two days ago. (see)', 'saw', 'two days ago', { v: 'see – saw – seen' })],
  ['Q2', y('I ___ to music when Mum suddenly came in. (listen)', 'was listening', 'when Mum suddenly came in')],
  ['R1', m('She ___ her leg last month.', ['broke', 'has broken', 'breaks'], 'last month', { v: 'break – broke – broken' })],
  ['R2', m('We ___ ten units so far this year.', ['have finished', 'are finishing', '~has finished'], 'so far this year')],
  ['R2', m('Nam ___ a whale, but he wants to see one someday.', ['has never seen', 'didn\'t see', '~have never seen'], 'never (từ trước tới nay)', { g: 'whale = cá voi', v: 'see – saw – seen' })],
  ['R3', m('I have known Vy ___ a long time.', ['for', 'since', 'in'], 'a long time = khoảng thời gian')],
  ['R3', y('My dad ___ this car since 2018. (have)', 'has had', 'since 2018', { v: 'have – had – had' })],
  ['F1', m('I opened the fridge and saw that someone ___ my cake.', ['had eaten', 'has eaten', 'eats'], 'opened, saw (quá khứ)', { g: 'fridge = tủ lạnh', v: 'eat – ate – eaten' })],
  ['F3', m('Linh was tired because she ___ badly.', ['had slept', 'has slept', 'sleeps'], 'was tired (quá khứ)', { v: 'sleep – slept – slept' })],
  ['F2', m('After he had read the message, he ___ his mum.', ['called', 'had called', 'calls'], 'After he had read = việc 1')],
  ['F1', y('By the time I woke up, Mum ___ to work. (go)', ['had gone', 'had already gone'], 'By the time I woke up', { v: 'go – went – gone' })],
  ['F1', pk('Which happened FIRST?', 'When the police arrived, the man had run away.', ['The man ran away.', 'The police arrived.'], { g: 'run away = bỏ chạy' })]
]];
/* câu hoàn chỉnh (đọc bằng giọng Anh sau khi trả lời) */
const fullOf = q => q.k === 'mc' ? q.s.replace('___', q.o[0]) : q.k === 'ty' ? q.s.replace('___', q.a[0]).replace(/ \([a-z ]+\)$/, '') : q.k === 'or' ? q.t.join(' ') : q.k === 'cl' ? q.w.join(' ') : q.k === 'fx' ? q.w.map((w, i) => i === q.a ? q.o[0] + (/[.,]$/.exec(w) || [''])[0] : w).join(' ') : q.k === 'pk' ? q.s : '';
if (typeof module !== 'undefined') module.exports = { SCENES, HINTS, CASES, TESTS, SKILL, fullOf };
