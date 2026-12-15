// audio.js — tiny synthesized gallery sounds. No files, no network: a soft
// chime for a find (rising with the streak), a dull crack for a misclick,
// a harp arpeggio when a painting is fully honest again.

let ctx = null;
function audio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = "sine", gain = 0.16) {
  const ac = audio(); if (!ac) return;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, ac.currentTime + at);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(ac.currentTime + at); osc.stop(ac.currentTime + at + dur + 0.02);
}

export const sounds = {
  found(streak) {
    const base = 523 * Math.pow(1.059, Math.min(streak, 10));
    tone(base, 0, 0.35, "sine", 0.18);
    tone(base * 1.5, 0.07, 0.4, "sine", 0.14);
    tone(base * 2, 0.14, 0.5, "triangle", 0.1);
  },
  misclick() {
    tone(140, 0, 0.22, "sawtooth", 0.1);
    tone(92, 0.03, 0.3, "square", 0.06);
  },
  hint() { tone(880, 0, 0.3, "triangle", 0.12); tone(1174, 0.1, 0.4, "triangle", 0.1); },
  complete() {
    [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.11, 0.7, "triangle", 0.15));
  },
  ruined() { [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.16, 0.6, "sine", 0.14)); },
  tick() { tone(1568, 0, 0.08, "sine", 0.05); },
};
