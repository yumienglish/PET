/* =====================================================================
   PET Arena – DỮ LIỆU BÀI HỌC (sách Oxford Grammar for Schools 5)
   ---------------------------------------------------------------------
   • OPEN_WEEK: tuần đang mở (tự tính từ OPEN_WEEK_SET + OPEN_DATES – xem "MỞ TUẦN" bên dưới). Mỗi tuần thêm 1 bài vào LESSONS.
     Các bài tuần trước vẫn mở để học sinh xem lại.
   • Chữ highlight (bấm xem nghĩa): {{khoá}} hoặc {{khoá|chữ hiển thị}}; khoá phải có trong VOCAB.
   • newWords = danh sách "New words" đầu bài (để chép vở): CHỈ từ B1 cho đỡ ngợp. Từ A2 ít gặp / trên B1 vẫn tô vàng trong bài để bấm xem nghĩa
     với học sinh VN. Không lấy từ trong câu lệnh đề bài.
   • Chỗ làm bài trong câu:
       ((a/*b))          chọn 1 – dấu * đánh dấu đáp án đúng
       ((*a/*b/c))       chọn 2 (số dấu * = số lựa chọn phải chọn)
       [[some]]          ô gõ chữ, nhiều đáp án đúng thì ngăn bằng |
       [[N:shelf/shelves]]   ô gõ "a/an + số ít" hoặc "số đếm + số nhiều" · [[N:shelf/shelves=3]] = phải đúng số lượng trong tranh (=2|3: nhiều số đều đúng)
   • h: gợi ý ngữ pháp, chỉ hiện khi làm lại câu sai (KHÔNG ghi đáp án).
     Câu có nhiều chỗ trống thì h là mảng, theo thứ tự chỗ trống.
   ===================================================================== */
/* ---- MỞ TUẦN ----
   OPEN_WEEK_SET = tuần mở tay (như trước đây). OPEN_DATES = ngày TỰ MỞ từng tuần (0h giờ Việt Nam), VD { 3: '2026-12-01', 4: '2026-12-08' }:
   đến ngày đó tuần tự mở, không cần sửa số. Chỉ tự mở khi tuần đó đã có bài. Tuần chưa mở vẫn xem trước được bằng ?preview. */
const OPEN_WEEK_SET = 3;
const OPEN_DATES = { 4: '2026-12-18', 5: '2027-01-08' }; // cô 27/12: tuần này các em mới bắt đầu tuần 4 (vừa thi xong) → tuần 5 dời 1/1 → 8/1

// Máy chủ nhận bài (Code.gs dùng chung với các trang BTVN khác)
const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyAom9bBpL0ms0VD7_bz5w691011llkFzttYSjKDyRyMCjLLeUZ4EZGGJLtLMFWuiV4sA/exec';

/* ---------- TỪ MỚI: w = từ đọc to, ipa, vi = nghĩa tiếng Việt ---------- */
const VOCAB = {
  'mud':           { w: 'mud', ipa: '/mʌd/', vi: 'bùn' },
  'hopes':         { w: 'hopes', ipa: '/həʊps/', vi: 'những hy vọng, mong ước' },
  'furniture':     { w: 'furniture', ipa: '/ˈfɜːnɪtʃə/', vi: 'đồ đạc trong nhà (bàn, ghế, tủ…)' },
  'shelf':         { w: 'shelf', ipa: '/ʃelf/', vi: 'cái kệ, cái giá (số nhiều: shelves)' },
  'lorry':         { w: 'lorry', ipa: '/ˈlɒri/', vi: 'xe tải (Anh-Mỹ: truck)' },
  'puddle':        { w: 'puddle', ipa: '/ˈpʌdl/', vi: 'vũng nước' },
  'drop of rain':  { w: 'drop of rain', ipa: '/drɒp əv reɪn/', vi: 'giọt mưa' },
  'matches':       { w: 'matches', ipa: '/ˈmætʃɪz/', vi: 'que diêm' },
  'kindness':      { w: 'kindness', ipa: '/ˈkaɪndnəs/', vi: 'lòng tốt' },
  'space':         { w: 'space', ipa: '/speɪs/', vi: 'khoảng trống, chỗ' },
  'slice':         { w: 'slice', ipa: '/slaɪs/', vi: 'lát, miếng mỏng' },
  'spoonful':      { w: 'spoonful', ipa: '/ˈspuːnfʊl/', vi: 'một thìa đầy' },
  'block':         { w: 'block', ipa: '/blɒk/', vi: 'khối, tảng' },
  'sadness':       { w: 'sadness', ipa: '/ˈsædnəs/', vi: 'nỗi buồn' },
  'excitement':    { w: 'excitement', ipa: '/ɪkˈsaɪtmənt/', vi: 'sự hào hứng, phấn khích' },
  'jar':           { w: 'jar', ipa: '/dʒɑː/', vi: 'lọ, hũ (thủy tinh)' },
  'energy':        { w: 'energy', ipa: '/ˈenədʒi/', vi: 'năng lượng' },
  'packet':        { w: 'packet', ipa: '/ˈpækɪt/', vi: 'gói, túi nhỏ' },
  'crisps':        { w: 'crisps', ipa: '/krɪsps/', vi: 'khoai tây chiên lát (bim bim)' },
  'carton':        { w: 'carton', ipa: '/ˈkɑːtn/', vi: 'hộp giấy (đựng trứng, sữa)' },
  'wheel':         { w: 'wheel', ipa: '/wiːl/', vi: 'bánh xe' },
  'pollution':     { w: 'pollution', ipa: '/pəˈluːʃn/', vi: 'sự ô nhiễm' },
  'toast':         { w: 'toast', ipa: '/təʊst/', vi: 'bánh mì nướng' },
  'jam':           { w: 'jam', ipa: '/dʒæm/', vi: 'mứt' },
  'torch':         { w: 'torch', ipa: '/tɔːtʃ/', vi: 'đèn pin' },
  'dessert':       { w: 'dessert', ipa: '/dɪˈzɜːt/', vi: 'món tráng miệng' },
  'design':        { w: 'design', ipa: '/dɪˈzaɪn/', vi: 'thiết kế, hoa văn' },
  'unfortunately': { w: 'unfortunately', ipa: '/ʌnˈfɔːtʃənətli/', vi: 'thật không may' },
  'style':         { w: 'style', ipa: '/staɪl/', vi: 'kiểu, phong cách' },
  'skiing':        { w: 'skiing', ipa: '/ˈskiːɪŋ/', vi: 'trượt tuyết' },
  /* Unit 8 */
  'chess':         { w: 'chess', ipa: '/tʃes/', vi: 'cờ vua' },
  'ski':           { w: 'ski', ipa: '/skiː/', vi: 'trượt tuyết' },
  'skip':          { w: 'skip', ipa: '/skɪp/', vi: 'nhảy dây' },
  'feel like':     { w: 'feel like', ipa: '/fiːl laɪk/', vi: 'muốn, thấy thích (làm gì)' },
  'pastime':       { w: 'pastime', ipa: '/ˈpɑːstaɪm/', vi: 'trò tiêu khiển, thú vui' },
  'shells':        { w: 'shells', ipa: '/ʃelz/', vi: 'vỏ sò, vỏ ốc' },
  'gloves':        { w: 'gloves', ipa: '/ɡlʌvz/', vi: 'găng tay' },
  'washing-up':    { w: 'washing-up', ipa: '/ˌwɒʃɪŋ ˈʌp/', vi: 'việc rửa bát đĩa' },
  'worth':         { w: 'worth', ipa: '/wɜːθ/', vi: 'đáng (làm gì)' },
  'possessions':   { w: 'possessions', ipa: '/pəˈzeʃnz/', vi: 'đồ đạc, của cải mình sở hữu' },
  'own':           { w: 'own', ipa: '/əʊn/', vi: 'sở hữu, có' },
  'promise':       { w: 'promise', ipa: '/ˈprɒmɪs/', vi: 'hứa' },
  'borrow':        { w: 'borrow', ipa: '/ˈbɒrəʊ/', vi: 'mượn (của ai)' },
  'in public':     { w: 'in public', ipa: '/ɪn ˈpʌblɪk/', vi: 'trước đám đông, nơi công cộng' },
  'chopsticks':    { w: 'chopsticks', ipa: '/ˈtʃɒpstɪks/', vi: 'đôi đũa' },
  'lie':           { w: 'lie', ipa: '/laɪ/', vi: 'nói dối' },
  'refuse':        { w: 'refuse', ipa: '/rɪˈfjuːz/', vi: 'từ chối' },
  'discuss':       { w: 'discuss', ipa: '/dɪˈskʌs/', vi: 'thảo luận, bàn bạc' },
  'imagine':       { w: 'imagine', ipa: '/ɪˈmædʒɪn/', vi: 'tưởng tượng' },
  'pretend':       { w: 'pretend', ipa: '/prɪˈtend/', vi: 'giả vờ' },
  'practise':      { w: 'practise', ipa: '/ˈpræktɪs/', vi: 'luyện tập' },
  'fancy':         { w: 'fancy', ipa: '/ˈfænsi/', vi: 'thích, muốn (làm gì)' },
  'intend':        { w: 'intend', ipa: '/ɪnˈtend/', vi: 'dự định' },
  "can't stand":   { w: "can't stand", ipa: '/kɑːnt stænd/', vi: 'không chịu nổi' },
  'arrange':       { w: 'arrange', ipa: '/əˈreɪndʒ/', vi: 'sắp xếp, hẹn (làm gì)' },
  'prefer':        { w: 'prefer', ipa: '/prɪˈfɜː/', vi: 'thích hơn' },
  "don't mind":    { w: "don't mind", ipa: '/dəʊnt maɪnd/', vi: 'không ngại, không phiền' },
  'deserve':       { w: 'deserve', ipa: '/dɪˈzɜːv/', vi: 'xứng đáng' },
  'manage':        { w: 'manage', ipa: '/ˈmænɪdʒ/', vi: 'xoay xở được, làm được (việc khó)' },
  'risk':          { w: 'risk', ipa: '/rɪsk/', vi: 'liều, mạo hiểm (làm gì)' },
  'aim':           { w: 'aim', ipa: '/eɪm/', vi: 'đặt mục tiêu, nhắm tới' },
  'fascinating':   { w: 'fascinating', ipa: '/ˈfæsɪneɪtɪŋ/', vi: 'cực kỳ hấp dẫn, lôi cuốn' },
  'explore':       { w: 'explore', ipa: '/ɪkˈsplɔː/', vi: 'khám phá' },
  'expect':        { w: 'expect', ipa: '/ɪkˈspekt/', vi: 'đoán trước, chờ đợi (điều gì sẽ xảy ra)' },
  'stalls':        { w: 'stalls', ipa: '/stɔːlz/', vi: 'quầy hàng, sạp hàng' },
  'workshops':     { w: 'workshops', ipa: '/ˈwɜːkʃɒps/', vi: 'xưởng thủ công' },
  'ceramics':      { w: 'ceramics', ipa: '/səˈræmɪks/', vi: 'đồ gốm' },
  'jewellery':     { w: 'jewellery', ipa: '/ˈdʒuːəlri/', vi: 'đồ trang sức' },
  'underground':   { w: 'underground', ipa: '/ˈʌndəɡraʊnd/', vi: 'tàu điện ngầm' },
  'sights':        { w: 'sights', ipa: '/saɪts/', vi: 'cảnh đẹp, điểm tham quan' },
  'suggest':       { w: 'suggest', ipa: '/səˈdʒest/', vi: 'gợi ý, đề nghị' },
  'get about':     { w: 'get about', ipa: '/ɡet əˈbaʊt/', vi: 'đi lại (trong thành phố)' },
  'avoid':         { w: 'avoid', ipa: '/əˈvɔɪd/', vi: 'tránh' },
  'identity card': { w: 'identity card', ipa: '/aɪˈdentəti kɑːd/', vi: 'thẻ căn cước' },
  'Mediterranean Sea': { w: 'Mediterranean Sea', ipa: '/ˌmedɪtəˈreɪniən siː/', vi: 'biển Địa Trung Hải' },
  /* Unit 5 */
  'covering':      { w: 'covering', ipa: '/ˈkʌvərɪŋ/', vi: 'lớp che phủ, lớp bọc' },
  'eyelids':       { w: 'eyelids', ipa: '/ˈaɪlɪdz/', vi: 'mí mắt' },
  'hardly ever':   { w: 'hardly ever', ipa: '/ˈhɑːdli ˈevə/', vi: 'hầu như không bao giờ' },
  'flavour':       { w: 'flavour', ipa: '/ˈfleɪvə/', vi: 'hương vị' },
  'depend on':     { w: 'depend on', ipa: '/dɪˈpend ɒn/', vi: 'phụ thuộc vào, tuỳ vào' },
  'matter':        { w: 'matter', ipa: '/ˈmætə/', vi: 'quan trọng, có ý nghĩa (It doesn’t matter = không sao đâu)' },
  'seem':          { w: 'seem', ipa: '/siːm/', vi: 'có vẻ, dường như' },
  'belong to':     { w: 'belong to', ipa: '/bɪˈlɒŋ tə/', vi: 'thuộc về (của ai)' },
  'measure':       { w: 'measure', ipa: '/ˈmeʒə/', vi: 'đo (kích thước)' },
  'weigh':         { w: 'weigh', ipa: '/weɪ/', vi: 'cân; nặng (bao nhiêu)' },
  'realize':       { w: 'realize', ipa: '/ˈrɪəlaɪz/', vi: 'nhận ra' },
  'notice':        { w: 'notice', ipa: '/ˈnəʊtɪs/', vi: 'tấm biển, thông báo' },
  'treasure':      { w: 'treasure', ipa: '/ˈtreʒə/', vi: 'kho báu' },
  // tuần 4 – Unit 2 Quantifiers
  'paintbrush':    { w: 'paintbrush', ipa: '/ˈpeɪntbrʌʃ/', vi: 'cọ vẽ (số nhiều: paintbrushes)' },
  'disappointing': { w: 'disappointing', ipa: '/ˌdɪsəˈpɔɪntɪŋ/', vi: 'đáng thất vọng' },
  'what a shame':  { w: 'What a shame!', ipa: '/wɒt ə ʃeɪm/', vi: 'Tiếc quá! Đáng tiếc thật!' },
  'violinist':     { w: 'violinist', ipa: '/ˌvaɪəˈlɪnɪst/', vi: 'người chơi đàn vi-ô-lông' },
  'on the positive side': { w: 'on the positive side', ipa: '/ɒn ðə ˈpɒzətɪv saɪd/', vi: 'về mặt tích cực, điều tốt là…' },
  'publicity':     { w: 'publicity', ipa: '/pʌbˈlɪsəti/', vi: 'sự quảng bá, sự chú ý của báo chí' },
  'spare time':    { w: 'spare time', ipa: '/speə taɪm/', vi: 'thời gian rảnh' },
  'crowded':       { w: 'crowded', ipa: '/ˈkraʊdɪd/', vi: 'đông đúc, chật người' },
  'material':      { w: 'material', ipa: '/məˈtɪəriəl/', vi: 'vải, chất liệu' },
  'room':          { w: 'room', ipa: '/ruːm/', vi: 'chỗ, khoảng trống (không đếm được)' },
  'ink':           { w: 'ink', ipa: '/ɪŋk/', vi: 'mực' },
  'asleep':        { w: 'asleep', ipa: '/əˈsliːp/', vi: 'đang ngủ' },
  // tuần 5 – Unit 27 Present and past simple passive
  'attach':        { w: 'attach', ipa: '/əˈtætʃ/', vi: 'gắn, đính (vào)' },
  'deliver':       { w: 'deliver', ipa: '/dɪˈlɪvə/', vi: 'giao (hàng, thư)' },
  'customer':      { w: 'customer', ipa: '/ˈkʌstəmə/', vi: 'khách hàng' },
  'exist':         { w: 'exist', ipa: '/ɪɡˈzɪst/', vi: 'tồn tại, có mặt trên đời' },
  'invent':        { w: 'invent', ipa: '/ɪnˈvent/', vi: 'phát minh' },
  'century':       { w: 'century', ipa: '/ˈsentʃəri/', vi: 'thế kỷ' },
  'luggage':       { w: 'luggage', ipa: '/ˈlʌɡɪdʒ/', vi: 'hành lý (không đếm được)' },
  'tag':           { w: 'tag', ipa: '/tæɡ/', vi: 'thẻ, nhãn (gắn vào đồ vật)' },
  'load':          { w: 'load', ipa: '/ləʊd/', vi: 'chất, xếp (hàng lên xe, máy bay)' },
  'cart':          { w: 'cart', ipa: '/kɑːt/', vi: 'xe đẩy, xe kéo hàng' },
  'carousel':      { w: 'carousel', ipa: '/ˌkærəˈsel/', vi: 'băng chuyền hành lý (ở sân bay)' },
  'stuff':         { w: 'stuff', ipa: '/stʌf/', vi: 'đồ đạc, mấy thứ linh tinh' },
  'great-grandfather': { w: 'great-grandfather', ipa: '/ˌɡreɪt ˈɡrænfɑːðə/', vi: 'ông cố' },
  'journalist':    { w: 'journalist', ipa: '/ˈdʒɜːnəlɪst/', vi: 'nhà báo' },
  'professional':  { w: 'professional', ipa: '/prəˈfeʃənl/', vi: 'chuyên nghiệp, thuộc về nghề nghiệp' },
  'decade':        { w: 'decade', ipa: '/ˈdekeɪd/', vi: 'thập kỷ (10 năm)' },
  'transport':     { w: 'transport', ipa: '/trænˈspɔːt/', vi: 'vận chuyển' },
  'unpack':        { w: 'unpack', ipa: '/ʌnˈpæk/', vi: 'dỡ, mở ra và lấy đồ ra' },
  'shooting stars': { w: 'shooting stars', ipa: '/ˌʃuːtɪŋ ˈstɑːz/', vi: 'sao băng' },
  'skyscraper':    { w: 'skyscraper', ipa: '/ˈskaɪskreɪpə/', vi: 'tòa nhà chọc trời' },
};

/* ---------- BÀI HỌC THEO TUẦN ---------- */
const LESSONS = {
  /* ===================== TUẦN 1 – Unit 5 ===================== */
  1: {
    code: 'Unit 5', title: 'The present',
    newWords: ['hardly ever', 'flavour', 'depend on', 'matter', 'seem', 'belong to', 'own', 'measure', 'weigh', 'realize', 'notice', 'treasure'],
    // Ô Grammar: tóm tắt thật ngắn, ví dụ KHÔNG trùng với câu / cụm trong bài tập
    grammar: `
      <h4>1. Hiện tại đơn: V / V-s</h4>
      <ul>
        <li>Thói quen, việc lặp lại: <i>My dad <b>walks</b> to work.</i> Trạng từ <i>always, usually, often, sometimes, rarely, hardly ever, never</i> đứng <b>trước</b> động từ thường, <b>sau</b> be: <i>She <b>often</b> cooks. He’s <b>never</b> late.</i></li>
        <li>Sự thật, khoa học: <i>Water <b>boils</b> at 100°C.</i> · Tình huống lâu dài: <i>They <b>live</b> in Hanoi.</i></li>
        <li>Lịch trình, giờ tàu xe (cả trong tương lai): <i>The film <b>starts</b> at 7.</i></li>
      </ul>
      <h4>2. Hiện tại tiếp diễn: am / is / are + V-ing</h4>
      <ul>
        <li>Đang xảy ra lúc nói (<i>now, at the moment</i>): <i>Listen! Someone <b>is knocking</b> at the door.</i></li>
        <li>Tạm thời (<i>this week, these days</i>): <i>I<b>’m staying</b> with my aunt this month.</i></li>
        <li>Đang thay đổi dần: <i>Prices <b>are going</b> up.</i></li>
        <li>Kế hoạch đã hẹn (có thời gian tương lai): <i>We<b>’re flying</b> to Da Nang on Sunday.</i></li>
      </ul>
      <h4>3. Động từ trạng thái: thường KHÔNG dùng -ing</h4>
      <ul>
        <li>Thích, muốn: <i>love, prefer, wish</i> · Suy nghĩ: <i>forget, suppose</i> · Giác quan: <i>sound, smell</i> · Đặc điểm, sở hữu: <i>cost, possess, equal, exist</i></li>
        <li><i>This bag <b>costs</b> $20.</i> (không nói <s>is costing</s>)</li>
      </ul>
      <h4>4. Động từ có 2 nghĩa</h4>
      <table>
        <tr><th>Trạng thái → đơn</th><th>Hành động → tiếp diễn được</th></tr>
        <tr><td><i>She <b>has</b> a cat.</i> (sở hữu)</td><td><i>She<b>’s having</b> a shower.</i></td></tr>
        <tr><td><i>I <b>think</b> it’s easy.</i> (= cho rằng)</td><td><i>He<b>’s thinking</b> of his holiday.</i> (= đang nghĩ)</td></tr>
        <tr><td><i>This milk <b>tastes</b> sour.</i></td><td><i>Mum <b>is tasting</b> the sauce.</i></td></tr>
        <tr><td><i>He <b>is</b> funny.</i> (tính cách)</td><td><i>He<b>’s being</b> silly today.</i> (cư xử nhất thời)</td></tr>
        <tr><td><i>The label <b>says</b> ‘Shake well’.</i> (chữ viết)</td><td><i>What <b>is</b> she <b>saying</b>?</i> (lời nói)</td></tr>
      </table>`,
    ex: [
      /* Bài 1 (sách Ex 2) – chọn thì trong hội thoại, KHÔNG có audio để nghe check */
      { id: '2', type: 'list', conv: true,
        title: 'Four conversations',
        how: 'Tap the correct options.',
        examples: [ '<b>A</b> Hello, Hanford Theatre. Can I help you?<br><b>B</b> Yes, I ((come/*’m coming)) to the show <i>Up and Up</i> this evening. What time ((*does it finish/is it finishing))?<br><b>A</b> At half past eight.' ],
        items: [
          { t: '<b>A</b> Where are your glasses?<br><b>B</b> What do you mean?<br><b>A</b> You usually ((*wear/are wearing)) glasses.<br><b>B</b> Yes, but I don’t <i>always</i> wear glasses. I ((*wear/’m wearing)) them for reading, that’s all.<br><b>A</b> But you ((read/*’re reading)) a magazine now!<br><b>B</b> I ((only look/*’m only looking)) at the pictures at the moment.',
            h: ['“usually” → thói quen.', 'B nói chung chung: đeo kính khi nào (thói quen), không phải lúc này.', '“now” → đang xảy ra lúc nói.', '“at the moment” → đang xảy ra lúc nói.'] },
          { t: '<b>A</b> What ((do you do/*are you doing)) this afternoon, Tim?<br><b>B</b> I ((meet/*’m meeting)) my friend George. We ((*play/’re playing)) chess every Monday.<br><b>A</b> Really? I ((*still don’t understand/’m still not understanding)) the rules of chess!',
            h: ['Hỏi về <b>kế hoạch</b> chiều nay (đã sắp xếp).', 'Kế hoạch đã hẹn với bạn.', '“every Monday” → thói quen.', '“understand” là động từ <b>suy nghĩ</b> → trạng thái.'] },
          { t: '<b>A</b> Here’s an interesting fact for you. A fish never ((*closes/’s closing)) its eyes.<br><b>B</b> Really?<br><b>A</b> No. It ((*has/’s having)) a clear {{covering}} over its eyes. It ((*doesn’t have/isn’t having)) {{eyelids}} like other animals.<br><b>B</b> Amazing!',
            h: ['Sự thật về loài cá, luôn đúng.', '“have” ở đây = có (đặc điểm cơ thể).', '“have” ở đây = có (đặc điểm cơ thể). Câu phủ định.'] },
          { t: '<b>A</b> Have you got any plans for this evening, Claire?<br><b>B</b> Yes, I ((play/*’m playing)) tennis with a friend.<br><b>A</b> How often ((*do you play/are you playing))?<br><b>B</b> Once or twice a week.',
            h: ['Kế hoạch đã hẹn cho tối nay.', '“How often” hỏi về thói quen.'] },
        ] },

      /* Bài 2 (sách Ex 4) – gõ thì đúng */
      { id: '4', type: 'list',
        title: 'Present simple or present continuous?',
        how: 'Complete the sentences with the present simple or present continuous form of the verb in brackets.',
        examples: [ 'I [[visit]] the dentist twice a year. <span class="vb">(visit)</span>' ],
        items: [
          { t: 'She [[likes]] cold weather.', v: 'like', h: '“like” là động từ trạng thái. Chủ ngữ “She”.' },
          { t: 'What time [[does the bank open]]?', v: 'the bank/open', h: 'Giờ mở cửa = lịch cố định. Nhớ trật tự câu hỏi.' },
          { t: 'We usually have hot meals but this week we [[’re having|are having]] sandwiches.', v: 'have', h: '“this week” → tình huống tạm thời. “have” = ăn (hành động).' },
          { t: 'Giraffes [[sleep]] for three or four hours a day.', v: 'sleep', h: 'Sự thật về loài vật, luôn đúng.' },
          { t: 'What [[are you doing]] this afternoon?', v: 'you/do', h: 'Hỏi về <b>kế hoạch</b> chiều nay. Nhớ trật tự câu hỏi.' },
          { t: 'It [[hardly ever rains]] here.', v: '{{hardly ever}}/rain', h: 'Thói quen, tình huống chung. Trạng từ tần suất đứng trước động từ. Chủ ngữ “It”.' },
          { t: 'My sister [[hasn’t got|has not got]] black hair.', v: 'not/have got', h: 'Đặc điểm (tóc màu gì). Dùng đúng “have got”, câu phủ định, chủ ngữ “My sister”.' },
          { t: 'Molly [[’s getting|is getting]] hungry. I’ll make her a snack.', v: 'get', h: 'Đang <b>thay đổi dần</b> (càng lúc càng đói).' },
        ] },

      /* Bài 3 (sách Ex 6) – nghe và chọn */
      { id: '6', type: 'list', track: 'u5-ex6',
        title: 'What is it?',
        how: 'Listen to the clues and tap the correct answer.',
        examples: [ '((Portugal/India/*Argentina))' ],
        items: [
          { t: '((*a lemon/a potato/a book))', h: 'Nghe lại 3 gợi ý: nặng bao nhiêu, có chất gì, vị ra sao.' },
          { t: '((*flowers/rocks/animals))', h: 'Nghe lại: thấy ở đâu, cần những gì để sống, mùi thế nào.' },
          { t: '((rice/coffee/*tea))', h: 'Nghe lại: cần gì để pha, đến từ đâu.' },
          { t: '((*the past/the present/the future))', h: 'Nghe lại: ta nhớ và quên một phần, xem ảnh và kể chuyện về nó.' },
          { t: '((music/*love/money))', h: 'Nghe lại: không nặng, không tốn tiền, ở nước nào cũng giống nhau.' },
        ] },

      /* Bài 4 (sách Ex 7) – động từ trạng thái trong khung */
      { id: '7', type: 'list', conv: true,
        title: 'State verbs',
        how: 'Complete the answers with the correct form of the state verbs in the box.',
        box: ['{{matter}}', 'remember', 'know', 'agree', '~hate', 'understand', '{{depend on}}', 'look', 'believe'],
        examples: [ '‘Does he like basketball?’<br>‘No, he [[hates]] it!’' ],
        items: [
          { t: '‘Do you like ice-cream?’<br>‘It [[depends on]] the {{flavour}}.’', h: 'Ý: “còn tuỳ vào” vị kem. Chủ ngữ “It” → thêm -s.' },
          { t: '‘Why isn’t he saying anything?’<br>‘He [[doesn’t understand|does not understand]] you.’', h: 'Anh ấy im lặng vì không hiểu. Câu phủ định, chủ ngữ “He”.' },
          { t: '‘What’s the capital city of New Zealand?’<br>‘I [[don’t know|do not know]].’', h: 'Trả lời khi không có thông tin. Câu phủ định.' },
          { t: '‘We should do something about it.’<br>‘I [[agree]]. Let’s tell a teacher.’', h: 'Đồng ý với ý kiến của bạn.' },
          { t: '‘I’m really sorry. Your book got wet in the rain.’<br>‘It [[doesn’t matter|does not matter]].’', h: 'Ý: “không sao đâu”. Câu phủ định, chủ ngữ “It”.' },
          { t: '‘What do you think of my new dress?’<br>‘You [[look]] very nice.’', h: 'Khen vẻ bề ngoài (trông…).' },
          { t: '‘I told you last week!’<br>‘Really? I [[don’t remember|do not remember]].’', h: 'Bạn nói rồi nhưng mình quên. Câu phủ định.' },
          { t: '‘I didn’t tell Rosy! Really I didn’t!’<br>‘It’s OK. I [[believe]] you!’', h: 'Mình tin lời bạn nói.' },
        ] },

      /* Bài 5 (sách Ex 8) – trạng thái hay hành động */
      { id: '8', type: 'list',
        title: 'State or action?',
        how: 'Is the verb in <b>bold</b> a <b>state</b> verb or an <b>action</b> verb? Tap the correct answer.',
        examples: [ 'They <b>work</b> hard. → ((State/*Action))' ],
        items: [
          { t: 'You <b>{{seem}}</b> very happy today! → ((*State/Action))', h: 'Động từ chỉ <b>ấn tượng</b> (trông có vẻ).' },
          { t: 'They <b>have</b> lunch together every day. → ((State/*Action))', h: '“have lunch” = ăn trưa, không phải “có / sở hữu”.' },
          { t: 'I <b>need</b> more time. → ((*State/Action))', h: 'Động từ chỉ <b>nhu cầu, mong muốn</b>.' },
          { t: 'This <b>{{belong to|belongs}}</b> to my brother. → ((*State/Action))', h: 'Động từ chỉ <b>sở hữu</b> (của ai).' },
          { t: 'Andy <b>{{measure|measures}}</b> people’s feet. → ((State/*Action))', h: 'Andy làm công việc <b>đo</b> chân cho khách: đó là việc anh ấy làm.' },
          { t: 'Ted <b>collects</b> stamps. → ((State/*Action))', h: 'Sưu tầm tem là việc Ted <b>làm</b>.' },
          { t: 'Molly <b>{{own|owns}}</b> that book. → ((*State/Action))', h: 'Động từ chỉ <b>sở hữu</b>.' },
          { t: 'This suitcase <b>{{weigh|weighs}}</b> 18kg. → ((*State/Action))', h: 'Nói về <b>đặc điểm</b> của cái va li (nặng bao nhiêu).' },
          { t: 'I <b>don’t believe</b> you. → ((*State/Action))', h: 'Động từ chỉ <b>niềm tin, ý kiến</b>.' },
          { t: 'They <b>weigh</b> all the bags at the airport. → ((State/*Action))', h: 'Ở sân bay, người ta <b>cân</b> túi: đó là việc họ làm.' },
        ] },

      /* Bài 6 (sách Ex 9) – chọn đơn / tiếp diễn */
      { id: '9', type: 'list',
        title: 'Choose the correct option',
        how: 'Tap the correct option.',
        examples: [ '((*Do you {{realize}}/Are you realizing)) what time it is?' ],
        items: [
          { t: 'Why ((does he taste/*is he tasting)) the soup? Is it OK?', h: 'Anh ấy <b>đang nếm thử</b> (hành động lúc này). Xem mục 4 ô Grammar.' },
          { t: 'I ((think/*’m thinking)) about learning the guitar.', h: '“think about” = đang cân nhắc trong đầu (hành động).' },
          { t: 'Look, that {{notice}} ((*says/’s saying)) ‘Please be quiet.’', h: 'Chữ viết trên tấm biển → nghĩa trạng thái.' },
          { t: 'They ((’re/*’re being)) very noisy! We don’t usually hear them.', h: 'Họ <b>cư xử</b> ồn ào khác thường, chỉ tạm thời (bình thường không vậy).' },
          { t: 'He ((has/*’s having)) lunch at the moment.', h: '“have lunch” là hành động, đang diễn ra lúc này.' },
          { t: 'I’m really sorry, but I ((*don’t understand/’m not understanding)).', h: '“understand” là động từ <b>suy nghĩ</b> → trạng thái.' },
          { t: 'I think we should give him some money. ((*Do you agree/Are you agreeing))?', h: '“agree” chỉ <b>ý kiến</b> → trạng thái.' },
          { t: 'A square ((*has/’s having)) four sides.', h: '“have” ở đây = có (đặc điểm cố định).' },
        ] },

      /* Bài 7 (sách Ex 10) – NGHE rồi điền thì + động từ (bỏ động từ cho sẵn) */
      { id: '10', type: 'text', track: 'u5-ex10',
        title: 'What’s he doing?',
        how: 'Listen and write the verb: present simple or present continuous. Some gaps need more than one word.',
        howVi: 'Nghe và viết động từ ở thì hiện tại đơn hoặc hiện tại tiếp diễn. Có chỗ cần hơn 1 từ.',
        paras: [
          { t: '<b>A</b> What <span class="exv">are you doing</span>?<br><b>B</b> I [[’m watching|am watching]] that man over there.<br><b>A</b> Oh yes! What [[’s he doing|is he doing]]?<br><b>B</b> I [[don’t know|do not know]].<br><b>A</b> [[Is he digging]]?<br><b>B</b> Yes, and now he [[’s jumping|is jumping]] up and down!',
            h: ['Việc B <b>đang</b> làm lúc nói.', 'Hỏi việc ông ấy <b>đang</b> làm. Nhớ trật tự câu hỏi (2 từ trở lên).', 'B không có thông tin → câu phủ định, động từ trạng thái.', 'Câu hỏi Yes/No về việc <b>đang</b> diễn ra. Bắt đầu bằng trợ động từ (3 từ).', '“now” → đang diễn ra lúc nói.'] },
          { t: '<b>A</b> Shall we go and talk to him?<br><b>B</b> That [[depends]]. [[Does he look]] happy?<br><b>A</b> Yes, I [[think]] so.',
            h: ['Ý: “còn tuỳ”. Động từ trạng thái, chủ ngữ “That”.', 'Hỏi về vẻ ngoài (trông có vẻ…): động từ trạng thái. Câu hỏi 3 từ.', '“… so” = cho rằng (ý kiến) → trạng thái.'] },
          { t: '<b>B</b> Wait a minute … He [[’s coming|is coming]] this way … He [[wants]] to talk to us … He [[’s holding|is holding]] a box in his hand …<br><b>A</b> I hope it [[contains]] {{treasure}}!',
            h: ['Ông ấy <b>đang</b> đi về phía này.', 'Chỉ <b>mong muốn</b> → trạng thái, chủ ngữ “He”.', 'Việc ông ấy <b>đang</b> làm với cái hộp.', 'Nói về thứ <b>bên trong</b> hộp → trạng thái, chủ ngữ “it”.'] },
        ] },
    ],
  },

  /* ===================== TUẦN 2 – Unit 1 ===================== */
  2: {
    code: 'Unit 1', title: 'Countable and uncountable nouns; articles',
    newWords: ['mud', 'hopes', 'drop of rain', 'matches', 'kindness', 'space', 'slice', 'spoonful', 'block', 'sadness', 'excitement', 'jar', 'energy', 'packet', 'carton', 'pollution', 'torch', 'design', 'style'],
    // Ô Grammar: tóm tắt thật ngắn, ví dụ KHÔNG trùng với câu trong bài tập
    grammar: `
      <h4>1. Đếm được (C) – Không đếm được (U)</h4>
      <ul>
        <li><b>C</b>: đếm được 1, 2, 3… → có số nhiều: <i>a cat → two cats, a child → two children</i>.</li>
        <li><b>U</b>: chất lỏng, đồ ăn dạng hạt / bột, chất liệu, ý tưởng, cảm xúc: <i>coffee, rice, salt, advice, happiness</i>.<br>
          → <b>không</b> có số nhiều, <b>không</b> dùng a/an, động từ chia <b>số ít</b>: <i>Your advice <b>is</b> great.</i></li>
        <li>Muốn đếm U → thêm từ chỉ lượng + <b>of</b>: <i>a cup <b>of</b> tea, a kilo <b>of</b> rice</i>.</li>
        <li>Có từ vừa C vừa U, <b>nghĩa khác nhau</b>: <i>chicken</i> (thịt gà, U) / <i>a chicken</i> (con gà, C).</li>
      </ul>
      <h4>2. a / an / some / any</h4>
      <ul>
        <li><b>a / an</b> + C số ít. <b>an</b> đứng trước <b>âm</b> nguyên âm: <i>a dog, an ant, an hour</i>.</li>
        <li><b>some / any</b> + C số nhiều hoặc U. <b>some</b>: câu khẳng định, lời mời / nhờ lịch sự. <b>any</b>: câu phủ định, câu hỏi.<br>
          <i>I’ve got <b>some</b> pencils. There isn’t <b>any</b> salt. Would you like <b>some</b> tea?</i></li>
      </ul>
      <h4>3. the: người nghe biết rõ là cái nào</h4>
      <ul>
        <li>đã nhắc đến rồi: <i>I’ve got a dog. <b>The</b> dog is black.</i> · có thông tin chỉ rõ phía sau: <i><b>the</b> book on my desk</i></li>
        <li>chỉ có một: <i><b>the</b> sun</i> · nhạc cụ: <i>play <b>the</b> guitar</i> · sông, đại dương, dãy núi: <i><b>the</b> Nile, <b>the</b> Atlantic, <b>the</b> Himalayas</i></li>
      </ul>
      <h4>4. Không dùng mạo từ (–)</h4>
      <ul>
        <li>nói <b>chung chung</b>: <i>Cats are cute. Coffee is hot.</i></li>
        <li>màu sắc, môn thể thao, bữa ăn, tên nước: <i>Red is nice. I play football. We have dinner at 7. I live in Vietnam.</i></li>
      </ul>`,
    ex: [
      /* Exercise 1 – C hay U */
      { id: '1', type: 'list', page: 'p.7',
        title: 'Countable or uncountable?',
        how: 'Are the underlined nouns countable (C) or uncountable (U)? Tap C or U.',
        examples: [
          'I’ve got a good <u>idea</u>! ((*C/U))',
          'Was the <u>weather</u> good? ((C/*U))',
        ],
        items: [
          { t: 'Have you got an <u>umbrella</u>? ((*C/U))', h: 'Có “an” đứng trước. a/an chỉ đi với loại danh từ nào?' },
          { t: 'Where are the <u>keys</u>? ((*C/U))', h: 'Từ này có đuôi -s và đi với “are”. Danh từ không đếm được có số nhiều không?' },
          { t: 'It takes <u>time</u> to learn a language. ((C/*U))', h: 'Ở đây “time” = thời gian nói chung (không phải “lần”). Thời gian có đếm 1, 2, 3 được không?' },
          { t: 'We need 300 grams of <u>sugar</u>. ((C/*U))', h: 'Ta phải đếm bằng “grams of…”, không nói “two sugars”. Thức ăn dạng hạt, bột thuộc loại nào?' },
          { t: 'Is it made of <u>glass</u>? ((C/*U))', h: '“made of” = làm bằng chất liệu gì. Chất liệu (thủy tinh) thuộc loại nào?' },
          { t: 'He’s phoned them six <u>times</u>. ((*C/U))', h: '“six times” = 6 lần. Đếm 1 lần, 2 lần… được không?' },
          { t: 'Look at the <u>people</u> over there. ((*C/U))', h: '“people” là số nhiều của “person”. Có số nhiều nghĩa là…?' },
          { t: 'There’s <u>{{mud}}</u> on the floor. ((C/*U))', h: 'Bùn là một chất (giống nước, cát). Không ai nói “a mud” hay “two muds”.' },
          { t: 'What are your <u>{{hopes}}</u> for the future? ((*C/U))', h: 'Từ này có đuôi -s và đi với “are”: có số nhiều.' },
          { t: 'Could I have a <u>glass</u> of water? ((*C/U))', h: 'Có “a” đứng trước: ở đây là “cái cốc” (đồ vật), không phải “thủy tinh”.' },
        ] },

      /* Exercise 2 – ghi tên tranh */
      { id: '2', type: 'label', page: 'p.7',
        title: 'Label the pictures',
        // 29/11: rút gọn hướng dẫn (học sinh ngại đọc) + dòng dịch nhỏ howVi
        how: 'Use <b>a / an</b> or a number: <i>a sofa</i> · <i>two buses</i>.',
        howVi: 'Đồ đếm được: a/an + số ít, hoặc số đếm + số nhiều (đếm trong tranh). Dòng số 1–4 ghi từ chủ đề.',
        box: ['bus', 'car', '~chair', 'boy', '{{drop of rain}}', '~{{furniture}}', 'people', '{{lorry}}', 'man', 'motorbike',
          '{{puddle}}', 'girl', 'weather', 'raincoat', 'sofa', '{{shelf}}', '~table', 'transport', 'umbrella', 'woman'],
        groups: [
          { n: '1', img: 'u1-ex2-1.jpg', head: 'furniture', rows: [
            { l: 'a', ex: 'a table' }, { l: 'b', ex: 'two chairs' },
            { l: 'c', t: '[[N:shelf/shelves=3]]' }, { l: 'd', t: '[[N:sofa/sofas=1]]' } ] },
          { n: '2', img: 'u1-ex2-2.jpg', head: '[[transport]]', h: 'Dòng số là <b>chủ đề</b> của cả tranh (giống “furniture” ở tranh 1). Tranh này có xe buýt, xe tải, ô tô… → chọn từ chung trong khung.', rows: [
            { l: 'a', t: '[[N:lorry/lorries=3]]' }, { l: 'b', t: '[[N:bus/buses=2]]' },
            { l: 'c', t: '[[N:car/cars=1]]' }, { l: 'd', t: '[[N:motorbike/motorbikes=1]]' } ] },
          { n: '3', img: 'u1-ex2-3.jpg', head: '[[weather]]', h: 'Dòng số là <b>chủ đề</b> của cả tranh. Trời đang mưa → chọn từ chung trong khung.', rows: [
            { l: 'a', t: '[[N:umbrella/umbrellas=1|3]]' }, { l: 'b', t: '[[N:raincoat/raincoats=4]]' },
            { l: 'c', t: '[[N:puddle/puddles=2|3]]' }, { l: 'd', t: '[[N:drop of rain/drops of rain=1]]' } ] },
          { n: '4', img: 'u1-ex2-4.jpg', head: '[[people]]', h: 'Dòng số là <b>chủ đề</b> của cả tranh. Tranh có đàn ông, phụ nữ, trẻ em → chọn từ chung trong khung.', rows: [
            { l: 'a', t: '[[N:man/men=2]]' }, { l: 'b', t: '[[N:boy/boys=1]]' },
            { l: 'c', t: '[[N:girl/girls=1]]' }, { l: 'd', t: '[[N:woman/women=2]]' } ] },
        ] },

      /* Exercise 4 – chọn đáp án đúng (KHÔNG nghe để kiểm tra) */
      { id: '4', type: 'list', page: 'p.7',
        title: 'Choose the correct word',
        how: 'Tap the correct option.',
        examples: [ 'There were ten ((mouses/*mice)).' ],
        items: [
          { t: 'Could I have two ((box/*boxes)) of {{matches}}?', h: 'Sau “two” là danh từ số nhiều. Từ tận cùng bằng -x thì thêm -s hay -es?' },
          { t: '((*It’s/They’re)) good news! We won!', h: '“news” có chữ s nhưng là danh từ không đếm được → động từ chia số ít.' },
          { t: 'His feet ((was/*were)) very dirty.', h: '“feet” là số nhiều của “foot”.' },
          { t: 'The rings are made of ((golds/*gold)).', h: 'Vàng là chất liệu → không đếm được, không có số nhiều.' },
          { t: '{{kindness|Kindness}} ((*is/are)) important.', h: 'Lòng tốt là một ý niệm, cảm xúc → không đếm được → động từ chia số ít.' },
          { t: 'Six vanilla ((ice-cream/*ice-creams)), please.', h: 'Ở đây “ice-cream” = 1 cây / 1 ly kem (đếm được). Phía trước có “six”…' },
          { t: 'You can read ((*a newspaper/newspaper)) while I get the drinks.', h: 'Đọc “1 tờ báo” (đồ vật, đếm được, số ít). Danh từ đếm được số ít cần gì đứng trước?' },
          { t: 'I’d like a bedroom with more ((*{{space}}/spaces)). It’s very small.', h: '“space” ở đây = chỗ trống, không gian nói chung → không đếm được.' },
        ] },

      /* Exercise 5 – chọn 2 từ đúng */
      { id: '5', type: 'list', page: 'p.7',
        title: 'Choose two correct words',
        how: 'Tap the <b>two</b> correct words in each line.',
        examples: [ 'a ((*{{slice}}/*piece/drop)) of cake' ],
        items: [
          { t: 'a ((*bit/*piece/litre)) of information', h: '“information” là ý niệm, không phải chất lỏng. Từ nào chỉ dùng để đo chất lỏng?' },
          { t: 'a ((*{{spoonful}}/slice/*bag)) of sugar', h: 'Đường ở dạng hạt nhỏ. Không thể cắt đường thành lát.' },
          { t: 'a ((*drop/*bottle/piece)) of water', h: 'Nước là chất lỏng. Chất lỏng không có “miếng”.' },
          { t: 'a {{block}} of ((*cheese/milk/*wood))', h: '“block” = khối cứng. Chất nào không thể thành khối?' },
          { t: 'a feeling of ((*{{sadness}}/oxygen/*{{excitement}}))', h: '“a feeling of” = cảm giác. Từ nào không phải là cảm xúc?' },
          { t: 'a {{jar}} of ((*honey/*{{jam}}/{{energy}}))', h: '“jar” = lọ, hũ đựng đồ ăn. Thứ nào không bỏ vào lọ được?' },
          { t: 'a {{packet}} of ((*{{crisps}}/juice/*biscuits))', h: '“packet” = gói nhỏ đựng đồ khô. Đồ uống thì không đựng trong gói.' },
          { t: 'a ((*{{carton}}/packet/*box)) of eggs', h: 'Trứng dễ vỡ nên đựng trong hộp cứng, không đựng trong gói mềm.' },
        ] },

      /* Exercise 6 – tranh: a, an hay some */
      { id: '6', type: 'pics', page: 'p.8', only: ['a', 'an', 'some'],
        title: 'a, an or some?',
        how: 'Look at the pictures and write <b>a</b>, <b>an</b> or <b>some</b>.',
        examples: [ { img: 'u1-ex6-0.jpg', t: '[[some]] orange juice' } ],
        items: [
          { img: 'u1-ex6-1.jpg', t: '[[a]] glass', h: 'Tranh là 1 cái cốc (đồ vật, đếm được, số ít). “glass” bắt đầu bằng âm phụ âm.' },
          { img: 'u1-ex6-2.jpg', t: '[[some]] water', h: 'Nước là chất lỏng → không đếm được → không dùng a/an.' },
          { img: 'u1-ex6-3.jpg', t: '[[some]] people', h: '“people” là số nhiều → không dùng a/an.' },
          { img: 'u1-ex6-4.jpg', t: '[[a]] {{wheel}}', h: '1 cái bánh xe: đếm được, số ít. “wheel” bắt đầu bằng âm /w/ (phụ âm).' },
          { img: 'u1-ex6-5.jpg', t: '[[some]] {{pollution}}', h: 'Ô nhiễm là danh từ không đếm được → không dùng a/an.' },
          { img: 'u1-ex6-6.jpg', t: '[[an]] elephant', h: '1 con voi: đếm được, số ít. “elephant” bắt đầu bằng âm nguyên âm /e/.' },
          { img: 'u1-ex6-7.jpg', t: '[[some]] plants', h: '“plants” có đuôi -s → số nhiều → không dùng a/an.' },
        ] },

      /* Exercise 9 – hội thoại: a, an, the, any, some (KHÔNG nghe để kiểm tra) */
      { id: '9', type: 'list', page: 'p.9', conv: true, only: ['a', 'an', 'the', 'any', 'some'],
        title: 'Complete the conversations',
        how: 'Complete the conversations with <b>a</b>, <b>an</b>, <b>the</b>, <b>any</b> or <b>some</b>.',
        examples: [ '‘I bought [[some]] magazines for you.’<br>‘Thanks. Where are they?’<br>‘In [[the]] living room.’' ],
        items: [
          { t: '‘Can I have [[a]] piece of {{toast}} with [[some]] butter, please?’<br>‘Yes, of course.’<br>‘Is there [[any]] {{jam}}?’<br>‘No, I’m afraid not. Do you want [[an]] apple?’<br>‘No, thanks.’',
            h: ['“piece” đếm được, số ít: xin 1 miếng.', '“butter” không đếm được, đây là lời nhờ lịch sự (please).', 'Câu hỏi, “jam” không đếm được.', '“apple” số ít, bắt đầu bằng âm nguyên âm.'] },
          { t: '‘What’s that? Is it [[a]] pen?’<br>‘No, it’s [[the]] {{torch}} I told you about.’',
            h: ['“pen” số ít, chưa xác định (1 cây bút bất kỳ).', '“I told you about” cho biết đó là cái đèn pin cụ thể mà cả hai đều biết.'] },
          { t: '‘I can see [[some]] butterflies.’<br>‘Where?’<br>‘Over there, by [[the]] trees.’',
            h: ['“butterflies” số nhiều, câu khẳng định.', 'Những cái cây cụ thể ở đằng kia (cả hai cùng nhìn thấy).'] },
          { t: '‘Did you have [[a]] swimming lesson today?’<br>‘No, because there was [[a]] problem with [[the]] water.’',
            h: ['“lesson” đếm được, số ít.', '“problem” đếm được, số ít, nhắc đến lần đầu.', 'Nước cụ thể ở bể bơi đó (cả hai đều biết là nước nào).'] },
          { t: '‘We need [[some]] sugar for this {{dessert}}.’<br>‘Do we need a lot?’<br>‘No, just [[a]] spoonful of brown sugar.’',
            h: ['“sugar” không đếm được, câu khẳng định.', '“spoonful” = 1 thìa: đếm được, số ít.'] },
          { t: '‘Look, I got [[some]] new plates. Do you like [[the]] {{design}}?’<br>‘Yes. I like [[the]] little blue flowers in [[the]] middle.’<br>‘Me too. {{unfortunately|Unfortunately}} there weren’t [[any]] cups or bowls in the same {{style}}.’',
            h: ['“plates” số nhiều, câu khẳng định.', 'Hoa văn của chính những cái đĩa này (đã biết rõ là cái nào).', 'Những bông hoa cụ thể trên đĩa đó.', '“in ___ middle” = ở chính giữa: chỉ có 1 chỗ giữa.', 'Câu phủ định (weren’t) với danh từ số nhiều.'] },
        ] },

      /* Exercise 10 – the hay không mạo từ */
      { id: '10', type: 'list', page: 'p.9',
        title: '<i>the</i> or – (no article)?',
        how: 'Complete the sentences with <b>the</b> or <b>–</b> (no article).',
        examples: [ 'They’re {{skiing}} in ((*the/–)) Alps.' ],
        items: [
          { t: 'I’d like to speak to ((*the/–)) manager.', h: 'Người quản lý của chính nơi này: chỉ có 1 người, ai cũng biết là ai.' },
          { t: 'I don’t usually like ((the/*–)) tomatoes but I like ((*the/–)) tomatoes my grandfather grows.',
            h: ['Câu này nói về cà chua <b>nói chung</b>.', '“my grandfather grows” cho biết đó là cà chua nào.'] },
          { t: 'These two colours make ((the/*–)) blue.', h: 'Xem ô Grammar: màu sắc có dùng mạo từ không?' },
          { t: 'It lives in ((*the/–)) {{Mediterranean Sea}}.', h: 'Tên biển, đại dương, sông thì dùng gì?' },
          { t: 'Can you play ((*the/–)) piano?', h: 'Chơi nhạc cụ: play ___ + nhạc cụ.' },
          { t: 'It’s made of ((the/*–)) butter and ((the/*–)) oil.', h: 'Nói về chất liệu nói chung (danh từ không đếm được).' },
          { t: 'What time do you have ((the/*–)) lunch?', h: 'Bữa ăn (breakfast, lunch, dinner) có dùng mạo từ không?' },
          { t: 'Look at ((*the/–)) moon!', h: 'Vật chỉ có một trên đời.' },
          { t: 'She comes from ((*the/–)) Philippines.', h: 'Tên nhóm đảo hoặc tên nước ở dạng số nhiều (giống the USA, the Canaries).' },
          { t: 'They had ((the/*–)) fun yesterday.', h: '“fun” không đếm được, nói chung chung.' },
        ] },
    ],
  },

  /* ===================== TUẦN 3 – Unit 8 ===================== */
  3: {
    code: 'Unit 8', title: 'The -ing form and the infinitive',
    newWords: ['feel like', 'washing-up', 'worth', 'own', 'promise', 'borrow', 'lie', 'refuse', 'discuss', 'imagine', 'pretend',
      'fancy', 'intend', "can't stand", 'arrange', 'manage', 'fascinating', 'explore', 'expect', 'sights', 'suggest', 'avoid'],
    // Ô Grammar: chỉ phần liên quan các bài được chọn, ví dụ KHÔNG trùng câu trong bài tập
    grammar: `
      <h4>1. V-ing</h4>
      <ul>
        <li>Làm <b>chủ ngữ</b> hoặc đứng sau <b>is</b>: <i><b>Dancing</b> is fun. My hobby is <b>drawing</b>.</i></li>
        <li>Sau <b>giới từ</b> (at, in, for, of, about…): <i>She’s good at <b>singing</b>.</i></li>
        <li><b>go</b> + V-ing (hoạt động, thể thao): <i>go fishing, go running</i></li>
        <li>Sau các cụm: <i>spend time / be busy / feel like / be used to / it’s worth</i> + V-ing</li>
        <li><b>see someone + V-ing</b>: thấy hành động <b>đang diễn ra</b> (chỉ thấy 1 phần).</li>
      </ul>
      <h4>2. V nguyên mẫu (không “to”)</h4>
      <ul>
        <li>Sau <b>can, could, must, should, will…</b>: <i>We should leave now.</i></li>
        <li><b>make / let + someone + V</b>: <i>Mum made me tidy my room. Dad lets me use his phone.</i></li>
        <li><b>see someone + V</b>: thấy <b>trọn</b> một hành động ngắn.</li>
      </ul>
      <h4>3. to + V</h4>
      <ul>
        <li>Chỉ <b>mục đích</b> (để làm gì): <i>I went to the shop <b>to buy</b> milk.</i></li>
        <li>Sau <b>tính từ</b> (easy, difficult, nice, great, OK…), có thể thêm <b>for + someone</b>: <i>It was hard <b>for us to find</b> the hotel.</i></li>
        <li><b>how / what / where + to V</b>: <i>She asked me where <b>to sit</b>.</i></li>
      </ul>
      <h4>4. Động từ + V-ing hay to + V?</h4>
      <table>
        <tr><th>+ V-ing</th><th>+ to V</th></tr>
        <tr><td>enjoy, don’t mind, can’t stand, finish, imagine, fancy, practise, miss, risk, avoid, suggest</td>
          <td>want, would like, would prefer, plan, hope, decide, arrange, promise, intend, expect, manage, need, refuse, deserve, pretend, aim, agree</td></tr>
      </table>
      <p>Dùng được cả hai, nghĩa như nhau: <b>start, like, love, hate</b>.</p>
      <p>Dùng được cả hai nhưng <b>khác nghĩa</b>:</p>
      <ul>
        <li><b>stop</b> + V-ing = ngừng làm việc đó · <b>stop</b> + to V = dừng lại <b>để</b> làm việc khác</li>
        <li><b>try</b> + to V = cố gắng làm · <b>try</b> + V-ing = làm thử xem có được không</li>
        <li><b>remember</b> + to V = nhớ phải làm (việc chưa làm) · <b>remember</b> + V-ing = nhớ là đã làm</li>
      </ul>`,
    ex: [
      /* Bài 1 (sách Ex 1) – nhìn tranh, điền V-ing */
      { id: '1', type: 'list', img: 'u8-ex1.jpg',
        title: 'What can you see?',
        how: 'Complete the sentences with the -ing forms of the verbs below.',
        box: ['{{chess|play chess}}', '{{ski}}', 'take photos', 'paint', 'swim', '{{skip}}'],
        examples: [ 'I can see someone [[painting]].' ],
        items: [
          { t: 'I can see someone [[swimming]].', h: 'Động từ 1 âm tiết, tận cùng là <b>1 nguyên âm + 1 phụ âm</b> → gấp đôi phụ âm cuối rồi thêm -ing.' },
          { t: 'I can see someone [[skiing]].', h: 'Động từ tận cùng bằng <b>-i</b> → giữ nguyên, chỉ thêm -ing.' },
          { t: 'I can see someone [[skipping]].', h: 'Động từ 1 âm tiết, tận cùng là <b>1 nguyên âm + 1 phụ âm</b> → gấp đôi phụ âm cuối rồi thêm -ing.' },
          { t: 'I can see someone [[taking photos|taking a photo|taking pictures|taking a picture]].', h: 'Viết cả cụm trong khung. Động từ tận cùng bằng <b>-e</b> → bỏ e rồi thêm -ing.' },
          { t: 'I can see two people [[playing chess]].', h: 'Viết cả cụm trong khung (động từ + danh từ), động từ thêm -ing.' },
        ] },

      /* Bài 2 (sách Ex 4) – V-ing + đọc to */
      { id: '4', type: 'list', readAloud: true,
        title: 'Complete with the -ing form',
        how: 'Complete the sentences with the -ing form of the verb in brackets.',
        examples: [ 'I’m not used to [[getting]] up before six o’clock. <span class="vb">(get)</span>' ],
        items: [
          { t: 'I {{feel like}} [[going]] for a long walk.', v: 'go', h: '“feel like” (= muốn) + dạng nào? Xem mục 1 ô Grammar.' },
          { t: 'They went [[camping]] last year.', v: 'camp', h: '<b>go</b> + hoạt động giải trí, thể thao.' },
          { t: 'I spend a lot of time [[reading]].', v: 'read', h: '<b>spend time</b> + dạng nào?' },
          { t: 'Her favourite {{pastime}} is [[collecting]] {{shells}} on the beach.', v: 'collect', h: 'Động từ đứng sau <b>is</b>, làm tên một hoạt động (như danh từ).' },
          { t: 'Jason isn’t interested in [[watching]] films.', v: 'watch', h: 'Sau <b>giới từ</b> (in, at, for…) dùng dạng nào?' },
          { t: 'I use these {{gloves}} for [[cycling]].', v: 'cycle', h: 'Sau <b>giới từ</b> “for”. Động từ tận cùng bằng <b>-e</b> → bỏ e rồi thêm -ing.' },
          { t: 'Amy saw you [[working]] in the garden.', v: 'work', h: '<b>see someone</b> + hành động <b>đang diễn ra</b>.' },
          { t: 'She was busy [[cooking]] all morning.', v: 'cook', h: '<b>be busy</b> + dạng nào?' },
          { t: 'Can you start [[doing]] the {{washing-up}}?', v: 'do', h: 'Đề bài yêu cầu dạng <b>-ing</b>.' },
          { t: 'It’s always {{worth}} [[asking]] a friend for advice.', v: 'ask', h: '<b>it’s worth</b> + dạng nào?' },
        ] },

      /* Bài 3 (sách Ex 6, đổi thành nói về bản thân + ghi âm) */
      { id: '6', type: 'speak',
        title: 'Talk about yourself',
        how: 'Finish each sentence about <b>you</b> with the -ing form, like the example. Record your answer.',
        howVi: 'Nói 2–3 điều đúng về em, dùng dạng -ing như câu mẫu, rồi ghi âm.',
        prompts: [
          { lead: 'I like …', ex: 'I like meeting my friends, listening to music and kicking a ball.' },
          { lead: 'I’m not very good at …', ex: 'I’m not very good at singing, dancing or drawing.' },
          { lead: 'I don’t like …', ex: 'I don’t like cleaning my room, waiting for the bus or eating vegetables.' },
          { lead: 'I spend a lot of time …', ex: 'I spend a lot of time playing football and chatting with my friends.' },
          { lead: 'I’ve never tried …', ex: 'I’ve never tried surfing or riding a horse.' },
        ] },

      /* Bài 4 (sách Ex 7) – V-ing + ✓/✗ (không chấm) */
      { id: '7', type: 'list', tick: true,
        title: 'What’s important to you?',
        how: 'Complete with the -ing form of the verbs in the box. Then tap ✓ (important to you) or ✗ (not important).',
        howVi: 'Điền dạng -ing của động từ trong khung, rồi bấm ✓ (quan trọng với em) hoặc ✗ (không quan trọng).',
        box: ['be', 'do', 'have', 'have', '{{own}}', 'spend'],
        examples: [ '[[having]] lots of friends' ],
        items: [
          { t: '[[having]] one or two good friends', h: 'Động từ tận cùng bằng <b>-e</b> → bỏ e rồi thêm -ing.' },
          { t: '[[being]] healthy', h: '“healthy” là tính từ. Động từ nào trong khung đi trước tính từ?' },
          { t: '[[doing]] well at school', h: 'Cụm “___ well at school” = học tốt.' },
          { t: '[[spending]] time with your family', h: 'Cụm “___ time with…” = dành thời gian cho…' },
          { t: '[[owning]] lots of {{possessions}} (DVDs, clothes, a computer, etc.)', h: 'Có nhiều đồ đạc = <b>sở hữu</b> nhiều đồ đạc.' },
        ] },

      /* Bài 5 (sách Ex 10) – V hay to V + đọc to */
      { id: '10', type: 'list', readAloud: true,
        title: 'Choose the correct option',
        how: 'Tap the correct option.',
        examples: [ 'You must {{promise}} ((be/*to be)) careful.' ],
        items: [
          { t: 'It’s wonderful ((see/*to see)) you again.', h: 'Sau <b>tính từ</b> (wonderful, nice, easy…) dùng dạng nào? Xem mục 3 ô Grammar.' },
          { t: 'The medicine will make you ((*feel/to feel)) better.', h: '<b>make + someone</b> + dạng nào? Xem mục 2.' },
          { t: 'They’ve decided ((buy/*to buy)) a new one.', h: '“decide” là động từ về <b>kế hoạch</b>. Xem bảng ở mục 4.' },
          { t: 'Are you OK? I saw you ((*fall/to fall)).', h: 'Thấy <b>trọn</b> một hành động ngắn: <b>see someone</b> + dạng nào?' },
          { t: 'Jack let me ((*borrow/to borrow)) his coat.', h: '<b>let + someone</b> + dạng nào? Xem mục 2.' },
          { t: 'We could ((*phone/to phone)) Milly.', h: 'Sau <b>could</b> (động từ khuyết thiếu) dùng dạng nào?' },
          { t: 'I did it ((save/*to save)) time.', h: 'Câu này nói <b>mục đích</b> (làm vậy <b>để</b> làm gì).' },
          { t: 'That looks impossible ((open/*to open)).', h: 'Sau <b>tính từ</b> (impossible) dùng dạng nào?' },
          { t: 'I don’t know what ((do/*to do)).', h: '<b>what / how / where</b> + dạng nào? Xem mục 3.' },
          { t: 'It’s not easy for me ((speak/*to speak)) {{in public}}.', h: '<b>easy for + someone</b> + dạng nào?' },
        ] },

      /* Bài 6 (sách Ex 11) – V hay to V (gõ) */
      { id: '11', type: 'list',
        title: 'Infinitive with or without <i>to</i>',
        how: 'Complete the sentences with the infinitive of the verb in brackets, with or without <b>to</b>.',
        examples: [ 'Can you [[walk]] on your hands? <span class="vb">(walk)</span>' ],
        items: [
          { t: 'What are you planning [[to do]] tomorrow?', v: 'do', h: '“plan” là động từ về <b>kế hoạch</b>. Nhớ gõ cả “to” nếu cần.' },
          { t: 'Are you good at making people [[laugh]]?', v: 'laugh', h: '<b>make + someone</b> + dạng nào?' },
          { t: 'How often do you use {{chopsticks}} [[to eat]] rice or noodles?', v: 'eat', h: 'Dùng đũa <b>để</b> làm gì → câu chỉ <b>mục đích</b>.' },
          { t: 'Do you let your friends [[borrow]] your books?', v: '{{borrow}}', h: '<b>let + someone</b> + dạng nào?' },
          { t: 'Do you know how [[to cook]] pasta?', v: 'cook', h: '<b>how</b> + dạng nào?' },
          { t: 'Is it ever OK [[to lie]] to someone?', v: '{{lie}}', h: 'Sau <b>tính từ</b> (OK) dùng dạng nào?' },
          { t: 'Is it difficult for you [[to get]] up in the morning?', v: 'get', h: '<b>difficult for + someone</b> + dạng nào?' },
        ] },

      /* Bài 7 (sách Ex 14) – to V hay V-ing */
      { id: '14', type: 'list',
        title: 'Choose the correct form',
        how: 'Tap the correct form.',
        examples: [ 'She {{refuse|refuses}} ((*to {{discuss}}/discussing)) it.' ],
        items: [
          { t: 'I can’t {{imagine}} ((to live/*living)) there.', h: '“imagine” thuộc cột nào trong bảng ở mục 4 ô Grammar?' },
          { t: 'He’s {{pretend|pretending}} ((*to be/being)) sad.', h: '“pretend” thuộc cột nào trong bảng ở mục 4?' },
          { t: 'You need to {{practise}} ((to hit/*hitting)) the ball.', h: '“practise” thuộc cột nào trong bảng ở mục 4?' },
          { t: 'Do you {{fancy}} ((to meet/*meeting)) at the park?', h: '“fancy” (= muốn, thích) thuộc cột nào trong bảng ở mục 4?' },
          { t: 'I don’t {{intend}} ((*to take/taking)) the exam.', h: '“intend” (= dự định) là động từ về <b>kế hoạch</b>.' },
          { t: 'Do you promise ((*to stay/staying)) here?', h: '“promise” thuộc cột nào trong bảng ở mục 4?' },
          { t: 'He {{can\'t stand|can’t stand}} ((to wait/*waiting)) for people.', h: '“can’t stand” thuộc cột nào trong bảng ở mục 4?' },
          { t: 'Ryan has {{arrange|arranged}} ((*to visit/visiting)) them.', h: '“arrange” thuộc cột nào trong bảng ở mục 4?' },
          { t: 'I’d {{prefer}} ((*to go/going)) by bus.', h: '“would prefer” thuộc cột nào trong bảng ở mục 4?' },
        ] },

      /* Bài 8 (sách Ex 15) – dạng đúng của động từ (gõ) */
      { id: '15', type: 'list',
        title: 'Complete the sentences',
        how: 'Complete the sentences with the correct form of the verbs in brackets.',
        examples: [ 'Does Mike enjoy [[acting]]? <span class="vb">(act)</span>' ],
        items: [
          { t: 'I {{don\'t mind|don’t mind}} [[asking]] for help.', v: 'ask', h: '“don’t mind” thuộc cột nào trong bảng ở mục 4?' },
          { t: 'It’s starting [[to rain|raining]].', v: 'rain', h: '“start” đi được với cả hai dạng. Nhớ gõ cả “to” nếu dùng to V.' },
          { t: 'I think Alice {{deserve|deserves}} [[to win]].', v: 'win', h: '“deserve” thuộc cột nào trong bảng ở mục 4? Nhớ gõ cả “to” nếu cần.' },
          { t: 'He {{practise|practised}} [[writing]] his name.', v: 'write', h: '“practise” thuộc cột nào? Động từ tận cùng bằng <b>-e</b> → bỏ e rồi thêm -ing.' },
          { t: 'I hate [[being|to be]] late.', v: 'be', h: '“hate” đi được với cả hai dạng. Kiểm tra lại cách viết.' },
          { t: 'Did you {{manage}} [[to speak]] to her?', v: 'speak', h: '“manage” thuộc cột nào trong bảng ở mục 4?' },
          { t: 'We can’t {{risk}} [[stopping]] now.', v: 'stop', h: '“risk” thuộc cột nào? “stop” 1 âm tiết, tận cùng nguyên âm + phụ âm → gấp đôi phụ âm cuối.' },
          { t: 'They {{refuse|refused}} [[to give]] me a reason.', v: 'give', h: '“refuse” thuộc cột nào trong bảng ở mục 4?' },
          { t: 'Let’s stop [[talking]] about this now. We’ve said everything.', v: 'talk', h: 'Ý câu: <b>ngừng</b> nói chuyện này. Xem phần “stop” ở mục 4.' },
          { t: 'You need [[to open]] the door now.', v: 'open', h: '“need” thuộc cột nào trong bảng ở mục 4?' },
          { t: 'We tried [[switching]] the computer on and off again, but that didn’t help.', v: 'switch', h: 'Ý câu: đã <b>làm thử</b> (tắt rồi bật lại) xem có được không. Xem phần “try” ở mục 4.' },
          { t: 'We’re {{aim|aiming}} [[to leave]] at two.', v: 'leave', h: '“aim” thuộc cột nào trong bảng ở mục 4?' },
        ] },

      /* Bài 9 (sách Ex 16) – đoạn văn, 15 chỗ trống */
      { id: '16', type: 'text',
        title: 'A guide to the city',
        how: 'Complete the text with the infinitive or -ing form of the verbs in brackets.',
        paras: [
          { t: '<b class="ph">Shopping</b> – If you want <span class="exv">to go</span> [[shopping]] (shop), then it’s {{fascinating}} [[to explore]] ({{explore}}) the Riverside area. {{expect|Expect}} [[to see]] (see) high prices in the shops: this isn’t a cheap part of town! For a different shopping experience, spend some time [[walking]] (walk) around Central Market. It’s not {{worth}} [[going]] (go) after one o’clock, though. Most of the {{stalls}} start closing at midday. At the Crafts Centre there are shops and {{workshops}} where you can [[see]] (see) people [[making|make]] (make) {{ceramics}} and {{jewellery}}.',
            h: ['<b>go</b> + hoạt động mua sắm, giải trí.', 'Sau <b>tính từ</b> (fascinating) dùng dạng nào?', '“expect” thuộc cột nào trong bảng ở mục 4?', '<b>spend time</b> + dạng nào?', '<b>it’s (not) worth</b> + dạng nào?', 'Sau <b>can</b> (động từ khuyết thiếu) dùng dạng nào?', 'Thấy người ta <b>đang</b> làm (chỉ thấy 1 phần hành động).'] },
          { t: '<b class="ph">Transport</b> – [[travelling|traveling]] (travel) by {{underground}} is expensive, and you’ll miss [[seeing]] (see) many interesting {{sights}}. We {{suggest}} [[taking]] (take) the bus or the tram. The water taxis are also an excellent way of [[getting]] (get) {{get about|about}}.',
            h: ['Động từ làm <b>chủ ngữ</b> của câu. Viết hoa chữ đầu không bắt buộc.', '“miss” thuộc cột nào trong bảng ở mục 4?', '“suggest” thuộc cột nào trong bảng ở mục 4?', 'Sau <b>giới từ</b> “of” dùng dạng nào?'] },
          { t: '<b class="ph">Security</b> – {{avoid|Avoid}} [[walking]] (walk) around the city on your own late at night. Remember [[to keep]] (keep) your {{identity card}} with you at all times.',
            h: ['“avoid” thuộc cột nào trong bảng ở mục 4?', 'Đây là lời <b>nhắc phải làm</b>. Xem phần “remember” ở mục 4.'] },
          { t: '<b class="ph">Would you like [[to know]] (know) more?</b> – Visit our website [[to read]] (read) about the history of this exciting city.',
            h: ['“would like” thuộc cột nào trong bảng ở mục 4?', 'Vào website <b>để</b> làm gì → câu chỉ <b>mục đích</b>.'] },
        ] },
    ],
  },

  /* ===================== TUẦN 4 – Unit 2 ===================== */
  4: {
    code: 'Unit 2', title: 'Quantifiers',
    newWords: ['disappointing', 'what a shame', 'spare time', 'crowded', 'material', 'room'],
    // Ô Grammar: tóm tắt thật ngắn, ví dụ KHÔNG trùng với câu / cụm trong bài tập
    grammar: `
      <h4>1. Lượng từ đi với loại danh từ nào?</h4>
      <table>
        <tr><th>Không đếm được</th><th>Cả hai loại</th><th>Đếm được số nhiều</th></tr>
        <tr><td>much, a little, little, a bit of</td><td>a lot of, lots of, some, any, no</td><td>many, a few, few, a couple of (= 2), several (≈ 3–4)</td></tr>
      </table>
      <ul>
        <li><b>much / many</b> thường dùng trong <b>câu hỏi</b> và <b>câu phủ định</b>: <i>How <b>many</b> cousins have you got? I don’t drink <b>much</b> coffee.</i></li>
        <li><b>a lot of / lots of</b> = nhiều, dùng tự nhiên trong câu khẳng định: <i>She reads <b>lots of</b> comics.</i> Đứng một mình: <i>Ten dogs? That’s <b>a lot</b>!</i></li>
        <li><b>a few / a little</b> = một ít, <b>vẫn có</b> (ý tích cực): <i>Don’t worry, I’ve got <b>a little</b> money.</i></li>
        <li><b>few / little</b> (không có a) = rất ít, <b>gần như không có</b> (ý tiêu cực): <i><b>Few</b> students finished the test on time.</i></li>
      </ul>
      <h4>2. too much / too many / (not) enough</h4>
      <ul>
        <li><b>too many</b> + danh từ đếm được số nhiều, <b>too much</b> + danh từ không đếm được = quá nhiều (gây vấn đề): <i>My street has <b>too many</b> cars. We’ve got <b>too much</b> homework!</i></li>
        <li><b>enough</b> = đủ, đứng <b>TRƯỚC</b> danh từ: <i>Have we got <b>enough</b> plates?</i> · <b>not enough</b> = không đủ: <i>There aren’t <b>enough</b> seats.</i></li>
        <li>Đã rõ đang nói về cái gì thì <b>bỏ danh từ</b>: <i>More rice? No, thanks. I’ve had <b>enough</b>.</i></li>
        <li><b>enough + danh từ + for + người</b>: <i>Is there enough pizza <b>for</b> everyone?</i> · <b>enough + danh từ + to V</b>: <i>She hasn’t got enough money <b>to buy</b> it.</i></li>
        <li>Ghép cả hai: <b>for + người + to V</b>: <i>There’s enough light <b>for</b> us <b>to</b> play outside.</i></li>
      </ul>`,
    ex: [
      /* Bài 1 (sách Ex 1) – mỗi câu 1 khung từ riêng, dùng mỗi từ 1 lần */
      { id: '1', type: 'list', drag: true,
        title: 'Complete the descriptions',
        how: 'Drag the quantifiers into the gaps. Each sentence has its own words – use each word once.',
        exBox: ['several', 'a couple of', 'a few'],
        examples: [ 'We’ve got [[several]] bottles, [[a few]] glasses and [[a couple of]] spoons.' ],
        items: [
          { box: ['many', 'several', 'much'], t: 'We had [[several]] pots of paint but didn’t have [[many]] {{paintbrush|paintbrushes}} and we didn’t have [[much]] paper.',
            h: ['Câu khẳng định + danh từ đếm được số nhiều.', 'Câu phủ định + danh từ đếm được số nhiều.', '“paper” không đếm được, câu phủ định.'] },
          { box: ['a little', 'a lot of', 'several', 'a few'], t: 'Only [[a few]] people came to the meeting, but we only had [[a little]] {{space}} because there was [[a lot of]] {{furniture}} and [[several]] large boxes in the room.',
            h: ['“Only …” + danh từ đếm được: chỉ một vài người.', '“space” không đếm được, chỉ có một ít.', '“furniture” không đếm được, rất nhiều đồ.', 'Danh từ đếm được số nhiều (boxes), khoảng 3–4 cái.'] },
          { box: ['a lot of', 'much', 'a couple of', 'a bit of'], t: 'We’ve got [[a bit of]] tomato sauce, [[a couple of|a lot of]] green peppers and [[a lot of|a couple of]] mushrooms but we haven’t got [[much]] cheese.',
            h: ['“sauce” không đếm được, chỉ một ít.', 'Danh từ đếm được số nhiều.', 'Danh từ đếm được số nhiều.', 'Câu phủ định + danh từ không đếm được.'] },
        ] },

      /* Bài 2 (sách Ex 2) – chọn trong hội thoại, KHÔNG có audio để nghe check */
      { id: '2', type: 'list', conv: true,
        title: 'The concert',
        how: 'Tap the correct options to complete the conversation.',
        examples: [ '<b>Ben</b> How was your concert, Jason? Did ((*many/much)) people come?' ],
        items: [
          { t: '<b>Jason</b> No. ((Many/*Lots of)) people asked about tickets, but on the night very ((a few/*few)) people came. It was {{disappointing}}.',
            h: ['Câu khẳng định, số lượng lớn → dùng cụm nào tự nhiên hơn?', '“very …” + ý tiêu cực (buổi diễn đáng thất vọng) → rất ít người.'] },
          { t: '<b>Ben</b> {{what a shame|What a shame}}. You spent ((much/*a lot of)) time practising, didn’t you?',
            h: 'Câu khẳng định + “time” (không đếm được). “much” thường chỉ dùng trong câu hỏi / phủ định.' },
          { t: '<b>Jason</b> Yes, but we had ((*no/a little)) time to practise with Leo, our new {{violinist}}. {{on the positive side|On the positive side}}, Leo was fantastic. He hasn’t played {{in public}} ((a few/*many)) times, but he was brilliant! ((*A couple of/Few)) people from the local newspaper wanted to talk to him afterwards.',
            h: ['“Yes, but …” → vấn đề: không có chút thời gian nào để tập chung.', 'Câu phủ định (hasn’t) + danh từ đếm được.', 'Đây là tin vui (on the positive side): có 2 người muốn phỏng vấn Leo.'] },
          { t: '<b>Ben</b> Great! ((*A little/Little)) {{publicity}} would be a good thing, you know.',
            h: 'Ben đang nói điều tốt: <b>một chút</b> quảng bá (ý tích cực).' },
        ] },

      /* Bài 3 (sách Ex 7 + Ex 8 gộp, cùng 1 bài nghe 2.2 = CD1 Track 07) */
      { id: '7', type: 'list', track: 'u2-ex7',
        title: 'What are they talking about?',
        how: 'Listen. What is each speaker talking about? Is he / she happy 🙂 or unhappy 🙁? Tap two answers for each speaker.',
        examples: [ 'Speaker 1: ((*a holiday/a bag/a restaurant/an ice-cream/a plane journey/a film)) ((🙂/*🙁))' ],
        items: [
          { t: 'Speaker 2: ((a holiday/a bag/a restaurant/*an ice-cream/a plane journey/a film)) ((🙂/*🙁))',
            h: ['Nghe lại: người nói nhắc đến “chocolate sauce”.', '“There isn’t enough …” → có vui không?'] },
          { t: 'Speaker 3: ((a holiday/*a bag/a restaurant/an ice-cream/a plane journey/a film)) ((*🙂/🙁))',
            h: ['Nghe lại: có đủ chỗ để đựng thứ gì?', '“It’s got enough room …” → đủ chỗ thì vui hay buồn?'] },
          { t: 'Speaker 4: ((a holiday/a bag/a restaurant/an ice-cream/*a plane journey/a film)) ((🙂/*🙁))',
            h: ['Nghe lại: không thấy gì vì có quá nhiều mây (clouds).', '“There wasn’t much room … too many clouds” → vui hay buồn?'] },
          { t: 'Speaker 5: ((a holiday/a bag/a restaurant/an ice-cream/a plane journey/*a film)) ((🙂/*🙁))',
            h: ['Nghe lại: quá nhiều lời thoại, không đủ cảnh hành động (action).', '“too much … not enough …” → vui hay buồn?'] },
          { t: 'Speaker 6: ((a holiday/a bag/*a restaurant/an ice-cream/a plane journey/a film)) ((*🙂/🙁))',
            h: ['Nghe lại: một nơi đông vừa đủ, không khí (atmosphere) dễ chịu.', '“just enough to create a good atmosphere” → vui hay buồn?'] },
        ] },

      /* Bài 4 (sách Ex 9) – chọn, KHÔNG có audio để nghe check */
      { id: '9', type: 'list',
        title: 'Too much, too many or enough?',
        how: 'Tap the correct option.',
        examples: [ 'There are too ((*many/much)) programs on this computer.' ],
        items: [
          { t: 'Have you got ((*enough/too much)) rice, or would you like some more?', h: 'Người hỏi muốn biết em đã <b>đủ</b> chưa, hay muốn thêm.' },
          { t: 'There isn’t ((sugar enough/*enough sugar)) to make a cake.', h: '“enough” đứng <b>trước</b> hay <b>sau</b> danh từ?' },
          { t: 'He’s got too ((*much/many)) {{spare time}}!', h: '“time” đếm được hay không đếm được?' },
          { t: 'Is there enough hot water ((*for/to)) me ((for/*to)) have a bath?', h: ['Trước <b>người</b> (me) dùng từ nào?', 'Trước <b>động từ</b> (have) dùng từ nào?'] },
          { t: 'We don’t need any more paper. We’ve got ((*enough/enough paper)).', h: 'Câu trước đã nói “paper” rồi → không cần nhắc lại danh từ.' },
          { t: 'Don’t eat any more biscuits. You’ve already had ((too many biscuits/*too many)).', h: 'Câu trước đã nói “biscuits” rồi → không cần nhắc lại danh từ.' },
        ] },

      /* Bài 5 (sách Ex 10) – gõ too much / too many / enough */
      { id: '10', type: 'list',
        title: 'Complete the sentences',
        how: 'Complete the sentences with <i>too much</i>, <i>too many</i> or <i>enough</i>.',
        examples: [ 'You’ve got [[too many]] clothes. You never wear them!' ],
        items: [
          { t: 'There were [[too many]] people in the room. It felt very {{crowded}}.', h: '“people” đếm được số nhiều. Phòng chật người → quá nhiều.' },
          { t: 'Are we going to have [[enough]] time? It’s getting late.', h: 'Sắp muộn rồi → lo không <b>đủ</b> thời gian.' },
          { t: 'There aren’t [[enough]] books, I’m afraid. You’ll have to share.', h: 'Phải dùng chung → <b>không đủ</b> sách.' },
          { t: 'I’ve eaten [[too much]] chocolate! I feel ill!', h: '“chocolate” không đếm được. Ăn nhiều quá nên mệt.' },
          { t: 'You’ve put [[too many]] things in this suitcase. I can’t close it.', h: '“things” đếm được số nhiều. Không đóng được va li → quá nhiều.' },
          { t: 'You can make a skirt with this {{material}}, but there isn’t [[enough]] for a dress.', h: 'Đủ may chân váy, nhưng may đầm thì <b>không đủ</b>.' },
        ] },

      /* Bài 6 (sách Ex 11) – for hay to */
      { id: '11', type: 'list',
        title: 'For or to?',
        how: 'Add <i>for</i> or <i>to</i> to these sentences.',
        examples: [ 'I hope we’ve got enough paint [[for]] this wall.' ],
        items: [
          { t: 'Is there enough {{room}} [[for]] my bag?', h: 'Phía sau là <b>danh từ</b> (my bag).' },
          { t: 'There are enough chairs [[for]] ten people.', h: 'Phía sau là <b>người</b> (ten people).' },
          { t: 'There isn’t enough {{ink}} [[to]] print that.', h: 'Phía sau là <b>động từ</b> (print).' },
          { t: 'We haven’t got enough time [[to]] go to the shops and the museum.', h: 'Phía sau là <b>động từ</b> (go).' },
          { t: 'I’m sorry, but I haven’t got enough [[for]] you.', h: 'Phía sau là <b>người</b> (you).' },
          { t: 'There wasn’t enough light [[for]] me [[to]] see the words on the page.', h: ['Phía sau là <b>người</b> (me).', 'Phía sau là <b>động từ</b> (see).'] },
        ] },

      /* Bài 7 (sách Ex 13) – bảng câu hỏi, 12 chỗ trống */
      { id: '13', type: 'text', drag: true,
        title: 'What’s right for you?',
        how: 'Read the questionnaire. Drag the words from the box into the gaps (use each word once).',
        box: ['~lots of', 'a bit', 'little', 'many', 'any', 'a few', 'couple', 'a lot', 'too much', 'too many', 'enough', 'how much', 'how many'],
        paras: [
          { t: 'We’re all different. Some people love being with people and they need <span class="exv">lots of</span> friends. For them, ten friends isn’t [[enough]]. Other people don’t need [[many]] good friends – just two or three. For them, ten friends is [[too many]]. Choose the best answers for you, then compare your answers with [[a few]] different friends. You’ll be surprised at how different your answers are!',
            h: ['Người cần nhiều bạn: 10 người bạn là <b>chưa đủ</b>.', 'Câu phủ định (don’t need) + danh từ đếm được (friends).', 'Người chỉ cần 2–3 bạn: 10 người là <b>quá nhiều</b>.', 'Đếm được số nhiều, ý tích cực: <b>vài</b> người bạn.'] },
          { t: '<b class="ph">1</b> Friends – [[how many]] do you need?<br>More than 50. · A few – three or four. · About fifteen. · A [[couple]] of really good friends.',
            h: ['Hỏi số lượng, “friends” đếm được.', '“A … of” = 2 người bạn.'] },
          { t: '<b class="ph">2</b> Sleep – [[how much]] do you need a night?<br>Nine hours. · Eight hours. · Seven hours. · Six hours.',
            h: 'Hỏi số lượng, “sleep” không đếm được.' },
          { t: '<b class="ph">3</b> Time alone, but not {{asleep}} – is it important to you?<br>Yes, I need [[a lot]] – about two hours a day.<br>I need [[a bit]] – about an hour a day.<br>No. I need very [[little]] – about half an hour a day, or less.',
            h: ['2 tiếng mỗi ngày → <b>nhiều</b> (đứng một mình, không có “of”).', '1 tiếng → <b>một chút</b> (đứng một mình, không có “of”).', '“very …” + ý tiêu cực: rất ít, gần như không cần.'] },
          { t: '<b class="ph">4</b> Chocolate – how much do you eat a day?<br>[[Too much]]! I must try to stop. · A bit, but not much. · I don’t eat [[any]].',
            h: ['Phải cố bỏ → ăn <b>quá nhiều</b> (chocolate không đếm được).', 'Câu phủ định: không ăn <b>chút nào</b>.'] },
        ] },

      /* Bài 8 (sách Ex 14 + 3 câu thêm từ bài nghe 2.4 = CD1 Track 09) */
      { id: '14', type: 'list', track: 'u2-ex14',
        title: 'Frank or Alison?',
        how: 'Listen to Frank and Alison talking about their answers to the questionnaire. Tap <b>Frank</b> or <b>Alison</b>.',
        examples: [ 'Who needs a lot of friends? → ((*Frank/Alison))' ],
        items: [
          { t: 'Who doesn’t need much sleep? → ((Frank/*Alison))', h: 'Nghe lại: ai ngủ khoảng 6–7 tiếng một đêm?' },
          { t: 'Who thinks fifteen friends is a good number? → ((*Frank/Alison))', h: 'Nghe lại câu trả lời cho Question 1.' },
          { t: 'Who needs a lot of time on his / her own every day? → ((Frank/*Alison))', h: 'Nghe lại: ai cần khoảng 2 tiếng mỗi ngày ở một mình?' },
          { t: 'Who sometimes sleeps for nine or ten hours at the weekend? → ((*Frank/Alison))', h: 'Nghe lại: ai nói “That isn’t enough for me!” về giấc ngủ?' },
          { t: 'Who eats some chocolate every day? → ((Frank/*Alison))', h: 'Nghe lại: ai nói “I do eat a bit every day”?' },
          { t: 'Who doesn’t eat any chocolate? → ((*Frank/Alison))', h: 'Nghe lại: ai nói không thích sô-cô-la?' },
        ] },
    ],
  },

  /* ===================== TUẦN 5 – Unit 27 (bị động hiện tại đơn + quá khứ đơn) ===================== */
  5: {
    code: 'Unit 27', title: 'Present and past simple passive',
    quest: true, // thử kiểu từng câu 1 màn (cô chọn 29/12)
    newWords: ['attach', 'deliver', 'customer', 'exist', 'invent', 'century'],
    // Ô Grammar: tóm tắt thật ngắn, ví dụ KHÔNG trùng với câu / cụm trong bài tập
    grammar: `
      <h4>1. Chủ động hay bị động?</h4>
      <ul>
        <li><b>Chủ động</b>: chủ ngữ <b>tự làm</b> việc đó: <i>My mum <b>cooks</b> dinner.</i></li>
        <li><b>Bị động</b>: chủ ngữ <b>được / bị</b> làm: <i>Dinner <b>is cooked</b> by my mum.</i></li>
        <li>Dùng bị động khi <b>không biết</b> hoặc <b>không cần nói</b> ai làm: <i>My phone <b>was repaired</b> last week.</i></li>
        <li>Muốn nói ai làm thì thêm <b>by + người / vật làm</b>: <i>This song was written <b>by a student</b>.</i></li>
      </ul>
      <h4>2. Công thức: be + V3 / V-ed</h4>
      <table>
        <tr><th></th><th>Hiện tại đơn</th><th>Quá khứ đơn</th></tr>
        <tr><td>(+)</td><td>am / is / are + V3<br><i>English <b>is spoken</b> here.</i></td><td>was / were + V3<br><i>The lights <b>were switched</b> off.</i></td></tr>
        <tr><td>(–)</td><td>am / is / are + not + V3<br><i>Phones <b>aren’t allowed</b>.</i></td><td>was / were + not + V3<br><i>The match <b>wasn’t shown</b> on TV.</i></td></tr>
        <tr><td>(?)</td><td>Am / Is / Are + S + V3?<br><i><b>Is</b> the room <b>locked</b> at night?</i></td><td>Was / Were + S + V3?<br><i>When <b>were</b> the rooms <b>painted</b>?</i></td></tr>
      </table>
      <ul>
        <li><b>first, often, usually, definitely…</b> đứng <b>giữa be và V3</b>: <i>This film was <b>first</b> shown in 2010.</i></li>
        <li>Động từ <b>không có tân ngữ</b> (happen, go, die…) <b>không</b> dùng bị động: <i>It <b>happened</b> last night.</i></li>
      </ul>`,
    ex: [
      /* Bài 1 (sách Ex 1) */
      { id: '1', type: 'list',
        title: 'Active or passive?',
        how: 'Is each sentence active or passive? Tap your answer.',
        examples: [ 'The tower was built in 1703. ((active/*passive))', 'They built the tower in 1703. ((*active/passive))' ],
        items: [
          { t: 'Where do people grow lemons? ((*active/passive))', h: 'Chủ ngữ là “people”: họ <b>tự làm</b> việc trồng.' },
          { t: 'Where are lemons grown? ((active/*passive))', h: 'Chủ ngữ là “lemons”: chanh có tự trồng được không? Để ý <b>be + V3</b>.' },
          { t: 'Two men stole the painting. ((*active/passive))', h: 'Ai lấy trộm? Người đó có đứng làm chủ ngữ không?' },
          { t: 'The painting was stolen. ((active/*passive))', h: 'Bức tranh tự làm, hay <b>bị</b> làm?' },
          { t: 'Class 4 is taught by Miss Brown. ((active/*passive))', h: 'Có <b>by + người làm</b> ở cuối câu.' },
          { t: 'Miss Brown teaches Class 4. ((*active/passive))', h: 'Chủ ngữ là người làm việc đó.' },
          { t: 'Who was it made by? ((active/*passive))', h: 'Tìm <b>be + V3</b> và <b>by</b>.' },
          { t: 'Who made it? ((*active/passive))', h: 'Trong câu có <b>be + V3</b> không?' },
        ] },

      /* Bài 2 (sách Ex 2) – kéo thả, KHÔNG có audio để nghe check */
      { id: '2', type: 'text', drag: true, img: 'u27-luggage.jpg',
        title: 'What happens to your luggage?',
        how: 'Look at the pictures and drag the verbs into the text (use each one once).',
        box: ['~is attached', 'are checked', 'is unloaded', 'is sorted', 'is collected', 'are loaded'],
        paras: [
          { t: 'What happens to your {{luggage}} when you travel by plane? Here’s how the system works.' },
          { t: 'A special {{tag}} <span class="exv">is attached</span> to every piece of luggage at Departures. All the bags and suitcases [[are checked]] by a machine. The luggage [[is sorted]] and {{load|loaded}} onto a {{cart}} for the flight. All the bags and suitcases for the flight [[are loaded]] onto the aeroplane.',
            h: ['Hình 1: nhân viên đang làm gì với túi? “bags and suitcases” là số nhiều.', 'Hình 2: vali được <b>phân loại</b> rồi mới chất lên xe. “luggage” không đếm được.', 'Hình 3: hành lý được đưa <b>lên</b> máy bay. Chủ ngữ số nhiều.'] },
          { t: 'The luggage [[is unloaded]] at Arrivals. It [[is collected]] from the {{carousel}} by the passengers.',
            h: ['Hình 4: máy bay đã tới, hành lý được đưa <b>xuống</b>.', 'Hình 5: hành khách <b>lấy</b> vali của mình.'] },
        ] },

      /* Bài 3 (sách Ex 4) */
      { id: '4', type: 'list',
        title: 'Present simple passive',
        how: 'Complete the sentences with the verb in brackets in the present simple passive.',
        examples: [ 'Yogurt [[is made]] from milk. (make)' ],
        items: [
          { t: 'The ice [[is broken]] into small pieces.', v: 'break', h: '“ice” không đếm được → is hay are? V3 của break là gì?' },
          { t: 'The apples [[are picked]] in the autumn.', v: 'pick', h: '“apples” số nhiều + V3.' },
          { t: 'The floors [[aren’t cleaned|are not cleaned]] every day.', v: 'not / clean', h: 'Phủ định: be + <b>not</b> + V3. “floors” số nhiều.' },
          { t: 'I [[’m not expected|am not expected]] to go to every meeting.', v: 'not / expect', h: 'Chủ ngữ “I” đi với be nào? Thêm <b>not</b> trước V3.' },
          { t: 'Martin [[is given|’s given]] a lot of homework.', v: 'give', h: 'Martin <b>được giao</b> bài. V3 của give là gì?' },
          { t: 'You [[are needed|’re needed]] downstairs.', v: 'need', h: '“You” đi với be nào? + V3.' },
          { t: 'The information [[isn’t kept|is not kept|’s not kept]] for ever.', v: 'not / keep', h: '“information” không đếm được. V3 của keep là gì?' },
          { t: 'All the exam results [[are seen]] by the head teacher.', v: 'see', h: '“results” số nhiều. V3 của see là gì?' },
        ] },

      /* Bài 4 (sách Ex 8) – chọn trong hội thoại, KHÔNG có audio để nghe check */
      { id: '8', type: 'list', conv: true,
        title: 'The old box',
        how: 'Tap the correct options to complete the conversation.',
        examples: [ '<b>Sam</b> What’s all that {{stuff}}?<br><b>Ted</b> I ((gave/*was given)) this old box …' ],
        items: [
          { t: '<b>Ted</b> … that ((*belonged/was belonged)) to my {{great-grandfather}}. He ((*was/was been)) a photographer.',
            h: ['“belong to” (thuộc về) không có tân ngữ → có dùng bị động được không?', 'Ông <b>là</b> một thợ chụp ảnh: chỉ cần động từ be ở quá khứ.'] },
          { t: '<b>Sam</b> Wow. What kind of photos ((*did he take/was he taken))?',
            h: 'Ông <b>tự chụp</b> ảnh hay bị chụp?' },
          { t: '<b>Ted</b> He was a {{journalist}}, so he ((often sent/*was often sent)) to different countries and he ((*took/was taken)) all kinds of photos.',
            h: ['Nhà báo <b>được cử</b> đi các nước.', 'Ông <b>tự chụp</b> ảnh.'] },
          { t: 'A lot of his {{professional}} photos ((sold/*were sold)) by one of my aunts last year, but this box ((kept/*was kept)) in the family because the pictures are more personal.',
            h: ['Có “by one of my aunts” → ảnh tự bán hay <b>được bán</b>?', 'Chiếc hộp <b>được giữ</b> lại.'] },
          { t: '<b>Sam</b> Oh, right.<br><b>Ted</b> Look at these photos. I’m pretty sure they ((took/*were taken)) in Japan.',
            h: '“they” = những tấm ảnh. Ảnh <b>được chụp</b>.' },
          { t: 'He ((*loved/was loved)) Japan, and he ((offered/*was offered)) a good job there, but he didn’t take it. I don’t know why.',
            h: ['Ông <b>yêu</b> nước Nhật (ông tự làm).', 'Người khác mời ông làm việc → ông <b>được mời</b>.'] },
        ] },

      /* Bài 5 (sách Ex 9) */
      { id: '9', type: 'list',
        title: 'Past simple: active or passive?',
        how: 'Complete the sentences with the verb in brackets in the past simple active or passive.',
        examples: [ 'Everyone [[was given]] a present. (give)', 'Charlie [[fell]] off his bike. (fall)' ],
        items: [
          { t: 'Linda and Amy [[were asked]] to leave by the teacher.', v: 'ask', h: '“by the teacher” → hai bạn <b>bị yêu cầu</b>. Chủ ngữ là 2 người.' },
          { t: 'That tower [[was first built]] 300 years ago.', v: 'first / build', h: 'Tòa tháp <b>được xây</b>. “first” đứng giữa be và V3.' },
          { t: 'We [[weren’t stopped|were not stopped]] by the police.', v: 'not / stop', h: '“by the police” → bị động, phủ định. “We” đi với was hay were?' },
          { t: 'I [[wasn’t told|was not told]] anything about it.', v: 'not / tell', h: 'Tôi <b>không được kể</b>. V3 của tell là gì?' },
          { t: 'Ted [[arrived]] 20 minutes ago.', v: 'arrive', h: 'Ted <b>tự đến</b>. “arrive” có tân ngữ không?' },
          { t: 'The bag [[was hidden]] behind the tree.', v: 'hide', h: 'Cái túi <b>bị giấu</b>. V3 của hide là gì?' },
          { t: 'These tables [[weren’t made|were not made]] here.', v: 'not / make', h: 'Bàn <b>không được làm</b> ở đây. Chủ ngữ số nhiều.' },
          { t: 'All the letters [[were definitely posted|definitely were posted]] a week ago.', v: 'definitely / post', h: 'Thư <b>được gửi</b>. “definitely” đứng giữa be và V3.' },
          { t: 'It [[wasn’t delivered|was not delivered]] yesterday.', v: 'not / deliver', h: 'Món hàng <b>không được giao</b>.' },
          { t: 'Computers [[didn’t exist|did not exist]] 200 years ago.', v: 'not / exist', h: '“exist” (tồn tại) không có tân ngữ → chủ động. Phủ định quá khứ đơn dùng trợ động từ nào?' },
        ] },

      /* Bài 6 (sách Ex 10) */
      { id: '10', type: 'list',
        title: 'Past simple passive questions',
        how: 'Use the words in brackets to write past simple passive questions.',
        examples: [ 'When and where [[were bicycles first ridden]]? (bicycles / first / ride)' ],
        items: [
          { t: 'In which {{decade}} [[were DVDs invented]]?', v: 'DVDs / invent', h: 'was / were + chủ ngữ + V3. “DVDs” số nhiều.' },
          { t: 'Where [[were violins first made]]?', v: 'violins / first / make', h: '“violins” số nhiều. “first” đứng ngay trước V3.' },
          { t: 'In which century [[was the first newspaper printed]]?', v: 'the first newspaper / print', h: 'Chủ ngữ số ít. print → V3?' },
          { t: 'Where [[was football first played]]?', v: 'football / first / play', h: '“football” số ít. “first” đứng ngay trước V3.' },
          { t: 'In which century [[was ice-cream first eaten|was ice cream first eaten]]?', v: 'ice-cream / first / eat', h: '“ice-cream” không đếm được. V3 của eat là gì?' },
          { t: 'Where [[was coffee first drunk]]?', v: 'coffee / first / drink', h: '“coffee” không đếm được. V3 của drink là gì (không phải drank)?' },
        ] },

      /* Bài 7 (sách Ex 13) */
      { id: '13', type: 'list',
        title: 'Same meaning',
        how: 'Complete the passive sentences so that they mean the same as the active sentences. Use <i>by</i>.',
        examples: [ 'A fashion designer designs a new line of clothes.<br>→ A new line of clothes [[is designed by a fashion designer]]' ],
        items: [
          { t: 'Factory workers make the new line of clothes.<br>→ The new line of clothes [[is made by factory workers|is made by the factory workers]]', h: 'Chủ ngữ là “the new line” (số ít): is + V3 + <b>by</b> + người làm.' },
          { t: '{{lorry|Lorry}} drivers {{transport}} the finished clothes to the shops.<br>→ The finished clothes [[are transported to the shops by lorry drivers|are transported by lorry drivers to the shops|are transported to the shops by the lorry drivers|are transported by the lorry drivers to the shops]]', h: '“clothes” số nhiều: are + V3 + <b>to the shops</b> + by + người làm.' },
          { t: 'Shop workers {{unpack}} the delivery.<br>→ The delivery [[is unpacked by shop workers|is unpacked by the shop workers]]', h: '“the delivery” số ít: is + V3 + by + người làm.' },
          { t: 'Customers buy the clothes.<br>→ The clothes [[are bought by customers|are bought by the customers]]', h: 'V3 của buy là gì?' },
          { t: 'The customers wear the clothes.<br>→ The clothes [[are worn by the customers|are worn by customers]]', h: 'V3 của wear là gì?' },
        ] },

      /* Bài 8 (sách Ex 17, bài nghe 27.3 = CD3 Track 23; đáp án theo bài nghe) */
      { id: '17', type: 'list', track: 'u27-ex17',
        title: 'World Knowledge Quiz',
        how: 'Listen to the answers to the quiz. Tap the correct answers.',
        examples: [ 'Where were the first Olympic Games held? ((Mexico/*Greece/France))' ],
        items: [
          { t: 'Where was chess first played? ((*India/Scotland/China))', h: 'Nghe lại câu về <b>chess</b>: tên nước đứng ngay sau “played in …”.' },
          { t: 'What is glass mostly made of? ((*silica/latex/oil))', h: 'Nghe lại câu về <b>glass</b>: từ đứng sau “made of …”.' },
          { t: 'When were denim jeans first worn? In … ((the 18th century/*the 19th century/the 20th century))', h: 'Nghe lại số thứ tự đứng trước “century”.' },
          { t: 'Where is Akan spoken? ((Kenya/*Ghana/Nigeria))', h: 'Nghe lại câu về ngôn ngữ châu Phi: “spoken in …”.' },
          { t: 'Where are most of the world’s oranges grown? ((*Brazil/the USA/Spain))', h: 'Nghe lại câu về <b>oranges</b>: “grown in …”.' },
          { t: 'Where is most of the world’s coffee produced? ((Colombia/Kenya/*Brazil))', h: 'Nghe lại: nước này <b>cũng</b> (also) đứng đầu về cà phê.' },
          { t: 'About how far above the Earth are {{shooting stars}} usually seen? ((10 km/*100 km/1,000 km))', h: 'Nghe lại con số đứng trước “kilometres above the Earth”.' },
          { t: 'In which century was the Rialto Bridge in Venice built? ((*the 16th/the 10th/the 19th))', h: 'Nghe lại: cầu được xây năm 15__.' },
          { t: 'Who were fireworks invented by? ((the British/the Australians/*the Chinese))', h: 'Nghe lại câu về <b>fireworks</b>: “invented by …”.' },
          { t: 'Where was the first {{skyscraper}} built? ((Japan/*the USA/Canada))', h: 'Nghe lại: thành phố được nhắc tới là Chicago.' },
        ] },
    ],
  },
};

/* =====================================================================
   NHIỆM VỤ TỪ VỰNG (?w=tuần&m=vocab) – sách English Vocabulary in Use Pre-intermediate
   Các bước: 1 đọc truyện + bấm từ vàng xem nghĩa + chép vở → 4 vòng game
   (Recognition · Meaning recall · Form recall · Context) → mở Flashcards ôn lại.
   Mỗi thẻ: k = khoá (dùng trong truyện {{k|chữ hiện}}), w = chữ hiện trên thẻ, say = chữ máy đọc,
     ipa, vi = nghĩa, en = định nghĩa dễ, ex = câu ví dụ (vòng nhớ nghĩa + flashcard),
     f = mẫu vòng gõ từ ({…} = phần em phải gõ; fa = cách viết khác được chấp nhận),
     c = câu vòng Context ([[đáp án|cách khác]], có thể kèm gợi ý trong ngoặc ở cuối).
   Câu ví dụ / câu Context KHÔNG trùng câu trong truyện.
   ===================================================================== */
const VOCAB_LESSONS = {
  1: {
    code: 'Unit 14', title: 'Growing up', book: 'English Vocabulary in Use Pre-intermediate',
    story: {
      title: 'Three generations, one house',
      paras: [
        'Hi, I’m Linh. I’m sixteen, so I’m {{in your teens|in my teens}}. I live in Da Nang with my parents and my grandmother. My aunt Mai is only {{in my early twenties|in her early twenties}}, so she feels more like a big sister than an aunt. She often brings her son Bao to our house. Bao is a {{toddler}}: he’s two, he can walk, but he falls over all the time!',
        'My parents are {{in their mid-fifties}}. Mum was {{nearly / almost|nearly}} forty when I was born. Dad says he feels {{middle-aged}} because his back hurts after football. Mum works in a hospital, and she wants to work for {{approximately / roughly|roughly}} ten more years before her {{retirement}}.',
        'My grandmother is {{in her late seventies}}. She is {{retired}} now, but she was a nurse for {{nearly / almost|almost}} forty years. She says life for {{the elderly}} can be lonely, so she is happy to live with us. My grandfather {{die|died}} when I was a baby. Grandma keeps his photo on the wall and says, ‘He’s {{dead ≠ alive|dead}}, but he’s still {{dead ≠ alive|alive}} in my stories.’',
        'Grandma had a very different {{childhood}}. She was {{bring up|brought up}} in a small village, and her parents were very {{strict}}. They didn’t {{allow sb to do sth|allow her to go}} to school after the age of twelve. {{at first|At first}} she was very sad, but she studied at home every night. {{in the end|In the end}}, she {{manage to do sth|managed to pass}} the nursing exam and moved to the city. There she met {{a 30-year-old man}} who worked at the hospital: my grandfather!',
        'Now it’s my turn. My parents are not as strict as Grandma’s parents. I’m {{be allowed to|allowed to}} go out with my friends at the weekend, and they {{let sb do sth|let me choose}} my own clothes. But I can’t {{stay out late}}. The bus home takes {{approximately / roughly|approximately}} forty minutes, so I have to leave the café by half past nine. When I complain, Grandma just laughs: ‘When I was your age, I was in bed by eight!’',
      ],
    },
    cards: [
      { k: 'toddler', w: 'toddler', ipa: '/ˈtɒdlə/', vi: 'trẻ mới biết đi (1–3 tuổi)', en: 'a young child (1–3) who is learning to walk',
        ex: 'The toddler held his mum’s hand and took a few steps.', f: '{toddler}',
        c: 'My cousin is two, so she’s a [[toddler]] – she has just learned to walk.' },
      { k: 'childhood', w: 'childhood', ipa: '/ˈtʃaɪldhʊd/', vi: 'thời thơ ấu', en: 'the time when you are a child',
        ex: 'I have lots of happy memories of my childhood.', f: '{childhood}',
        c: 'He spent his [[childhood]] in the countryside, so he loves nature.' },
      { k: 'in your teens', w: 'in your teens', ipa: '/ɪn jɔː tiːnz/', vi: 'ở tuổi thiếu niên (13–19 tuổi)', en: 'between 13 and 19 years old',
        ex: 'She started playing the guitar when she was in her teens.', f: 'in your {teens}', fa: ['in your teens', 'in my teens'],
        c: 'Most of my classmates are sixteen or seventeen – we’re all [[in our teens]].' },
      { k: 'middle-aged', w: 'middle-aged', ipa: '/ˌmɪdl ˈeɪdʒd/', vi: 'trung niên (khoảng 40–60 tuổi)', en: 'about 40 to 60 years old',
        ex: 'A middle-aged man was reading a newspaper on the bus.', f: '{middle-aged}',
        c: 'My uncle is 48. He’s [[middle-aged]], but he still plays football every week.' },
      { k: 'retirement', w: 'retirement', ipa: '/rɪˈtaɪəmənt/', vi: 'sự nghỉ hưu, thời kỳ nghỉ hưu', en: 'the time when you stop working because of your age',
        ex: 'After his retirement, my grandfather started growing vegetables.', f: '{retirement} (noun)',
        c: 'My aunt wants to travel around the world after her [[retirement]].' },
      { k: 'retired', w: 'retired', ipa: '/rɪˈtaɪəd/', vi: 'đã nghỉ hưu', en: 'not working any more because of your age',
        ex: 'My grandparents are retired, so they have lots of free time.', f: '{retired} (adjective)',
        c: 'Mr Lam doesn’t teach any more – he’s [[retired]] now.' },
      { k: 'the elderly', w: 'the elderly', ipa: '/ði ˈeldəli/', vi: 'người cao tuổi', en: 'old people',
        ex: 'The city has free buses for the elderly.', f: 'the {elderly}', fa: ['the elderly'],
        c: 'Our class visits a home for [[the elderly]] every Tet holiday.' },
      { k: 'in my early twenties', w: 'in my early twenties', ipa: '/ˈɜːli ˈtwentiz/', vi: 'khoảng 21–23 tuổi', en: 'about 21, 22 or 23 years old',
        ex: 'She moved to Hanoi when she was in her early twenties.', f: 'in my {early twenties}', fa: ['in my early twenties'],
        c: 'Lan is 22, so she’s [[in her early twenties]].' },
      { k: 'in their mid-fifties', w: 'in their mid-fifties', ipa: '/mɪd ˈfɪftiz/', vi: 'khoảng 54–56 tuổi', en: 'about 54, 55 or 56 years old',
        ex: 'The couple next door are in their mid-fifties.', f: 'in their {mid-fifties}', fa: ['in their mid-fifties'],
        c: 'Both of my parents are 55 – they’re [[in their mid-fifties]].' },
      { k: 'in her late seventies', w: 'in her late seventies', ipa: '/leɪt ˈsevntiz/', vi: 'khoảng 77–79 tuổi', en: 'about 77, 78 or 79 years old',
        ex: 'My great-aunt is in her late seventies, but she still cycles to the market.', f: 'in her {late seventies}', fa: ['in her late seventies'],
        c: 'Grandpa is 78, so he’s [[in his late seventies]].' },
      { k: 'nearly / almost', w: 'nearly = almost', say: 'nearly, almost', ipa: '/ˈnɪəli/ = /ˈɔːlməʊst/', vi: 'gần, gần như (chưa đến hẳn)', en: 'a little less than; not quite',
        ex: 'It’s nearly midnight – go to bed!', f: '{nearly} = almost', fa: ['almost'],
        c: 'Hurry up! The film starts at eight, and it’s [[nearly|almost]] eight o’clock now.' },
      { k: 'approximately / roughly', w: 'approximately = roughly', say: 'approximately, roughly', ipa: '/əˈprɒksɪmətli/ = /ˈrʌfli/', vi: 'khoảng, xấp xỉ', en: 'about; more or less (not exactly)',
        ex: 'The journey takes roughly three hours.', f: '{roughly} = approximately', fa: ['approximately'],
        c: 'There were [[approximately|roughly]] 200 people at the concert – maybe a few more.' },
      { k: 'a 30-year-old man', w: 'a 30-year-old man', say: 'a thirty-year-old man', ipa: '/ˈθɜːti jɪər əʊld/', vi: 'một người đàn ông 30 tuổi', en: 'a man who is 30 (year, NOT years)',
        ex: 'A 15-year-old girl won the singing competition.', f: 'a 30-{year-old} man', fa: ['a 30-year-old man', '30-year-old'],
        c: 'The winner was a [[16-year-old|sixteen-year-old]] student from Hue. (16)' },
      { k: 'dead ≠ alive', w: 'dead ≠ alive', say: 'dead, alive', ipa: '/ded/ ≠ /əˈlaɪv/', vi: 'đã chết ≠ còn sống', en: 'dead = not living; alive = living',
        ex: 'Are your great-grandparents still alive?', f: '{alive} (≠ dead)',
        c: '‘Is your great-grandfather still [[alive]]?’ ‘No, he died last year.’' },
      { k: 'die', w: 'die', ipa: '/daɪ/', vi: 'chết, qua đời (quá khứ: died)', en: 'to stop living (past: died)',
        ex: 'Many plants die in winter.', f: '{die} (verb)',
        c: 'My great-grandmother [[died]] in 2015, when I was five. (die)' },
      { k: 'bring up', w: 'bring up', ipa: '/brɪŋ ʌp/', vi: 'nuôi nấng, nuôi dạy (quá khứ: brought up)', en: 'to look after a child until he or she is an adult (past: brought up)',
        ex: 'She was brought up by her aunt in Hue.', f: '{bring up}',
        c: 'I was [[brought up]] by my grandparents because my parents worked abroad. (bring up)' },
      { k: 'strict', w: 'strict', ipa: '/strɪkt/', vi: 'nghiêm khắc', en: 'making people obey rules',
        ex: 'Our maths teacher is very strict – nobody talks in her class.', f: '{strict}',
        c: 'My parents are quite [[strict]]: I can’t use my phone after 9 p.m.' },
      { k: 'allow sb to do sth', w: 'allow sb to do sth', say: 'allow somebody to do something', ipa: '/əˈlaʊ/', vi: 'cho phép ai làm gì', en: 'to give somebody permission to do something',
        ex: 'Our teacher allows us to use dictionaries in class.', f: '{allow} sb to do sth',
        c: 'The museum doesn’t [[allow]] visitors to take photos.' },
      { k: 'in the end', w: 'in the end', ipa: '/ɪn ði end/', vi: 'cuối cùng (sau một thời gian dài / nhiều suy nghĩ)', en: 'finally, after a lot of time or thought',
        ex: 'We waited for an hour, and in the end the bus came.', f: '{in the end}',
        c: 'We couldn’t decide where to eat. [[In the end]], we ordered pizza at home.' },
      { k: 'at first', w: 'at first', ipa: '/ət ˈfɜːst/', vi: 'lúc đầu, ban đầu', en: 'at the beginning',
        ex: 'At first I didn’t like coffee, but now I love it.', f: '{at first}',
        c: '[[At first]] the new school was scary, but now I have lots of friends.' },
      { k: 'manage to do sth', w: 'manage to do sth', say: 'manage to do something', ipa: '/ˈmænɪdʒ/', vi: 'xoay xở làm được việc gì (dù khó)', en: 'to be able to do something difficult',
        ex: 'The test was hard, but I managed to finish it.', f: '{manage} to do sth',
        c: 'The exam was really difficult, but I [[managed]] to pass it. (manage)' },
      { k: 'be allowed to', w: 'be allowed to', ipa: '/bi əˈlaʊd tə/', vi: 'được phép (làm gì)', en: 'to have permission to do something',
        ex: 'Students are not allowed to use phones in the exam.', f: 'be {allowed} to', fa: ['be allowed to'],
        c: 'When I was ten, I [[wasn’t allowed|was not allowed]] to go to the park alone. (not)' },
      { k: 'let sb do sth', w: 'let sb do sth', say: 'let somebody do something', ipa: '/let/', vi: 'để cho ai làm gì (quá khứ: let)', en: 'to allow somebody to do something (no “to”)',
        ex: 'My mum lets me cook dinner on Sundays.', f: '{let} sb do sth',
        c: 'Dad [[lets]] me play video games for an hour after homework. (every day)' },
      { k: 'stay out late', w: 'stay out late', ipa: '/steɪ aʊt leɪt/', vi: 'đi chơi về muộn', en: 'not to come home until late at night',
        ex: 'My parents don’t like it when I stay out late on school nights.', f: '{stay out late}',
        c: 'It’s a school day tomorrow, so don’t [[stay out late]] tonight!' },
    ],
  },
  3: {
    code: 'Unit 11', title: 'Describing character', book: 'English Vocabulary in Use Pre-intermediate',
    // 2 bộ flashcards theo 2 buổi kiểm tra trên lớp (set: 1 | 2 trên mỗi thẻ)
    sets: ['Set 1 · Test 1', 'Set 2 · Test 2'],
    rounds: ['mean', 'pic', 'form', 'ctx'], img: 'u11',
    story: {
      title: 'Team Phoenix',
      paras: [
        'Our science-fair team had four very different {{character|characters}}. Vy is {{confident}}, {{positive}} and {{hard-working}}, and she’s {{reliable}} – we all {{trust}} her. Duc is {{generous}} and has a great {{sense of humour}}, but he’s {{unreliable}}: he forgot the poster paper twice, and he gets {{negative}} when things go wrong.',
        'Nam is {{serious}} and the most {{intelligent}} student in our class. He’s also very {{patient}}: he explained the maths to me five times. I’m the {{impatient}} one! Duc isn’t good at maths, but he’s {{clever}} in a different way.',
        'The night before the fair, I was {{nervous}} and Nam was {{anxious}}. Then Duc did something {{stupid}}: he knocked water all over our model! Vy stayed {{calm}}, and Duc – who is really {{creative}} – made a new model from old boxes. He’s a {{talented}} artist; he just hides his {{talent}}.',
        'At the fair, one judge was {{unpleasant}} and didn’t smile once, but the other was {{pleasant}} and {{kind}}. One team was {{dishonest}} – their parents built their robot. We were {{honest}} and told the judges everything. We came second!',
      ],
    },
    cards: [
      /* ---- Set 1 · Test 1 (15 từ) ---- */
      { set: 1, k: 'character', w: 'character', ipa: '/ˈkærəktə/', vi: 'tính cách', en: 'what you are like as a person',
        ex: 'You can learn a lot about someone’s character when they lose a game.', f: '{character} (noun)',
        c: 'Lan and her sister look the same, but they have very different [[characters|character]].' },
      { set: 1, k: 'positive', w: 'positive', ipa: '/ˈpɒzətɪv/', vi: 'lạc quan, tích cực', en: 'believing that good things will happen',
        ex: 'Try to stay positive – the test might be easier than you think.', f: '{positive}',
        c: 'Even when it rains on our trip, Hoa is [[positive]]: ‘Great, no sunburn today!’' },
      { set: 1, k: 'negative', w: 'negative', ipa: '/ˈneɡətɪv/', vi: 'tiêu cực, bi quan', en: 'thinking that bad things will happen',
        ex: 'Don’t be so negative! We still have time to finish.', f: '{negative}',
        c: 'My uncle is always [[negative]]: he thinks every new idea will fail.' },
      { set: 1, k: 'reliable', w: 'reliable', ipa: '/rɪˈlaɪəbl/', vi: 'đáng tin cậy', en: 'can be trusted to do what people expect',
        ex: 'Our bus driver is very reliable – he’s never late.', f: '{reliable}',
        c: 'I always ask Minh to bring the ball because he’s [[reliable]] – he never forgets.' },
      { set: 1, k: 'unreliable', w: 'unreliable', ipa: '/ˌʌnrɪˈlaɪəbl/', vi: 'không đáng tin cậy', en: 'often doesn’t do what he or she promised',
        ex: 'My old phone is so unreliable – it turns off by itself.', f: '{unreliable}',
        c: 'Don’t give Tuan the tickets. He’s really [[unreliable]] and he’ll lose them.' },
      { set: 1, k: 'confident', w: 'confident', ipa: '/ˈkɒnfɪdənt/', vi: 'tự tin', en: 'feeling sure about yourself and your abilities',
        ex: 'She felt confident before her speaking test.', f: '{confident}',
        c: 'After lots of practice, Mai felt [[confident]] enough to sing on stage.' },
      { set: 1, k: 'hard-working', w: 'hard-working', ipa: '/ˌhɑːd ˈwɜːkɪŋ/', vi: 'chăm chỉ', en: 'putting a lot of effort and time into your work',
        ex: 'The hard-working farmers start before sunrise.', f: '{hard-working}', fa: ['hardworking'],
        c: 'Linh studies every evening and at weekends – she’s very [[hard-working|hardworking]].' },
      { set: 1, k: 'sense of humour', w: 'sense of humour', ipa: '/sens əv ˈhjuːmə/', vi: 'khiếu hài hước', en: 'the ability to laugh and see when something is funny',
        ex: 'You need a sense of humour when your little brother draws on your homework.', f: 'sense of {humour}', fa: ['sense of humour', 'humor', 'sense of humor'],
        c: 'Bao makes everyone laugh. His [[sense of humour|sense of humor]] is brilliant.' },
      { set: 1, k: 'serious', w: 'serious', ipa: '/ˈsɪəriəs/', vi: 'nghiêm túc, ít nói ít cười', en: 'quiet and doesn’t laugh very much',
        ex: 'He looks serious, but he’s friendly when you talk to him.', f: '{serious}',
        c: 'Our new headteacher is very [[serious]] – I’ve never seen him smile.' },
      { set: 1, k: 'patient', w: 'patient', ipa: '/ˈpeɪʃnt/', vi: 'kiên nhẫn', en: 'able to stay calm and not get angry when things take a long time',
        ex: 'Be patient – the cake needs another ten minutes.', f: '{patient}',
        c: 'Grandma taught me to knit. She was very [[patient]], even when I made the same mistake again and again.' },
      { set: 1, k: 'impatient', w: 'impatient', ipa: '/ɪmˈpeɪʃnt/', vi: 'thiếu kiên nhẫn', en: 'easily annoyed when you have to wait',
        ex: 'The children got impatient during the long car journey.', f: '{impatient}',
        c: 'If a video doesn’t load in two seconds, my brother gets [[impatient]].' },
      { set: 1, k: 'generous', w: 'generous', ipa: '/ˈdʒenərəs/', vi: 'hào phóng, rộng rãi', en: 'happy to give more money or help than usual',
        ex: 'It was generous of you to share your lunch.', f: '{generous}',
        c: 'My aunt is so [[generous]] – she gave every child in the family a new bike.' },

      /* ---- Set 2 · Test 2 (16 từ) ---- */
      { set: 1, k: 'honest', w: 'honest', ipa: '/ˈɒnɪst/', vi: 'thật thà, trung thực', en: 'telling the truth',
        ex: 'Thank you for being honest with me.', f: '{honest}',
        c: 'The boy found a wallet and took it to the police. He was very [[honest]].' },
      { set: 1, k: 'dishonest', w: 'dishonest', ipa: '/dɪsˈɒnɪst/', vi: 'không trung thực', en: 'not honest; telling lies',
        ex: 'It’s dishonest to copy your friend’s homework.', f: '{dishonest}',
        c: 'The shop sold fake shoes as real ones. That was [[dishonest]].' },
      { set: 2, k: 'clever', w: 'clever', ipa: '/ˈklevə/', vi: 'thông minh, lanh lợi (nhanh trí)', en: 'able to learn and understand things quickly',
        ex: 'What a clever idea!', f: '{clever}', nd: ['intelligent'],
        c: 'My dog is very [[clever|intelligent]] – it can open the door by itself.' },
      { set: 2, k: 'intelligent', w: 'intelligent', ipa: '/ɪnˈtelɪdʒənt/', vi: 'thông minh, sáng dạ (học nhanh, hiểu nhanh)', en: 'able to learn and understand things quickly',
        ex: 'Dolphins are very intelligent animals.', f: '{intelligent}', nd: ['clever'],
        c: 'Khanh got 10 in every maths test this year. She’s really [[intelligent|clever]].' },
      { set: 2, k: 'stupid', w: 'stupid', ipa: '/ˈstjuːpɪd/', vi: 'ngốc nghếch, dại dột', en: 'not intelligent or sensible',
        ex: 'I felt stupid when I forgot my own phone number.', f: '{stupid}',
        c: 'It was [[stupid|silly]] of me to leave my bike outside without a lock.' },
      { set: 1, k: 'calm', w: 'calm', ipa: '/kɑːm/', vi: 'điềm tĩnh, bình tĩnh', en: 'relaxed and not worried or frightened',
        ex: 'Take a deep breath and try to stay calm.', f: '{calm}',
        c: 'When the fire alarm rang, our teacher stayed [[calm]] and led us outside.' },
      { set: 2, k: 'nervous', w: 'nervous', ipa: '/ˈnɜːvəs/', vi: 'hồi hộp, lo lắng (trước 1 việc sắp xảy ra)', en: 'worried and a bit afraid',
        ex: 'Are you nervous about your first day at the new school?', f: '{nervous}', nd: ['anxious'],
        c: 'Thao was [[nervous|anxious]] before her piano exam, but she played perfectly.' },
      { set: 2, k: 'anxious', w: 'anxious', ipa: '/ˈæŋkʃəs/', vi: 'lo âu, bồn chồn', en: 'worried, often for a long time',
        ex: 'Mum gets anxious when I come home late.', f: '{anxious}', nd: ['nervous'],
        c: 'The doctor’s results took a week, and the whole family was [[anxious|nervous]].' },
      { set: 2, k: 'kind', w: 'kind', ipa: '/kaɪnd/', vi: 'tốt bụng', en: 'wanting to help other people',
        ex: 'It was kind of you to carry my bags.', f: '{kind}',
        c: 'A [[kind]] old man helped me find my way when I was lost.' },
      { set: 2, k: 'pleasant', w: 'pleasant', ipa: '/ˈpleznt/', vi: 'dễ chịu, dễ mến', en: 'friendly and nice to talk to',
        ex: 'The new neighbours seem very pleasant.', f: '{pleasant}',
        c: 'The receptionist was very [[pleasant|friendly|nice]] and smiled at everyone.' },
      { set: 2, k: 'unpleasant', w: 'unpleasant', ipa: '/ʌnˈpleznt/', vi: 'khó ưa, khó chịu', en: 'not friendly or nice',
        ex: 'The waiter was quite unpleasant to us.', f: '{unpleasant}',
        c: 'The man shouted at the shop assistant for no reason. He was really [[unpleasant]].' },
      { set: 2, k: 'trust', w: 'trust', ipa: '/trʌst/', vi: 'tin, tin tưởng (động từ)', en: 'to be sure that someone is honest and will do the right thing',
        ex: 'I trust my best friend with all my secrets.', f: '{trust} (verb)',
        c: 'Don’t lend him money. I don’t [[trust]] him.' },
      { set: 2, k: 'creative', w: 'creative', ipa: '/kriˈeɪtɪv/', vi: 'sáng tạo', en: 'good at thinking of new ideas and using your imagination',
        ex: 'Our art teacher gives us creative projects every week.', f: '{creative}',
        c: 'Phuong turns old jeans into bags and hats. She’s so [[creative]]!' },
      { set: 2, k: 'talent', w: 'talent', ipa: '/ˈtælənt/', vi: 'tài năng (danh từ)', en: 'a natural ability to do something well',
        ex: 'Hai has a real talent for languages.', f: '{talent} (noun)', nd: ['talented'],
        c: 'Everyone has a [[talent]] – mine is cooking.' },
      { set: 2, k: 'talented', w: 'talented', ipa: '/ˈtæləntɪd/', vi: 'có tài (tính từ)', en: 'having a natural ability to do something well',
        ex: 'She’s a talented dancer.', f: '{talented} (adjective)', nd: ['talent'],
        c: 'Ten-year-old Tuan can draw like an adult. He’s really [[talented]].' },
    ],
  },
  4: {
    code: 'Unit 12', title: 'Feelings', book: 'English Vocabulary in Use Pre-intermediate',
    // 2 bộ flashcards theo 2 buổi kiểm tra trên lớp (set: 1 | 2 trên mỗi thẻ)
    sets: ['Set 1 · Test 1', 'Set 2 · Test 2'],
    rounds: ['mean', 'pic', 'form', 'ctx'], img: 'u12',
    story: {
      title: 'The Talent Show',
      paras: [
        'The week before our school talent show, everyone’s {{emotion|emotions}} were all over the place. Minh is a very {{emotional}} boy – he cried at the first practice. Lan felt {{hopeful}} because she had practised her song for weeks, but she also felt some {{anxiety}} about singing in front of 500 people. Huy still didn’t know what to play. He was totally {{confused}}, and his {{confusion}} made the rest of us nervous too.',
        'On the night, the hall was full of {{curious}} parents. My little brother’s {{curiosity}} got him into trouble: he went backstage and knocked over a light! Lan sang beautifully, and her mum’s face was full of {{pride}}. Lan was so {{proud}} that she couldn’t stop smiling. Huy was a bit {{jealous}} – he wanted that big round of applause too – but he hid his {{jealousy}} and clapped loudly.',
        'Then the results came. We didn’t win, and Minh was really {{disappointed}}. First he was {{upset}}, then he was completely {{miserable}}. “Your {{mood|moods}} change so fast!” Lan laughed. She tried to make him {{cheerful}} again, but his {{disappointment}} was too big. Our teacher told us that losing can {{affect}} us, but it shouldn’t make us {{depressed}}.',
        'Now we’re planning for next year. Music {{have an effect on|has a huge effect on}} all of us: when Huy plays the drums, we feel {{energetic}}, and when he’s angry, he puts his {{anger}} into the drums instead of shouting. Lan is busy – she has to {{care for}} her grandma after school, and she sometimes {{suffer from|suffers from}} {{stress}}. But we’ll use our {{imagination}} and create something amazing together.',
      ],
    },
    cards: [
      /* ---- Set 1 · Test 1 (15 từ – phần A) ---- */
      { set: 1, k: 'emotion', w: 'emotion', ipa: '/ɪˈməʊʃn/', vi: 'cảm xúc (danh từ)', en: 'a strong feeling such as love, anger or fear',
        ex: 'Music can bring out strong emotions.', f: '{emotion} (noun)', nd: ['emotional'],
        c: 'Ngoc hides her [[emotions|emotion|feelings]] well – you never know when she is sad.' },
      { set: 1, k: 'emotional', w: 'emotional', ipa: '/ɪˈməʊʃənl/', vi: 'dễ xúc động, hay bộc lộ cảm xúc', en: 'showing your feelings easily',
        ex: 'My dad always gets emotional at weddings.', f: '{emotional} (adjective)', nd: ['emotion'],
        c: 'Grandma cries every time we leave her house. She’s a very [[emotional]] person.' },
      { set: 1, k: 'proud', w: 'proud', ipa: '/praʊd/', vi: 'tự hào', en: 'feeling good because you or someone close to you did something well',
        ex: 'I’m proud of my little sister for learning to swim.', f: '{proud} (adjective)', nd: ['pride'],
        c: 'Khoa finished his first 10 km run and felt really [[proud]] of himself.' },
      { set: 1, k: 'pride', w: 'pride', ipa: '/praɪd/', vi: 'niềm tự hào (danh từ)', en: 'the good feeling you have when you or someone close to you does something well',
        ex: 'He showed us his new drawings with pride.', f: '{pride} (noun)', nd: ['proud'],
        c: 'Dad’s eyes were full of [[pride]] when I scored the winning goal.' },
      { set: 1, k: 'disappointed', w: 'disappointed', ipa: '/ˌdɪsəˈpɔɪntɪd/', vi: 'thất vọng', en: 'unhappy because something was not as good as you hoped',
        ex: 'We were disappointed that the concert was cancelled.', f: '{disappointed} (adjective)', nd: ['disappointment', 'upset'],
        c: 'Tuan studied all week, so he was [[disappointed|upset]] when he got only 5 in the test.' },
      { set: 1, k: 'disappointment', w: 'disappointment', ipa: '/ˌdɪsəˈpɔɪntmənt/', vi: 'sự thất vọng (danh từ)', en: 'the feeling you have when something is not as good as you hoped',
        ex: 'To our disappointment, it rained all weekend.', f: '{disappointment} (noun)', nd: ['disappointed'],
        c: 'The film was boring – a big [[disappointment]] after all the great reviews.' },
      { set: 1, k: 'confused', w: 'confused', ipa: '/kənˈfjuːzd/', vi: 'bối rối, không hiểu', en: 'not able to think clearly or understand something',
        ex: 'The instructions were so long that I got confused.', f: '{confused} (adjective)', nd: ['confusion'],
        c: 'I’m [[confused]] – is the party on Saturday or on Sunday?' },
      { set: 1, k: 'confusion', w: 'confusion', ipa: '/kənˈfjuːʒn/', vi: 'sự bối rối, sự nhầm lẫn (danh từ)', en: 'a situation in which people don’t understand what is happening',
        ex: 'There was some confusion about the time of the meeting.', f: '{confusion} (noun)', nd: ['confused'],
        c: 'Two students in our class have the same name, which causes a lot of [[confusion]].' },
      { set: 1, k: 'hopeful', w: 'hopeful', ipa: '/ˈhəʊpfl/', vi: 'đầy hy vọng', en: 'feeling positive about a future situation',
        ex: 'The doctors are hopeful that she’ll get better soon.', f: '{hopeful}',
        c: 'We lost today, but we’re [[hopeful]] that we’ll win the next match.' },
      { set: 1, k: 'curious', w: 'curious', ipa: '/ˈkjʊəriəs/', vi: 'tò mò, muốn biết', en: 'wanting to know or learn about something',
        ex: 'Cats are very curious animals.', f: '{curious} (adjective)', nd: ['curiosity'],
        c: 'I heard a strange noise in the kitchen and I was [[curious]], so I went to look.' },
      { set: 1, k: 'curiosity', w: 'curiosity', ipa: '/ˌkjʊəriˈɒsəti/', vi: 'sự tò mò (danh từ)', en: 'the feeling of wanting to know or learn about something',
        ex: 'Out of curiosity, I opened the old box in the garage.', f: '{curiosity} (noun)', nd: ['curious'],
        c: 'Small children are full of [[curiosity]] – they ask “Why?” a hundred times a day.' },
      { set: 1, k: 'jealous', w: 'jealous', ipa: '/ˈdʒeləs/', vi: 'ghen, ghen tị', en: 'unhappy and angry because someone has something you want, or someone you love seems interested in another person',
        ex: 'My friend was jealous of my new phone.', f: '{jealous} (adjective)', nd: ['jealousy'],
        c: 'Nam gets [[jealous]] when his girlfriend talks to other boys.' },
      { set: 1, k: 'jealousy', w: 'jealousy', ipa: '/ˈdʒeləsi/', vi: 'sự ghen tị (danh từ)', en: 'the feeling of being jealous',
        ex: 'Jealousy can destroy a friendship.', f: '{jealousy} (noun)', nd: ['jealous'],
        c: 'She couldn’t hide her [[jealousy]] when her sister got the bigger bedroom.' },
      { set: 1, k: 'upset', w: 'upset', ipa: '/ʌpˈset/', vi: 'buồn, buồn bực (vì chuyện không hay vừa xảy ra)', en: 'unhappy because something unpleasant has happened',
        ex: 'Don’t be upset – it was only a game.', f: '{upset}', nd: ['miserable', 'depressed', 'disappointed'],
        c: 'Linh was very [[upset]] when someone broke her new glasses.' },
      { set: 1, k: 'anxiety', w: 'anxiety', ipa: '/æŋˈzaɪəti/', vi: 'sự lo âu (danh từ)', en: 'a feeling of worry',
        ex: 'Breathing slowly can help with anxiety.', f: '{anxiety} (noun)', nd: ['stress'],
        c: 'The night before my exam results, I couldn’t sleep because of [[anxiety|worry|stress]].' },

      /* ---- Set 2 · Test 2 (12 từ – phần B + C) ---- */
      { set: 2, k: 'cheerful', w: 'cheerful', ipa: '/ˈtʃɪəfl/', vi: 'vui vẻ, phấn khởi', en: 'happy, and showing it',
        ex: 'Our neighbour always sounds cheerful in the morning.', f: '{cheerful}',
        c: 'Even on Monday mornings, our English teacher is [[cheerful]] and full of smiles.' },
      { set: 2, k: 'miserable', w: 'miserable', ipa: '/ˈmɪzrəbl/', vi: 'khổ sở, rất buồn', en: 'very unhappy',
        ex: 'I felt miserable when I had the flu.', f: '{miserable}', nd: ['upset', 'depressed'],
        c: 'It rained every day of our beach holiday, and we were all [[miserable|upset|disappointed]].' },
      { set: 2, k: 'depressed', w: 'depressed', ipa: '/dɪˈprest/', vi: 'chán nản, trầm uất (buồn lâu, mất hy vọng)', en: 'unhappy, often for a long time, and without hope for the future',
        ex: 'He felt depressed for months after losing his job.', f: '{depressed}', nd: ['upset', 'miserable'],
        c: 'After his old dog died, Grandpa was [[depressed|miserable]] for a long time.' },
      { set: 2, k: 'mood', w: 'mood', ipa: '/muːd/', vi: 'tâm trạng', en: 'the way you feel at a particular time',
        ex: 'I’m in a great mood today!', f: '{mood}',
        c: 'Don’t ask Dad anything before his coffee – he’s in a bad [[mood]].' },
      { set: 2, k: 'affect', w: 'affect', ipa: '/əˈfekt/', vi: 'ảnh hưởng đến (động từ)', en: 'to change how someone or something feels or is',
        ex: 'The noise from the street affects my sleep.', f: '{affect} (verb)', nd: ['have an effect on'],
        c: 'Playing games until 2 am can [[affect|have an effect on]] your school work.' },
      { set: 2, k: 'have an effect on', w: 'have an effect on', ipa: '/hæv ən ɪˈfekt ɒn/', vi: 'có ảnh hưởng đến', en: 'to change someone or something',
        ex: 'Too much sugar has an effect on children’s energy.', f: 'have an {effect} on', nd: ['affect'],
        c: 'Social media can have a big [[effect]] on how teenagers feel about themselves.' },
      { set: 2, k: 'energetic', w: 'energetic', ipa: '/ˌenəˈdʒetɪk/', vi: 'tràn đầy năng lượng', en: 'wanting to be busy and do a lot of things',
        ex: 'Young children are so energetic!', f: '{energetic}',
        c: 'After a good night’s sleep, I feel [[energetic]] and ready for football.' },
      { set: 2, k: 'anger', w: 'anger', ipa: '/ˈæŋɡə/', vi: 'sự tức giận (danh từ)', en: 'a strong feeling of being angry',
        ex: 'He couldn’t control his anger.', f: '{anger} (noun)',
        c: 'When she saw her broken phone, her face went red with [[anger]].' },
      { set: 2, k: 'care for', w: 'care for', ipa: '/ˈkeə fɔː/', vi: 'chăm sóc', en: 'to look after someone, especially someone young, old or ill',
        ex: 'Nurses care for patients in hospital.', f: '{care} for',
        c: 'After school, Hoa helps her mum [[care for|look after|take care of]] her baby brother.' },
      { set: 2, k: 'stress', w: 'stress', ipa: '/stres/', vi: 'sự căng thẳng (danh từ)', en: 'worry caused by difficult situations, such as problems at work',
        ex: 'Exams can cause a lot of stress.', f: '{stress} (noun)', nd: ['anxiety'],
        c: 'My sister has been under a lot of [[stress]] since she started her new job.' },
      { set: 2, k: 'suffer from', w: 'suffer from', ipa: '/ˈsʌfə frɒm/', vi: 'bị, mắc (bệnh, vấn đề)', en: 'to have an illness or a problem',
        ex: 'Many people suffer from headaches.', f: '{suffer} from',
        c: 'My cousin [[suffers from]] asthma, so he can’t run very far.' },
      { set: 2, k: 'imagination', w: 'imagination', ipa: '/ɪˌmædʒɪˈneɪʃn/', vi: 'trí tưởng tượng', en: 'the ability to make pictures and ideas in your mind',
        ex: 'Reading stories is good for your imagination.', f: '{imagination}',
        c: 'There’s no monster under your bed – it’s just your [[imagination]]!' },
    ],
  },
  5: {
    code: 'Unit 89', title: 'Adjectives', book: 'English Vocabulary in Use Pre-intermediate',
    // 2 bộ flashcards theo 2 buổi kiểm tra trên lớp (set: 1 | 2 trên mỗi thẻ)
    sets: ['Set 1 · Test 1', 'Set 2 · Test 2'],
    rounds: ['mean', 'pic', 'form', 'ctx'], img: 'u89',
    story: {
      title: 'Our Trip to Da Lat',
      paras: [
        'Our class trip to Da Lat started with an {{awful}} bus ride. The road was full of bends, the film on the bus was {{boring}}, and after three hours everyone was {{bored}} and hungry. The weather was {{depressing}} too: rain, rain and more rain. Our driver’s map was so {{confusing}} that he got lost twice. Even our teacher looked {{annoyed}}!',
        'When we finally arrived, we were {{shocked}}. On the website, the hotel looked {{huge}}. In fact, it was {{tiny}}, and there was a {{dreadful}} smell in the bathroom. It was really {{disappointing}}. Then Khoa tried to carry four suitcases upstairs, fell over and broke a flowerpot. He was so {{embarrassed}} that he hid behind the door. And an {{annoying}} dog barked outside all night!',
        'The next morning, everything changed. The sky was blue, and we set off up a mountain. It was a {{tiring}} walk, and warm coats were {{essential}} because of the cold wind. But the view from the top was {{marvellous}}! Then we crossed a glass bridge over an {{enormous}} valley – the most {{terrifying}} ten minutes of my life. Nhi hates high places, but she walked across without stopping. We were {{amazed}}!',
        'That evening, a local farmer cooked us a {{delicious}} dinner and told us {{fascinating}} stories about the old days. Khoa sang a love song to our teacher in front of everyone. It was a bit {{embarrassing}}, but she was {{delighted}}! At bedtime we were {{exhausted}}, but nobody wanted to go home. The hotel was bad, but the farmer’s family were {{wonderful}} and the mountain was {{amazing}}. In the end, it was a {{terrific}} trip!',
      ],
    },
    cards: [
      /* ---- Set 1 · Test 1 (15 từ – phần A: tính từ mức độ mạnh, đi với absolutely / really, KHÔNG đi với very) ---- */
      { set: 1, k: 'marvellous', w: 'marvellous', ipa: '/ˈmɑːvələs/', vi: 'tuyệt vời (= very good)', en: 'very good',
        ex: 'We had marvellous weather all week.', f: '{marvellous} (= very good)', fa: ['marvelous'], nd: ['terrific', 'wonderful', 'amazing', 'fascinating'],
        c: 'You can see the whole city from the 60th floor. It’s absolutely [[marvellous|marvelous]]! (starts with “m”)' },
      { set: 1, k: 'terrific', w: 'terrific', ipa: '/təˈrɪfɪk/', vi: 'tuyệt vời, rất hay (= very good)', en: 'very good',
        ex: 'That’s a terrific idea!', f: '{terrific} (= very good)', nd: ['marvellous', 'wonderful', 'amazing', 'terrifying', 'fascinating'],
        c: 'The band played all my favourite songs. They were [[terrific]]! (starts with “t”)' },
      { set: 1, k: 'wonderful', w: 'wonderful', ipa: '/ˈwʌndəfl/', vi: 'tuyệt vời, tuyệt diệu (= very good)', en: 'very good',
        ex: 'My grandparents have a wonderful garden.', f: '{wonderful} (= very good)', nd: ['marvellous', 'terrific', 'amazing', 'fascinating'],
        c: 'Thank you for the [[wonderful]] present! It’s just what I wanted. (starts with “w”)' },
      { set: 1, k: 'amazing', w: 'amazing', ipa: '/əˈmeɪzɪŋ/', vi: 'tuyệt vời, đáng kinh ngạc', en: 'very good, or very surprising',
        ex: 'He’s only six, but he’s an amazing swimmer.', f: '{amazing} (= very good / very surprising)', nd: ['marvellous', 'terrific', 'wonderful', 'amazed', 'fascinating'],
        c: 'My uncle can remember 200 phone numbers. He has an [[amazing]] memory! (starts with “a”)' },
      { set: 1, k: 'awful', w: 'awful', ipa: '/ˈɔːfl/', vi: 'tồi tệ, kinh khủng (= very bad)', en: 'very bad',
        ex: 'This medicine tastes awful.', f: '{awful} (= very bad)', nd: ['dreadful', 'disappointing', 'depressing'],
        c: 'Don’t drink that milk – it’s two weeks old and it tastes [[awful]]! (starts with “a”)' },
      { set: 1, k: 'dreadful', w: 'dreadful', ipa: '/ˈdredfl/', vi: 'tồi tệ, kinh khủng (= very bad)', en: 'very bad',
        ex: 'I had a dreadful headache yesterday.', f: '{dreadful} (= very bad)', nd: ['awful', 'disappointing', 'depressing'],
        c: 'Our team lost 9–0. It was a [[dreadful]] match! (starts with “d”)' },
      { set: 1, k: 'delighted', w: 'delighted', ipa: '/dɪˈlaɪtɪd/', vi: 'rất vui, rất hài lòng (= very pleased)', en: 'very pleased',
        ex: 'We’re delighted that you can come to the party.', f: '{delighted} (= very pleased)',
        c: 'My parents were [[delighted]] when I won the English competition. (starts with “d”)' },
      { set: 1, k: 'tiny', w: 'tiny', ipa: '/ˈtaɪni/', vi: 'rất nhỏ, bé xíu (= very small)', en: 'very small',
        ex: 'The baby has tiny hands.', f: '{tiny} (= very small)',
        c: 'Ants are [[tiny]], but they can carry things much bigger than themselves.' },
      { set: 1, k: 'huge', w: 'huge', ipa: '/hjuːdʒ/', vi: 'rất to, khổng lồ (= very big)', en: 'very big',
        ex: 'They live in a huge house near the sea.', f: '{huge} (= very big)', nd: ['enormous'],
        c: 'The stadium is [[huge]] – 80,000 people can sit in it. (starts with “h”)' },
      { set: 1, k: 'enormous', w: 'enormous', ipa: '/ɪˈnɔːməs/', vi: 'rất to, khổng lồ (= very big)', en: 'very big',
        ex: 'An enormous dog ran towards us.', f: '{enormous} (= very big)', nd: ['huge'],
        c: 'Blue whales are [[enormous]] – some are 30 metres long. (starts with “e”)' },
      { set: 1, k: 'fascinating', w: 'fascinating', ipa: '/ˈfæsɪneɪtɪŋ/', vi: 'cực kỳ thú vị, lôi cuốn (= very interesting)', en: 'very interesting',
        ex: 'I read a fascinating book about space.', f: '{fascinating} (= very interesting)', nd: ['amazing', 'marvellous', 'terrific', 'wonderful'],
        c: 'The programme about life under the sea was [[fascinating]] – I learned so much! (starts with “f”)' },
      { set: 1, k: 'exhausted', w: 'exhausted', ipa: '/ɪɡˈzɔːstɪd/', vi: 'kiệt sức, mệt lử (= very tired)', en: 'very tired',
        ex: 'After the marathon, the runners were exhausted.', f: '{exhausted} (= very tired)', nd: ['tiring', 'bored', 'boring'],
        c: 'Mum worked from 6 am to 10 pm today. She’s [[exhausted]].' },
      { set: 1, k: 'terrifying', w: 'terrifying', ipa: '/ˈterɪfaɪɪŋ/', vi: 'đáng sợ, kinh hoàng (= very frightening)', en: 'very frightening',
        ex: 'The storm at sea was terrifying.', f: '{terrifying} (= very frightening)', nd: ['terrific', 'shocked'],
        c: 'We met a big snake in the forest. It was [[terrifying]]! (starts with “t”)' },
      { set: 1, k: 'essential', w: 'essential', ipa: '/ɪˈsenʃl/', vi: 'cần thiết, thiết yếu (= very important)', en: 'very important and necessary',
        ex: 'Water is essential for life.', f: '{essential} (= very important and necessary)',
        c: 'If you ride a motorbike, a helmet is [[essential]]. (starts with “e”)' },
      { set: 1, k: 'delicious', w: 'delicious', ipa: '/dɪˈlɪʃəs/', vi: 'rất ngon (đồ ăn, thức uống)', en: 'very good (for food and drink)',
        ex: 'These mangoes are delicious.', f: '{delicious} (food)',
        c: 'Grandma’s spring rolls are [[delicious]]! Can I have some more?' },

      /* ---- Set 2 · Test 2 (12 từ – phần B: -ing tả người / vật / sự việc, -ed tả cảm giác) ---- */
      { set: 2, k: 'bored', w: 'bored', ipa: '/bɔːd/', vi: '(người) thấy chán', en: 'feeling unhappy because something is not interesting or you have nothing to do',
        ex: 'I was bored, so I went for a walk.', f: '{bored} (how a person feels)', nd: ['boring', 'exhausted'],
        c: 'There’s nothing to do here. I’m [[bored]]! (bore)' },
      { set: 2, k: 'boring', w: 'boring', ipa: '/ˈbɔːrɪŋ/', vi: '(việc, vật) nhàm chán', en: 'not interesting',
        ex: 'Waiting at the airport is so boring.', f: '{boring} (a thing or situation)', nd: ['bored'],
        c: 'The match was so [[boring]] that I fell asleep. (bore)' },
      { set: 2, k: 'depressing', w: 'depressing', ipa: '/dɪˈpresɪŋ/', vi: 'làm người ta buồn chán, ảm đạm', en: 'making you feel sad and without hope',
        ex: 'The news was so depressing that I turned off the TV.', f: '{depressing} (a thing or situation)', nd: ['dreadful', 'awful', 'disappointing'],
        c: 'The end of the film is very [[depressing]] – everybody dies. (depress)' },
      { set: 2, k: 'tiring', w: 'tiring', ipa: '/ˈtaɪərɪŋ/', vi: '(việc) làm mệt mỏi', en: 'making you feel tired',
        ex: 'Looking after small children is tiring.', f: '{tiring} (a thing or situation)', nd: ['exhausted'],
        c: 'Standing up all day at work is very [[tiring]]. (tire)' },
      { set: 2, k: 'amazed', w: 'amazed', ipa: '/əˈmeɪzd/', vi: '(người) rất ngạc nhiên, kinh ngạc', en: 'very surprised',
        ex: 'I was amazed at how much he had grown.', f: '{amazed} (how a person feels)', nd: ['amazing', 'shocked'],
        c: 'I was [[amazed]] when my lazy brother cleaned the whole house. (amaze)' },
      { set: 2, k: 'disappointing', w: 'disappointing', ipa: '/ˌdɪsəˈpɔɪntɪŋ/', vi: 'đáng thất vọng, không như mong đợi', en: 'not as good as you expected',
        ex: 'The second film was disappointing.', f: '{disappointing} (a thing or situation)', nd: ['awful', 'dreadful', 'depressing'],
        c: 'He worked hard, but his test results were [[disappointing]]. (disappoint)' },
      { set: 2, k: 'annoyed', w: 'annoyed', ipa: '/əˈnɔɪd/', vi: '(người) bực mình', en: 'a little angry',
        ex: 'Mum gets annoyed when I leave my shoes on the stairs.', f: '{annoyed} (how a person feels)', nd: ['annoying'],
        c: 'Dad was [[annoyed]] because I forgot to call him. (annoy)' },
      { set: 2, k: 'annoying', w: 'annoying', ipa: '/əˈnɔɪɪŋ/', vi: '(việc, người) gây bực mình, phiền phức', en: 'making you feel a little angry',
        ex: 'My phone keeps making an annoying noise.', f: '{annoying} (a person, thing or situation)', nd: ['annoyed'],
        c: 'My sister always takes my clothes without asking. It’s so [[annoying]]! (annoy)' },
      { set: 2, k: 'embarrassed', w: 'embarrassed', ipa: '/ɪmˈbærəst/', vi: '(người) xấu hổ, ngượng', en: 'feeling a bit stupid because of something you said or did',
        ex: 'I was embarrassed when I called my teacher “Mum”.', f: '{embarrassed} (how a person feels)', nd: ['embarrassing'],
        c: 'I forgot her name, and I felt really [[embarrassed]]. (embarrass)' },
      { set: 2, k: 'embarrassing', w: 'embarrassing', ipa: '/ɪmˈbærəsɪŋ/', vi: '(việc) gây xấu hổ, làm ngượng', en: 'making you feel shy or a bit stupid',
        ex: 'Dad’s dancing at my party was embarrassing.', f: '{embarrassing} (a thing or situation)', nd: ['embarrassed'],
        c: 'My phone rang during the exam. It was so [[embarrassing]]! (embarrass)' },
      { set: 2, k: 'confusing', w: 'confusing', ipa: '/kənˈfjuːzɪŋ/', vi: 'khó hiểu, gây rối', en: 'difficult to understand',
        ex: 'The rules of this game are confusing.', f: '{confusing} (a thing or situation)',
        c: 'All these buttons look the same. This machine is very [[confusing]]. (confuse)' },
      { set: 2, k: 'shocked', w: 'shocked', ipa: '/ʃɒkt/', vi: '(người) bị sốc, sửng sốt (vì chuyện không hay)', en: 'very surprised in an unpleasant way',
        ex: 'Everyone was shocked by the accident.', f: '{shocked} (how a person feels)', nd: ['amazed', 'terrifying'],
        c: 'We were [[shocked]] when we heard that our school was on fire. (shock)' },
    ],
  },
};
// thẻ từ vựng → VOCAB (để tô vàng trong truyện và bấm xem nghĩa)
Object.values(VOCAB_LESSONS).forEach(V => V.cards.forEach(c => { VOCAB[c.k] = { w: c.say || c.w, ipa: c.ipa, vi: c.vi }; }));

// Tuần đang mở = số lớn nhất giữa OPEN_WEEK_SET và các mục OPEN_DATES đã tới ngày (giờ VN) + đã có bài
// Tài khoản tester (thedukeofgamers) luôn thấy MỌI tuần đã có bài, kể cả tuần chưa tới ngày mở. Học sinh khác không đổi.
const TESTERS_OPEN_ALL = ['thedukeofgamers'];
const IS_TESTER = (() => { try { return ['yumi-auth-pet', 'yumi-auth'].some(k => { const a = JSON.parse(localStorage.getItem(k) || 'null'); return !!(a && a.me && TESTERS_OPEN_ALL.includes(String(a.me.user || '').toLowerCase())); }); } catch (e) { return false; } })();
const OPEN_WEEK = IS_TESTER ? Math.max(OPEN_WEEK_SET, ...Object.keys(LESSONS).map(Number).filter(n => n > 0)) : Object.keys(OPEN_DATES).reduce((w, k) => (+k > w && LESSONS[k] && Date.parse(OPEN_DATES[k] + 'T00:00:00+07:00') <= Date.now() ? +k : w), OPEN_WEEK_SET);
