// Graba /video/leccion-1 cuadro a cuadro con un reloj falso y lo pasa a ffmpeg.
// Uso: node grabar.mjs <url> <salida.mp4> [fps]   |   node grabar.mjs <url> --stills t1,t2,... <dir>
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
import { spawn } from "node:child_process";

const [url, out, arg3, arg4] = process.argv.slice(2);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2, colorScheme: "light", reducedMotion: "no-preference" });
await page.clock.install({ time: new Date("2026-12-12T12:00:00Z") });
await page.goto(url, { waitUntil: "networkidle" });
await page.waitForFunction(() => typeof window.__go === "function");
await page.evaluate(() => document.fonts.ready);
await page.clock.pauseAt(new Date("2026-12-12T12:00:05Z"));
await page.evaluate(() => window.__go());
const total = await page.evaluate(() => window.__DURATION);

if (out === "--stills") {
  const times = arg3.split(",").map(Number);
  let now = 0;
  for (const tt of times) {
    await page.clock.runFor(Math.round((tt - now) * 1000));
    now = tt;
    await page.screenshot({ path: `${arg4}/t${tt.toFixed(1)}.png` });
  }
} else {
  const fps = Number(arg3 ?? 30);
  const n = Math.ceil(total * fps);
  const ff = spawn("ffmpeg", ["-y", "-f", "image2pipe", "-framerate", String(fps), "-c:v", "png", "-i", "-",
    "-f", "lavfi", "-i", "anullsrc=channel_layout=stereo:sample_rate=48000",
    "-shortest", "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p", "-profile:v", "high",
    "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", out], { stdio: ["pipe", "inherit", "inherit"] });
  let acc = 0;
  for (let i = 0; i < n; i++) {
    const buf = await page.screenshot({ type: "png" });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
    // avanza exactamente 1/fps (acumulando para no derivar)
    const next = Math.round(((i + 1) * 1000) / fps);
    await page.clock.runFor(next - acc);
    acc = next;
    if (i % 150 === 0) console.error(`cuadro ${i}/${n}`);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on("close", r));
}
await browser.close();
