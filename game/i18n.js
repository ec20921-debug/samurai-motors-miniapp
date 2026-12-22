'use strict';
// 画面の言葉（クメール語・英語・日本語）。クメール語は 校閲済みの文だけを置く。{ } は数字や名前が入る所
const TXT = {
  km: {
    title_p: 'បើក Samurai Bike កាត់ទីក្រុងពេលព្រលប់ ហើយធ្វើឱ្យឡានរបស់ភ្ញៀវភ្លឺស្អាត។ មួយថ្ងៃមានការកក់ចំនួន 5។ តើអ្នកទៅទាន់ម៉ោងណាត់ទេ?',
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
    r_t: 'ការងារថ្ងៃនេះចប់ហើយ', day: 'ថ្ងៃទី{n}', next_day: 'ទៅថ្ងៃបន្ទាប់', combo: 'ដ្រីហ្វជាប់គ្នា x{n}', rain: 'ល្ងាចភ្លៀង', night: 'ពេលយប់', dusk: 'ពេលព្រលប់', r_sales: 'ចំណូល', r_star: 'ផ្កាយជាមធ្យម', r_hits: 'ចំនួនដងបុក', r_score: 'ពិន្ទុ', best_new: 'ពិន្ទុខ្ពស់បំផុតថ្មី!', best: 'ពិន្ទុខ្ពស់បំផុត {n}',
    rank4: 'សាមូរ៉ៃ', rank3: 'គ្រូ', rank2: 'ជាងជំនាញ', rank1: 'កូនជាង',
    ld0: 'កំពុងផ្ទុក', ld1: 'កំពុងបើកភ្លើងក្នុងទីក្រុង', ld2: 'កំពុងសាងសង់អគារ', ld3: 'កំពុងរៀបចំ Samurai Bike', ld4: 'កំពុងរៀបចំផ្លូវ', ld5: 'កំពុងបាញ់ទឹកលើផ្លូវ', fail: 'ឧបករណ៍នេះមិនអាចបង្ហាញហ្គេម 3D បានទេ។ សូមបើកក្នុង Chrome ឬ Edge លើកុំព្យូទ័រ។',
  },
  en: {
    title_p: 'Ride the Samurai Bike through the city at dusk and make your customers’ cars shine. Five bookings a day. Can you make it on time?',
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
    r_t: 'That’s all for today', day: 'Day {n}', next_day: 'Next day', combo: 'Drift combo x{n}', rain: 'Rainy evening', night: 'Night', dusk: 'Dusk', r_sales: 'Sales', r_star: 'Average stars', r_hits: 'Bumps', r_score: 'Score', best_new: 'New personal best', best: 'Personal best {n}',
    rank4: 'Samurai', rank3: 'Master', rank2: 'Skilled', rank1: 'Apprentice',
    ld0: 'Loading', ld1: 'Turning on the city lights', ld2: 'Putting up buildings', ld3: 'Getting the Samurai Bike ready', ld4: 'Setting up the streets', ld5: 'Wetting the road', fail: 'This device could not show 3D. Please open it in Chrome or Edge on a computer.',
  },
  ja: {
    title_p: '夕暮れの街をサムライバイクで走り、予約のお客さまの車を仕上げる。1日5件、約束の時間に間に合うか。',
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
    r_t: '今日の仕事はここまで', day: '{n}日目', next_day: '次の日へ', combo: 'ドリフトコンボ x{n}', rain: '雨の夕方', night: '夜', dusk: '夕暮れ', r_sales: '売上', r_star: '星の平均', r_hits: 'ぶつけた回数', r_score: 'スコア', best_new: '自己ベスト更新', best: '自己ベスト {n}',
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
