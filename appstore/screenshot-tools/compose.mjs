// Adds the caption and phone frame around each capture. Usage: node compose.mjs  (iPhone 6.9", 1320x2868)
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const require = createRequire(process.env.PLAYWRIGHT_FROM || "/Users/mattbrown/repos/intentus/node_modules/");
const { chromium } = require("playwright-core");
const here = path.dirname(new URL(import.meta.url).pathname);
const shots = JSON.parse(fs.readFileSync(`${here}/shots.json`, "utf8"));
const OUT = path.resolve(here, "../screenshots/iphone-6.9");
fs.mkdirSync(OUT, { recursive: true });
const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await (await browser.newContext({ viewport: { width: 440, height: 956 }, deviceScaleFactor: 3 })).newPage();
for (const shot of shots) {
  if (shot.devices && !shot.devices.includes("iphone")) continue;
  const img = fs.readFileSync(`${here}/out/raw-iphone/${shot.name}.png`).toString("base64");
  await page.setContent(`<!doctype html><meta charset="utf-8"><style>
    html,body{margin:0;width:440px;height:956px;overflow:hidden}
    body{background:radial-gradient(120% 60% at 50% 0%,#1d2a52 0%,#0d1326 55%,#080c18 100%);font-family:-apple-system,"SF Pro Display","Helvetica Neue",sans-serif;color:#f4f6ff;display:flex;flex-direction:column;align-items:center}
    .glow{position:absolute;left:50%;top:150px;width:520px;height:520px;transform:translateX(-50%);background:radial-gradient(circle,rgba(255,140,80,.20),rgba(255,140,80,0) 62%);pointer-events:none}
    h1{margin:54px 28px 0;font-size:35px;line-height:1.06;font-weight:800;letter-spacing:-.6px;text-align:center}
    p{margin:10px 34px 0;font-size:17px;line-height:1.3;color:#aab4d4;text-align:center;font-weight:500}
    .phone{position:absolute;left:50%;bottom:-2px;transform:translateX(-50%);width:356px;height:774px;border-radius:44px 44px 0 0;padding:9px 9px 0;background:#05070d;box-shadow:0 0 0 1.5px rgba(255,255,255,.16),0 30px 80px rgba(0,0,0,.6);box-sizing:border-box}
    .screen{width:338px;height:765px;border-radius:36px 36px 0 0;overflow:hidden;background:#0b1020;padding-top:31px;box-sizing:border-box}
    .phone img{display:block;width:338px;height:734px;object-fit:cover;object-position:top}
    .bar{position:absolute;left:50%;top:18px;transform:translateX(-50%);width:96px;height:26px;border-radius:14px;background:#05070d}
  </style><div class="glow"></div><h1>${esc(shot.title)}</h1><p>${esc(shot.sub)}</p><div class="phone"><div class="screen"><img src="data:image/png;base64,${img}"></div><div class="bar"></div></div>`);
  await page.waitForFunction(() => document.images[0]?.complete && document.images[0].naturalWidth > 0);
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/${shot.name}.png` });
  console.log("composed", shot.name);
}
await browser.close();
