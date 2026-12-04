import Dexie, { type Table } from 'dexie';
import type { CategoryRule, DayRecord, Exercise, Expense, MealItem, MealRecord, MySet, Product, Settings, WorkoutSet } from './types';
import { ADDED_IN, SEED_BY_ID, SEED_PRODUCTS, UPDATED_TO_OFFICIAL_V12, UPDATED_TO_OFFICIAL_V16 } from './data/products';
import { ASSIST_EXERCISES, CARRY_OVER_IDS, DEFAULT_MENU_A, DEFAULT_MENU_B, SEED_CATEGORY, SEED_EXERCISES, carryOverByName } from './data/exercises';
import { todayISO } from './lib/date';
import { movePullBackToB, restoreMenu } from './lib/menuRestore';
import { categoryOf, menuSlots, optionsOf } from './lib/exerciseCategory';

export const DB_NAME = 'my-grown';

export function defaultSettings(startDate = todayISO()): Settings {
  return {
    id: 'main',
    startDate,
    goalDate: '2026-11-30',
    trainKcal: 2000,
    trainProtein: 135,
    restKcal: 1750,
    restProtein: 120,
    trainWeekdays: [1, 3, 5, 6, 0], // 月・水・金・土・日
    restSeconds: 90,
    breakfastTime: '07:30',
    lunchTime: '12:00',
    dinnerTime: '21:00',
    gymTime: '19:00',
    menuA: DEFAULT_MENU_A,
    menuB: DEFAULT_MENU_B,
  };
}

/** あとから増えた設定項目（朝ごはんの時刻など）を既定値で補う。古いデータ・古いバックアップ用 */
export function withSettingDefaults(s: Partial<Settings> & Pick<Settings, 'startDate'>): Settings {
  return { ...defaultSettings(s.startDate), ...s };
}

export class AppDB extends Dexie {
  settings!: Table<Settings, string>;
  products!: Table<Product, string>;
  mySets!: Table<MySet, string>;
  days!: Table<DayRecord, string>;
  meals!: Table<MealRecord, string>;
  exercises!: Table<Exercise, string>;
  workoutSets!: Table<WorkoutSet, string>;
  expenses!: Table<Expense, string>;
  categoryRules!: Table<CategoryRule, string>;

  constructor(name = DB_NAME) {
    super(name);
    this.version(1).stores({
      settings: 'id',
      products: 'id, category',
      mySets: 'id',
      days: 'date',
      meals: 'id, date',
      exercises: 'id',
      workoutSets: 'id, date, exerciseId',
    });
    // v2: セブン・外食の商品と PFC（脂質・炭水化物）を追加
    this.version(2)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        await products.toCollection().modify((p) => { Object.assign(p, normalizeProduct(p)); });
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => !have.has(p.id)));
        await tx.table<MealRecord, string>('meals').toCollection().modify((m) => { m.items = m.items.map(fillItemPFC); });
      });
    // v3: セブンの商品（ブロッコリーチキンエッグ、炭火焼さばおむすび）
    // v4: 自炊の商品（SAVASソイ、ゆで卵、ベルクの豚バラ・キャベツ・サラダチキン・ソーセージ）
    // v5: ALPRON ソイプロテイン クッキー&クリーム味
    // v6: もやし、えのき
    // v7: 卵かけご飯、納豆かけご飯
    // v8: ザバス MILK PROTEIN ココア味 430ml
    // v9: セブン 蒸し鶏と玉子のサラダ、コク旨玉ねぎドレッシング
    for (const version of [3, 4, 5, 6, 7, 8, 9]) {
      this.version(version)
        .stores({})
        .upgrade(async (tx) => {
          const products = tx.table<Product, string>('products');
          const have = new Set(await products.toCollection().primaryKeys());
          await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[version].includes(p.id) && !have.has(p.id)));
        });
    }
    // v10: セブンの蒸し鶏と玉子のサラダ・コク旨玉ねぎドレッシングを公式の栄養成分に更新（自分で数値を書き換えていたらそのまま）
    this.version(10)
      .stores({})
      .upgrade(async (tx) => {
        for (const id of ['7-mushidori-egg-salad', '7-dressing-koku-onion']) {
          const seed = SEED_BY_ID.get(id)!;
          await tx.table<Product, string>('products').where('id').equals(id).modify((p) => {
            if (!p.estimate) return;
            Object.assign(p, { name: seed.name, kcal: seed.kcal, protein: seed.protein, fat: seed.fat, carbs: seed.carbs, estimate: false });
          });
        }
      });
    // v11: 豚こま肉とブロッコリーのレンジ蒸し
    this.version(11)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[11].includes(p.id) && !have.has(p.id)));
      });
    // v12: セブン・ローソンの商品を追加し、セブンの焼き鳥・ざるそば・豚汁・ななチキを公式の栄養成分に更新
    this.version(12)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[12].includes(p.id) && !have.has(p.id)));
        for (const id of UPDATED_TO_OFFICIAL_V12) {
          const seed = SEED_BY_ID.get(id)!;
          await products.where('id').equals(id).modify((p) => {
            if (!p.estimate) return; // 自分で書き換えた値は残す
            Object.assign(p, { name: seed.name, kcal: seed.kcal, protein: seed.protein, fat: seed.fat, carbs: seed.carbs, estimate: false });
          });
        }
      });
    // v13: セブン 7P 燻製風 半熟煮たまご
    this.version(13)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[13].includes(p.id) && !have.has(p.id)));
      });
    // v14: 支出（レシート）と、品名→費目の覚え書き
    this.version(14).stores({
      expenses: 'id, date',
      categoryRules: 'name',
    });
    // v15: ローソン サラダチキンスティック 柚子こしょう・冷しとろろそば
    this.version(15)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[15].includes(p.id) && !have.has(p.id)));
      });
    // v16: ローソンの商品を増やし、今ある商品もローソン公式サイトの栄養成分に見直す
    this.version(16)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[16].includes(p.id) && !have.has(p.id)));
        for (const id of UPDATED_TO_OFFICIAL_V16) {
          const seed = SEED_BY_ID.get(id)!;
          await products.where('id').equals(id).modify((p) => {
            if (!p.estimate) return; // 自分で書き換えた値は残す
            Object.assign(p, { name: seed.name, kcal: seed.kcal, protein: seed.protein, fat: seed.fat, carbs: seed.carbs, estimate: false });
          });
        }
      });
    // v17: ローソン 豆腐スティック 旨み昆布
    this.version(17)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[17].includes(p.id) && !have.has(p.id)));
      });
    // v18: セブン ピリ辛濃厚ごまだれ 冷し蒸し鶏そば
    this.version(18)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[18].includes(p.id) && !have.has(p.id)));
      });
    // v19: ザバス ミルクプロテイン 脂肪0 フルーツミックス風味 430ml
    this.version(19)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[19].includes(p.id) && !have.has(p.id)));
      });
    // v20: セブン たんぱく質が摂れる豚しゃぶサラダ
    this.version(20)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[20].includes(p.id) && !have.has(p.id)));
      });
    // v21: レッグエクステンションのマシンは1段階4kg（32kgの次が36kg）。自分で変えていなければ合わせる
    this.version(21)
      .stores({})
      .upgrade(async (tx) => {
        await tx.table<Exercise, string>('exercises').where('id').equals('leg-extension').modify((e) => {
          if (e.increment === 5) e.increment = 4;
        });
      });
    // v22: 松屋 ネギたっぷり旨辛ネギたま牛めし
    this.version(22)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[22].includes(p.id) && !have.has(p.id)));
      });
    // v23: ローソン 炭火香る！鶏レバー焼
    this.version(23)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[23].includes(p.id) && !have.has(p.id)));
      });
    // v24: セブン 糖質0gサラダチキンバー スモークペッパー
    this.version(24)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[24].includes(p.id) && !have.has(p.id)));
      });
    // v25: セブン クリーミーソースの海老ドリア
    this.version(25)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[25].includes(p.id) && !have.has(p.id)));
      });
    // v26: ローソン とろーりたまごの三元豚厚切りロースカツ丼
    this.version(26)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[26].includes(p.id) && !have.has(p.id)));
      });
    // v27: ローソン 鶏団子としらたき麺の和風スープ
    this.version(27)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[27].includes(p.id) && !have.has(p.id)));
      });
    // v28: 唐揚げ（1個）
    this.version(28)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[28].includes(p.id) && !have.has(p.id)));
      });
    // v29: サッポロ一番 天下一品 京都濃厚鶏白湯 ミニ
    this.version(29)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[29].includes(p.id) && !have.has(p.id)));
      });
    // v30: アシスト懸垂マシンは数値が大きいほど楽。上達したら補助を減らす種目として印を付ける
    this.version(30)
      .stores({})
      .upgrade(async (tx) => {
        await tx.table<Exercise, string>('exercises').where('id').anyOf(ASSIST_EXERCISES).modify((e) => { e.assist = true; });
      });
    // v31: セブン 塩ちゃんこスープ
    this.version(31)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[31].includes(p.id) && !have.has(p.id)));
      });
    // v32: 吉野家 ねぎ玉牛丼（並盛）・豚汁
    this.version(32)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[32].includes(p.id) && !have.has(p.id)));
      });
    // v33: セブン たまご醤油おむすび
    this.version(33)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[33].includes(p.id) && !have.has(p.id)));
      });
    // v34: セブン 特製ロースかつ丼・ザクチキ（魅惑のうま辛）
    this.version(34)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[34].includes(p.id) && !have.has(p.id)));
      });
    // v35: 鶏ひき肉の麻婆豆腐＋ご飯
    this.version(35)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[35].includes(p.id) && !have.has(p.id)));
      });
    // v36: 新・炭火焼鳥レバー（5本入り）
    this.version(36)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[36].includes(p.id) && !have.has(p.id)));
      });
    // v37: 目玉焼き（卵1個）
    this.version(37)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[37].includes(p.id) && !have.has(p.id)));
      });
    // v38: キユーピー アラビアータ ソース
    this.version(38)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[38].includes(p.id) && !have.has(p.id)));
      });
    // v39: オイコス PRO（240ml）
    this.version(39)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[39].includes(p.id) && !have.has(p.id)));
      });
    // v40: パスタ（乾麺100g）
    this.version(40)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[40].includes(p.id) && !have.has(p.id)));
      });
    // v41: セブン 鰹出汁香る コク旨カレーうどん
    this.version(41)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[41].includes(p.id) && !have.has(p.id)));
      });
    // v42: 鶏むね肉の唐揚げ（皮なし）
    this.version(42)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[42].includes(p.id) && !have.has(p.id)));
      });
    // v43: ALPRON ソイプロテイン ストロベリー風味
    this.version(43)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[43].includes(p.id) && !have.has(p.id)));
      });
    // v44: ローソン もち麦入り たんぱく質たっぷり参鶏湯風スープ
    this.version(44)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[44].includes(p.id) && !have.has(p.id)));
      });
    // v45: ファミリーマートの商品（炭火焼きタンスティック 柚子こしょう・チキン南蛮・手巻 紅しゃけ）
    this.version(45)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[45].includes(p.id) && !have.has(p.id)));
      });
    // v46: 吉野家 厚切り豚角煮牛小鉢定食
    this.version(46)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[46].includes(p.id) && !have.has(p.id)));
      });
    // v47: かしわうどん
    this.version(47)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[47].includes(p.id) && !have.has(p.id)));
      });
    // v48: ローソン 炭火焼鳥2種 ハラミ＆砂肝
    this.version(48)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[48].includes(p.id) && !have.has(p.id)));
      });
    // v49: セブン だしむすび 肉味噌
    this.version(49)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[49].includes(p.id) && !have.has(p.id)));
      });
    // v50: ベルク ポテトサラダ
    this.version(50)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[50].includes(p.id) && !have.has(p.id)));
      });
    // v51: 久兵衛屋 旨辛にんにく背脂肉つけ汁うどん
    this.version(51)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[51].includes(p.id) && !have.has(p.id)));
      });
    // v52: セブン 柚子とおだしでたべる野菜豚しゃぶ鍋
    this.version(52)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[52].includes(p.id) && !have.has(p.id)));
      });
    // v53: 特製醤油らぁ麺・替え玉・炙りチャーシュー丼
    this.version(53)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[53].includes(p.id) && !have.has(p.id)));
      });
    // v54: ローソン ブイヤベーススープ
    this.version(54)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[54].includes(p.id) && !have.has(p.id)));
      });
    // v55: ローソン 豚しゃぶとレタスの白湯スープ
    this.version(55)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[55].includes(p.id) && !have.has(p.id)));
      });
    // v56: セブン 直火焼ソーセージおむすび
    this.version(56)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[56].includes(p.id) && !have.has(p.id)));
      });
    // v57: ローソン ごろっと野菜のポトフ
    this.version(57)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[57].includes(p.id) && !have.has(p.id)));
      });
    // v58: 間違えて外した「引く日（メニューB）」の種目を、トレの記録から戻す（今ある種目はそのまま）
    this.version(58)
      .stores({})
      .upgrade(async (tx) => {
        const settingsTable = tx.table<Settings, string>('settings');
        const s = await settingsTable.get('main');
        if (!s) return;
        const menuB = restoreMenu({
          menu: 'B',
          current: s.menuB ?? [],
          other: s.menuA ?? [],
          defaults: DEFAULT_MENU_B,
          days: await tx.table<DayRecord, string>('days').toArray(),
          sets: await tx.table<WorkoutSet, string>('workoutSets').toArray(),
          exerciseIds: new Set(await tx.table<Exercise, string>('exercises').toCollection().primaryKeys()),
        });
        if (menuB.length !== (s.menuB ?? []).length) await settingsTable.update('main', { menuB });
      });
    // v59: ローソン 若鶏の砂肝にんにく
    this.version(59)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[59].includes(p.id) && !have.has(p.id)));
      });
    // v60: ファミマ ふくちゃんラーメン監修 豚骨ラーメン
    this.version(60)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[60].includes(p.id) && !have.has(p.id)));
      });
    // v61: ファミマ 明太マヨ厚焼き玉子
    this.version(61)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[61].includes(p.id) && !have.has(p.id)));
      });
    // v62: マクドナルド チーチーダブチソーセージマフィン
    this.version(62)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[62].includes(p.id) && !have.has(p.id)));
      });
    // v63: ローソン とろ〜りチーズ満腹濃厚豚ラーメン
    this.version(63)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[63].includes(p.id) && !have.has(p.id)));
      });
    // v64: せせり（250g）
    this.version(64)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[64].includes(p.id) && !have.has(p.id)));
      });
    // v65: セブン たんぱく質20gチキンバー（スモークペッパー）
    this.version(65)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[65].includes(p.id) && !have.has(p.id)));
      });
    // v66: 種目に分類（胸・背中・肩・腕・脚・お腹）を付ける。初期の種目だけ。自分で付けた分類はそのまま
    this.version(66)
      .stores({})
      .upgrade(async (tx) => {
        await tx.table<Exercise, string>('exercises').toCollection().modify((e) => {
          if (!e.category && SEED_CATEGORY[e.id]) e.category = SEED_CATEGORY[e.id];
        });
      });
    // v67: 代わりの種目を1つ（altId）から複数（altIds）に。同じ枠で何種目からでも選べるように
    this.version(67)
      .stores({})
      .upgrade(async (tx) => {
        await tx.table<Exercise, string>('exercises').toCollection().modify((e) => {
          if (!e.altIds && e.altId) e.altIds = [e.altId];
          delete e.altId;
        });
      });
    // v68: ほかの枠で選べる種目として入っている種目を、メニューの別の枠からは外す（二重に出ないように）
    this.version(68)
      .stores({})
      .upgrade(async (tx) => {
        const settingsTable = tx.table<Settings, string>('settings');
        const s = await settingsTable.get('main');
        if (!s) return;
        const exercises = new Map((await tx.table<Exercise, string>('exercises').toArray()).map((e) => [e.id, e]));
        const menuA = menuSlots(s.menuA ?? [], exercises);
        const menuB = menuSlots(s.menuB ?? [], exercises);
        if (menuA.length !== (s.menuA ?? []).length || menuB.length !== (s.menuB ?? []).length) await settingsTable.update('main', { menuA, menuB });
      });
    // v69: 三和豆水庵 とろける湯葉鍋
    this.version(69)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[69].includes(p.id) && !have.has(p.id)));
      });
    // v70: 押す日（メニューA）に入ってしまったラットプルダウンなど引く日の背中の種目を、引く日（メニューB）へ移す
    this.version(70)
      .stores({})
      .upgrade(async (tx) => {
        const settingsTable = tx.table<Settings, string>('settings');
        const s = await settingsTable.get('main');
        if (!s) return;
        const exercises = new Map((await tx.table<Exercise, string>('exercises').toArray()).map((e) => [e.id, e]));
        const moved = movePullBackToB({
          menuA: s.menuA ?? [],
          menuB: s.menuB ?? [],
          pullBackIds: DEFAULT_MENU_B.filter((id) => SEED_CATEGORY[id] === '背中'),
          optionsOf: (id) => { const e = exercises.get(id); return e ? optionsOf(e) : []; },
        });
        if (moved.menuA.length !== (s.menuA ?? []).length) await settingsTable.update('main', moved);
      });
    // v71: セブン 濃厚豚骨醤油ご飯 半熟煮玉子おむすび
    this.version(71)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[71].includes(p.id) && !have.has(p.id)));
      });
    // v72: セブンプレミアム 厚切りタン塩焼き
    this.version(72)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[72].includes(p.id) && !have.has(p.id)));
      });
    // v73: ベノプ ソフトバー ベリーベリーチーズケーキ
    this.version(73)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[73].includes(p.id) && !have.has(p.id)));
      });
    // v74: 壱角家 塩壱郎ラーメン
    this.version(74)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[74].includes(p.id) && !have.has(p.id)));
      });
    // v75: スミスマシン チェストプレスを追加し、胸の枠（チェストプレス）で選べるようにする
    this.version(75)
      .stores({})
      .upgrade(async (tx) => {
        const table = tx.table<Exercise, string>('exercises');
        const seed = SEED_EXERCISES.find((e) => e.id === 'smith-chest-press')!;
        const { altIds: _, ...plain } = seed;
        if (!(await table.get(seed.id))) await table.add(plain);
        // チェストプレスがメニューになければ、押す日の最初の胸の種目の枠に入れる
        const s = await tx.table<Settings, string>('settings').get('main');
        const all = new Map((await table.toArray()).map((e) => [e.id, e]));
        const menus = [...(s?.menuA ?? []), ...(s?.menuB ?? [])];
        const slotId = menus.includes('chest-press') ? 'chest-press'
          : (s?.menuA ?? []).find((id) => { const e = all.get(id); return e && categoryOf(e) === '胸'; }) ?? 'chest-press';
        const slot = all.get(slotId);
        if (slot && slot.id !== seed.id && !optionsOf(slot).includes(seed.id)) await table.update(slotId, { altIds: [...optionsOf(slot), seed.id] });
      });
    // v76: ローソン 3種チーズ仕立て 海老ドリア
    this.version(76)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[76].includes(p.id) && !have.has(p.id)));
      });
    // v77: ファミマ クリスピーチキン・極旨 黒豚まん・SPAMむすび
    this.version(77)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[77].includes(p.id) && !have.has(p.id)));
      });
    // v78: ファミマル 4種のチーズで濃厚 カルボごはん
    this.version(78)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[78].includes(p.id) && !have.has(p.id)));
      });
    // v79: ローソン じゅわっとバターのペッパードリア
    this.version(79)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[79].includes(p.id) && !have.has(p.id)));
      });
    // v80: 砂肝とブロッコリー炒め
    this.version(80)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[80].includes(p.id) && !have.has(p.id)));
      });
    // v81: セブン 11種類の彩り弁当 鶏むね肉の塩麹焼き
    this.version(81)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[81].includes(p.id) && !have.has(p.id)));
      });
    // v82: ジムを変えても記録を引き継ぐ種目（スミス・ダンベル・パワーラックなど）に印を付ける。自分で決めた分はそのまま
    this.version(82)
      .stores({})
      .upgrade(async (tx) => {
        await tx.table<Exercise, string>('exercises').toCollection().modify((e) => {
          if (e.carryOver !== undefined) return;
          if (CARRY_OVER_IDS.includes(e.id) || (!SEED_CATEGORY[e.id] && carryOverByName(e.name))) e.carryOver = true;
        });
      });
    // v83: 新しいジムで使う種目（パワーラック ベンチプレス・ダンベル種目・アシスト ディップスなど）を足す
    this.version(83)
      .stores({})
      .upgrade(async (tx) => {
        const table = tx.table<Exercise, string>('exercises');
        const have = new Set(await table.toCollection().primaryKeys());
        const ids = ['rack-bench-press', 'plate-leg-press', 'dumbbell-shoulder-press', 'assisted-dips', 'dumbbell-lateral', 'dumbbell-curl'];
        await table.bulkAdd(SEED_EXERCISES.filter((e) => ids.includes(e.id) && !have.has(e.id)));
      });
    // v84: お酒（生ビール・ハイボール・サワーなど）を足す
    this.version(84)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[84].includes(p.id) && !have.has(p.id)));
      });
    // v85: 家庭料理（実家のごはんなど）を1人前の目安で足す
    this.version(85)
      .stores({})
      .upgrade(async (tx) => {
        const products = tx.table<Product, string>('products');
        const have = new Set(await products.toCollection().primaryKeys());
        await products.bulkAdd(SEED_PRODUCTS.filter((p) => ADDED_IN[85].includes(p.id) && !have.has(p.id)));
      });
    // 初回だけ初期データを入れる
    this.on('populate', async (tx) => {
      await tx.table('settings').add(defaultSettings());
      await tx.table('products').bulkAdd(SEED_PRODUCTS);
      await tx.table('exercises').bulkAdd(SEED_EXERCISES);
    });
  }
}

/** 古いデータ（PFC・購入場所なし）を今の形にそろえる。初期データの商品なら目安値で埋める */
export function normalizeProduct(p: Partial<Product> & { id: string }): Product {
  const seed = SEED_BY_ID.get(p.id);
  return {
    name: seed?.name ?? '',
    category: seed?.category ?? 'その他',
    kcal: 0,
    protein: 0,
    estimate: true,
    favorite: false,
    useCount: 0,
    ...p,
    store: p.store ?? seed?.store ?? 'lawson',
    // 脂質・炭水化物がない古い商品は、初期データの目安値で埋める（自作の商品は 0。編集で入れ直せる）
    fat: p.fat ?? (seed ? seed.fat : 0),
    carbs: p.carbs ?? (seed ? seed.carbs : 0),
  } as Product;
}

export function fillItemPFC(i: MealItem): MealItem {
  if (i.fat != null && i.carbs != null) return i;
  const seed = i.productId ? SEED_BY_ID.get(i.productId) : undefined;
  return { ...i, fat: i.fat ?? seed?.fat, carbs: i.carbs ?? seed?.carbs };
}

export const db = new AppDB();

export const TABLE_NAMES = [
  'settings', 'products', 'mySets', 'days', 'meals', 'exercises', 'workoutSets', 'expenses', 'categoryRules',
] as const;
export type TableName = (typeof TABLE_NAMES)[number];

export interface StorageStatus {
  supported: boolean;
  persisted: boolean;
  usage?: number;
  quota?: number;
}

/** ブラウザに「このサイトのデータを勝手に消さないで」と頼む */
export async function requestPersistence(): Promise<StorageStatus> {
  const storage = typeof navigator !== 'undefined' ? navigator.storage : undefined;
  if (!storage?.persist) return { supported: false, persisted: false };
  let persisted = (await storage.persisted?.()) ?? false;
  if (!persisted) persisted = await storage.persist();
  const est = await storage.estimate?.();
  return { supported: true, persisted, usage: est?.usage, quota: est?.quota };
}

export function newId(): string {
  return crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
