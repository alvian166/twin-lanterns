// Three hand-drawn vector scenes. Each is drawn twice; `variant` 1 flips exactly
// the listed differences, so the two panels are near-identical by construction.
// Difference centres are normalised panel coordinates (0..1) used for hit-testing.

export const LEVELS = [
  {
    name: 'Harbor at Dawn', time: 150,
    diffs: [
      { x: .155, y: .205, r: .075, label: 'a cloud vanished' },
      { x: .815, y: .335, r: .065, label: 'the lighthouse stripe changed colour' },
      { x: .475, y: .565, r: .070, label: 'the sail emblem changed' },
      { x: .255, y: .640, r: .055, label: 'a cottage window went dark' },
      { x: .640, y: .180, r: .060, label: 'a bird flew away' },
      { x: .885, y: .790, r: .065, label: 'the barrel changed colour' },
      { x: .360, y: .855, r: .070, label: 'a fish jumped' },
    ],
  },
  {
    name: 'Night Market', time: 170,
    diffs: [
      { x: .855, y: .150, r: .065, label: 'the moon changed phase' },
      { x: .205, y: .330, r: .060, label: 'a lantern changed colour' },
      { x: .500, y: .285, r: .060, label: 'the banner star vanished' },
      { x: .720, y: .560, r: .060, label: 'the jars changed colour' },
      { x: .315, y: .700, r: .065, label: 'an apple pile shrank' },
      { x: .610, y: .815, r: .065, label: 'the cat opened its eyes' },
      { x: .120, y: .580, r: .055, label: 'a sign symbol changed' },
      { x: .905, y: .690, r: .060, label: 'a string bulb went out' },
    ],
  },
  {
    name: 'Temple Garden', time: 190,
    diffs: [
      { x: .500, y: .210, r: .060, label: 'the pagoda bell vanished' },
      { x: .205, y: .300, r: .070, label: 'blossom colour changed' },
      { x: .790, y: .360, r: .060, label: 'a crane flew away' },
      { x: .350, y: .590, r: .055, label: 'the stone lantern lit up' },
      { x: .640, y: .795, r: .065, label: 'a koi changed colour' },
      { x: .155, y: .800, r: .060, label: 'a stepping stone moved' },
      { x: .855, y: .640, r: .055, label: 'a bamboo leaf fell' },
      { x: .475, y: .440, r: .055, label: 'a window shade opened' },
      { x: .720, y: .880, r: .060, label: 'a lily bloomed' },
    ],
  },
];

function rr(c, x, y, w, h, r) {
  c.beginPath(); c.roundRect(x, y, w, h, r);
}
function circ(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = fill; c.fill();
}
function tri(c, x1, y1, x2, y2, x3, y3, fill) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath();
  c.fillStyle = fill; c.fill();
}
function grad(c, x, y, h, stops) {
  const g = c.createLinearGradient(x, y, x, y + h);
  for (const [o, col] of stops) g.addColorStop(o, col);
  return g;
}

// ---------- Scene 1: Harbor at Dawn ----------
function harbor(c, X, Y, W, H, v) {
  const u = (fx) => X + fx * W, w = (fy) => Y + fy * H, s = W / 560;
  c.fillStyle = grad(c, X, Y, H, [[0, '#2e4a7a'], [.45, '#e8906a'], [.62, '#f7c873']]);
  c.fillRect(X, Y, W, H * .66);
  circ(c, u(.52), w(.60), 34 * s, '#ffe9a8'); circ(c, u(.52), w(.60), 46 * s, 'rgba(255,210,130,.35)');
  // clouds (diff 0: left cloud missing in variant)
  const cloud = (cx, cy, sc, col) => {
    c.fillStyle = col;
    for (const [dx, dy, r] of [[0, 0, 26], [30, 4, 20], [-30, 6, 18], [8, -12, 20]]) {
      c.beginPath(); c.arc(u(cx) + dx * s * sc, w(cy) + dy * s * sc, r * s * sc, 0, 7); c.fill();
    }
  };
  if (!v) cloud(.155, .205, 1, 'rgba(255,235,220,.92)');
  cloud(.78, .14, .8, 'rgba(255,225,205,.85)');
  cloud(.38, .10, .65, 'rgba(255,240,225,.8)');
  // birds (diff 4)
  c.strokeStyle = '#26324e'; c.lineWidth = 2.4 * s; c.lineCap = 'round';
  const bird = (bx, by, bs) => {
    c.beginPath();
    c.moveTo(u(bx) - 11 * s * bs, w(by)); c.quadraticCurveTo(u(bx) - 4 * s * bs, w(by) - 7 * s * bs, u(bx), w(by));
    c.quadraticCurveTo(u(bx) + 4 * s * bs, w(by) - 7 * s * bs, u(bx) + 11 * s * bs, w(by)); c.stroke();
  };
  bird(.60, .24, 1); bird(.68, .30, .8); if (!v) bird(.64, .18, 1.1);
  // mountains
  tri(c, X, w(.66), u(.30), w(.34), u(.58), w(.66), '#4a5d8a');
  tri(c, u(.42), w(.66), u(.72), w(.40), W + X, w(.66), '#3c4e78');
  tri(c, u(.255), w(.42), u(.30), w(.34), u(.345), w(.42), '#eef2fb');
  // sea
  c.fillStyle = grad(c, X, w(.66), H * .34, [[0, '#f2a65e'], [.25, '#3f6d9e'], [1, '#274a73']]);
  c.fillRect(X, w(.66), W, H * .34);
  c.strokeStyle = 'rgba(255,230,180,.55)'; c.lineWidth = 2 * s;
  for (let i = 0; i < 26; i++) {
    const yy = w(.685 + (i % 9) * .034), xx = u(.04 + ((i * 37) % 88) / 100);
    c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx + (18 + (i % 4) * 9) * s, yy); c.stroke();
  }
  // cottages left (diff 3: window dark)
  const cottage = (cx, base, col, roof, lit) => {
    c.fillStyle = col; c.fillRect(u(cx), w(base - .13), 62 * s, H * .13);
    tri(c, u(cx) - 7 * s, w(base - .13), u(cx) + 31 * s, w(base - .215), u(cx) + 69 * s, w(base - .13), roof);
    c.fillStyle = lit ? '#ffd968' : '#33415e';
    c.fillRect(u(cx) + 10 * s, w(base - .095), 15 * s, 17 * s);
    c.fillRect(u(cx) + 38 * s, w(base - .095), 15 * s, 17 * s);
    c.fillStyle = '#5a3d2b'; c.fillRect(u(cx) + 25 * s, w(base - .055), 13 * s, H * .055);
  };
  cottage(.055, .72, '#f3e2c7', '#a84a3c', true);
  cottage(.205, .725, '#e8d3ae', '#7a4a63', !v);
  cottage(.335, .715, '#f6ead2', '#3f6d6a', true);
  // lighthouse right (diff 1: stripe colour)
  const lx = u(.815);
  tri(c, lx - 52 * s, w(.72), lx, w(.60), lx + 58 * s, w(.72), '#5d6b8a');
  c.fillStyle = '#f7f2e4';
  c.beginPath(); c.moveTo(lx - 19 * s, w(.66)); c.lineTo(lx - 13 * s, w(.34)); c.lineTo(lx + 13 * s, w(.34)); c.lineTo(lx + 19 * s, w(.66)); c.closePath(); c.fill();
  c.fillStyle = v ? '#2e7d8c' : '#c8433c';
  c.beginPath(); c.moveTo(lx - 16.5 * s, w(.53)); c.lineTo(lx - 14.5 * s, w(.43)); c.lineTo(lx + 14.5 * s, w(.43)); c.lineTo(lx + 16.5 * s, w(.53)); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(lx - 18.5 * s, w(.65)); c.lineTo(lx - 17 * s, w(.575)); c.lineTo(lx + 17 * s, w(.575)); c.lineTo(lx + 18.5 * s, w(.65)); c.closePath(); c.fill();
  c.fillStyle = '#33415e'; c.fillRect(lx - 15 * s, w(.30), 30 * s, H * .045);
  circ(c, lx, w(.322), 8 * s, '#ffe27a');
  tri(c, lx - 18 * s, w(.30), lx, w(.245), lx + 18 * s, w(.30), '#26324e');
  c.fillStyle = 'rgba(255,226,122,.20)';
  tri(c, lx - 8 * s, w(.322), u(.55), w(.44), u(.55), w(.55), 'rgba(255,226,122,.16)');
  // sailboat centre (diff 2: emblem)
  const bx = u(.475), by = w(.745);
  c.strokeStyle = '#5a3d2b'; c.lineWidth = 4 * s;
  c.beginPath(); c.moveTo(bx, by); c.lineTo(bx, w(.44)); c.stroke();
  tri(c, bx + 5 * s, w(.455), bx + 5 * s, by - 6 * s, bx + 62 * s, by - 6 * s, '#fdf6e3');
  tri(c, bx - 5 * s, w(.48), bx - 5 * s, by - 6 * s, bx - 48 * s, by - 6 * s, '#f3d9a4');
  if (v) { circ(c, bx + 26 * s, w(.565), 13 * s, '#2e7d8c'); circ(c, bx + 26 * s, w(.565), 6 * s, '#fdf6e3'); }
  else {
    c.fillStyle = '#c8433c'; c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rad = (i % 2 ? 6 : 14) * s;
      const px = bx + 26 * s + Math.cos(a) * rad, py = w(.565) + Math.sin(a) * rad;
      i ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.closePath(); c.fill();
  }
  c.fillStyle = '#7a4a2e';
  c.beginPath(); c.moveTo(bx - 58 * s, by); c.lineTo(bx + 66 * s, by); c.lineTo(bx + 44 * s, by + 24 * s); c.lineTo(bx - 36 * s, by + 24 * s); c.closePath(); c.fill();
  c.fillStyle = '#a86a3c'; c.fillRect(bx - 58 * s, by - 5 * s, 124 * s, 7 * s);
  // small boat right
  const sx = u(.665), sy = w(.80);
  tri(c, sx, sy - 52 * s, sx, sy, sx + 34 * s, sy, '#e8f0f7');
  c.fillStyle = '#3f6d6a';
  c.beginPath(); c.moveTo(sx - 34 * s, sy + 2 * s); c.lineTo(sx + 42 * s, sy + 2 * s); c.lineTo(sx + 28 * s, sy + 17 * s); c.lineTo(sx - 20 * s, sy + 17 * s); c.closePath(); c.fill();
  // dock + crates + barrel (diff 5)
  c.fillStyle = '#6b4a30'; c.fillRect(X, w(.905), W, H * .095);
  c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2 * s;
  for (let i = 1; i < 8; i++) { c.beginPath(); c.moveTo(u(i / 8), w(.905)); c.lineTo(u(i / 8), w(1)); c.stroke(); }
  const crate = (cx, cy, sz, col) => {
    c.fillStyle = col; c.fillRect(u(cx), w(cy), sz * s, sz * s);
    c.strokeStyle = 'rgba(90,55,25,.7)'; c.lineWidth = 2.5 * s; c.strokeRect(u(cx), w(cy), sz * s, sz * s);
    c.beginPath(); c.moveTo(u(cx), w(cy)); c.lineTo(u(cx) + sz * s, w(cy) + sz * s);
    c.moveTo(u(cx) + sz * s, w(cy)); c.lineTo(u(cx), w(cy) + sz * s); c.stroke();
  };
  crate(.06, .845, 44, '#b9834f'); crate(.145, .858, 36, '#c99a5f'); crate(.095, .80, 34, '#a8743f');
  const barrel = (cx, col) => {
    c.fillStyle = col; rr(c, u(cx), w(.755), 34 * s, 58 * s, 10 * s); c.fill();
    c.strokeStyle = 'rgba(60,35,15,.65)'; c.lineWidth = 3 * s;
    for (const fy of [.775, .805, .835]) { c.beginPath(); c.moveTo(u(cx) + 2 * s, w(fy)); c.lineTo(u(cx) + 32 * s, w(fy)); c.stroke(); }
  };
  barrel(.775, '#8a5a34'); barrel(.855, v ? '#3f7d5a' : '#b04a3c');
  // jumping fish (diff 6: only in variant)
  if (v) {
    const fx = u(.36), fy = w(.855);
    c.fillStyle = '#7fc4d8';
    c.beginPath(); c.ellipse(fx, fy, 26 * s, 11 * s, -.5, 0, 7); c.fill();
    tri(c, fx - 22 * s, fy + 8 * s, fx - 40 * s, fy - 2 * s, fx - 34 * s, fy + 18 * s, '#5aa3ba');
    circ(c, fx + 14 * s, fy - 8 * s, 3 * s, '#17324a');
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2 * s;
    for (const dx of [-16, 0, 16]) { c.beginPath(); c.arc(fx + dx * s, fy + 20 * s, 8 * s, Math.PI, 0); c.stroke(); }
  }
}

// ---------- Scene 2: Night Market ----------
function market(c, X, Y, W, H, v) {
  const u = (fx) => X + fx * W, w = (fy) => Y + fy * H, s = W / 560;
  c.fillStyle = grad(c, X, Y, H, [[0, '#191433'], [.55, '#33204f'], [1, '#4a2545']]);
  c.fillRect(X, Y, W, H);
  for (let i = 0; i < 60; i++) {
    circ(c, u(((i * 53) % 97) / 100), w(((i * 29) % 34) / 100), (i % 3 + 1) * s, 'rgba(255,244,214,.8)');
  }
  // moon (diff 0: crescent vs full)
  circ(c, u(.855), w(.15), 30 * s, '#f7ead0');
  if (v) circ(c, u(.855) + 17 * s, w(.15) - 7 * s, 25 * s, '#241a42');
  else { circ(c, u(.845), w(.14), 5 * s, '#e3d2ac'); circ(c, u(.868), w(.165), 4 * s, '#e3d2ac'); }
  // rooftops silhouette
  c.fillStyle = '#241a3e';
  c.fillRect(X, w(.30), W, H * .08);
  for (const [rx, rw] of [[.02, .2], [.3, .24], [.62, .2], [.86, .16]]) {
    tri(c, u(rx), w(.31), u(rx + rw / 2), w(.235), u(rx + rw), w(.31), '#2c2050');
  }
  // string lights (diff 7: one bulb out)
  c.strokeStyle = 'rgba(20,14,40,.9)'; c.lineWidth = 2 * s;
  for (const [y0, sag] of [[.36, .05], [.44, .045]]) {
    c.beginPath(); c.moveTo(X, w(y0));
    c.quadraticCurveTo(u(.5), w(y0 + sag * 2), X + W, w(y0)); c.stroke();
    for (let i = 0; i <= 14; i++) {
      const t = i / 14, bx = u(t), by = w(y0 + sag * 2 * 2 * t * (1 - t) * 2 * .5 + .012);
      const cols = ['#ffb84d', '#ff7a6b', '#ffd968', '#7fd8c9'];
      const out = v && y0 > .4 && i === 13;
      circ(c, bx, by, 5 * s, out ? '#4a4258' : cols[i % 4]);
      if (!out) circ(c, bx, by, 10 * s, 'rgba(255,200,110,.18)');
    }
  }
  // banner centre (diff 2: star)
  c.fillStyle = '#8c2f4d'; rr(c, u(.415), w(.235), 96 * s, 40 * s, 6 * s); c.fill();
  c.strokeStyle = '#ffd968'; c.lineWidth = 2.5 * s; rr(c, u(.415), w(.235), 96 * s, 40 * s, 6 * s); c.stroke();
  if (!v) {
    c.fillStyle = '#ffd968'; c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rad = (i % 2 ? 6 : 14) * s;
      const px = u(.5) + Math.cos(a) * rad, py = w(.285) + Math.sin(a) * rad;
      i ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.closePath(); c.fill();
  } else circ(c, u(.5), w(.285), 9 * s, '#ffd968');
  // lanterns hanging (diff 1: colour)
  const lantern = (cx, cy, col, glow) => {
    c.strokeStyle = '#191433'; c.lineWidth = 2 * s;
    c.beginPath(); c.moveTo(u(cx), w(cy - .09)); c.lineTo(u(cx), w(cy - .035)); c.stroke();
    circ(c, u(cx), w(cy), 30 * s, glow);
    c.fillStyle = col; c.beginPath(); c.ellipse(u(cx), w(cy), 21 * s, 25 * s, 0, 0, 7); c.fill();
    c.strokeStyle = 'rgba(90,30,20,.45)'; c.lineWidth = 1.6 * s;
    for (const k of [-.55, 0, .55]) {
      c.beginPath(); c.ellipse(u(cx), w(cy), Math.abs(k) * 21 * s + 2 * s, 25 * s, 0, 0, 7); c.stroke();
    }
    c.fillStyle = '#ffd968'; c.fillRect(u(cx) - 8 * s, w(cy) - 29 * s, 16 * s, 6 * s);
    c.fillRect(u(cx) - 8 * s, w(cy) + 23 * s, 16 * s, 6 * s);
    c.strokeStyle = '#ffd968'; c.beginPath(); c.moveTo(u(cx), w(cy) + 29 * s); c.lineTo(u(cx), w(cy) + 42 * s); c.stroke();
  };
  lantern(.205, .33, v ? '#3fa7a0' : '#e2543e', 'rgba(255,150,90,.20)');
  lantern(.345, .30, '#f2a03d', 'rgba(255,180,90,.20)');
  lantern(.655, .30, '#e2543e', 'rgba(255,150,90,.20)');
  lantern(.795, .33, '#f2a03d', 'rgba(255,180,90,.20)');
  // stalls
  const stall = (cx, awn, body) => {
    c.fillStyle = body; c.fillRect(u(cx), w(.62), 150 * s, H * .26);
    for (let i = 0; i < 6; i++) {
      c.fillStyle = i % 2 ? '#f7ead0' : awn;
      c.beginPath();
      c.moveTo(u(cx) - 8 * s + i * 27.6 * s, w(.62));
      c.lineTo(u(cx) + 6 * s + i * 27.6 * s, w(.525));
      c.lineTo(u(cx) + 33.6 * s + i * 27.6 * s, w(.525));
      c.lineTo(u(cx) + 19.6 * s + i * 27.6 * s, w(.62));
      c.closePath(); c.fill();
    }
    c.fillStyle = '#5a3d2b'; c.fillRect(u(cx) - 6 * s, w(.705), 162 * s, 10 * s);
  };
  stall(.045, '#c8433c', '#6e3b4d');
  stall(.385, '#2e7d8c', '#4d3a63');
  stall(.705, '#e08a2e', '#63384a');
  // sign left stall (diff 6: symbol)
  c.fillStyle = '#f7ead0'; rr(c, u(.085), w(.545), 40 * s, 40 * s, 5 * s); c.fill();
  c.strokeStyle = '#8c2f4d'; c.lineWidth = 3 * s;
  if (v) { c.beginPath(); c.moveTo(u(.10), w(.605)); c.lineTo(u(.12), w(.565)); c.lineTo(u(.14), w(.605)); c.stroke(); }
  else { c.beginPath(); c.arc(u(.12), w(.585), 11 * s, 0, 7); c.stroke(); circ(c, u(.12), w(.585), 3.5 * s, '#8c2f4d'); }
  // fruit piles left/centre (diff 4: pile shrinks)
  const pile = (cx, cy, col, n) => {
    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / 4), k = i % 4;
      circ(c, u(cx) + (k - 1.5 + row * .5) * 17 * s, w(cy) - row * 14 * s, 9.5 * s, col);
      circ(c, u(cx) + (k - 1.5 + row * .5) * 17 * s - 3 * s, w(cy) - row * 14 * s - 3 * s, 3 * s, 'rgba(255,255,255,.5)');
    }
  };
  pile(.315, .715, '#e2543e', v ? 5 : 11);
  pile(.475, .715, '#f2a03d', 11);
  pile(.565, .715, '#9bc53d', 8);
  // jars right stall (diff 3: colour)
  for (let i = 0; i < 3; i++) {
    const jx = u(.685 + i * .055);
    c.fillStyle = v ? '#7fd8c9' : '#c97fb8';
    rr(c, jx, w(.625), 24 * s, 42 * s, 7 * s); c.fill();
    c.fillStyle = '#ffd968'; c.fillRect(jx + 3 * s, w(.612), 18 * s, 8 * s);
    c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(jx + 4 * s, w(.64), 5 * s, 30 * s);
  }
  // hanging goods centre stall
  for (let i = 0; i < 4; i++) {
    const hx = u(.42 + i * .045);
    c.strokeStyle = '#191433'; c.lineWidth = 1.8 * s;
    c.beginPath(); c.moveTo(hx, w(.62)); c.lineTo(hx, w(.655)); c.stroke();
    circ(c, hx, w(.675), 10 * s, ['#ffd968', '#ff7a6b', '#7fd8c9', '#c97fb8'][i]);
  }
  // ground
  c.fillStyle = '#2c1c40'; c.fillRect(X, w(.88), W, H * .12);
  c.strokeStyle = 'rgba(255,200,140,.18)'; c.lineWidth = 2 * s;
  for (let i = 0; i < 10; i++) {
    c.beginPath(); c.ellipse(u(.06 + i * .1), w(.945), 26 * s, 7 * s, 0, 0, 7); c.stroke();
  }
  // cat centre-bottom (diff 5: eyes)
  const kx = u(.61), ky = w(.845);
  c.fillStyle = '#3a3350';
  c.beginPath(); c.ellipse(kx, ky + 16 * s, 34 * s, 20 * s, 0, 0, 7); c.fill();
  circ(c, kx - 26 * s, ky - 4 * s, 17 * s, '#3a3350');
  tri(c, kx - 40 * s, ky - 14 * s, kx - 36 * s, ky - 30 * s, kx - 27 * s, ky - 17 * s, '#3a3350');
  tri(c, kx - 24 * s, ky - 18 * s, kx - 15 * s, ky - 31 * s, kx - 12 * s, ky - 14 * s, '#3a3350');
  c.strokeStyle = '#3a3350'; c.lineWidth = 7 * s; c.lineCap = 'round';
  c.beginPath(); c.moveTo(kx + 30 * s, ky + 24 * s); c.quadraticCurveTo(kx + 56 * s, ky + 18 * s, kx + 50 * s, ky - 8 * s); c.stroke();
  if (v) { circ(c, kx - 32 * s, ky - 6 * s, 3.2 * s, '#ffd968'); circ(c, kx - 20 * s, ky - 6 * s, 3.2 * s, '#ffd968'); }
  else {
    c.strokeStyle = '#cfc4e8'; c.lineWidth = 2 * s;
    for (const dx of [-32, -20]) { c.beginPath(); c.moveTo(kx + (dx - 4) * s, ky - 6 * s); c.lineTo(kx + (dx + 4) * s, ky - 6 * s); c.stroke(); }
  }
  // baskets
  for (const bx of [.13, .86]) {
    c.fillStyle = '#a8743f';
    c.beginPath(); c.moveTo(u(bx) - 30 * s, w(.90)); c.lineTo(u(bx) + 30 * s, w(.90));
    c.lineTo(u(bx) + 22 * s, w(.965)); c.lineTo(u(bx) - 22 * s, w(.965)); c.closePath(); c.fill();
    pile(bx, .895, bx < .5 ? '#f2a03d' : '#9bc53d', 7);
  }
}

// ---------- Scene 3: Temple Garden ----------
function garden(c, X, Y, W, H, v) {
  const u = (fx) => X + fx * W, w = (fy) => Y + fy * H, s = W / 560;
  c.fillStyle = grad(c, X, Y, H, [[0, '#bfe3ee'], [.5, '#e8f3d8'], [1, '#cfe8c0']]);
  c.fillRect(X, Y, W, H);
  circ(c, u(.88), w(.12), 30 * s, '#fff3c4'); circ(c, u(.88), w(.12), 44 * s, 'rgba(255,240,180,.4)');
  // distant hills
  c.fillStyle = '#9cc49a';
  c.beginPath(); c.moveTo(X, w(.52));
  c.quadraticCurveTo(u(.25), w(.30), u(.52), w(.50));
  c.quadraticCurveTo(u(.78), w(.32), X + W, w(.50));
  c.lineTo(X + W, w(.62)); c.lineTo(X, w(.62)); c.closePath(); c.fill();
  // pagoda centre (diff 0: bell, diff 7: window shade)
  const px = u(.5);
  c.fillStyle = '#f3e6cf'; c.fillRect(px - 52 * s, w(.40), 104 * s, H * .20);
  c.fillStyle = '#e8d5b5'; c.fillRect(px - 40 * s, w(.295), 80 * s, H * .105);
  c.fillStyle = '#f3e6cf'; c.fillRect(px - 28 * s, w(.215), 56 * s, H * .08);
  const roof = (cy, half) => {
    c.fillStyle = '#44586e';
    c.beginPath();
    c.moveTo(px - half * s, w(cy));
    c.quadraticCurveTo(px, w(cy) - 26 * s, px + half * s, w(cy));
    c.quadraticCurveTo(px, w(cy) + 8 * s, px - half * s, w(cy));
    c.fill();
    c.fillStyle = '#c8433c';
    circ(c, px - half * s, w(cy) - 2 * s, 4 * s, '#c8433c');
    circ(c, px + half * s, w(cy) - 2 * s, 4 * s, '#c8433c');
  };
  roof(.405, 78); roof(.30, 62); roof(.22, 46);
  c.strokeStyle = '#8a6a3c'; c.lineWidth = 3 * s;
  c.beginPath(); c.moveTo(px, w(.185)); c.lineTo(px, w(.155)); c.stroke();
  if (!v) {
    c.fillStyle = '#e8b84b';
    c.beginPath(); c.moveTo(px - 9 * s, w(.21)); c.quadraticCurveTo(px, w(.155), px + 9 * s, w(.21)); c.closePath(); c.fill();
    circ(c, px, w(.215), 3.5 * s, '#c8433c');
  }
  // windows
  for (const [wx, wy] of [[-.032, .335], [.032, .335], [-.045, .47], [.045, .47]]) {
    c.fillStyle = '#5a4632'; c.fillRect(px + wx * W - 11 * s, w(wy), 22 * s, 30 * s);
    c.fillStyle = '#ffe9a8'; c.fillRect(px + wx * W - 8 * s, w(wy) + 3 * s, 16 * s, 24 * s);
  }
  // centre window shade (diff 7)
  c.fillStyle = '#5a4632'; c.fillRect(px - 13 * s, w(.44), 26 * s, 36 * s);
  c.fillStyle = v ? '#ffe9a8' : '#7a9a8c';
  c.fillRect(px - 10 * s, w(.44) + 3 * s, 20 * s, v ? 30 * s : 13 * s);
  if (!v) { c.fillStyle = '#5f7f70'; c.fillRect(px - 10 * s, w(.44) + 16 * s, 20 * s, 17 * s); }
  c.fillStyle = '#8c4a3c'; c.fillRect(px - 16 * s, w(.525), 32 * s, H * .075);
  circ(c, px, w(.562), 4 * s, '#ffd968');
  // cherry tree left (diff 1: blossom colour)
  c.strokeStyle = '#5a4030'; c.lineWidth = 13 * s; c.lineCap = 'round';
  c.beginPath(); c.moveTo(u(.17), w(.68)); c.quadraticCurveTo(u(.19), w(.48), u(.15), w(.36)); c.stroke();
  c.lineWidth = 7 * s;
  c.beginPath(); c.moveTo(u(.175), w(.50)); c.quadraticCurveTo(u(.26), w(.42), u(.30), w(.33)); c.stroke();
  c.beginPath(); c.moveTo(u(.165), w(.46)); c.quadraticCurveTo(u(.09), w(.40), u(.06), w(.32)); c.stroke();
  const blossom = v ? '#f6c453' : '#f4a7c3';
  const blossom2 = v ? '#e89b3c' : '#ee8fb0';
  for (const [bx, by, br] of [[.15, .27, 52], [.26, .31, 40], [.06, .33, 38], [.20, .20, 42], [.10, .22, 34]]) {
    circ(c, u(bx), w(by), br * s, blossom);
    circ(c, u(bx) - br * .35 * s, w(by) - br * .3 * s, br * .55 * s, blossom2);
  }
  for (let i = 0; i < 16; i++) {
    circ(c, u(.05 + ((i * 41) % 30) / 100), w(.42 + ((i * 23) % 30) / 100), 3.5 * s, blossom);
  }
  // bamboo right (diff 6: falling leaf)
  for (const bx of [.845, .885, .925, .96]) {
    c.strokeStyle = '#4d8a4f'; c.lineWidth = 9 * s;
    c.beginPath(); c.moveTo(u(bx), w(.72)); c.lineTo(u(bx) + 6 * s, w(.16)); c.stroke();
    c.strokeStyle = '#3c7040'; c.lineWidth = 3 * s;
    for (const fy of [.30, .44, .58]) {
      c.beginPath(); c.moveTo(u(bx) - 4 * s, w(fy)); c.lineTo(u(bx) + 8 * s, w(fy)); c.stroke();
    }
    c.fillStyle = '#6db56d';
    for (const [fy, dir] of [[.22, -1], [.36, 1], [.50, -1]]) {
      c.beginPath();
      c.ellipse(u(bx) + dir * 20 * s, w(fy), 20 * s, 6 * s, dir * .5, 0, 7); c.fill();
    }
  }
  if (v) {
    c.fillStyle = '#8fce7a';
    c.beginPath(); c.ellipse(u(.855), w(.64), 17 * s, 6 * s, .8, 0, 7); c.fill();
  }
  // crane (diff 2)
  const crane = (cx, cy, sc) => {
    c.strokeStyle = '#f7f7f2'; c.lineWidth = 6 * s * sc; c.lineCap = 'round';
    c.beginPath(); c.moveTo(u(cx) - 26 * s * sc, w(cy) + 8 * s * sc);
    c.quadraticCurveTo(u(cx) - 8 * s * sc, w(cy) - 16 * s * sc, u(cx) + 12 * s * sc, w(cy) - 4 * s * sc); c.stroke();
    c.beginPath(); c.moveTo(u(cx) + 12 * s * sc, w(cy) - 4 * s * sc);
    c.quadraticCurveTo(u(cx) + 26 * s * sc, w(cy) - 14 * s * sc, u(cx) + 34 * s * sc, w(cy) - 8 * s * sc); c.stroke();
    c.strokeStyle = '#33415e'; c.lineWidth = 3 * s * sc;
    c.beginPath(); c.moveTo(u(cx) - 26 * s * sc, w(cy) + 8 * s * sc); c.lineTo(u(cx) - 40 * s * sc, w(cy) + 14 * s * sc); c.stroke();
    circ(c, u(cx) + 34 * s * sc, w(cy) - 8 * s * sc, 3 * s * sc, '#c8433c');
  };
  crane(.70, .26, .8); if (!v) crane(.79, .36, 1);
  // lawn + path
  c.fillStyle = '#8fbf7a'; c.fillRect(X, w(.60), W, H * .14);
  c.fillStyle = '#e6d7b8';
  c.beginPath(); c.moveTo(u(.455), w(.60)); c.lineTo(u(.545), w(.60));
  c.lineTo(u(.60), w(.78)); c.lineTo(u(.40), w(.78)); c.closePath(); c.fill();
  // stone lantern (diff 3: lit)
  const lx = u(.35), ly = w(.60);
  c.fillStyle = '#9aa3a8';
  c.fillRect(lx - 6 * s, ly, 12 * s, 44 * s);
  c.fillRect(lx - 16 * s, ly + 40 * s, 32 * s, 9 * s);
  rr(c, lx - 15 * s, ly - 30 * s, 30 * s, 30 * s, 4 * s); c.fill();
  tri(c, lx - 22 * s, ly - 30 * s, lx, ly - 48 * s, lx + 22 * s, ly - 30 * s, '#7d868c');
  circ(c, lx, ly - 52 * s, 5 * s, '#7d868c');
  if (v) { circ(c, lx, ly - 15 * s, 22 * s, 'rgba(255,210,100,.45)'); }
  c.fillStyle = v ? '#ffd968' : '#5d666c';
  rr(c, lx - 8 * s, ly - 23 * s, 16 * s, 16 * s, 3 * s); c.fill();
  // pond
  c.fillStyle = grad(c, X, w(.74), H * .26, [[0, '#7fc4d8'], [1, '#3f7d9e']]);
  c.fillRect(X, w(.74), W, H * .26);
  c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2 * s;
  for (let i = 0; i < 12; i++) {
    c.beginPath();
    c.ellipse(u(.07 + ((i * 67) % 86) / 100), w(.78 + ((i * 31) % 18) / 100), 20 * s, 5 * s, 0, 0, 7);
    c.stroke();
  }
  // bridge
  c.strokeStyle = '#b04a3c'; c.lineWidth = 12 * s; c.lineCap = 'round';
  c.beginPath(); c.moveTo(u(.36), w(.80)); c.quadraticCurveTo(u(.5), w(.715), u(.64), w(.80)); c.stroke();
  c.strokeStyle = '#8c3a2e'; c.lineWidth = 4 * s;
  c.beginPath(); c.moveTo(u(.36), w(.765)); c.quadraticCurveTo(u(.5), w(.685), u(.64), w(.765)); c.stroke();
  for (const t of [.38, .44, .5, .56, .62]) {
    const yy = w(.80) - Math.sin((t - .36) / .28 * Math.PI) * H * .062;
    c.beginPath(); c.moveTo(u(t), yy); c.lineTo(u(t), yy - 20 * s); c.stroke();
  }
  // koi (diff 4: colour)
  const koi = (cx, cy, col, flip) => {
    c.fillStyle = col;
    c.beginPath(); c.ellipse(u(cx), w(cy), 26 * s, 10 * s, flip * .25, 0, 7); c.fill();
    tri(c, u(cx) - flip * 24 * s, w(cy), u(cx) - flip * 42 * s, w(cy) - 11 * s, u(cx) - flip * 42 * s, w(cy) + 11 * s, col);
    circ(c, u(cx) + flip * 16 * s, w(cy) - 3 * s, 3 * s, '#17324a');
    circ(c, u(cx) - flip * 2 * s, w(cy) + 2 * s, 6 * s, 'rgba(255,255,255,.65)');
  };
  koi(.64, .795, v ? '#f2e3c9' : '#e86a3c', 1);
  koi(.24, .90, '#f2e3c9', -1);
  koi(.82, .93, '#e86a3c', -1);
  // stepping stones (diff 5: one moved)
  c.fillStyle = '#a8b0a4';
  for (const [sx, sy, sr] of [[.10, .83, 26], [.20, .88, 22], [.30, .83, 20]]) {
    c.beginPath(); c.ellipse(u(sx), w(sy), sr * s, sr * .42 * s, 0, 0, 7); c.fill();
  }
  c.beginPath();
  c.ellipse(u(v ? .185 : .155), w(v ? .765 : .80), 24 * s, 10 * s, 0, 0, 7); c.fill();
  // lily pads + bloom (diff 8)
  for (const [lx2, ly2] of [[.66, .90], [.76, .85], [.90, .88]]) {
    c.fillStyle = '#4d9a5f';
    c.beginPath(); c.ellipse(u(lx2), w(ly2), 24 * s, 10 * s, 0, .4, 6.6); c.fill();
  }
  if (v) {
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      c.fillStyle = '#f4a7c3';
      c.beginPath();
      c.ellipse(u(.72) + Math.cos(a) * 10 * s, w(.88) + Math.sin(a) * 6 * s, 11 * s, 6 * s, a, 0, 7);
      c.fill();
    }
    circ(c, u(.72), w(.88), 6 * s, '#ffd968');
  }
  // foreground grass tufts
  c.strokeStyle = '#5d9a4f'; c.lineWidth = 2.5 * s;
  for (let i = 0; i < 22; i++) {
    const gx = u(.02 + ((i * 43) % 96) / 100), gy = w(.735);
    c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx - 4 * s, gy - 13 * s);
    c.moveTo(gx + 5 * s, gy); c.lineTo(gx + 9 * s, gy - 15 * s); c.stroke();
  }
}

const PAINTERS = [harbor, market, garden];

export function drawScene(c, level, variant, x, y, w, h) {
  c.save();
  c.beginPath(); c.roundRect(x, y, w, h, 14); c.clip();
  PAINTERS[level](c, x, y, w, h, variant);
  c.restore();
  c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 3;
  c.beginPath(); c.roundRect(x, y, w, h, 14); c.stroke();
}
