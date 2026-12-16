// Twin Lanterns — spot the difference across three hand-drawn scenes.
// Click a difference in either panel. H = hint, P = pause, 1/2/3 = scene, R = restart.
// ?shot=play|market|garden|win stages a scene for screenshots (window.__shotReady).
import { LEVELS, drawScene } from './scenes.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const state = {
  screen: 'title', // title | play | paused | win | timeup
  level: 0, found: new Set(), score: 0, mistakes: 0, hints: 3,
  timeLeft: LEVELS[0].time, combo: 0, lastFindAt: 0,
  marks: [], // {x,y,t} sparkle animations in panel coords
  wrong: null, // {panel,x,y,t}
  hintAt: null, // {x,y,until}
  message: '', messageUntil: 0,
  unlocked: 1, best: 0,
};
try { state.best = Number(localStorage.getItem('twin-lanterns-best')) || 0; } catch { /* private mode */ }

let W = 1280, H = 720, DPR = 1;
function resize() {
  DPR = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  canvas.width = W * DPR; canvas.height = H * DPR;
}
addEventListener('resize', resize); resize();

// Layout: HUD strip on top, two panels side by side.
function layout() {
  const hudH = Math.max(74, H * .115);
  const gap = Math.max(14, W * .016);
  const pw = (W - gap * 3) / 2;
  const ph = H - hudH - gap * 1.6;
  const y = hudH + gap * .6;
  return { hudH, gap, pw, ph, y, x1: gap, x2: gap * 2 + pw };
}

function announce(m) { status.textContent = m; }
function say(m, secs = 2.4) { state.message = m; state.messageUntil = performance.now() / 1000 + secs; announce(m); }

function startLevel(i) {
  state.level = i;
  state.found = new Set();
  state.mistakes = 0; state.hints = 3; state.combo = 0;
  state.timeLeft = LEVELS[i].time;
  state.marks = []; state.wrong = null; state.hintAt = null;
  state.screen = 'play';
  say(`${LEVELS[i].name}: find ${LEVELS[i].diffs.length} differences!`, 2.6);
}
function remaining() { return LEVELS[state.level].diffs.length - state.found.size; }

function useHint() {
  if (state.screen !== 'play') return;
  if (state.hints <= 0) { say('No hints left — trust your eyes!'); return; }
  const left = LEVELS[state.level].diffs.filter((_, i) => !state.found.has(i));
  if (!left.length) return;
  const d = left[Math.floor(Math.random() * left.length)];
  state.hints--; state.score = Math.max(0, state.score - 40);
  state.hintAt = { x: d.x, y: d.y, until: performance.now() / 1000 + 1.6 };
  sfx.hint();
  say('A lantern glows near one difference…');
}

function clickPanel(panel, nx, ny) {
  if (state.screen !== 'play') return;
  const diffs = LEVELS[state.level].diffs;
  let hit = -1, bestD = 1e9;
  diffs.forEach((d, i) => {
    if (state.found.has(i)) return;
    const dist = Math.hypot(d.x - nx, (d.y - ny) * 1.25);
    if (dist < d.r && dist < bestD) { bestD = dist; hit = i; }
  });
  const now = performance.now() / 1000;
  if (hit >= 0) {
    state.found.add(hit);
    state.combo = now - state.lastFindAt < 6 ? state.combo + 1 : 0;
    state.lastFindAt = now;
    const pts = 100 + state.combo * 25;
    state.score += pts;
    state.marks.push({ x: diffs[hit].x, y: diffs[hit].y, t: now });
    sfx.found(state.combo);
    if (remaining() === 0) {
      const bonus = Math.round(state.timeLeft) * 5;
      state.score += bonus;
      state.unlocked = Math.max(state.unlocked, Math.min(3, state.level + 2));
      state.screen = 'win';
      if (state.score > state.best) {
        state.best = state.score;
        try { localStorage.setItem('twin-lanterns-best', String(state.best)); } catch { /* ignore */ }
      }
      sfx.win();
      announce(`Scene complete! Score ${state.score}.`);
    } else {
      say(`Found it — ${diffs[hit].label}! +${pts} · ${remaining()} to go`);
    }
  } else {
    state.mistakes++; state.combo = 0;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.score = Math.max(0, state.score - 25);
    state.wrong = { panel, x: nx, y: ny, t: now };
    sfx.wrong();
    say('Not there — minus 5 seconds.');
  }
}

// Buttons (drawn in HUD / overlays, hit-tested here)
let buttons = [];
function button(id, x, y, w, h, label, opts = {}) {
  buttons.push({ id, x, y, w, h });
  const r = Math.min(14, h / 2);
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = opts.fill || 'rgba(255,244,214,.14)'; ctx.fill();
  ctx.strokeStyle = opts.stroke || 'rgba(255,217,104,.75)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = opts.color || '#fff4d6';
  ctx.font = `700 ${opts.size || 19}px Georgia, serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
}

canvas.addEventListener('pointerdown', (e) => {
  const mx = e.clientX, my = e.clientY;
  for (const b of buttons) {
    if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) { press(b.id); return; }
  }
  if (state.screen === 'title') { startLevel(0); return; }
  const L = layout();
  for (const [panel, px] of [[0, L.x1], [1, L.x2]]) {
    if (mx >= px && mx <= px + L.pw && my >= L.y && my <= L.y + L.ph) {
      clickPanel(panel, (mx - px) / L.pw, (my - L.y) / L.ph);
      return;
    }
  }
});

function press(id) {
  sfx.click();
  if (id === 'hint') useHint();
  else if (id === 'pause') { if (state.screen === 'play') state.screen = 'paused'; else if (state.screen === 'paused') state.screen = 'play'; }
  else if (id === 'restart') startLevel(state.level);
  else if (id.startsWith('level')) startLevel(Number(id.slice(5)));
  else if (id === 'next') startLevel(Math.min(2, state.level + 1));
  else if (id === 'title') state.screen = 'title';
}
addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'h') useHint();
  else if (k === 'p' || k === 'escape') press('pause');
  else if (k === 'r') startLevel(state.level);
  else if (['1', '2', '3'].includes(k)) startLevel(Number(k) - 1);
  else if ((k === ' ' || k === 'enter') && state.screen !== 'play') {
    if (state.screen === 'win' && state.level < 2) startLevel(state.level + 1);
    else startLevel(state.level);
  }
});

// ---------- drawing ----------
function text(str, x, y, size, color = '#fff4d6', align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px Georgia, serif`;
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function drawHUD(L, now) {
  const g = ctx.createLinearGradient(0, 0, 0, L.hudH);
  g.addColorStop(0, '#241a42'); g.addColorStop(1, '#33204f');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, L.hudH);
  // lantern logo
  const lx = 38, ly = L.hudH / 2;
  ctx.beginPath(); ctx.arc(lx, ly, 26, 0, 7); ctx.fillStyle = 'rgba(255,180,90,.22)'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(lx, ly, 15, 19, 0, 0, 7); ctx.fillStyle = '#e2543e'; ctx.fill();
  ctx.fillStyle = '#ffd968'; ctx.fillRect(lx - 7, ly - 23, 14, 5); ctx.fillRect(lx - 7, ly + 18, 14, 5);
  text('Twin Lanterns', 74, ly - 13, 27);
  text(LEVELS[state.level].name, 76, ly + 17, 16, '#ffd968', 'left', 400);
  // remaining counter — big and unmissable
  const total = LEVELS[state.level].diffs.length;
  const cx = W / 2;
  ctx.beginPath(); ctx.roundRect(cx - 150, 10, 300, L.hudH - 20, 16);
  ctx.fillStyle = 'rgba(255,244,214,.12)'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,104,.8)'; ctx.lineWidth = 2; ctx.stroke();
  text(`${remaining()} left`, cx, ly - 12, 34, '#ffd968', 'center');
  text(`found ${state.found.size} of ${total}`, cx, ly + 15, 15, '#fff4d6', 'center', 400);
  // found pips
  for (let i = 0; i < total; i++) {
    ctx.beginPath(); ctx.arc(cx - (total - 1) * 11 + i * 22, L.hudH - 8, 4.5, 0, 7);
    ctx.fillStyle = state.found.has(i) ? '#7fd8c9' : 'rgba(255,244,214,.3)'; ctx.fill();
  }
  // timer + score
  const t = Math.max(0, Math.ceil(state.timeLeft));
  const mm = Math.floor(t / 60), ss = String(t % 60).padStart(2, '0');
  text(`⏱ ${mm}:${ss}`, W - 330, ly - 13, 26, t <= 20 && state.screen === 'play' ? '#ff8a7a' : '#fff4d6', 'right');
  text(`Score ${state.score}`, W - 330, ly + 18, 17, '#ffd968', 'right', 400);
  const bw = 104, bh = Math.min(42, L.hudH - 26), by = (L.hudH - bh) / 2;
  button('hint', W - 312, by, bw, bh, `💡 Hint ×${state.hints}`, { size: 17 });
  button('pause', W - 196, by, 84, bh, state.screen === 'paused' ? '▶ Play' : '⏸ Pause', { size: 17 });
  button('restart', W - 100, by, 84, bh, '↺ Again', { size: 17 });
  // message toast
  if (now < state.messageUntil && state.message) {
    ctx.font = '600 20px Georgia, serif';
    const tw = ctx.measureText(state.message).width + 44;
    ctx.beginPath(); ctx.roundRect(W / 2 - tw / 2, L.hudH + 8, tw, 40, 20);
    ctx.fillStyle = 'rgba(23,18,38,.88)'; ctx.fill();
    ctx.strokeStyle = 'rgba(127,216,201,.8)'; ctx.lineWidth = 2; ctx.stroke();
    text(state.message, W / 2, L.hudH + 29, 20, '#d9fff4', 'center', 600);
  }
}

function drawMarkers(L, now) {
  for (const px of [L.x1, L.x2]) {
    for (const i of state.found) {
      const d = LEVELS[state.level].diffs[i];
      const x = px + d.x * L.pw, y = L.y + d.y * L.ph;
      const pulse = 1 + Math.sin(now * 3 + i) * .05;
      ctx.beginPath(); ctx.arc(x, y, d.r * L.pw * .92 * pulse, 0, 7);
      ctx.strokeStyle = '#ffd968'; ctx.lineWidth = 5; ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, d.r * L.pw * .92 * pulse + 6, 0, 7);
      ctx.strokeStyle = 'rgba(255,217,104,.45)'; ctx.lineWidth = 3; ctx.stroke();
      // check badge
      ctx.beginPath(); ctx.arc(x + d.r * L.pw * .65, y - d.r * L.pw * .65, 13, 0, 7);
      ctx.fillStyle = '#2e9e7b'; ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + d.r * L.pw * .65 - 6, y - d.r * L.pw * .65);
      ctx.lineTo(x + d.r * L.pw * .65 - 1, y - d.r * L.pw * .65 + 5);
      ctx.lineTo(x + d.r * L.pw * .65 + 7, y - d.r * L.pw * .65 - 5);
      ctx.stroke();
    }
  }
  // sparkles on recent finds
  for (const m of state.marks) {
    const age = now - m.t; if (age > 1.1) continue;
    for (const px of [L.x1, L.x2]) {
      const x = px + m.x * L.pw, y = L.y + m.y * L.ph;
      for (let i = 0; i < 10; i++) {
        const a = i / 10 * Math.PI * 2 + age * 2;
        const r = 14 + age * 52;
        ctx.beginPath();
        ctx.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, 4 * (1 - age), 0, 7);
        ctx.fillStyle = `rgba(255,217,104,${1 - age})`; ctx.fill();
      }
    }
  }
  state.marks = state.marks.filter((m) => now - m.t <= 1.1);
  // wrong-click X
  if (state.wrong && now - state.wrong.t < .7) {
    const px = state.wrong.panel ? L.x2 : L.x1;
    const x = px + state.wrong.x * L.pw, y = L.y + state.wrong.y * L.ph;
    const r = 17 + Math.sin((now - state.wrong.t) * 22) * 3;
    ctx.strokeStyle = '#ff5a4d'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - r, y - r); ctx.lineTo(x + r, y + r);
    ctx.moveTo(x + r, y - r); ctx.lineTo(x - r, y + r);
    ctx.stroke();
  }
  // hint glow
  if (state.hintAt && now < state.hintAt.until) {
    for (const px of [L.x1, L.x2]) {
      const x = px + state.hintAt.x * L.pw, y = L.y + state.hintAt.y * L.ph;
      const r = 46 + Math.sin(now * 7) * 10;
      const g = ctx.createRadialGradient(x, y, 4, x, y, r + 26);
      g.addColorStop(0, 'rgba(255,230,150,.75)'); g.addColorStop(1, 'rgba(255,230,150,0)');
      ctx.beginPath(); ctx.arc(x, y, r + 26, 0, 7); ctx.fillStyle = g; ctx.fill();
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7);
      ctx.strokeStyle = 'rgba(255,217,104,.95)'; ctx.lineWidth = 3;
      ctx.setLineDash([8, 7]); ctx.stroke(); ctx.setLineDash([]);
    }
  }
}

function overlay(title, lines, btns) {
  ctx.fillStyle = 'rgba(18,12,34,.72)'; ctx.fillRect(0, 0, W, H);
  const bw = Math.min(640, W * .8), bh = 300 + btns.length * 8;
  const bx = W / 2 - bw / 2, by = H / 2 - bh / 2;
  ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 24);
  ctx.fillStyle = '#2a1e4a'; ctx.fill();
  ctx.strokeStyle = '#ffd968'; ctx.lineWidth = 3; ctx.stroke();
  text(title, W / 2, by + 58, 42, '#ffd968', 'center');
  lines.forEach((ln, i) => text(ln, W / 2, by + 112 + i * 32, 20, '#fff4d6', 'center', 400));
  btns.forEach((b, i) => {
    button(b.id, W / 2 - 150, by + bh - 78 - (btns.length - 1 - i) * 0, 300, 54, b.label,
      { fill: '#e2543e', stroke: '#ffb84d', size: 21 });
    if (btns.length > 1 && i === 0) { /* second button placed by caller offset below */ }
  });
  return { bx, by, bw, bh };
}

function draw(now) {
  buttons = [];
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#1d1533'); bg.addColorStop(1, '#2c1c40');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  const L = layout();
  drawScene(ctx, state.level, 0, L.x1, L.y, L.pw, L.ph);
  drawScene(ctx, state.level, 1, L.x2, L.y, L.pw, L.ph);
  drawMarkers(L, now);
  drawHUD(L, now);

  if (state.screen === 'title') {
    ctx.fillStyle = 'rgba(18,12,34,.55)'; ctx.fillRect(0, L.hudH, W, H - L.hudH);
    text('🏮 Twin Lanterns 🏮', W / 2, H * .34, 64, '#ffd968', 'center');
    text('Two pictures. A handful of sneaky differences.', W / 2, H * .34 + 58, 26, '#fff4d6', 'center', 400);
    text('Click a difference in either picture · H hint · P pause · wrong click −5s', W / 2, H * .34 + 98, 20, '#d9cfee', 'center', 400);
    LEVELS.forEach((lv, i) => {
      button(`level${i}`, W / 2 - 330 + i * 230, H * .34 + 140, 210, 58,
        `${i + 1}. ${lv.name}`, { fill: i === 0 ? '#e2543e' : 'rgba(255,244,214,.14)', size: 19 });
    });
    if (state.best) text(`Best score ${state.best}`, W / 2, H * .34 + 240, 19, '#ffd968', 'center', 400);
  } else if (state.screen === 'paused') {
    overlay('⏸ Paused', ['The lanterns wait for you.'], [{ id: 'pause', label: '▶ Keep hunting' }]);
  } else if (state.screen === 'win') {
    const last = state.level === 2;
    overlay(last ? '🏆 Master of Twin Lanterns!' : '🎉 Scene complete!',
      [`Every difference found in ${LEVELS[state.level].name}.`,
       `Score ${state.score} · mistakes ${state.mistakes} · best ${state.best}`],
      [{ id: last ? 'level0' : 'next', label: last ? '↺ Play from Harbor' : `▶ Next: ${LEVELS[state.level + 1].name}` }]);
  } else if (state.screen === 'timeup') {
    overlay('⏰ Time up!',
      [`${remaining()} difference${remaining() === 1 ? '' : 's'} stayed hidden in ${LEVELS[state.level].name}.`,
       `Score ${state.score}`],
      [{ id: 'restart', label: '↺ Try this scene again' }]);
  }
}

// ---------- loop / screenshots ----------
if (shot) {
  // Stage a real mid-game moment: some found (markers), several still unfound.
  const stage = { play: [0, 3], market: [1, 4], garden: [2, 4], win: [2, 9] }[shot] || [0, 3];
  state.level = stage[0];
  state.found = new Set(Array.from({ length: stage[1] }, (_, i) => i));
  state.score = stage[1] * 125;
  state.timeLeft = LEVELS[state.level].time - 47;
  state.hints = 2;
  state.screen = shot === 'win' ? 'win' : 'play';
  if (shot === 'win') state.best = state.score;
  state.message = shot === 'win' ? '' : `Found it! ${remaining()} to go`;
  state.messageUntil = 1e12;
  let painted = 0;
  const paint = () => {
    draw(performance.now() / 1000);
    if (++painted < 3) requestAnimationFrame(paint);
    else window.__shotReady = true;
  };
  requestAnimationFrame(paint);
} else {
  let last = performance.now();
  const frame = (nowMs) => {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, (nowMs - last) / 1000); last = nowMs;
    if (state.screen === 'play') {
      state.timeLeft -= dt;
      if (state.timeLeft <= 0) { state.timeLeft = 0; state.screen = 'timeup'; sfx.wrong(); announce('Time up.'); }
    }
    draw(nowMs / 1000);
  };
  announce('Twin Lanterns. Choose a scene to start.');
  requestAnimationFrame(frame);
}
