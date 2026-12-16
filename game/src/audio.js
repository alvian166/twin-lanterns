// Tiny WebAudio chimes, created on first user gesture. No audio files.
let ctx = null;
function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, at, dur, type = 'sine', gain = .12) {
  const a = ensure(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq;
  const t = a.currentTime + at;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + .015);
  g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t); o.stop(t + dur + .05);
}
export const sfx = {
  found(combo) { const base = 660 + Math.min(combo, 6) * 60; tone(base, 0, .22); tone(base * 1.5, .07, .3); },
  wrong() { tone(180, 0, .22, 'triangle', .10); tone(140, .08, .26, 'triangle', .09); },
  hint() { tone(990, 0, .18); tone(1320, .1, .24); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * .13, .45)); },
  click() { tone(520, 0, .08, 'triangle', .06); },
};
