// Genera le grafiche social di D-Labdesign (1080×1350, 4:5) da HTML con Playwright.
// Uso: cd social/_sorgenti && npm i && node render.mjs batch-001
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../..');
const asset = (p) => pathToFileURL(resolve(root, 'src/assets', p)).href;
const font = (p) => pathToFileURL(resolve(here, 'node_modules', p)).href;
const LOGO = asset('logo/logo.svg');

const mese = process.argv[2] ?? 'batch-001';
const { SLIDES } = await import(`./${mese}.mjs`);

const css = `
@font-face{font-family:'Hanken';src:url(${font('@fontsource-variable/hanken-grotesk/files/hanken-grotesk-latin-wght-normal.woff2')}) format('woff2');font-weight:100 900}
@font-face{font-family:'Plex';src:url(${font('@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2')}) format('woff2');font-weight:400}
@font-face{font-family:'Plex';src:url(${font('@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2')}) format('woff2');font-weight:500}
:root{--lucido:#eeede8;--lucido2:#e6e5df;--ink:#14161a;--grafite:#3a3e44;--filo:#c9c8c2;--quota:#d6402b;--quotaT:#b4301e;--quotaC:#f0644a;--matita:#86857f;--grafC:#b9bcc2}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1350px;overflow:hidden}
body{font-family:'Hanken',sans-serif;color:var(--ink);background:var(--lucido);-webkit-font-smoothing:antialiased}
.s{position:relative;width:1080px;height:1350px;overflow:hidden}
.mono{font-family:'Plex',monospace;font-size:24px;letter-spacing:.08em;text-transform:uppercase;font-weight:500}
.bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.scrim{position:absolute;inset:0;background:linear-gradient(180deg,rgba(20,22,26,.55) 0%,rgba(20,22,26,0) 22%,rgba(20,22,26,0) 48%,rgba(20,22,26,.88) 100%)}
.dark{background:var(--ink);color:var(--lucido)}
.firma{position:absolute;display:flex;align-items:center;gap:18px}
.firma img{height:64px}
.top{position:absolute;left:72px;right:72px;top:64px;display:flex;justify-content:space-between;align-items:center}
h1{font-weight:640;letter-spacing:-.035em;line-height:.98}
h2{font-weight:620;letter-spacing:-.03em;line-height:1.02}
p.lead{font-size:38px;line-height:1.32;font-weight:420;letter-spacing:-.01em}
.q{color:var(--quota)}
/* cartiglio: il riquadro dei disegni tecnici */
.cart{position:absolute;left:72px;right:72px;bottom:72px;border:2px solid currentColor;display:grid;grid-template-columns:210px 1fr}
.cart>div{padding:26px 30px}
.cart .n{border-right:2px solid currentColor;display:flex;flex-direction:column;justify-content:space-between}
.cart .n b{font-family:'Plex';font-size:64px;font-weight:500;letter-spacing:0;line-height:1}
.cart p{font-size:34px;line-height:1.28;font-weight:430}
.cart .lab{margin-bottom:12px}
/* quota orizzontale */
.quota{position:absolute;height:28px;border-left:2px solid var(--quota);border-right:2px solid var(--quota)}
.quota::before{content:'';position:absolute;left:0;right:0;top:13px;border-top:2px solid var(--quota)}
.quota span{position:absolute;left:50%;top:-34px;transform:translateX(-50%);color:var(--quotaT);white-space:nowrap}
.frame{position:absolute;overflow:hidden;background:var(--lucido2)}
.frame img{width:100%;height:100%;object-fit:cover;display:block}
.num{font-family:'Plex';font-weight:500;color:var(--quota)}
`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
for (const s of SLIDES) {
  const out = resolve(root, 'social/productions', mese, s.file);
  mkdirSync(dirname(out), { recursive: true });
  const html = `<!doctype html><html lang="it"><head><meta charset="utf-8"><style>${css}${s.css ?? ''}</style></head><body>${s.html({ asset, LOGO })}</body></html>`;
  const tmp = resolve(here, '_slide.html');
  writeFileSync(tmp, html);
  await page.goto(pathToFileURL(tmp).href, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: out, type: 'png' });
  console.log('ok', s.file);
}
await browser.close();
rmSync(resolve(here, '_slide.html'), { force: true });
