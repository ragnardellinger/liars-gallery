// state.js — modes, scoring and the gallery's memory. Campaign walks the
// twenty-four paintings; Blitz races a 90-second clock across scenes; Daily Twin
// deals everyone the same painting; Zen removes the clock entirely.

import { SCENES, BOSS, hashSeed } from "./scenes.js";

export const MODES = {
  campaign: { label: "Campaign", secondsPerLie: 16, hints: 3, cracksRuin: true },
  blitz: { label: "Blitz 90s", secondsPerLie: 0, hints: 2, cracksRuin: true, totalSeconds: 90 },
  daily: { label: "Daily Twin", secondsPerLie: 16, hints: 3, cracksRuin: true },
  zen: { label: "Zen", secondsPerLie: 0, hints: 9, cracksRuin: false },
};

export function dailySceneIndex(date = new Date()) {
  return hashSeed(`daily-${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`) % SCENES.length;
}
export function dailySeed(date = new Date()) {
  return hashSeed(`twin-${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`);
}

export function loadProgress() {
  try {
    const raw = localStorage.getItem("liars-gallery-progress");
    if (raw) return { stars: {}, best: 0, ...JSON.parse(raw) };
  } catch { /* private mode: the gallery simply forgets */ }
  return { stars: {}, best: 0 };
}
export function saveProgress(progress) {
  try { localStorage.setItem("liars-gallery-progress", JSON.stringify(progress)); } catch { /* forget */ }
}

// Stars reward speed, a clean frame and unused hints.
export function starRating({ secondsLeft, secondsTotal, cracks, hintsUsed }) {
  const pace = secondsTotal > 0 ? secondsLeft / secondsTotal : 0.5;
  let score = pace * 2 + (3 - cracks) * 0.45 + Math.max(0, 3 - hintsUsed) * 0.3;
  if (score >= 3.1) return 3;
  if (score >= 1.9) return 2;
  return 1;
}

export function sceneFor(mode, index) {
  if (index === "boss") return BOSS;
  if (mode === "daily") return SCENES[dailySceneIndex()];
  return SCENES[((index % SCENES.length) + SCENES.length) % SCENES.length];
}
