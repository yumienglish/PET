/* Bài học bù PET01 – 4 cặp thì (27/12/2026). Dữ liệu: cảnh giảng, câu luyện, 3 đề kiểm tra.
   Lời giảng: chữ thường = giọng Việt, [[...]] = giọng Anh. Câu luyện: mỗi điểm 3 câu (câu chính + 2 câu tương tự khi sai).
   k: mc chọn · ty gõ · or xếp từ · cl chạm adv of time · so phân loại · pk chọn thẻ · fx tìm lỗi rồi sửa. o[0] luôn là đáp án đúng (máy tự xáo);
   ~ đầu lựa chọn = đúng thì, sai chia theo chủ ngữ. c = adv of time / dấu hiệu. g = nghĩa từ. v = 3 dạng động từ. */
const TITLE = 'PET Make-up · 4 tense pairs';
/* kỹ năng: [tên, công thức, mẹo] – hiện khi sai */
const SKILL = {
  P1: ['Present simple', 'Thói quen → V(s/es)', 'He · She · It → thêm s'],
  P2: ['Present continuous', 'Đang xảy ra → am / is / are + V-ing', 'now · Look! · Listen! → V-ing'],
  P3: ['No -ing verbs', 'need · know · want · like → không -ing', 'Cần, biết, muốn, thích: miễn -ing'],
  Q1: ['Past simple', 'Ngắn, đã xong → V2', 'yesterday · last … · … ago → V2'],
  Q2: ['Past continuous', 'Dài → was / were + V-ing', 'when + việc NGẮN'],
  Q3: ['while', 'while + việc DÀI (was / were + V-ing)', 'while dài hơn when → đi với việc DÀI'],
  R1: ['Past simple', 'Nói rõ WHEN → V2', 'yesterday · last … · … ago · in 2022 → V2'],
  R2: ['Present perfect', 'Không rõ WHEN / chưa xong → have / has + V3', 'so far · ever · never · since · for'],
  R3: ['since / for', 'since + mốc · for + khoảng → have / has + V3', 'Since = Start · fOr = khOảng'],
  F1: ['Past perfect', 'Việc trước → had + V3', 'By the time …, → had + V3'],
  F2: ['after / before', 'Việc sau → V2', 'After = A = việc ❶ · Before = B = việc ❷'],
  F3: ['had or has', 'Câu kia V2 → had + V3', 'Quá khứ đi với had, hiện tại đi với has'] };
/* bảng chốt của từng phần: [khi nào, công thức, ví dụ], tip = mẹo. Dùng khi xem lại, trước bài kiểm tra và khi phải chép vào vở */
const BOARD = {
  1: { t: 'Present simple – Present continuous', r: [['Thói quen', 'V (s / es)', 'every day · usually · never'], ['Đang xảy ra', 'am / is / are + V-ing', 'now · at the moment · Look!']], tip: ['He · She · It → thêm s', 'need · know · want · like → ✗ -ing'] },
  2: { t: 'Past simple – Past continuous', r: [['Ngắn, đã xong', 'V2', 'yesterday · last week · two days ago'], ['Dài', 'was / were + V-ing', 'while …']], tip: ['while (dài) + việc DÀI', 'when (ngắn) + việc NGẮN'] },
  3: { t: 'Past simple – Present perfect', r: [['Rõ WHEN', 'V2', 'yesterday · in 2022 · … ago'], ['Không rõ WHEN, chưa xong', 'have / has + V3', 'so far · ever · never · since · for']], tip: ['Since = Start (mốc): since 2022', 'fOr = khOảng: for two years'] },
  4: { t: 'Past perfect – Past simple', r: [['Việc trước ❶', 'had + V3', 'after …'], ['Việc sau ❷', 'V2', 'before …']], tip: ['After = A = ❶ → had + V3', 'Before = B = ❷ → V2'] } };
/* mở bài: 4 câu, chỉ 1 câu đúng */
const HOOK = { i: 'a-6', o: ['I am needing a new phone.', 'While Nam walked, he was hitting a lamp.', 'I have seen Linh yesterday.', 'When I arrived, the bus had left.'], a: 3 };
/* ---- cảnh giảng: b = từng nhịp {s lời đọc, h chữ hiện (<b> động từ, <u> adv of time), i ảnh, f công thức, tip mẹo, e nét trên đường thời gian, x hiệu ứng, now vị trí NOW, clr xóa nét cũ} ---- */
const DT = (a, b, n, l) => ({ k: 'dots', a, b, n, l }), PT = (a, c, l, n) => ({ k: 'pt', a, c, l, n }), SP = (a, b, l) => ({ k: 'span', a, b, c: 'g', l });
const SCENES = {
  '1a': { b: [
    { i: 'a-1', now: .5, s: '[[Linh wears a uniform every day.]]', h: 'Linh <b>wears</b> a uniform <u>every day</u>.', e: [DT(.04, .96, 9, 'every day')] },
    { s: 'Thói quen. [[He, she, it]]: thêm [[S]].', f: ['Thói quen', 'V (s / es)'], tip: 'He · She · It → thêm <b>s</b>' },
    { i: 'a-2', clr: 1, s: '[[Linh is trying on a coat right now.]]', h: 'Linh <b>is trying on</b> a coat <u>right now</u>.', e: [SP(.36, .64, 'right now')] },
    { s: 'Đang xảy ra. [[Now! Look! Listen!]]', f: ['Đang xảy ra', 'am / is / are + V-ing'], tip: 'now · Look! · Listen! → <b>V-ing</b>' }] },
  '1b': { b: [
    { i: 'b-3', now: .5, s: '[[I need my gloves now.]]', h: 'I <b>need</b> my gloves <u>now</u>.', e: [SP(.36, .64, 'now')] },
    { s: 'Cần, biết, muốn, thích: miễn [[I N G]]!', f: ['need · know · want · like', '✗ -ing'], tip: 'Cần, biết, muốn, thích: <b>miễn -ing</b>' }] },
  '2a': { b: [
    { i: 'a-5', now: .86, s: '[[Nam was looking at his phone]]', h: 'Nam <b>was looking</b> at his phone …', e: [SP(.1, .62, 'look at his phone')] },
    { i: 'a-6', x: 'hit', s: '[[when he hit a lamp!]]', h: '… when he <b>hit</b> a lamp!', e: [Object.assign(PT(.44, 'r', 'hit a lamp'), { up: 1 })] },
    { s: 'Dài: [[was, were]]. Ngắn: vê hai.', f: ['Dài', 'was / were + V-ing', 'Ngắn', 'V2'], tip: 'DÀI bị NGẮN cắt ngang' }] },
  '2b': { b: [
    { i: 'b-8', now: .86, s: '[[While they were having a picnic, it started to rain.]]', h: '<b>While</b> they <b>were having</b> a picnic, it <b>started</b> to rain.', e: [SP(.1, .62, 'have a picnic'), Object.assign(PT(.44, 'r', 'start to rain'), { up: 1 })] },
    { s: '[[While]] dài hơn [[when]]. [[While]], việc dài. [[When]], việc ngắn.', f: ['while', 'việc DÀI', 'when', 'việc NGẮN'], tip: '<b>while</b> 5 chữ → DÀI · <b>when</b> 4 chữ → NGẮN' },
    { i: 'c-11', clr: 1, s: '[[Linh won a competition in 2019.]]', h: 'Linh <b>won</b> a competition <u>in 2019</u>.', e: [PT(.3, 'r', 'in 2019')] },
    { s: '[[Yesterday, last, ago]]: vê hai.', f: ['yesterday · last … · … ago', 'V2'] }] },
  '3a': { b: [
    { i: 'e-7', now: .84, s: '[[Hoa went to a musical last night.]]', h: 'Hoa <b>went</b> to a musical <u>last night</u>.', e: [{ k: 'box', a: .3, b: .56, c: 'r', l: 'last night' }, { k: 'pt', a: .43, c: 'r' }] },
    { s: '[[When? Last night!]] Rõ [[when]]: vê hai.', f: ['Rõ WHEN', 'V2'] },
    { i: 'e-9', clr: 1, s: '[[Duy has been to a circus three times.]]', h: 'Duy <b>has been</b> to a circus three times.', e: [{ k: 'pt', a: .12, c: 'g' }, { k: 'pt', a: .32, c: 'g' }, { k: 'pt', a: .52, c: 'g' }, { k: 'arc', a: .3, b: .84, c: 'g', l2: 'when?' }] },
    { s: '[[When?]] Không rõ! [[Have, has]], cộng vê ba.', f: ['Không rõ WHEN', 'have / has + V3'], tip: 'Hỏi <b>WHEN?</b> Có → V2 · Không → have / has + V3' },
    { i: 'e-2', clr: 1, s: '[[Nam has posted two videos so far this week.]]', h: 'Nam <b>has posted</b> two videos <u>so far this week</u>.', e: [{ k: 'open', a: .42, b: .84, c: 'g', l: 'so far' }, { k: 'pt', a: .53, c: 'g' }, { k: 'pt', a: .68, c: 'g' }] },
    { s: 'Chưa xong: [[have, has]], cộng vê ba.', f: ['Chưa xong: so far', 'have / has + V3'] }] },
  '3b': { b: [
    { i: 'e-8', now: .84, s: '[[They have been famous since 2022.]]', h: 'They <b>have been</b> famous <u>since 2022</u>.', e: [PT(.24, 'g', '2022'), { k: 'bar', a: .24, b: .84, c: 'g' }] },
    { s: '[[Since, start]]: mốc. [[For]] có chữ o: khoảng.', f: ['since', 'mốc: 2022 · May', 'for', 'khoảng: two years'], tip: '<b>S</b>ince = <b>S</b>tart · f<b>O</b>r = kh<b>O</b>ảng' }] },
  '4a': { b: [
    { i: 'a-8', now: .88, s: '[[When Nam arrived,]]', h: 'When Nam <b>arrived</b>, …', e: [PT(.56, 'r', 'arrive', '2')] },
    { i: 'a-9', s: '[[the exam had started!]]', h: '… the exam <b>had started</b>!', e: [PT(.26, 'g', 'start', '1')] },
    { s: 'Trước: [[had]], cộng vê ba. Sau: vê hai.', f: ['❶ Trước', 'had + V3', '❷ Sau', 'V2'], tip: 'Trước <b>had</b>, sau <b>V2</b>' }] },
  '4b': { b: [
    { i: 'c-8', now: .88, s: '[[After Vy had finished her homework, she went out.]]', h: '<b>After</b> Vy <b>had finished</b> her homework, she <b>went</b> out.', e: [PT(.26, 'g', 'finish', '1'), PT(.56, 'r', 'go out', '2')] },
    { s: '[[After]], A, việc một. [[Before]], B, việc hai.', f: ['After = A', '❶ had + V3', 'Before = B', '❷ V2'], tip: 'A trước B: <b>After ❶ · Before ❷</b>' },
    { i: 'b-12', clr: 1, s: '[[Hoa was happy because she had passed the exam.]]', h: 'Hoa <b>was</b> happy because she <b>had passed</b> the exam.', e: [PT(.26, 'g', 'pass', '1'), PT(.56, 'r', 'be happy', '2')] },
    { s: 'Câu kia vê hai: [[had]], không phải [[has]].', f: ['Câu kia V2', 'had, ✗ has'] }] } };
const m = (s, o, c, x) => Object.assign({ k: 'mc', s, o, c }, x), y = (s, a, c, x) => Object.assign({ k: 'ty', s, a: [].concat(a), c }, x);
const cl = (w, a, x) => Object.assign({ k: 'cl', w, a }, x), so = (b, c, x) => Object.assign({ k: 'so', b, c }, x), or = (t, x) => Object.assign({ k: 'or', t }, x), pk = (q, s, o, x) => Object.assign({ k: 'pk', q, s, o }, x), fx = (w, a, o, x) => Object.assign({ k: 'fx', w, a, o }, x);
const BP = ['V (s / es)', 'am / is / are + V\u2011ing'], BR = ['V2', 'have / has + V3'], BS = ['since', 'for'];
/* ---- 4 phần ---- */
const CASES = [
  { n: 1, name: 'Present simple or continuous?', vi: 'Thói quen hay đang xảy ra?', img: 'a-2', st: ['1a',
    ['P1', cl(['Linh', 'plays', 'the guitar', 'every evening.'], 3, { i: 'a-4' }), cl(['My dad', 'gets up', 'at five', 'every morning.'], 3), cl(['We', 'have', 'English', 'on Mondays.'], 3)],
    ['P1', so(BP, [['every day', 0], ['right now', 1], ['usually', 0], ['Look!', 1], ['hardly ever', 0], ['at the moment', 1]], { g: 'hardly ever = hiếm khi · at the moment = ngay lúc này' }), so(BP, [['always', 0], ['now', 1], ['never', 0], ['Listen!', 1]]), so(BP, [['at the moment', 1], ['often', 0], ['on Sundays', 0], ['Look!', 1]])],
    ['P1', m('Duy ___ a suit to work every day.', ['wears', 'is wearing', '~wear'], 'every day', { i: 'b-1', g: 'suit = bộ com-lê' }), m('Anna is a designer. She ___ clothes every day.', ['designs', 'is designing', '~design'], 'every day', { i: 'b-4', g: 'design = thiết kế' }), m('My school always ___ at seven.', ['starts', 'is starting', '~start'], 'always')],
    ['P2', m('Put on your gloves! It ___.', ['is snowing', 'snows', '~are snowing'], 'Put on your gloves!', { i: 'b-3', g: 'gloves = găng tay' }), m('Be quiet! The baby ___.', ['is sleeping', 'sleeps', '~are sleeping'], 'Be quiet!'), m('Duy isn\'t at work today. He ___ TV at the moment.', ['is watching', 'watches', '~are watching'], 'at the moment', { i: 'b-2' })],
    '1b',
    ['P3', fx(['I', 'am needing', 'a new phone', 'now.'], 1, ['need', '~needs', 'am need'], { i: 'a-6' }), fx(['She', 'is knowing', 'the answer', 'now.'], 1, ['knows', '~know', 'is know']), fx(['We', 'are wanting', 'some water', 'now.'], 1, ['want', '~wants', 'are want'])],
    ['P2', y('Listen! They ___ your song. (play)', 'are playing', 'Listen!', { i: 'e-8' }), y('Look! Nam ___ in the rain. (dance)', 'is dancing', 'Look!'), y('I ___ a film at the moment. (watch)', 'am watching', 'at the moment')],
    ['P1', y('Linh ___ to school by bike every day. (go)', 'goes', 'every day'), y('My brother ___ football on Sundays. (play)', 'plays', 'on Sundays'), y('Mai often ___ videos online. (watch)', 'watches', 'often')]] },
  { n: 2, name: 'Past simple or continuous?', vi: 'Dài hay ngắn?', img: 'a-6', st: ['2a',
    ['Q2', pk('Which action is LONG?', 'Mai was cooking when the lights went out.', ['cook', 'the lights go out'], { i: 'b-7', g: 'the lights go out = đèn tắt, mất điện' }), pk('Which action is LONG?', 'I was watching a film when the phone rang.', ['watch a film', 'the phone rings']), pk('Which action is LONG?', 'They were walking home when they saw a dog.', ['walk home', 'see a dog'])],
    ['Q2', m('Mai ___ dinner when the lights suddenly went out.', ['was cooking', 'cooked', '~were cooking'], 'when the lights suddenly went out', { i: 'b-7', g: 'suddenly = bỗng nhiên' }), m('We ___ a picnic when it suddenly started to rain.', ['were having', 'had', '~was having'], 'when it suddenly started to rain', { i: 'b-8' }), m('I ___ home when I suddenly saw a snake.', ['was walking', 'walked', '~were walking'], 'when I suddenly saw a snake')],
    ['Q1', m('She was singing when she ___ off the stage.', ['fell', 'was falling', 'falls'], 'was singing (việc dài)', { i: 'c-3', g: 'stage = sân khấu', v: 'fall – fell – fallen' }), m('We were watching TV when the phone ___.', ['rang', 'was ringing', 'rings'], 'were watching (việc dài)', { v: 'ring – rang – rung' }), m('He was running when he ___ his leg.', ['broke', 'was breaking', 'breaks'], 'was running (việc dài)', { v: 'break – broke – broken' })],
    '2b',
    ['Q3', or(['While', 'we', 'were camping,', 'a monkey', 'took', 'our food.'], { g: 'camp = cắm trại' }), or(['While', 'I', 'was cooking,', 'the phone', 'rang.']), or(['While', 'they', 'were playing,', 'it', 'started', 'to rain.'])],
    ['Q1', m('Duy ___ a new laptop last week.', ['bought', 'was buying', 'buys'], 'last week', { v: 'buy – bought – bought' }), m('I ___ to Da Lat two years ago.', ['went', 'was going', 'go'], 'two years ago', { v: 'go – went – gone' }), m('They ___ the match 3–1 yesterday.', ['won', 'were winning', 'win'], 'yesterday', { v: 'win – won – won' })],
    ['Q2', y('I ___ a film when the phone suddenly rang. (watch)', 'was watching', 'when the phone suddenly rang', { i: 'b-2' }), y('They ___ football when it suddenly started to rain. (play)', 'were playing', 'when it suddenly started to rain'), y('Mai ___ when the dog suddenly jumped on her bed. (sleep)', 'was sleeping', 'when the dog suddenly jumped')],
    ['Q3', fx(['While she', 'was running,', 'she', 'was falling', 'over.'], 3, ['fell', 'falls', 'fall'], { v: 'fall – fell – fallen', g: 'fall over = té ngã' }), fx(['While we', 'were eating,', 'the lights', 'were going', 'out.'], 3, ['went', 'go', 'goes'], { v: 'go – went – gone' }), fx(['While he', 'was cooking,', 'he', 'was cutting', 'his finger.'], 3, ['cut', 'cuts', 'cutted'], { v: 'cut – cut – cut' })]] },
  { n: 3, name: 'Past simple or present perfect?', vi: 'Có rõ WHEN không?', img: 'e-9', st: ['3a',
    ['R1', so(BR, [['yesterday', 0], ['so far', 1], ['two days ago', 0], ['since 2022', 1], ['in 2022', 0], ['all my life', 1]], { g: 'so far = tính tới giờ · all my life = cả đời mình tới nay' }), so(BR, [['last night', 0], ['so far', 1], ['since May', 1], ['last year', 0]], { g: 'so far = tính tới giờ' }), so(BR, [['since 2020', 1], ['in 2020', 0], ['an hour ago', 0], ['up to now', 1]], { g: 'up to now = cho tới giờ' })],
    ['R1', m('The show ___ ten minutes ago.', ['started', 'has started', 'starts'], 'ten minutes ago', { i: 'e-1' }), m('We ___ the tickets last Saturday.', ['bought', 'have bought', 'buy'], 'last Saturday', { i: 'e-4', v: 'buy – bought – bought' }), m('I ___ my best friend in 2023.', ['met', 'have met', 'meet'], 'in 2023', { v: 'meet – met – met' })],
    ['R2', m('Nam ___ three videos so far this week.', ['has posted', 'is posting', '~have posted'], 'so far this week', { i: 'e-2', g: 'so far = tính tới giờ' }), m('I ___ a fashion show. I want to see one someday!', ['have never seen', 'didn\'t see', '~has never seen'], 'never (từ trước tới nay)', { i: 'e-10', v: 'see – saw – seen' }), m('Have you ever ___ sushi?', ['eaten', 'ate', 'eat'], 'Have … ever', { i: 'c-10', v: 'eat – ate – eaten' })],
    '3b',
    ['R3', so(BS, [['2022', 0], ['two weeks', 1], ['Monday', 0], ['ten years', 1], ['June', 0], ['a long time', 1]]), so(BS, [['last year', 0], ['three days', 1], ['eight o\'clock', 0], ['six months', 1]]), so(BS, [['five minutes', 1], ['2020', 0], ['a week', 1], ['yesterday', 0]])],
    ['R3', m('Danny started this channel in 2023. He ___ it for three years.', ['has had', 'has', '~have had'], 'for three years', { i: 'e-5', g: 'channel = kênh (video)', v: 'have – had – had' }), m('Vy ___ here since 2020.', ['has lived', 'lives', '~have lived'], 'since 2020'), m('I ___ her since primary school.', ['have known', 'know', '~has known'], 'since primary school', { v: 'know – knew – known' })],
    ['R1', y('Hoa ___ her profile last month. (update)', 'updated', 'last month', { i: 'e-6', g: 'update = cập nhật' }), y('We ___ that film last week. (see)', 'saw', 'last week', { v: 'see – saw – seen' }), y('I ___ my phone yesterday. (lose)', 'lost', 'yesterday', { v: 'lose – lost – lost' })],
    ['R2', y('I ___ this film twice so far. (see)', 'have seen', 'so far', { i: 'c-2', v: 'see – saw – seen', g: 'twice = 2 lần' }), y('She ___ three books so far this month. (read)', 'has read', 'so far this month', { v: 'read – read – read' }), y('We ___ here since 2021. (live)', ['have lived', 'have been living'], 'since 2021')]] },
  { n: 4, name: 'Past perfect or past simple?', vi: 'Việc nào trước?', img: 'a-9', st: ['4a',
    ['F1', pk('Which happened FIRST?', 'The train had left before Vy got to the station.', ['The train left.', 'Vy got to the station.'], { i: 'b-11' }), pk('Which happened FIRST?', 'When Duy arrived, everyone had gone home.', ['Everyone went home.', 'Duy arrived.'], { i: 'c-7' }), pk('Which happened FIRST?', 'Mai was full because she had eaten a pizza.', ['Mai ate a pizza.', 'Mai was full.'], { g: 'full = no bụng' })],
    ['F1', m('He had no essay because the dog ___ it.', ['had eaten', 'has eaten', 'eats'], 'He had no essay (quá khứ)', { i: 'c-9', g: 'essay = bài luận', v: 'eat – ate – eaten' }), m('The classroom was empty. Everyone ___ home.', ['had gone', 'has gone', 'goes'], 'was empty (quá khứ)', { i: 'c-7', g: 'empty = trống', v: 'go – went – gone' }), m('Nam was sad because he ___ his phone.', ['had lost', 'has lost', 'loses'], 'was sad (quá khứ)', { v: 'lose – lost – lost' })],
    '4b',
    ['F2', m('After we had eaten, we ___ for a walk.', ['went', 'had gone', 'go'], 'After we had eaten = việc 1', { v: 'go – went – gone' }), m('After she had locked the door, she ___ to bed.', ['went', 'had gone', 'goes'], 'After she had locked = việc 1', { g: 'lock = khóa', v: 'go – went – gone' }), m('He had saved a lot of money before he ___ a bike.', ['bought', 'had bought', 'buys'], 'before + việc 2', { g: 'save = để dành', v: 'buy – bought – bought' })],
    ['F1', or(['When', 'we', 'arrived,', 'the lesson', 'had begun.'], { i: 'a-8', v: 'begin – began – begun' }), or(['When', 'I', 'called,', 'she', 'had left.'], { v: 'leave – left – left' }), or(['When', 'they', 'got there,', 'the film', 'had started.'])],
    ['F3', m('Hoa was happy because she ___ the exam.', ['had passed', 'has passed', 'passes'], 'was happy (quá khứ)', { i: 'b-12', g: 'pass = thi đậu' }), m('Look! Someone ___ the window. We must tell the teacher.', ['has broken', 'had broken', 'breaks'], 'Look!', { n: ['Còn thấy bây giờ → has + V3', 'Look! → hiện tại → has'], v: 'break – broke – broken' }), m('Linh was tired because she ___ all day.', ['had worked', 'has worked', 'works'], 'was tired (quá khứ)')],
    ['F1', y('By the time Nam arrived, the exam ___. (start)', ['had started', 'had already started'], 'By the time Nam arrived', { i: 'a-9', g: 'by the time = trước lúc, tới lúc' }), y('By the time we got home, Dad ___ dinner. (cook)', ['had cooked', 'had already cooked'], 'By the time we got home', { g: 'by the time = trước lúc, tới lúc' }), y('By the time we got there, the shop ___. (close)', ['had closed', 'had already closed'], 'By the time we got there', { g: 'by the time = trước lúc, tới lúc' })],
    ['F3', fx(['When', 'we', 'arrived,', 'the bus', 'has left.'], 4, ['had left', 'have left', 'leaves'], { v: 'leave – left – left' }), fx(['She', 'was tired', 'because she', 'has slept', 'badly.'], 3, ['had slept', 'have slept', 'sleeps'], { v: 'sleep – slept – slept' }), fx(['The garden', 'was white', 'because it', 'has snowed', 'all night.'], 3, ['had snowed', 'have snowed', 'snows'])]] }];
/* ---- 3 đề kiểm tra (20 câu, mỗi phần 5 câu) ---- */
const TESTS = [[
  ['P1', m('My mum hardly ever ___ coffee.', ['drinks', 'is drinking', '~drink'], 'hardly ever', { g: 'hardly ever = hiếm khi' })],
  ['P2', m('Sorry, I can\'t talk now. I ___ lunch.', ['am having', 'have', '~is having'], 'can\'t talk now')],
  ['P3', m('Duy ___ a pen now. Can you help him?', ['needs', 'is needing', '~need'], 'need')],
  ['P2', y('Look! It ___. (rain)', 'is raining', 'Look!')],
  ['P1', y('Duy ___ his teeth twice a day. (brush)', 'brushes', 'twice a day')],
  ['Q2', m('We ___ dinner when someone suddenly knocked on the door.', ['were having', 'have', '~was having'], 'when someone suddenly knocked', { g: 'knock = gõ cửa' })],
  ['Q1', m('I was riding home when I ___ an accident.', ['saw', 'was seeing', 'see'], 'was riding (việc dài)', { v: 'see – saw – seen' })],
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
  ['Q1', m('He was climbing a tree when he ___ a snake.', ['saw', 'was seeing', 'sees'], 'was climbing (việc dài)', { v: 'see – saw – seen' })],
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
  ['Q1', m('She was cooking when she ___ her hand.', ['burned', 'was burning', 'burns'], 'was cooking (việc dài)', { g: 'burn = làm bỏng' })],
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
if (typeof module !== 'undefined') module.exports = { SCENES, CASES, TESTS, SKILL, BOARD, HOOK, fullOf };
