// 音・画面演出・結果カード画像
let AC = null;
export let soundOn = true;
export const setSound = (v) => { soundOn = v; };
export function tone(fr, d = 0.08, type = 'square', v = 0.05, delay = 0) {
  if (!soundOn) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + delay;
    o.type = type; o.frequency.value = fr;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d + 0.02);
  } catch (e) { /* 音が出せない環境 */ }
}
const CHORD = [[196], [392], [440, 554], [523, 659], [523, 659, 784], [659, 784, 988, 1319], [523, 659, 784, 1047, 1319, 1568]];
export const stopSound = (ci) => tone(300 + ci * 80, 0.06, 'square', 0.04);
export const winSound = (ci) => CHORD[ci].forEach((f, i) => tone(f, 0.2, 'triangle', 0.06, i * 0.08));
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function overlay(cls, html, ms) {
  const d = document.createElement('div');
  d.className = 'fx ' + cls; d.innerHTML = html;
  document.body.appendChild(d);
  return sleep(ms).then(() => d.remove());
}
export function confetti(n = 60) {
  const cols = ['#ff5f6d', '#ffc371', '#7cf29c', '#5ec8ff', '#b38bff', '#f2c14e', '#fff'];
  for (let i = 0; i < n; i++) {
    const c = document.createElement('i');
    c.className = 'confetti';
    c.style.left = Math.random() * 100 + 'vw';
    c.style.background = cols[i % cols.length];
    c.style.animationDelay = Math.random() * 0.6 + 's';
    c.style.animationDuration = 1.4 + Math.random() * 1.2 + 's';
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 3400);
  }
}

// 結果カード画像（1080×1350）
export async function drawCard(d) {
  try { await document.fonts.ready; } catch (e) { /* 既定フォントで描く */ }
  const cv = document.createElement('canvas');
  cv.width = 1080; cv.height = 1350;
  const x = cv.getContext('2d');
  const rb = () => { const g = x.createLinearGradient(0, 0, 1080, 1350); ['#ff5f6d', '#ffc371', '#7cf29c', '#5ec8ff', '#b38bff'].forEach((c, i) => g.addColorStop(i / 4, c)); return g; };
  const frame = { hai: '#9aa19c', ao: '#3b7dd8', kin: '#d9a514', niji: rb(), kuroniji: rb() }[d.frame];
  x.fillStyle = frame; x.fillRect(0, 0, 1080, 1350);
  const dark = d.frame === 'kuroniji';
  x.fillStyle = dark ? '#0c0c10' : '#fffdf7';
  x.beginPath(); x.roundRect(34, 34, 1012, 1282, 40); x.fill();
  const ink = dark ? '#ffffff' : '#1b241f';
  const T = (s, X, Y, font, a = 1, c = ink) => { x.globalAlpha = a; x.fillStyle = c; x.font = font; x.fillText(s, X, Y); x.globalAlpha = 1; };
  if (d.portrait) {
    try {
      let img = new Image();
      img.src = d.portraitUrl;
      try { await img.decode(); } catch (e0) { img = new Image(); img.src = d.portraitUrl.replace('.webp', '.png'); try { await img.decode(); } catch (e) {
        img = new Image();
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(d.portrait.replace('<svg ', '<svg width="400" height="520" '));
        await img.decode();
      } }
      x.drawImage(img, 730, 150, 290, 377);
    } catch (e) { /* 絵なしで続ける */ }
  }
  T('学歴スロット', 88, 120, '700 34px "Zen Kaku Gothic New",sans-serif', 0.6);
  T(d.no, 992 - x.measureText(d.no).width, 120, '700 30px "Zen Kaku Gothic New",sans-serif', 0.6);
  // 称号
  x.font = '400 40px "Dela Gothic One",sans-serif';
  const tw = x.measureText(d.tier).width + 36;
  x.fillStyle = { N: '#8f9892', R: '#3b7dd8', SR: '#c99300', SSR: rb(), UR: '#111' }[d.tier];
  x.beginPath(); x.roundRect(88, 160, tw, 64, 12); x.fill();
  if (d.tier === 'UR') { x.strokeStyle = '#ffd76a'; x.lineWidth = 4; x.stroke(); }
  T(d.tier, 106, 207, '400 40px "Dela Gothic One",sans-serif', 1, '#fff');
  T(d.title, 88 + tw + 22, 210, '400 52px "Dela Gothic One",sans-serif');
  T(d.name + ' の最終学歴', 88, 310, '700 38px "Zen Kaku Gothic New",sans-serif', 0.7);
  x.font = '400 60px "Dela Gothic One",sans-serif';
  let y = wrap(x, d.label, 88, 395, 640, 76, ink);
  T(d.band, 88, y + 60, '700 34px "Zen Kaku Gothic New",sans-serif', 0.75);
  y = Math.max(y + 150, 560);
  const kv = [['総合', d.total], ['同学年順位', d.rank], ['高3模試', d.dev], ['素質', d.set], ['成長の型', d.type], ['浪人', d.ronin]];
  kv.forEach(([k, v], i) => {
    const X = 88 + (i % 3) * 310, Y = y + Math.floor(i / 3) * 130;
    T(k, X, Y, '700 28px "Zen Kaku Gothic New",sans-serif', 0.6);
    T(v, X, Y + 54, (String(v).length > 9 ? '900 30px' : '900 42px') + ' "Zen Kaku Gothic New",sans-serif');
  });
  y += 290;
  d.grades.forEach(([s, g], i) => {
    const X = 88 + i * 152;
    x.fillStyle = dark ? '#ffffff14' : '#00000010'; x.beginPath(); x.roundRect(X, y, 136, 120, 16); x.fill();
    T(s, X + 68 - 28, y + 42, '700 28px "Zen Kaku Gothic New",sans-serif', 0.7);
    x.font = '400 52px "Dela Gothic One",sans-serif';
    T(g, X + 68 - x.measureText(g).width / 2, y + 102, '400 52px "Dela Gothic One",sans-serif');
  });
  y += 170;
  const cols = ['#8e97a6', '#e3e6ea', '#3aa0ff', '#35c46a', '#ff4a4a', '#f2c14e'];
  d.hist.forEach((c, i) => {
    const X = 88 + i * 62;
    if (c === 6) { const g = x.createLinearGradient(X, y, X + 50, y + 50); ['#ff5f6d', '#ffc371', '#7cf29c', '#5ec8ff', '#b38bff'].forEach((cc, k) => g.addColorStop(k / 4, cc)); x.fillStyle = g; } else x.fillStyle = cols[c];
    x.beginPath(); x.roundRect(X, y, 50, 50, 10); x.fill();
    if (c === 1) { x.strokeStyle = '#0002'; x.lineWidth = 2; x.stroke(); }
  });
  T('#学歴スロット　確率は現実どおり', 88, 1262, '700 28px "Zen Kaku Gothic New",sans-serif', 0.55);
  return cv.toDataURL('image/png');
}
function wrap(x, t, X, Y, W, L, ink) {
  let line = '', y = Y;
  x.fillStyle = ink;
  for (const ch of t) {
    if (x.measureText(line + ch).width > W) { x.fillText(line, X, y); line = ch; y += L; } else line += ch;
  }
  x.fillText(line, X, y);
  return y;
}
