// Apps shown on the site. Only apps that are live on at least one store.
// lang = language the app page is written in (and the store storefront the text is fetched from).
// Excluded on purpose (user, 2026-12-10): Japanese News Reader: Furigana, Easy Japanese Reader.
export const CATEGORIES = [
  { id: 'games',
    name: { en: 'Games', vi: 'Trò chơi', ja: 'ゲーム' },
    blurb: { en: 'Travel RPGs, arcade and casual games for all ages.', vi: 'Game nhập vai du lịch, game hành động và game nhẹ nhàng cho mọi lứa tuổi.', ja: '旅のRPG、アクション、カジュアルゲーム。子どもから大人まで楽しめます。' } },
  { id: 'japanese',
    name: { en: 'Learn Japanese', vi: 'Học tiếng Nhật', ja: '日本語学習' },
    blurb: { en: 'JLPT drills, folktales with furigana and easy news.', vi: 'Luyện thi JLPT, truyện cổ tích Nhật có furigana và tin tức tiếng Nhật dễ đọc.', ja: 'JLPT対策ドリル、ふりがな付きの昔話、やさしい日本語のニュース。' } },
  { id: 'kids-vn',
    name: { en: 'Kids · Vietnamese', vi: 'Cho bé · Tiếng Việt', ja: 'こども・ベトナム語' },
    blurb: { en: 'Reading, history, geography and stories in Vietnamese for children.', vi: 'Học vần, lịch sử, địa lý và truyện kể bằng tiếng Việt cho bé.', ja: 'ベトナム語で読み書き・歴史・地理・おはなしを学ぶ子ども向けアプリ。' } },
  { id: 'kids-jp',
    name: { en: 'Kids · Japanese', vi: 'Cho bé · Tiếng Nhật', ja: 'こども・日本語' },
    blurb: { en: 'Japanese history, prefectures and English drills for children in Japan.', vi: 'Lịch sử Nhật, 47 tỉnh của Nhật và luyện tiếng Anh cho bé ở Nhật (nội dung tiếng Nhật).', ja: '日本の歴史、都道府県、英語ドリル。小学生向けのやさしいアプリ。' } },
];

export const APPS = [
  // ── Games
  { slug: 'tabi-quest-vietnam', cat: 'games', lang: 'vi', ios: 6842985809, name: 'Tabi Du Ký: Việt Nam', alt: 'Tabi Quest: Vietnam', privacy: '/vietnamquest/privacy.html', support: '/vietnamquest/', landing: '/tabivietnam/' },
  { slug: 'tabi-quest-japan', cat: 'games', lang: 'ja', ios: 6842988420, name: '日本たびクエスト', alt: 'Tabi Quest: Japan', privacy: '/nippontabi/privacy.html' },
  { slug: 'style-trip', cat: 'games', lang: 'en', android: 'com.aovill.game.styletrip', ios: 6844579077, name: 'Style Trip: Travel Dress Up', privacy: '/styletrip/privacy.html', support: '/styletrip/' },
  { slug: 'cannon-battles', cat: 'games', lang: 'en', android: 'com.aovill.game.phaothu', ios: 6842994588, name: 'Cannon Battles', privacy: '/cannonbattles/privacy.html' },
  { slug: 'tiny-tanks', cat: 'games', lang: 'en', android: 'com.aovill.game.tinytanks', ios: 6842950754, name: 'Tiny Tanks: Protect the Egg', privacy: '/tinytanks/privacy.html' },
  { slug: 'biker-escape', cat: 'games', lang: 'en', android: 'com.aovill.game.dapxetauthoat', ios: 6842955348, name: 'Biker Escape', privacy: '/bikerescape/privacy.html' },
  // ── Learn Japanese
  { slug: 'jlpt-n1-drill', cat: 'japanese', lang: 'en', ios: 6844117711, android: 'com.aovill.language.jlptn1', name: 'JLPT N1 Drill', privacy: '/jlpt_n1/privacy.html' },
  { slug: 'jlpt-n2-drill', cat: 'japanese', lang: 'en', ios: 6844117850, android: 'com.aovill.language.jlptn2', name: 'JLPT N2 Drill', privacy: '/jlpt_n2/privacy.html' },
  { slug: 'jlpt-n3-drill', cat: 'japanese', lang: 'en', ios: 6842594277, android: 'com.aovill.language.jlptn3', name: 'JLPT N3 Drill', privacy: '/jlpt_n3/privacy.html' },
  { slug: 'jlpt-n4-drill', cat: 'japanese', lang: 'en', android: 'com.aovill.language.jlptn4', name: 'JLPT N4 Drill', privacy: '/jlpt_n4/privacy.html' },
  { slug: 'jlpt-n5-drill', cat: 'japanese', lang: 'en', android: 'com.aovill.language.jlptn5', name: 'JLPT N5 Drill', privacy: '/jlpt_n5/privacy.html' },
  { slug: 'japanese-folktales', cat: 'japanese', lang: 'en', ios: 6842508796, android: 'com.aovill.language.japanese_folktales', name: 'Japanese Folktales & Furigana', privacy: '/japanese_folktales/privacy.html' },
  { slug: 'yasashii-news', cat: 'japanese', lang: 'ja', ios: 6842779634, android: 'com.aovill.language.easy_news_jp', name: 'やさしいニュース: Easy Japanese', privacy: '/easy_news_jp/privacy.html' },
  // ── Kids (Vietnamese)
  { slug: 'be-hoc-van-lop-1', cat: 'kids-vn', lang: 'vi', ios: 6842822205, android: 'com.aovill.edu.tiengviet1kntt', name: 'Bé Học Vần Lớp 1: Đọc & Viết', privacy: '/tieng_viet_1/privacy.html' },
  { slug: 'truyen-viet-cho-be', cat: 'kids-vn', lang: 'vi', ios: 6842553605, android: 'com.aovill.language.vietnamese_stories', name: 'Truyện Việt cho bé', privacy: '/vietnamese_stories/privacy.html' },
  { slug: 'su-viet-cho-be', cat: 'kids-vn', lang: 'vi', ios: 6842751746, android: 'com.aovill.edu.suviet', name: 'Sử Việt cho bé', privacy: '/suviet/privacy.html' },
  { slug: 'viet-nam-cua-be', cat: 'kids-vn', lang: 'vi', ios: 6842931445, android: 'com.aovill.edu.datviet', name: 'Việt Nam của bé: 34 tỉnh thành', privacy: '/datviet/privacy.html' },
  // ── Kids (Japanese)
  { slug: 'rekishi-train', cat: 'kids-jp', lang: 'ja', ios: 6842751484, android: 'com.aovill.edu.rekishitrain', name: '歴史トレイン – こどもの日本史', privacy: '/rekishitrain/privacy.html' },
  { slug: 'todofuken-train', cat: 'kids-jp', lang: 'ja', ios: 6842790155, name: '都道府県トレイン – こどもの日本地図', privacy: '/todofuken/privacy.html' },
  { slug: 'pico-eigo-drill', cat: 'kids-jp', lang: 'ja', ios: 6843712713, android: 'com.aovill.edu.eikendrill', name: 'ピコの えいごドリル', privacy: '/picoeigo/privacy.html', support: '/picoeigo/support.html' },
];
