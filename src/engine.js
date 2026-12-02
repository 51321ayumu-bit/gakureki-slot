// 学歴スロット：抽選エンジン（DOMに依存しない。ブラウザとNodeの両方で動く）
import * as C from './config.js';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function pickW(rng, w) {
  let s = 0;
  for (const x of w) s += x;
  let r = rng() * s;
  for (let i = 0; i < w.length; i++) { r -= w[i]; if (r < 0) return i; }
  return w.length - 1;
}
export function gauss(rng) {
  let u = 0;
  while (u === 0) u = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rng());
}
const randInt = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));

export function newPerson(rng, opt = {}) {
  const bunri = opt.bunri || (rng() < 0.5 ? 'bun' : 'ri');
  const own = C.BUNRI[bunri].own;
  const tokui = opt.tokui ?? own[Math.floor(rng() * own.length)];
  const cand = C.BUNRI[bunri].other.filter((j) => j !== tokui);
  return {
    set: pickW(rng, C.SETTINGS.map((s) => s.p)),
    type: pickW(rng, C.TYPES.map((t) => t.p)),
    bunri, tokui, nigate: cand[Math.floor(rng() * cand.length)],
    ab: [0, 0, 0, 0, 0, 0],
    si: -1, hist: [], fHist: [], tachibaHist: [],
    gender: opt.gender || (rng() < 0.5 ? 'm' : 'f'),
    rush: { on: false, count: 0, next: false, ever: false, tier: 0, up: false, n: 0, gain: 0 },
    env: { chu: 'pub', ko: 'pub' }, inv: { juken: false, koko: false },
    tachiba: 2, ronin: 0, freeze: 0, kaika: 0, golds: 0, nijis: 0,
  };
}
export const total = (p) => p.ab.reduce((s, x) => s + x, 0);

export function pool(p, si) {
  const ph = C.STAGES[si].phase;
  if (ph === 'ronin') return 'yobiko';
  if (ph === 'chu') return p.env.chu === 'ikkan' ? 'elite' : 'pub';
  if (ph === 'ko') return p.env.ko === 'pub' ? 'pub' : 'elite';
  return 'pub';
}
export function envMult(p, si) {
  const ph = C.STAGES[si].phase;
  if (ph === 'chu' && p.env.chu === 'ikkan') return C.ENV_MULT.ikkanChu;
  if (ph === 'ko' && p.env.ko !== 'pub') return C.ENV_MULT.shingakuAll * ((si === 11 || si === 12) && p.tachiba <= 1 ? C.ENV_MULT.shingakuKo : 1);
  return 1;
}
export function subjMult(p, si, j) {
  let m = C.SETTINGS[p.set].m * C.STAGES[si].mult * envMult(p, si) * (p.rush.on ? C.RUSH_TIERS[p.rush.tier].m : 1);
  if (j === p.tokui) m *= C.TOKUI_MULT; else if (j === p.nigate) m *= C.NIGATE_MULT;
  return m;
}
export const colorWeights = (m) => C.COLORS.map((c, i) => c.p * m ** i);
export function colorProbs(m) {
  const w = colorWeights(m), s = w.reduce((a, b) => a + b, 0);
  return w.map((x) => x / s);
}
function dimin(v) {
  for (const [th, f] of C.DIMINISH) if (v >= th) return f;
  return 1;
}

// 1年ぶんの回転。force はデモ用（{colors:[...], freeze:true, rush:true}）
export function spinYear(p, si, rng, force = null) {
  const st = C.STAGES[si];
  let rushStart = false, rushUp = false, rushCont = false;
  if (p.rush.next) {
    p.rush.on = true; p.rush.count++; rushCont = true;
    if (p.rush.up) { p.rush.tier = Math.min(2, p.rush.tier + 1); rushUp = true; p.rush.up = false; }
  } else {
    p.rush.on = false; p.rush.count = 0; p.rush.tier = 0; p.rush.gain = 0;
    const rate = Math.min(0.9, C.TYPES[p.type].rush[st.period] * C.RUSH_RATE_MULT);
    if ((force && force.rush) || rng() < rate) {
      p.rush.on = true; p.rush.count = 1; p.rush.ever = true; p.rush.n++; rushStart = true;
      p.rush.tier = force && force.rushTier != null ? force.rushTier : pickW(rng, C.RUSH_ENTRY);
    }
  }
  const freeze = !!((force && force.freeze) || rng() < C.FREEZE_P);
  const colors = [], gains = [], mults = [];
  for (let j = 0; j < 6; j++) {
    if (!C.isActive(j, si)) { colors.push(-1); gains.push(0); mults.push(0); continue; }
    const m = subjMult(p, si, j);
    mults.push(m);
    const ci = force && force.colors ? force.colors[j] : pickW(rng, colorWeights(m));
    const c = C.COLORS[ci];
    let g = randInt(rng, c.min, c.max) + (freeze ? C.FREEZE_BONUS : 0);
    g = g * dimin(p.ab[j]);
    const before = p.ab[j];
    p.ab[j] = Math.min(C.CAP, p.ab[j] + g);
    colors.push(ci); gains.push(p.ab[j] - before);
  }
  const T = C.RUSH_TIERS[p.rush.tier];
  if (p.rush.on) p.rushMax = Math.max(p.rushMax ?? -1, p.rush.tier);
  if (p.rush.on) p.rush.gain += gains.reduce((a, b) => a + b, 0);
  p.rush.next = p.rush.on && p.rush.count < T.max && rng() < T.cont;
  if (p.rush.next && rng() < T.up) p.rush.up = true;
  const act = colors.filter((c) => c >= 0);
  const best = Math.max(...act);
  const kaika = act.every((c) => c >= 4);
  const ytab = C.YOKOKU[best >= 3 ? best : 'low'];
  const yokoku = ytab[pickW(rng, ytab.map((x) => x[1]))][0];
  const ct = C.CUTIN[yokoku];
  const cutin = ct && rng() < ct[0] ? ct[1] : null;
  const fukkatsu = colors.map((c) => c === 6 && rng() < C.FUKKATSU_P);
  if (freeze) p.freeze++;
  if (kaika) p.kaika++;
  p.golds += act.filter((c) => c === 5).length;
  p.nijis += act.filter((c) => c === 6).length;
  p.si = si;
  const r = { si, colors, gains, mults, best, kaika, freeze, yokoku, cutin, fukkatsu, rush: p.rush.on, rushStart, rushUp, rushCont, rushTier: p.rush.tier, rushCount: p.rush.count, rushNext: p.rush.next, rushGain: p.rush.gain };
  p.hist.push(r);
  return r;
}

// 年の終わり：同学年の中の位置 f（上位からの割合）で立場と誘いが決まる
export function afterYear(p, si, f) {
  p.fHist[si] = f;
  const pl = pool(p, si);
  const lf = pl === 'elite' ? Math.min(1, f / C.ELITE_POOL[C.STAGES[si].phase === 'chu' ? 'chu' : 'ko']) : f;
  const cut = C.TACHIBA[pl].cut;
  let t = 3;
  for (let i = 0; i < 3; i++) if (lf <= cut[i]) { t = i; break; }
  p.tachiba = t; p.tachibaHist[si] = t;
  if (si === C.INVITE.juken.stage) p.inv.juken = f <= C.INVITE.juken.top;
  if (si === C.INVITE.koko.stage) {
    if (p.env.chu === 'ikkan') p.env.ko = 'ikkan';
    else p.inv.koko = f <= C.INVITE.koko.top;
  }
  return { tachiba: t, pool: pl, lf };
}

export function examBase(p) {
  const mean = total(p) / 6, mx = Math.max(...p.ab);
  const pl = pool(p, p.si);
  const tb = C.TACHIBA[pl].bonus[p.tachiba];
  return { mean, mx, tb, pl, base: mean + C.EXAM.tokuiW * (mx - mean) + tb };
}
export function bandOf(E, z, cal) {
  for (let k = 0; k < C.TOP_BANDS; k++) if (E >= cal.top[k]) return k;
  const R = E + cal.resSd * z;
  for (let k = 0; k < 4; k++) if (R >= cal.res[k]) return C.TOP_BANDS + k;
  return C.TOP_BANDS + 4;
}
export function mockBand(base, cal) {
  for (let k = 0; k < C.TOP_BANDS; k++) if (base >= cal.top[k]) return k;
  return C.TOP_BANDS;
}
export function luckName(l) {
  for (const [th, nm] of C.LUCK_NM) if (l < th) return nm;
  return '神がかり';
}
export function exam(p, rng, cal, forceLuck = null) {
  const b = examBase(p);
  const luck = forceLuck != null ? forceLuck : Math.max(-C.EXAM.luckMax, Math.min(C.EXAM.luckMax, gauss(rng) * C.EXAM.luckSd));
  const z = gauss(rng);
  const E = b.base + luck;
  const ex = { ...b, luck, luckNm: luckName(luck), z, E, band: cal ? bandOf(E, z, cal) : -1, mock: cal ? mockBand(b.base, cal) : -1, attempt: p.ronin };
  p.exam = ex;
  return ex;
}
export function decideRonin(p, ex, rng) {
  if (p.ronin >= C.MAX_RONIN || ex.band === 0) return false;
  const pol = C.RONIN_POLICY, k = (a) => a[Math.min(p.ronin, a.length - 1)];
  if (ex.mock > pol.aimBand) return false;
  if (ex.band > ex.mock) return rng() < k(pol.miss);
  if (ex.luck < -0.5) return rng() < k(pol.bad);
  return rng() < k(pol.aim);
  return false;
}

// 順位（1〜N）と区分
export const rankOfF = (f) => Math.min(C.N_COHORT, Math.max(1, Math.floor(f * C.N_COHORT) + 1));

// ---------- 大学編（自動） ----------
const FAC = {
  bun: ['法学部', '経済学部', '商学部', '文学部', '教育学部', '社会学部', '国際学部'],
  ri: ['理学部', '工学部', '農学部', '薬学部', '情報学部', '理工学部'],
};
const FAC_SAFE = { bun: ['経済学部', '経営学部', '文学部', '法学部', '社会学部', '国際学部'], ri: ['理工学部', '工学部', '情報学部'] };
const FAC_KOKU = { bun: ['法学部', '経済学部', '文学部', '教育学部'], ri: ['理学部', '工学部', '農学部', '医学部（保健学科）'] };
const TODAI = { bun: [['文科一類', '法学部', 400], ['文科二類', '経済学部', 360], ['文科三類', '文学部', 470]], ri: [['理科一類', '工学部', 1100], ['理科二類', '農学部', 550]] };
const START = []; C.BANDS.reduce((s, b, i) => { START[i] = s; return s + b.c; }, 0);
const fits = (x, bunri, gender) => { const f = x[2] || ''; return !((f.includes('b') && bunri === 'ri') || (f.includes('r') && bunri === 'bun') || (f.includes('w') && gender !== 'f')); };
export function subOf(band, rank) {
  const b = C.BANDS[band];
  if (!b.sub) return null;
  const q = Math.min(0.9999, Math.max(0, (rank - START[band] - 1) / b.c));
  let cum = 0;
  for (const s of b.sub) { cum += s.share; if (q < cum) return s; }
  return b.sub[b.sub.length - 1];
}
export function pickSchool(band, rank, bunri, rng, gender = 'm') {
  const b = C.BANDS[band];
  if (b.nonu) return { s: b.n, fac: '' };
  const sub = subOf(band, rank);
  let list = (sub ? sub.sch : b.sch).filter((x) => fits(x, bunri, gender));
  if (!list.length) list = sub ? sub.sch : b.sch;
  const s = list[pickW(rng, list.map((x) => x[1]))][0];
  const extra = sub ? { sub: sub.n, subShare: sub.share } : {};
  if (b.med) return { s, fac: '医学部医学科', riten: bunri === 'bun', ...extra };
  if (band === 0) {
    if (rank <= 100) return { s, fac: '医学部医学科', ka: '理科三類', riten: bunri === 'bun' };
    const t = TODAI[bunri][pickW(rng, TODAI[bunri].map((x) => x[2]))];
    return { s, fac: t[1], ka: t[0] };
  }
  const koku = b.koku || /国立|公立|県立|市立|府立/.test(s) || ['埼玉大学', '新潟大学'].includes(s);
  const f = koku ? FAC_KOKU[bunri] : band >= 8 ? FAC_SAFE[bunri] : FAC[bunri];
  return { s, fac: f[Math.floor(rng() * f.length)], ...extra };
}

export function university(p, band, rank, rng) {
  const b = C.BANDS[band], ev = [];
  const age0 = 18 + p.ronin;
  const sc = pickSchool(band, rank, p.bunri, rng, p.gender);
  let edu = 'univ', label;
  if (b.nonu) {
    if (band === 13) {
      const kosen = rng() < 1 / 3.7;
      label = kosen ? '高等専門学校 卒業' : '短期大学 卒業';
      ev.push(kosen ? [15, '中3で高専を選び、5年間で技術を身につけた'] : [age0, '短期大学に進学'], [kosen ? 20 : age0 + 2, '卒業して就職']);
      edu = kosen ? 'kosen' : 'tandai';
    } else if (band === 14) {
      const fl = ['IT・情報', '医療・看護', '美容', '調理・製菓', 'デザイン', '保育・福祉', '自動車整備', 'ビジネス'][Math.floor(rng() * 8)];
      label = `専門学校（${fl}） 卒業`; sc.fac = fl;
      ev.push([age0, `専門学校（${fl}）に進学`], [age0 + 2, '資格をとって就職']);
      edu = 'senmon';
    } else if (band === 15) {
      label = '高等学校 卒業'; ev.push([18, '高校を卒業して就職']); edu = 'kosotsu';
    } else {
      const dropHS = rng() < 0.55;
      label = dropHS ? '高校中退（最終学歴：中学卒業）' : '中学校 卒業';
      ev.push(dropHS ? [16, '高校を中退し、働きはじめた'] : [15, '中学を出て働きはじめた']);
      edu = 'chusotsu';
    }
    return { sc, label, edu, ev };
  }
  const med = b.med || sc.fac === '医学部医学科';
  const years = med ? 6 : 4;
  const facLabel = sc.ka ? `${sc.ka} → ${sc.fac}` : sc.fac;
  ev.push([age0, `${sc.s} ${sc.ka || sc.fac}に入学${sc.riten ? '（高2で理転）' : ''}`]);
  for (let y = 1; y <= years; y++) {
    if (rng() < b.drop) {
      ev.push([age0 + y - 1, `${y}年生で中退し、自分の道へ`]);
      return { sc, label: `${sc.s} 中退（最終学歴：高校卒業）`, edu: 'drop', ev, facLabel };
    }
  }
  if (med) {
    if (rng() < C.KOKUSHI_PASS) { ev.push([age0 + 6, '医師国家試験に合格、研修医へ']); edu = 'doctorMD'; }
    else ev.push([age0 + 6, '国家試験は翌年に再挑戦']);
    label = `${sc.s} 医学部医学科 卒業`;
    return { sc, label, edu, ev, facLabel };
  }
  label = `${sc.s} ${sc.fac} 卒業`;
  if (rng() < b.grad) {
    edu = 'master'; label = `${sc.s}大学院 修士課程 修了`;
    ev.push([age0 + 4, `${sc.s}大学院へ進学`]);
    const dr = C.DOCTOR_RATE * (band <= 1 ? 1.8 : band === 4 ? 1.3 : 1);
    if (rng() < dr) { edu = 'phd'; label = `${sc.s}大学院 博士課程 修了（博士）`; ev.push([age0 + 9, '博士号を取得']); }
    else ev.push([age0 + 6, '修士を修了して就職']);
  } else ev.push([age0 + 4, '卒業して就職']);
  return { sc, label, edu, ev, facLabel };
}

// ---------- 称号 ----------
const elite = (p) => p.env.ko !== 'pub';
const sunk = (p) => elite(p) && [10, 11, 12].some((s) => p.tachibaHist[s] === 3);
const wasKid = (p, th) => p.fHist[6] != null && p.fHist[6] <= th;
const late = (p) => p.type === 2 && (p.fHist[9] ?? 1) > 0.2 && (p.fHist[12] ?? 1) <= 0.1;
export const TIERS = [
  { k: 'UR', nm: 'UR', frame: 'kuroniji' },
  { k: 'SSR', nm: 'SSR', frame: 'niji' },
  { k: 'SR', nm: 'SR', frame: 'kin' },
  { k: 'R', nm: 'R', frame: 'ao' },
  { k: 'N', nm: 'N', frame: 'hai' },
];
// 上から順に調べ、最初に当てはまったものが付く
export const TITLES = [
  ['UR', '理三の怪物', '東大理科三類（約100人）', (p, r) => r.band === 0 && r.rank <= 100],
  ['UR', '東大博士', '東大から博士号', (p, r) => r.band === 0 && r.edu === 'phd'],
  ['SSR', '京大博士', '京大から博士号', (p, r) => r.band === 1 && r.edu === 'phd'],
  ['UR', '多浪の伝説', '三浪以上で東大・京大・医学部', (p, r) => p.ronin >= 3 && r.band <= 3],
  ['UR', '神童フリーズ', 'フリーズを引いて東大・京大・医学部', (p, r) => p.freeze > 0 && r.band <= 3],
  ['SSR', '二浪の奇跡', '二浪で東大・京大・医学部', (p, r) => p.ronin === 2 && r.band <= 3],
  ['SR', '不屈の多浪', '三浪以上で大学へ', (p, r) => p.ronin >= 3 && r.band <= 12],
  ['SSR', '全教科開花', '全開花を引いて東大・京大', (p, r) => p.kaika > 0 && r.band <= 1],
  ['SR', '伝説の中退', '東大・京大・医学部を中退', (p, r) => r.edu === 'drop' && r.band <= 3],
  ['SSR', '白衣の卵', '国公立大の医学部医学科', (p, r) => r.band === 2],
  ['SSR', '私立医の星', '私立大の医学部医学科', (p, r) => r.band === 3],
  ['SSR', '赤門の研究者', '東大から大学院', (p, r) => r.band === 0 && r.edu === 'master'],
  ['SSR', '一浪で赤門', '浪人して東大', (p, r) => r.band === 0 && p.ronin > 0],
  ['SSR', '現役東大', '現役で東大', (p, r) => r.band === 0],
  ['SSR', '吉田の研究者', '京大から大学院', (p, r) => r.band === 1 && r.edu === 'master'],
  ['SSR', '吉田の秀才', '京大', (p, r) => r.band === 1],
  ['SR', '研究者の卵', '難関大から大学院', (p, r) => r.band <= 9 && (r.edu === 'master' || r.edu === 'phd')],
  ['SR', '深海魚からの浮上', '進学校で補習組を経験して難関大', (p, r) => r.band <= 9 && sunk(p)],
  ['SR', '逆転合格', '浪人して難関大', (p, r) => r.band <= 9 && p.ronin > 0],
  ['SR', '遅咲きの本命', '晩成で高3に初めて上位10%', (p, r) => r.band <= 9 && late(p)],
  ['SR', '都の西北', '早稲田大学', (p, r) => r.sc && r.sc.s === '早稲田大学'],
  ['SR', '陸の王者', '慶應義塾大学', (p, r) => r.sc && r.sc.s === '慶應義塾大学' && r.band === 5],
  ['SR', '旧帝の主力', '旧帝大・一橋・東京科学・神戸', (p, r) => r.band === 4],
  ['SR', '理科大の職人', '東京理科大学', (p, r) => r.sc && r.sc.s === '東京理科大学'],
  ['SR', '国際派', '上智・ICU', (p, r) => r.band === 6],
  ['SR', '上位国立の誇り', '上位国公立大', (p, r) => r.band === 7],
  ['SR', 'MARCHの顔', 'GMARCH', (p, r) => r.band === 8],
  ['SR', '関関同立の雄', '関関同立', (p, r) => r.band === 9],
  ['R', '中退して自分の道', '大学を中退', (p, r) => r.edu === 'drop'],
  ['R', '元神童', '小6で同学年上位1%', (p, r) => wasKid(p, 0.01)],
  ['R', '早すぎた全盛期', '早熟で、小6のとき上位10%', (p, r) => p.type === 0 && wasKid(p, 0.10)],
  ['R', '覚醒した凡人', 'フリーズを引いた', (p, r) => p.freeze > 0],
  ['R', '浪人して掴んだ春', '浪人して大学へ', (p, r) => p.ronin > 0 && r.band <= 12],
  ['R', '地方国立の星', '地方国公立大から大学院', (p, r) => r.band === 10 && r.edu === 'master'],
  ['R', '地元の国立生', '地方国公立大', (p, r) => r.band === 10],
  ['R', '日東駒専の主力', '日東駒専・産近甲龍', (p, r) => r.band === 11],
  ['R', 'キャンパスライフ', 'その他の私立大学', (p, r) => r.band === 12],
  ['R', '高専の技術者', '高専', (p, r) => r.edu === 'kosen'],
  ['R', '短大で学んだ', '短大', (p, r) => r.edu === 'tandai'],
  ['R', '手に職', '専門学校', (p, r) => r.band === 14],
  ['N', '社会へ一番乗り', '高校を出て就職', (p, r) => r.band === 15],
  ['N', '自分の道を行く', '中学卒業・高校中退', (p, r) => true],
];
export function assignTitle(p, r) {
  const t = TITLES.find((x) => x[3](p, r));
  let tier = t[0];
  // 大学以外の進路で元神童などを引いた場合は R、高卒・中卒は N 枠のまま
  if (r.band >= 15 && tier === 'R') tier = 'N';
  return { tier, nm: t[1], desc: t[2], frame: TIERS.find((x) => x.k === tier).frame };
}

// ---------- 分布表（tools/calibrate.mjs が作る）から上位割合を引く ----------
// tab = { q:[上位割合 昇順], v:[値 降順] }
export function fOfTable(tab, x) {
  const { q, v } = tab, n = q.length;
  if (x >= v[0]) return q[0] * Math.exp(-(x - v[0]) / (tab.tail || 3));
  if (x <= v[n - 1]) return 1;
  let lo = 0, hi = n - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (v[m] >= x) lo = m; else hi = m; }
  const a = v[lo], b = v[hi];
  if (a === b) return (q[lo] + q[hi]) / 2;
  const t = (a - x) / (a - b);
  return Math.exp(Math.log(q[lo]) + t * (Math.log(q[hi]) - Math.log(q[lo])));
}

export function resolveResult(p, ex, cal, rng) {
  const f = fOfTable(cal.eTab, ex.E);
  const rank = rankOfF(f);
  const band = ex.band;
  const u = university(p, band, rank, rng);
  const r = { f, rank, band, ...u };
  r.title = assignTitle(p, r);
  return r;
}

// 1人ぶんの人生を「平均的な人の選び方」で最後まで回す（検証・おまかせ用）
export function simulateLife(rng, cal, opt = {}) {
  const p = newPerson(rng, opt);
  for (let si = 0; si <= C.LAST_SCHOOL_STAGE; si++) {
    spinYear(p, si, rng);
    afterYear(p, si, fOfTable(cal.stage[si], total(p)));
    if (si === C.INVITE.juken.stage && p.inv.juken && rng() < C.INVITE.juken.acceptSim) p.env.chu = 'ikkan';
    if (si === C.INVITE.koko.stage && p.inv.koko && rng() < C.INVITE.koko.acceptSim) p.env.ko = 'shingaku';
  }
  let ex = exam(p, rng, cal);
  while (decideRonin(p, ex, rng)) {
    p.ronin++;
    const si = C.LAST_SCHOOL_STAGE + p.ronin;
    spinYear(p, si, rng);
    afterYear(p, si, fOfTable(cal.stage[C.LAST_SCHOOL_STAGE], total(p)));
    ex = exam(p, rng, cal);
  }
  return { p, ex, r: resolveResult(p, ex, cal, rng) };
}

// ---------- 模試 ----------
export function qnorm(p) {
  p = Math.min(Math.max(p, 1e-9), 1 - 1e-9);
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239], b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572], c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549671500704100, 4.374664141464968, 2.938163982698783], d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
  let q, r;
  if (p < 0.02425) { q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  if (p > 1 - 0.02425) { q = Math.sqrt(-2 * Math.log(1 - p)); return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  q = p - 0.5; r = q * q;
  return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
}
// 同学年の上位割合 f → その模試での偏差値
export function moshiDev(f, test, rng = null) {
  const t = C.MOSHI[test];
  const z = qnorm(1 - f) + (rng ? gauss(rng) * t.noise : 0);
  return Math.max(20, Math.min(90, 50 + 10 * (z - t.mu) / t.sd));
}
export const hantei = (dev, line) => C.HANTEI.find(([d]) => dev - line >= d)[1];
// その模試での志望校ライン（同学年の上位割合 → 偏差値）
export function moshiLevels(test) {
  const ph = Object.entries(C.MOSHI_BY_PHASE).find(([, v]) => v.includes(test))[0];
  if (ph === 'yo' || ph === 'sho') return C.LEVELS_SHO.map(([n, f]) => [n, moshiDev(f, test)]);
  if (ph === 'chu') return C.LEVELS_CHU.map(([n, f]) => [n, moshiDev(f, test)]);
  let cum = 0;
  return C.BANDS.slice(0, C.TOP_BANDS).map((b) => { cum += b.c; return [b.n, moshiDev(cum / C.N_COHORT, test)]; });
}
export function takeMoshi(p, si, f, rng) {
  const tests = C.MOSHI_BY_PHASE[C.STAGES[si].phase];
  const res = tests.map((t) => ({ test: t, dev: moshiDev(f, t, rng) }));
  p.moshi = p.moshi || [];
  p.moshi[si] = res;
  return res;
}
