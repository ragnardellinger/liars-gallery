// Liar's Gallery — every twin painting hides its lies.
// 24 scenes in 4 wings, 312 differences, a 24-lie boss canvas, 4 modes
// (Campaign, Blitz 90s, Daily Twin, Zen), nine lie types, cracking glass,
// mercy ink
// and a magnifier. The playable game is the static site under game/; this
// program hands it in by copying game/ and screenshots/ to the output
// directory and writing dossier.json with the vendored make.fun library.
//
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play locally: node serve.ts   (then open the address it prints)

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError, type DossierCaps } from "./vendor/makefun-game.ts";

const root = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function measure(dir: string): { files: number; bytes: number } {
  let files = 0, bytes = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      const sub = measure(path);
      files += sub.files; bytes += sub.bytes;
    } else if (entry.isFile()) {
      files++; bytes += statSync(path).size;
    }
  }
  return { files, bytes };
}

function handIn(): void {
  const gameDir = join(root, "game");
  const shotsDir = join(root, "screenshots");
  if (!existsSync(join(gameDir, "index.html"))) {
    console.error("main.ts: game/index.html is missing — nothing to hand in");
    process.exitCode = 1;
    return;
  }
  const shots = existsSync(shotsDir)
    ? readdirSync(shotsDir).filter((name) => !name.startsWith(".")).sort()
    : [];
  if (shots.length < 3 || shots.length > 4) {
    console.error(`main.ts: screenshots/ holds ${shots.length} images; the gate asks for 3 or 4`);
    process.exitCode = 1;
    return;
  }
  for (const shot of shots) {
    const size = statSync(join(shotsDir, shot)).size;
    if (size > caps.screenshots.max_bytes) {
      console.error(`main.ts: screenshots/${shot} is ${size} bytes; the cap is ${caps.screenshots.max_bytes}`);
      process.exitCode = 1;
      return;
    }
  }
  const game = measure(gameDir);
  if (game.files > caps.game_max_files || game.bytes > caps.game_max_bytes) {
    console.error(`main.ts: game/ is ${game.files} files / ${game.bytes} bytes, over the caps`);
    process.exitCode = 1;
    return;
  }
  mkdirSync(outDir, { recursive: true });
  cpSync(gameDir, join(outDir, "game"), { recursive: true });
  cpSync(shotsDir, join(outDir, "screenshots"), { recursive: true });
  let dossier: string;
  try {
    dossier = buildDossier(outDir, caps);
  } catch (error) {
    if (error instanceof DossierError) {
      console.error(`main.ts: dossier refused: ${error.message}`);
      process.exitCode = 1;
      return;
    }
    throw error;
  }
  writeFileSync(join(outDir, "dossier.json"), dossier);
  console.log(
    `Liar's Gallery handed in: ${game.files} game files (${game.bytes} bytes), ` +
    `${shots.length} screenshots, dossier ${Buffer.byteLength(dossier)} bytes -> ${outDir}`,
  );
}

handIn();
