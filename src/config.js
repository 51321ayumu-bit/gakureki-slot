// 学歴スロット：すべての確率パラメータ
// 仕組みは「野球人生スロット 解析まとめ」の構造をそのまま勉強に置き換えたもの。
// 最終学歴の出現率は文部科学省の統計に合わせ、tools/calibrate.mjs で基準点を算出している。

export const N_COHORT = 1090000; // 同学年（18歳人口・2025年）約109万人

export const SUBJECTS = ['国語', '数学', '英語', '理科', '社会', '情報'];
export const BUNRI = {
  bun: { nm: '文系', own: [0, 2, 4], other: [1, 3, 5] },
  ri: { nm: '理系', own: [1, 3, 5], other: [0, 2, 4] },
};
// 教科は学年で増える：小学生は「算数」、英語は中1から、情報は高1から
export const SUBJ_START = [0, 0, 7, 0, 0, 10];
export const subjName = (j, si) => (j === 1 && si <= 6 ? '算数' : SUBJECTS[j]);
export const isActive = (j, si) => si >= SUBJ_START[j];
export const maxTotal = (si) => SUBJ_START.filter((s) => si >= s).length * 100;
export const GENDER = { m: '男子', f: '女子' };
export const TOKUI_MULT = 1.25; // 得意科目
export const NIGATE_MULT = 0.80; // 苦手科目
export const DIMINISH = [[85, 0.60], [70, 0.80]]; // 能力85以上×0.60、70以上×0.80
export const CAP = 100;

// リール7色：倍率1のときの確率。色が1段上がるごとに倍率をもう1回掛ける（重み = p × 倍率^段）
export const COLORS = [
  { k: 'hai', nm: '灰', p: 0.10, min: 0, max: 0, hex: '#8e97a6' },
  { k: 'shiro', nm: '白', p: 0.42, min: 1, max: 2, hex: '#eef0f2' },
  { k: 'ao', nm: '青', p: 0.28, min: 3, max: 4, hex: '#3aa0ff' },
  { k: 'midori', nm: '緑', p: 0.13, min: 5, max: 6, hex: '#35c46a' },
  { k: 'aka', nm: '赤', p: 0.05, min: 7, max: 9, hex: '#ff4a4a' },
  { k: 'kin', nm: '金', p: 0.017, min: 10, max: 13, hex: '#f2c14e' },
  { k: 'niji', nm: '虹', p: 0.003, min: 15, max: 20, hex: 'rainbow' },
];

// 素質（設定1〜6）
export const SETTINGS = [
  { p: 0.25, m: 0.80 }, { p: 0.30, m: 0.91 }, { p: 0.25, m: 1.00 },
  { p: 0.13, m: 1.10 }, { p: 0.05, m: 1.22 }, { p: 0.02, m: 1.36 },
];

// 成長の型と、1年ごとの「集中期RUSH」突入率
export const PERIODS = ['k12', 'k34', 'k56', 'chu', 'ko', 'ronin'];
export const PERIOD_NM = { k12: '幼〜小2', k34: '小3〜4', k56: '小5〜6', chu: '中学', ko: '高校', ronin: '浪人' };
export const TYPES = [
  { nm: '早熟', p: 0.25, rush: { k12: 0.03, k34: 0.12, k56: 0.25, chu: 0.15, ko: 0.05, ronin: 0.025 } },
  { nm: '普通', p: 0.50, rush: { k12: 0.01, k34: 0.04, k56: 0.12, chu: 0.28, ko: 0.12, ronin: 0.05 } },
  { nm: '晩成', p: 0.25, rush: { k12: 0.00, k34: 0.02, k56: 0.05, chu: 0.15, ko: 0.30, ronin: 0.175 } },
];
// RUSHは3段階。突入時に段階を抽選し、継続のたびに昇格のチャンス
export const RUSH_RATE_MULT = 1.5; // 突入率は上の表 ×1.5
export const RUSH_TIERS = [
  { nm: '集中RUSH', m: 1.6, cont: 0.62, max: 4, up: 0.15 },
  { nm: '覚醒RUSH', m: 2.0, cont: 0.72, max: 5, up: 0.12 },
  { nm: '神童RUSH', m: 2.6, cont: 0.80, max: 6, up: 0 },
];
export const RUSH_ENTRY = [0.86, 0.12, 0.02];
export const RUSH_MULT = RUSH_TIERS[0].m;

// 1人生は13回転（幼少期1＋小6＋中3＋高3）＋浪人0〜2回転
export const STAGES = [
  { lb: '年長', age: 5, period: 'k12', mult: 0.70, phase: 'yo' },
  { lb: '小学1年', age: 6, period: 'k12', mult: 0.80, phase: 'sho' },
  { lb: '小学2年', age: 7, period: 'k12', mult: 0.80, phase: 'sho' },
  { lb: '小学3年', age: 8, period: 'k34', mult: 0.80, phase: 'sho' },
  { lb: '小学4年', age: 9, period: 'k34', mult: 0.80, phase: 'sho' },
  { lb: '小学5年', age: 10, period: 'k56', mult: 0.80, phase: 'sho' },
  { lb: '小学6年', age: 11, period: 'k56', mult: 0.80, phase: 'sho' },
  { lb: '中学1年', age: 12, period: 'chu', mult: 1.15, phase: 'chu' },
  { lb: '中学2年', age: 13, period: 'chu', mult: 1.15, phase: 'chu' },
  { lb: '中学3年', age: 14, period: 'chu', mult: 1.15, phase: 'chu' },
  { lb: '高校1年', age: 15, period: 'ko', mult: 1.05, phase: 'ko' },
  { lb: '高校2年', age: 16, period: 'ko', mult: 1.05, phase: 'ko' },
  { lb: '高校3年', age: 17, period: 'ko', mult: 1.05, phase: 'ko' },
];
// 浪人は何年でも（表示上は30浪まで）。年数が増えるほど伸びは少しずつ落ちる
const KAN = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
export const roninName = (n) => (n <= 0 ? '現役' : (n <= 10 ? KAN[n] : n) + '浪');
export const MAX_RONIN = 30;
for (let n = 1; n <= MAX_RONIN; n++) STAGES.push({ lb: roninName(n), age: 17 + n, period: 'ronin', mult: +(0.90 * 0.93 ** (n - 1)).toFixed(3), phase: 'ronin' });
export const LAST_SCHOOL_STAGE = 12;

export const FREEZE_P = 1 / 12500; // 1回転あたり。暗転→全教科+15
export const FREEZE_BONUS = 15;
export const FUKKATSU_P = 0.33; // 虹のうち、いったん+0に見せてから「復活」させる割合（演出のみ）

// 分かれ道（誘い）
export const INVITE = {
  juken: { stage: 6, top: 0.15, acceptSim: 0.5 }, // 小6の終わり、同学年上位15%に中学受験の合格（私立中高一貫）
  koko: { stage: 9, top: 0.12, acceptSim: 0.5 }, // 中3の終わり、公立中の上位12%に難関進学校の特進
};
export const ENV_MULT = {
  ikkanChu: 1.15, // 中高一貫の中学3年間
  shingakuAll: 1.08, // 進学校の高校3年間（授業の水準）
  shingakuKo: 1.20, // さらに高2・高3で選抜クラス以上のとき
};
export const ELITE_POOL = { chu: 0.15, ko: 0.12 }; // 中高一貫の中学は同学年上位約15%、進学校の高校は上位約12%から集まる

// 校内の立場（学年の中での位置）。上位何%までか
export const TACHIBA_NM = ['学年トップ層', '選抜クラス', '普通クラス', '補習組'];
export const TACHIBA = {
  pub: { cut: [0.10, 0.55, 0.95], bonus: [1.0, 0.5, 0, -1.0] }, // 公立（トップ層は指定校推薦の枠あり）
  elite: { cut: [0.10, 0.50, 0.85], bonus: [2.0, 1.0, 0, -1.5] }, // 進学校・中高一貫
  yobiko: { cut: [0.05, 0.30, 0.70], bonus: [1.5, 0.8, 0, -1.0] }, // 予備校（浪人）
};

// 入試の評価 = 教科の平均 + 0.35×(最高教科 − 平均) + 立場 + 本番の出来
export const EXAM = { tokuiW: 0.35, luckSd: 0.9, luckMax: 2.5 };
export const LUCK_NM = [[-1.5, '大失敗'], [-0.5, '不調'], [0.5, '実力どおり'], [1.5, '好調'], [99, '神がかり']];

// 最終学歴の区分（大学は入学者数の概数、合計は大学進学率58.6%）
const GEN = ['法学部', '経済学部', '商学部', '文学部', '教育学部', '社会学部', '国際学部', '理学部', '工学部', '農学部', '薬学部', '情報学部'];
export const BANDS = [
  { id: 'todai', n: '東京大学', c: 3100, sch: [['東京大学', 1]], grad: 0.55, drop: 0.006 },
  { id: 'kyodai', n: '京都大学', c: 2800, sch: [['京都大学', 1]], grad: 0.55, drop: 0.006 },
  { id: 'kokuI', n: '国公立大 医学部医学科', c: 5700, med: 1, sch: [['大阪大学', 1], ['東北大学', 1], ['名古屋大学', 1], ['九州大学', 1], ['北海道大学', 1], ['千葉大学', 1], ['神戸大学', 1], ['広島大学', 1], ['金沢大学', 1], ['岡山大学', 1], ['熊本大学', 1], ['札幌医科大学', 1], ['奈良県立医科大学', 1]], drop: 0.004 },
  { id: 'shiI', n: '私立大 医学部医学科', c: 3600, med: 1, sch: [['慶應義塾大学', 1], ['東京慈恵会医科大学', 1], ['日本医科大学', 1], ['順天堂大学', 1], ['関西医科大学', 1], ['近畿大学', 1], ['東邦大学', 1], ['自治医科大学', 1]], drop: 0.006 },
  { id: 'kyutei', koku: 1, n: '旧帝大・一橋・東京科学・神戸', c: 17000, grad: 0.45, drop: 0.008, sch: [['大阪大学', 33], ['東北大学', 24], ['名古屋大学', 22], ['九州大学', 26], ['北海道大学', 25], ['一橋大学', 10], ['東京科学大学', 12], ['神戸大学', 26]] },
  { id: 'soukei', n: '早稲田・慶應', c: 16000, grad: 0.13, drop: 0.01, sch: [['早稲田大学', 9], ['慶應義塾大学', 6.5]] },
  { id: 'jochi', n: '上智・東京理科・ICU', c: 7500, grad: 0.25, drop: 0.015, sch: [['上智大学', 3], ['東京理科大学', 4], ['国際基督教大学', 0.6]] },
  { id: 'jokoku', koku: 1, n: '上位国公立大', c: 25000, grad: 0.30, drop: 0.012, sch: [['筑波大学', 1], ['千葉大学', 1], ['横浜国立大学', 1], ['東京都立大学', 1], ['大阪公立大学', 1], ['金沢大学', 1], ['岡山大学', 1], ['広島大学', 1], ['東京外国語大学', 0.4], ['お茶の水女子大学', 0.3]] },
  { id: 'march', n: 'GMARCH', c: 32000, grad: 0.07, drop: 0.016, sch: [['明治大学', 7.5], ['青山学院大学', 4.5], ['立教大学', 4.8], ['中央大学', 6.3], ['法政大学', 6.7], ['学習院大学', 2]] },
  { id: 'kankan', n: '関関同立', c: 27000, grad: 0.08, drop: 0.016, sch: [['関西大学', 6.8], ['関西学院大学', 5.8], ['同志社大学', 6.5], ['立命館大学', 7.9]] },
  { id: 'chikoku', koku: 1, n: '地方国公立大', c: 77000, grad: 0.25, drop: 0.014, sch: [['新潟大学', 1], ['静岡大学', 1], ['信州大学', 1], ['熊本大学', 1], ['鹿児島大学', 1], ['富山大学', 1], ['愛媛大学', 1], ['長崎大学', 1], ['岐阜大学', 1], ['山口大学', 1], ['宇都宮大学', 1], ['高知工科大学', 1]] },
  { id: 'nittou', n: '日東駒専・産近甲龍', c: 50000, grad: 0.04, drop: 0.022, sch: [['日本大学', 16], ['東洋大学', 7.5], ['駒澤大学', 3.5], ['専修大学', 4.3], ['京都産業大学', 3.5], ['近畿大学', 8], ['甲南大学', 2.2], ['龍谷大学', 4.8]] },
  { id: 'shidai', n: 'その他の私立大学', c: 0, grad: 0.05, drop: 0.026, sch: [['私立大学', 1]] },
  { id: 'tandai', n: '短大・高専', c: 40330, nonu: 1 },
  { id: 'senmon', n: '専門学校', c: 251790, nonu: 1 },
  { id: 'kousotsu', n: '高校卒業（就職など）', c: 131890, nonu: 1 },
  { id: 'chusotsu', n: '中学卒業（高校中退を含む）', c: 27250, nonu: 1 },
];
export const UNIV_RATE = 0.586;
BANDS[12].c = Math.round(N_COHORT * UNIV_RATE) - BANDS.slice(0, 12).reduce((s, b) => s + b.c, 0);
export const TOP_BANDS = 12; // ここまでは入試評価の順で決まる
export const GEN_FAC = GEN;
export const RES_NOISE = 0.8; // 大学以外の進路は「評価＋家庭・志向のばらつき」で決まる（評価の標準偏差に対する比）

// 浪人の判断（シミュレーション上の平均的な人）
export const RONIN_POLICY = { miss: [0.6, 0.3, 0.15, 0.08], bad: [0.35, 0.12, 0.05, 0.02], aim: [0.08, 0.02, 0.005, 0], aimBand: 11 };

// 大学編（自動）：中退率は1年あたり、院進学は卒業者のうち
export const DOCTOR_RATE = 0.12; // 修士修了者のうち博士へ（目安）
export const KOKUSHI_PASS = 0.92; // 医師国家試験（目安）

// 予告：その回転でいちばん良い色ごとの出現率
export const YOKOKU = {
  6: [['niji', 1]],
  5: [['kin', 0.75], ['aka', 0.13], ['none', 0.12]],
  4: [['aka', 0.50], ['midori', 0.20], ['none', 0.30]],
  3: [['midori', 0.30], ['weak', 0.15], ['none', 0.55]],
  low: [['aka', 0.04], ['weak', 0.08], ['none', 0.88]],
};
export const YOKOKU_NM = { niji: '虹予告', kin: '金予告', aka: '赤予告', midori: '緑予告', weak: '弱予告', none: '' };
export const CUTIN = { aka: [0.35, '目つきが変わったな'], kin: [0.60, '本物だ'], niji: [1, '天才か…'] };

// 模試：受験者層の平均と散らばりを「同学年の中の位置（標準正規の値）」で表す。
// 偏差値 = 50 + 10 ×（自分の値 − 受験者平均）÷ 受験者の標準偏差。noise は当日のブレ
// 駿台全国模試は東大理三のA判定ライン77・東大文三66（2025年）に合うように設定。ほかは目安
export const MOSHI = {
  tousho: { nm: '全国統一小学生テスト', short: '全統小', mu: 0.30, sd: 0.95, noise: 0.18 },
  shinkenChu: { nm: '進研模試（中学）', short: '進研', mu: 0.00, sd: 1.00, noise: 0.15 },
  sundaiChu: { nm: '駿台中学生テスト', short: '駿台', mu: 1.00, sd: 0.85, noise: 0.15 },
  shinken: { nm: '進研模試', short: '進研', mu: -0.10, sd: 0.95, noise: 0.15 },
  sundai: { nm: '駿台全国模試', short: '駿台', mu: 1.10, sd: 0.98, noise: 0.15 },
};
export const MOSHI_BY_PHASE = { yo: ['tousho'], sho: ['tousho'], chu: ['shinkenChu', 'sundaiChu'], ko: ['shinken', 'sundai'], ronin: ['sundai'] };
// 判定：A=合格可能性80%以上 … E=20%未満。自分の偏差値 − 合格ライン
export const HANTEI = [[3, 'A'], [0, 'B'], [-3, 'C'], [-6, 'D'], [-99, 'E']];
export const LEVELS_SHO = [['御三家クラス', 0.02], ['難関私立中', 0.06], ['中堅私立中', 0.15]];
export const LEVELS_CHU = [['県立トップ校', 0.05], ['地域の進学校', 0.20], ['中堅校', 0.50]];

export const SOURCES = [
  ['文部科学省「令和7年度学校基本統計（確定値）」', 'https://www.mext.go.jp/content/20251226-mxt_chousa01-000044291_01.pdf'],
  ['文部科学省「高等教育機関への進学率等の推移」大学58.6%・短大2.7%・高専1.0%・専門23.1%', 'https://www.mext.go.jp/content/20261021-mxt_koutou01-000052612_7.pdf'],
  ['文部科学省「令和7年度 医学部医学科入学状況」', 'https://www.mext.go.jp/content/20251201-mxt_igaku-100001063_02.pdf'],
  ['文部科学省「令和5年度 学生の中途退学者・休学者数の調査結果」大学の年間中退率2.04%', 'https://www.mext.go.jp/content/20240627-mxt_gakushi01-000013028_1.pdf'],
  ['首都圏模試センター推計：2025年 首都圏中学受験率18.1%（nippon.com）', 'https://www.nippon.com/ja/japan-topics/g02505/'],
  ['駿台全国模試 大学別合格目標ライン（東大理三77・文三66など、リセマム）', 'https://resemom.jp/arti/Tchxgx/'],
  ['高校中途退学率 全国1.4%（令和6年度・長野県資料内の全国値）', 'https://www.pref.nagano.lg.jp/kyoiku/kyoiku/shido/documents/4r6chutai.pdf'],
];
