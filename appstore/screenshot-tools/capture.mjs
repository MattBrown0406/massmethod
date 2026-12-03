// Renders the app with the sample athlete (seed.js) for each entry in shots.json.
// Usage: node capture.mjs <iphone|duo|ipad> [shot-name]
// Needs playwright-core (any local install; set PLAYWRIGHT_FROM to its node_modules folder) and Google Chrome.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const require = createRequire(process.env.PLAYWRIGHT_FROM || "/Users/mattbrown/repos/intentus/node_modules/");
const { chromium } = require("playwright-core");
const here = path.dirname(new URL(import.meta.url).pathname);
const ROOT = path.resolve(here, "../..");
const device = process.argv[2] || "iphone";
const only = process.argv[3];
const DEVICES = {
  iphone: { viewport: { width: 440, height: 956 }, deviceScaleFactor: 3, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148" },
  duo: { viewport: { width: 951, height: 669 }, deviceScaleFactor: 3, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 27_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148" },
  ipad: { viewport: { width: 1024, height: 1366 }, deviceScaleFactor: 2, userAgent: "Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148" }
};
const OUT = `${here}/out/raw-${device}`;
fs.mkdirSync(OUT, { recursive: true });
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".svg": "image/svg+xml", ".wav": "audio/wav", ".json": "application/json" };
const server = http.createServer((req, res) => {
  const url = req.url.split("?")[0];
  const file = path.join(ROOT, decodeURIComponent(url === "/" ? "/index.html" : url));
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "Content-Type": types[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
}).listen(0, "127.0.0.1");
await new Promise((r) => server.once("listening", r));
const browser = await chromium.launch({ channel: "chrome", headless: true });
const context = await browser.newContext({ ...DEVICES[device], isMobile: true, hasTouch: true });
const page = await context.newPage();
// Same Saturday as the first set, so "this week" has five logged sessions.
await page.clock.setFixedTime(new Date(process.env.SHOT_DATE || "2026-11-28T10:00:00"));
page.on("pageerror", (e) => console.log("pageerror", e.message));
page.on("console", (m) => { if (m.text().startsWith("no card")) console.log(m.text()); });
page.on("dialog", (d) => d.accept());
await page.goto(`http://127.0.0.1:${server.address().port}/`);
const seed = fs.readFileSync(`${here}/seed.js`, "utf8");
const shots = JSON.parse(fs.readFileSync(`${here}/shots.json`, "utf8"));
for (const shot of shots) {
  if (only && shot.name !== only) continue;
  if (shot.devices && !shot.devices.includes(device)) continue;
  await page.evaluate(seed);
  await page.evaluate("window.scrollTo(0, 0)");
  if (shot.js) await page.evaluate(shot.js);
  await page.waitForTimeout(350);
  const offset = shot.offset ?? 12;
  if (shot.scrollText) await page.evaluate(([text, offset]) => { const el = [...document.querySelectorAll("#app section.card, #app article.card")].filter((node) => node.textContent.includes(text)).sort((a, b) => a.textContent.length - b.textContent.length)[0]; if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - offset); else console.log("no card with", text); }, [shot.scrollText, offset]);
  else if (shot.scrollTo) await page.evaluate(([sel, offset]) => { const el = document.querySelector(sel); if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - offset); else console.log("no card with", sel); }, [shot.scrollTo, offset]);
  await page.waitForTimeout(250);
  await page.screenshot({ path: `${OUT}/${shot.name}.png` });
  console.log("captured", device, shot.name);
}
await browser.close();
server.close();
