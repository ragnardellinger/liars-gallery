// paint.js — every brushstroke of the gallery. Backdrops are layered
// silhouettes; props are small flat illustrations with a dark outline, drawn
// identically into both twins except where a lie has repainted one of them.

import { PANEL_W, PANEL_H, makeRng } from "./scenes.js";

const OUTLINE = "rgba(16,10,28,0.55)";

function shape(ctx, fill, path) {
  ctx.beginPath(); path(ctx);
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.6; ctx.stroke();
}
function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.6; ctx.stroke();
}
function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

// ---- backdrops -----------------------------------------------------------

function skyGradient(ctx, scene) {
  const g = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  g.addColorStop(0, scene.sky[0]); g.addColorStop(0.55, scene.sky[1]); g.addColorStop(1, scene.sky[2]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}

function ridge(ctx, baseY, amp, color, seed, jagged) {
  const rng = makeRng(seed);
  ctx.beginPath(); ctx.moveTo(0, PANEL_H);
  let y = baseY;
  for (let x = 0; x <= PANEL_W; x += 28) {
    y = baseY + (rng() - 0.5) * amp * 2;
    if (jagged) ctx.lineTo(x + 14, y - amp); else ctx.quadraticCurveTo(x + 14, y - amp, x + 28, y);
    ctx.lineTo(x + 28, y);
  }
  ctx.lineTo(PANEL_W, PANEL_H); ctx.closePath();
  ctx.fillStyle = color; ctx.fill();
}

function skyline(ctx, baseY, color, seed, windows) {
  const rng = makeRng(seed);
  let x = -10;
  while (x < PANEL_W) {
    const w = 42 + rng() * 58, h = 70 + rng() * 150;
    ctx.fillStyle = color; ctx.fillRect(x, baseY - h, w, h + PANEL_H);
    ctx.beginPath(); // roof
    ctx.moveTo(x - 3, baseY - h); ctx.lineTo(x + w / 2, baseY - h - 16 - rng() * 14); ctx.lineTo(x + w + 3, baseY - h);
    ctx.closePath(); ctx.fill();
    if (windows) {
      for (let wy = baseY - h + 14; wy < baseY - 12; wy += 20)
        for (let wx = x + 8; wx < x + w - 8; wx += 16)
          if (rng() < 0.55) { ctx.fillStyle = rng() < 0.8 ? "#ffd97a" : "#62d8f2"; ctx.globalAlpha = 0.85; ctx.fillRect(wx, wy, 7, 10); ctx.globalAlpha = 1; }
    }
    x += w + 4 + rng() * 14;
  }
}

function shelfWall(ctx, scene, seed) {
  const rng = makeRng(seed);
  ctx.fillStyle = scene.far; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  for (let row = 0; row < 4; row++) {
    const y = 52 + row * 86;
    let x = 8;
    while (x < PANEL_W - 16) {
      const w = 13 + rng() * 12, h = 46 + rng() * 22;
      ctx.fillStyle = scene.accents[Math.floor(rng() * scene.accents.length)];
      ctx.globalAlpha = 0.75; ctx.fillRect(x, y + 62 - h, w, h); ctx.globalAlpha = 1;
      ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fillRect(x + 2, y + 68 - h, w - 4, 3);
      x += w + 3;
    }
    ctx.fillStyle = scene.mid; ctx.fillRect(0, y + 62, PANEL_W, 9);
  }
}

export function paintBackdrop(ctx, painting, t) {
  const { scene, seed, groundY } = painting;
  skyGradient(ctx, scene);
  const kind = scene.backdrop;
  if (kind === "city") { skyline(ctx, groundY + 6, scene.far, seed + 11, true); skyline(ctx, groundY + 26, scene.mid, seed + 23, true); }
  else if (kind === "shelves") { shelfWall(ctx, scene, seed + 7); }
  else if (kind === "forest") { ridge(ctx, groundY - 60, 46, scene.far, seed + 5, false); ridge(ctx, groundY - 6, 30, scene.mid, seed + 9, false); }
  else if (kind === "dunes") { ridge(ctx, groundY - 40, 34, scene.far, seed + 5, false); ridge(ctx, groundY + 16, 26, scene.mid, seed + 9, false); }
  else if (kind === "snow") { ridge(ctx, groundY - 90, 60, scene.far, seed + 5, true); ridge(ctx, groundY - 20, 34, scene.mid, seed + 9, false); }
  else if (kind === "reef") { ridge(ctx, groundY - 30, 40, scene.far, seed + 5, false); }
  else { ridge(ctx, groundY - 70, 52, scene.far, seed + 5, kind === "hills"); ridge(ctx, groundY - 14, 30, scene.mid, seed + 9, false); }

  // floor
  ctx.fillStyle = scene.floor; ctx.fillRect(0, groundY + 22, PANEL_W, PANEL_H - groundY);
  ctx.fillStyle = "rgba(255,255,255,.14)"; ctx.fillRect(0, groundY + 22, PANEL_W, 3);

  if (kind === "sea" || kind === "reef") {
    ctx.strokeStyle = "rgba(255,255,255,.4)"; ctx.lineWidth = 2;
    for (let i = 0; i < 9; i++) {
      const y = groundY + 40 + i * 13, off = Math.sin(t / 700 + i * 1.7) * 10;
      ctx.beginPath();
      for (let x = -20; x < PANEL_W + 20; x += 44) ctx.quadraticCurveTo(x + 22 + off, y - 6, x + 44 + off, y);
      ctx.stroke();
    }
  }
  // vignette so the twins read as paintings, not diagrams
  const v = ctx.createRadialGradient(PANEL_W / 2, PANEL_H / 2, PANEL_H * 0.42, PANEL_W / 2, PANEL_H / 2, PANEL_H * 0.95);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(8,4,20,.38)");
  ctx.fillStyle = v; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}

// ---- props ---------------------------------------------------------------
// Each painter draws around (0,0) at unit size; paintProp scales and flips.

const PAINTERS = {
  cloud(ctx, c) {
    ctx.fillStyle = "rgba(246,234,210,.92)";
    for (const [x, y, r] of [[-18, 4, 14], [0, -6, 19], [19, 4, 15], [2, 7, 16]]) {
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = c; ctx.globalAlpha = 0.35;
    ctx.beginPath(); ctx.ellipse(0, 9, 26, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
  },
  star(ctx, c, p, t) {
    glow(ctx, 0, 0, 26, "rgba(255,217,122,.35)");
    shape(ctx, c, (g) => {
      for (let i = 0; i < 10; i++) {
        const r = i % 2 ? 7 : 17, a = (i / 10) * Math.PI * 2 - Math.PI / 2;
        g[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
      }
      g.closePath();
    });
    if (p.pattern) circle(ctx, 0, 0, 4, "#fff6da");
  },
  spark(ctx, c) {
    ctx.strokeStyle = c; ctx.lineWidth = 2.4; ctx.lineCap = "round";
    for (const a of [0, Math.PI / 2]) {
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * -8, Math.sin(a) * -8); ctx.lineTo(Math.cos(a) * 8, Math.sin(a) * 8); ctx.stroke();
    }
    circle(ctx, 0, 0, 2.6, "#fff6da");
  },
  dot(ctx, c) { circle(ctx, 0, 0, 5, c); },
  pebble(ctx, c) {
    shape(ctx, c, (g) => g.ellipse(0, 0, 11, 7, 0, 0, Math.PI * 2));
    ctx.fillStyle = "rgba(255,255,255,.4)"; ctx.beginPath(); ctx.ellipse(-3, -2, 4, 2.4, -0.4, 0, Math.PI * 2); ctx.fill();
  },
  bird(ctx, c, p, t) {
    const flap = Math.sin(t / 260 + p.x) * 5;
    shape(ctx, c, (g) => { g.ellipse(0, 0, 15, 9, -0.15, 0, Math.PI * 2); });
    shape(ctx, c, (g) => { g.moveTo(-4, -3); g.quadraticCurveTo(-20, -16 - flap, -30, -8 - flap); g.quadraticCurveTo(-16, 2, -2, 3); g.closePath(); });
    circle(ctx, 12, -6, 6.5, c);
    shape(ctx, "#ffb84c", (g) => { g.moveTo(17, -7); g.lineTo(27, -4); g.lineTo(17, -1); g.closePath(); });
    circle(ctx, 13.5, -7.5, 1.8, "#171126");
    if (p.pattern) { ctx.strokeStyle = "#fff6da"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-8, 3); ctx.quadraticCurveTo(2, 8, 12, 2); ctx.stroke(); }
  },
  moon(ctx, c) {
    glow(ctx, 0, 0, 40, "rgba(255,240,200,.3)");
    shape(ctx, "#f6ead2", (g) => g.arc(0, 0, 20, 0, Math.PI * 2));
    ctx.fillStyle = c; ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.arc(11, -6, 17, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    circle(ctx, -8, 6, 3.4, "rgba(180,160,120,.7)");
  },
  sun(ctx, c, p, t) {
    glow(ctx, 0, 0, 52, "rgba(255,200,90,.45)");
    ctx.strokeStyle = c; ctx.lineWidth = 4; ctx.lineCap = "round";
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + t / 9000;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * 24, Math.sin(a) * 24); ctx.lineTo(Math.cos(a) * 33, Math.sin(a) * 33); ctx.stroke();
    }
    circle(ctx, 0, 0, 21, "#ffd97a");
    circle(ctx, -6, -3, 2.4, "#8a6414"); circle(ctx, 6, -3, 2.4, "#8a6414");
    ctx.strokeStyle = "#8a6414"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(0, 3, 8, 0.25, Math.PI - 0.25); ctx.stroke();
  },
  planet(ctx, c, p) {
    glow(ctx, 0, 0, 42, "rgba(140,170,255,.3)");
    circle(ctx, 0, 0, 19, c);
    ctx.fillStyle = "rgba(255,255,255,.35)";
    ctx.beginPath(); ctx.ellipse(-6, -8, 8, 5, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = p.pattern ? "#ffd97a" : "#f6ead2"; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.ellipse(0, 3, 34, 10, -0.28, 0, Math.PI * 2); ctx.stroke();
  },
  balloon(ctx, c, p, t) {
    const bob = Math.sin(t / 800 + p.x) * 3;
    ctx.translate(0, bob);
    shape(ctx, c, (g) => g.ellipse(0, -12, 21, 26, 0, 0, Math.PI * 2));
    if (p.pattern) {
      ctx.fillStyle = "rgba(255,246,218,.75)";
      ctx.beginPath(); ctx.ellipse(0, -12, 8, 25, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-9, 12); ctx.lineTo(-6, 24); ctx.moveTo(9, 12); ctx.lineTo(6, 24); ctx.stroke();
    shape(ctx, "#8a5a2e", (g) => g.rect(-8, 24, 16, 11));
  },
  tree(ctx, c, p) {
    shape(ctx, "#5e3a1e", (g) => g.rect(-4, 2, 8, 26));
    for (const [x, y, r] of [[-16, -8, 16], [16, -8, 16], [0, -24, 20], [0, -4, 18]]) circle(ctx, x, y, r, c);
    if (p.pattern) for (const [x, y] of [[-12, -14], [10, -26], [14, -2], [-4, -34]]) circle(ctx, x, y, 4, "#ff5d6c");
  },
  pine(ctx, c, p) {
    shape(ctx, "#4a2e18", (g) => g.rect(-3.5, 14, 7, 15));
    for (let i = 0; i < 3; i++) {
      const w = 26 - i * 6, y = 16 - i * 17;
      shape(ctx, c, (g) => { g.moveTo(-w, y); g.lineTo(0, y - 26); g.lineTo(w, y); g.closePath(); });
    }
    if (p.pattern) circle(ctx, 0, -38, 5, "#ffd97a");
  },
  house(ctx, c, p) {
    shape(ctx, "#f0e2c8", (g) => g.rect(-24, -6, 48, 36));
    shape(ctx, c, (g) => { g.moveTo(-30, -6); g.lineTo(0, -32); g.lineTo(30, -6); g.closePath(); });
    shape(ctx, "#6e4520", (g) => g.rect(-6, 8, 12, 22));
    circle(ctx, 3, 19, 1.8, "#ffd97a");
    for (const x of [-16, 12]) {
      shape(ctx, p.pattern ? "#ffd97a" : "#9ed8f0", (g) => g.rect(x, 0, 11, 12));
      ctx.strokeStyle = OUTLINE; ctx.beginPath(); ctx.moveTo(x + 5.5, 0); ctx.lineTo(x + 5.5, 12); ctx.stroke();
    }
    shape(ctx, "#8a8a9e", (g) => g.rect(13, -30, 8, 14));
  },
  lighthouse(ctx, c, p, t) {
    glow(ctx, 0, -44, 46, "rgba(255,230,160,.4)");
    for (let i = 0; i < 4; i++)
      shape(ctx, i % 2 ? "#f6ead2" : c, (g) => g.rect(-13 + i * 1.6, -38 + i * 19, 26 - i * 3.2, 19));
    shape(ctx, "#2b2b3e", (g) => g.rect(-11, -52, 22, 15));
    circle(ctx, 0, -44, 6, "#ffe98a");
    shape(ctx, c, (g) => { g.moveTo(-14, -52); g.lineTo(0, -66); g.lineTo(14, -52); g.closePath(); });
    if (p.pattern) { ctx.fillStyle = "rgba(255,233,138,.4)"; ctx.beginPath(); ctx.moveTo(6, -44); ctx.lineTo(58, -58); ctx.lineTo(58, -28); ctx.closePath(); ctx.fill(); }
  },
  lamp(ctx, c, p) {
    glow(ctx, 0, -24, 34, "rgba(255,210,110,.4)");
    ctx.strokeStyle = "#2b2b3e"; ctx.lineWidth = 4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, 30); ctx.lineTo(0, -16); ctx.stroke();
    shape(ctx, "#2b2b3e", (g) => g.rect(-9, 28, 18, 5));
    shape(ctx, c, (g) => { g.moveTo(-10, -16); g.lineTo(10, -16); g.lineTo(7, -34); g.lineTo(-7, -34); g.closePath(); });
    circle(ctx, 0, -24, 5.5, "#fff3c4");
    shape(ctx, "#2b2b3e", (g) => { g.moveTo(-12, -34); g.lineTo(0, -43); g.lineTo(12, -34); g.closePath(); });
  },
  lantern(ctx, c, p, t) {
    glow(ctx, 0, 0, 36, "rgba(255,190,100,.42)");
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(0, -20); ctx.stroke();
    shape(ctx, c, (g) => g.ellipse(0, 0, 17, 21, 0, 0, Math.PI * 2));
    ctx.strokeStyle = "rgba(16,10,28,.4)"; ctx.lineWidth = 1.6;
    for (const k of [-0.62, -0.3, 0, 0.3, 0.62]) {
      ctx.beginPath(); ctx.ellipse(0, 0, Math.abs(17 * k) + 0.1, 21, 0, 0, Math.PI * 2); ctx.stroke();
    }
    if (p.pattern) circle(ctx, 0, 0, 5, "#fff3c4");
    shape(ctx, "#8a6414", (g) => g.rect(-7, -24, 14, 5));
    shape(ctx, "#ff5d6c", (g) => g.rect(-2, 21, 4, 12));
  },
  sign(ctx, c, p) {
    ctx.strokeStyle = "#4a2e18"; ctx.lineWidth = 5; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, 30); ctx.lineTo(0, -8); ctx.stroke();
    shape(ctx, c, (g) => g.rect(-27, -30, 54, 24));
    ctx.fillStyle = "#fff6da";
    if (p.pattern) { ctx.beginPath(); ctx.arc(0, -18, 7, 0, Math.PI * 2); ctx.fill(); }
    else { ctx.fillRect(-19, -24, 38, 4); ctx.fillRect(-13, -16, 26, 4); }
  },
  boat(ctx, c, p, t) {
    const bob = Math.sin(t / 650 + p.x) * 2.5;
    ctx.translate(0, bob);
    shape(ctx, "#7a4a26", (g) => { g.moveTo(-30, 8); g.lineTo(30, 8); g.lineTo(20, 24); g.lineTo(-20, 24); g.closePath(); });
    ctx.strokeStyle = "#4a2e18"; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(0, -34); ctx.stroke();
    shape(ctx, c, (g) => { g.moveTo(2, -33); g.quadraticCurveTo(26, -14, 3, 4); g.closePath(); });
    shape(ctx, "#f6ead2", (g) => { g.moveTo(-2, -28); g.quadraticCurveTo(-20, -12, -3, 4); g.closePath(); });
    if (p.pattern) circle(ctx, 11, -14, 4.5, "#ff5d6c");
    shape(ctx, "#ff5d6c", (g) => { g.moveTo(0, -34); g.lineTo(13, -30); g.lineTo(0, -26); g.closePath(); });
  },
  wave(ctx, c, p, t) {
    ctx.strokeStyle = c; ctx.lineWidth = 5; ctx.lineCap = "round";
    for (let row = 0; row < 2; row++) {
      ctx.beginPath();
      const y = row * 13, off = Math.sin(t / 700 + p.x + row) * 3;
      ctx.moveTo(-30 + off, y);
      ctx.quadraticCurveTo(-15 + off, y - 11, 0 + off, y);
      ctx.quadraticCurveTo(15 + off, y + 11, 30 + off, y);
      ctx.stroke();
    }
    if (p.pattern) circle(ctx, 18, -12, 4, "#eafcff");
  },
  fish(ctx, c, p, t) {
    const swim = Math.sin(t / 500 + p.x) * 3;
    ctx.translate(swim, 0);
    shape(ctx, c, (g) => g.ellipse(0, 0, 22, 12, 0, 0, Math.PI * 2));
    shape(ctx, c, (g) => { g.moveTo(-19, 0); g.lineTo(-33, -12); g.lineTo(-33, 12); g.closePath(); });
    shape(ctx, "rgba(255,255,255,.55)", (g) => { g.moveTo(-2, -10); g.quadraticCurveTo(6, -20, 13, -9); g.closePath(); });
    circle(ctx, 13, -3, 3, "#171126");
    if (p.pattern) {
      ctx.strokeStyle = "#fff6da"; ctx.lineWidth = 4;
      for (const x of [-8, 2]) { ctx.beginPath(); ctx.moveTo(x, -10); ctx.quadraticCurveTo(x + 4, 0, x, 10); ctx.stroke(); }
    }
  },
  shell(ctx, c, p) {
    shape(ctx, c, (g) => { g.moveTo(0, 14); g.arc(0, 14, 20, Math.PI, 0); g.closePath(); });
    ctx.strokeStyle = "rgba(16,10,28,.45)"; ctx.lineWidth = 2;
    for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) {
      ctx.beginPath(); ctx.moveTo(0, 14); ctx.lineTo(Math.sin(a) * 19, 14 - Math.cos(a) * 19); ctx.stroke();
    }
    if (p.pattern) circle(ctx, 0, 4, 5, "#fff6da");
  },
  coral(ctx, c, p) {
    ctx.strokeStyle = c; ctx.lineWidth = 7; ctx.lineCap = "round";
    const branch = (x, y, len, ang, w) => {
      if (len < 9 || w < 1.6) { circle(ctx, x, y, 4, c); return; }
      const nx = x + Math.cos(ang) * len, ny = y + Math.sin(ang) * len;
      ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(nx, ny); ctx.stroke();
      branch(nx, ny, len * 0.72, ang - 0.5, w * 0.72);
      branch(nx, ny, len * 0.72, ang + 0.45, w * 0.72);
    };
    branch(0, 24, 22, -Math.PI / 2, 8);
    if (p.pattern) circle(ctx, 0, -16, 4.5, "#ffd97a");
  },
  flower(ctx, c, p) {
    ctx.strokeStyle = "#2e7a4a"; ctx.lineWidth = 3.4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, 26); ctx.quadraticCurveTo(3, 8, 0, -6); ctx.stroke();
    shape(ctx, "#3a9e5e", (g) => g.ellipse(-8, 14, 9, 4.5, -0.6, 0, Math.PI * 2));
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      shape(ctx, c, (g) => g.ellipse(Math.cos(a) * 10, -14 + Math.sin(a) * 10, 8, 6, a, 0, Math.PI * 2));
    }
    circle(ctx, 0, -14, 6.5, p.pattern ? "#ff5d6c" : "#ffd97a");
  },
  mushroom(ctx, c, p) {
    shape(ctx, "#f0e2c8", (g) => { g.moveTo(-8, 24); g.quadraticCurveTo(-6, 2, -4, -4); g.lineTo(4, -4); g.quadraticCurveTo(6, 2, 8, 24); g.closePath(); });
    shape(ctx, c, (g) => { g.moveTo(-26, -2); g.quadraticCurveTo(0, -34, 26, -2); g.quadraticCurveTo(0, 6, -26, -2); g.closePath(); });
    for (const [x, y, r] of [[-13, -12, 4.5], [4, -20, 5.5], [15, -8, 3.8], [-3, -7, 3.2]])
      circle(ctx, x, y, r, p.pattern ? "#ffd97a" : "#fff6da");
  },
  cat(ctx, c, p, t) {
    const tail = Math.sin(t / 420 + p.x) * 4;
    ctx.strokeStyle = c; ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-16, 16); ctx.quadraticCurveTo(-30, 8, -28 + tail, -12); ctx.stroke();
    shape(ctx, c, (g) => g.ellipse(0, 10, 19, 15, 0, 0, Math.PI * 2));
    circle(ctx, 12, -8, 13, c);
    for (const dx of [-8, 8])
      shape(ctx, c, (g) => { g.moveTo(12 + dx - 5, -17); g.lineTo(12 + dx, -29); g.lineTo(12 + dx + 6, -16); g.closePath(); });
    circle(ctx, 8, -9, 2, "#171126"); circle(ctx, 17, -9, 2, "#171126");
    shape(ctx, "#ff9ecb", (g) => { g.moveTo(11, -4); g.lineTo(15, -4); g.lineTo(13, -1); g.closePath(); });
    if (p.pattern) {
      ctx.strokeStyle = "rgba(23,17,38,.55)"; ctx.lineWidth = 3.4;
      for (const x of [-10, -1, 8]) { ctx.beginPath(); ctx.moveTo(x, -1); ctx.quadraticCurveTo(x + 3, 10, x, 21); ctx.stroke(); }
    }
  },
  umbrella(ctx, c, p) {
    ctx.strokeStyle = "#4a2e18"; ctx.lineWidth = 3.6; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(0, 22); ctx.quadraticCurveTo(0, 30, 8, 28); ctx.stroke();
    shape(ctx, c, (g) => {
      g.moveTo(-30, -12); g.quadraticCurveTo(0, -42, 30, -12);
      for (let i = 0; i < 4; i++) g.quadraticCurveTo(22 - i * 15, -4, 15 - i * 15, -12);
      g.closePath();
    });
    if (p.pattern) {
      ctx.fillStyle = "rgba(255,246,218,.8)";
      ctx.beginPath(); ctx.moveTo(-8, -13); ctx.quadraticCurveTo(0, -38, 8, -13); ctx.quadraticCurveTo(0, -7, -8, -13); ctx.fill();
    }
    circle(ctx, 0, -34, 3.4, "#ffd97a");
  },
  bottle(ctx, c, p) {
    shape(ctx, c, (g) => {
      g.moveTo(-11, 26); g.lineTo(-11, -2); g.quadraticCurveTo(-11, -12, -4, -16);
      g.lineTo(-4, -28); g.lineTo(4, -28); g.lineTo(4, -16);
      g.quadraticCurveTo(11, -12, 11, -2); g.lineTo(11, 26); g.closePath();
    });
    shape(ctx, "#c89e5e", (g) => g.rect(-5, -34, 10, 7));
    shape(ctx, "#fff6da", (g) => g.rect(-8, 2, 16, 15));
    if (p.pattern) circle(ctx, 0, 9.5, 4.4, "#ff5d6c");
    else { ctx.fillStyle = "#8a7a68"; ctx.fillRect(-5, 6, 10, 2.6); ctx.fillRect(-5, 11, 10, 2.6); }
  },
  book(ctx, c, p) {
    shape(ctx, c, (g) => g.rect(-16, -24, 32, 48));
    ctx.fillStyle = "rgba(255,246,218,.9)"; ctx.fillRect(9, -20, 5, 40);
    ctx.strokeStyle = "#ffd97a"; ctx.lineWidth = 2.4;
    ctx.strokeRect(-12, -19, 19, 38);
    if (p.pattern) circle(ctx, -2.5, -4, 6, "#ffd97a");
    else { ctx.fillStyle = "#ffd97a"; ctx.fillRect(-9, -12, 13, 3); ctx.fillRect(-9, -5, 13, 3); }
  },
  key(ctx, c, p) {
    ctx.strokeStyle = c; ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(-14, -10, 11, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-6, -2); ctx.lineTo(20, 22); ctx.stroke();
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(12, 14); ctx.lineTo(20, 8); ctx.moveTo(19, 21); ctx.lineTo(27, 15); ctx.stroke();
    if (p.pattern) circle(ctx, -14, -10, 4, "#ff5d6c");
  },
  gear(ctx, c, p, t) {
    ctx.save(); ctx.rotate(t / 6000 + p.x);
    shape(ctx, c, (g) => {
      for (let i = 0; i < 16; i++) {
        const r = i % 2 ? 17 : 23, a = (i / 16) * Math.PI * 2;
        g[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
      }
      g.closePath();
    });
    circle(ctx, 0, 0, 9, "#241739");
    circle(ctx, 0, 0, 4.5, p.pattern ? "#ff5d6c" : "#ffd97a");
    ctx.restore();
  },
  cactus(ctx, c, p) {
    ctx.strokeStyle = c; ctx.lineCap = "round";
    ctx.lineWidth = 15; ctx.beginPath(); ctx.moveTo(0, 28); ctx.lineTo(0, -26); ctx.stroke();
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(0, -4); ctx.quadraticCurveTo(-20, -4, -20, -20); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 6); ctx.quadraticCurveTo(19, 6, 19, -12); ctx.stroke();
    if (p.pattern) circle(ctx, 0, -32, 6, "#ff5d8a");
    circle(ctx, -4, -14, 1.8, "#eaffea"); circle(ctx, 5, 2, 1.8, "#eaffea"); circle(ctx, -3, 16, 1.8, "#eaffea");
  },
  tent(ctx, c, p) {
    shape(ctx, c, (g) => { g.moveTo(-34, 24); g.lineTo(0, -28); g.lineTo(34, 24); g.closePath(); });
    shape(ctx, "#241739", (g) => { g.moveTo(-11, 24); g.lineTo(0, -6); g.lineTo(11, 24); g.closePath(); });
    if (p.pattern) {
      ctx.strokeStyle = "#fff6da"; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.moveTo(-22, 6); ctx.lineTo(22, 6); ctx.stroke();
    }
    shape(ctx, "#ff5d6c", (g) => { g.moveTo(0, -28); g.lineTo(14, -23); g.lineTo(0, -18); g.closePath(); });
  },
  snowman(ctx, c, p) {
    circle(ctx, 0, 14, 17, "#ffffff");
    circle(ctx, 0, -12, 12.5, "#ffffff");
    shape(ctx, "#2b2b3e", (g) => g.rect(-13, -26, 26, 5));
    shape(ctx, "#2b2b3e", (g) => g.rect(-8, -40, 16, 15));
    shape(ctx, "#ff8a3e", (g) => { g.moveTo(2, -12); g.lineTo(19, -9); g.lineTo(2, -7); g.closePath(); });
    circle(ctx, -4, -15, 1.9, "#171126"); circle(ctx, 4, -15, 1.9, "#171126");
    ctx.strokeStyle = c; ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-11, -2); ctx.quadraticCurveTo(0, 4, 11, -2); ctx.stroke();
    if (p.pattern) { circle(ctx, 0, 8, 2.6, "#171126"); circle(ctx, 0, 17, 2.6, "#171126"); }
  },
};

export function paintProp(ctx, prop, t) {
  const painter = PAINTERS[prop.type] || PAINTERS.dot;
  ctx.save();
  ctx.translate(prop.x, prop.y);
  ctx.scale(prop.flip * prop.s, prop.s);
  // soft ground shadow for floor cast
  if (prop.layer === 2) {
    ctx.fillStyle = "rgba(0,0,0,.28)";
    ctx.beginPath(); ctx.ellipse(0, 30, 26, 6, 0, 0, Math.PI * 2); ctx.fill();
  }
  painter(ctx, prop.color, prop, t);
  ctx.restore();
}

export function paintPanel(ctx, painting, props, t) {
  ctx.clearRect(0, 0, PANEL_W, PANEL_H);
  paintBackdrop(ctx, painting, t);
  for (const prop of props) paintProp(ctx, prop, t);
}
