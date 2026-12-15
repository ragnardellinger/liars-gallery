// differences.js — how a painting learns to lie. Nine lie types, dealt to
// well-spaced props so every difference is fair: visible once seen, never
// buried under a neighbour, and spread across sky, middle and floor.

import { makeRng, PANEL_W, PANEL_H } from "./scenes.js";

export const LIE_TYPES = {
  vanished: { label: "Vanished", verb: "something vanished" },
  recolored: { label: "Recolored", verb: "a color was swapped" },
  resized: { label: "Resized", verb: "something grew or shrank" },
  moved: { label: "Moved", verb: "something shifted" },
  mirrored: { label: "Mirrored", verb: "a pattern flipped" },
  appeared: { label: "Appeared", verb: "something appeared from nowhere" },
  faded: { label: "Faded", verb: "the paint went pale" },
  gilded: { label: "Gilded", verb: "someone added gold leaf" },
  upended: { label: "Upended", verb: "something hangs upside down" },
};
const TYPE_CYCLE = ["vanished", "recolored", "resized", "mirrored", "moved", "appeared", "faded", "gilded", "upended"];

function clone(prop) { return { ...prop }; }

// Deal `count` lies onto a painting. Returns the right twin's prop list and
// the lie records (position, radius, type) the game marks against.
export function dealLies(painting, count, seed) {
  const rng = makeRng(seed ^ 0x9e3779b9);
  const { scene, props } = painting;
  const candidates = props
    .filter((p) => p.layer < 3 && p.s >= 0.62 && p.x > 44 && p.x < PANEL_W - 44 && p.y > 40 && p.y < PANEL_H - 40)
    .sort(() => rng() - 0.5);

  const chosen = [];
  for (const prop of candidates) {
    if (chosen.length >= count) break;
    if (chosen.some((c) => Math.hypot(c.x - prop.x, c.y - prop.y) < 92)) continue;
    chosen.push(prop);
  }
  // Relax spacing rather than ever deal fewer lies than the scene promises.
  for (const minGap of [58, 42, 0]) {
    for (const prop of candidates) {
      if (chosen.length >= count) break;
      if (chosen.includes(prop)) continue;
      if (chosen.some((c) => Math.hypot(c.x - prop.x, c.y - prop.y) < minGap)) continue;
      chosen.push(prop);
    }
  }

  const right = props.map(clone);
  const lies = [];
  chosen.forEach((prop, i) => {
    const type = TYPE_CYCLE[i % TYPE_CYCLE.length];
    const idx = props.indexOf(prop);
    const target = right[idx];
    const lie = { id: i, type, x: prop.x, y: prop.y, r: Math.max(30, 34 * prop.s), found: false };
    if (type === "vanished") {
      right[idx] = { ...target, type: "dot", s: 0.001, layer: 9 }; // painted away
    } else if (type === "recolored") {
      const others = scene.accents.filter((c) => c !== prop.color);
      target.color = others[Math.floor(rng() * others.length)];
    } else if (type === "resized") {
      target.s = prop.s * (rng() < 0.5 ? 1.42 : 0.64);
      lie.r = Math.max(32, 36 * Math.max(prop.s, target.s));
    } else if (type === "moved") {
      const dx = (rng() < 0.5 ? -1 : 1) * (26 + rng() * 14);
      target.x = Math.min(PANEL_W - 40, Math.max(40, prop.x + dx));
      lie.x = (prop.x + target.x) / 2;
      lie.r = Math.abs(dx) / 2 + 30;
    } else if (type === "mirrored") {
      target.flip = -prop.flip;
      target.pattern = !prop.pattern;
    } else if (type === "appeared") {
      // The honest twin loses it; the liar gains it. Marker sits on the prop.
      right[idx] = clone(prop);
      const leftIdx = idx;
      painting.props[leftIdx] = { ...props[leftIdx], type: "dot", s: 0.001, layer: 9 };
    } else if (type === "faded") {
      target.alpha = 0.3;
    } else if (type === "gilded") {
      target.halo = true;
    } else if (type === "upended") {
      target.upend = true;
    }
    lies.push(lie);
  });

  return { rightProps: right.filter((p) => p.s > 0.01), lies };
}

// Nearest unfound lie within its marker radius, or null for a misclick.
export function lieAt(lies, x, y) {
  let best = null, bestDist = Infinity;
  for (const lie of lies) {
    if (lie.found) continue;
    const d = Math.hypot(lie.x - x, lie.y - y);
    if (d <= lie.r && d < bestDist) { best = lie; bestDist = d; }
  }
  return best;
}
