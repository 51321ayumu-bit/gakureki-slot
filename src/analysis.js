// 解析まとめページ：config / calib / stats の数字から組み立てる
import * as C from './config.js';
import * as E from './engine.js';
import { CAL } from './calib.js';
import { STATS } from './stats.js';

const fmt = (n) => Math.round(n).toLocaleString('ja-JP');
const pc = (x, d = 1) => (x * 100).toFixed(d) + '%';
const od = (s) => '1/' + fmt(1 / s);
const B = C.BANDS, N = C.N_COHORT;
const sec = (ey, h, lead, body) => `<section class="sec"><p class="ey">${ey}</p><h2>${h}</h2>${lead ? `<p class="lead">${lead}</p>` : ''}${body}</section>`;
const S = [];
const Phi = (z) => { const t = 1 / (1 + 0.2316419 * Math.abs(z)); const d = 0.3989423 * Math.exp(-z * z / 2); const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; };

// 1. 基本のしくみ
const flow = [
  ['幼少期', '1回転', '×0.70', '年長。家庭学習の芽'],
  ['小学', '6回転', '×0.80', `小6の終わり、上位${C.INVITE.juken.top * 100}%に中学受験の合格通知`],
  ['中学', '3回転', '×1.15', `中3の終わり、上位${C.INVITE.koko.top * 100}%に難関進学校の誘い`],
  ['高校', '3回転', '×1.05', '校内の立場、高3冬に入試本番'],
  ['浪人', '何年でも', '×0.90〜', '結果に納得できなければもう1年（年々伸びは下がる）'],
  ['大学編', '自動', '操作なし', '中退・大学院・国家試験まで進み結果カードへ'],
];
S.push(sec('基本のしくみ', `1人生は<em>13回転</em>＋浪人。選べるのは分かれ道だけ`, '教科は学年で増える。小学生は国語・算数・理科・社会（総合400点）、中学から英語（500点）、高校から情報（600点）。高3（浪人）の入試評価で最終学歴が決まる。',
  `<div class="flow">${flow.map(([a, b, c, d]) => `<div><b>${a}</b><span>${b}</span><em>伸び ${c}</em><span>${d}</span></div>`).join('')}</div>
  <p class="lead" style="margin-top:12px">総合 = 6教科の合計（最大600）。順位は同学年 約${fmt(N)}人（2025年の18歳人口）の中での位置。</p>`));

// 2. 素質
S.push(sec('基本のしくみ', `素質は設定1〜6。<em>設定6は50人に1人</em>`, '伸びの倍率が0.80〜1.36倍まで変わる。結果カードの「素質」で分かる。',
  `<div class="f2"><div class="bars">${C.SETTINGS.map((s, i) => `<div><span>設定${i + 1}</span><i style="width:${s.p / 0.3 * 100}%"></i><span>${pc(s.p, 0)}</span></div>`).join('')}</div>
  <div class="scroll"><table><tr><th>素質</th><th>割合</th><th>伸びの倍率</th></tr>${C.SETTINGS.map((s, i) => `<tr><td>設定${i + 1}</td><td>${pc(s.p, 0)}</td><td class="${i === 5 ? 'hl' : ''}">×${s.m.toFixed(2)}</td></tr>`).join('')}</table></div></div>
  <p class="lead" style="margin-top:10px">得意科目 ×${C.TOKUI_MULT}／苦手科目 ×${C.NIGATE_MULT}。教科の点が70以上で伸び×0.80、85以上で×0.60。</p>`));

// 3. 成長の型
S.push(sec('基本のしくみ', `成長の型で<em>RUSH</em>に入る時期が決まる`, `早熟25%・普通50%・晩成25%。数字は1年ごとのRUSH突入率。`,
  `<div class="scroll"><table><tr><th>型</th>${C.PERIODS.map((k) => `<th>${C.PERIOD_NM[k]}</th>`).join('')}</tr>
  ${C.TYPES.map((t) => { const mx = Math.max(...Object.values(t.rush)); return `<tr><td>${t.nm}</td>${C.PERIODS.map((k) => `<td class="${t.rush[k] === mx ? 'hl' : ''}">${pc(t.rush[k], t.rush[k] < 0.1 && t.rush[k] * 1000 % 10 ? 1 : 0)}</td>`).join('')}</tr>`; }).join('')}</table></div>
  <p class="lead" style="margin-top:10px">実際の突入率は上の表の×${C.RUSH_RATE_MULT}（最大90%）。突入時に段階を抽選し、継続のたびに上の段階へ昇格することがある。</p>
  <div class="scroll"><table><tr><th>段階</th><th>突入時</th><th>伸び</th><th>継続率</th><th>最長</th><th>昇格</th></tr>${C.RUSH_TIERS.map((t, i) => `<tr><td>${t.nm}</td><td>${pc(C.RUSH_ENTRY[i], 0)}</td><td class="hl">×${t.m}</td><td>${pc(t.cont, 0)}</td><td>${t.max}年</td><td>${t.up ? pc(t.up, 0) : '—'}</td></tr>`).join('')}</table></div>
  <div class="stat"><div><b>${STATS.life.rushEver.toFixed(0)}%</b><span>1人生でRUSHに入る人</span></div><div><b>${STATS.life.rushAvg}回</b><span>1人生あたりのRUSH回数</span></div><div><b>${STATS.life.kakusei.toFixed(0)}%</b><span>覚醒RUSH以上に届く</span></div><div><b>${STATS.life.shindo.toFixed(1)}%</b><span>神童RUSHに届く</span></div></div>`));

// 4. リール
const cond = [['設定1・小学', 0.8 * 0.8], ['設定3・補正なし', 1], ['設定6・進学校選抜・RUSH中', 1.36 * 1.05 * 1.08 * 1.2 * 1.6]];
const sw = (c) => (c.hex === 'rainbow' ? 'background:linear-gradient(135deg,#ff5f6d,#ffc371,#7cf29c,#5ec8ff,#b38bff)' : `background:${c.hex}`);
S.push(sec('確率', `リールは7色。倍率が上がると<em>金と虹</em>が急に増える`, '上段は倍率1のときの確率。色が1段上がるごとに倍率がもう1回掛かる（各教科ごとに抽選）。',
  `<div class="cols">${C.COLORS.map((c) => `<div><i style="${sw(c)}"></i><b>${c.nm}</b><span>+${c.min}${c.max > c.min ? '〜' + c.max : ''}</span><br><span>${pc(c.p, c.p < 0.02 ? 1 : 0)}</span></div>`).join('')}</div>
  <div class="scroll" style="margin-top:12px"><table><tr><th>条件</th><th>倍率</th>${C.COLORS.map((c) => `<th>${c.nm}</th>`).join('')}</tr>
  ${cond.map(([n, m]) => `<tr><td>${n}</td><td class="hl">${m.toFixed(2)}</td>${E.colorProbs(m).map((p, i) => `<td class="${i >= 5 && m > 2 ? 'hl' : ''}">${pc(p, p < 0.01 ? 2 : 1)}</td>`).join('')}</tr>`).join('')}</table></div>
  <p class="lead" style="margin-top:8px">倍率 ＝ 素質 × 年代 × 環境 × RUSH 1.6 × 得意1.25／苦手0.8。虹の重みは 0.3% × 倍率の6乗。</p>`));

// 5. 演出
S.push(sec('演出', `フリーズは<em>12,500回転に1回</em>`, '演出は抽選結果を見せるだけで、結果には影響しない（フリーズの+15を除く）。',
  `<div class="f2"><div class="box"><h3>フリーズ　1/12,500</h3><p>暗転1.7秒 →「覚醒 全教科+15」。1人生あたり約${STATS.life.freeze.toFixed(2)}%（約${od(STATS.life.freeze / 100)}）</p></div>
  <div class="box"><h3>全開花　${STATS.life.kaika.toFixed(2)}%</h3><p>6教科すべてが赤以上のとき。金のフラッシュと紙吹雪</p></div>
  <div class="box"><h3>+0から復活　虹の${pc(C.FUKKATSU_P, 0)}</h3><p>いったん+0に見せてから「復活」で虹に変わる</p></div>
  <div class="box"><h3>覚醒　虹が停止</h3><p>虹が止まった瞬間に、教科名と伸びた点数が出る</p></div></div>`));

// 6. 予告
const yrow = (lb, key) => { const m = Object.fromEntries(C.YOKOKU[key]); return `<tr><td>${lb}</td>${['niji', 'kin', 'aka', 'midori', 'weak', 'none'].map((k) => `<td class="${m[k] >= 0.3 && k !== 'none' ? 'hl' : ''}">${m[k] ? pc(m[k], 0) + (key === 'low' && k === 'aka' ? '（ガセ）' : '') : '—'}</td>`).join('')}</tr>`; };
S.push(sec('演出', `予告はその年いちばん良い色で決まる。<em>赤予告はガセあり</em>`, '6教科のうち最高の色ごとの、予告が出る割合。',
  `<div class="scroll"><table><tr><th>最高の色</th><th>虹予告</th><th>金予告</th><th>赤予告</th><th>緑予告</th><th>弱予告</th><th>予告なし</th></tr>
  ${yrow('虹', 6)}${yrow('金', 5)}${yrow('赤', 4)}${yrow('緑', 3)}${yrow('青以下', 'low')}</table></div>
  <div class="stat">${Object.entries(C.CUTIN).map(([k, [p, l]]) => `<div><b class="q">「${l}」</b><span>${C.YOKOKU_NM[k]}の${pc(p, 0)}で先生のカットイン</span></div>`).join('')}</div>`));

// 7. 立場
const tr = (nm, t) => `<tr><td>${nm}</td>${t.cut.map((c) => `<td>上位${pc(c, 0)}</td>`).join('')}<td>それ以外</td></tr><tr><td style="opacity:.7">　入試の加点</td>${t.bonus.map((b) => `<td>${b > 0 ? '+' : ''}${b}</td>`).join('')}</tr>`;
S.push(sec('立場・進学', `選抜クラスは進学校で<em>上位50%</em>、公立は<em>上位55%</em>`, '立場は同じ学校の中での位置で毎年決まる。進学校・中高一貫の生徒は同学年の上位層から集まるので、同じ実力でも順位は下がる。',
  `<div class="scroll"><table><tr><th>環境</th>${C.TACHIBA_NM.map((n) => `<th>${n}</th>`).join('')}</tr>${tr('公立', C.TACHIBA.pub)}${tr('進学校・中高一貫', C.TACHIBA.elite)}${tr('予備校（浪人）', C.TACHIBA.yobiko)}</table></div>
  <p class="lead" style="margin-top:8px">公立の学年トップ層は指定校推薦の枠があり加点。進学校の補習組は「深海魚」になりやすく減点。</p>`));

// 8. 誘い
const iv = STATS.invite;
S.push(sec('立場・進学', `中学受験は受けると難関大以上が<em>${(iv.jukenYes.hard / iv.jukenNo.hard).toFixed(2)}倍</em>`, '誘いが来た人どうしで比べた、旧帝・早慶〜関関同立以上に入る割合。',
  `<div class="f2"><div class="box"><h3>中学受験（小6の終わり・上位${C.INVITE.juken.top * 100}%）</h3><div class="scroll"><table><tr><th></th><th>私立中高一貫</th><th>地元の公立中</th></tr>
  <tr><td>伸び</td><td class="hl">×${C.ENV_MULT.ikkanChu}（中学）</td><td>×1.00</td></tr><tr><td>高校受験</td><td>なし</td><td>あり</td></tr><tr><td>難関大以上</td><td class="hl">${iv.jukenYes.hard}%</td><td>${iv.jukenNo.hard}%</td></tr></table></div></div>
  <div class="box"><h3>高校受験（中3の終わり・上位${C.INVITE.koko.top * 100}%）</h3><div class="scroll"><table><tr><th></th><th>難関進学校</th><th>地元の公立</th></tr>
  <tr><td>伸び</td><td class="hl">×${C.ENV_MULT.shingakuAll}（選抜なら高2・高3 ×${(C.ENV_MULT.shingakuAll * C.ENV_MULT.shingakuKo).toFixed(2)}）</td><td>×1.00</td></tr><tr><td>選抜クラス</td><td>2人に1人</td><td>ほぼ全員トップ層</td></tr><tr><td>難関大以上</td><td>${iv.kokoYes.hard}%</td><td>${iv.kokoNo.hard}%</td></tr></table></div></div></div>
  <p class="lead" style="margin-top:8px">高校は、選抜クラスに残れる力があるときだけ進学校が得になる。中高一貫に進む人は同学年の${(CAL.stats.ikkan * 100).toFixed(1)}%、難関進学校は${(CAL.stats.shingaku * 100).toFixed(1)}%。</p>`));

// 模試
const tests = Object.keys(C.MOSHI);
S.push(sec('模試', `模試ごとに<em>偏差値の出方が違う</em>`, '同じ実力でも、受ける人の層が高い模試ほど偏差値は低く出る。駿台全国模試は東大理三のA判定ライン77・東大文三66に合わせ、ほかは目安。',
  `<div class="scroll"><table><tr><th>模試</th><th>時期</th><th>受験者の平均</th><th>同学年の真ん中の人</th><th>上位1%の人</th></tr>${tests.map((t) => { const m = C.MOSHI[t]; const ph = Object.entries(C.MOSHI_BY_PHASE).filter(([, v]) => v.includes(t)).map(([k]) => ({ yo: '年長', sho: '小学', chu: '中学', ko: '高校', ronin: '浪人' })[k]).join('・'); return `<tr><td>${m.nm}</td><td>${ph}</td><td>上位${pc(1 - Phi(m.mu), 0)}の人</td><td>${E.moshiDev(0.5, t).toFixed(1)}</td><td class="hl">${E.moshiDev(0.01, t).toFixed(1)}</td></tr>`; }).join('')}</table></div>
  <div class="f2" style="margin-top:12px">${['shinken', 'sundai'].map((t) => `<div class="box"><h3>${C.MOSHI[t].nm}：合格ラインの偏差値</h3><div class="scroll"><table>${E.moshiLevels(t).map(([n, d]) => `<tr><td>${n}</td><td class="hl">${d.toFixed(1)}</td></tr>`).join('')}</table></div></div>`).join('')}
  ${['tousho', 'shinkenChu', 'sundaiChu'].map((t) => `<div class="box"><h3>${C.MOSHI[t].nm}</h3><div class="scroll"><table>${E.moshiLevels(t).map(([n, d]) => `<tr><td>${n}</td><td class="hl">${d.toFixed(1)}</td></tr>`).join('')}</table></div></div>`).join('')}</div>
  <p class="lead" style="margin-top:8px">判定は「自分の偏差値 − 合格ライン」で、+3以上A・0以上B・−3以上C・−6以上D・それ未満E。当日のブレは±1.5〜2程度。</p>`));

// 9. 入試
S.push(sec('入試', `合否は<em>入試評価</em>が基準点を超えるかどうか`, '',
  `<div class="formula">入試評価 ＝ 教科の平均 ＋ 0.35×（最高の教科 − 平均）＋ 立場 ＋ 本番の出来</div>
  <p class="lead" style="margin-top:8px">本番の出来は ±${C.EXAM.luckMax}（大失敗・不調・実力どおり・好調・神がかり）。基準点は${fmt(CAL.n)}人の人生を回して、各大学グループの人数が統計どおりになるように決めた値。</p>
  <div class="scroll"><table><tr><th>合格する区分</th><th>入試評価の基準</th><th>同学年での人数</th></tr>${B.slice(0, C.TOP_BANDS).map((b, k) => `<tr><td>${b.n}</td><td class="hl">${CAL.top[k].toFixed(1)}</td><td>${fmt(b.c)}人</td></tr>`).join('')}</table></div>
  <p class="lead" style="margin-top:8px">それ未満は「評価＋家庭・志向のばらつき（標準偏差${CAL.resSd.toFixed(1)}）」の順に、その他の私立大学・短大・専門学校・就職・中学卒業へ。浪人するのは同学年の${STATS.life.ronin1.toFixed(1)}%（二浪以上${STATS.life.ronin2.toFixed(2)}%、三浪以上${STATS.life.ronin3.toFixed(3)}%）。浪人は何年でもできるが、伸びは一浪×0.90から1年ごとに×0.93ずつ下がる。</p>`));

// 10. 最終学歴
S.push(sec('最終学歴', `100万人を回すと<em>統計どおり</em>に分かれる`, `目標は文部科学省「学校基本統計」（大学58.6%・短大2.7%・高専1.0%・専門学校23.1%）と各大学の入学者数。ゲームと同じ道筋で${fmt(STATS.n)}人を回した結果。`,
  `<div class="scroll"><table><tr><th>区分</th><th>人数</th><th>目標</th><th>出現率</th><th>${STATS.n >= 1e6 ? STATS.n / 1e4 + '万' : fmt(STATS.n)}人の結果</th></tr>
  ${STATS.bands.map((b, i) => `<tr><td>${b.n}</td><td>${fmt(B[i].c)}</td><td>${b.target.toFixed(2)}%</td><td>${od(B[i].c / N)}</td><td class="ok">${b.sim.toFixed(2)}%</td></tr>` + (B[i].sub ? B[i].sub.map((u) => `<tr><td style="padding-left:1.4em;opacity:.85">└ ${u.n}</td><td>${fmt(B[i].c * u.share)}</td><td>${(B[i].c * u.share / N * 100).toFixed(2)}%</td><td>${od(B[i].c * u.share / N)}</td><td></td></tr>`).join('') : '')).join('')}</table></div>
  <p class="lead" style="margin-top:8px">地方国公立大とその他の私立大学は、入試評価の順に偏差値帯で分けて大学名を出す（人数は目安）。東大理三は東大の中の上位100人。大学グループ別の人数は各大学の公表入学者数の概数、中卒（高校中退含む）は高校進学率と中途退学率からの推計。</p>`));

// 11. 大学編
const ed = STATS.edu;
S.push(sec('大学編', `大学に入っても<em>${ed.drop.toFixed(1)}%</em>は中退する`, '操作なし。1年ごとに中退を抽選し、卒業後は大学院・博士・医師国家試験まで進む。',
  `<div class="stat"><div><b>${ed.drop.toFixed(1)}%</b><span>大学中退（年2%前後・大学による）</span></div><div><b>${(ed.master + ed.phd).toFixed(1)}%</b><span>大学院へ（東大・京大は約55%）</span></div><div><b>${ed.phd.toFixed(2)}%</b><span>博士号まで</span></div><div><b>${ed.doctorMD.toFixed(2)}%</b><span>医師国家試験に合格</span></div></div>
  <div class="scroll" style="margin-top:12px"><table><tr><th>区分</th><th>年間中退率</th><th>大学院進学</th></tr>${B.slice(0, 13).filter((b) => !b.med).map((b) => `<tr><td>${b.n}</td><td>${pc(b.drop, 1)}</td><td>${pc(b.grad, 0)}</td></tr>`).join('')}</table></div>
  <p class="lead" style="margin-top:8px">大学の年間中退率は全国で2.04%（令和5年度）。大学院進学率は大学別の目安。</p>`));

// 12. 称号
const tiers = [['UR', '伝説'], ['SSR', '最難関'], ['SR', '難関'], ['R', '大学・専門'], ['N', '社会へ']];
for (const [t, nm] of tiers) {
  const list = E.TITLES.filter((x) => x[0] === t);
  S.push(sec('称号', `称号 <span class="tn ${t}">${t}</span>：${nm}の${list.length}種`, `全体の${(STATS.tier[t] || 0).toFixed(t === 'UR' ? 3 : 1)}%（約${od((STATS.tier[t] || 0) / 100)}）。上から順に調べて、最初に当てはまったものが付く。`,
    `<div class="scroll"><table><tr><th>称号</th><th>条件</th><th>出現率</th></tr>${list.map((x) => `<tr><td class="tn ${t}">${x[1]}</td><td style="text-align:left;white-space:normal">${x[2]}</td><td>${STATS.title[x[1]] != null ? STATS.title[x[1]].toFixed(3) + '%' : '—'}</td></tr>`).join('')}</table></div>`));
}

// 13. まとめ
const L = STATS.life;
S.push(sec('まとめ', '確率まとめ：<em>1人生あたり</em>', '',
  `<div class="stat"><div><b>${pc(B[0].c / N, 2)}</b><span>東大（${od(B[0].c / N)}）</span></div><div><b>${(STATS.tier.UR).toFixed(3)}%</b><span>URの称号</span></div>
  <div><b>${pc((B[2].c + B[3].c + 100) / N, 2)}</b><span>医学部医学科</span></div><div><b>${pc(C.UNIV_RATE, 1)}</b><span>大学に入る</span></div>
  <div><b>${L.rushEver.toFixed(0)}%</b><span>RUSHに入る（平均${L.rushAvg}回）</span></div><div><b>${L.gold.toFixed(0)}%</b><span>金が1個以上</span></div>
  <div><b>${L.niji.toFixed(0)}%</b><span>虹が1個以上</span></div><div><b>${L.kaika.toFixed(2)}%</b><span>全開花</span></div>
  <div><b>${L.freeze.toFixed(3)}%</b><span>フリーズ</span></div><div><b>${L.ronin1.toFixed(1)}%</b><span>浪人する</span></div></div>`));

S.push(sec('出典', '数字の出どころ', '',
  `<ul style="font-size:13px;padding-left:1.2em">${C.SOURCES.map(([t, u]) => `<li><a style="color:#ffe08a" href="${u}">${t}</a></li>`).join('')}<li>大学グループ別の人数・大学院進学率：各大学の公表値をもとにした概数（目安）</li></ul>`));

document.getElementById('main').innerHTML = S.join('');
