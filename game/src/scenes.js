// scenes.js — the twenty-four paintings in four wings of the gallery, plus the boss canvas.
// Each scene is a palette, a backdrop kind and a cast of props. Props are
// placed by a seeded generator, so a scene is identical on every visit and
// the Daily Twin can deal the same painting to everyone on the same day.

export const PANEL_W = 560;
export const PANEL_H = 430;

// Four wings of six. Campaign lies sum to 288; the boss adds 24, for 312.
export const SCENES = [
  { name: "Harbor Dawn", lies: 8, backdrop: "sea", ground: 0.72,
    sky: ["#2b4a7a", "#e88a5a", "#ffd97a"], far: "#3a5a86", mid: "#274a6e", floor: "#1d4e63",
    accents: ["#ff6b5e", "#ffd97a", "#7ae0d4", "#f6ead2", "#ff9ecb"],
    skyProps: ["cloud", "bird", "cloud", "bird"], midProps: ["house", "lamp", "tree"],
    floorProps: ["boat", "wave", "fish", "boat", "shell", "wave"] },
  { name: "Night Market", lies: 9, backdrop: "city", ground: 0.78,
    sky: ["#1b1440", "#4a2566", "#8a3a6e"], far: "#2b1d47", mid: "#3a2560", floor: "#241739",
    accents: ["#ffb84c", "#ff5d8a", "#62d8f2", "#5fe3a1", "#ffd97a"],
    skyProps: ["star", "lantern", "star", "moon"], midProps: ["house", "lantern", "sign"],
    floorProps: ["cat", "umbrella", "lantern", "bottle", "flower", "cat"] },
  { name: "Mushroom Hollow", lies: 9, backdrop: "forest", ground: 0.74,
    sky: ["#123a2e", "#2e7a5a", "#b8e6a0"], far: "#1d5a42", mid: "#174a36", floor: "#123c2a",
    accents: ["#ff6b5e", "#ffd97a", "#ff9ecb", "#7ae0d4", "#f6ead2"],
    skyProps: ["star", "bird", "cloud"], midProps: ["pine", "tree", "mushroom"],
    floorProps: ["mushroom", "flower", "cat", "mushroom", "flower", "lantern"] },
  { name: "Observatory Hill", lies: 10, backdrop: "hills", ground: 0.76,
    sky: ["#0d1030", "#2b2a66", "#5a4a9e"], far: "#232050", mid: "#1a1840", floor: "#141233",
    accents: ["#ffd97a", "#62d8f2", "#ff9ecb", "#f6ead2", "#5fe3a1"],
    skyProps: ["star", "planet", "star", "moon", "star"], midProps: ["house", "pine", "lamp"],
    floorProps: ["tree", "cat", "flower", "gear", "lantern", "mushroom"] },
  { name: "Coral Court", lies: 10, backdrop: "reef", ground: 0.82,
    sky: ["#0a3a5e", "#147a9e", "#5ac8d8"], far: "#0e5a7a", mid: "#0a4a68", floor: "#083a52",
    accents: ["#ff8a5e", "#ff5d8a", "#ffd97a", "#7ae0d4", "#c89eff"],
    skyProps: ["fish", "wave", "fish", "shell"], midProps: ["coral", "fish", "coral"],
    floorProps: ["coral", "shell", "fish", "star", "coral", "shell"] },
  { name: "Desert Caravan", lies: 11, backdrop: "dunes", ground: 0.7,
    sky: ["#7a3a2e", "#e88a4c", "#ffd97a"], far: "#b86a3e", mid: "#9e5630", floor: "#c47e44",
    accents: ["#2e7a5a", "#ff5d6c", "#62d8f2", "#f6ead2", "#8a4fd0"],
    skyProps: ["sun", "bird", "cloud"], midProps: ["cactus", "tent", "cactus"],
    floorProps: ["lantern", "cat", "bottle", "flower", "tent", "key"] },
  { name: "Snowy Village", lies: 11, backdrop: "snow", ground: 0.74,
    sky: ["#2b3a66", "#7a9ec8", "#d8ecfa"], far: "#5a7aa8", mid: "#42608e", floor: "#e8f2fa",
    accents: ["#ff6b5e", "#ffb84c", "#2e7a5a", "#ff9ecb", "#ffd97a"],
    skyProps: ["star", "cloud", "moon", "bird"], midProps: ["house", "pine", "lamp"],
    floorProps: ["snowman", "pine", "cat", "lantern", "snowman", "flower"] },
  { name: "Library of Owls", lies: 12, backdrop: "shelves", ground: 0.8,
    sky: ["#3a2415", "#5e3a1e", "#8a5a2e"], far: "#4a2e18", mid: "#3c2412", floor: "#2e1a0c",
    accents: ["#c83a4a", "#2e7a8a", "#e8b64c", "#5a8a3a", "#8a4fd0"],
    skyProps: ["book", "lantern", "book", "star"], midProps: ["book", "cat", "book"],
    floorProps: ["book", "lamp", "cat", "key", "bottle", "gear"] },
  { name: "Bakery Street", lies: 12, backdrop: "city", ground: 0.78,
    sky: ["#5a8ac8", "#a8d0f0", "#ffe8c8"], far: "#7a9ec8", mid: "#5e84b0", floor: "#8a7a68",
    accents: ["#ff8a5e", "#ff5d8a", "#ffd97a", "#5fe3a1", "#62d8f2"],
    skyProps: ["cloud", "bird", "sun", "cloud"], midProps: ["house", "sign", "lamp"],
    floorProps: ["umbrella", "cat", "flower", "bottle", "tree", "lantern"] },
  { name: "Storm Lighthouse", lies: 13, backdrop: "sea", ground: 0.68,
    sky: ["#1a2438", "#3a4a66", "#7a8aa8"], far: "#2c3a52", mid: "#22304a", floor: "#16324a",
    accents: ["#ffd97a", "#ff6b5e", "#7ae0d4", "#f6ead2", "#ffb84c"],
    skyProps: ["cloud", "bird", "cloud", "star"], midProps: ["lighthouse", "house", "pine"],
    floorProps: ["boat", "wave", "fish", "wave", "boat", "shell"] },
  { name: "Glass Greenhouse", lies: 13, backdrop: "forest", ground: 0.76,
    sky: ["#1e5a4a", "#4aa87a", "#c8f0c0"], far: "#2e7a5e", mid: "#22604a", floor: "#184a38",
    accents: ["#ff5d8a", "#ffb84c", "#ff6b5e", "#c89eff", "#ffd97a"],
    skyProps: ["bird", "cloud", "star", "bird"], midProps: ["tree", "house", "tree"],
    floorProps: ["flower", "mushroom", "cat", "flower", "lantern", "umbrella"] },
  { name: "Clockwork Fair", lies: 14, backdrop: "city", ground: 0.78,
    sky: ["#2e1a4a", "#6e2e66", "#c85a7a"], far: "#3c2560", mid: "#2e1c4c", floor: "#201238",
    accents: ["#ffd97a", "#62d8f2", "#ff5d8a", "#5fe3a1", "#ffb84c"],
    skyProps: ["balloon", "star", "balloon", "moon"], midProps: ["house", "gear", "lantern"],
    floorProps: ["gear", "cat", "key", "lantern", "umbrella", "bottle"] },
  { name: "Lantern Canal", lies: 10, backdrop: "sea", ground: 0.7,
    sky: ["#18265e", "#6e2e66", "#ff9e6e"], far: "#26356e", mid: "#1b2450", floor: "#123a5e",
    accents: ["#ffd97a", "#ff5d8a", "#62d8f2", "#5fe3a1", "#ffb84c"],
    skyProps: ["lantern", "star", "moon", "bird"], midProps: ["house", "lamp", "tree"],
    floorProps: ["boat", "lantern", "wave", "fish", "flower", "boat"] },
  { name: "Amber Orchard", lies: 11, backdrop: "hills", ground: 0.74,
    sky: ["#6e3a6e", "#e87a4c", "#ffe0a0"], far: "#7a4a4a", mid: "#5e3a34", floor: "#6e4a22",
    accents: ["#ff6b5e", "#ffd97a", "#5fe3a1", "#f6ead2", "#ff9ecb"],
    skyProps: ["sun", "bird", "cloud", "bird"], midProps: ["tree", "house", "tree"],
    floorProps: ["flower", "cat", "bottle", "mushroom", "lantern", "flower"] },
  { name: "Moonlit Reef", lies: 11, backdrop: "reef", ground: 0.84,
    sky: ["#071a3e", "#0e4a7a", "#2e9eb8"], far: "#0a3a62", mid: "#082e50", floor: "#062440",
    accents: ["#7ae0d4", "#ff9ecb", "#ffd97a", "#c89eff", "#ff8a5e"],
    skyProps: ["fish", "star", "fish", "wave"], midProps: ["coral", "fish", "coral"],
    floorProps: ["shell", "coral", "fish", "star", "shell", "coral"] },
  { name: "Velvet Theater", lies: 12, backdrop: "shelves", ground: 0.8,
    sky: ["#2b0d24", "#5e1438", "#8a2450"], far: "#3c1230", mid: "#2b0d24", floor: "#1e0818",
    accents: ["#ffd97a", "#ff5d6c", "#62d8f2", "#c89eff", "#f6ead2"],
    skyProps: ["star", "lantern", "balloon", "star"], midProps: ["book", "lamp", "gear"],
    floorProps: ["cat", "key", "umbrella", "bottle", "flower", "lantern"] },
  { name: "Pineglass Lake", lies: 12, backdrop: "sea", ground: 0.68,
    sky: ["#123a4a", "#2e7a7a", "#b8ecd8"], far: "#1d5a52", mid: "#14443e", floor: "#0e4a5e",
    accents: ["#ffd97a", "#ff8a5e", "#7ae0d4", "#f6ead2", "#ff9ecb"],
    skyProps: ["cloud", "bird", "sun", "cloud"], midProps: ["pine", "house", "pine"],
    floorProps: ["boat", "fish", "wave", "shell", "boat", "wave"] },
  { name: "Saffron Bazaar", lies: 13, backdrop: "city", ground: 0.78,
    sky: ["#4a1c4a", "#b84a3e", "#ffd97a"], far: "#6e2e34", mid: "#52222a", floor: "#3c1a20",
    accents: ["#ffb84c", "#5fe3a1", "#62d8f2", "#ff5d8a", "#ffd97a"],
    skyProps: ["lantern", "balloon", "star", "lantern"], midProps: ["house", "sign", "tent"],
    floorProps: ["umbrella", "bottle", "cat", "flower", "lantern", "key"] },
  { name: "Aurora Camp", lies: 13, backdrop: "snow", ground: 0.76,
    sky: ["#081430", "#123a66", "#1e7a6e"], far: "#1c3a5e", mid: "#142a4a", floor: "#d8ecfa",
    accents: ["#5fe3a1", "#62d8f2", "#c89eff", "#ffd97a", "#ff9ecb"],
    skyProps: ["star", "moon", "star", "planet"], midProps: ["pine", "tent", "pine"],
    floorProps: ["snowman", "lantern", "cat", "pine", "bottle", "snowman"] },
  { name: "Copper Foundry", lies: 14, backdrop: "city", ground: 0.78,
    sky: ["#241426", "#6e2e1e", "#d87a3e"], far: "#3c2222", mid: "#2b1818", floor: "#201212",
    accents: ["#ffb84c", "#62d8f2", "#ffd97a", "#ff6b5e", "#5fe3a1"],
    skyProps: ["star", "balloon", "cloud", "star"], midProps: ["gear", "house", "lamp"],
    floorProps: ["gear", "key", "bottle", "lantern", "cat", "gear"] },
  { name: "Jade Conservatory", lies: 14, backdrop: "forest", ground: 0.78,
    sky: ["#0d3a34", "#1e7a5e", "#a8e6b8"], far: "#175a44", mid: "#114434", floor: "#0c3328",
    accents: ["#ff5d8a", "#ffd97a", "#7ae0d4", "#ff8a5e", "#c89eff"],
    skyProps: ["bird", "star", "cloud", "bird"], midProps: ["tree", "mushroom", "tree"],
    floorProps: ["flower", "mushroom", "lantern", "cat", "flower", "umbrella"] },
  { name: "Starlight Harbor", lies: 15, backdrop: "sea", ground: 0.7,
    sky: ["#0d1038", "#2b2a7a", "#6e4a9e"], far: "#23205e", mid: "#191644", floor: "#102a52",
    accents: ["#ffd97a", "#62d8f2", "#ff9ecb", "#5fe3a1", "#ffb84c"],
    skyProps: ["star", "planet", "moon", "star"], midProps: ["lighthouse", "house", "lamp"],
    floorProps: ["boat", "wave", "fish", "lantern", "boat", "shell"] },
  { name: "Ruby Carnival", lies: 15, backdrop: "city", ground: 0.78,
    sky: ["#2b0d38", "#7a1c4a", "#e85a5e"], far: "#47142e", mid: "#331022", floor: "#240a18",
    accents: ["#ffd97a", "#62d8f2", "#5fe3a1", "#ff9ecb", "#ffb84c"],
    skyProps: ["balloon", "star", "lantern", "balloon"], midProps: ["house", "gear", "sign"],
    floorProps: ["umbrella", "cat", "lantern", "flower", "key", "bottle"] },
  { name: "The Forger's Wing", lies: 16, backdrop: "shelves", ground: 0.8,
    sky: ["#17112e", "#3a2566", "#6e3a7a"], far: "#2b1d47", mid: "#201538", floor: "#150d28",
    accents: ["#ffd97a", "#ff5d6c", "#62d8f2", "#5fe3a1", "#c89eff"],
    skyProps: ["book", "star", "lantern", "planet"], midProps: ["book", "gear", "lamp"],
    floorProps: ["key", "cat", "bottle", "book", "gear", "lantern"] },
];

export const BOSS = {
  name: "Grand Liar's Canvas", lies: 24, backdrop: "city", ground: 0.78,
  sky: ["#140d2b", "#3a1c5e", "#7a2e5e"], far: "#241547", mid: "#1c1038", floor: "#150b2b",
  accents: ["#ffd97a", "#ff5d6c", "#62d8f2", "#5fe3a1", "#ff9ecb", "#ffb84c"],
  skyProps: ["balloon", "star", "planet", "lantern", "moon"],
  midProps: ["house", "gear", "lighthouse", "sign"],
  floorProps: ["cat", "mushroom", "lantern", "key", "umbrella", "boat", "flower", "bottle"],
};

// A tiny deterministic RNG so every twin is dealt the same painting.
export function makeRng(seed) {
  let a = seed >>> 0 || 1;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashSeed(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

// Lay out one painting: sky cast, mid silhouettes, floor cast, plus a scatter
// of small details (windows, sparkles, stones) that make the eye work.
export function buildPainting(scene, seed, density = 1) {
  const rng = makeRng(seed);
  const props = [];
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  const groundY = PANEL_H * scene.ground;

  const addRow = (types, count, yMin, yMax, sMin, sMax, layer) => {
    for (let i = 0; i < count; i++) {
      const slot = (i + 0.5) / count;
      props.push({
        type: pick(types),
        x: PANEL_W * (slot + (rng() - 0.5) * (0.7 / count)),
        y: yMin + rng() * (yMax - yMin),
        s: sMin + rng() * (sMax - sMin),
        color: pick(scene.accents),
        flip: rng() < 0.5 ? -1 : 1,
        pattern: rng() < 0.45,
        layer,
      });
    }
  };

  addRow(scene.skyProps, Math.round(11 * density), 34, groundY - 150, 0.55, 1.05, 0);
  addRow(scene.midProps, Math.round(8 * density), groundY - 96, groundY - 30, 0.9, 1.5, 1);
  addRow(scene.floorProps, Math.round(13 * density), groundY + 16, PANEL_H - 34, 0.7, 1.25, 2);

  // Detail scatter: tiny marks the differences can hide among.
  for (let i = 0; i < Math.round(64 * density); i++) {
    props.push({
      type: pick(["spark", "dot", "spark", "pebble"]),
      x: 18 + rng() * (PANEL_W - 36),
      y: 20 + rng() * (PANEL_H - 44),
      s: 0.4 + rng() * 0.7,
      color: pick(scene.accents),
      flip: 1, pattern: false, layer: 3,
    });
  }
  props.sort((a, b) => a.layer - b.layer || a.y - b.y);
  return { scene, seed, props, groundY };
}

export const CAMPAIGN_LIES = SCENES.reduce((sum, s) => sum + s.lies, 0);
export const TOTAL_LIES = CAMPAIGN_LIES + BOSS.lies;
export const WINGS = ["Dawn Wing", "Lantern Wing", "Aurora Wing", "Forger's Wing"];
