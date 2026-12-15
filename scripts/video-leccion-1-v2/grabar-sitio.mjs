// Graba clips reales del sitio en un viewport de móvil 9:16 con el screencast de CDP.
import { createRequire } from "node:module";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const BASE = process.argv[2] ?? "http://localhost:3100";
const OUT = (await import("node:path")).resolve(process.argv[3] ?? "./clips");
const LESSON = `${BASE}/diseno-sistemas/que-es-diseno-de-sistemas`;
const W = 432, H = 768, DPR = 2.5;

const browser = await chromium.launch();
const META = fs.existsSync(`${OUT}/meta.json`) ? JSON.parse(fs.readFileSync(`${OUT}/meta.json`, "utf8")) : {};

const ONLY = process.env.ONLY;
async function clip(name, setup, actions) {
  if (ONLY && ONLY !== name) return;
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DPR, colorScheme: "light", hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  await page.goto(setup.url ?? LESSON, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  // indicador de toque, como en una grabación de pantalla del teléfono
  await page.addStyleTag({ content: `.tap{position:fixed;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:rgba(17,19,24,.28);border:2px solid rgba(255,255,255,.9);pointer-events:none;z-index:99999;animation:tap .5s ease-out forwards}@keyframes tap{0%{transform:scale(.5);opacity:1}100%{transform:scale(1.4);opacity:0}}` });
  if (setup.scrollTo) {
    await page.evaluate(([sel, off]) => {
      const el = typeof sel === "string" ? document.querySelector(sel) : null;
      const y = el ? el.getBoundingClientRect().top + scrollY - off : sel;
      scrollTo({ top: y, behavior: "instant" });
    }, [setup.scrollTo, setup.offset ?? 80]);
  }
  await page.addStyleTag({ content: `.xl\\:hidden{display:none!important}` });
  await page.waitForTimeout(600);
  const dir = `${OUT}/${name}`;
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const cdp = await ctx.newCDPSession(page);
  const frames = [];
  cdp.on("Page.screencastFrame", async (f) => {
    const i = frames.length;
    fs.writeFileSync(`${dir}/${String(i).padStart(5, "0")}.jpg`, Buffer.from(f.data, "base64"));
    frames.push(f.metadata.timestamp);
    await cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {});
  });
  await cdp.send("Page.startScreencast", { format: "jpeg", quality: 92, maxWidth: W * DPR, maxHeight: H * DPR, everyNthFrame: 1 });
  const t0 = Date.now() / 1000;
  const meta = { taps: [], rects: {} };
  const rect = async (key, locator) => { const b = await locator.boundingBox(); meta.rects[key] = b; };
  const tap = async (locator) => {
    meta.taps.push(Date.now() / 1000);
    const box = await locator.boundingBox();
    const x = box.x + box.width / 2, y = box.y + box.height / 2;
    await page.evaluate(([x, y]) => { const d = document.createElement("div"); d.className = "tap"; d.style.left = x + "px"; d.style.top = y + "px"; document.body.appendChild(d); setTimeout(() => d.remove(), 600); }, [x, y]);
    await page.waitForTimeout(90);
    await locator.click();
  };
  await actions(page, tap, rect);
  const tEnd = Date.now() / 1000;
  await cdp.send("Page.stopScreencast");
  await page.waitForTimeout(200);
  // concat con duraciones reales -> 30 fps constantes
  const lines = [];
  for (let i = 0; i < frames.length; i++) {
    const d = (i + 1 < frames.length ? frames[i + 1] : tEnd) - frames[i];
    lines.push(`file '${dir}/${String(i).padStart(5, "0")}.jpg'`, `duration ${Math.max(0.001, d).toFixed(4)}`);
  }
  lines.push(`file '${dir}/${String(frames.length - 1).padStart(5, "0")}.jpg'`);
  fs.writeFileSync(`${dir}/list.txt`, lines.join("\n"));
  execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", `${dir}/list.txt`, "-vf", "fps=30,scale=1080:1920:flags=lanczos,format=yuv420p", "-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "24", "-row-mt", "1", "-deadline", "realtime", "-cpu-used", "8", `${OUT}/${name}.webm`]);
  meta.taps = meta.taps.map((x) => +(x - frames[0]).toFixed(3));
  meta.duration = +(tEnd - frames[0]).toFixed(3);
  META[name] = meta;
  fs.writeFileSync(`${OUT}/meta.json`, JSON.stringify(META, null, 1));
  console.log(name, frames.length, "cuadros", (tEnd - t0).toFixed(1), "s");
  await ctx.close();
}

const btn = (page, re) => page.getByRole("button", { name: re }).first();

await clip("escala", { scrollTo: "#misma-app-otra-escala", offset: 70 }, async (page, tap, rect) => {
  await rect("fig", page.locator("figure").first());
  await page.waitForTimeout(1800);
  await tap(btn(page, /Siguiente/));
  await page.waitForTimeout(2600);
  await tap(btn(page, /Siguiente/));
  await page.waitForTimeout(3200);
});

await clip("fases", { scrollTo: "#como-es-la-entrevista", offset: 40 }, async (page, tap, rect) => {
  await rect("bar", page.locator('[aria-label="Fases de la entrevista"]'));
  await rect("panel", page.locator("#fase-panel"));
  await page.waitForTimeout(900);
  const tabs = page.locator('[aria-label="Fases de la entrevista"] [role="tab"], [aria-label="Fases de la entrevista"] button');
  const n = await tabs.count();
  for (let i = 0; i < n; i++) {
    await tap(tabs.nth(i));
    await page.waitForTimeout(1300);
  }
  await page.waitForTimeout(500);
});

await clip("eventual", { scrollTo: "#que-es-la-consistencia-eventual", offset: -40 }, async (page, tap, rect) => {
  const like = btn(page, /Dar like/);
  const bb = await like.boundingBox();
  await page.evaluate((y) => scrollBy(0, y - 560), bb.y);
  await page.waitForTimeout(300);
  await rect("like", like);
  await page.waitForTimeout(500);
  await tap(like);
  await page.waitForTimeout(700);
  await tap(like);
  await page.waitForTimeout(3600);
  await tap(btn(page, /Cortar la red/));
  await page.waitForTimeout(600);
  await tap(like);
  await page.waitForTimeout(2200);
});

await clip("portada", { url: BASE }, async (page) => {
  await page.waitForTimeout(1200);
  for (let i = 0; i < 40; i++) { await page.mouse.wheel(0, 22); await page.waitForTimeout(40); }
  await page.waitForTimeout(1200);
});


for (const [name, idx] of [["ev-corte", 0], ["fuerte-corte", 1]]) {
  await clip(name, {}, async (page, tap, rect) => {
    const like = page.getByRole("button", { name: /Dar like/ }).nth(idx);
    const cut = page.getByRole("button", { name: /Cortar la red/ }).nth(idx);
    await like.scrollIntoViewIfNeeded();
    const bb = await like.boundingBox();
    await page.evaluate((y) => scrollBy(0, y - 560), bb.y);
    await page.waitForTimeout(300);
    await rect("like", like);
    await page.waitForTimeout(700);
    await tap(like);
    await page.waitForTimeout(3800);
    await tap(cut);
    await page.waitForTimeout(700);
    await tap(like);
    await page.waitForTimeout(3500);
  });
}

await clip("diagrama", { url: BASE, scrollTo: 430 }, async (page) => {
  await page.waitForTimeout(4500);
});

await browser.close();
