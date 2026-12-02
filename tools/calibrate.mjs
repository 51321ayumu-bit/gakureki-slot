// 同学年の人生を大量に回して、学年ごとの順位表と入試の基準点を作る。
// 出力：src/calib.js（ゲームはこの数字だけを使う）
// 使い方：node tools/calibrate.mjs [人数=400000]
import { writeFileSync } from 'node:fs';
import * as C from '../src/config.js';
import * as E from '../src/engine.js';

const M = +process.argv[2] || 400000;
const QF = (() => {
  const a = [];
  for (const d of [1e-5, 1e-4, 1e-3]) for (const m of [1, 1.5, 2, 3, 5, 7]) a.push(d * m);
  for (let x = 0.01; x < 0.1; x += 0.005) a.push(x);
  for (let x = 0.1; x < 0.999; x += 0.02) a.push(x);
  a.push(0.999);
  return [...new Set(a.map((x) => +x.toPrecision(6)))].sort((x, y) => x - y);
})();
const descSorted = (arr) => Float64Array.from(arr).sort().reverse();
function table(arr) {
  const s = descSorted(arr), n = s.length;
  const v = QF.map((q) => s[Math.min(n - 1, Math.floor(q * n))]);
  // 最上位の外側は指数でのばす：上位0.001%付近の傾きから尺度を決める
  const tail = Math.max(1, (s[0] - v[0]) / Math.max(1, Math.log(QF[0] * n)));
  return { q: QF, v: v.map((x) => +x.toFixed(3)), tail: +tail.toFixed(3) };
}
// 並び順から上位割合（同点は中央）
function fracs(vals) {
  const n = vals.length, idx = Array.from({ length: n }, (_, i) => i).sort((a, b) => vals[b] - vals[a]);
  const f = new Float64Array(n);
  idx.forEach((i, pos) => { f[i] = (pos + 0.5) / n; });
  return f;
}
function sd(a) { const m = a.reduce((s, x) => s + x, 0) / a.length; return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / a.length); }

function thresholds(P) {
  const Es = P.map((x) => x.ex.E), n = Es.length, s = descSorted(Es);
  const top = [];
  let cum = 0;
  for (let k = 0; k < C.TOP_BANDS; k++) { cum += C.BANDS[k].c; top.push(s[Math.min(n - 1, Math.floor((cum / C.N_COHORT) * n))]); }
  const resSd = C.RES_NOISE * sd(Es);
  const rest = P.filter((x) => x.ex.E < top[C.TOP_BANDS - 1]).map((x) => x.ex.E + resSd * x.ex.z);
  const rs = descSorted(rest), restC = C.BANDS.slice(C.TOP_BANDS).reduce((a, b) => a + b.c, 0);
  const res = [];
  let c2 = 0;
  for (let k = C.TOP_BANDS; k < C.TOP_BANDS + 4; k++) { c2 += C.BANDS[k].c; res.push(rs[Math.min(rs.length - 1, Math.floor((c2 / restC) * rs.length))]); }
  return { top: top.map((x) => +x.toFixed(4)), res: res.map((x) => +x.toFixed(4)), resSd: +resSd.toFixed(4) };
}

function run(seed, calDecide) {
  const rng = E.mulberry32(seed);
  const P = Array.from({ length: M }, () => ({ p: E.newPerson(rng), ex: null }));
  const stage = [];
  let s12 = null;
  for (let si = 0; si <= C.LAST_SCHOOL_STAGE; si++) {
    for (const x of P) { E.spinYear(x.p, si, rng); x.p.hist.length = 0; }
    const tot = P.map((x) => E.total(x.p));
    stage[si] = table(tot);
    if (si === C.LAST_SCHOOL_STAGE) s12 = descSorted(tot);
    const f = fracs(tot);
    P.forEach((x, i) => {
      E.afterYear(x.p, si, f[i]);
      if (si === C.INVITE.juken.stage && x.p.inv.juken && rng() < C.INVITE.juken.acceptSim) x.p.env.chu = 'ikkan';
      if (si === C.INVITE.koko.stage && x.p.inv.koko && rng() < C.INVITE.koko.acceptSim) x.p.env.ko = 'shingaku';
    });
  }
  const f12 = (t) => { // 浪人中の位置は高3の同学年と比べる
    let lo = 0, hi = s12.length; while (lo < hi) { const m = (lo + hi) >> 1; if (s12[m] > t) lo = m + 1; else hi = m; } return (lo + 0.5) / s12.length;
  };
  for (const x of P) x.ex = E.exam(x.p, rng, null);
  let cal = calDecide || thresholds(P);
  for (let round = 0; round < C.MAX_RONIN; round++) {
    for (const x of P) {
      if (x.p.ronin !== round) continue;
      const ex = x.ex; ex.band = E.bandOf(ex.E, ex.z, cal); ex.mock = E.mockBand(ex.base, cal);
      if (E.decideRonin(x.p, ex, rng)) {
        x.p.ronin++;
        const si = C.LAST_SCHOOL_STAGE + x.p.ronin;
        E.spinYear(x.p, si, rng);
        E.afterYear(x.p, si, f12(E.total(x.p)));
        x.ex = E.exam(x.p, rng, null);
      }
    }
    if (!calDecide) cal = thresholds(P);
    if (!P.some((x) => x.p.ronin === round + 1)) break;
  }
  const fin = thresholds(P);
  const eTab = table(P.map((x) => x.ex.E));
  return { P, stage, fin, eTab };
}

const t0 = Date.now();
const r1 = run(20261202, null);
const r2 = run(20261203, r1.fin);
const P = r2.P.map((x) => x.p);
const share = (fn) => +(P.filter(fn).length / P.length).toFixed(5);
const avg = (fn) => +(P.reduce((s, p) => s + fn(p), 0) / P.length).toFixed(3);
const stats = {
  n: M,
  rushEver: share((p) => p.rush.ever), rushAvg: avg((p) => p.rush.n),
  kakusei: share((p) => (p.rushMax ?? -1) >= 1), shindo: share((p) => (p.rushMax ?? -1) >= 2),
  goldAny: share((p) => p.golds > 0), goldAvg: avg((p) => p.golds),
  nijiAny: share((p) => p.nijis > 0), nijiAvg: avg((p) => p.nijis),
  kaika: share((p) => p.kaika > 0), freeze: share((p) => p.freeze > 0),
  jukenInvite: share((p) => p.inv.juken), ikkan: share((p) => p.env.chu === 'ikkan'),
  kokoInvite: share((p) => p.inv.koko), shingaku: share((p) => p.env.ko === 'shingaku'),
  ronin1: share((p) => p.ronin >= 1), ronin2: share((p) => p.ronin >= 2), ronin3: share((p) => p.ronin >= 3), roninMax: P.reduce((m, p) => Math.max(m, p.ronin), 0),
};
stats.avgTotal12 = +(r2.stage[12].v[QF.findIndex((q) => q >= 0.5)]).toFixed(1); // 高3の中央値
const CAL = { version: '2026-12-02', n: M, stage: r2.stage, eTab: r2.eTab, ...r2.fin, stats };
writeFileSync(new URL('../src/calib.js', import.meta.url), `// tools/calibrate.mjs が生成（${M.toLocaleString()}人×2回のシミュレーション）。手で書き換えないこと。\nexport const CAL = ${JSON.stringify(CAL)};\n`);
console.log('done', (Date.now() - t0) / 1000, 's');
console.log('top', CAL.top, 'res', CAL.res, 'resSd', CAL.resSd);
console.log(stats);
