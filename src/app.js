// 学歴スロット：画面（パチンコ筐体）
import * as C from './config.js';
import * as E from './engine.js';
import * as A from './art.js';
import { CAL } from './calib.js';
import { STATS } from './stats.js';
import * as F from './fx.js';

const $ = (s) => document.querySelector(s);
const fmt = (n) => Math.round(n).toLocaleString('ja-JP');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rng = Math.random;
const odds = (share) => (share >= 0.1 ? (share * 100).toFixed(0) + '%' : '1/' + fmt(1 / share));
const pick = (a) => a[Math.floor(Math.random() * a.length)];
let G = null, busy = false;
const W = (ms) => F.sleep(G && G.auto ? ms * 0.18 : ms);
const grade = (v) => v >= 90 ? 'S' : v >= 80 ? 'A' : v >= 70 ? 'B' : v >= 60 ? 'C' : v >= 50 ? 'D' : v >= 40 ? 'E' : v >= 30 ? 'F' : 'G';
const topPct = (f) => (f < 0.001 ? (f * 100).toFixed(3) : f < 0.01 ? (f * 100).toFixed(2) : (f * 100).toFixed(1)) + '%';
const phaseOf = (si) => (si < 0 ? 'yo' : C.STAGES[Math.min(si, C.STAGES.length - 1)].phase);
const sceneOf = (si) => ({ yo: 'yo', sho: 'sho', chu: 'chu', ko: 'ko', ronin: 'ronin' })[phaseOf(si)];
const short = (lb) => (lb === '年長' ? '長' : lb.replace('小学', '小').replace('中学', '中').replace('高校', '高').replace('年', ''));

/* ---------- スタート画面 ---------- */
const opt = { gender: 'm', bunri: 'bun', tokui: 2 };
function segs(id, key, after) {
  $(id).querySelectorAll('button').forEach((b) => (b.onclick = () => {
    opt[key] = b.dataset.v;
    $(id).querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b));
    if (after) after();
  }));
}
function renderChips() {
  $('#tokui').innerHTML = C.SUBJECTS.map((s, j) => `<button data-j="${j}" aria-pressed="${j === opt.tokui}">${j === 1 ? '算数・数学' : s}</button>`).join('');
  $('#tokui').querySelectorAll('button').forEach((b) => (b.onclick = () => { opt.tokui = +b.dataset.j; renderChips(); }));
}
function renderHero() {
  const p = { gender: opt.gender };
  $('#heroArt').innerHTML = [0, 3, 8, 11].map((si) => A.studentPic(p, si)).join('');
  A.wirePics($('#heroArt'));
}
segs('#gender', 'gender', renderHero);
segs('#bunri', 'bunri', () => { opt.tokui = C.BUNRI[opt.bunri].own[opt.bunri === 'bun' ? 1 : 0]; renderChips(); });
renderChips(); renderHero();
const B = C.BANDS, N = C.N_COHORT;
$('#odds').innerHTML = [['東大合格', B[0].c / N], ['東大理三', 100 / N], ['医学部医学科', (B[2].c + B[3].c + 100) / N], ['UR称号', STATS.tier.UR / 100]]
  .map(([n, s]) => `<div><b>${odds(s)}</b><span>${n}</span></div>`).join('');
$('#snd').onclick = () => { F.setSound(!F.soundOn); $('#snd').textContent = F.soundOn ? '音 ON' : '音 OFF'; $('#snd').setAttribute('aria-pressed', F.soundOn); if (!F.soundOn) bgm(false); };

/* ---------- リセット（いつでも最初から） ---------- */
// 演出の途中でも確実に止めるため、入力内容を覚えてページを読み直す
try {
  const saved = JSON.parse(sessionStorage.getItem('gakureki-reset') || 'null');
  if (saved) {
    sessionStorage.removeItem('gakureki-reset');
    Object.assign(opt, saved.opt); $('#nm').value = saved.name || '';
    $('#gender').querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x.dataset.v === opt.gender));
    $('#bunri').querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x.dataset.v === opt.bunri));
    renderChips(); renderHero();
  }
} catch (e) { /* 保存できない環境 */ }
let resetArm = null;
$('#reset').onclick = () => {
  const inGame = G && $('#start').hidden;
  if (inGame && !resetArm) {
    $('#reset').textContent = 'もう一度押す'; $('#reset').classList.add('arm');
    resetArm = setTimeout(() => { resetArm = null; $('#reset').textContent = '最初から'; $('#reset').classList.remove('arm'); }, 3000);
    return;
  }
  try { sessionStorage.setItem('gakureki-reset', JSON.stringify({ opt, name: $('#nm').value })); } catch (e) { /* 保存できない環境 */ }
  location.href = location.href.split('#')[0] + (location.hash === '#demo' ? '#demo' : '');
  location.reload();
};

/* ---------- 筐体の表示 ---------- */
$('#subj').innerHTML = C.SUBJECTS.map((s, j) => `<div class="tile" id="sr${j}"><div class="tt"><span class="nm" id="sn${j}">${s}</span><span class="g" id="sg${j}">G</span></div><div class="tv"><b id="sv${j}">0</b><span class="bar"><i id="sb${j}"></i></span></div><span class="lamp" id="sl${j}"></span></div>`).join('');
const LINES = [
  ['…今年は寝てたな', 'まあ、こういう年もある', '焦らなくていい'],
  ['コツコツいこう', '悪くない', '基礎が大事だ'],
  ['その調子', '悪くないぞ', '少しずつ伸びてる'],
  ['いい調子だ', 'ちゃんとやってるな', '手応えあるだろ'],
  ['伸びてきたな', 'お、やるじゃないか', 'いい顔してる'],
  ['職員室で名前が出てたぞ', '…これは本物かもしれない', '目の色が違う'],
  ['君は、どこまで行くんだ', 'こんな子、何年ぶりだろう', '……化けたな'],
];
const MOM = [['ちゃんと寝なさいよ', 'ゲームばっかりして…'], ['宿題やったの？', 'がんばってるね'], ['最近がんばってるね', '夜食つくっといたよ'], ['すごいじゃない！', '今日はお寿司にしよっか']];
const DAD = [['まあ、ぼちぼちやれ', '父さんも昔はな…'], ['お、成績上がったな', 'その調子だ'], ['…お前、すごいな', '母さんに自慢しとくわ']];
function teacherKey(si) {
  const p = G.p;
  if (si <= 0) return 'en';
  if (si >= 13) return 'yobi';
  if (si >= 4 && si <= 6 && p.inv.juken) return 'juku';
  return { sho: 'sho', chu: 'chu', ko: 'ko' }[phaseOf(si)];
}
const lvKo = (f) => (f < 0.05 ? '県立トップ校' : f < 0.2 ? '地域の進学校' : f < 0.5 ? '中堅校' : f < 0.85 ? '地元の高校' : '定時制・通信制の高校');
const lvChu = (f) => (f < 0.02 ? '最難関私立（御三家クラス）' : f < 0.06 ? '難関私立' : '中堅私立');
function org(si) {
  if (si < 0) return 'これから';
  if (si === 0) return 'ひまわり幼稚園';
  if (si <= 6) return '市立小学校' + (si >= 4 && G.p.inv.juken ? '＋進学塾' : '');
  if (si <= 9) return G.chu;
  if (si <= 12) return G.ko;
  return '予備校';
}
function setLamp(j, ci, txt) {
  const l = $('#sl' + j);
  l.className = 'lamp' + (ci == null || ci < 0 ? '' : ' k' + ci);
  l.textContent = txt || '';
}
// 教科の表示は「次に回す学年」に合わせる（入試前は高3）
const viewSi = () => Math.max(0, G.phase === 'exam' ? Math.min(G.p.si, 12) : Math.min(G.next ?? 0, 12));
function renderSubj() {
  const p = G.p, si = viewSi();
  C.SUBJECTS.forEach((s, j) => {
    const on = C.isActive(j, si), v = p.ab[j];
    $('#sr' + j).classList.toggle('off', !on);
    $('#sn' + j).innerHTML = esc(C.subjName(j, si)) + (j === p.tokui ? '<i>★</i>' : j === p.nigate ? '<i>▼</i>' : '');
    $('#sb' + j).style.width = v + '%';
    $('#sv' + j).textContent = on ? Math.floor(v) : '—';
    $('#sg' + j).textContent = on ? grade(v) : '';
    if (!on) { $('#sl' + j).className = 'lamp'; $('#sl' + j).textContent = j === 2 ? '中1〜' : '高1〜'; }
  });
}
function renderActor(expr) {
  $('#actor').innerHTML = A.studentPic(G.p, G.p.si < 0 ? 0 : G.p.si, null, expr);
  A.wirePics($('#actor'));
}
function renderScene(kind) { $('#scn').innerHTML = A.scenePic(kind); A.wirePics($('#scn')); }
function targetOf(f, si) {
  const ph = phaseOf(si);
  let L;
  if (ph === 'yo' || ph === 'sho') L = C.LEVELS_SHO;
  else if (ph === 'chu') L = C.LEVELS_CHU;
  else { let cum = 0; L = B.slice(0, C.TOP_BANDS).map((b) => [b.n, (cum += b.c) / N]); }
  const i = L.findIndex(([, x]) => f <= x);
  return i === 0 ? L[0] : i < 0 ? L[L.length - 1] : L[i - 1];
}
function renderStatus() {
  const p = G.p, si = p.si;
  $('#stg').textContent = si < 0 ? 'スタート' : C.STAGES[si].lb;
  $('#age').textContent = si < 0 ? '' : C.STAGES[si].age + '歳';
  let o = `<span>${esc(org(si))}</span>`;
  if (si >= 7) o += `<span class="badge t${p.tachiba}">${C.TACHIBA_NM[p.tachiba]}</span>`;
  $('#org').innerHTML = o;
  $('#tot').innerHTML = `${Math.floor(E.total(p))}<small>/${C.maxTotal(viewSi())}</small>`;
  const rb = $('#rushbar');
  const rushShow = (G.inSpin && p.rush.on) || p.rush.next;
  if (rushShow) {
    const T = C.RUSH_TIERS[Math.min(2, p.rush.tier + (!G.inSpin && p.rush.up ? 1 : 0))];
    rb.hidden = false; rb.className = 'rushbar t' + p.rush.tier;
    rb.innerHTML = `<b>${T.nm}</b> ${G.inSpin ? p.rush.count + '年目' : '次の年は' + (p.rush.count + 1) + '年目'}<span class="pips">${Array.from({ length: T.max }, (_, i) => `<i class="${i < p.rush.count ? 'on' : ''}"></i>`).join('')}</span><small>伸び×${T.m}・ここまで総合+${Math.round(p.rush.gain)}・次の年も続く確率${Math.round(T.cont * 100)}%</small>`;
  }
  else rb.hidden = true;
  $('#play').classList.toggle('rush', rushShow);
  if (si >= 0 && p.fHist[si] != null) {
    const f = p.fHist[si];
    $('#rank').innerHTML = `同学年 109万人中 <b>${fmt(E.rankOfF(f))}位</b>`;
    const ms = (p.moshi && p.moshi[si]) || [];
    $('#moshi').innerHTML = ms.map((m) => `<div><span>${C.MOSHI[m.test].short}偏差値</span><b>${m.dev.toFixed(1)}</b></div>`).join('');
    const [tn, tf] = targetOf(f, si), main = ms[ms.length - 1];
    if (main) { const h = E.hantei(main.dev, E.moshiDev(tf, main.test)); $('#hantei').innerHTML = `志望 ${esc(tn)}<span class="hj ${h}">${h}</span>`; }
    $('#mbar').style.width = Math.max(2, Math.min(100, ((main ? main.dev : 50) - 25) / 55 * 100)) + '%';
  } else { $('#rank').textContent = '同学年 約109万人'; $('#moshi').innerHTML = ''; $('#hantei').textContent = ''; $('#mbar').style.width = '0'; }
  renderSubj();
}
function setGo() {
  $('#go').textContent = G.phase === 'exam' ? '入試本番を回す！' : `タップして${C.STAGES[G.next].lb}を回す`;
  $('#go').disabled = false;
}
function show(id) {
  for (const s of ['start', 'play', 'branch', 'final']) $('#' + s).hidden = s !== id;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
function toast(html) { $('#toast').innerHTML = `<div class="toast">${html}</div>`; }
const castName = (k) => (k === 'mom' ? 'お母さん' : k === 'dad' ? 'お父さん' : A.CAST[k].nm);
function say(key, line, expr) {
  $('#face').innerHTML = A.castPic(key, expr); A.wirePics($('#face'));
  $('#who').textContent = castName(key); $('#line').textContent = `「${line}」`;
}

/* ---------- 演出 ---------- */
async function slam(html, cls = '', ms = 900) {
  const s = $('#slam');
  s.className = 'slam'; void s.offsetWidth;
  s.className = 'slam on ' + cls; s.innerHTML = html;
  await W(ms);
  s.className = 'slam'; s.innerHTML = '';
}
function flash(color = '#fff') { const l = $('#lcd'); l.style.setProperty('--fl', color); l.classList.remove('flash'); void l.offsetWidth; l.classList.add('flash'); setTimeout(() => l.classList.remove('flash'), 1100); }
function shake() { const m = $('#play'); m.classList.remove('shake'); void m.offsetWidth; m.classList.add('shake'); }
async function cutin(key, line, cls, ms = 1150) {
  const c = $('#cutin');
  c.hidden = false; c.className = 'cutin ' + (cls ? 'c-' + cls : '');
  c.innerHTML = `<div class="ca">${A.castPic(key, cls === 'niji' || cls === 'kin' ? 'wow' : 'fire')}</div><p><small>${esc(castName(key))}</small>「${esc(line)}」</p>`;
  A.wirePics(c);
  F.tone(880, 0.12, 'square', 0.05); F.tone(1320, 0.2, 'square', 0.05, 0.1);
  await W(ms);
  c.hidden = true;
}
let bgmTimer = null;
function bgm(on) {
  if (on && !bgmTimer && F.soundOn) {
    const seq = [523, 659, 784, 1047, 784, 659, 587, 740, 880, 1175, 880, 740];
    let i = 0;
    bgmTimer = setInterval(() => F.tone(seq[i++ % seq.length], 0.11, 'square', 0.022), 150);
  } else if (!on && bgmTimer) { clearInterval(bgmTimer); bgmTimer = null; }
}
function holds(cls) {
  const hs = $('#holds').querySelectorAll('i');
  hs.forEach((h) => { h.className = ''; });
  if (cls) hs[0].className = 'h-' + cls + ' chg';
}

/* ---------- RUSH（画面全体） ---------- */
function fullScreen(html, cls, ms) {
  return new Promise((res) => {
    const d = document.createElement('div');
    d.className = 'rushfs ' + (cls || '');
    d.innerHTML = `<div class="rfbg"></div><div class="rfin">${html}</div><p class="rftap">タップで進む</p>`;
    document.body.appendChild(d);
    A.wirePics(d);
    let done = false;
    const end = () => { if (done) return; done = true; d.classList.add('out'); setTimeout(() => { d.remove(); res(); }, 300); };
    d.addEventListener('click', end);
    setTimeout(end, G && G.auto ? Math.min(ms, 500) : ms);
  });
}
const pips = (n, on, cls = '') => `<div class="rfpips ${cls}">${Array.from({ length: n }, (_, i) => `<i class="${i < on ? 'on' : ''}">${i + 1}</i>`).join('')}</div>`;
async function rushIntro(r) {
  const T = C.RUSH_TIERS[r.rushTier], p = G.p;
  renderScene('rush'); bgm(true); shake();
  if (!G.auto) { await F.overlay('black', '', 450); }
  [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => F.tone(f, 0.3, 'sawtooth', 0.05, i * 0.09));
  F.confetti(100);
  await fullScreen(`<div class="rfart">${A.studentPic(p, r.si, null, 'joy')}</div>
    <h2 class="rft t${r.rushTier}">${T.nm}<br>突入!!</h2>
    <div class="rfbox"><b>RUSHとは</b>1年ごとの伸びが <em>×${T.m}</em> になるボーナス期間。<br>年の終わりに <em>${Math.round(T.cont * 100)}%</em> で次の年も続く（最長${T.max}年）。${T.up ? `<br>続くたびに${Math.round(T.up * 100)}%で上のRUSHに昇格。` : ''}</div>
    ${pips(T.max, 1)}<p class="rfnote">${C.STAGES[r.si].lb}：RUSH 1年目</p>`, 'in t' + r.rushTier, 4200);
}
async function rushJudge(r) {
  const p = G.p, T = C.RUSH_TIERS[r.rushTier];
  const full = r.rushCount >= T.max;
  const up = r.rushNext && p.rush.up;
  const id = 'rj' + Date.now();
  const html = `<h3 class="rfsub">RUSH ${r.rushCount}年目 終了 ／ この年 総合+${Math.round(r.gains.reduce((a, b) => a + b, 0))}</h3>
    <h2 class="rft">${full ? 'RUSH完走!!' : '継続抽選'}</h2>
    ${full ? '' : `<div class="rfpct">次の年も続く確率 <b>${Math.round(T.cont * 100)}%</b></div><div class="rfrou" id="${id}"><span data-v="1">継続</span><span data-v="0">終了</span></div>`}
    ${pips(T.max, r.rushCount)}<div class="rfres" id="${id}r"></div>`;
  const pr = fullScreen(html, 'judge t' + r.rushTier, full ? 3200 : 5200);
  await F.sleep(50);
  const resEl = document.getElementById(id + 'r');
  if (!full) {
    const sp = document.querySelectorAll(`#${id} span`);
    const steps = G.auto ? 4 : 16;
    for (let t = 0; t < steps; t++) {
      sp.forEach((x, i) => x.classList.toggle('hl', i === t % 2));
      F.tone(t % 2 ? 440 : 660, 0.05, 'square', 0.04);
      await F.sleep(G.auto ? 30 : 70 + t * t * 2.2);
    }
    sp.forEach((x) => x.classList.toggle('hl', x.dataset.v === (r.rushNext ? '1' : '0')));
  }
  if (resEl) {
    if (full) resEl.innerHTML = `<b>最長${T.max}年を走りきった</b><span>RUSHの合計 総合+${Math.round(r.rushGain)}</span>`;
    else if (r.rushNext) resEl.innerHTML = `<b class="good">継続!!</b><span>来年もRUSH（${r.rushCount + 1}年目）</span>` + (up ? `<b class="up">さらに昇格!! ${C.RUSH_TIERS[Math.min(2, r.rushTier + 1)].nm}へ</b>` : '');
    else resEl.innerHTML = `<b class="bad">終了</b><span>${r.rushCount}年間のRUSHで 総合+${Math.round(r.rushGain)}</span>`;
    if (r.rushNext) { F.confetti(up ? 120 : 50); [659, 784, 1047].forEach((f, i) => F.tone(f, 0.25, 'triangle', 0.06, i * 0.1)); } else F.tone(196, 0.5, 'sawtooth', 0.05);
  }
  await pr;
}

/* ---------- ゲーム ---------- */
function newGame(auto) {
  let no = 1;
  try { no = (+localStorage.getItem('gakureki-n') || 0) + 1; localStorage.setItem('gakureki-n', no); } catch (e) { /* 保存できない環境 */ }
  G = { p: E.newPerson(rng, { bunri: opt.bunri, tokui: opt.tokui, gender: opt.gender }), name: ($('#nm').value.trim() || 'あなた').slice(0, 12), auto, no, phase: 'spin', next: 0, chu: '市立中学校', ko: '', force: null, forceLuck: null };
  $('#dots').innerHTML = ''; $('#ev').textContent = ''; $('#toast').innerHTML = ''; $('#slip').hidden = true; $('#cutin').hidden = true;
  for (let j = 0; j < 6; j++) setLamp(j, null, '');
  renderScene('yo'); renderActor('smile'); holds(null); bgm(false);
  say('en', 'さあ、はじめようか。');
  renderStatus(); setGo(); show('play');
  if (auto) setTimeout(autoStep, 300);
}

async function doSpin() {
  if (busy || !G) return;
  if (G.phase === 'exam') return doExam();
  busy = true; $('#go').disabled = true; G.inSpin = true;
  $('#lcd').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  const p = G.p, si = G.next;
  if (si === 0 || C.STAGES[si].phase !== phaseOf(si - 1)) renderScene(sceneOf(si));
  const r = E.spinYear(p, si, rng, G.force);
  G.force = null;
  $('#stg').textContent = C.STAGES[si].lb; $('#age').textContent = C.STAGES[si].age + '歳';
  $('#ev').textContent = ''; $('#toast').innerHTML = ''; $('#slip').hidden = true;
  renderActor(); renderSubj();
  const act = [];
  for (let j = 0; j < 6; j++) { if (r.colors[j] < 0) continue; act.push(j); const l = $('#sl' + j); l.className = 'lamp spin'; l.textContent = ''; }
  F.tone(220, 0.05);
  // 保留変化
  const hc = { niji: 'niji', kin: 'kin', aka: 'aka', midori: 'midori' }[r.yokoku];
  holds(hc || null);
  if (hc) { F.tone(660, 0.1, 'square', 0.05); F.tone(990, 0.15, 'square', 0.05, 0.1); }
  await W(450);
  // RUSH
  if (r.rushStart) await rushIntro(r);
  else if (r.rushCont) { renderScene('rush'); bgm(true); await slam(`RUSH ${r.rushCount}年目`, r.rushTier ? 's-niji' : 's-kin', 800); }
  // 予告
  if (r.yokoku !== 'none') {
    const txt = { weak: ['チャンス?', ''], midori: ['チャンス!', 's-midori'], aka: ['激アツ!!', 's-aka'], kin: ['超激アツ!!', 's-kin'], niji: ['<span>虹予告</span>', 's-niji'] }[r.yokoku];
    F.tone({ weak: 330, midori: 440, aka: 523, kin: 660, niji: 880 }[r.yokoku], 0.3, 'sawtooth', 0.05);
    if (r.yokoku === 'kin' || r.yokoku === 'niji') { flash(r.yokoku === 'kin' ? '#ffd54a' : '#ffffff'); shake(); }
    await slam(txt[0], txt[1], 800);
  }
  if (r.cutin && !G.auto) await cutin(teacherKey(si), r.cutin, r.yokoku);
  if (r.freeze) {
    if (!G.auto) { await F.overlay('black', '……', 1700); [196, 262, 330, 392, 523].forEach((f, i) => F.tone(f, 0.4, 'sawtooth', 0.05, i * 0.15)); }
    flash('#fff'); await slam('<span>覚醒</span><small>全教科+15</small>', 's-niji', 1300);
  }
  // 数字はリールが止まるまで伸ばさない
  const final = p.ab.slice();
  r.gains.forEach((g, j) => { p.ab[j] = final[j] - g; });
  renderSubj();
  const reach = r.best >= 4 && act.length >= 3;
  for (let k = 0; k < act.length; k++) {
    const j = act[k], ci = r.colors[j];
    if (reach && k === act.length - 2) {
      F.tone(392, 0.5, 'sawtooth', 0.04); flash('#ff4a4a');
      await slam('リーチ!!', 's-aka', 700);
    }
    const slow = reach && k >= act.length - 2;
    await W(slow ? 650 : ci >= 5 ? 380 : 170);
    if (slow) for (let t = 0; t < 4; t++) F.tone(180 + t * 40, 0.05, 'square', 0.04, t * 0.08);
    if (ci === 6 && r.fukkatsu[j]) {
      setLamp(j, 0, '+0'); F.stopSound(0); await W(700);
      flash('#fff'); F.tone(988, 0.2, 'triangle', 0.07);
      await slam('<span>復活!!</span>', 's-niji', 600);
    }
    const g = r.gains[j];
    setLamp(j, ci, g > 0 ? '+' + Math.round(g) : '+0');
    F.stopSound(ci);
    p.ab[j] = final[j];
    renderSubj(); setLamp(j, ci, g > 0 ? '+' + Math.round(g) : '+0');
    if (ci === 6) { flash('#fff'); shake(); await slam(`<span>覚醒</span><small>${C.subjName(j, si)} +${Math.round(g)}</small>`, 's-niji', 900); }
  }
  if (r.kaika) { F.confetti(); flash('#ffd54a'); await slam('全開花!!', 's-kin', 1300); }
  if (r.best >= 5) { F.confetti(r.best === 6 ? 90 : 30); $('#actor').classList.add('jump'); setTimeout(() => $('#actor').classList.remove('jump'), 700); }
  F.winSound(r.best);
  // 年の終わり：順位・立場・模試
  const f = E.fOfTable(CAL.stage[Math.min(si, C.LAST_SCHOOL_STAGE)], E.total(p));
  const prevT = p.tachiba;
  E.afterYear(p, si, f);
  const ms = E.takeMoshi(p, si, f, rng);
  renderActor(r.best >= 5 ? 'joy' : r.best >= 3 ? 'smile' : r.best === 0 ? 'sad' : 'normal');
  const lamps = r.colors.map((c, j) => [c, $('#sl' + j).textContent]);
  renderStatus();
  lamps.forEach(([c, t], j) => { if (c >= 0) setLamp(j, c, t); });
  if (r.rush) {
    await rushJudge(r);
    G.inSpin = false;
    renderStatus(); lamps.forEach(([c, t], j) => { if (c >= 0) setLamp(j, c, t); });
    if (!r.rushNext) { bgm(false); renderScene(sceneOf(si)); toast(`RUSH終了：${r.rushCount}年間で総合+${Math.round(r.rushGain)}`); }
  }
  // 模試の結果用紙
  const slip = $('#slip');
  slip.hidden = false;
  slip.innerHTML = `<h4>${C.STAGES[si].lb} 模試結果</h4>` + ms.map((m) => `<div><span>${C.MOSHI[m.test].nm}</span><b data-v="${m.dev.toFixed(1)}">--</b></div>`).join('');
  for (const b of slip.querySelectorAll('b')) {
    const v = +b.dataset.v, steps = G.auto ? 1 : 10;
    for (let t = 1; t <= steps; t++) { b.textContent = (30 + (v - 30) * (t / steps)).toFixed(1); await W(40); }
  }
  setTimeout(() => { slip.classList.add('gone'); setTimeout(() => { slip.hidden = true; slip.classList.remove('gone'); }, 400); }, G.auto ? 300 : 2400);
  // セリフ（先生7割・母2割・父1割）
  const roll = Math.random();
  if (si === 12) say(teacherKey(si), ['ここからが勝負だぞ', 'ここからが勝負だぞ', '君は思ったより粘り強い', '君は思ったより粘り強い', '君は最初から何か持ってたよ', '…正直、初日から分かってた'][p.set]);
  else if (roll < 0.2 && si >= 1) say('mom', pick(MOM[Math.min(3, Math.floor(r.best / 2))]), r.best >= 5 ? 'joy' : 'smile');
  else if (roll < 0.3 && si >= 1) say('dad', pick(DAD[Math.min(2, Math.floor(r.best / 2.5))]), r.best >= 5 ? 'wow' : 'normal');
  else say(teacherKey(si), pick(LINES[r.best]), r.best >= 5 ? 'wow' : r.best >= 3 ? 'smile' : 'normal');
  const sum = r.gains.reduce((a, b) => a + b, 0);
  $('#ev').textContent = `総合 +${Math.round(sum)}` + (r.rush ? `（${C.RUSH_TIERS[r.rushTier].nm} 伸び×${C.RUSH_TIERS[r.rushTier].m}）` : '');
  const d = document.createElement('i');
  d.className = 'k' + r.best + (r.rush ? ' rr' : ''); d.title = C.STAGES[si].lb + (r.rush ? '（RUSH中）' : ''); d.textContent = short(C.STAGES[si].lb);
  $('#dots').appendChild(d);
  if (si >= 7 && p.tachiba !== prevT) toast(`校内の立場：<b>${C.TACHIBA_NM[p.tachiba]}</b>` + (p.env.ko !== 'pub' && si >= 10 && p.tachiba <= 1 ? '（高2・高3は伸び×1.20）' : ''));
  if (si === 6) toast('来年から中学生。算数は「数学」に、英語がはじまる。');
  if (si === 9) toast('来年から高校生。「情報」がはじまる。');
  holds(null);
  G.inSpin = false; renderStatus(); lamps.forEach(([c, t], j) => { if (c >= 0) setLamp(j, c, t); });
  busy = false;
  after(si, f);
}

function after(si, f) {
  const p = G.p;
  if (si === 6) {
    if (p.inv.juken) return branchJuken(f);
    G.chu = '市立中学校';
  }
  if (si === 9) {
    if (p.env.chu === 'ikkan') { G.ko = G.chu.replace('の中高一貫', '') + '（高校へ内部進学）'; toast('中高一貫なので高校受験はなし。'); }
    else if (p.inv.koko) return branchKoko(f);
    else { G.ko = '公立 ' + lvKo(f); toast(`高校受験：<b>${esc(G.ko)}</b> に合格。`); }
  }
  G.next = si + 1;
  if (si >= C.LAST_SCHOOL_STAGE) { G.phase = 'exam'; renderScene('exam'); }
  setGo(); renderSubj();
  if (G.auto) setTimeout(autoStep, 250);
}

const dlg = (key, line, expr) => `<div class="dlg"><div class="ava">${A.castPic(key, expr)}</div><div class="bub"><small style="display:block;opacity:.6;font-size:11px">${esc(castName(key))}</small>${esc(line)}</div></div>`;
function branch(title, note, offers, onPick, autoIdx, talk) {
  const p = G.p, f = p.fHist[p.si];
  $('#branch').innerHTML = `<p class="note" style="margin:0">${C.STAGES[p.si].lb}の終わり ／ 同学年 上位${topPct(f)}</p><h2>${title}</h2>${talk || ''}<p class="note" style="margin:0 0 4px">${note}</p>` +
    offers.map((o, i) => `<button class="offer" data-i="${i}"><b>${esc(o.t)}</b><ul>${o.l.map((x) => `<li>${x}</li>`).join('')}</ul></button>`).join('');
  $('#branch').querySelectorAll('.offer').forEach((b) => (b.onclick = () => {
    onPick(+b.dataset.i);
    show('play');
    G.next = p.si + 1; setGo(); renderStatus();
    if (G.auto) setTimeout(autoStep, 250);
  }));
  show('branch'); A.wirePics($('#branch'));
  F.tone(660, 0.3, 'triangle', 0.07);
  if (G.auto) setTimeout(() => $('#branch').querySelectorAll('.offer')[autoIdx()].click(), 300);
}
function branchJuken(f) {
  const nm = lvChu(f) + 'の中高一貫';
  branch('中学受験の合格通知が届いた', `小6の終わり、同学年の上位${C.INVITE.juken.top * 100}%に届く。どちらを選んでも東大への道はある。`, [
    { t: nm + 'へ進む', l: ['中学3年間の伸び ×1.15', '高校受験なし（そのまま内部進学）', '周りは上位層ばかり。校内で上の方に残れるかが勝負'] },
    { t: '地元の市立中学校へ進む', l: ['伸び ×1.00', '学年トップ層なら入試で加点（推薦の枠）', '中3で高校受験の分かれ道あり'] },
  ], (i) => { if (i === 0) { G.p.env.chu = 'ikkan'; G.chu = nm; } else G.chu = '市立中学校'; }, () => (rng() < C.INVITE.juken.acceptSim ? 0 : 1),
  dlg('mom', `${G.name}、合格したよ！ 私立に行く？ 地元の中学でもいいのよ`, 'joy') + dlg('juku', '君なら向こうでも上を狙える。', 'fire'));
}
function branchKoko(f) {
  const lv = lvKo(f);
  branch('高校受験：2校から声がかかった', `中3の終わり、同学年の上位${C.INVITE.koko.top * 100}%に届く。どちらを選んでも東大への道はある。`, [
    { t: '難関進学校・特進コース', l: ['高校3年間の伸び ×1.08', '選抜クラス以上なら高2・高3はさらに ×1.20', '選抜クラスに残れるのは2人に1人'] },
    { t: '公立 ' + lv, l: ['伸び ×1.00', '学年トップ層なら指定校推薦の枠（加点）', '学年トップ層に入れる見込みが高い'] },
  ], (i) => { if (i === 0) { G.p.env.ko = 'shingaku'; G.ko = '私立 難関進学校・特進'; } else G.ko = '公立 ' + lv; }, () => (rng() < C.INVITE.koko.acceptSim ? 0 : 1),
  dlg('chu', '進学校の特進から推薦の話が来てるぞ。', 'smile') + dlg('dad', 'お前が決めろ。どっちでも応援する。', 'normal'));
}

const bandLabel = (res) => (res.sc && res.sc.sub ? res.sc.sub : B[res.band].n);
const bandShare = (res) => (B[res.band].c * (res.sc && res.sc.subShare ? res.sc.subShare : 1)) / N;

/* ---------- 入試 ---------- */
async function doExam() {
  busy = true; $('#go').disabled = true;
  const p = G.p;
  renderScene('exam'); renderActor('fire');
  for (let j = 0; j < 6; j++) { const l = $('#sl' + j); l.className = 'lamp spin'; l.textContent = ''; }
  await slam('入試本番', '', 1000);
  const ex = E.exam(p, rng, CAL, G.forceLuck); G.forceLuck = null;
  const ci = ex.luck >= 1.5 ? 6 : ex.luck >= 0.5 ? 5 : ex.luck > -0.5 ? 3 : ex.luck > -1.5 ? 1 : 0;
  for (let j = 0; j < 6; j++) { await W(220); setLamp(j, ci, ''); F.stopSound(ci); }
  if (ci >= 5) { flash(ci === 6 ? '#fff' : '#ffd54a'); shake(); }
  F.winSound(ci);
  await slam(ex.luckNm, ci >= 6 ? 's-niji' : ci >= 5 ? 's-kin' : ci === 0 ? '' : 's-midori', 1000);
  busy = false;
  examResult(ex);
}
function examResult(ex) {
  const p = G.p, res = E.resolveResult(p, ex, CAL, rng), b = B[res.band];
  G.res = res;
  const head = res.band === 0 ? '東大合格！！' : res.band <= 3 ? '最難関に合格！' : b.nonu ? '進路が決まった' : '合格！';
  const sch = b.nonu ? res.label.replace(/ 卒業$/, '').replace(/（最終学歴.*）/, '') : `${res.sc.s} ${res.sc.ka || res.sc.fac}`;
  const canR = res.band !== 0 && p.ronin < C.MAX_RONIN;
  const att = C.roninName(p.ronin);
  const momLine = res.band <= 3 ? 'すごい…！ おめでとう！！' : res.band <= 9 ? 'よくがんばったね！' : b.nonu ? 'あなたの選んだ道を応援するよ' : 'おつかれさま。春から大学生だね';
  $('#branch').innerHTML = `<p class="note" style="margin:0">${att}の入試 ／ 模試の判定は「${B[ex.mock] ? B[ex.mock].n : 'その他'}」レベル</p><h2>${head}</h2><p class="res-big">${esc(sch)}</p>
  <p class="note" style="margin:0">区分：${bandLabel(res)}（約${odds(bandShare(res))}）／ 入試評価 109万人中 ${fmt(res.rank)}位</p>
  ${dlg('mom', momLine, res.band <= 9 ? 'joy' : 'smile')}
  <div class="calc"><div><span>教科の平均（6教科）</span><b>${ex.mean.toFixed(1)}</b></div><div><span>得意の上乗せ 0.35×(最高${Math.floor(ex.mx)}−平均)</span><b>+${(0.35 * (ex.mx - ex.mean)).toFixed(1)}</b></div>
  <div><span>立場（${C.TACHIBA_NM[p.tachiba]}）</span><b>${ex.tb >= 0 ? '+' : ''}${ex.tb.toFixed(1)}</b></div><div><span>本番の出来（${ex.luckNm}）</span><b>${ex.luck >= 0 ? '+' : ''}${ex.luck.toFixed(1)}</b></div>
  <div class="sum"><span>入試評価</span><b>${ex.E.toFixed(1)}</b></div></div>
  <button class="big" id="ok">この進路で決定</button>${canR ? `<button class="ghost" id="ro">浪人してもう1年（${C.roninName(p.ronin + 1)}）</button><p class="note">浪人の1年は伸び×${C.STAGES[13 + p.ronin].mult}（年数が増えるほど少しずつ下がる）。予備校の立場で加点が変わる。本番の出来は引き直し。</p>` : ''}`;
  show('branch'); bgm(false); A.wirePics($('#branch'));
  if (res.band <= 1) { F.confetti(120); F.winSound(6); } else if (res.band <= 3) { F.confetti(60); F.winSound(5); }
  $('#ok').onclick = () => uniPhase();
  if (canR) $('#ro').onclick = () => {
    p.ronin++; G.phase = 'spin'; G.next = C.LAST_SCHOOL_STAGE + p.ronin;
    show('play'); renderScene('ronin'); renderActor('fire');
    $('#ev').textContent = ''; toast(`${C.STAGES[G.next].lb}。予備校で1年。`); say('yobi', 'ここからの1年で人生が変わる。'); setGo();
    if (G.auto) setTimeout(autoStep, 250);
  };
  if (G.auto) setTimeout(() => { (canR && E.decideRonin(p, ex, rng) ? $('#ro') : $('#ok')).click(); }, 500);
}

/* ---------- 大学編（自動） ---------- */
function finalLook() {
  const res = G.res;
  if (res.edu === 'doctorMD' || (B[res.band].med && res.edu !== 'drop')) return 'med';
  if (res.edu === 'phd' || res.edu === 'master') return 'phd';
  if (!B[res.band].nonu && res.edu !== 'drop') return 'grad';
  return 'job';
}
async function uniPhase() {
  const res = G.res;
  const head = B[res.band].nonu ? 'その後' : '大学編（自動）';
  $('#branch').innerHTML = `<p class="note" style="margin:0">操作なし。卒業まで進む。</p><h2>${head}</h2><div class="dlg" style="align-items:flex-start"><div class="ava" style="width:110px">${A.studentPic(G.p, 12, finalLook())}</div><ul class="timeline" id="tl" style="flex:1;margin:0"></ul></div><button class="big" id="toCard" hidden>結果カードを見る</button>`;
  show('branch'); A.wirePics($('#branch'));
  for (const [age, t] of res.ev) {
    await W(600);
    const li = document.createElement('li');
    li.innerHTML = `<b>${age}歳</b><span>${esc(t)}</span>`;
    $('#tl').appendChild(li); F.tone(520, 0.08, 'triangle', 0.05);
  }
  await W(500);
  $('#toCard').hidden = false; $('#toCard').onclick = renderFinal;
  if (G.auto) setTimeout(renderFinal, 300);
}

function storyRows() {
  const p = G.p, res = G.res, rows = [];
  const m6 = p.moshi && p.moshi[6] && p.moshi[6][0];
  rows.push([11, `小6 全国統一小学生テスト 偏差値${m6 ? m6.dev.toFixed(1) : '--'}`]);
  rows.push([12, G.chu]);
  rows.push([15, G.ko]);
  const m12 = p.moshi && p.moshi[12];
  if (m12) rows.push([17, '高3 ' + m12.map((m) => `${C.MOSHI[m.test].nm} ${m.dev.toFixed(1)}`).join('・')]);
  if (p.rush.n) rows.push(['RUSH', `${p.rush.n}回` + ((p.rushMax ?? -1) >= 1 ? `（最高 ${C.RUSH_TIERS[p.rushMax].nm}）` : '')]);
  if (p.ronin) rows.push([18, `${C.roninName(p.ronin)}して再挑戦`]);
  for (const e of res.ev) rows.push(e);
  return rows;
}
function renderFinal() {
  const p = G.p, res = G.res, b = B[res.band], t = res.title;
  const tierShare = (STATS.tier[t.tier] || 0) / 100;
  const m12 = (p.moshi && (p.moshi[12 + p.ronin] || p.moshi[12])) || [];
  const devTxt = m12.length ? m12.map((m) => `${C.MOSHI[m.test].short}${m.dev.toFixed(1)}`).join(' / ') : '--';
  const portrait = A.person(A.studentLook(p, 12, finalLook()));
  const portraitKey = A.studentKey(p, 12, finalLook());
  const data = {
    frame: t.frame, tier: t.tier, title: t.nm, name: G.name, label: res.label, no: `${G.no}回目の人生`,
    band: `${bandLabel(res)}・出現率 約${odds(bandShare(res))}`, total: `${Math.floor(E.total(p))}/600`, rank: `${fmt(res.rank)}位`, dev: devTxt,
    set: `設定${p.set + 1}`, type: C.TYPES[p.type].nm, ronin: C.roninName(p.ronin),
    grades: C.SUBJECTS.map((s, j) => [s, grade(p.ab[j])]), hist: p.hist.map((h) => h.best), portrait, portraitUrl: `img/${portraitKey}.webp`,
  };
  $('#final').innerHTML = `<div class="card fr-${t.frame}"><div class="in">
  <div class="portrait">${A.pic(portraitKey, portrait)}</div>
  <div><span class="tier ${t.tier}">${t.tier}</span><span class="ttl">${esc(t.nm)}</span></div>
  <div class="tdesc">${esc(t.desc)}・${t.tier}は全体の${tierShare >= 0.1 ? '約' : ''}${odds(tierShare)}</div>
  <div class="nm">${esc(G.name)} の最終学歴</div><div class="sch">${esc(res.label)}</div><div class="band">${esc(data.band)}</div>
  <div class="kv" style="clear:both"><div><span>総合</span><b>${data.total}</b></div><div><span>同学年順位（109万人中）</span><b>${data.rank}</b></div><div><span>高3の模試偏差値</span><b style="font-size:13px">${esc(devTxt)}</b></div>
  <div><span>素質</span><b>${data.set}</b></div><div><span>成長の型</span><b>${data.type}</b></div><div><span>浪人</span><b>${data.ronin}</b></div></div>
  <div class="grades">${data.grades.map(([s, g]) => `<div><span>${s}</span><b>${g}</b></div>`).join('')}</div>
  <ul class="story">${storyRows().map(([a, s]) => `<li><b>${typeof a === 'number' ? a + '歳' : a}</b><span>${esc(s)}</span></li>`).join('')}</ul>
  <div class="dots" style="justify-content:flex-start">${p.hist.map((h) => `<i class="k${h.best}${h.rush ? ' rr' : ''}">${short(C.STAGES[h.si].lb)}</i>`).join('')}</div>
  </div></div>
  <div class="acts"><button id="img">画像で保存</button><a class="x" id="share" href="#" target="_blank" rel="noopener">Xでシェア</a><button id="cp">結果をコピー</button><a href="analysis.html">解析まとめ</a><button class="again" id="again">もう1回</button></div>`;
  const txt = `【学歴スロット】${G.name}の最終学歴は「${res.label}」！ ${t.tier}「${t.nm}」／同学年109万人中${fmt(res.rank)}位・素質 設定${p.set + 1}・${C.TYPES[p.type].nm} #学歴スロット`;
  $('#share').href = 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(txt + ' ' + location.href.split('#')[0]);
  $('#cp').onclick = () => navigator.clipboard.writeText(txt).then(() => ($('#cp').textContent = 'コピーしました'), () => ($('#cp').textContent = 'コピーできませんでした'));
  $('#again').onclick = () => { bgm(false); show('start'); };
  $('#img').onclick = async () => { $('#cardImg').src = await F.drawCard(data); $('#ovImg').hidden = false; };
  show('final'); bgm(false); A.wirePics($('#final'));
  if (t.tier === 'UR' || t.tier === 'SSR') { F.confetti(120); [523, 659, 784, 1047, 1319].forEach((fr, i) => F.tone(fr, 0.3, 'triangle', 0.07, i * 0.12)); }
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
  d.innerHTML = `<b>確認用メニュー</b><br>次の1回：<select id="dF"><option value="">指定なし</option>${C.COLORS.map((c, i) => `<option value="c${i}">全教科 ${c.nm}</option>`).join('')}<option value="mix">虹1つ＋赤</option><option value="freeze">フリーズ</option><option value="rush">集中RUSH突入</option><option value="rush2">神童RUSH突入</option></select>
  本番：<select id="dE"><option value="">指定なし</option><option value="-2">大失敗</option><option value="0">実力どおり</option><option value="2">神がかり</option></select><br>
  結果を直接表示：${[['UR 理三', 50], ['東大', 2000], ['国公立医', 9000], ['早慶', 30000], ['GMARCH', 90000], ['その他私大', 400000], ['高卒', 1000000]].map(([n, r]) => `<button data-r="${r}">${n}</button>`).join('')}
  <button id="dS">音テスト</button>`;
  $('#dF').onchange = (e) => {
    if (!G) return;
    const v = e.target.value;
    G.force = !v ? null : v === 'freeze' ? { freeze: true } : v === 'rush' ? { rush: true, rushTier: 0 } : v === 'rush2' ? { rush: true, rushTier: 2 } : v === 'mix' ? { colors: [6, 4, 4, 4, 4, 4] } : { colors: Array(6).fill(+v.slice(1)) };
  };
  $('#dE').onchange = (e) => { if (G) G.forceLuck = e.target.value === '' ? null : +e.target.value; };
  d.querySelectorAll('[data-r]').forEach((bt) => (bt.onclick = () => {
    newGame(false);
    const p = G.p;
    for (let si = 0; si <= 12; si++) { E.spinYear(p, si, rng); const f = E.fOfTable(CAL.stage[si], E.total(p)); E.afterYear(p, si, f); E.takeMoshi(p, si, f, rng); }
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
