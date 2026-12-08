/**
 * AUREL Studio — original imagery generator.
 *
 * Every image on the site is an original, procedurally drawn architectural
 * illustration created by this script (no stock photography, no third-party
 * licences). Run:  npm run images
 * Output:         assets/img/*.webp (800w + 1600w), favicons, OG image.
 */
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const OUT = path.join(__dirname, '..', 'assets', 'img');
fs.mkdirSync(OUT, { recursive: true });

/* ---------- helpers ---------- */
let seed = 7;
const rnd = () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};
const R = (a, b) => a + rnd() * (b - a);

const wrap = (w, h, body, defs = '', vignette = 0.28) => `<?xml version="1.0"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<defs>
  <filter id="grain" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="5" result="n"/>
    <feColorMatrix values="0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0 0 0 0 0.075"/>
  </filter>
  <filter id="blur6"><feGaussianBlur stdDeviation="6"/></filter>
  <filter id="blur14"><feGaussianBlur stdDeviation="14"/></filter>
  <filter id="blur30"><feGaussianBlur stdDeviation="30"/></filter>
  <radialGradient id="vig" cx="50%" cy="50%" r="75%">
    <stop offset="55%" stop-color="#000" stop-opacity="0"/>
    <stop offset="100%" stop-color="#000" stop-opacity="${vignette}"/>
  </radialGradient>
  ${defs}
</defs>
${body}
<rect width="${w}" height="${h}" fill="url(#vig)"/>
<rect width="${w}" height="${h}" filter="url(#grain)"/>
</svg>`;

const lin = (id, stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1, units = '') =>
  `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${units}>${stops
    .map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a !== undefined ? ` stop-opacity="${a}"` : ''}/>`)
    .join('')}</linearGradient>`;

const rad = (id, stops, cx = '50%', cy = '50%', r = '50%') =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops
    .map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a !== undefined ? ` stop-opacity="${a}"` : ''}/>`)
    .join('')}</radialGradient>`;

const rect = (x, y, w, h, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;

/** axonometric box: front face + right side + top */
const box = (x, y, w, h, d, front, side, top, extra = '') => `
  <g ${extra}>
    <polygon points="${x},${y} ${x + d},${y - d * 0.45} ${x + w + d},${y - d * 0.45} ${x + w},${y}" fill="${top}"/>
    <polygon points="${x + w},${y} ${x + w + d},${y - d * 0.45} ${x + w + d},${y + h - d * 0.45} ${x + w},${y + h}" fill="${side}"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${front}"/>
  </g>`;

const hills = (baseY, amp, color, opacity, w, seedShift = 0, extra = '') => {
  let d = `M0 ${baseY + 400} L0 ${baseY}`;
  const steps = 12;
  for (let i = 1; i <= steps; i++) {
    const x = (w / steps) * i;
    const y = baseY - Math.abs(Math.sin(i * 1.7 + seedShift)) * amp - Math.cos(i * 0.9 + seedShift) * amp * 0.3;
    const cx = x - w / steps / 2;
    d += ` Q ${cx} ${y - amp * 0.4} ${x} ${y}`;
  }
  d += ` L${w} ${baseY + 400} Z`;
  return `<path d="${d}" fill="${color}" opacity="${opacity}" ${extra}/>`;
};

const roundTree = (x, y, r, canopy, trunk = '#2a2420') => `
  <rect x="${x - r * 0.07}" y="${y - r * 1.1}" width="${r * 0.14}" height="${r * 1.1}" fill="${trunk}"/>
  <circle cx="${x}" cy="${y - r * 1.5}" r="${r}" fill="${canopy}"/>
  <circle cx="${x - r * 0.65}" cy="${y - r * 1.1}" r="${r * 0.7}" fill="${canopy}"/>
  <circle cx="${x + r * 0.7}" cy="${y - r * 1.2}" r="${r * 0.65}" fill="${canopy}"/>`;

const cypress = (x, y, h, w, color) =>
  `<path d="M${x} ${y - h} C ${x + w} ${y - h * 0.65} ${x + w} ${y - h * 0.1} ${x} ${y} C ${x - w} ${y - h * 0.1} ${x - w} ${y - h * 0.65} ${x} ${y - h} Z" fill="${color}"/>`;

/* ---------- scenes ---------- */

/** 1. Hero — dusk villa with reflecting pool */
function hero() {
  const W = 2400, H = 1500, G = 1000;
  const defs =
    lin('sky', [[0, '#17171c'], [0.35, '#332d3a'], [0.62, '#7d5b55'], [0.82, '#d49b6e'], [1, '#f1c795']], 0, 0, 0, 1) +
    lin('pool', [[0, '#d19a72'], [0.25, '#6c4f52'], [1, '#1d1b22']]) +
    lin('glass', [[0, '#ffe3ac'], [1, '#d99556']]) +
    rad('sun', [[0, '#ffd9a0', 0.75], [1, '#ffd9a0', 0]], '50%', '50%', '50%') +
    lin('deckglow', [[0, '#f6c98a', 0.5], [1, '#f6c98a', 0]]);

  let stars = '';
  for (let i = 0; i < 90; i++) stars += `<circle cx="${R(0, W)}" cy="${R(0, 420)}" r="${R(0.6, 1.8)}" fill="#fff" opacity="${R(0.2, 0.8)}"/>`;

  let slats = '';
  for (let x = 900; x < 2150; x += 22) slats += `<line x1="${x}" y1="612" x2="${x}" y2="800" stroke="#4a3322" stroke-width="5"/>`;

  let panes = '';
  const paneXs = [620, 940, 1260, 1580, 1840];
  paneXs.forEach((px, i) => {
    const w = (paneXs[i + 1] || 2000) - px - 12;
    panes += `<rect x="${px}" y="826" width="${w}" height="174" fill="url(#glass)" opacity="${i === 3 ? 0.55 : 1}"/>`;
  });

  const building = `
    <g id="bld">
      <rect x="380" y="880" width="210" height="120" fill="#4c443f"/>
      ${Array.from({ length: 6 }, (_, i) => `<line x1="380" y1="${900 + i * 20}" x2="590" y2="${900 + i * 20}" stroke="#2f2a27" stroke-width="3"/>`).join('')}
      <rect x="560" y="800" width="1500" height="200" fill="#25232a"/>
      ${panes}
      <!-- interior hints -->
      <rect x="700" y="950" width="260" height="50" rx="14" fill="#3b3430" opacity="0.85"/>
      <circle cx="1120" cy="880" r="30" fill="#fff4d6" opacity="0.9"/>
      <line x1="1120" y1="826" x2="1120" y2="850" stroke="#2a2420" stroke-width="3"/>
      <rect x="1330" y="905" width="120" height="95" fill="#2e2824" opacity="0.8"/>
      <rect x="1650" y="926" width="140" height="74" fill="#d8c3a0" opacity="0.5"/>
      ${[620, 940, 1260, 1580, 1840, 2000].map((x) => `<rect x="${x - 6}" y="820" width="12" height="180" fill="#17161a"/>`).join('')}
      <rect x="540" y="786" width="1560" height="16" fill="#d9cdb8"/>
      <rect x="900" y="612" width="1250" height="188" fill="#7b5a3d"/>
      ${slats}
      <rect x="960" y="672" width="760" height="84" fill="url(#glass)"/>
      ${[1090, 1220, 1350, 1480, 1610].map((x) => `<rect x="${x}" y="672" width="8" height="84" fill="#17161a"/>`).join('')}
      <rect x="880" y="596" width="1290" height="18" fill="#e5dac6"/>
      <rect x="900" y="800" width="1250" height="24" fill="#0f0e11" opacity="0.65"/>
      <rect x="2132" y="802" width="14" height="198" fill="#17161a"/>
    </g>`;

  const body = `
    ${rect(0, 0, W, G, 'url(#sky)')}
    ${stars}
    <ellipse cx="1500" cy="${G}" rx="1100" ry="320" fill="url(#sun)"/>
    ${hills(G - 40, 140, '#6d4f54', 0.7, W, 1)}
    ${hills(G - 10, 110, '#3a2d36', 0.9, W, 3)}
    ${rect(0, G, W, H - G, '#1b191c')}
    <!-- terrace -->
    ${rect(280, G, 1900, 70, '#3b3430')}
    <!-- pool -->
    ${rect(380, G + 70, 1700, 360, 'url(#pool)')}
    <g clip-path="url(#poolclip)" filter="url(#blur6)" opacity="0.38">
      <use href="#bld" transform="translate(0 ${G * 2 + 70}) scale(1 -1)"/>
    </g>
    <clipPath id="poolclip"><rect x="380" y="${G + 70}" width="1700" height="360"/></clipPath>
    ${rect(380, G + 70, 1700, 6, '#9a8a78', 'opacity="0.6"')}
    ${rect(280, G + 430, 1900, 70, '#2c2724')}
    ${rect(560, G, 1500, 70, 'url(#deckglow)')}
    ${building}
    <!-- foreground trees -->
    ${roundTree(200, 1030, 130, '#121114', '#121114')}
    ${roundTree(2290, 1020, 110, '#121114', '#121114')}
    ${cypress(2210, 1000, 330, 38, '#121114')}
    ${cypress(300, 1010, 250, 30, '#121114')}
    ${rect(0, 1440, W, 60, '#111012')}`;
  return { name: 'hero', w: W, h: H, svg: wrap(W, H, body, defs, 0.4) };
}

/** 2. Casa Alba — daytime residence */
function casaAlba() {
  const W = 1600, H = 1200, G = 860;
  const defs =
    lin('sky', [[0, '#d5e0e3'], [1, '#f6efe1']], 0, 0, 0, 1) +
    lin('gl', [[0, '#a7bcc2'], [1, '#41535c']]) +
    lin('grd', [[0, '#d2c6ad'], [1, '#b3a488']]);
  const body = `
    ${rect(0, 0, W, G, 'url(#sky)')}
    <circle cx="1250" cy="230" r="70" fill="#fff8e6" opacity="0.8"/>
    <circle cx="1250" cy="230" r="170" fill="#fff8e6" opacity="0.18"/>
    ${hills(G - 30, 90, '#b7bfa9', 0.8, W, 2)}
    ${hills(G - 5, 60, '#9aa28a', 0.9, W, 5)}
    ${rect(0, G, W, H - G, 'url(#grd)')}
    ${Array.from({ length: 14 }, (_, i) => `<line x1="0" y1="${G + 30 + i * 26}" x2="${W}" y2="${G + 30 + i * 26}" stroke="#a3947a" stroke-width="1.5" opacity="0.35"/>`).join('')}
    <!-- cast shadow -->
    <polygon points="300,${G} 1320,${G} 1560,${G + 90} 640,${G + 90}" fill="#3a2f22" opacity="0.2"/>
    ${box(300, 560, 700, 300, 110, '#efe8da', '#cdc1aa', '#f8f4ea')}
    ${box(520, 380, 620, 180, 110, '#e7dcc8', '#c4b69b', '#f3ecdd')}
    <!-- timber cladding on upper volume -->
    ${rect(780, 380, 360, 180, '#8b6a4a')}
    ${Array.from({ length: 24 }, (_, i) => `<line x1="${786 + i * 15}" y1="380" x2="${786 + i * 15}" y2="560" stroke="#5e442d" stroke-width="3"/>`).join('')}
    ${rect(560, 440, 190, 52, '#2a3338')}
    ${rect(560, 440, 190, 52, 'url(#gl)', 'opacity="0.85"')}
    ${rect(1000, 460, 220, 400, '#2b2927')}
    <polygon points="1220,460 1310,420 1310,820 1220,860" fill="#1c1b1a"/>
    <polygon points="1000,460 1090,420 1310,420 1220,460" fill="#3a3734"/>
    ${rect(1036, 520, 148, 12, '#b49a62')}
    <!-- big window -->
    ${rect(340, 620, 420, 190, '#2a2d2f')}
    ${rect(350, 630, 400, 170, 'url(#gl)')}
    <polygon points="380,630 470,630 410,800 350,800" fill="#fff" opacity="0.18"/>
    <polygon points="560,630 620,630 560,800 500,800" fill="#fff" opacity="0.12"/>
    ${[450, 550, 650].map((x) => rect(x, 630, 6, 170, '#222527')).join('')}
    <!-- door -->
    ${rect(810, 650, 100, 210, '#8b6a4a')}
    ${Array.from({ length: 6 }, (_, i) => rect(810 + i * 17, 650, 2.5, 210, '#5e442d')).join('')}
    ${rect(890, 750, 6, 50, '#b49a62')}
    <!-- terrace step -->
    ${rect(280, 860, 760, 18, '#c9bda5')}
    ${rect(260, 878, 800, 14, '#b6a98f')}
    <!-- landscaping -->
    ${cypress(190, 900, 520, 46, '#4f5a45')}
    ${cypress(1420, 890, 440, 40, '#56624b')}
    ${cypress(1500, 900, 360, 34, '#475240')}
    ${roundTree(1130, 900, 70, '#6c7959', '#3d3226')}
    <ellipse cx="680" cy="930" rx="150" ry="22" fill="#767f63" opacity="0.8"/>
    ${Array.from({ length: 7 }, (_, i) => `<polygon points="${800 + i * 10},${900 + i * 40} ${900 + i * 18},${900 + i * 40} ${910 + i * 22},${930 + i * 40} ${790 + i * 6},${930 + i * 40}" fill="#e3d9c3" opacity="0.9"/>`).join('')}`;
  return { name: 'project-casa-alba', w: W, h: H, svg: wrap(W, H, body, defs, 0.22) };
}

/** 3. Maison Vireo — arched interior */
function maisonVireo() {
  const W = 1600, H = 1200, F = 820;
  const defs =
    lin('wall', [[0, '#e9dcc5'], [1, '#d7c6a9']]) +
    lin('floor', [[0, '#b58f66'], [1, '#8a6846']]) +
    lin('view', [[0, '#bdd3dc'], [0.7, '#f1ead7'], [1, '#e8e0c6']]) +
    rad('glow', [[0, '#fff2cc', 0.9], [1, '#fff2cc', 0]]);
  const arch = (cx, w, top, bottom, fill, extra = '') => {
    const r = w / 2;
    return `<path d="M${cx - r} ${bottom} V${top + r} A${r} ${r} 0 0 1 ${cx + r} ${top + r} V${bottom} Z" fill="${fill}" ${extra}/>`;
  };
  const xs = [330, 800, 1270];
  let archesSvg = '';
  xs.forEach((cx) => {
    archesSvg += arch(cx, 340, 130, F, '#c9b793');
    archesSvg += arch(cx, 300, 150, F, 'url(#view)');
    archesSvg += `<clipPath id="c${cx}"><path d="M${cx - 150} ${F} V300 A150 150 0 0 1 ${cx + 150} 300 V${F} Z"/></clipPath>
      <g clip-path="url(#c${cx})">
        <ellipse cx="${cx - 60}" cy="${F - 20}" rx="150" ry="110" fill="#7d8a6a" opacity="0.9"/>
        <ellipse cx="${cx + 90}" cy="${F}" rx="130" ry="150" fill="#6c7959"/>
        ${roundTree(cx + 20, F - 80, 70, '#8a9772', '#4b3a2c')}
        <polygon points="${cx - 110},150 ${cx - 40},150 ${cx - 140},${F} ${cx - 210},${F}" fill="#fff" opacity="0.22"/>
      </g>
      <line x1="${cx}" y1="150" x2="${cx}" y2="${F}" stroke="#2f2a26" stroke-width="7"/>
      <line x1="${cx - 150}" y1="520" x2="${cx + 150}" y2="520" stroke="#2f2a26" stroke-width="7"/>`;
  });
  let planks = '';
  for (let i = -10; i <= 10; i++) planks += `<line x1="${800 + i * 45}" y1="${F}" x2="${800 + i * 260}" y2="${H}" stroke="#7a5b3b" stroke-width="2" opacity="0.5"/>`;
  const body = `
    ${rect(0, 0, W, F, 'url(#wall)')}
    ${rect(0, F, W, H - F, 'url(#floor)')}
    ${planks}
    ${rect(0, F - 16, W, 16, '#cdb994')}
    ${archesSvg}
    <!-- floor light -->
    ${xs.map((cx) => `<polygon points="${cx - 150},${F} ${cx + 150},${F} ${cx + 460},${H} ${cx + 20},${H}" fill="#fff0cc" opacity="0.2"/>`).join('')}
    <!-- gold wall lines -->
    ${rect(0, 90, W, 3, '#b49a62', 'opacity="0.7"')}
    <!-- rug -->
    <polygon points="360,${F + 60} 1240,${F + 60} 1400,${H - 20} 200,${H - 20}" fill="#cdb99a"/>
    <polygon points="400,${F + 80} 1200,${F + 80} 1330,${H - 50} 270,${H - 50}" fill="none" stroke="#b49a62" stroke-width="3" opacity="0.8"/>
    <!-- sofa -->
    <ellipse cx="700" cy="${F + 150}" rx="360" ry="26" fill="#000" opacity="0.28"/>
    <rect x="430" y="${F - 90}" width="600" height="110" rx="40" fill="#46433f"/>
    <rect x="410" y="${F - 20}" width="640" height="130" rx="42" fill="#3a3835"/>
    <rect x="450" y="${F - 6}" width="270" height="70" rx="24" fill="#4d4a45"/>
    <rect x="740" y="${F - 6}" width="270" height="70" rx="24" fill="#4d4a45"/>
    <rect x="445" y="${F + 108}" width="12" height="24" fill="#b49a62"/><rect x="1000" y="${F + 108}" width="12" height="24" fill="#b49a62"/>
    <rect x="880" y="${F - 30}" width="100" height="90" rx="22" fill="#c8b48f"/>
    <!-- table -->
    <ellipse cx="1150" cy="${F + 190}" rx="130" ry="22" fill="#000" opacity="0.25"/>
    <rect x="1128" y="${F + 90}" width="44" height="100" fill="#cabda3"/>
    <ellipse cx="1150" cy="${F + 90}" rx="150" ry="34" fill="#e0d5bf"/>
    <ellipse cx="1150" cy="${F + 84}" rx="150" ry="34" fill="#ece3d0"/>
    <rect x="1120" y="${F + 42}" width="20" height="40" fill="#b49a62"/>
    <rect x="1170" y="${F + 56}" width="36" height="24" fill="#3a3835"/>
    <!-- plant -->
    <rect x="1460" y="${F + 10}" width="70" height="120" rx="30" fill="#d9ccb2"/>
    <path d="M1495 ${F + 10} C 1440 ${F - 120} 1430 ${F - 200} 1450 ${F - 260} M1495 ${F + 10} C 1500 ${F - 140} 1520 ${F - 220} 1560 ${F - 250} M1495 ${F + 10} C 1540 ${F - 100} 1580 ${F - 150} 1590 ${F - 170}" stroke="#52603f" stroke-width="7" fill="none"/>
    <!-- pendant -->
    <circle cx="800" cy="360" r="170" fill="url(#glow)"/>
    <line x1="800" y1="0" x2="800" y2="290" stroke="#2a2420" stroke-width="3"/>
    <circle cx="800" cy="360" r="72" fill="#f8efd6"/>
    <circle cx="800" cy="360" r="72" fill="none" stroke="#b49a62" stroke-width="3"/>`;
  return { name: 'project-maison-vireo', w: W, h: H, svg: wrap(W, H, body, defs, 0.3) };
}

/** 4. Hollow Pavilion — glass commercial pavilion */
function pavilion() {
  const W = 1600, H = 1200, G = 860;
  const defs =
    lin('sky', [[0, '#c6d1d3'], [1, '#efe9dc']]) +
    lin('gls', [[0, '#b7cacf'], [1, '#e8eee8']]) +
    lin('water', [[0, '#c9d3d1'], [1, '#8a9a9a']]) +
    lin('warm', [[0, '#ffe7b4', 0.9], [1, '#ffe7b4', 0.1]]);
  let cols = '';
  const cx = Array.from({ length: 9 }, (_, i) => 200 + i * 150);
  cx.forEach((x) => (cols += `<rect x="${x - 6}" y="394" width="12" height="${G - 394}" fill="#1f1e1d"/>`));
  let panes = '';
  for (let i = 0; i < cx.length - 1; i++) {
    const x = cx[i] + 6, w = 138;
    panes += rect(x, 394, w, G - 394, 'url(#gls)');
    panes += rect(x, 394, w, 70, 'url(#warm)', 'opacity="0.5"');
    panes += `<polygon points="${x + 10},394 ${x + 60},394 ${x + 20},${G} ${x - 30 > x ? x : x},${G}" fill="#fff" opacity="0.2"/>`;
  }
  const building = `
    <g id="pav">
      ${rect(160, 800, 1280, 60, '#2b2927')}
      ${panes}
      <!-- interior -->
      ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<circle cx="${275 + i * 150}" cy="470" r="14" fill="#fff3cf"/><line x1="${275 + i * 150}" y1="394" x2="${275 + i * 150}" y2="456" stroke="#2a2420" stroke-width="2"/>`).join('')}
      ${rect(270, 690, 300, 110, '#8b6a4a', 'opacity="0.55"')}
      ${rect(640, 640, 12, 160, '#2a2420', 'opacity="0.5"')}
      ${rect(760, 720, 220, 80, '#e0d4bb', 'opacity="0.8"')}
      ${rect(1060, 600, 250, 200, '#b49a62', 'opacity="0.28"')}
      ${cols}
      ${rect(160, 360, 1280, 34, '#262524')}
      ${rect(460, 214, 680, 146, '#e8e1d2')}
      ${Array.from({ length: 36 }, (_, i) => rect(468 + i * 19, 214, 3, 146, '#bdb29b')).join('')}
      ${rect(440, 200, 720, 16, '#262524')}
    </g>`;
  const body = `
    ${rect(0, 0, W, G, 'url(#sky)')}
    ${hills(G - 80, 80, '#a6b4a6', 0.7, W, 4, 'filter="url(#blur6)"')}
    <g filter="url(#blur14)" opacity="0.85">
      <circle cx="120" cy="620" r="150" fill="#8b9a83"/><circle cx="260" cy="700" r="130" fill="#7a8a74"/>
      <circle cx="1480" cy="600" r="160" fill="#8b9a83"/><circle cx="1340" cy="700" r="120" fill="#7a8a74"/>
    </g>
    ${rect(0, G, W, H - G, 'url(#water)')}
    <g clip-path="url(#wclip)" filter="url(#blur6)" opacity="0.4"><use href="#pav" transform="translate(0 ${G * 2}) scale(1 -1)"/></g>
    <clipPath id="wclip"><rect x="0" y="${G}" width="${W}" height="${H - G}"/></clipPath>
    ${Array.from({ length: 9 }, (_, i) => `<line x1="${R(0, 400)}" y1="${G + 40 + i * 36}" x2="${R(1000, W)}" y2="${G + 40 + i * 36}" stroke="#fff" stroke-width="1.5" opacity="0.2"/>`).join('')}
    ${building}
    <!-- stepping stones -->
    ${[0, 1, 2, 3, 4].map((i) => `<rect x="${760 - i * 18}" y="${G + 70 + i * 52}" width="${100 + i * 40}" height="${18 + i * 4}" fill="#d9d0bd" opacity="0.95"/>`).join('')}`;
  return { name: 'project-hollow-pavilion', w: W, h: H, svg: wrap(W, H, body, defs, 0.22) };
}

/** 5. Terrace House — terracotta courtyard */
function courtyard() {
  const W = 1600, H = 1200;
  const defs =
    lin('sky', [[0, '#cfdfe6'], [1, '#f1e9d6']]) +
    lin('back', [[0, '#dcb08a'], [1, '#c98f6a']]) +
    lin('floor', [[0, '#cbb99a'], [1, '#a99677']]) +
    lin('shaft', [[0, '#fff1cf', 0.5], [1, '#fff1cf', 0]], 0, 0, 1, 1);
  let tiles = '';
  for (let i = -8; i <= 8; i++) tiles += `<line x1="${800 + i * 90}" y1="880" x2="${800 + i * 280}" y2="${H}" stroke="#8c7a5c" stroke-width="2" opacity="0.45"/>`;
  for (let j = 0; j < 6; j++) tiles += `<line x1="0" y1="${880 + j * j * 14 + j * 22}" x2="${W}" y2="${880 + j * j * 14 + j * 22}" stroke="#8c7a5c" stroke-width="2" opacity="0.4"/>`;
  const arches = Array.from({ length: 5 }, (_, i) => {
    const cx = 480 + i * 160, w = 110;
    return `<path d="M${cx - w / 2} 880 V610 A${w / 2} ${w / 2} 0 0 1 ${cx + w / 2} 610 V880 Z" fill="#33261f"/>
            <path d="M${cx - w / 2 + 10} 880 V615 A${w / 2 - 10} ${w / 2 - 10} 0 0 1 ${cx + w / 2 - 10} 615 V880 Z" fill="#6b4a33" opacity="0.7"/>
            ${rect(cx - 3, 780, 6, 100, '#b49a62', 'opacity="0.55"')}`;
  }).join('');
  const body = `
    ${rect(0, 0, W, 880, 'url(#sky)')}
    ${rect(360, 300, 880, 580, 'url(#back)')}
    ${rect(360, 290, 880, 18, '#ecd6b8')}
    ${[0, 1, 2, 3].map((i) => rect(450 + i * 200, 380, 110, 110, '#2e231d') + rect(458 + i * 200, 388, 94, 94, '#b49a62', 'opacity="0.25"')).join('')}
    ${arches}
    <polygon points="0,0 360,260 360,880 0,1200" fill="#b0694a"/>
    <polygon points="1600,0 1240,260 1240,880 1600,1200" fill="#9a5a3d"/>
    <polygon points="0,0 360,260 360,300 0,60" fill="#e6c9a8"/>
    <polygon points="1600,0 1240,260 1240,300 1600,60" fill="#d8b793"/>
    <polygon points="40,380 140,430 140,640 40,590" fill="#2e231d"/>
    <polygon points="1560,380 1460,430 1460,640 1560,590" fill="#2e231d"/>
    <polygon points="0,1200 360,880 1240,880 1600,1200" fill="url(#floor)"/>
    ${tiles}
    <polygon points="360,300 460,300 -60,1100 -160,1100" fill="url(#shaft)"/>
    <polygon points="360,880 1240,880 1100,1000 500,1000" fill="#3a2a1d" opacity="0.1"/>
    <!-- olive tree -->
    <ellipse cx="800" cy="1040" rx="200" ry="26" fill="#2d2118" opacity="0.28"/>
    <path d="M800 1040 C 790 900 760 780 700 660 M800 1040 C 810 900 850 760 920 640 M800 900 C 800 820 790 740 800 620" stroke="#3b2d22" stroke-width="22" fill="none" stroke-linecap="round"/>
    <g filter="url(#blur6)" opacity="0.4"><ellipse cx="800" cy="480" rx="300" ry="140" fill="#fff"/></g>
    <g>
      ${Array.from({ length: 34 }, () => `<ellipse cx="${R(560, 1040)}" cy="${R(360, 640)}" rx="${R(50, 110)}" ry="${R(22, 44)}" fill="${['#7c8566', '#8a9373', '#6a7456', '#97a07f'][Math.floor(R(0, 4))]}" opacity="0.92"/>`).join('')}
    </g>
    <rect x="740" y="1000" width="120" height="70" fill="#d9ccb2"/>`;
  return { name: 'project-terrace-house', w: W, h: H, svg: wrap(W, H, body, defs, 0.3) };
}

/** 6. Atelier Noir — arched commercial interior */
function atelier() {
  const W = 1600, H = 1200, VX = 800, VY = 560;
  const defs =
    rad('far', [[0, '#fff0c9'], [1, '#e1c68f']]) +
    lin('floor', [[0, '#7a6642', 0.9], [1, '#241d17']]) +
    rad('halo', [[0, '#ffe8ae', 0.55], [1, '#ffe8ae', 0]]);
  const k = 0.79;
  let arches = '';
  for (let i = 0; i < 10; i++) {
    const s = Math.pow(k, i);
    const w = 720 * s, bottom = VY + 470 * s, apex = VY - 520 * s, r = w, cy = apex + r;
    const fill = i === 9 ? 'url(#far)' : i % 2 === 0 ? '#2b241f' : '#463a2e';
    arches += `<path d="M${VX - w} ${bottom} V${cy} A${r} ${r} 0 0 1 ${VX + w} ${cy} V${bottom} Z" fill="${fill}" stroke="#b49a62" stroke-width="${Math.max(1.5, 4 * s)}" stroke-opacity="0.85"/>`;
    if (i > 0 && i < 9)
      arches += `<path d="M${VX - w * 0.93} ${bottom} V${cy + 12 * s} A${r * 0.93} ${r * 0.93} 0 0 1 ${VX + w * 0.93} ${cy + 12 * s} V${bottom} Z" fill="none" stroke="#fff0c9" stroke-width="${Math.max(1, 2.5 * s)}" opacity="${0.12 + i * 0.06}"/>`;
  }
  const body = `
    ${rect(0, 0, W, H, '#1a1613')}
    ${arches}
    <ellipse cx="${VX}" cy="${VY + 10}" rx="260" ry="320" fill="url(#halo)"/>
    <!-- floor -->
    <polygon points="0,${H} ${VX - 380},${VY + 470 * 0.79 ** 2} ${VX + 380},${VY + 470 * 0.79 ** 2} ${W},${H}" fill="url(#floor)" opacity="0.8"/>
    ${[-3, -2, -1, 0, 1, 2, 3].map((i) => `<line x1="${VX + i * 60}" y1="${VY + 300}" x2="${VX + i * 330}" y2="${H}" stroke="#b49a62" stroke-width="1.5" opacity="0.4"/>`).join('')}
    <!-- plinths -->
    <rect x="170" y="860" width="170" height="340" fill="#e7dcc6"/><rect x="170" y="860" width="170" height="14" fill="#f6efe0"/>
    <rect x="1260" y="900" width="170" height="300" fill="#e7dcc6"/><rect x="1260" y="900" width="170" height="14" fill="#f6efe0"/>
    <circle cx="255" cy="780" r="70" fill="#b49a62"/><circle cx="255" cy="780" r="70" fill="none" stroke="#f1dfae" stroke-width="3" opacity="0.6"/>
    <path d="M1345 900 C 1300 820 1330 760 1345 700 C 1360 760 1390 820 1345 900Z" fill="#33291f"/>
    <!-- pendants -->
    ${[330, 1270].map((x) => `<line x1="${x}" y1="0" x2="${x}" y2="200" stroke="#b49a62" stroke-width="2"/><circle cx="${x}" cy="230" r="34" fill="#ffe9b3"/><circle cx="${x}" cy="230" r="110" fill="url(#halo)"/>`).join('')}`;
  return { name: 'project-atelier-noir', w: W, h: H, svg: wrap(W, H, body, defs, 0.35) };
}

/** 7. Ridge Retreat — hillside house at sunrise */
function ridge() {
  const W = 1600, H = 1200;
  const defs =
    lin('sky', [[0, '#e9d6bd'], [0.55, '#f6e6c9'], [1, '#faf0dd']]) +
    rad('sun', [[0, '#fff6dc', 1], [0.35, '#ffe9bb', 0.45], [1, '#ffe9bb', 0]]) +
    lin('glass', [[0, '#ffe3ac'], [1, '#d99556']]) +
    lin('mist', [[0, '#faf0dd', 0], [0.5, '#faf0dd', 0.85], [1, '#faf0dd', 0]]);
  const pine = (x, y, h, c) => `<polygon points="${x},${y - h} ${x + h * 0.2},${y - h * 0.55} ${x + h * 0.1},${y - h * 0.55} ${x + h * 0.26},${y - h * 0.22} ${x + h * 0.12},${y - h * 0.22} ${x + h * 0.3},${y} ${x - h * 0.3},${y} ${x - h * 0.12},${y - h * 0.22} ${x - h * 0.26},${y - h * 0.22} ${x - h * 0.1},${y - h * 0.55} ${x - h * 0.2},${y - h * 0.55}" fill="${c}"/>`;
  const body = `
    ${rect(0, 0, W, H, 'url(#sky)')}
    <circle cx="1090" cy="470" r="360" fill="url(#sun)"/>
    <circle cx="1090" cy="470" r="76" fill="#fffaf0"/>
    ${hills(520, 150, '#cdbfae', 0.9, W, 1)}
    ${rect(0, 560, W, 90, 'url(#mist)')}
    ${hills(640, 140, '#b0a592', 0.95, W, 2.5)}
    ${rect(0, 690, W, 90, 'url(#mist)')}
    ${hills(760, 120, '#8f917c', 1, W, 4)}
    ${rect(0, 800, W, 80, 'url(#mist)', 'opacity="0.7"')}
    <path d="M0 860 C 300 830 520 790 700 800 L 1200 820 C 1400 830 1500 860 1600 870 L1600 1200 L0 1200 Z" fill="#5f6a54"/>
    <!-- house -->
    <g>
      ${rect(430, 700, 600, 100, '#2a2826')}
      ${rect(460, 722, 420, 78, 'url(#glass)')}
      ${[600, 740].map((x) => rect(x, 722, 8, 78, '#1a1918')).join('')}
      ${rect(420, 684, 640, 16, '#ece3d1')}
      ${rect(820, 580, 330, 104, '#8b6a4a')}
      ${Array.from({ length: 22 }, (_, i) => rect(826 + i * 15, 580, 3, 104, '#5e442d')).join('')}
      ${rect(800, 566, 370, 14, '#ece3d1')}
      ${rect(1030, 750, 12, 100, '#1a1918')}
      ${rect(1130, 700, 12, 150, '#1a1918')}
      ${rect(430, 800, 14, 60, '#1a1918')}
      ${rect(1030, 700, 150, 12, '#2a2826')}
    </g>
    ${[120, 240, 330, 1300, 1420, 1520, 1190].map((x, i) => pine(x, 1000 - (i % 3) * 30, 340 - (i % 3) * 50, '#2d3528')).join('')}
    ${[60, 190, 1360, 1480, 1580].map((x, i) => pine(x, 1160, 440 - i * 25, '#1d231a')).join('')}`;
  return { name: 'project-ridge-retreat', w: W, h: H, svg: wrap(W, H, body, defs, 0.22) };
}

/** 8. Studio detail — light, plaster, steps (portrait) */
function studio() {
  const W = 1200, H = 1500;
  const defs =
    lin('wall', [[0, '#dccdb2'], [1, '#c9b693']]) +
    lin('view', [[0, '#fbf1d9'], [1, '#d8c39b']]) +
    lin('floor', [[0, '#b9a37f'], [1, '#9c8662']]) +
    lin('beam', [[0, '#fff3d4', 0.55], [1, '#fff3d4', 0.05]]);
  const arch = (cx, w, top, bottom, fill, extra = '') => {
    const r = w / 2;
    return `<path d="M${cx - r} ${bottom} V${top + r} A${r} ${r} 0 0 1 ${cx + r} ${top + r} V${bottom} Z" fill="${fill}" ${extra}/>`;
  };
  const body = `
    ${rect(0, 0, W, H, 'url(#wall)')}
    ${arch(560, 640, 150, 1100, '#b8a37e')}
    ${arch(560, 580, 190, 1100, '#cdb995')}
    ${arch(560, 500, 230, 1100, 'url(#view)')}
    ${rect(556, 480, 8, 620, '#2f2a26', 'opacity="0.75"')}
    ${rect(310, 700, 500, 8, '#2f2a26', 'opacity="0.75"')}
    ${rect(0, 1100, W, 400, 'url(#floor)')}
    <polygon points="310,1100 810,1100 1080,1500 380,1500" fill="url(#beam)"/>
    <polygon points="140,1100 310,1100 170,1500 0,1500" fill="#000" opacity="0.07"/>
    <!-- steps -->
    ${[0, 1, 2].map((i) => rect(760 + i * 120, 1280 - i * 90, 440 - i * 120, 90 + i * 0, '#e5d9c0') + rect(760 + i * 120, 1280 - i * 90, 440 - i * 120, 10, '#f5eddb')).join('')}
    <ellipse cx="320" cy="1250" rx="110" ry="14" fill="#000" opacity="0.18"/>
    <path d="M270 1250 C 220 1170 240 1110 290 1060 L350 1060 C 400 1110 420 1170 370 1250 Z" fill="#b49a62"/>
    <path d="M320 1060 C 300 960 280 900 250 850 M320 1060 C 330 950 360 890 400 830" stroke="#4f5a3f" stroke-width="5" fill="none"/>
    ${rect(80, 140, 3, 940, '#b49a62', 'opacity="0.55"')}`;
  return { name: 'studio-detail', w: W, h: H, svg: wrap(W, H, body, defs, 0.3) };
}

/** 9. Drawing — elevation on paper */
function drawing() {
  const W = 1600, H = 1200;
  const defs = '';
  let grid = '';
  for (let x = 0; x <= W; x += 40) grid += `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="#cfc3aa" stroke-width="${x % 200 === 0 ? 1.4 : 0.6}" opacity="0.55"/>`;
  for (let y = 0; y <= H; y += 40) grid += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#cfc3aa" stroke-width="${y % 200 === 0 ? 1.4 : 0.6}" opacity="0.55"/>`;
  const ink = '#26231f';
  const hatch = (x, y, w, h, gap = 10) => {
    let s = '';
    for (let i = -h; i < w; i += gap) s += `<line x1="${x + Math.max(i, 0)}" y1="${y + Math.max(-i, 0)}" x2="${x + Math.min(i + h, w)}" y2="${y + Math.min(h, h - (i + h - w > 0 ? i + h - w : 0))}" stroke="${ink}" stroke-width="0.8" opacity="0.5"/>`;
    return s;
  };
  const dim = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#b49a62" stroke-width="2"/>
    <circle cx="${x1}" cy="${y1}" r="5" fill="#b49a62"/><circle cx="${x2}" cy="${y2}" r="5" fill="#b49a62"/>`;
  const body = `
    ${rect(0, 0, W, H, '#f3ede0')}
    ${grid}
    <g fill="none" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round">
      <line x1="100" y1="900" x2="1500" y2="900" stroke-width="4"/>
      <rect x="260" y="640" width="760" height="260" fill="#f3ede0"/>
      <rect x="380" y="440" width="640" height="200" fill="#f3ede0"/>
      <rect x="1020" y="520" width="220" height="380" fill="#f3ede0"/>
      <rect x="240" y="624" width="800" height="16" fill="${ink}"/>
      <rect x="360" y="424" width="680" height="16" fill="${ink}"/>
      <rect x="1000" y="504" width="260" height="16" fill="${ink}"/>
      <rect x="320" y="700" width="420" height="160"/>
      <line x1="530" y1="700" x2="530" y2="860"/><line x1="640" y1="700" x2="640" y2="860"/>
      <rect x="800" y="690" width="90" height="210"/>
      <rect x="440" y="490" width="200" height="90"/>
      <line x1="540" y1="490" x2="540" y2="580"/>
      <path d="M1060 900 V700 A60 60 0 0 1 1180 700 V900" />
    </g>
    ${hatch(660, 440, 360, 200, 12)}
    ${hatch(1020, 520, 220, 380, 14)}
    ${hatch(320, 700, 420, 160, 18)}
    <!-- ground hatching -->
    ${Array.from({ length: 70 }, (_, i) => `<line x1="${110 + i * 20}" y1="900" x2="${90 + i * 20}" y2="930" stroke="${ink}" stroke-width="1" opacity="0.5"/>`).join('')}
    <!-- dimensions -->
    ${dim(260, 980, 1020, 980)}
    ${dim(1340, 440, 1340, 900)}
    ${dim(380, 380, 1040, 380)}
    <line x1="260" y1="905" x2="260" y2="990" stroke="#b49a62" stroke-width="1.2"/>
    <line x1="1020" y1="905" x2="1020" y2="990" stroke="#b49a62" stroke-width="1.2"/>
    <line x1="1250" y1="440" x2="1350" y2="440" stroke="#b49a62" stroke-width="1.2"/>
    <line x1="1250" y1="900" x2="1350" y2="900" stroke="#b49a62" stroke-width="1.2"/>
    <!-- section markers -->
    <circle cx="150" cy="560" r="26" fill="none" stroke="${ink}" stroke-width="2"/><polygon points="150,534 140,520 160,520" fill="${ink}"/>
    <circle cx="1450" cy="560" r="26" fill="none" stroke="${ink}" stroke-width="2"/><polygon points="1450,534 1440,520 1460,520" fill="${ink}"/>
    <line x1="176" y1="560" x2="1424" y2="560" stroke="${ink}" stroke-width="1.2" stroke-dasharray="26 10 4 10" opacity="0.55"/>
    <!-- title block -->
    <rect x="1060" y="1040" width="440" height="110" fill="none" stroke="${ink}" stroke-width="2"/>
    <line x1="1060" y1="1095" x2="1500" y2="1095" stroke="${ink}" stroke-width="1.2"/>
    <rect x="1080" y="1062" width="150" height="10" fill="${ink}"/>
    <rect x="1080" y="1115" width="260" height="8" fill="${ink}" opacity="0.5"/>
    <rect x="1080" y="1130" width="190" height="8" fill="${ink}" opacity="0.5"/>
    <rect x="1420" y="1056" width="60" height="26" fill="#b49a62"/>`;
  return { name: 'about-drawing', w: W, h: H, svg: wrap(W, H, body, defs, 0.1) };
}

/* ---------- render ---------- */
async function render(scene) {
  const buf = Buffer.from(scene.svg);
  const widths = [800, 1600].filter((w) => w <= scene.w);
  if (scene.w < 1600) widths.push(scene.w);
  if (scene.name === 'hero') widths.push(2400);
  for (const w of widths) {
    await sharp(buf, { density: 96 })
      .resize({ width: w })
      .webp({ quality: w >= 1600 ? 74 : 72, effort: 5 })
      .toFile(path.join(OUT, `${scene.name}-${w}.webp`));
  }
  console.log('✓', scene.name);
}

async function favicons() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect width="64" height="64" rx="12" fill="#1f1e1c"/>
    <path d="M14 48 L32 14 L50 48" fill="none" stroke="#c4a96b" stroke-width="4.5" stroke-linejoin="miter"/>
    <line x1="22" y1="36" x2="42" y2="36" stroke="#f4efe6" stroke-width="3.5"/>
  </svg>`;
  fs.writeFileSync(path.join(OUT, 'favicon.svg'), svg);
  const buf = Buffer.from(svg);
  await sharp(buf).resize(180, 180).png().toFile(path.join(OUT, 'apple-touch-icon.png'));
  await sharp(buf).resize(192, 192).png().toFile(path.join(OUT, 'icon-192.png'));
  await sharp(buf).resize(512, 512).png().toFile(path.join(OUT, 'icon-512.png'));
  await sharp(buf).resize(32, 32).png().toFile(path.join(OUT, 'favicon-32.png'));
  // Build a PNG-in-ICO favicon.ico
  const png = await sharp(buf).resize(48, 48).png().toBuffer();
  const header = Buffer.alloc(22);
  header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(1, 4);
  header.writeUInt8(48, 6); header.writeUInt8(48, 7); header.writeUInt8(0, 8); header.writeUInt8(0, 9);
  header.writeUInt16LE(1, 10); header.writeUInt16LE(32, 12);
  header.writeUInt32LE(png.length, 14); header.writeUInt32LE(22, 18);
  fs.writeFileSync(path.join(__dirname, '..', 'favicon.ico'), Buffer.concat([header, png]));
  console.log('✓ favicons');
}

async function og() {
  const hero2400 = await sharp(Buffer.from(hero().svg)).resize({ width: 2400 }).toBuffer();
  await sharp(hero2400)
    .extract({ left: 200, top: 300, width: 2000, height: 1050 })
    .resize(1200, 630)
    .jpeg({ quality: 80, mozjpeg: true })
    .toFile(path.join(OUT, 'og-image.jpg'));
  console.log('✓ og-image');
}

(async () => {
  for (const s of [hero(), casaAlba(), maisonVireo(), pavilion(), courtyard(), atelier(), ridge(), studio(), drawing()]) await render(s);
  await favicons();
  await og();
})();
