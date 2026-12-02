// 学歴スロット：画面
import * as C from './config.js';
import * as E from './engine.js';
import { CAL } from './calib.js';
import { STATS } from './stats.js';
import * as F from './fx.js';

const $ = (s) => document.querySelector(s);
const fmt = (n) => Math.round(n).toLocaleString('ja-JP');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rng = Math.random;
const odds = (share) => '1/' + fmt(1 / share);
let G = null, busy = false;
const W = (ms) => F.sleep(G && G.auto ? ms * 0.2 : ms);

function qnorm(p) {
  p = Math.min(Math.max(p, 1e-9), 1 - 1e-9);
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239], b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572], c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549671500704100, 4.374664141464968, 2.938163982698783], d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
  let q, r;
  if (p < 0.02425) { q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  if (p > 1 - 0.02425) { q = Math.sqrt(-2 * Math.log(1 - p)); return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  q = p - 0.5; r = q * q;
  return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
}
const dev = (f) => Math.max(20, Math.min(85, 50 + 10 * qnorm(1 - f)));
const grade = (v) => v >= 90 ? 'S' : v >= 80 ? 'A' : v >= 70 ? 'B' : v >= 60 ? 'C' : v >= 50 ? 'D' : v >= 40 ? 'E' : v >= 30 ? 'F' : 'G';
const topPct = (f) => (f < 0.001 ? (f * 100).toFixed(3) : f < 0.01 ? (f * 100).toFixed(2) : (f * 100).toFixed(1)) + '%';

/* ---------- スタート画面 ---------- */
const opt = { bunri: 'bun', tokui: 2 };
function renderChips() {
  $('#tokui').innerHTML = C.SUBJECTS.map((s, j) => `<button data-j="${j}" aria-pressed="${j === opt.tokui}">${s}</button>`).join('');
  $('#tokui').querySelectorAll('button').forEach((b) => (b.onclick = () => { opt.tokui = +b.dataset.j; renderChips(); }));
}
$('#bunri').querySelectorAll('button').forEach((b) => (b.onclick = () => {
  opt.bunri = b.dataset.v;
  $('#bunri').querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b));
  opt.tokui = C.BUNRI[opt.bunri].own[opt.bunri === 'bun' ? 1 : 0];
  renderChips();
}));
renderChips();
const B = C.BANDS, N = C.N_COHORT;
$('#odds').innerHTML = [
  ['東大合格', B[0].c / N], ['東大理三', 100 / N], ['医学部医学科', (B[2].c + B[3].c + 100) / N], ['UR称号', STATS.tier.UR / 100],
].map(([n, s]) => `<div><b>${odds(s)}</b><span>${n}</span></div>`).join('');

/* ---------- プレイ画面 ---------- */
$('#subj').innerHTML = C.SUBJECTS.map((s, j) => `<div class="row"><span class="nm" id="sn${j}">${s}</span><span class="bar"><i id="sb${j}"></i></span><span class="v" id="sv${j}">0</span><span class="g" id="sg${j}">G</span><span class="lamp" id="sl${j}"></span></div>`).join('');
const LINES = [
  ['…今年は寝てたな', 'まあ、こういう年もある', '焦らなくていい'],
  ['コツコツいこう', '悪くない', '基礎が大事だ'],
  ['その調子', '悪くないぞ', '少しずつ伸びてる'],
  ['いい調子だ', 'ちゃんとやってるな', '手応えあるだろ'],
  ['伸びてきたな', 'お、やるじゃないか', 'いい顔してる'],
  ['職員室で名前が出てたぞ', '…これは本物かもしれない', '目の色が違う'],
  ['君は、どこまで行くんだ', 'こんな子、何年ぶりだろう', '……化けたな'],
];
function who(si) {
  const p = G.p;
  if (si <= 0) return '園の先生';
  if (si >= 13) return '予備校の講師';
  if (si >= 4 && si <= 6 && p.inv.juken) return '塾の先生';
  return '担任の先生';
}
const lvKo = (f) => (f < 0.05 ? '県立トップ校' : f < 0.2 ? '地域の進学校' : f < 0.5 ? '中堅校' : f < 0.85 ? '地元の高校' : '定時制・通信制の高校');
const lvChu = (f) => (f < 0.02 ? '最難関私立（御三家クラス）' : f < 0.06 ? '難関私立' : '中堅私立');
function org(si) {
  if (si < 0) return 'これから';
  if (si === 0) return '幼稚園・保育園';
  if (si <= 6) return '公立小学校';
  if (si <= 9) return G.chu;
  if (si <= 12) return G.ko;
  return '予備校';
}
function setLamp(j, ci, txt) {
  const l = $('#sl' + j);
  l.className = 'lamp' + (ci == null ? '' : ' k' + ci);
  l.textContent = txt || '';
}
function renderSubj() {
  const p = G.p;
  C.SUBJECTS.forEach((s, j) => {
    const v = p.ab[j];
    $('#sn' + j).innerHTML = esc(s) + (j === p.tokui ? '<i>★</i>' : j === p.nigate ? '<i>▼</i>' : '');
    $('#sb' + j).style.width = v + '%';
    $('#sv' + j).textContent = Math.floor(v);
    $('#sg' + j).textContent = grade(v);
  });
}
function renderStatus() {
  const p = G.p, si = p.si;
  const tot = E.total(p);
  $('#stg').innerHTML = si < 0 ? 'スタート' : `${C.STAGES[si].lb}<small>${C.STAGES[si].age}歳</small>`;
  let o = `<span>${esc(org(si))}</span>`;
  if (si >= 7) o += `<span class="badge t${p.tachiba}">${C.TACHIBA_NM[p.tachiba]}</span>`;
  if (p.rush.on) o += `<span class="badge rush">RUSH ${p.rush.count}年目</span>`;
  $('#org').innerHTML = o;
  $('#tot').innerHTML = `${Math.floor(tot)}<small>/600</small>`;
  if (si >= 0) {
    const f = p.fHist[si];
    $('#rank').innerHTML = `同学年 109万人中 <b>${fmt(E.rankOfF(f))}位</b>（上位${topPct(f)}）`;
    $('#dev').textContent = `偏差値 ${dev(f).toFixed(1)}`;
    $('#mbar').style.width = Math.max(2, Math.min(100, (dev(f) - 25) / 55 * 100)) + '%';
  } else { $('#rank').textContent = '同学年 約109万人'; $('#dev').textContent = ''; $('#mbar').style.width = '0'; }
  renderSubj();
}
function setGo() {
  const b = $('#go');
  b.textContent = G.phase === 'exam' ? '入試本番を回す！' : `タップして${C.STAGES[G.next].lb}を回す`;
  b.disabled = false;
}
function show(id) {
  for (const s of ['start', 'play', 'branch', 'final']) $('#' + s).hidden = s !== id;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
function toast(html) { $('#toast').innerHTML = `<div class="toast">${html}</div>`; }

function newGame(auto) {
  let no = 1;
  try { no = (+localStorage.getItem('gakureki-n') || 0) + 1; localStorage.setItem('gakureki-n', no); } catch (e) { /* 保存できない環境 */ }
  G = { p: E.newPerson(rng, { bunri: opt.bunri, tokui: opt.tokui }), name: ($('#nm').value.trim() || 'あなた').slice(0, 12), auto, no, phase: 'spin', next: 0, chu: '地元の公立中', ko: '', force: null, forceLuck: null };
  $('#dots').innerHTML = ''; $('#ev').textContent = ''; $('#toast').innerHTML = ''; $('#yok').textContent = ''; $('#yok').className = 'yok';
  for (let j = 0; j < 6; j++) setLamp(j, null, '');
  $('#who').textContent = '園の先生'; $('#line').textContent = 'さあ、はじめようか。';
  renderStatus(); setGo(); show('play');
  if (auto) setTimeout(autoStep, 300);
}

async function doSpin() {
  if (busy || !G) return;
  if (G.phase === 'exam') return doExam();
  busy = true; $('#go').disabled = true;
  const p = G.p, si = G.next;
  const r = E.spinYear(p, si, rng, G.force);
  G.force = null;
  $('#ev').textContent = ''; $('#toast').innerHTML = '';
  for (let j = 0; j < 6; j++) { const l = $('#sl' + j); l.className = 'lamp spin'; l.textContent = ''; }
  const yk = $('#yok');
  yk.className = 'yok'; yk.textContent = '';
  F.tone(220, 0.05);
  await W(350);
  if (r.rushStart) { await F.overlay('pop', '集中期RUSH 突入！', G.auto ? 200 : 1000); }
  if (r.yokoku !== 'none') {
    yk.className = 'yok y-' + r.yokoku; yk.textContent = C.YOKOKU_NM[r.yokoku];
    F.tone({ weak: 330, midori: 440, aka: 520, kin: 660, niji: 880 }[r.yokoku], 0.25, 'sawtooth', 0.05);
    await W(650);
  }
  if (r.cutin && !G.auto) {
    const face = $('.say svg').outerHTML;
    await F.overlay('cut c-' + r.yokoku, `<div>${face}<span>「${esc(r.cutin)}」</span></div>`, 950);
  }
  if (r.freeze) {
    if (!G.auto) { await F.overlay('black', '……', 1700); [196, 262, 330, 392, 523].forEach((f, i) => F.tone(f, 0.4, 'sawtooth', 0.05, i * 0.15)); }
    await F.overlay('pop', '覚醒　全教科+15', G.auto ? 200 : 1300);
  }
  // 数字はリールが止まるまで伸ばさない
  const final = p.ab.slice();
  r.gains.forEach((g, j) => { p.ab[j] = final[j] - g; });
  renderSubj();
  for (let j = 0; j < 6; j++) {
    const ci = r.colors[j];
    await W(ci >= 5 ? 420 : 170);
    if (ci === 6 && r.fukkatsu[j]) {
      setLamp(j, 0, '+0'); F.stopSound(0); await W(650);
      F.overlay('pop', '復活！', G.auto ? 150 : 700); F.tone(988, 0.2, 'triangle', 0.07);
      await W(300);
    }
    const g = r.gains[j];
    setLamp(j, ci, g > 0 ? '+' + Math.round(g) : '+0');
    F.stopSound(ci);
    p.ab[j] = final[j];
    renderSubj();
    if (ci === 6) { await F.overlay('pop', `覚醒　${C.SUBJECTS[j]} +${Math.round(g)}`, G.auto ? 150 : 900); }
  }
  if (r.kaika) { F.confetti(); await F.overlay('gold', '全開花', G.auto ? 200 : 1400); }
  F.winSound(r.best);
  const f = E.fOfTable(CAL.stage[Math.min(si, C.LAST_SCHOOL_STAGE)], E.total(p));
  const prevT = p.tachiba;
  E.afterYear(p, si, f);
  renderStatus();
  const line = si === 12 ? ['ここからが勝負だぞ', 'ここからが勝負だぞ', '君は思ったより粘り強い', '君は思ったより粘り強い', '君は最初から何か持ってたよ', '…正直、初日から分かってた'][p.set] : LINES[r.best][Math.floor(Math.random() * 3)];
  $('#who').textContent = who(si); $('#line').textContent = `「${line}」`;
  $('#mouth').setAttribute('d', r.best >= 4 ? 'M21 41q9 9 18 0' : r.best <= 1 ? 'M24 45q6-4 12 0' : 'M23 43q7 5 14 0');
  const sum = r.gains.reduce((a, b) => a + b, 0);
  $('#ev').textContent = `総合 +${Math.round(sum)}` + (r.rush ? '（RUSH中 伸び×1.6）' : '');
  const d = document.createElement('i');
  d.className = 'k' + r.best; d.title = C.STAGES[si].lb;
  d.textContent = C.STAGES[si].lb.replace('小学', '小').replace('中学', '中').replace('高校', '高').replace('年', '').replace('年長', '長');
  $('#dots').appendChild(d);
  if (si >= 7 && p.tachiba !== prevT) toast(`校内の立場：<b>${C.TACHIBA_NM[p.tachiba]}</b>` + (p.env.ko !== 'pub' && si >= 10 && p.tachiba <= 1 ? '（高2・高3は伸び×1.20）' : ''));
  busy = false;
  after(si, f);
}

function after(si, f) {
  const p = G.p;
  if (si === 6) {
    if (p.inv.juken) return branchJuken(f);
    G.chu = '地元の公立中';
    toast('地元の公立中学へ進学。');
  }
  if (si === 9) {
    if (p.env.chu === 'ikkan') { G.ko = G.chu.replace('の中高一貫', '') + '（高校へ内部進学）'; toast('中高一貫なので高校受験はなし。'); }
    else if (p.inv.koko) return branchKoko(f);
    else { G.ko = '公立 ' + lvKo(f); toast(`高校受験：<b>${esc(G.ko)}</b> に進学。`); }
  }
  G.next = si + 1;
  if (si >= C.LAST_SCHOOL_STAGE) G.phase = 'exam';
  setGo();
  if (G.auto) setTimeout(autoStep, 250);
}

function branch(title, note, offers, onPick, autoIdx) {
  const p = G.p, f = p.fHist[p.si];
  $('#branch').innerHTML = `<p class="note" style="margin:0">${C.STAGES[p.si].lb}の終わり ／ 同学年 上位${topPct(f)}・偏差値 ${dev(f).toFixed(1)}</p><h2>${title}</h2><p class="note" style="margin:0 0 4px">${note}</p>` +
    offers.map((o, i) => `<button class="offer" data-i="${i}"><b>${esc(o.t)}</b><ul>${o.l.map((x) => `<li>${x}</li>`).join('')}</ul></button>`).join('');
  $('#branch').querySelectorAll('.offer').forEach((b) => (b.onclick = () => {
    onPick(+b.dataset.i);
    show('play');
    G.next = p.si + 1; setGo(); renderStatus();
    if (G.auto) setTimeout(autoStep, 250);
  }));
  show('branch');
  F.tone(660, 0.3, 'triangle', 0.07);
  if (G.auto) setTimeout(() => $('#branch').querySelectorAll('.offer')[autoIdx()].click(), 400);
}
function branchJuken(f) {
  const nm = lvChu(f) + 'の中高一貫';
  branch('中学受験の合格通知が届いた', `小6の終わり、同学年の上位${C.INVITE.juken.top * 100}%に届く。どちらを選んでも東大への道はある。`, [
    { t: nm + 'へ進む', l: ['中学3年間の伸び ×1.15', '高校受験なし（そのまま内部進学）', '周りは上位層ばかり。校内で上の方に残れるかが勝負'] },
    { t: '地元の公立中へ進む', l: ['伸び ×1.00', '学年トップ層なら入試で加点（推薦の枠）', '中3で高校受験の分かれ道あり'] },
  ], (i) => { if (i === 0) { G.p.env.chu = 'ikkan'; G.chu = nm; } else G.chu = '地元の公立中'; }, () => (rng() < C.INVITE.juken.acceptSim ? 0 : 1));
}
function branchKoko(f) {
  const lv = lvKo(f);
  branch('高校受験：2校から声がかかった', `中3の終わり、同学年の上位${C.INVITE.koko.top * 100}%に届く。どちらを選んでも東大への道はある。`, [
    { t: '難関進学校・特進コース', l: ['高校3年間の伸び ×1.08', '選抜クラス以上なら高2・高3はさらに ×1.20', '選抜クラスに残れるのは2人に1人'] },
    { t: '公立 ' + lv, l: ['伸び ×1.00', '学年トップ層なら指定校推薦の枠（加点）', '学年トップ層に入れる見込みが高い'] },
  ], (i) => { if (i === 0) { G.p.env.ko = 'shingaku'; G.ko = '私立 難関進学校・特進'; } else G.ko = '公立 ' + lv; }, () => (rng() < C.INVITE.koko.acceptSim ? 0 : 1));
}

/* ---------- 入試 ---------- */
async function doExam() {
  busy = true; $('#go').disabled = true;
  const p = G.p;
  for (let j = 0; j < 6; j++) { const l = $('#sl' + j); l.className = 'lamp spin'; l.textContent = ''; }
  $('#yok').className = 'yok'; $('#yok').textContent = '入試本番';
  await W(900);
  const ex = E.exam(p, rng, CAL, G.forceLuck); G.forceLuck = null;
  const ci = ex.luck >= 1.5 ? 6 : ex.luck >= 0.5 ? 5 : ex.luck > -0.5 ? 3 : ex.luck > -1.5 ? 1 : 0;
  for (let j = 0; j < 6; j++) { await W(150); setLamp(j, ci, ''); F.stopSound(ci); }
  $('#yok').className = 'yok' + (ci >= 5 ? ' y-kin' : ci === 0 ? ' y-weak' : '');
  $('#yok').textContent = `本番の出来：${ex.luckNm}`;
  F.winSound(ci);
  await W(1100);
  busy = false;
  examResult(ex);
}
function examResult(ex) {
  const p = G.p, res = E.resolveResult(p, ex, CAL, rng), b = B[res.band];
  G.res = res;
  const head = res.band === 0 ? '東大合格！！' : res.band <= 3 ? '最難関に合格！' : b.nonu ? '進路が決まった' : '合格！';
  const sch = b.nonu ? res.label.replace(/ 卒業$/, '').replace(/（最終学歴.*）/, '') : `${res.sc.s} ${res.sc.ka || res.sc.fac}`;
  const canR = res.band !== 0 && p.ronin < 2 && res.band <= 13;
  const att = p.ronin ? C.STAGES[12 + p.ronin].lb : '現役';
  $('#branch').innerHTML = `<p class="note" style="margin:0">${att}の入試 ／ 模試判定は「${B[ex.mock] ? B[ex.mock].n : 'その他'}」レベル</p><h2>${head}</h2><p class="res-big">${esc(sch)}</p>
  <p class="note" style="margin:0">区分：${b.n}（約${odds(b.c / N)}）／ 入試評価 109万人中 ${fmt(res.rank)}位</p>
  <div class="calc"><div><span>教科の平均</span><b>${ex.mean.toFixed(1)}</b></div><div><span>得意の上乗せ 0.35×(最高${Math.floor(ex.mx)}−平均)</span><b>+${(0.35 * (ex.mx - ex.mean)).toFixed(1)}</b></div>
  <div><span>立場（${C.TACHIBA_NM[p.tachiba]}）</span><b>${ex.tb >= 0 ? '+' : ''}${ex.tb.toFixed(1)}</b></div><div><span>本番の出来（${ex.luckNm}）</span><b>${ex.luck >= 0 ? '+' : ''}${ex.luck.toFixed(1)}</b></div>
  <div class="sum"><span>入試評価</span><b>${ex.E.toFixed(1)}</b></div></div>
  <button class="big" id="ok">この進路で決定</button>${canR ? `<button class="ghost" id="ro">浪人してもう1年（${p.ronin ? '二浪' : '一浪'}）</button><p class="note">浪人の1年は伸び×0.90。予備校の立場で加点が変わる。本番の出来は引き直し。</p>` : ''}`;
  show('branch');
  if (res.band <= 1) { F.confetti(80); F.winSound(6); } else if (res.band <= 3) F.winSound(5);
  $('#ok').onclick = () => uniPhase();
  if (canR) $('#ro').onclick = () => {
    p.ronin++; G.phase = 'spin'; G.next = C.LAST_SCHOOL_STAGE + p.ronin;
    show('play'); $('#ev').textContent = ''; toast(`${C.STAGES[G.next].lb}。予備校で1年。`); setGo();
    if (G.auto) setTimeout(autoStep, 250);
  };
  if (G.auto) setTimeout(() => { (canR && E.decideRonin(p, ex, rng) ? $('#ro') : $('#ok')).click(); }, 600);
}

/* ---------- 大学編（自動） ---------- */
async function uniPhase() {
  const p = G.p, res = G.res;
  const head = B[res.band].nonu ? 'その後' : '大学編（自動）';
  $('#branch').innerHTML = `<p class="note" style="margin:0">操作なし。卒業まで進む。</p><h2>${head}</h2><ul class="timeline" id="tl"></ul><button class="big" id="toCard" hidden>結果カードを見る</button>`;
  show('branch');
  for (const [age, t] of res.ev) {
    await W(550);
    const li = document.createElement('li');
    li.innerHTML = `<b>${age}歳</b><span>${esc(t)}</span>`;
    $('#tl').appendChild(li); F.tone(520, 0.08, 'triangle', 0.05);
  }
  await W(500);
  $('#toCard').hidden = false; $('#toCard').onclick = renderFinal;
  if (G.auto) setTimeout(renderFinal, 400);
}

function storyRows() {
  const p = G.p, res = G.res, rows = [];
  rows.push([11, `小6で同学年の上位${topPct(p.fHist[6])}`]);
  rows.push([12, G.chu]);
  rows.push([15, G.ko]);
  if (p.ronin) rows.push([18, p.ronin === 2 ? '二浪して再挑戦' : '一浪して再挑戦']);
  for (const e of res.ev) rows.push(e);
  return rows;
}
function renderFinal() {
  const p = G.p, res = G.res, b = B[res.band], t = res.title;
  const bandShare = b.c / N;
  const tierShare = (STATS.tier[t.tier] || 0) / 100;
  const f = res.f;
  const data = {
    frame: t.frame, tier: t.tier, title: t.nm, name: G.name, label: res.label, no: `${G.no}回目の人生`,
    band: `${b.n}・出現率 約${odds(bandShare)}`, total: `${Math.floor(E.total(p))}/600`, rank: `${fmt(res.rank)}位`, dev: dev(f).toFixed(1),
    set: `設定${p.set + 1}`, type: C.TYPES[p.type].nm, ronin: ['現役', '一浪', '二浪'][p.ronin],
    grades: C.SUBJECTS.map((s, j) => [s, grade(p.ab[j])]), hist: p.hist.map((h) => h.best),
  };
  G.card = data;
  $('#final').innerHTML = `<div class="card fr-${t.frame}"><div class="in">
  <div><span class="tier ${t.tier}">${t.tier}</span><span class="ttl">${esc(t.nm)}</span></div>
  <div class="tdesc">${esc(t.desc)}・${t.tier}は全体の約${odds(tierShare)}</div>
  <div class="nm">${esc(G.name)} の最終学歴</div><div class="sch">${esc(res.label)}</div><div class="band">${esc(data.band)}</div>
  <div class="kv"><div><span>総合</span><b>${data.total}</b></div><div><span>同学年順位（109万人中）</span><b>${data.rank}</b></div><div><span>偏差値</span><b>${data.dev}</b></div>
  <div><span>素質</span><b>${data.set}</b></div><div><span>成長の型</span><b>${data.type}</b></div><div><span>浪人</span><b>${data.ronin}</b></div></div>
  <div class="grades">${data.grades.map(([s, g]) => `<div><span>${s}</span><b>${g}</b></div>`).join('')}</div>
  <ul class="story">${storyRows().map(([a, s]) => `<li><b>${a}歳</b><span>${esc(s)}</span></li>`).join('')}</ul>
  <div class="dots" style="justify-content:flex-start">${p.hist.map((h) => `<i class="k${h.best}">${h.si === 0 ? '長' : C.STAGES[h.si].lb.replace('小学', '小').replace('中学', '中').replace('高校', '高').replace('年', '')}</i>`).join('')}</div>
  </div></div>
  <div class="acts"><button id="img">画像で保存</button><a class="x" id="share" href="#" target="_blank" rel="noopener">Xでシェア</a><button id="cp">結果をコピー</button><a href="analysis.html">解析まとめ</a><button class="again" id="again">もう1回</button></div>`;
  const txt = `【学歴スロット】${G.name}の最終学歴は「${res.label}」！ ${t.tier}「${t.nm}」／同学年109万人中${fmt(res.rank)}位・素質 設定${p.set + 1}・${C.TYPES[p.type].nm} #学歴スロット`;
  $('#share').href = 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(txt + ' ' + location.href.split('#')[0]);
  $('#cp').onclick = () => navigator.clipboard.writeText(txt).then(() => ($('#cp').textContent = 'コピーしました'), () => ($('#cp').textContent = 'コピーできませんでした'));
  $('#again').onclick = () => show('start');
  $('#img').onclick = async () => { $('#cardImg').src = await F.drawCard(data); $('#ovImg').hidden = false; };
  show('final');
  if (t.tier === 'UR' || t.tier === 'SSR') { F.confetti(90); [523, 659, 784, 1047, 1319].forEach((fr, i) => F.tone(fr, 0.3, 'triangle', 0.07, i * 0.12)); }
}
$('#closeImg').onclick = () => ($('#ovImg').hidden = true);
$('#ovImg').addEventListener('click', (e) => { if (e.target === $('#ovImg')) $('#ovImg').hidden = true; });

function autoStep() { if (G && G.auto && !busy && !$('#play').hidden) doSpin(); }
$('#begin').onclick = () => newGame(false);
$('#auto').onclick = () => newGame(true);
$('#go').onclick = doSpin;

/* ---------- 確認用メニュー（URLの末尾に #demo） ---------- */
function buildDemo() {
  const d = $('#demo');
  d.hidden = false;
  d.innerHTML = `<b>確認用メニュー</b><br>次の1回：<select id="dF"><option value="">指定なし</option>${C.COLORS.map((c, i) => `<option value="c${i}">全教科 ${c.nm}</option>`).join('')}<option value="mix">虹1つ＋赤</option><option value="freeze">フリーズ</option><option value="rush">RUSH突入</option></select>
  本番：<select id="dE"><option value="">指定なし</option><option value="-2">大失敗</option><option value="0">実力どおり</option><option value="2">神がかり</option></select><br>
  結果を直接表示：${[['UR 理三', 50], ['東大', 2000], ['国公立医', 9000], ['早慶', 30000], ['GMARCH', 90000], ['その他私大', 400000]].map(([n, r]) => `<button data-r="${r}">${n}</button>`).join('')}
  <button id="dS">音テスト</button>`;
  $('#dF').onchange = (e) => {
    if (!G) return;
    const v = e.target.value;
    G.force = !v ? null : v === 'freeze' ? { freeze: true } : v === 'rush' ? { rush: true } : v === 'mix' ? { colors: [6, 4, 4, 4, 4, 4] } : { colors: Array(6).fill(+v.slice(1)) };
  };
  $('#dE').onchange = (e) => { if (G) G.forceLuck = e.target.value === '' ? null : +e.target.value; };
  d.querySelectorAll('[data-r]').forEach((bt) => (bt.onclick = () => {
    newGame(false);
    const p = G.p;
    for (let si = 0; si <= 12; si++) { E.spinYear(p, si, rng); E.afterYear(p, si, E.fOfTable(CAL.stage[si], E.total(p))); }
    G.ko = '公立 地域の進学校';
    const rank = +bt.dataset.r, f = rank / N;
    let band = 0, cum = 0;
    for (let k = 0; k < B.length; k++) { cum += B[k].c; if (rank <= cum) { band = k; break; } }
    const u = E.university(p, band, rank, rng);
    G.res = { f, rank, band, ...u };
    G.res.title = E.assignTitle(p, G.res);
    renderFinal();
  }));
  $('#dS').onclick = () => [0, 1, 2, 3, 4, 5, 6].forEach((i) => setTimeout(() => F.winSound(i), i * 600));
}
if (location.hash === '#demo') buildDemo();
window.addEventListener('hashchange', () => { if (location.hash === '#demo') buildDemo(); });
