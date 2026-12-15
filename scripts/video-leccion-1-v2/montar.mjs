// Renderiza comp/index.html cuadro a cuadro y lo junta con el audio.
// node montar.mjs <salida.mp4> <audio.wav>   |   node montar.mjs --stills t1,t2 <dir>
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const here = path.dirname(new URL(import.meta.url).pathname);
const [a1, a2, a3] = process.argv.slice(2);
const meta = JSON.parse(fs.readFileSync(path.join(here, "clips/meta.json"), "utf8"));
const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required", "--allow-file-access-from-files"] });
const page = await browser.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 });
page.on("pageerror", (e) => console.error("pageerror", e.message));
await page.addInitScript((m) => { window.__META = m; }, meta);
await page.goto("file://" + path.join(here, "comp", process.env.PAGE ?? "index.html"));
await page.evaluate(() => window.__ready);
const total = await page.evaluate(() => window.__DURATION);
if (a1 === "--stills") {
  for (const tt of a2.split(",").map(Number)) {
    await page.evaluate((t) => window.__render(t), tt);
    await page.screenshot({ path: `${a3}/s${tt.toFixed(2)}.png` });
  }
} else {
  const fps = 30, n = Math.round(total * fps);
  const ff = spawn("ffmpeg", ["-loglevel", "error", "-y", "-f", "image2pipe", "-framerate", "30", "-c:v", "png", "-i", "-", "-i", a2,
    "-c:v", "libx264", "-preset", "slow", "-crf", "17", "-pix_fmt", "yuv420p", "-profile:v", "high",
    "-af", "loudnorm=I=-14:TP=-1.5:LRA=9", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", a1], { stdio: ["pipe", "inherit", "inherit"] });
  for (let i = 0; i < n; i++) {
    await page.evaluate((t) => window.__render(t), i / fps);
    const buf = await page.screenshot({ type: "png" });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
    if (i % 150 === 0) console.error(`cuadro ${i}/${n}`);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on("close", r));
}
await browser.close();
