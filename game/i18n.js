'use strict';
// 画面の言葉（クメール語・英語・日本語）。クメール語は 校閲済みの文だけを置く。{ } は数字や名前が入る所
const TXT = {
  km: {
    near: 'ជិតដល់ហើយ! {n}m ទៀតដល់សសរពន្លឺ', arrive: 'ដល់ហើយ!', how_t: 'វិធីលេង មានតែ 3 យ៉ាងប៉ុណ្ណោះ', how1: 'បត់ដោយមេដៃឆ្វេង។ Samurai Bike រត់ទៅមុខដោយស្វ័យប្រវត្តិ', how2: 'ទៅតាមព្រួញពណ៌លឿង។ ចូលក្នុងសសរពន្លឺ គឺដល់ហើយ', how3: 'ជូតឡានដោយម្រាមដៃ ឱ្យភ្លឺស្អាត', how_ok: 'យល់ហើយ! តោះទៅ', pause: 'ផ្អាក', resume: 'លេងបន្ត', restart: 'ចាប់ផ្ដើមពីដើមវិញ', menu: 'ត្រឡប់ទៅម៉ឺនុយ',
    quiz_h: 'គន្លឹះថែឡានខ្លីៗ',
    quiz_ok: 'ត្រឹមត្រូវ!',
    quiz_no: 'ជិតត្រូវហើយ!',
    quiz_b: 'ឡានបន្ទាប់ របារថាមពលពេញពាក់កណ្ដាលស្រាប់!',
    q1: 'ជូតឡាន គួរចាប់ផ្ដើមពីណា?|ពីដំបូលចុះក្រោម|ពីខាងក្រោមដែលប្រឡាក់ខ្លាំង|ធូលីខាងលើធ្លាក់ចុះក្រោម។ បើជូតខាងក្រោមមុន វានឹងប្រឡាក់ម្ដងទៀត។',
    q2: 'ក្រណាត់ដែលជូតកង់ហើយ អាចយកមកជូតតួឡានបានទេ?|មិនបានទេ ប្រើក្រណាត់ផ្សេង|បាន ក្រណាត់មួយគ្រប់ហើយ|ខ្សាច់នៅកង់គ្រើម។ បើប្រើលើតួឡាន នឹងមានស្នាមកោស។',
    q3: 'ក្រណាត់ជូតធ្លាក់ដល់ដី!|ប្ដូរក្រណាត់ថ្មី|រលាស់ហើយប្រើបន្ត|ខ្សាច់ជាប់ក្រណាត់ ទោះមើលមិនឃើញ ក៏អាចធ្វើឱ្យឡានមានស្នាមកោសដែរ។',
    q4: 'ឡានចតហាលថ្ងៃ គម្របម៉ាស៊ីនក្ដៅ។ គួរលាងពេលណា?|ទុកក្នុងម្លប់ឱ្យត្រជាក់សិន|លាងភ្លាម ពេលកំពុងក្ដៅ|បើក្ដៅ ទឹកលាងស្ងួតលឿន ហើយបន្សល់ដានមិនស្មើគ្នា។',
    q5: 'មានលាមកសត្វស្លាបលើឡាន!|ផ្សើមឱ្យទន់សិន ទើបយកចេញ|ដុសចេញទាំងស្ងួត|បើដុសពេលវានៅរឹង ថ្នាំលាបឡានអាចមានស្នាមកោស។',
    q6: 'ឡានមានធូលី ជូតនឹងក្រណាត់ស្ងួតបានទេ?|មិនបានទេ ធ្វើឱ្យសើមសិន|បាន ជូតបានលឿន|អូសខ្សាច់ស្ងួតលើឡាន នឹងធ្វើឱ្យមានស្នាមកោសតូចៗ។',
    r_shine: 'ភាពភ្លឺរលោង', z_done: 'ភ្លឺស្អាត!', fever: 'ពេលភ្លឺរលោង!', spot: 'ជូតស្នាមប្រឡាក់ពិបាកជ្រះ ដែលកំពុងភ្លឺ', spot_ok: 'ជ្រះហើយ!', lead: 'បើបន្តបែបនេះ អ្នកនឹងឈ្នះមិត្ត {n} ពិន្ទុ!', behind: 'បើបន្តបែបនេះ អ្នកនៅខ្វះ {n} ពិន្ទុ ទើបទាន់មិត្ត', rank_b: 'ចំណាត់ថ្នាក់', rank_t: 'ចំណាត់ថ្នាក់សប្ដាហ៍នេះ', rank_me: 'សប្ដាហ៍នេះ ទី{n} ក្នុងចំណោម {m} នាក់', rank_wait: 'កំពុងផ្ទុក...', rank_ng: 'ឥឡូវនេះមិនអាចបង្ហាញចំណាត់ថ្នាក់បានទេ', rank_none: 'សប្ដាហ៍នេះ មិនទាន់មាននរណាលេងទេ។ មកក្លាយជាអ្នកដំបូង!', rank_note: 'ឈ្មោះដាក់ឱ្យដោយស្វ័យប្រវត្តិ។ ចំណាត់ថ្នាក់ចាប់ផ្ដើមថ្មីរាល់ថ្ងៃច័ន្ទ', animals: 'ខ្លា,ដំរី,ទន្សាយ,ឥន្ទ្រី,ខ្លាខ្មៅ,តោ,សេះ,ត្រីឆ្លាម,ផ្សោត,ក្រៀល,កំប្រុក,ក្ងោក',
    title_p: 'ជិះ Samurai Bike កាត់ទីក្រុង ហើយធ្វើឱ្យឡានរបស់ភ្ញៀវភ្លឺស្អាត។ មានការកក់ចំនួន 3។ ពិន្ទុពេញ 10,000។ តើអ្នកអាចបានប៉ុន្មានពិន្ទុ?',
    garage: 'យានដ្ឋាន', g_paint: 'ពណ៌តួ', g_wheel: 'កង់', g_glow: 'ភ្លើងក្រោម', g_smoke: 'ផ្សែងដ្រីហ្វ', g_new: 'ទទួលបានគ្រឿងតែងថ្មី! ចូលមើលយានដ្ឋាន', g_next: 'ខ្វះ {n} ពិន្ទុទៀត ដើម្បីទទួលបានគ្រឿងតែងថ្មី', g_all: 'អ្នកមានគ្រឿងតែងគ្រប់ហើយ!', g_ok: 'រួចរាល់',
    c_pp: 'ភ្នំពេញ', c_tk: 'តូក្យូ', c_pr: 'ប៉ារីស', c_ny: 'ញូវយ៉ក', pts: '{n} ពិន្ទុ', need: 'ត្រូវការ {n} ពិន្ទុ', unlock: 'យកឱ្យបាន {n} ពិន្ទុ ដើម្បីបើកទីក្រុង{city}', opened: 'ទីក្រុង{city}បើកហើយ! តោះទៅ!', go_city: 'ទៅ{city}', again: 'លេងម្ដងទៀត', share: 'បង្ហាញពិន្ទុឱ្យមិត្តឃើញ', rival: 'មិត្តរបស់អ្នកបាន {n} ពិន្ទុ។ តើអ្នកឈ្នះគេបានទេ?', beat: 'អ្នកឈ្នះមិត្តរបស់អ្នកហើយ!', lose: 'ខ្វះតែ {n} ពិន្ទុទៀត ទើបទាន់មិត្តរបស់អ្នក', dare: 'ចុះអ្នក បានប៉ុន្មានពិន្ទុ?', sh_text: 'ខ្ញុំបាន {n} ពិន្ទុនៅ{city}! ចុះអ្នក បានប៉ុន្មាន?', sh_fb: 'ចែករំលែកលើ Facebook', sh_send: 'ផ្ញើ ឬរក្សាទុករូប', sh_copy: 'ចម្លងតំណ', sh_copied: 'បានចម្លងតំណហើយ', sh_hold: 'បើរក្សាទុកមិនបានទេ សូមចុចសង្កត់លើរូប', close: 'បិទ', follow: 'តាមដានទំព័ររបស់យើង', book: 'ចង់លាងឡានពិតៗទេ? កក់ទីនេះ', r_time: 'ភាពរហ័ស', r_safe: 'មិនបុក',
    go: 'ចាប់ផ្ដើម', k_move: 'បើកបរ និងបត់', k_arrow: 'ព្រួញ', k_space: 'Space', k_drift: 'ដ្រីហ្វ', k_boost: 'បង្កើនល្បឿន', k_cam: 'កាមេរ៉ា / ត្រឡប់ទៅផ្លូវ',
    snd_off: 'បិទសំឡេង', snd_on: 'បើកសំឡេង', lang: 'ភាសា', cv: 'ផ្ទាំងហ្គេម', map: 'ផែនទី', left: 'ឆ្វេង', right: 'ស្ដាំ',
    today: 'ចំណូលថ្ងៃនេះ', boost_note: 'បង្កើនល្បឿន (ដ្រីហ្វដើម្បីបញ្ចូលថាមពល)',
    p_go: 'ទៅ', p_stop: 'ឈប់', p_drift: 'ដ្រីហ្វ', p_boost: 'លឿន',
    w_view: 'មើលពីលើ / មើលពីចំហៀង', w_left: 'បង្វិលឆ្វេង', w_right: 'បង្វិលស្ដាំ', w_pct: 'ភាពស្អាត',
    w_lamp: 'ខាត់ចង្កៀងមុខទាំងពីរ ដើម្បីដកពណ៌លឿងចេញ', w_body: 'អូសលើឡាន ដើម្បីជូតធូលីចេញ', w_glass: 'អូសលើកញ្ចក់មុខ និងកញ្ចក់ចំហៀង ដើម្បីដកស្រទាប់ប្រេងចេញ', w_done: 'ស្អាតហើយ!',
    d_wash: 'ជូតធូលីលើតួឡាន និងកញ្ចក់', d_glass: 'ដកស្រទាប់ប្រេងលើកញ្ចក់ខាងមុខ 3 ផ្ទាំង', d_light: 'ខាត់ចង្កៀងមុខដែលឡើងលឿង', d_set: 'កញ្ចប់ពេញនិយម៖ តួឡាន និងកញ្ចក់',
    sedan: 'Sedan', suv: 'SUV', job: 'ការកក់ {a} / {b}', new_t: 'មានការកក់ថ្មី', new_s: 'ភ្ញៀវ {car} · {menu}',
    late: 'មកដល់យឺតជាងម៉ោងណាត់ {n} វិនាទី', early: 'មកដល់មុនម៉ោងណាត់ {n} វិនាទី', hits: 'បុក {n} ដង', nohit: 'មិនបានបុកអ្វីសោះ', star: 'ផ្កាយ {n}',
    next: 'ការកក់បន្ទាប់', see: 'មើលលទ្ធផលថ្ងៃនេះ', hit_t: 'បុកហើយ!', hit_s: 'ការបើកបរដោយសុវត្ថិភាពក៏មានពិន្ទុដែរ', drift_t: 'ដ្រីហ្វ {n}', drift_s: 'បានបញ្ចូលថាមពលបង្កើនល្បឿន', stop: 'ឈប់នៅក្នុងពន្លឺ',
    r_t: 'ការងារថ្ងៃនេះចប់ហើយ', day: 'ថ្ងៃទី{n}', next_day: 'ទៅថ្ងៃបន្ទាប់', combo: 'ដ្រីហ្វជាប់គ្នា x{n}', rain: 'ល្ងាចភ្លៀង', night: 'ពេលយប់', dusk: 'ពេលព្រលប់', clear: 'ថ្ងៃមេឃស្រឡះ', r_sales: 'ចំណូល', r_star: 'ផ្កាយជាមធ្យម', r_hits: 'ចំនួនដងបុក', r_score: 'ពិន្ទុ', best_new: 'ពិន្ទុខ្ពស់បំផុតថ្មី!', best: 'ពិន្ទុខ្ពស់បំផុត {n}',
    rank4: 'សាមូរ៉ៃ', rank3: 'គ្រូ', rank2: 'ជាងជំនាញ', rank1: 'កូនជាង',
    ld0: 'កំពុងផ្ទុក', ld1: 'កំពុងបើកភ្លើងក្នុងទីក្រុង', ld2: 'កំពុងសាងសង់អគារ', ld3: 'កំពុងរៀបចំ Samurai Bike', ld4: 'កំពុងរៀបចំផ្លូវ', ld5: 'កំពុងបាញ់ទឹកលើផ្លូវ', fail: 'ឧបករណ៍នេះមិនអាចបង្ហាញហ្គេម 3D បានទេ។ សូមបើកក្នុង Chrome ឬ Edge លើកុំព្យូទ័រ។',
  },
  en: {
    near: 'Almost there! {n} m to the light', arrive: 'You made it!', how_t: 'Just 3 things', how1: 'Steer with your left thumb. The bike moves by itself', how2: 'Follow the yellow arrow. Enter the light to arrive', how3: 'Rub the car with your finger until it shines', how_ok: 'Got it! Let’s ride', pause: 'Paused', resume: 'Continue', restart: 'Start over', menu: 'Back to menu',
    quiz_h: 'Car care in 5 seconds',
    quiz_ok: 'Correct!',
    quiz_no: 'So close!',
    quiz_b: 'Your next car starts with the gauge half full!',
    q1: 'Where do you start wiping a car?|From the roof down|From the dirty bottom up|Dirt falls downward. Start low and you clean it twice.',
    q2: 'Can you use the wheel cloth on the body?|No, keep them separate|Yes, one cloth is enough|Grit from the wheels is rough. It scratches the paint.',
    q3: 'You dropped your cloth on the ground!|Take a clean one|Shake it and keep going|Sand you cannot see still scratches the car.',
    q4: 'The hood is hot from the sun. When do you wash?|After it cools in the shade|Right now, while hot|On hot paint, liquid dries fast and leaves marks.',
    q5: 'A bird dropping on your car!|Wet it and let it soften first|Rub it off dry|Rubbing it while hard scratches the paint.',
    q6: 'Can you wipe a dusty car with a dry cloth?|No, wet it first|Yes, it is quicker|Dragging dry dust makes fine scratches.',
    r_shine: 'Finish', z_done: 'SHINE!', fever: 'SHINE TIME!', spot: 'Rub the glowing stubborn stains', spot_ok: 'Gone!', lead: 'On pace to beat your friend by {n}!', behind: '{n} points behind your friend’s pace', rank_b: 'Ranking', rank_t: 'This week', rank_me: 'This week: #{n} of {m}', rank_wait: 'Loading...', rank_ng: 'The ranking is not available right now', rank_none: 'No one yet this week. Be the first!', rank_note: 'Names are given automatically. A new week starts every Monday', animals: 'Tiger,Elephant,Rabbit,Eagle,Panther,Lion,Horse,Shark,Dolphin,Crane,Squirrel,Peacock',
    title_p: 'Ride the Samurai Bike through the city and make your customers’ cars shine. Three bookings, 10,000 points at best. How many can you get?',
    garage: 'Garage', g_paint: 'Body', g_wheel: 'Wheels', g_glow: 'Underglow', g_smoke: 'Drift smoke', g_new: 'New part! Open the garage', g_next: '{n} more points for a new part', g_all: 'You have every part!', g_ok: 'Done',
    c_pp: 'Phnom Penh', c_tk: 'Tokyo', c_pr: 'Paris', c_ny: 'New York', pts: '{n} points', need: 'Needs {n}', unlock: 'Get {n} points to open {city}', opened: '{city} is open! Go', go_city: 'Go to {city}', again: 'Play again', share: 'Show friends my score', rival: 'Your friend got {n} points. Can you beat it?', beat: 'You beat your friend!', lose: '{n} more points to catch your friend', dare: 'How many points can you get?', sh_text: 'I got {n} points in {city}! How many can you get?', sh_fb: 'Share on Facebook', sh_send: 'Send or save picture', sh_copy: 'Copy link', sh_copied: 'Link copied', sh_hold: 'If it did not save, press and hold the picture', close: 'Close', follow: 'Follow our page', book: 'Book a real car wash', r_time: 'Speed', r_safe: 'No bumps',
    go: 'Start', k_move: 'Drive and steer', k_arrow: 'Arrows', k_space: 'Space', k_drift: 'Drift', k_boost: 'Boost', k_cam: 'Camera / back to road',
    snd_off: 'Sound off', snd_on: 'Sound on', lang: 'Language', cv: 'Game screen', map: 'Map', left: 'Left', right: 'Right',
    today: 'Today’s sales', boost_note: 'Boost (drift to fill)',
    p_go: 'Go', p_stop: 'Stop', p_drift: 'Drift', p_boost: 'Boost',
    w_view: 'View from top / side', w_left: 'Turn left', w_right: 'Turn right', w_pct: 'Finish',
    w_lamp: 'Rub both headlights to clear the yellowing', w_body: 'Drag over the car to wipe off the dust', w_glass: 'Drag over the front and side windows to remove the oil film', w_done: 'All done!',
    d_wash: 'Wipe the dust off body and glass', d_glass: 'Remove oil film from 3 front windows', d_light: 'Polish yellowed headlights', d_set: 'Popular set: body and windows',
    sedan: 'Sedan', suv: 'SUV', job: 'Booking {a} / {b}', new_t: 'New booking', new_s: '{car} customer · {menu}',
    late: 'Arrived {n} s late', early: 'Arrived {n} s early', hits: 'Bumps: {n}', nohit: 'No bumps on the way', star: '{n} stars',
    next: 'Next booking', see: 'See today’s result', hit_t: 'Bump!', hit_s: 'Safe driving counts too', drift_t: 'Drift {n}', drift_s: 'Boost charged', stop: 'Stop inside the light',
    r_t: 'That’s all for today', day: 'Day {n}', next_day: 'Next day', combo: 'Drift combo x{n}', rain: 'Rainy evening', night: 'Night', dusk: 'Dusk', clear: 'Sunny day', r_sales: 'Sales', r_star: 'Average stars', r_hits: 'Bumps', r_score: 'Score', best_new: 'New personal best', best: 'Personal best {n}',
    rank4: 'Samurai', rank3: 'Master', rank2: 'Skilled', rank1: 'Apprentice',
    ld0: 'Loading', ld1: 'Turning on the city lights', ld2: 'Putting up buildings', ld3: 'Getting the Samurai Bike ready', ld4: 'Setting up the streets', ld5: 'Wetting the road', fail: 'This device could not show 3D. Please open it in Chrome or Edge on a computer.',
  },
  ja: {
    near: 'もうすぐ到着！光の柱まで {n}m', arrive: '到着！', how_t: '操作は3つだけ', how1: '左の親指で曲がる。前へは自動で進む', how2: '黄色い矢印のほうへ。光の柱に入れば到着', how3: '車を指でこすって、ピカピカに', how_ok: 'わかった！走り出す', pause: '一時停止', resume: 'つづける', restart: '最初からやり直す', menu: 'メニューに戻る',
    quiz_h: 'ひとくちカーケア',
    quiz_ok: '正解！',
    quiz_no: 'おしい！',
    quiz_b: '次の車は、ゲージが半分たまって始まる！',
    q1: '車は、どこから拭く？|上の屋根から|汚れのひどい下から|上の汚れは下に落ちる。下から拭くと、また汚れるよ。',
    q2: 'タイヤまわりを拭いた布で、ボディを拭いてもいい？|だめ。布を分ける|いい。1枚で足りる|タイヤまわりの砂はあらい。ボディに使うと傷になるよ。',
    q3: '拭く布を、地面に落とした！|新しい布にかえる|はたいて、また使う|布についた砂は、目に見えなくても車に傷をつけるよ。',
    q4: '日なたで、ボンネットが熱い。洗うなら？|日かげで冷めてから|熱いうちに、すぐ|熱いと液がすぐ乾いて、シミやムラになるよ。',
    q5: '鳥のフンがついた！|ぬらして、やわらかくしてから取る|乾いたまま、こすって取る|かたいままこすると、塗装に傷がつくよ。',
    q6: '砂ぼこりの車を、乾いた布で拭いてもいい？|だめ。先にぬらす|いい。すぐ拭ける|乾いた砂をひきずると、細かい傷になるよ。',
    r_shine: '仕上げ', z_done: 'ピカッ！', fever: 'シャインタイム！', spot: '光っている、しつこい汚れをこすろう', spot_ok: '落ちた！', lead: 'このままなら、友達より {n}点 上！', behind: 'このままだと、友達に {n}点 届かない', rank_b: '順位', rank_t: '今週の順位', rank_me: '今週 {n}位（{m}人中）', rank_wait: '読み込み中…', rank_ng: '今は順位を出せません', rank_none: '今週はまだ誰もいません。最初の1人になろう！', rank_note: '名前は自動でつきます。毎週月曜に新しく始まります', animals: 'トラ,ゾウ,ウサギ,ワシ,クロヒョウ,ライオン,ウマ,サメ,イルカ,ツル,リス,クジャク',
    title_p: '街をサムライバイクで走り、お客さまの車を仕上げる。予約は3件、10,000点満点。あなたは何点取れる？',
    garage: 'ガレージ', g_paint: '車体の色', g_wheel: 'ホイール', g_glow: '足元の光', g_smoke: 'ドリフトの煙', g_new: '新しいパーツが手に入りました！見る', g_next: 'あと{n}点で新しいパーツ', g_all: '全部のパーツがそろいました！', g_ok: '決定',
    c_pp: 'プノンペン', c_tk: '東京', c_pr: 'パリ', c_ny: 'ニューヨーク', pts: '{n}点', need: '{n}点で開く', unlock: '{n}点取ると、{city}が開きます', opened: '{city}が開きました！行く', go_city: '{city}へ行く', again: 'もう一度遊ぶ', share: '友達に点数を見せる', rival: '友達の点数は {n}点。超えられる？', beat: '友達の点数を超えました！', lose: '友達まで、あと{n}点', dare: 'あなたは何点取れる？', sh_text: '{city}で{n}点取りました！あなたは何点取れる？', sh_fb: 'Facebook でシェア', sh_send: '画像を送る・保存する', sh_copy: 'リンクをコピー', sh_copied: 'リンクをコピーしました', sh_hold: '保存されないときは、画像を長押ししてください', close: '閉じる', follow: 'ページをフォロー', book: '本物の洗車を予約', r_time: '早さ', r_safe: 'ぶつけない',
    go: '走り出す', k_move: '走る・曲がる', k_arrow: '矢印', k_space: 'スペース', k_drift: 'ドリフト', k_boost: 'ブースト', k_cam: 'カメラ / 道に戻る',
    snd_off: '音を消す', snd_on: '音を出す', lang: '言語', cv: 'ゲーム画面', map: '地図', left: '左', right: '右',
    today: '今日の売上', boost_note: 'ブースト（ドリフトでたまる）',
    p_go: '進む', p_stop: '止まる', p_drift: 'ドリフト', p_boost: '加速',
    w_view: '上から見る / 横から見る', w_left: '左へ回る', w_right: '右へ回る', w_pct: '仕上がり',
    w_lamp: '左右のライトをこすって黄ばみを落とす', w_body: '車をなぞって、ほこりを拭き取る', w_glass: '前の窓と左右の窓をなぞって、油膜を落とす', w_done: '仕上がりました',
    d_wash: '車体とガラスのほこりを拭き取る', d_glass: '前まわりの窓3面の油膜を落とす', d_light: 'ヘッドライトの黄ばみを磨く', d_set: '人気のセット。車体と窓をまとめて',
    sedan: 'セダン', suv: 'SUV', job: '予約 {a} / {b}', new_t: '予約が入りました', new_s: '{car}のお客さま・{menu}',
    late: '約束より {n}秒 遅れて到着', early: '約束の {n}秒 前に到着', hits: 'ぶつけた回数 {n}', nohit: '一度もぶつけずに到着', star: '星{n}つ',
    next: '次の予約へ', see: '今日の結果を見る', hit_t: 'ぶつかりました', hit_s: '安全運転も評価のうち', drift_t: 'ドリフト {n}', drift_s: 'ブーストがたまりました', stop: '光の柱の中で止まる',
    r_t: '今日の仕事はここまで', day: '{n}日目', next_day: '次の日へ', combo: 'ドリフトコンボ x{n}', rain: '雨の夕方', night: '夜', dusk: '夕暮れ', clear: '晴れた昼', r_sales: '売上', r_star: '星の平均', r_hits: 'ぶつけた回数', r_score: 'スコア', best_new: '自己ベスト更新', best: '自己ベスト {n}',
    rank4: '侍', rank3: '師範', rank2: '一人前', rank1: '見習い',
    ld0: '読み込んでいます', ld1: '街の明かりをつけています', ld2: '建物を建てています', ld3: 'サムライバイクを準備しています', ld4: '小物を置いています', ld5: '路面をぬらしています', fail: 'この端末では3Dを表示できませんでした。PC の Chrome か Edge で開いてください。',
  },
};
// 決め方：URL の ?lang= → 前に選んだ言葉 → 端末の言葉（クメール語・日本語）→ 英語
let LANG = (() => {
  let s = null; try { s = localStorage.getItem('shine_lang'); } catch (e) { }
  const q = new URLSearchParams(location.search).get('lang'), n = (navigator.language || '').slice(0, 2);
  return [q, s, n].find(v => v && Object.keys(TXT).includes(v)) || 'en';
})();
const T = (k, v) => TXT[LANG][k].replace(/\{(\w+)\}/g, (m, p) => v && p in v ? v[p] : m);
function applyLang() {
  document.documentElement.lang = LANG;
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = T(e.dataset.t);
  for (const e of document.querySelectorAll('[data-ta]')) e.setAttribute('aria-label', T(e.dataset.ta));
  for (const b of document.querySelectorAll('[data-lang]')) b.setAttribute('aria-pressed', b.dataset.lang === LANG);
}
function setLang(l) { LANG = l; try { localStorage.setItem('shine_lang', l); } catch (e) { } applyLang(); }
