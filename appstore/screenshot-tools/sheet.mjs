// Contact sheet for reviewing a folder of screenshots. Usage: node sheet.mjs <dir> <out.png> [name-filter] [columns]
import fs from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(process.env.PLAYWRIGHT_FROM || "/Users/mattbrown/repos/intentus/node_modules/");
const { chromium } = require("playwright-core");
const [dir, out, pattern = "", cols = "5"] = process.argv.slice(2);
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".png") && f.includes(pattern)).sort();
const imgs = files.map((f) => `<figure><img src="data:image/png;base64,${fs.readFileSync(`${dir}/${f}`).toString("base64")}"><figcaption>${f}</figcaption></figure>`).join("");
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 1800, height: 900 } });
await page.setContent(`<style>body{margin:0;background:#333;display:grid;grid-template-columns:repeat(${cols},1fr);gap:10px;padding:10px;font:14px sans-serif;color:#fff}figure{margin:0}img{width:100%}</style>${imgs}`);
await page.waitForTimeout(500);
await page.screenshot({ path: out, fullPage: true });
await browser.close();
