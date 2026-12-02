// ゲームと同じ道筋（順位表・基準点を使う）で人生を回し、統計どおりになっているか確かめる。
// 出力：src/stats.js（解析ページが読む）
// 使い方：node tools/verify.mjs [人数=1000000]
import { writeFileSync } from 'node:fs';
import * as C from '../src/config.js';
import * as E from '../src/engine.js';
import { CAL } from '../src/calib.js';

const M = +process.argv[2] || 1000000;
const rng = E.mulberry32(777);
const band = new Array(C.BANDS.length).fill(0), edu = {}, tier = {}, title = {};
let rikan = 0, todaiFromPub = 0, todai = 0;
const inv = { jukenYes: [0, 0], jukenNo: [0, 0], kokoYes: [0, 0], kokoNo: [0, 0] };
let r3 = 0, rMax = 0, rushN = 0, kakusei = 0, shindo = 0, rushEver = 0, freeze = 0, kaika = 0, gold = 0, niji = 0, r1 = 0, r2 = 0;
const t0 = Date.now();
for (let i = 0; i < M; i++) {
  const { p, r } = E.simulateLife(rng, CAL);
  band[r.band]++;
  edu[r.edu] = (edu[r.edu] || 0) + 1;
  tier[r.title.tier] = (tier[r.title.tier] || 0) + 1;
  title[r.title.nm] = (title[r.title.nm] || 0) + 1;
  if (r.band === 0) { todai++; if (p.env.chu === 'pub' && p.env.ko === 'pub') todaiFromPub++; }
  const good = r.band <= 9 ? 1 : 0;
  if (p.inv.juken) { const k = p.env.chu === 'ikkan' ? 'jukenYes' : 'jukenNo'; inv[k][0]++; inv[k][1] += good; }
  if (p.inv.koko) { const k = p.env.ko === 'shingaku' ? 'kokoYes' : 'kokoNo'; inv[k][0]++; inv[k][1] += good; }
  rushN += p.rush.n; kakusei += (p.rushMax ?? -1) >= 1; shindo += (p.rushMax ?? -1) >= 2;
  rushEver += p.rush.ever; freeze += p.freeze > 0; kaika += p.kaika > 0; gold += p.golds > 0; niji += p.nijis > 0;
  r1 += p.ronin >= 1; r2 += p.ronin >= 2; r3 += p.ronin >= 3; rMax = Math.max(rMax, p.ronin);
}
const pct = (x) => +(x / M * 100).toFixed(4);
const out = {
  n: M,
  bands: C.BANDS.map((b, i) => ({ n: b.n, target: +(b.c / C.N_COHORT * 100).toFixed(4), sim: pct(band[i]) })),
  edu: Object.fromEntries(Object.entries(edu).map(([k, v]) => [k, pct(v)])),
  tier: Object.fromEntries(Object.entries(tier).map(([k, v]) => [k, pct(v)])),
  title: Object.fromEntries(Object.entries(title).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, pct(v)])),
  invite: Object.fromEntries(Object.entries(inv).map(([k, [n, g]]) => [k, { n, hard: n ? +(g / n * 100).toFixed(2) : 0 }])),
  life: { rushAvg: +(rushN / M).toFixed(2), kakusei: pct(kakusei), shindo: pct(shindo), rushEver: pct(rushEver), freeze: pct(freeze), kaika: pct(kaika), gold: pct(gold), niji: pct(niji), ronin1: pct(r1), ronin2: pct(r2), ronin3: pct(r3), roninMax: rMax },
  todaiFromPubShare: todai ? +(todaiFromPub / todai * 100).toFixed(1) : 0,
};
writeFileSync(new URL('../src/stats.js', import.meta.url), `// tools/verify.mjs が生成（${M.toLocaleString()}人をゲームと同じ道筋で回した結果）\nexport const STATS = ${JSON.stringify(out)};\n`);
console.log('done', (Date.now() - t0) / 1000, 's');
console.table(out.bands);
console.log(out.tier, out.edu, out.invite, out.life, 'todaiFromPub', out.todaiFromPubShare);
console.log(Object.entries(out.title).slice(0, 50));
