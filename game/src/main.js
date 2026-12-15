// main.js — the gallery floor. Deals a painting and its lying twin, runs
// the clock, marks finds in gold, cracks the frame on misclicks, and keeps
// the mercy ink coming: every 40 seconds the remaining lies shimmer once,
// so a hunt never truly stalls.

import { SCENES, BOSS, WINGS, PANEL_W, PANEL_H, buildPainting, hashSeed } from "./scenes.js";
import { paintPanel } from "./paint.js";
import { dealLies, lieAt, LIE_TYPES } from "./differences.js";
import { MODES, dailySceneIndex, dailySeed, loadProgress, saveProgress, starRating } from "./state.js";
import { sounds } from "./audio.js";

const $ = (id) => document.getElementById(id);
const leftCanvas = $("panel-left"), rightCanvas = $("panel-right");
const leftCtx = leftCanvas.getContext("2d"), rightCtx = rightCanvas.getContext("2d");
const params = new URLSearchParams(location.search);
const SHOT = params.get("shot");

const G = {
  mode: "campaign", sceneIndex: 1, painting: null, rightProps: [], lies: [],
  score: 0, streak: 0, bestStreak: 0, cracks: 0, hints: 3, hintsUsed: 0,
  secondsLeft: 0, secondsTotal: 0, playing: false, finished: false,
  reticle: { x: PANEL_W / 2, y: PANEL_H / 2, side: "right", visible: false },
  mouse: { x: 0, y: 0, side: null, magnify: false },
  flashes: [], hintPulse: null, mercyAt: 40, elapsed: 0, lastTickSecond: -1,
  scenesCleared: 0, progress: loadProgress(), startedAt: 0, crackPoints: [],
};

function sceneSeed(index) {
  if (G.mode === "daily") return dailySeed();
  return hashSeed(`liars-gallery-${index}-${params.get("seed") || "ryu"}`);
}

function loadScene(index, keepClock = false) {
  G.sceneIndex = index;
  const scene = index === "boss" ? BOSS : SCENES[((index % SCENES.length) + SCENES.length) % SCENES.length];
  const seed = sceneSeed(index);
  G.painting = buildPainting(scene, seed, index === "boss" ? 1.5 : 1);
  const dealt = dealLies(G.painting, scene.lies, seed);
  G.rightProps = dealt.rightProps;
  G.lies = dealt.lies;
  G.cracks = 0; G.crackPoints = []; G.hintsUsed = 0; G.flashes = []; G.hintPulse = null;
  G.elapsed = 0; G.mercyAt = 40; G.finished = false; G.playing = true;
  const mode = MODES[G.mode];
  G.hints = mode.hints;
  if (!keepClock) {
    G.secondsTotal = G.mode === "blitz" ? mode.totalSeconds
      : G.mode === "zen" ? 0 : scene.lies * mode.secondsPerLie;
    G.secondsLeft = G.secondsTotal;
  }
  hideOverlay();
  syncHud();
  toast(index === "boss" ? "👑 THE BOSS CANVAS — 24 LIES" : `${scene.name} — ${scene.lies} lies`, 1400);
}

function remaining() { return G.lies.filter((l) => !l.found).length; }
function foundCount() { return G.lies.length - remaining(); }

function syncHud() {
  const scene = G.painting.scene;
  $("scene-kicker").textContent = G.sceneIndex === "boss"
    ? "BOSS CANVAS · 24 LIES · BOTH PANES CRACK"
    : G.mode === "daily" ? "DAILY TWIN · SAME FOR EVERYONE TODAY"
    : `${WINGS[Math.floor(G.sceneIndex / 6)].toUpperCase()} · ${G.sceneIndex + 1}/24 · ${MODES[G.mode].label.toUpperCase()}`;
  $("scene-name").textContent = scene.name;
  $("counter").textContent = `${remaining()} LEFT`;
  $("found-pips").textContent = "●".repeat(foundCount()) + "○".repeat(remaining());
  $("score").textContent = G.score.toLocaleString("en-US");
  $("streak").textContent = `×${G.streak}`;
  $("cracks").textContent = "◆".repeat(G.cracks) + "◇".repeat(Math.max(0, 3 - G.cracks));
  $("hints-left").textContent = G.hints;
  $("hint-btn").disabled = G.hints <= 0 || !G.playing;
  const clock = $("clock");
  if (G.mode === "zen") { clock.textContent = "∞"; $("timer-fill").style.width = "100%"; }
  else {
    const s = Math.max(0, Math.ceil(G.secondsLeft));
    clock.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    $("timer-fill").style.width = `${G.secondsTotal ? (G.secondsLeft / G.secondsTotal) * 100 : 0}%`;
  }
  $("timer-note").textContent = G.mode === "zen"
    ? "no clock, no cracks — just looking"
    : G.mode === "blitz" ? "one 90s clock across every scene · misclick −5s"
    : "wrong guess cracks BOTH paintings · −5s · 3 cracks ruin them";
  const progress = $("progress");
  progress.innerHTML = "<span>Gallery</span>";
  SCENES.forEach((s, i) => {
    const dot = document.createElement("button");
    dot.className = "dot" + (G.progress.stars[i] ? " done" : "") + (i === G.sceneIndex ? " now" : "");
    dot.title = `${i + 1}. ${s.name} — ${s.lies} lies`;
    dot.addEventListener("click", () => { G.mode = "campaign"; syncModes(); loadScene(i); });
    progress.appendChild(dot);
  });
  const label = document.createElement("span");
  label.textContent = `${Object.keys(G.progress.stars).length}/24 hung · best ${G.progress.best.toLocaleString("en-US")}`;
  progress.appendChild(label);
}

function syncModes() {
  document.querySelectorAll("#modes .mode").forEach((b) =>
    b.classList.toggle("active", b.dataset.mode === G.mode));
}

let toastTimer = 0;
function toast(text, ms = 1100) {
  const el = $("toast");
  el.textContent = text;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), ms);
}

// ---- marking -------------------------------------------------------------

function markAt(x, y, side) {
  if (!G.playing || G.finished) return;
  const lie = lieAt(G.lies, x, y);
  if (lie) {
    lie.found = true;
    G.streak++; G.bestStreak = Math.max(G.bestStreak, G.streak);
    const gained = 200 + (G.streak - 1) * 25;
    G.score += gained;
    G.flashes.push({ x: lie.x, y: lie.y, r: lie.r, kind: "found", born: performance.now() });
    sounds.found(G.streak);
    toast(remaining() === 0 ? "✨ EVERY LIE FOUND" :
      `✓ ${LIE_TYPES[lie.type].label}! +${gained} · ${remaining()} left`, 950);
    if (remaining() === 0) completeScene();
  } else {
    G.streak = 0;
    G.score = Math.max(0, G.score - 100);
    if (G.mode !== "zen") G.secondsLeft = Math.max(0, G.secondsLeft - 5);
    if (MODES[G.mode].cracksRuin) { G.cracks++; G.crackPoints.push({ x, y }); }
    G.flashes.push({ x, y, r: 22, kind: "miss", born: performance.now() });
    sounds.misclick();
    const frame = $(side === "left" ? "frame-left" : "frame-right");
    frame.classList.remove("shake"); void frame.offsetWidth; frame.classList.add("shake");
    toast(G.cracks >= 3 ? "💥 THE FRAME CRACKS THROUGH" : `✗ Not a lie · −5s · crack ${G.cracks}/3`, 950);
    if (G.cracks >= 3 && MODES[G.mode].cracksRuin) ruinedCanvas();
    else if (G.secondsLeft <= 0 && G.mode !== "zen") timeOut();
  }
  syncHud();
}

function useHint() {
  if (!G.playing || G.finished || G.hints <= 0) return;
  const unfound = G.lies.filter((l) => !l.found);
  if (!unfound.length) return;
  const lie = unfound[Math.floor(Math.random() * unfound.length)];
  G.hints--; G.hintsUsed++; G.score = Math.max(0, G.score - 150);
  G.hintPulse = { lie, born: performance.now() };
  sounds.hint();
  toast(`🔍 Hint: ${LIE_TYPES[lie.type].verb}…`, 1500);
  syncHud();
}

// ---- scene endings --------------------------------------------------------

function showOverlay(html) {
  const overlay = $("overlay");
  overlay.innerHTML = html;
  overlay.hidden = false;
}
function hideOverlay() { $("overlay").hidden = true; $("overlay").innerHTML = ""; }

function completeScene() {
  G.finished = true; G.playing = false;
  G.scenesCleared++;
  const timeBonus = G.mode === "zen" ? 0 : Math.round(G.secondsLeft) * 5;
  G.score += timeBonus;
  sounds.complete();
  if (G.mode === "blitz") {
    toast(`⚡ Scene cleared! +${timeBonus} time bonus — next painting…`, 1300);
    syncHud();
    setTimeout(() => { if (G.secondsLeft > 0) loadScene((G.sceneIndex + 1) % SCENES.length, true); }, 1350);
    return;
  }
  const stars = starRating({
    secondsLeft: G.secondsLeft, secondsTotal: G.secondsTotal,
    cracks: G.cracks, hintsUsed: G.hintsUsed,
  });
  if (typeof G.sceneIndex === "number" && G.mode === "campaign") {
    G.progress.stars[G.sceneIndex] = Math.max(G.progress.stars[G.sceneIndex] || 0, stars);
  }
  G.progress.best = Math.max(G.progress.best, G.score);
  saveProgress(G.progress);
  const isBoss = G.sceneIndex === "boss";
  const nextIndex = isBoss ? 0 : (G.sceneIndex + 1) % SCENES.length;
  showOverlay(`
    <div class="sheet">
      <h2>${isBoss ? "👑 BOSS CANVAS HONEST AT LAST" : "🖼 PAINTING RESTORED"}</h2>
      <p class="sub">${G.painting.scene.name} — all ${G.lies.length} lies found. The twins agree again.</p>
      <div class="stars">${"★".repeat(stars)}${"☆".repeat(3 - stars)}</div>
      <div class="stats">
        <div class="stat"><b>${G.score.toLocaleString("en-US")}</b><span>SCORE</span></div>
        <div class="stat"><b>×${G.bestStreak}</b><span>BEST STREAK</span></div>
        <div class="stat"><b>${G.cracks}/3</b><span>FRAME CRACKS</span></div>
        <div class="stat"><b>+${timeBonus}</b><span>TIME BONUS</span></div>
        <div class="stat"><b>${Object.keys(G.progress.stars).length}/24</b><span>SCENES HUNG</span></div>
      </div>
      <button class="big-btn" id="ov-next">${isBoss ? "Back to Scene 1" : `Next: ${SCENES[nextIndex].name} →`}</button>
      <button class="big-btn ghost" id="ov-gallery">🏛 Gallery map</button>
      ${!isBoss && G.sceneIndex === SCENES.length - 1 ? '<button class="big-btn" id="ov-boss">👑 Face the boss canvas</button>' : ""}
    </div>`);
  $("ov-next").addEventListener("click", () => loadScene(nextIndex));
  $("ov-gallery").addEventListener("click", showGallery);
  const bossBtn = $("ov-boss");
  if (bossBtn) bossBtn.addEventListener("click", () => loadScene("boss"));
  syncHud();
}

function ruinedCanvas() {
  G.finished = true; G.playing = false;
  sounds.ruined();
  showOverlay(`
    <div class="sheet">
      <h2>💥 CANVAS RUINED</h2>
      <p class="sub">Three cracks and the frame gives up. ${remaining()} of ${G.lies.length} lies in
      ${G.painting.scene.name} stay smug — this time.</p>
      <div class="stats">
        <div class="stat"><b>${foundCount()}/${G.lies.length}</b><span>LIES FOUND</span></div>
        <div class="stat"><b>${G.score.toLocaleString("en-US")}</b><span>SCORE</span></div>
        <div class="stat"><b>×${G.bestStreak}</b><span>BEST STREAK</span></div>
      </div>
      <button class="big-btn" id="ov-retry">↻ Repaint &amp; retry</button>
      <button class="big-btn ghost" id="ov-gallery">🏛 Gallery map</button>
    </div>`);
  $("ov-retry").addEventListener("click", () => loadScene(G.sceneIndex));
  $("ov-gallery").addEventListener("click", showGallery);
}

function timeOut() {
  G.finished = true; G.playing = false;
  sounds.ruined();
  const blitz = G.mode === "blitz";
  showOverlay(`
    <div class="sheet">
      <h2>${blitz ? "⚡ BLITZ OVER" : "⏰ THE GALLERY CLOSES"}</h2>
      <p class="sub">${blitz
        ? `${G.scenesCleared} painting${G.scenesCleared === 1 ? "" : "s"} restored inside 90 seconds.`
        : `Time ran out on ${G.painting.scene.name} with ${remaining()} lies still hiding.`}</p>
      <div class="stats">
        <div class="stat"><b>${G.score.toLocaleString("en-US")}</b><span>SCORE</span></div>
        <div class="stat"><b>${foundCount()}/${G.lies.length}</b><span>THIS PAINTING</span></div>
        <div class="stat"><b>×${G.bestStreak}</b><span>BEST STREAK</span></div>
      </div>
      <button class="big-btn" id="ov-retry">↻ Try again</button>
      <button class="big-btn ghost" id="ov-gallery">🏛 Gallery map</button>
    </div>`);
  $("ov-retry").addEventListener("click", () => { G.score = blitz ? 0 : G.score; G.scenesCleared = 0; loadScene(G.sceneIndex); });
  $("ov-gallery").addEventListener("click", showGallery);
}

function showGallery() {
  G.playing = false;
  const cards = SCENES.map((scene, i) => `
    <button class="scene-card" data-scene="${i}">
      <canvas class="thumb" data-thumb="${i}" width="176" height="92" aria-hidden="true"></canvas>
      <span class="num">${i + 1} · ${WINGS[Math.floor(i / 6)]}</span>
      <span class="name">${scene.name}</span>
      <span class="meta">${scene.lies} lies</span>
      <span class="card-stars">${"★".repeat(G.progress.stars[i] || 0)}${"☆".repeat(3 - (G.progress.stars[i] || 0))}</span>
    </button>`).join("");
  showOverlay(`
    <div class="sheet gallery-sheet">
      <h2>🏛 THE GALLERY MAP</h2>
      <p class="sub">24 scenes in 4 wings · 312 differences · 9 lie types — vanished, recolored, resized, moved,
      mirrored, appeared, faded, gilded, upended. Every wrong guess cracks both paintings.</p>
      <div class="gallery-grid">${cards}
        <button class="scene-card boss" data-scene="boss">
          <span class="num">FINAL CANVAS</span>
          <span class="name">👑 ${BOSS.name} — 24 lies, every trick at once</span>
        </button>
      </div>
      <button class="big-btn ghost" id="ov-close">← Back to the painting</button>
    </div>`);
  // Real miniature renders of each painting's own code, not placeholder art.
  document.querySelectorAll("canvas[data-thumb]").forEach((canvas) => {
    const i = Number(canvas.dataset.thumb);
    const painting = buildPainting(SCENES[i], hashSeed(`liars-gallery-${i}-${params.get("seed") || "ryu"}`));
    const ctx = canvas.getContext("2d");
    ctx.scale(canvas.width / PANEL_W, canvas.height / PANEL_H);
    paintPanel(ctx, painting, painting.props, 1200);
  });
  document.querySelectorAll(".scene-card").forEach((card) =>
    card.addEventListener("click", () => {
      G.mode = "campaign"; syncModes();
      loadScene(card.dataset.scene === "boss" ? "boss" : Number(card.dataset.scene));
    }));
  $("ov-close").addEventListener("click", () => { hideOverlay(); if (!G.finished) G.playing = true; });
}

// ---- drawing overlays on the twins ----------------------------------------

function drawMarkers(ctx, t) {
  for (const lie of G.lies) {
    if (!lie.found) continue;
    const pulse = 1 + Math.sin(t / 380 + lie.id) * 0.05;
    ctx.save();
    ctx.strokeStyle = "#ffd97a"; ctx.lineWidth = 4;
    ctx.shadowColor = "rgba(255,200,80,.9)"; ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.arc(lie.x, lie.y, lie.r * pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(lie.x, lie.y, lie.r * pulse - 5, 0, Math.PI * 2); ctx.stroke();
    // check badge
    const bx = lie.x + lie.r * 0.72, by = lie.y - lie.r * 0.72;
    ctx.fillStyle = "#2e9e5e"; ctx.beginPath(); ctx.arc(bx, by, 11, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(bx - 5, by); ctx.lineTo(bx - 1.5, by + 4); ctx.lineTo(bx + 5.5, by - 4.5); ctx.stroke();
    ctx.restore();
  }
  // hint pulse: a shrinking cyan ring homing in on one lie
  if (G.hintPulse) {
    const age = (t - G.hintPulse.born) / 1000;
    if (age > 2.6) G.hintPulse = null;
    else {
      const lie = G.hintPulse.lie;
      ctx.save();
      ctx.strokeStyle = "#62d8f2"; ctx.lineWidth = 3.4; ctx.setLineDash([8, 6]);
      ctx.shadowColor = "rgba(98,216,242,.9)"; ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.arc(lie.x, lie.y, lie.r + 46 * (1 - age / 2.6) + Math.sin(t / 140) * 4, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
  }
  // mercy ink: unfound lies shimmer faintly for a breath every 40 seconds
  const mercyPhase = G.elapsed % 40;
  if (G.playing && G.elapsed > 38 && mercyPhase < 1.6) {
    ctx.save();
    ctx.globalAlpha = 0.35 * Math.sin((mercyPhase / 1.6) * Math.PI);
    ctx.fillStyle = "#fff3c4";
    for (const lie of G.lies) if (!lie.found) {
      ctx.beginPath(); ctx.arc(lie.x, lie.y, 7, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  // flashes: gold burst on a find, red X on a misclick
  G.flashes = G.flashes.filter((f) => t - f.born < 650);
  for (const f of G.flashes) {
    const age = (t - f.born) / 650;
    ctx.save(); ctx.globalAlpha = 1 - age;
    if (f.kind === "found") {
      ctx.strokeStyle = "#ffe98a"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r + age * 34, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(f.x + Math.cos(a) * (f.r + age * 20), f.y + Math.sin(a) * (f.r + age * 20));
        ctx.lineTo(f.x + Math.cos(a) * (f.r + 14 + age * 30), f.y + Math.sin(a) * (f.r + 14 + age * 30));
        ctx.stroke();
      }
    } else {
      ctx.strokeStyle = "#ff5d6c"; ctx.lineWidth = 5; ctx.lineCap = "round";
      const s = 15 + age * 6;
      ctx.beginPath();
      ctx.moveTo(f.x - s, f.y - s); ctx.lineTo(f.x + s, f.y + s);
      ctx.moveTo(f.x + s, f.y - s); ctx.lineTo(f.x - s, f.y + s);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawCracks(ctx) {
  // The hook, made physical: each wrong guess is an impact point, and the
  // same spiderweb of glass cracks spreads across BOTH twins. Later cracks
  // reach farther, so the third mistake visibly threatens the whole pane.
  const points = G.crackPoints.length ? G.crackPoints
    : Array.from({ length: G.cracks }, (_, i) => [{x:118,y:74},{x:452,y:356},{x:286,y:190}][i]);
  points.slice(0, 3).forEach((point, index) => {
    const reach = 92 + index * 46;
    const rng = (() => { let a = (point.x * 73856093 ^ point.y * 19349663 ^ (index + 1) * 83492791) >>> 0;
      return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })();
    for (const [color, width, offset] of [["rgba(8,4,18,.88)", 3.2, 1.2], ["rgba(235,248,255,.96)", 1.6, 0]]) {
      ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.shadowColor = "rgba(190,230,255,.8)"; ctx.shadowBlur = offset ? 0 : 5;
      const local = (() => { let a = (point.x * 73856093 ^ point.y * 19349663 ^ (index + 1) * 83492791) >>> 0;
        return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
          t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })();
      for (let arm = 0; arm < 10; arm++) {
        let angle = (arm / 10) * Math.PI * 2 + local() * .28;
        let x = point.x + offset, y = point.y + offset;
        const length = reach * (.55 + local() * .65);
        ctx.beginPath(); ctx.moveTo(x, y);
        for (let step = 0; step < 7; step++) {
          angle += (local() - .5) * .1;
          x += Math.cos(angle) * length / 7; y += Math.sin(angle) * length / 7;
          ctx.lineTo(x, y);
          if (step === 2 || step === 4) {
            const branch = angle + (local() < .5 ? -1 : 1) * (.55 + local() * .5);
            ctx.moveTo(x, y);
            ctx.lineTo(x + Math.cos(branch) * (22 + local() * 34), y + Math.sin(branch) * (22 + local() * 34));
            ctx.moveTo(x, y);
          }
        }
        ctx.stroke();
      }
      // concentric fracture rings around the impact
      for (const r of [15, 32, 54 + index * 14]) {
        ctx.beginPath();
        for (let i = 0; i <= 14; i++) {
          const a = (i / 14) * Math.PI * 2, rr = r * (.78 + ((i * 37 + index * 13) % 10) / 24);
          const x = point.x + offset + Math.cos(a) * rr, y = point.y + offset + Math.sin(a) * rr * .78;
          i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.save();
    ctx.fillStyle = "rgba(240,250,255,.95)";
    ctx.beginPath(); ctx.arc(point.x, point.y, 5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  });
}

function drawReticle(ctx, side) {
  const r = G.reticle;
  if (!r.visible || r.side !== side) return;
  ctx.save();
  ctx.strokeStyle = "#62d8f2"; ctx.lineWidth = 2.6;
  ctx.shadowColor = "rgba(98,216,242,.8)"; ctx.shadowBlur = 8;
  ctx.beginPath(); ctx.arc(r.x, r.y, 24, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  for (const [dx, dy] of [[-34, 0], [34, 0], [0, -34], [0, 34]]) {
    ctx.moveTo(r.x + dx * 0.72, r.y + dy * 0.72); ctx.lineTo(r.x + dx, r.y + dy);
  }
  ctx.stroke();
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(r.x, r.y, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

const magnifierCopy = document.createElement("canvas");
magnifierCopy.width = PANEL_W; magnifierCopy.height = PANEL_H;
function drawMagnifier(ctx, canvas, side) {
  if (!G.mouse.magnify || G.mouse.side !== side) return;
  const { x, y } = G.mouse, R = 92, zoom = 1.9;
  magnifierCopy.getContext("2d").drawImage(canvas, 0, 0);
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.clip();
  ctx.drawImage(magnifierCopy, x - R / zoom, y - R / zoom, (R * 2) / zoom, (R * 2) / zoom, x - R, y - R, R * 2, R * 2);
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = "#e8b64c"; ctx.lineWidth = 5;
  ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 12;
  ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "#8a6414"; ctx.lineWidth = 9; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x + R * 0.72, y + R * 0.72); ctx.lineTo(x + R * 1.18, y + R * 1.18); ctx.stroke();
  ctx.restore();
}

function draw(t) {
  paintPanel(leftCtx, G.painting, G.painting.props.filter((p) => p.s > 0.01), t);
  paintPanel(rightCtx, G.painting, G.rightProps, t);
  for (const [ctx, canvas, side] of [[leftCtx, leftCanvas, "left"], [rightCtx, rightCanvas, "right"]]) {
    drawMarkers(ctx, t);
    drawCracks(ctx);
    drawReticle(ctx, side);
    drawMagnifier(ctx, canvas, side);
  }
}

// ---- clock -----------------------------------------------------------------

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (G.playing && !G.finished && !SHOT) {
    G.elapsed += dt;
    if (G.mode !== "zen") {
      G.secondsLeft -= dt;
      const whole = Math.ceil(G.secondsLeft);
      if (whole <= 10 && whole > 0 && whole !== G.lastTickSecond) { G.lastTickSecond = whole; sounds.tick(); }
      if (G.secondsLeft <= 0) { G.secondsLeft = 0; timeOut(); }
    }
    syncHud();
  }
  draw(now);
  requestAnimationFrame(frame);
}

// ---- input -----------------------------------------------------------------

function canvasPoint(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * PANEL_W,
    y: ((event.clientY - rect.top) / rect.height) * PANEL_H,
  };
}
for (const [canvas, side] of [[leftCanvas, "left"], [rightCanvas, "right"]]) {
  canvas.addEventListener("click", (event) => {
    const p = canvasPoint(event, canvas);
    G.reticle = { x: p.x, y: p.y, side, visible: true };
    markAt(p.x, p.y, side);
  });
  canvas.addEventListener("mousemove", (event) => {
    const p = canvasPoint(event, canvas);
    G.mouse.x = p.x; G.mouse.y = p.y; G.mouse.side = side;
  });
  canvas.addEventListener("mouseleave", () => { if (G.mouse.side === side) G.mouse.side = null; });
  canvas.addEventListener("focus", () => { G.reticle.side = side; G.reticle.visible = true; });
}

window.addEventListener("keydown", (event) => {
  const r = G.reticle, step = event.shiftKey ? 42 : 16;
  if (event.key.startsWith("Arrow")) {
    event.preventDefault(); r.visible = true;
    if (event.key === "ArrowLeft") r.x = Math.max(16, r.x - step);
    if (event.key === "ArrowRight") r.x = Math.min(PANEL_W - 16, r.x + step);
    if (event.key === "ArrowUp") r.y = Math.max(16, r.y - step);
    if (event.key === "ArrowDown") r.y = Math.min(PANEL_H - 16, r.y + step);
    G.mouse.x = r.x; G.mouse.y = r.y; G.mouse.side = r.side;
  } else if (event.key === "Enter" && r.visible) {
    markAt(r.x, r.y, r.side);
  } else if (event.key === "Tab") {
    event.preventDefault();
    r.side = r.side === "left" ? "right" : "left"; r.visible = true;
    (r.side === "left" ? leftCanvas : rightCanvas).focus();
  } else if (event.key === " ") {
    event.preventDefault();
    G.mouse.magnify = true;
    if (!G.mouse.side) { G.mouse.x = r.x; G.mouse.y = r.y; G.mouse.side = r.side; }
  } else if (event.key.toLowerCase() === "h") useHint();
  else if (event.key.toLowerCase() === "n" && typeof G.sceneIndex === "number") loadScene((G.sceneIndex + 1) % SCENES.length);
  else if (event.key.toLowerCase() === "g") showGallery();
});
window.addEventListener("keyup", (event) => { if (event.key === " ") G.mouse.magnify = false; });

$("hint-btn").addEventListener("click", useHint);
$("gallery-btn").addEventListener("click", showGallery);
$("boss-btn").addEventListener("click", () => loadScene("boss"));
document.querySelectorAll("#modes .mode").forEach((button) =>
  button.addEventListener("click", () => {
    G.mode = button.dataset.mode;
    G.score = 0; G.streak = 0; G.scenesCleared = 0;
    syncModes();
    loadScene(G.mode === "daily" ? dailySceneIndex() : G.sceneIndex === "boss" ? 0 : G.sceneIndex);
  }));

// ---- screenshot states: real game states, dealt deterministically ---------
function applyShot() {
  if (SHOT === "play") {
    loadScene(17); // Saffron Bazaar: dense street, mid-hunt, glass already cracking
    G.lies.slice(0, 5).forEach((lie) => { lie.found = true; });
    G.score = 2480; G.streak = 5; G.bestStreak = 5; G.cracks = 2; G.hints = 2;
    G.crackPoints = [{ x: 112, y: 82 }, { x: 468, y: 348 }];
    G.secondsLeft = 118; G.secondsTotal = 208;
    G.reticle = { x: 392, y: 168, side: "right", visible: true };
    toast("✗ Wrong guess — both paintings crack · 2/3", 60000);
  } else if (SHOT === "boss") {
    loadScene("boss");
    G.lies.slice(0, 8).forEach((lie) => { lie.found = true; });
    G.score = 4860; G.streak = 8; G.bestStreak = 8; G.cracks = 2; G.hints = 2;
    G.crackPoints = [{ x: 96, y: 360 }, { x: 478, y: 76 }];
    G.secondsLeft = 226; G.secondsTotal = 384;
    toast("👑 Boss canvas — 16 lies still hiding", 60000);
  } else if (SHOT === "gallery") {
    loadScene(17);
    G.progress.stars = { 0: 3, 1: 2, 2: 3, 3: 1, 4: 2, 5: 3, 6: 2, 8: 3, 12: 2, 17: 1 };
    showGallery();
  } else if (SHOT === "blitz") {
    G.mode = "blitz"; syncModes();
    loadScene(14); // Moonlit Reef under the 90-second clock, magnifier raised
    G.lies.slice(0, 5).forEach((lie) => { lie.found = true; });
    G.score = 3920; G.streak = 5; G.bestStreak = 9; G.cracks = 1; G.hints = 1;
    G.crackPoints = [{ x: 86, y: 78 }];
    G.secondsLeft = 47; G.secondsTotal = 90; G.scenesCleared = 2;
    G.mouse = { x: 438, y: 176, side: "right", magnify: true };
    toast("⚡ Blitz — 2 paintings cleared · 47s left", 60000);
  }
  G.playing = ["play", "boss", "blitz"].includes(SHOT);
  syncHud();
}

if (SHOT) applyShot();
else loadScene(1);
requestAnimationFrame(frame);
