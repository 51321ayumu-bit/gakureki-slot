// 学歴スロット：イラスト（SVG）。人物・制服・背景をコードで描く
let UID = 0;

const SKIN = { kid: ['#ffeadb', '#f9d2b8', '#eab394'], teen: ['#ffe6d3', '#f6ccad', '#e5a988'], adult: ['#fbe0cb', '#efc2a2', '#d99e7c'] };
const HAIR = {
  black: ['#3a3340', '#15121a', '#6b6478'], brown: ['#6b4430', '#3a2418', '#a6775a'], dark: ['#2b2530', '#100d14', '#5d5468'],
  gray: ['#8d8a90', '#5d5a62', '#c9c6cc'],
};

function defs(id, o) {
  const s = SKIN[o.age], h = HAIR[o.hairColor || 'black'];
  return `<defs>
  <radialGradient id="sk${id}" cx="46%" cy="38%" r="70%"><stop offset="0" stop-color="${s[0]}"/><stop offset=".65" stop-color="${s[1]}"/><stop offset="1" stop-color="${s[2]}"/></radialGradient>
  <linearGradient id="nk${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s[2]}"/><stop offset="1" stop-color="${s[1]}"/></linearGradient>
  <linearGradient id="hr${id}" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="${h[0]}"/><stop offset="1" stop-color="${h[1]}"/></linearGradient>
  <linearGradient id="hh${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="${h[2]}" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <radialGradient id="ir${id}" cx="50%" cy="65%" r="60%"><stop offset="0" stop-color="${o.iris || '#8a5a3c'}"/><stop offset="1" stop-color="#241410"/></radialGradient>
  <filter id="ds${id}" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#000" flood-opacity=".28"/></filter>
  </defs>`;
}
const cloth = (id, k, a, b) => `<linearGradient id="${k}${id}" x1="0" y1="0" x2=".2" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;

// ---------- 体と服 ----------
const TORSO = 'M26 260 Q28 196 64 180 Q84 172 100 174 Q116 172 136 180 Q172 196 174 260Z';
const TORSO_KID = 'M40 260 Q40 206 70 192 Q86 186 100 187 Q114 186 130 192 Q160 206 160 260Z';
function body(id, o) {
  const T = o.age === 'kid' ? TORSO_KID : TORSO;
  const neck = `<path d="M90 ${o.age === 'kid' ? 160 : 146} L90 ${o.age === 'kid' ? 192 : 182} Q100 ${o.age === 'kid' ? 198 : 188} 110 ${o.age === 'kid' ? 192 : 182} L110 ${o.age === 'kid' ? 160 : 146}Z" fill="url(#nk${id})"/>`;
  const shade = `<path d="${T}" fill="#000" opacity=".08" transform="translate(4 4)"/>`;
  const g = [];
  const C = (k, a, b) => g.push(cloth(id, k, a, b));
  let out = '';
  switch (o.outfit) {
    case 'smock': // 園児のスモックと名札
      C('c1', '#8fd0f5', '#5aa9d9');
      out = `${neck}<path d="${T}" fill="url(#c1${id})"/><path d="M70 194 Q100 214 130 194 Q120 206 100 208 Q80 206 70 194Z" fill="#fff"/><circle cx="100" cy="207" r="3" fill="#ff7b9c"/>
      <rect x="112" y="222" width="26" height="18" rx="4" fill="#fff" stroke="#e05" stroke-width="1.5"/><path d="M116 228h18M116 234h12" stroke="#e05" stroke-width="1.5"/>`;
      break;
    case 'randoseru': { // 小学生：ポロシャツ＋ランドセルの肩ベルト
      const bag = o.gender === 'f' ? ['#e8475f', '#a8203a'] : ['#3a2c2a', '#140c0b'];
      C('c1', o.gender === 'f' ? '#ffd6e2' : '#cfe7ff', o.gender === 'f' ? '#f4a9c0' : '#97c3ee'); C('c2', bag[0], bag[1]);
      out = `${neck}<path d="${T}" fill="url(#c1${id})"/><path d="M82 190 L100 204 L118 190 L112 186 L100 196 L88 186Z" fill="#fff"/>
      <path d="M54 202 Q62 196 70 196 L76 260 L60 260Z" fill="url(#c2${id})"/><path d="M146 202 Q138 196 130 196 L124 260 L140 260Z" fill="url(#c2${id})"/>
      <rect x="64" y="226" width="10" height="8" rx="2" fill="#d9b25a"/><rect x="126" y="226" width="10" height="8" rx="2" fill="#d9b25a"/>`;
      break;
    }
    case 'gakuran':
      C('c1', '#2a3142', '#0c0f17');
      out = `${neck}<path d="${T}" fill="url(#c1${id})"/><path d="M84 176 L84 192 Q100 198 116 192 L116 176 Q100 182 84 176Z" fill="#11151f" stroke="#3a4152" stroke-width="1"/>
      <path d="M86 178 Q100 184 114 178" stroke="#fff" stroke-width="2.2" fill="none"/><path d="M100 196 L100 260" stroke="#06080d" stroke-width="2"/>
      ${[208, 228, 248].map((y) => `<circle cx="100" cy="${y}" r="4.2" fill="#e9c35a" stroke="#9b7a22" stroke-width="1"/><circle cx="99" cy="${y - 1}" r="1.4" fill="#fff6c8"/>`).join('')}
      <path d="M40 260 Q44 214 62 198" stroke="#3b4356" stroke-width="2" fill="none" opacity=".7"/>`;
      break;
    case 'sailor':
      C('c1', '#ffffff', '#dfe3ea'); C('c2', '#1e2c5a', '#0f1835');
      out = `${neck}<path d="${T}" fill="url(#c1${id})"/><path d="M46 200 Q60 182 84 176 L100 214 L116 176 Q140 182 154 200 L150 232 Q126 224 100 228 Q74 224 50 232Z" fill="url(#c2${id})"/>
      <path d="M56 214 Q76 206 92 196 M144 214 Q124 206 108 196" stroke="#fff" stroke-width="2" fill="none"/>
      <path d="M86 214 L100 230 L114 214 L108 238 L100 246 L92 238Z" fill="#d92d3f"/><path d="M92 214 Q100 222 108 214" fill="#a51d2c"/>`;
      break;
    case 'blazer': {
      C('c1', '#26386b', '#121d40'); C('c2', '#ffffff', '#e2e6ee');
      const tie = o.gender === 'f'
        ? `<path d="M88 200 L100 206 L112 200 L112 214 L100 208 L88 214Z" fill="#c8243c"/><circle cx="100" cy="207" r="4" fill="#9e1a2e"/>`
        : `<path d="M96 196 L104 196 L106 204 L102 246 L98 246 L94 204Z" fill="#7a1f2e"/><path d="M95 212 L105 206 M95 226 L105 220 M95 240 L105 234" stroke="#e9c35a" stroke-width="2.2"/>`;
      out = `${neck}<path d="${T}" fill="url(#c1${id})"/><path d="M84 178 L100 252 L116 178 Q100 186 84 178Z" fill="url(#c2${id})"/>${tie}
      <path d="M84 178 L72 210 L92 222 L100 252 M116 178 L128 210 L108 222 L100 252" stroke="#0b1430" stroke-width="2" fill="none"/>
      <path d="M128 230 h22 v6 h-22z" fill="#e9c35a" opacity=".9"/>`;
      break;
    }
    case 'hoodie':
      C('c1', '#9aa3b0', '#5f6877');
      out = `${neck}<path d="${T}" fill="url(#c1${id})"/><path d="M66 184 Q100 214 134 184 Q130 202 100 210 Q70 202 66 184Z" fill="#7c8593"/>
      <path d="M92 204 L90 240 M108 204 L110 240" stroke="#eef1f5" stroke-width="2.5" stroke-linecap="round"/><circle cx="90" cy="242" r="2.5" fill="#eef1f5"/><circle cx="110" cy="242" r="2.5" fill="#eef1f5"/>
      <path d="M70 232 h60 v28 h-60z" fill="#6c7584" opacity=".6"/>`;
      break;
    case 'suit':
      C('c1', '#2c3240', '#12151d'); C('c2', '#ffffff', '#e2e6ee');
      out = `${neck}<path d="${T}" fill="url(#c1${id})"/><path d="M86 178 L100 250 L114 178 Q100 186 86 178Z" fill="url(#c2${id})"/>
      <path d="M96 192 L104 192 L106 200 L102 244 L98 244 L94 200Z" fill="${o.tie || '#2f5fb3'}"/><path d="M86 178 L74 214 L94 226 L100 250 M114 178 L126 214 L106 226 L100 250" stroke="#080a10" stroke-width="2" fill="none"/>`;
      break;
    case 'hakama':
      C('c1', '#f6a9c2', '#d96f95'); C('c2', '#5b2c6f', '#38174a');
      out = `${neck}<path d="${T}" fill="url(#c1${id})"/><path d="M82 178 L100 220 L118 178 L112 178 L100 206 L88 178Z" fill="#fff"/>
      <path d="M30 236 Q100 226 170 236 L174 260 L26 260Z" fill="url(#c2${id})"/><path d="M60 236 L66 260 M100 230 L100 260 M140 236 L134 260" stroke="#2a0e36" stroke-width="1.5"/>
      ${[64, 96, 128].map((x) => `<circle cx="${x}" cy="206" r="5" fill="#fff" opacity=".7"/>`).join('')}`;
      break;
    case 'whitecoat':
      C('c1', '#ffffff', '#dfe5ec'); C('c2', '#5fa7c9', '#2f7aa1');
      out = `${neck}<path d="${T}" fill="url(#c1${id})"/><path d="M84 178 L100 230 L116 178 Q100 186 84 178Z" fill="url(#c2${id})"/>
      <path d="M84 178 L70 222 L92 232 L96 260 M116 178 L130 222 L108 232 L104 260" stroke="#b9c3cf" stroke-width="2" fill="none"/>
      <path d="M78 186 Q70 224 92 236 Q104 240 104 226" stroke="#3b4048" stroke-width="3" fill="none"/><circle cx="104" cy="224" r="6" fill="#9aa3ad" stroke="#3b4048" stroke-width="2"/>
      <rect x="124" y="232" width="20" height="5" rx="2" fill="#2f7aa1"/>`;
      break;
    case 'gown':
      C('c1', '#1c1d24', '#060608');
      out = `${neck}<path d="${T}" fill="url(#c1${id})"/><path d="M80 178 Q100 200 120 178 L132 260 L68 260Z" fill="#b8232f"/><path d="M84 180 Q100 196 116 180" stroke="#e9c35a" stroke-width="3" fill="none"/>`;
      break;
    case 'cardigan': // 母
      C('c1', '#e9d3b4', '#c7a67c'); C('c2', '#fff', '#eef0f3');
      out = `${neck}<path d="${T}" fill="url(#c1${id})"/><path d="M84 178 L100 260 L116 178 Q100 190 84 178Z" fill="url(#c2${id})"/><path d="M90 182 Q100 192 110 182" stroke="#d4b38a" stroke-width="3" fill="none"/>
      ${[214, 236].map((y) => `<circle cx="${y === 214 ? 92 : 90}" cy="${y}" r="3" fill="#a07a4c"/>`).join('')}`;
      break;
    case 'shirtTie': // 父
      C('c1', '#5d6b85', '#36405a'); C('c2', '#fff', '#e5e9f0');
      out = `${neck}<path d="${T}" fill="url(#c1${id})"/><path d="M84 178 L100 260 L116 178 Q100 188 84 178Z" fill="url(#c2${id})"/><path d="M96 192 L104 192 L105 200 L101 250 L99 250 L95 200Z" fill="#8e2a35"/>`;
      break;
    case 'apron': // 園の先生
      C('c1', '#fff3d6', '#f2dcae'); C('c2', '#ff9eb8', '#ef7096');
      out = `${neck}<path d="${T}" fill="url(#c1${id})"/><path d="M64 196 L74 190 L84 260 L60 260Z M136 196 L126 190 L116 260 L140 260Z" fill="url(#c2${id})"/>
      <path d="M70 214 Q100 222 130 214 L132 260 L68 260Z" fill="url(#c2${id})"/><rect x="88" y="230" width="24" height="16" rx="4" fill="#fff" opacity=".85"/><path d="M96 236 l4 4 l6 -7" stroke="#ef7096" stroke-width="2" fill="none"/>`;
      break;
    case 'jersey': // 担任（ジャージ）
      C('c1', '#2758b8', '#14306e');
      out = `${neck}<path d="${T}" fill="url(#c1${id})"/><path d="M86 178 L100 200 L114 178" stroke="#fff" stroke-width="3" fill="none"/><path d="M100 200 L100 260" stroke="#c9d6ee" stroke-width="2"/>
      <path d="M44 214 L40 260 M156 214 L160 260" stroke="#fff" stroke-width="5"/><path d="M50 210 L46 260 M150 210 L154 260" stroke="#fff" stroke-width="3"/>`;
      break;
    case 'juku': // 塾の先生（腕まくりのワイシャツ）
      C('c1', '#ffffff', '#dfe4ec');
      out = `${neck}<path d="${T}" fill="url(#c1${id})"/><path d="M86 178 L100 198 L114 178" stroke="#c8d0dc" stroke-width="2" fill="none"/><path d="M96 196 L104 196 L105 204 L101 250 L99 250 L95 204Z" fill="#e14b2f"/>
      <path d="M40 236 Q44 228 52 232 M160 236 Q156 228 148 232" stroke="#c8d0dc" stroke-width="5" fill="none"/>`;
      break;
    default:
      C('c1', '#888', '#555');
      out = `${neck}<path d="${T}" fill="url(#c1${id})"/>`;
  }
  return { defs: g.join(''), svg: shade + out };
}

// ---------- 頭 ----------
function head(id, o) {
  const adult = o.age === 'adult', male = o.gender === 'm';
  const face = adult ? 'M66 98 Q66 58 100 56 Q134 58 134 98 Q134 132 116 148 Q100 160 84 148 Q66 132 66 98Z' : 'M64 100 Q64 60 100 58 Q136 60 136 100 Q136 128 118 142 Q100 154 82 142 Q64 128 64 100Z';
  const ey = adult ? 104 : 106, eL = 84, eR = 116;
  const e = o.expr || 'normal';
  const ry = male ? 7 : 8.6, rx = male ? 6.6 : 7.6;
  let eyes;
  if (e === 'joy') {
    eyes = [eL, eR].map((x) => `<path d="M${x - 8} ${ey + 2} Q${x} ${ey - 7} ${x + 8} ${ey + 2}" stroke="#2a1a14" stroke-width="3" fill="none" stroke-linecap="round"/>`).join('');
  } else {
    const big = e === 'wow' ? 1.18 : 1;
    eyes = [eL, eR].map((x) => `<g transform="translate(${x} ${ey}) scale(${big})">
      <ellipse rx="${rx + 1.4}" ry="${ry + 1}" fill="#fff"/><ellipse rx="${rx - 0.6}" ry="${ry}" cy=".6" fill="url(#ir${id})"/><ellipse rx="${rx * 0.42}" ry="${ry * 0.5}" cy="1.6" fill="#120806"/>
      <circle cx="-2.4" cy="-3" r="${male ? 1.8 : 2.4}" fill="#fff"/><circle cx="2.6" cy="3.2" r="1" fill="#fff" opacity=".8"/>
      <path d="M${-rx - 3} ${-ry + 1} Q0 ${-ry - 5} ${rx + 3} ${-ry + 1}" stroke="#2a1a14" stroke-width="${male ? 2.4 : 3}" fill="none" stroke-linecap="round"/>
      ${male ? '' : `<path d="M${rx + 2} ${-ry + 1} l3 -2" stroke="#2a1a14" stroke-width="2" stroke-linecap="round"/>`}</g>`).join('');
  }
  const bt = e === 'sad' ? [4, -3] : e === 'fire' ? [-4, 4] : [0, 0];
  const brows = `<path d="M${eL - 9} ${ey - 15 + bt[0]} Q${eL} ${ey - 19} ${eL + 8} ${ey - 15 + bt[1]}" stroke="${HAIR[o.hairColor || 'black'][1]}" stroke-width="${male || adult ? 3 : 2.2}" fill="none" stroke-linecap="round"/>
    <path d="M${eR - 8} ${ey - 15 + bt[1]} Q${eR} ${ey - 19} ${eR + 9} ${ey - 15 + bt[0]}" stroke="${HAIR[o.hairColor || 'black'][1]}" stroke-width="${male || adult ? 3 : 2.2}" fill="none" stroke-linecap="round"/>`;
  const my = adult ? 134 : 130;
  const mouth = {
    normal: `<path d="M93 ${my} Q100 ${my + 4} 107 ${my}" stroke="#9c4a3c" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,
    smile: `<path d="M90 ${my - 1} Q100 ${my + 9} 110 ${my - 1} Q100 ${my + 3} 90 ${my - 1}Z" fill="#b3443a"/><path d="M93 ${my + 2} Q100 ${my + 6} 107 ${my + 2}" fill="#f2918a"/>`,
    joy: `<path d="M88 ${my - 2} Q100 ${my + 12} 112 ${my - 2}Z" fill="#9c2f2a"/><path d="M93 ${my + 4} Q100 ${my + 10} 107 ${my + 4}Z" fill="#f2918a"/><path d="M89 ${my - 1} H111" stroke="#fff" stroke-width="2"/>`,
    wow: `<ellipse cx="100" cy="${my + 2}" rx="5" ry="6.5" fill="#8a2a26"/><ellipse cx="100" cy="${my + 5}" rx="3" ry="2.4" fill="#f2918a"/>`,
    sad: `<path d="M93 ${my + 3} Q100 ${my - 3} 107 ${my + 3}" stroke="#9c4a3c" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,
    fire: `<path d="M88 ${my - 2} Q100 ${my + 10} 112 ${my - 2}Z" fill="#9c2f2a"/><path d="M89 ${my - 1} H111" stroke="#fff" stroke-width="2.6"/>`,
  }[e === 'normal' && o.age === 'kid' ? 'smile' : e];
  const blush = male && adult ? '' : `<ellipse cx="78" cy="${ey + 16}" rx="7" ry="3.6" fill="#ff8f9c" opacity=".38"/><ellipse cx="122" cy="${ey + 16}" rx="7" ry="3.6" fill="#ff8f9c" opacity=".38"/>`;
  const nose = `<path d="M100 ${ey + 10} q2.6 4.6 -1 6.4" stroke="#c98668" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  const ears = `<ellipse cx="63" cy="${ey + 4}" rx="6" ry="9" fill="url(#sk${id})"/><ellipse cx="137" cy="${ey + 4}" rx="6" ry="9" fill="url(#sk${id})"/>`;
  const glasses = o.glasses ? `<g fill="none" stroke="#2c2f38" stroke-width="2.4"><rect x="${eL - 12}" y="${ey - 10}" width="24" height="19" rx="6"/><rect x="${eR - 12}" y="${ey - 10}" width="24" height="19" rx="6"/><path d="M${eL + 12} ${ey - 2} H${eR - 12}"/></g><path d="M${eL - 8} ${ey - 7} l6 0" stroke="#fff" stroke-width="2" opacity=".7"/>` : '';
  const wrinkle = adult && o.older ? `<path d="M74 ${ey + 8} q-3 3 -2 7 M126 ${ey + 8} q3 3 2 7" stroke="#c98668" stroke-width="1.2" fill="none" opacity=".6"/>` : '';
  return `${ears}<path d="${face}" fill="url(#sk${id})"/>${blush}${eyes}${brows}${nose}${mouth}${glasses}${wrinkle}`;
}

// ---------- 髪 ----------
function hairBack(id, o) {
  switch (o.hair) {
    case 'bob': return `<path d="M56 104 Q50 50 100 44 Q150 50 144 104 L150 156 Q132 164 126 146 L74 146 Q68 164 50 156Z" fill="url(#hr${id})"/>`;
    case 'long': return `<path d="M56 104 Q50 48 100 42 Q150 48 144 104 L156 236 Q128 250 118 220 L82 220 Q72 250 44 236Z" fill="url(#hr${id})"/>`;
    case 'twin': return `<path d="M58 100 Q54 50 100 44 Q146 50 142 100Z" fill="url(#hr${id})"/><path d="M58 92 Q30 120 42 176 Q50 196 60 178 Q52 140 66 108Z M142 92 Q170 120 158 176 Q150 196 140 178 Q148 140 134 108Z" fill="url(#hr${id})"/>`;
    case 'pony': return `<path d="M58 100 Q54 50 100 44 Q146 50 142 100Z" fill="url(#hr${id})"/><path d="M130 60 Q176 70 166 150 Q160 176 146 186 Q156 140 136 92Z" fill="url(#hr${id})"/>`;
    case 'bun': return `<circle cx="100" cy="40" r="17" fill="url(#hr${id})"/><path d="M58 102 Q54 50 100 46 Q146 50 142 102 L144 130 L56 130Z" fill="url(#hr${id})"/>`;
    default: return '';
  }
}
function hairFront(id, o) {
  const hl = (y) => `<path d="M72 ${y} Q100 ${y - 10} 128 ${y}" stroke="url(#hh${id})" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>`;
  switch (o.hair) {
    case 'short': // 男子
      return `<path d="M60 108 Q54 50 100 44 Q148 48 140 108 Q138 84 128 76 L126 92 Q118 80 110 84 L104 94 Q98 80 88 84 L82 96 Q78 82 72 80 Q64 90 60 108Z" fill="url(#hr${id})"/>${hl(62)}`;
    case 'crew': // 父・担任
      return `<path d="M62 100 Q58 54 100 50 Q142 54 138 100 Q136 78 126 72 Q114 76 100 72 Q84 78 72 74 Q64 82 62 100Z" fill="url(#hr${id})"/><path d="M76 66 Q96 58 118 64" stroke="url(#hh${id})" stroke-width="4" fill="none" opacity=".6"/>`;
    case 'part': // 予備校講師（七三）
      return `<path d="M62 104 Q58 52 102 48 Q144 52 140 100 Q130 70 96 72 Q78 74 70 86 Q64 92 62 104Z" fill="url(#hr${id})"/>${hl(60)}`;
    case 'kid':
      return `<path d="M62 106 Q56 54 100 48 Q146 52 138 106 Q132 78 120 76 Q112 88 100 84 Q88 90 78 78 Q66 84 62 106Z" fill="url(#hr${id})"/>${hl(64)}`;
    default: // 女子の前髪
      return `<path d="M60 104 Q56 54 100 48 Q144 54 140 104 Q134 84 124 78 L122 94 Q112 80 102 84 L96 96 Q90 82 80 86 L76 98 Q70 84 66 88 Q62 94 60 104Z" fill="url(#hr${id})"/>${hl(62)}`;
  }
}
function hat(o) {
  if (o.hat === 'yellow') return `<path d="M58 84 Q60 36 100 34 Q140 36 142 84 Q100 72 58 84Z" fill="#ffd23f"/><path d="M50 86 Q100 70 150 86 Q146 94 100 84 Q54 94 50 86Z" fill="#f3b90a"/><path d="M64 70 Q100 58 136 70" stroke="#fff" stroke-width="3" opacity=".5" fill="none"/>`;
  if (o.hat === 'cap') return `<path d="M60 78 L100 58 L140 78 L100 96Z" fill="#111"/><rect x="88" y="78" width="24" height="12" fill="#1c1c1c"/><path d="M138 78 L146 110" stroke="#e9c35a" stroke-width="3"/><circle cx="146" cy="112" r="4" fill="#e9c35a"/>`;
  if (o.hat === 'hachimaki') return `<path d="M60 66 Q100 52 140 66 L141 79 Q100 65 59 79Z" fill="#fff" stroke="#ddd" stroke-width=".8"/><circle cx="100" cy="66" r="5.5" fill="#e0242f"/><path d="M140 70 L160 60 L157 76Z M140 72 L162 80 L152 88Z" fill="#fff" stroke="#ddd" stroke-width=".8"/><text x="79" y="75" font-size="9" font-weight="900" fill="#e0242f" font-family="sans-serif">必</text><text x="112" y="75" font-size="9" font-weight="900" fill="#e0242f" font-family="sans-serif">勝</text>`;
  if (o.hat === 'kanzashi') return `<circle cx="132" cy="66" r="9" fill="#ff5b8a"/><circle cx="132" cy="66" r="4" fill="#ffd23f"/><circle cx="142" cy="78" r="5" fill="#fff"/>`;
  return '';
}

export function person(o) {
  const id = ++UID;
  o = { age: 'teen', gender: 'm', expr: 'normal', ...o };
  if (!o.hair) o.hair = o.age === 'kid' ? (o.gender === 'f' ? 'twin' : 'kid') : o.gender === 'f' ? 'bob' : 'short';
  const b = body(id, o);
  const kidScale = o.age === 'kid' ? 'translate(100 104) scale(1.1) translate(-100 -100)' : '';
  return `<svg viewBox="0 0 200 260" xmlns="http://www.w3.org/2000/svg" class="person">${defs(id, o).replace('</defs>', b.defs + '</defs>')}
  <g filter="url(#ds${id})"><g transform="${kidScale}">${hairBack(id, o)}</g>${b.svg}<g transform="${kidScale}">${head(id, o)}${hairFront(id, o)}${hat(o)}</g></g></svg>`;
}

// ---------- 登場人物 ----------
export function studentLook(p, si, final) {
  const f = p.gender === 'f', ph = si == null || si < 0 ? 'yo' : (si >= 13 ? 'ronin' : si <= 0 ? 'yo' : si <= 6 ? 'sho' : si <= 9 ? 'chu' : 'ko');
  const base = { gender: p.gender, hairColor: f ? 'brown' : 'black', iris: f ? '#9a6440' : '#6b4a36' };
  if (final) {
    if (final === 'med') return { ...base, age: 'adult', outfit: 'whitecoat', hair: f ? 'pony' : 'crew', expr: 'smile' };
    if (final === 'phd') return { ...base, age: 'adult', outfit: 'gown', hat: 'cap', hair: f ? 'long' : 'crew', expr: 'smile' };
    if (final === 'grad') return f ? { ...base, age: 'adult', outfit: 'hakama', hair: 'long', hat: 'kanzashi', expr: 'joy' } : { ...base, age: 'adult', outfit: 'suit', hair: 'crew', expr: 'joy' };
    return { ...base, age: 'adult', outfit: 'suit', hair: f ? 'long' : 'crew', expr: 'smile', tie: '#3b7d4f' };
  }
  if (ph === 'yo') return { ...base, age: 'kid', outfit: 'smock', hat: 'yellow' };
  if (ph === 'sho') return { ...base, age: 'kid', outfit: 'randoseru', hat: si === 1 ? 'yellow' : '' };
  if (ph === 'chu') return { ...base, outfit: f ? 'sailor' : 'gakuran' };
  if (ph === 'ko') return { ...base, outfit: 'blazer', hair: f ? 'long' : 'short' };
  return { ...base, outfit: 'hoodie', hat: 'hachimaki', glasses: true };
}
export const CAST = {
  mom: { nm: 'お母さん', o: { age: 'adult', gender: 'f', outfit: 'cardigan', hair: 'bun', hairColor: 'brown', expr: 'smile', iris: '#7a4a30' } },
  dad: { nm: 'お父さん', o: { age: 'adult', gender: 'm', outfit: 'shirtTie', hair: 'crew', hairColor: 'black', glasses: true, expr: 'normal' } },
  en: { nm: '園の先生', o: { age: 'adult', gender: 'f', outfit: 'apron', hair: 'pony', hairColor: 'brown', expr: 'smile' } },
  sho: { nm: '担任の先生', o: { age: 'adult', gender: 'f', outfit: 'cardigan', hair: 'bob', hairColor: 'dark', expr: 'smile', glasses: true } },
  chu: { nm: '担任の先生', o: { age: 'adult', gender: 'm', outfit: 'jersey', hair: 'crew', hairColor: 'black', expr: 'normal' } },
  ko: { nm: '担任の先生', o: { age: 'adult', gender: 'm', outfit: 'shirtTie', hair: 'part', hairColor: 'dark', glasses: true, expr: 'normal', older: true } },
  juku: { nm: '塾の先生', o: { age: 'adult', gender: 'm', outfit: 'juku', hair: 'crew', hat: 'hachimaki', expr: 'fire' } },
  yobi: { nm: '予備校の講師', o: { age: 'adult', gender: 'm', outfit: 'suit', hair: 'part', hairColor: 'gray', glasses: true, expr: 'normal', older: true, tie: '#7a1f2e' } },
};
export const castSvg = (k, expr) => person({ ...CAST[k].o, ...(expr ? { expr } : {}) });

// ---------- 背景（液晶） ----------
export function scene(kind) {
  const id = ++UID;
  const wall = { yo: ['#ffe9c7', '#ffd39a'], sho: ['#f2ead8', '#e1d3b5'], chu: ['#e6efe9', '#c9d8ce'], ko: ['#ffe2c4', '#f3a66f'], ronin: ['#2c3550', '#151a2c'], exam: ['#e9edf3', '#cbd3de'], rush: ['#ff5f6d', '#5ec8ff'] }[kind] || ['#eee', '#ccc'];
  const win = (x) => `<rect x="${x}" y="24" width="70" height="86" rx="4" fill="#9fd6f5"/><rect x="${x}" y="24" width="70" height="86" rx="4" fill="url(#sky${id})"/><path d="M${x + 35} 24 V110 M${x} 67 H${x + 70}" stroke="#fff" stroke-width="4"/><rect x="${x - 4}" y="20" width="78" height="94" rx="6" fill="none" stroke="#fff" stroke-width="5"/>`;
  const board = (txt) => `<rect x="118" y="26" width="168" height="92" rx="4" fill="#24543f"/><rect x="114" y="22" width="176" height="100" rx="6" fill="none" stroke="#8a5a32" stroke-width="7"/><rect x="118" y="114" width="168" height="6" fill="#7a4e2a"/>${txt}`;
  const desk = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="0" y="0" width="70" height="10" rx="2" fill="#c98f55"/><rect x="0" y="10" width="70" height="26" fill="#a87140"/><rect x="6" y="36" width="5" height="30" fill="#6d6f78"/><rect x="59" y="36" width="5" height="30" fill="#6d6f78"/></g>`;
  let body = '';
  switch (kind) {
    case 'yo':
      body = `${win(20)}<rect x="0" y="150" width="360" height="50" fill="#9fd48a"/><circle cx="300" cy="60" r="22" fill="#ffd23f"/>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<path d="M300 60 L${300 + 40 * Math.cos(i * 0.785)} ${60 + 40 * Math.sin(i * 0.785)}" stroke="#ffb703" stroke-width="4"/>`).join('')}
      <rect x="130" y="34" width="60" height="44" fill="#fff" transform="rotate(-4 160 56)"/><path d="M140 68 Q160 40 178 66" stroke="#ff5b8a" stroke-width="4" fill="none"/><circle cx="150" cy="50" r="6" fill="#3aa0ff"/>
      ${['#ff5b8a', '#ffd23f', '#3aa0ff', '#35c46a'].map((c, i) => `<path d="M${20 + i * 90} 120 l20 -14 l20 14" fill="${c}"/>`).join('')}`;
      break;
    case 'sho':
      body = `${win(16)}${board(`<text x="200" y="66" font-size="20" fill="#f4f1e6" text-anchor="middle" font-family="sans-serif" font-weight="700">1 + 1 = 2</text><text x="134" y="104" font-size="12" fill="#ffd6e5" font-family="sans-serif">日直</text><path d="M240 96 q8 -10 16 0 q8 10 16 0" stroke="#fff" stroke-width="2" fill="none"/>`)}
      <rect x="0" y="150" width="360" height="50" fill="#c28a52"/>${desk(20, 150, 0.9)}${desk(270, 150, 0.9)}`;
      break;
    case 'chu':
      body = `${win(16)}${board(`<text x="200" y="62" font-size="16" fill="#f4f1e6" text-anchor="middle" font-family="sans-serif">x² − 5x + 6 = 0</text><text x="200" y="96" font-size="14" fill="#ffe08a" text-anchor="middle" font-family="sans-serif">定期テスト まで あと7日</text>`)}
      <rect x="0" y="150" width="360" height="50" fill="#b07a46"/>${desk(14, 150, 0.9)}${desk(276, 150, 0.9)}`;
      break;
    case 'ko':
      body = `${win(16)}${board(`<text x="200" y="58" font-size="14" fill="#f4f1e6" text-anchor="middle" font-family="serif">∫₀¹ x² dx = 1/3</text><text x="200" y="92" font-size="15" fill="#ffd6e5" text-anchor="middle" font-family="sans-serif" font-weight="700">共通テストまで 残り120日</text>`)}
      <rect x="0" y="150" width="360" height="50" fill="#9b6a3c"/>${desk(14, 150, 0.9)}${desk(276, 150, 0.9)}`;
      break;
    case 'ronin':
      body = `${[0, 1, 2, 3, 4].map((i) => `<rect x="${20 + i * 70}" y="8" width="44" height="8" rx="3" fill="#fff8d6" opacity=".9"/>`).join('')}
      <rect x="70" y="30" width="220" height="90" rx="4" fill="#f4f4f0"/><text x="180" y="66" font-size="18" fill="#1b2b5a" text-anchor="middle" font-family="sans-serif" font-weight="900">東大・京大・医学部</text><text x="180" y="96" font-size="15" fill="#c8243c" text-anchor="middle" font-family="sans-serif" font-weight="900">合格者続々！</text>
      <rect x="0" y="150" width="360" height="50" fill="#1d2338"/>${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${10 + i * 60}" y="150" width="50" height="10" rx="2" fill="#3c4766"/>`).join('')}`;
      break;
    case 'exam':
      body = `<circle cx="180" cy="56" r="30" fill="#fff" stroke="#3a3f4b" stroke-width="5"/><path d="M180 56 V36 M180 56 L196 64" stroke="#222" stroke-width="4" stroke-linecap="round"/>
      <text x="180" y="112" font-size="16" fill="#3a3f4b" text-anchor="middle" font-family="sans-serif" font-weight="900">試験開始</text><rect x="0" y="150" width="360" height="50" fill="#a87a4c"/>${desk(10, 150, 0.8)}${desk(290, 150, 0.8)}`;
      break;
    case 'rush':
      body = `<g class="burst" style="transform-origin:180px 100px">${Array.from({ length: 18 }, (_, i) => `<path d="M180 100 L${180 + 400 * Math.cos(i * 0.349)} ${100 + 400 * Math.sin(i * 0.349)} L${180 + 400 * Math.cos(i * 0.349 + 0.17)} ${100 + 400 * Math.sin(i * 0.349 + 0.17)}Z" fill="#fff" opacity=".22"/>`).join('')}</g>`;
      break;
  }
  return `<svg viewBox="0 0 360 200" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" class="scene"><defs><linearGradient id="wl${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${wall[0]}"/><stop offset="1" stop-color="${wall[1]}"/></linearGradient>
  <linearGradient id="sky${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${kind === 'ko' ? '#ff9a5c' : '#7cc8f2'}"/><stop offset="1" stop-color="${kind === 'ko' ? '#ffd27a' : '#d8f0ff'}"/></linearGradient></defs>
  <rect width="360" height="200" fill="url(#wl${id})"/>${body}<rect width="360" height="200" fill="url(#wl${id})" opacity="0"/></svg>`;
}

// ---------- 画像スロット ----------
// img/<キー>.webp があればそれを表示し、なければSVGのまま。生成AIの画像に差し替えるための仕組み
const MISSING = new Set();
export function pic(key, svg, kind = 'person') {
  const img = MISSING.has(key) ? '' : `<img class="ph" data-k="${key}" src="img/${key}.webp" alt="">`;
  return `<div class="pic ${kind}">${svg}${img}</div>`;
}
export function wirePics(root = document) {
  root.querySelectorAll('img.ph:not([data-w])').forEach((im) => {
    im.dataset.w = '1';
    const bad = () => {
      if (im.src.endsWith('.webp')) { im.src = `img/${im.dataset.k}.png`; return; } // webpが無ければpngを試す
      MISSING.add(im.dataset.k); im.remove();
    };
    { im.addEventListener('error', bad); im.addEventListener('load', () => im.parentNode && im.parentNode.classList.add('has-img')); if (im.complete && im.naturalWidth) im.parentNode.classList.add('has-img'); }
  });
}
export function studentKey(p, si, final) {
  const g = p.gender === 'f' ? 'f' : 'm';
  if (final) return `final_${g}_${final}`;
  const ph = si == null || si <= 0 ? 'yo' : si >= 13 ? 'ronin' : si <= 6 ? 'sho' : si <= 9 ? 'chu' : 'ko';
  return `student_${g}_${ph}`;
}
export const studentPic = (p, si, final, expr) => { const o = studentLook(p, si, final); return pic(studentKey(p, si, final), person({ ...o, ...(expr ? { expr } : {}) })); };
export const castPic = (k, expr) => pic('cast_' + k, castSvg(k, expr));
export const scenePic = (kind) => pic('bg_' + kind, scene(kind), 'bg');
