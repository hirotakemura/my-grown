import type { Category, Product, Store } from '../types';

/** 公式の栄養成分で確かめた初期データ（「目安」を付けない） */
export const VERIFIED = new Set([
  '7-dressing-koku-onion', '7-mushidori-egg-salad',
  '7-yakitori', '7-zaru-soba', '7-tonjiru', '7-nanachiki',
  '7-tofu-hamburg', '7-nikuyasai', '7-salmon-saikyo', '7-pork-egg-itame', '7-agedori', '7-niku-soba',
  '7-tonshabu-pasta', '7-mushi-mame', '7-oden-egg', '7-oden-atsuage', '7-oden-daikon',
  '7-smoked-nitamago',
  'l-chicken-stick-yuzu', 'l-tororo-soba', 'l-tofu-stick-konbu', '7-goma-mushidori-soba', 'savas-milk-fruit-430', '7-tonshabu-salad',
  'eo-matsuya-negitama-gyumeshi', 'l-tori-liver', '7-chicken-bar-smoke-pepper', '7-ebi-doria', 'l-rosu-katsudon',
  'l-toridango-shirataki-soup', 'cup-tenkaippin-mini', '7-shio-chanko-soup', '7-onigiri-tamago-shoyu',
  '7-rosu-katsudon', '7-zakuchiki-umakara', 'tori-liver-5', 'home-kewpie-arrabbiata', 'oikos-pro-240',
  '7-curry-udon', 'home-alpron-soy-strawberry', 'l-samgyetang-soup',
  'f-tan-stick-yuzu', 'f-chicken-nanban', 'f-onigiri-benishake', 'eo-yoshinoya-kakuni-teishoku',
  'l-yakitori-harami-sunagimo', '7-dashimusubi-nikumiso', 'belc-potato-salad',
  'eo-kyubeiya-ninniku-seabura-tsukejiru-udon', '7-yuzu-dashi-tonshabu-nabe', 'l-bouillabaisse-soup', 'l-tonshabu-lettuce-paitan-soup', '7-onigiri-sausage-garlic-mayo', 'l-goro-yasai-pot-au-feu', 'l-sunagimo-ninniku', 'f-fukuchan-tonkotsu-ramen', 'f-mentai-mayo-atsuyaki-tamago',
  'eo-mcd-chee-chee-double-sausage-muffin', 'l-cheese-manpuku-noko-buta-ramen', '7-protein20-chicken-bar-smoke-pepper', 'home-sanwa-yuba-nabe', '7-onigiri-tonkotsu-shoyu-nitamago', '7-atsugiri-tanshio-80', 'l-benop-soft-bar-berry-cheesecake', 'l-3cheese-ebi-doria', 'f-crispy-chicken-plain', 'l-butter-pepper-doria', '7-irodori-bento-shiokoji-chicken',
]);

/** v16 でローソン公式サイトの値に見直した商品 */
export const UPDATED_TO_OFFICIAL_V16 = [
  'salad-chicken', 'onigiri-sake', 'onigiri-ume', 'onigiri-konbu', 'onigiri-tunamayo', 'bran-bread',
  'zaru-soba', 'tonjiru', 'karaage-kun', 'l-lchiki', 'l-saba-shioyaki',
];

/** v16 で追加したローソンの商品（すべて公式サイトの値） */
const ADDED_LAWSON_V16 = [
  'l-salad-chicken-herb', 'l-salad-chicken-smoke', 'l-salad-chicken-umeshiso', 'l-sunagimo', 'l-nankotsu-tsukune',
  'l-sumibi-3', 'l-ginzake', 'l-hokke', 'l-sanma', 'l-takobutsu', 'l-yakiika', 'l-mamaru-dori', 'l-paripari-chicken',
  'l-grill-chicken-kushi', 'l-karaage-kun-red', 'l-nitamago', 'l-uzura', 'l-umakara-tamago', 'l-natto', 'l-edamame',
  'l-nomu-yogurt', 'l-egg-broccoli', 'l-munenikusalad', 'l-mushidori-salad', 'l-yodaredori', 'l-tonshabu-pasta',
  'l-tonjiru-yadoroku', 'l-wafu-soup', 'l-kake-soba', 'l-nebaneba-soba', 'l-niku-soba', 'l-hiyashi-chuka',
  'l-pescatore', 'l-sakurajima-pasta', 'l-oyakodon', 'l-shogayaki-bento', 'l-yakibuta-don', 'l-onigiri-big-sake',
  'l-onigiri-edamame', 'l-shio-nigiri', 'l-teriyaki-egg-sand', 'l-ham-cheese-egg-sand', 'l-chicken-katsu-sand',
  'l-bran-shokupan',
];
for (const id of [...UPDATED_TO_OFFICIAL_V16, ...ADDED_LAWSON_V16]) VERIFIED.add(id);

// 数値は一般的な商品の目安（kcal, たんぱく質g, 脂質g, 炭水化物g）。
// パッケージの栄養成分表示やお店の公表値で上書きできる。
type Row = [id: string, name: string, category: Category, kcal: number, p: number, f: number, c: number];

const lawson: Row[] = [
  // ローソン公式サイトの栄養成分（1包装・1個あたり）
  ['salad-chicken', 'サラダチキン プレーン（たんぱく質30.3g）', 'チキン・肉', 141, 30.3, 2.1, 0.2],
  // チキンバー・ゆで卵・焼き鳥・ギリシャヨーグルト・プロテインバー・味噌汁・サラダは公式サイトに同じ商品がないため目安
  ['chicken-bar', 'サラダチキンバー', 'チキン・肉', 75, 11, 2.5, 1.5],
  ['boiled-egg', 'ゆで卵', '卵・乳製品', 75, 6, 5, 0.3],
  ['yakitori-shio', '焼き鳥 塩（2本）', 'チキン・肉', 150, 16, 8, 2],
  ['onigiri-sake', '手巻おにぎり 炙り熟成紅鮭', 'おにぎり', 174, 4.8, 1.9, 35.1],
  ['onigiri-ume', '手巻おにぎり 熟成紀州南高梅', 'おにぎり', 167, 3, 1.1, 36.8],
  ['onigiri-konbu', '手巻おにぎり 北海道産日高昆布', 'おにぎり', 173, 3.5, 0.9, 38.6],
  ['onigiri-tunamayo', '手巻おにぎり シーチキンマヨネーズ', 'おにぎり', 226, 4.2, 7.7, 35.7],
  ['bran-bread', 'NL たんぱく質が摂れるブランパン（2個）', 'パン', 132, 12.2, 5.6, 12.2],
  ['greek-yogurt', 'ギリシャヨーグルト', '卵・乳製品', 95, 10, 0.3, 13],
  ['protein-bar', 'プロテインバー', 'プロテイン', 200, 15, 9, 16],
  ['zaru-soba', '香りとのど越し ざるそば', '麺', 352, 21.2, 3.4, 62.3],
  ['miso-soup', '味噌汁', '汁物・サラダ', 35, 2, 1.2, 4],
  ['tonjiru', '豚汁（230g）', '汁物・サラダ', 113, 4.8, 5.8, 11.7],
  ['salad-nonoil', 'サラダ（ノンオイル）', '汁物・サラダ', 50, 2, 0.5, 9],
  ['karaage-kun', 'からあげクン レギュラー（5個）', 'ホットスナック', 226, 14.4, 15.4, 7.8],
  ['l-lchiki', 'Lチキ レギュラー', 'ホットスナック', 255, 13.7, 16.6, 12.8],
  ['l-saba-shioyaki', 'さばの塩焼（1切）', 'チキン・肉', 245, 16.4, 22, 0.5],
  // おでんは公式サイトが100gあたりの表示で1個の重さがわからないため目安
  ['l-oden-egg', 'おでん たまご', '卵・乳製品', 80, 6.5, 5.5, 1],
  ['l-oden-atsuage', 'おでん 厚揚げ', '卵・乳製品', 80, 6, 5.5, 1.5],
  ['l-oden-daikon', 'おでん 大根', '汁物・サラダ', 10, 0.4, 0.1, 2.2],
  // ローソン公式サイトの栄養成分（炭水化物は幅のある表示の中間値）
  ['l-chicken-stick-yuzu', 'サラダチキンスティック 柚子こしょう（65g）', 'チキン・肉', 83, 10.1, 3.3, 3.4],
  ['l-tororo-soba', '香りとのど越し 冷しとろろそば', '麺', 323, 18.9, 2.8, 58.2],
  // ここから下もローソン公式サイトの栄養成分（1包装・1個あたり）
  ['l-salad-chicken-herb', 'サラダチキン ハーブ', 'チキン・肉', 119, 23.1, 1.8, 2.7],
  ['l-salad-chicken-smoke', 'サラダチキン スモーク', 'チキン・肉', 120, 23.8, 1.4, 3],
  ['l-salad-chicken-umeshiso', 'サラダチキン 梅しそ', 'チキン・肉', 130, 24.9, 1.7, 3.9],
  ['l-sunagimo', '炭火香る！砂肝の焼鳥', 'チキン・肉', 70, 11.9, 1.4, 2.4],
  ['l-tori-liver', '炭火香る！鶏レバー焼', 'チキン・肉', 99, 14.6, 3.4, 2.3],
  ['l-sunagimo-ninniku', '若鶏の砂肝にんにく', 'チキン・肉', 160, 21.4, 4.9, 9],
  // 公式の値（1504264・1パック110g）
  ['l-yakitori-harami-sunagimo', '炭火焼鳥2種 ハラミ＆砂肝（110g）', 'チキン・肉', 182, 23.1, 9.5, 1.1],
  ['l-nankotsu-tsukune', '炭火香る！なんこつ塩つくね', 'チキン・肉', 102, 12.4, 5, 2],
  ['l-sumibi-3', '鶏の炭火焼き3種盛り', 'チキン・肉', 303, 27.2, 15.3, 15.1],
  ['l-ginzake', '銀鮭の塩焼（1切）', 'チキン・肉', 135, 12, 9.7, 0],
  ['l-hokke', '縞ほっけの塩焼（1切）', 'チキン・肉', 106, 12.5, 6.2, 0],
  ['l-sanma', '国産さんまの塩焼（1尾）', 'チキン・肉', 121, 17.6, 5.6, 0],
  ['l-takobutsu', 'たこぶつ', 'チキン・肉', 67, 13.4, 0.5, 1.3],
  ['l-yakiika', 'おつまみ焼きいか', 'チキン・肉', 79, 14.8, 1.7, 1.1],
  ['l-mamaru-dori', 'まんまる鶏', 'ホットスナック', 207, 17.4, 12.3, 6.9],
  ['l-paripari-chicken', 'パリパリチキン', 'ホットスナック', 171, 16, 10.3, 3.8],
  ['l-grill-chicken-kushi', 'グリルチキン串', 'ホットスナック', 113, 9.9, 5.7, 5.8],
  ['l-karaage-kun-red', 'からあげクン レッド（5個）', 'ホットスナック', 225, 14.3, 15.1, 8.1],
  ['l-nitamago', '煮たまご（1個）', '卵・乳製品', 78, 6.5, 5.5, 0.6],
  ['l-uzura', 'うずらのたまご', '卵・乳製品', 145, 10, 11.5, 0.7],
  ['l-umakara-tamago', 'ねぎだれで食べる 旨辛たまご', '卵・乳製品', 164, 13.7, 10.5, 4.3],
  ['l-natto', '極小粒納豆（1パック）', '卵・乳製品', 101, 8.3, 5, 7.6],
  ['l-edamame', '塩ゆで枝豆', '汁物・サラダ', 111, 9, 5.3, 7.4],
  ['l-nomu-yogurt', 'のむヨーグルト プレーン（240g）', '卵・乳製品', 142, 7.4, 0.2, 27.7],
  ['l-egg-broccoli', 'たんぱく質が摂れる たまご＆ブロッコリー', '汁物・サラダ', 116, 15.5, 5.6, 1.8],
  ['l-munenikusalad', 'たんぱく質が摂れる 国産鶏むね肉のサラダ', '汁物・サラダ', 199, 23.2, 10.1, 5.1],
  ['l-mushidori-salad', '蒸し鶏のサラダ', '汁物・サラダ', 52, 7.6, 0.5, 5.5],
  ['l-yodaredori', '魏さんの本格よだれ鶏', 'チキン・肉', 94, 8.7, 4.3, 5.8],
  ['l-tonshabu-pasta', '0秒パスタサラダ 豚しゃぶ', '麺', 404, 16, 20.5, 41.3],
  ['l-tonjiru-yadoroku', 'おにぎり浅草宿六監修 こだわり味噌の豚汁', '汁物・サラダ', 111, 10, 6.4, 4.8],
  ['l-wafu-soup', '食物繊維が摂れる 地鶏出汁きかせた和風スープ', '汁物・サラダ', 77, 6.7, 1.4, 11.2],
  ['l-samgyetang-soup', 'もち麦入り たんぱく質たっぷり参鶏湯風スープ', '汁物・サラダ', 140, 14.1, 2.6, 16.1],
  ['l-bouillabaisse-soup', 'きまぐれクック監修 魚介の旨味が決め手！ブイヤベーススープ', '汁物・サラダ', 78, 9.9, 3.1, 3.8],
  // kcal の表示がないため P・F・C から計算（12.4×4＋13.5×9＋15×4＝231）
  ['l-tonshabu-lettuce-paitan-soup', '豚しゃぶとレタスの白湯スープ', '汁物・サラダ', 231, 12.4, 13.5, 15],
  ['l-goro-yasai-pot-au-feu', 'ごろっと野菜のポトフ', '汁物・サラダ', 174, 9.7, 10.3, 12.7],
  ['l-toridango-shirataki-soup', '鶏団子としらたき麺の和風スープ', '汁物・サラダ', 127, 11.1, 5.8, 8.9],
  ['l-kake-soba', 'つゆが主役！かけそば', '麺', 272, 20.7, 1.7, 45.7],
  ['l-cheese-manpuku-noko-buta-ramen', 'とろ〜りチーズ満腹濃厚豚ラーメン', '麺', 787, 44.7, 32.8, 81.9],
  // 公式の値（1532660）
  ['l-3cheese-ebi-doria', '3種チーズ仕立て 海老ドリア', '外食・定食', 346, 11.5, 10.6, 52.1],
  // 公式の値（1533832）
  ['l-butter-pepper-doria', 'じゅわっとバターのペッパードリア', '外食・定食', 403, 10.7, 15.1, 57.5],
  ['l-benop-soft-bar-berry-cheesecake', 'ベノプ ソフトバー ベリーベリーチーズケーキ（1本60g）', 'プロテイン', 192, 20, 4, 26],
  ['l-nebaneba-soba', '香りとのど越し ミニネバネバそば', '麺', 238, 13.3, 4.2, 39.1],
  ['l-niku-soba', '特盛！冷し肉そば', '麺', 614, 35.2, 14, 90.7],
  ['l-hiyashi-chuka', '冷し中華', '麺', 432, 21, 10.5, 65.6],
  ['l-pescatore', '贅沢すぎ！海鮮づくしペスカトーレ', '麺', 465, 30, 10.1, 66.4],
  ['l-sakurajima-pasta', 'こだわりおだしの生パスタ 桜島どりと九条ねぎ', '麺', 447, 24.4, 6.3, 75.5],
  ['l-oyakodon', 'ヨード卵・光の親子丼', '外食・定食', 497, 24.8, 10, 77.7],
  ['l-rosu-katsudon', 'とろーりたまごの三元豚厚切りロースカツ丼', '外食・定食', 647, 21.8, 19, 97.8],
  ['l-shogayaki-bento', '国産生姜の豚生姜焼弁当', '外食・定食', 632, 28.9, 20.9, 84.4],
  ['l-yakibuta-don', '直火で炙った焼豚丼', '外食・定食', 551, 24.9, 16.2, 78.1],
  ['l-onigiri-big-sake', '大きなおにぎり 鮭', 'おにぎり', 283, 7.7, 2.5, 58.6],
  ['l-onigiri-edamame', '枝豆と塩昆布おにぎり（もち麦入り）', 'おにぎり', 172, 5.1, 2.2, 36.9],
  ['l-shio-nigiri', '塩にぎり', 'おにぎり', 173, 2.9, 0.9, 38.7],
  ['l-teriyaki-egg-sand', '照焼チキンたまごサンド', 'パン', 235, 12, 9.4, 26.1],
  ['l-ham-cheese-egg-sand', 'ハムチーズたまごサンド', 'パン', 255, 11.9, 12.8, 23.7],
  ['l-chicken-katsu-sand', 'チキンカツサンド', 'パン', 455, 23, 21.4, 43.4],
  ['l-bran-shokupan', 'NL たんぱく質が摂れるブラン入り食パン（1枚）', 'パン', 104, 7.2, 2.1, 16],
  ['l-tofu-stick-konbu', '豆腐スティック 旨み昆布（68g）', '卵・乳製品', 102, 11.8, 5.9, 0.6],
];

const seven: Row[] = [
  ['7-salad-chicken', 'セブン サラダチキン プレーン', 'チキン・肉', 115, 24, 1.5, 1],
  ['7-chicken-bar', 'セブン サラダチキンバー', 'チキン・肉', 70, 11, 2, 1.5],
  // kcalは表示のPFCから計算（4×P＋9×F＋4×C）
  ['7-chicken-bar-smoke-pepper', 'セブン 糖質0gサラダチキンバー スモークペッパー', 'チキン・肉', 63, 13.6, 0.9, 0.1],
  ['7-protein20-chicken-bar-smoke-pepper', 'セブン たんぱく質20gチキンバー（スモークペッパー）', 'チキン・肉', 100, 20.1, 1.3, 2],
  ['7-atsugiri-tanshio-80', 'セブンプレミアム 厚切りタン塩焼き（80g）', 'チキン・肉', 187, 14.8, 12.2, 4.5],
  // 公式の値（item/042180）
  ['7-irodori-bento-shiokoji-chicken', 'セブン 11種類の彩り弁当 鶏むね肉の塩麹焼き', '外食・定食', 452, 24, 12.4, 64.7],
  ['7-nitamago', 'セブン 味付け半熟ゆで卵', '卵・乳製品', 80, 6.5, 5.5, 1],
  ['7-yakitori', 'セブン 炭火焼き鳥（塩）1本', 'チキン・肉', 66, 9.6, 3, 0.3],
  ['7-saba', 'セブン さばの塩焼き', 'チキン・肉', 260, 18, 20, 1],
  ['7-onigiri-sake', 'セブン おにぎり 紅しゃけ', 'おにぎり', 180, 5, 1.5, 37],
  ['7-onigiri-konbu', 'セブン おにぎり 昆布', 'おにぎり', 170, 3, 0.5, 38],
  ['7-onigiri-tunamayo', 'セブン おにぎり ツナマヨネーズ', 'おにぎり', 235, 5, 10, 31],
  ['7-greek-yogurt', 'セブン ギリシャヨーグルト', '卵・乳製品', 90, 10, 0.3, 12],
  ['7-zaru-soba', 'セブン 北海道産そば粉のざるそば', '麺', 330, 15, 2.5, 63.4],
  ['7-miso-soup', 'セブン 具だくさん味噌汁', '汁物・サラダ', 60, 3, 2, 7],
  ['7-tonjiru', 'セブン コクと旨味の豚汁', '汁物・サラダ', 148, 12.1, 7.6, 9.3],
  ['7-salad', 'セブン サラダ（ノンオイル）', '汁物・サラダ', 50, 2, 0.5, 9],
  ['7-nanachiki', 'セブン ななチキ', 'ホットスナック', 174, 13.4, 9, 10],
  ['7-zakuchiki-umakara', 'セブン ザクチキ（魅惑のうま辛）', 'ホットスナック', 218, 12.2, 13.2, 13],
  ['7-broccoli-chicken-egg', 'セブン ブロッコリーチキンエッグ', 'チキン・肉', 180, 20, 9, 5],
  ['7-onigiri-saba', 'セブン 長野県産コシヒカリおむすび 炭火焼さば', 'おにぎり', 220, 7, 6, 35],
  // セブン‐イレブン公式サイトの栄養成分（1食あたり、item/105215）
  ['7-mushidori-egg-salad', 'セブン 蒸し鶏と玉子のサラダ', '汁物・サラダ', 66, 8.7, 2.3, 3.4],
  // セブン‐イレブン公式サイトの栄養成分（1食あたり）
  ['7-dressing-koku-onion', 'セブン 7P コク旨玉ねぎドレッシング（小袋25ml）', '汁物・サラダ', 105, 0.5, 10.5, 2],
  // ここから下もセブン‐イレブン公式サイトの栄養成分（1食あたり）
  ['7-tofu-hamburg', 'セブン 豆腐ハンバーグ 和風粗おろしソース', 'チキン・肉', 347, 26.1, 13.1, 33.3],
  ['7-nikuyasai', 'セブン 肉野菜炒め', 'チキン・肉', 197, 8, 10.9, 19.4],
  ['7-salmon-saikyo', 'セブン 7P サーモンハラミの西京焼', 'チキン・肉', 171, 10.5, 13.8, 1.2],
  ['7-pork-egg-itame', 'セブン 豚肉ときくらげのふんわり中華玉子炒め', 'チキン・肉', 306, 15.2, 21.3, 15.2],
  ['7-agedori', 'セブン 揚げ鶏', 'ホットスナック', 175, 13.4, 10.1, 7.8],
  ['7-niku-soba', 'セブン 若鶏の冷たい肉そば', '麺', 542, 24.2, 13.4, 83.5],
  ['7-tonshabu-pasta', 'セブン 豚しゃぶパスタサラダ', '麺', 362, 15.5, 15, 42.7],
  ['7-mushi-mame', 'セブン 7P 蒸しサラダ豆', '汁物・サラダ', 120, 9.2, 3, 17.8],
  ['7-oden-egg', 'セブン おでん 味しみたまご', '卵・乳製品', 77, 6.7, 4.9, 1.4],
  ['7-oden-atsuage', 'セブン おでん 味しみ木綿厚揚げ', '卵・乳製品', 72, 6, 4.7, 1.6],
  ['7-oden-daikon', 'セブン おでん 味しみ大根', '汁物・サラダ', 8, 0.3, 0.1, 2],
  // 公式の値（item/104613）。表示に「何個当たり」がないが、卵1個分の値なので1個として登録
  ['7-smoked-nitamago', 'セブン 7P 燻製風 半熟煮たまご（1個）', '卵・乳製品', 73, 6.3, 4.6, 1.3],
  // 商品の表示の値（ユーザーが確認）
  ['7-goma-mushidori-soba', 'セブン ピリ辛濃厚ごまだれ 冷し蒸し鶏そば', '麺', 630, 27.7, 33.1, 58.3],
  // セブン‐イレブン公式サイトの栄養成分（item/104228）
  ['7-tonshabu-salad', 'セブン たんぱく質が摂れる豚しゃぶサラダ', '汁物・サラダ', 131, 18.2, 5.3, 3.6],
  ['7-yuzu-dashi-tonshabu-nabe', 'セブン 柚子とおだしでたべる野菜豚しゃぶ鍋', '汁物・サラダ', 177, 17, 9.2, 8.8],
  ['7-onigiri-tamago-shoyu', 'セブン たまご醤油おむすび', 'おにぎり', 206, 4.7, 4, 38.6],
  ['7-dashimusubi-nikumiso', 'セブン だしむすび 肉味噌 江戸甘味噌使用', 'おにぎり', 201, 4.9, 2.8, 39.9],
  ['7-onigiri-sausage-garlic-mayo', 'セブン 直火焼ソーセージおむすび（ガーリックマヨネーズ）', 'おにぎり', 307, 7, 11.7, 44.2],
  ['7-onigiri-tonkotsu-shoyu-nitamago', 'セブン 濃厚豚骨醤油ご飯 半熟煮玉子おむすび', 'おにぎり', 217, 6.2, 6.3, 34.7],
  ['7-rosu-katsudon', 'セブン 特製ロースかつ丼', '外食・定食', 726, 27.2, 21, 107.1],
  ['7-curry-udon', 'セブン 鰹出汁香る コク旨カレーうどん', '麺', 523, 18.5, 14.1, 80.5],
  ['7-shio-chanko-soup', 'セブン 塩ちゃんこスープ', '汁物・サラダ', 121, 12.3, 5, 7.8],
  ['7-ebi-doria', 'セブン クリーミーソースの海老ドリア', '外食・定食', 412, 13.7, 11.5, 65.1],
];

/** 公式値に置き換えた既存の商品（v12で、目安のままの端末だけ更新する） */
export const UPDATED_TO_OFFICIAL_V12 = ['7-yakitori', '7-zaru-soba', '7-tonjiru', '7-nanachiki'];

/** あとから追加した初期データ（DBのバージョン → 商品id）。既存のDBにはバージョンアップ時にこれだけ足す（消した商品は復活させない） */
export const ADDED_IN: Record<number, string[]> = {
  3: ['7-broccoli-chicken-egg', '7-onigiri-saba'],
  4: [
    'home-savas-soy-cocoa', 'home-boiled-egg', 'belc-pork-belly-karubi', 'belc-cabbage-zaku',
    'belc-cabbage-sengiri-mini', 'belc-salad-chicken-herb', 'belc-sausage-steak',
  ],
  5: ['home-alpron-soy-cookie'],
  6: ['home-moyashi', 'home-enoki'],
  7: ['home-tkg', 'home-natto-gohan'],
  8: ['savas-milk-cocoa-430'],
  9: ['7-mushidori-egg-salad', '7-dressing-koku-onion'],
  11: ['home-pork-broccoli-steam'],
  12: [
    'l-lchiki', 'l-saba-shioyaki', 'l-oden-egg', 'l-oden-atsuage', 'l-oden-daikon',
    '7-tofu-hamburg', '7-nikuyasai', '7-salmon-saikyo', '7-pork-egg-itame', '7-agedori', '7-niku-soba',
    '7-tonshabu-pasta', '7-mushi-mame', '7-oden-egg', '7-oden-atsuage', '7-oden-daikon',
  ],
  13: ['7-smoked-nitamago'],
  15: ['l-chicken-stick-yuzu', 'l-tororo-soba'],
  16: ADDED_LAWSON_V16,
  17: ['l-tofu-stick-konbu'],
  18: ['7-goma-mushidori-soba'],
  19: ['savas-milk-fruit-430'],
  20: ['7-tonshabu-salad'],
  22: ['eo-matsuya-negitama-gyumeshi'],
  23: ['l-tori-liver'],
  24: ['7-chicken-bar-smoke-pepper'],
  25: ['7-ebi-doria'],
  26: ['l-rosu-katsudon'],
  27: ['l-toridango-shirataki-soup'],
  28: ['eo-karaage-1'],
  29: ['cup-tenkaippin-mini'],
  31: ['7-shio-chanko-soup'],
  32: ['eo-yoshinoya-negitama-gyudon', 'eo-yoshinoya-tonjiru'],
  33: ['7-onigiri-tamago-shoyu'],
  34: ['7-rosu-katsudon', '7-zakuchiki-umakara'],
  35: ['home-mabo-chicken-rice'],
  36: ['tori-liver-5'],
  37: ['home-fried-egg'],
  38: ['home-kewpie-arrabbiata'],
  39: ['oikos-pro-240'],
  40: ['home-pasta-100'],
  41: ['7-curry-udon'],
  42: ['home-karaage-skinless'],
  43: ['home-alpron-soy-strawberry'],
  44: ['l-samgyetang-soup'],
  45: ['f-tan-stick-yuzu', 'f-chicken-nanban', 'f-onigiri-benishake'],
  46: ['eo-yoshinoya-kakuni-teishoku'],
  47: ['eo-kashiwa-udon'],
  48: ['l-yakitori-harami-sunagimo'],
  49: ['7-dashimusubi-nikumiso'],
  50: ['belc-potato-salad'],
  51: ['eo-kyubeiya-ninniku-seabura-tsukejiru-udon'],
  52: ['7-yuzu-dashi-tonshabu-nabe'],
  53: ['eo-tokusei-shoyu-ramen', 'eo-ramen-kaedama', 'eo-aburi-chashu-don'],
  54: ['l-bouillabaisse-soup'],
  55: ['l-tonshabu-lettuce-paitan-soup'],
  56: ['7-onigiri-sausage-garlic-mayo'],
  57: ['l-goro-yasai-pot-au-feu'],
  59: ['l-sunagimo-ninniku'],
  60: ['f-fukuchan-tonkotsu-ramen'],
  61: ['f-mentai-mayo-atsuyaki-tamago'],
  62: ['eo-mcd-chee-chee-double-sausage-muffin'],
  63: ['l-cheese-manpuku-noko-buta-ramen'],
  64: ['home-seseri-250'],
  65: ['7-protein20-chicken-bar-smoke-pepper'],
  69: ['home-sanwa-yuba-nabe'],
  71: ['7-onigiri-tonkotsu-shoyu-nitamago'],
  72: ['7-atsugiri-tanshio-80'],
  73: ['l-benop-soft-bar-berry-cheesecake'],
  74: ['eo-ichikakuya-shio-ichiro-ramen'],
  76: ['l-3cheese-ebi-doria'],
  77: ['f-crispy-chicken-plain', 'f-gokuuma-kurobuta-man', 'f-spam-musubi'],
  78: ['f-carbo-gohan'],
  79: ['l-butter-pepper-doria'],
  80: ['home-sunagimo-broccoli'],
  81: ['7-irodori-bento-shiokoji-chicken'],
  84: ['alc-draft-beer-medium', 'alc-beer-350', 'alc-beer-500', 'alc-highball', 'alc-highball-mega', 'alc-lemon-sour', 'alc-chuhai-350', 'alc-strong-350', 'alc-sake-1go', 'alc-shochu-rock', 'alc-wine-glass'],
  85: ['home-rice-bowl', 'home-rice-large', 'home-toast', 'home-shogayaki', 'home-hamburg', 'home-tonkatsu', 'home-karaage-5', 'home-gyoza-6', 'home-yasai-itame', 'home-mabo-tofu', 'home-nikujaga', 'home-chikuzenni', 'home-salmon', 'home-saba', 'home-sanma', 'home-buri-teri', 'home-sashimi-tuna', 'home-sashimi-mori', 'home-dashimaki', 'home-curry', 'home-oyakodon', 'home-gyudon', 'home-yakisoba', 'home-udon-kake', 'home-yosenabe', 'home-sukiyaki', 'home-tonjiru', 'home-kabocha-ni', 'home-kinpira', 'home-ohitashi', 'home-potesara-80', 'home-salad-dressing'],
};

// ファミリーマート
const famima: Row[] = [
  ['f-tan-stick-yuzu', 'ファミマ 炭火焼きタンスティック 柚子こしょう', 'チキン・肉', 78, 9.4, 3.4, 2.4],
  ['f-chicken-nanban', 'ファミマ 甘酢たれとタルタルソースのチキン南蛮', 'チキン・肉', 265, 13.8, 16.5, 15.3],
  ['f-onigiri-benishake', 'ファミマ 手巻 紅しゃけ', 'おにぎり', 174, 4.7, 1.3, 35.8],
  ['f-fukuchan-tonkotsu-ramen', 'ファミマル ふくちゃんラーメン監修 コクとキレの豚骨ラーメン', '麺', 496, 12.5, 19.9, 66.8],
  ['f-mentai-mayo-atsuyaki-tamago', 'ファミマル だしがじゅわ！明太マヨ厚焼き玉子', '卵・乳製品', 180, 11.7, 12.2, 6.1],
  // 公式の値（0250610）
  ['f-crispy-chicken-plain', 'ファミマ クリスピーチキン（プレーン）', 'ホットスナック', 183, 12.2, 9.6, 11.9],
  // 公式ページを確かめられなかったので、紹介記事の値を目安にする
  ['f-gokuuma-kurobuta-man', 'ファミマ 極旨 黒豚まん', 'ホットスナック', 258, 9.5, 7.7, 37.6],
  ['f-spam-musubi', 'ファミマ SPAMむすび', 'おにぎり', 376, 10.4, 16.7, 46.5],
  // kcal（336）は紹介記事の値。P・F・C は表示が見つからないため、もち麦ごはん・チーズ・ベーコン・卵黄風ソースから見積もり
  ['f-carbo-gohan', 'ファミマル 4種のチーズで濃厚 カルボごはん（冷凍）', '外食・定食', 336, 11, 13, 44],
];

// どのコンビニでも買えるもの
const common: Row[] = [
  ['savas-milk', 'ザバス ミルクプロテイン 脂肪0 200ml', 'プロテイン', 102, 15, 0, 10.5],
  ['savas-milk-cocoa-430', 'ザバス MILK PROTEIN 脂肪0 ココア味 430ml', 'プロテイン', 160, 20, 0, 20],
  ['savas-milk-fruit-430', 'ザバス MILK PROTEIN 脂肪0 フルーツミックス風味 430ml', 'プロテイン', 135, 20, 0, 15.8],
  ['cup-tenkaippin-mini', 'サッポロ一番 名店の味 天下一品 京都濃厚鶏白湯 ミニ（56g）', '麺', 250, 5.4, 11.7, 30.8],
  // 脂質は文字認識で欠けていたため、熱量・たんぱく質・炭水化物から逆算（7.1g）
  ['tori-liver-5', '新・炭火焼鳥レバー（5本入り）', 'チキン・肉', 254, 32.9, 7.1, 14.7],
  ['oikos-pro-240', 'オイコス PRO（1本240ml）', 'プロテイン', 138, 25, 0, 9.6],
  ['natto', '納豆', '卵・乳製品', 90, 8, 4.5, 6],
  ['tofu', '豆腐', '卵・乳製品', 80, 7, 4.5, 2.5],
  ['banana', 'バナナ', 'その他', 90, 1, 0.2, 22],
  // お酒（目安）。kcal にはアルコールの分が入るので、P・F・C を足しても kcal にならない
  ['alc-draft-beer-medium', '生ビール（中ジョッキ）', 'お酒', 175, 1.3, 0, 13.5],
  ['alc-beer-350', '缶ビール（350ml）', 'お酒', 140, 1.1, 0, 10.9],
  ['alc-beer-500', '缶ビール（500ml）', 'お酒', 200, 1.5, 0, 15.5],
  ['alc-highball', 'ハイボール（ジョッキ）', 'お酒', 90, 0, 0, 0],
  ['alc-highball-mega', 'ハイボール（メガ・大ジョッキ）', 'お酒', 200, 0, 0, 0],
  ['alc-lemon-sour', 'レモンサワー（ジョッキ）', 'お酒', 120, 0, 0, 8],
  ['alc-chuhai-350', '缶チューハイ（350ml・5%）', 'お酒', 160, 0, 0, 14],
  ['alc-strong-350', 'ストロング缶チューハイ（350ml・9%）', 'お酒', 200, 0, 0, 10],
  ['alc-sake-1go', '日本酒（1合）', 'お酒', 193, 0.7, 0, 8.8],
  ['alc-shochu-rock', '焼酎（ロック・水割り 1杯）', 'お酒', 110, 0, 0, 0],
  ['alc-wine-glass', 'ワイン（グラス1杯）', 'お酒', 90, 0.1, 0, 2.4],
];

// 出社日の夜に、外で食べる・家の作り置きを食べるとき用
const other: Row[] = [
  ['eo-grilled-fish', '焼き魚定食（ご飯少なめ）', '外食・定食', 600, 35, 15, 75],
  ['eo-sashimi', '刺身定食', '外食・定食', 600, 38, 10, 88],
  ['eo-ginger-pork', '生姜焼き定食', '外食・定食', 850, 32, 35, 100],
  ['eo-gyudon', '牛丼 並', '外食・定食', 650, 20, 20, 95],
  ['eo-chicken-teishoku', '鶏むね・ささみ系の定食', '外食・定食', 650, 40, 12, 90],
  ['eo-salad', '生野菜サラダ（外食）', '外食・定食', 30, 1, 0.3, 6],
  ['eo-yoshinoya-negitama-gyudon', '吉野家 ねぎ玉牛丼（並盛）', '外食・定食', 775, 25.5, 24.5, 110.5],
  // PFCは概算、kcalはPFCから計算（4×P＋9×F＋4×C）
  ['eo-kashiwa-udon', 'かしわうどん', '麺', 467, 21, 7, 80],
  ['eo-kyubeiya-ninniku-seabura-tsukejiru-udon', '久兵衛屋 旨辛にんにく背脂肉つけ汁うどん（並盛）', '麺', 740, 24, 34, 86],
  // 推定値なので目安
  ['eo-ichikakuya-shio-ichiro-ramen', '壱角家 塩壱郎ラーメン（並）', '麺', 800, 32.5, 30, 85],
  ['eo-mcd-chee-chee-double-sausage-muffin', 'マクドナルド チーチーダブチソーセージマフィン', '外食・定食', 745, 30.6, 54.6, 32.7],
  // お店で見た「約」の値なので目安。チャーシュー丼の炭水化物は表示がないため、kcal・P・F から計算（(480−22×4−18×9)÷4）
  ['eo-tokusei-shoyu-ramen', '特製醤油らぁ麺（鴨×大山鶏出汁・焼き豚・鶏むね・卵）', '麺', 650, 35, 20, 75],
  ['eo-ramen-kaedama', '替え玉（1玉）', '麺', 340, 9, 2, 68],
  ['eo-aburi-chashu-don', '炙りチャーシュー丼', '外食・定食', 480, 22, 18, 57.5],
  ['eo-yoshinoya-kakuni-teishoku', '吉野家 厚切り豚角煮牛小鉢定食', '外食・定食', 1291, 39.5, 76.4, 114],
  ['eo-yoshinoya-tonjiru', '吉野家 豚汁', '汁物・サラダ', 200, 9, 12, 13],
  // 鶏もも唐揚げ 1個（約30g）の一般的な目安
  ['eo-karaage-1', '唐揚げ（1個・約30g）', 'チキン・肉', 80, 5, 5, 3.5],
  ['eo-matsuya-negitama-gyumeshi', '松屋 ネギたっぷり旨辛ネギたま牛めし', '外食・定食', 821, 24.7, 36.2, 94.5],
  ['home-chicken', '鶏むねソテー（作り置き1枚分）', '自炊', 300, 58, 5, 5],
  ['home-rice-150', 'パックご飯 150g', '自炊', 220, 3, 0.5, 51],
  ['home-broccoli', '冷凍ブロッコリー 100g', '自炊', 30, 4, 0.5, 4],
  ['home-savas-soy-cocoa', 'SAVAS ソイプロテイン ココア味（1杯21g）', '自炊', 80, 15, 0.5, 3.5],
  ['home-boiled-egg', 'ゆで卵（自炊・1個）', '自炊', 75, 6, 5, 0.3],
  ['belc-pork-belly-karubi', 'ベルク メキシコ産豚肉バラカルビ 焼肉 小（1パック）', '自炊', 550, 21, 53, 0.2],
  ['belc-cabbage-zaku', 'ベルク ざく切りキャベツ（1袋）', '自炊', 32, 2, 0.3, 8],
  ['belc-cabbage-sengiri-mini', 'ベルク 千切りキャベツ ミニ（1袋）', '自炊', 20, 1, 0.2, 5],
  ['belc-salad-chicken-herb', 'ベルク サラダチキン ハーブ', '自炊', 110, 24, 1.5, 1],
  ['belc-sausage-steak', 'ベルク あらびきソーセージステーキ（100g）', '自炊', 320, 12, 29, 3],
  ['belc-potato-salad', 'ベルク ポテトサラダ', '自炊', 370, 6.7, 23.4, 32.6],
  // 卵1個（M・約50g）＋油 約2g で計算
  ['home-fried-egg', '目玉焼き（卵1個）', '自炊', 90, 6.1, 7.1, 0.2],
  // 日本食品標準成分表（マカロニ・スパゲッティ 乾）より
  ['home-pasta-100', 'パスタ（乾麺100g）', '自炊', 347, 12.9, 1.8, 73.1],
  // 皮なし鶏むね肉（約1枚）を片栗粉・醤油・酒・生姜・にんにくで揚げた合計の目安
  ['home-karaage-skinless', '鶏むね肉の唐揚げ（皮なし・1枚分）', '自炊', 540, 60, 30.3, 10.8],
  // 「約」の値なので目安
  ['home-seseri-250', 'せせり（250g）', '自炊', 523, 41.5, 39.8, 0],
  ['home-sanwa-yuba-nabe', '三和豆水庵 とろける湯葉鍋 鰹と昆布のおだし（1セット）', '自炊', 315, 24.7, 18.5, 13.3],
  // 砂肝150g（生 100gあたり86kcal・P18.3・F1.8）＋ブロッコリー100g（茹で）＋油 大さじ1 で計算
  ['home-sunagimo-broccoli', '砂肝とブロッコリー炒め（1皿・砂肝150g）', '自炊', 270, 31.4, 15.1, 4.3],
  // 実家などの家庭料理。1人前の一般的な量で見積もった目安（量が違えば数量で調整）
  ['home-rice-bowl', 'ご飯（茶碗1杯 150g）', '家庭料理', 234, 3.8, 0.5, 55.7],
  ['home-rice-large', 'ご飯（大盛り 250g）', '家庭料理', 390, 6.3, 0.8, 92.8],
  ['home-toast', '食パン（6枚切り1枚）', '家庭料理', 149, 5.3, 2.5, 27.8],
  ['home-shogayaki', '豚の生姜焼き（豚ロース100g）', '家庭料理', 300, 19, 20, 9],
  ['home-hamburg', 'ハンバーグ（150g・ソース込み）', '家庭料理', 420, 22, 28, 18],
  ['home-tonkatsu', 'とんかつ（ロース120g・ソース込み）', '家庭料理', 500, 24, 35, 18],
  ['home-karaage-5', '鶏の唐揚げ（5個 150g）', '家庭料理', 430, 25, 27, 18],
  ['home-gyoza-6', '餃子（6個）', '家庭料理', 300, 12, 15, 30],
  ['home-yasai-itame', '野菜炒め（豚肉入り）', '家庭料理', 250, 12, 17, 12],
  ['home-mabo-tofu', '麻婆豆腐（ご飯なし）', '家庭料理', 300, 18, 20, 10],
  ['home-nikujaga', '肉じゃが', '家庭料理', 300, 12, 10, 38],
  ['home-chikuzenni', '筑前煮', '家庭料理', 180, 10, 6, 20],
  ['home-salmon', '焼き鮭（1切れ 80g）', '家庭料理', 160, 18, 9, 0.1],
  ['home-saba', 'さばの塩焼き（半身 100g）', '家庭料理', 250, 21, 17, 0.3],
  ['home-sanma', 'さんまの塩焼き（1尾）', '家庭料理', 290, 17, 23, 0.1],
  ['home-buri-teri', 'ぶりの照り焼き（1切れ 80g）', '家庭料理', 260, 18, 15, 8],
  ['home-sashimi-tuna', '刺身 まぐろ赤身（80g）', '家庭料理', 100, 21, 1, 0.1],
  ['home-sashimi-mori', '刺身 盛り合わせ（3種 約100g）', '家庭料理', 180, 25, 7, 1],
  ['home-dashimaki', '卵焼き（卵2個分）', '家庭料理', 180, 12, 12, 4],
  ['home-curry', 'カレーライス（ご飯250g）', '家庭料理', 750, 18, 22, 115],
  ['home-oyakodon', '親子丼（ご飯250g）', '家庭料理', 650, 28, 15, 95],
  ['home-gyudon', '牛丼（ご飯250g）', '家庭料理', 700, 22, 22, 98],
  ['home-yakisoba', '焼きそば（1人前）', '家庭料理', 550, 16, 20, 75],
  ['home-udon-kake', 'かけうどん（1玉）', '家庭料理', 330, 9, 1.5, 65],
  ['home-yosenabe', '寄せ鍋（1人前・しめなし）', '家庭料理', 350, 30, 12, 25],
  ['home-sukiyaki', 'すき焼き（1人前・卵込み）', '家庭料理', 600, 30, 35, 35],
  ['home-tonjiru', '豚汁（1杯）', '家庭料理', 150, 8, 8, 10],
  ['home-kabocha-ni', 'かぼちゃの煮物（小鉢）', '家庭料理', 120, 2, 0.3, 26],
  ['home-kinpira', 'きんぴらごぼう（小鉢）', '家庭料理', 90, 1.5, 4, 12],
  ['home-ohitashi', 'ほうれん草のおひたし（小鉢）', '家庭料理', 25, 2, 0.3, 3],
  ['home-potesara-80', 'ポテトサラダ（小鉢 80g）', '家庭料理', 120, 1.6, 8, 10],
  ['home-salad-dressing', 'サラダ（ドレッシング込み）', '家庭料理', 80, 1.5, 6, 5],
  ['home-kewpie-arrabbiata', 'キユーピー アラビアータ ソース（1人前・ソースのみ）', '自炊', 101, 2.2, 5.5, 10.6],
  // kcalは表示のPFCから計算（4×P＋9×F＋4×C）
  ['home-alpron-soy-strawberry', 'ALPRON ソイプロテイン ストロベリー風味（1杯30g）', '自炊', 112, 20.5, 0.8, 5.8],
  ['home-alpron-soy-cookie', 'ALPRON ソイプロテイン クッキー&クリーム味（1杯30g）', '自炊', 115, 20, 2, 4.5],
  ['home-moyashi', 'もやし（1袋200g）', '自炊', 30, 3.4, 0.2, 5.2],
  ['home-enoki', 'えのき（1袋100g）', '自炊', 34, 2.7, 0.2, 7.6],
  // ご飯はパックご飯150gで計算
  ['home-tkg', '卵かけご飯（ご飯150g＋卵1個）', '自炊', 300, 9.4, 5.5, 52],
  ['home-natto-gohan', '納豆かけご飯（ご飯150g＋納豆1パック）', '自炊', 320, 11, 5, 59],
  // 豚こま150g＋ブロッコリー100g＋ポン酢で計算
  // 鶏ひき肉150g（171kcal/100g）＋もめん豆腐150g＋麻婆豆腐の素1人前＋パックご飯150gで計算
  ['home-mabo-chicken-rice', '鶏ひき肉の麻婆豆腐＋ご飯（鶏ひき肉150g）', '自炊', 647, 41.8, 29.4, 58.8],
  ['home-pork-broccoli-steam', '豚こま肉とブロッコリーのレンジ蒸し（豚こま150g）', '自炊', 375, 31.5, 24.5, 7.3],
];

const build = (rows: Row[], store: Store): Product[] =>
  rows.map(([id, name, category, kcal, protein, fat, carbs]) => ({
    id, name, category, store, kcal, protein, fat, carbs, estimate: !VERIFIED.has(id), favorite: false, useCount: 0,
  }));

export const SEED_PRODUCTS: Product[] = [
  ...build(lawson, 'lawson'),
  ...build(seven, 'seven'),
  ...build(famima, 'famima'),
  ...build(common, 'common'),
  ...build(other, 'other'),
];

export const SEED_BY_ID = new Map(SEED_PRODUCTS.map((p) => [p.id, p]));
