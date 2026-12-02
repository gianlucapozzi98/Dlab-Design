// Presentazione PDF per il cliente (16:9) della produzione di un mese.
// Uso: cd social/_sorgenti && node presentazione.mjs 2026-12
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { writeFileSync, rmSync, readdirSync, statSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../..');
const mese = process.argv[2] ?? '2026-12';
const dir = resolve(root, 'social', mese);
const url = (p) => pathToFileURL(p).href;
const font = (p) => url(resolve(here, 'node_modules', p));
const LOGO = url(resolve(root, 'src/assets/logo/logo.svg'));
const { PRESENTAZIONE: P } = await import(`./${mese}-presentazione.mjs`);

const slidesOf = (item) => {
  const p = join(dir, item.path);
  return statSync(p).isDirectory()
    ? readdirSync(p).filter((f) => f.endsWith('.jpg')).sort().map((f) => url(join(p, f)))
    : [url(p)];
};

const css = `
@font-face{font-family:'Hanken';src:url(${font('@fontsource-variable/hanken-grotesk/files/hanken-grotesk-latin-wght-normal.woff2')}) format('woff2');font-weight:100 900}
@font-face{font-family:'Plex';src:url(${font('@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2')}) format('woff2');font-weight:500}
@page{size:1920px 1080px;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:'Hanken',sans-serif;color:#14161a;-webkit-font-smoothing:antialiased}
.pg{width:1920px;height:1080px;position:relative;overflow:hidden;background:#eeede8;page-break-after:always;padding:96px 110px}
.pg:last-child{page-break-after:auto}
.lbl{font-family:'Plex';font-weight:500;font-size:20px;letter-spacing:.1em;text-transform:uppercase;color:#3a3e44}
.r{color:#b4301e}
h1{font-size:120px;font-weight:580;letter-spacing:-.04em;line-height:.98}
h2{font-size:64px;font-weight:580;letter-spacing:-.03em;line-height:1.02}
p,li{font-size:26px;line-height:1.45;color:#3a3e44}
.logo{position:absolute;right:110px;bottom:80px;height:72px}
.num{position:absolute;left:110px;bottom:80px}
.thumbs{display:grid;gap:18px}
.thumbs img{width:100%;aspect-ratio:4/5;object-fit:cover;display:block;box-shadow:0 18px 40px -24px rgba(20,22,26,.5)}
.cap{white-space:pre-line;font-size:22px;line-height:1.5;color:#14161a;background:#fff;padding:28px 32px;border-radius:2px}
.tag{display:inline-block;border:1.5px solid #3a3e44;padding:6px 12px;margin-right:10px}
table{border-collapse:collapse;width:100%}
td{font-size:26px;padding:22px 0;border-top:1.5px solid #c9c8c2;vertical-align:top;color:#14161a}
`;

const pages = [];
const tot = 2 + P.contenuti.length + 1;
const piede = (n) => `<div class="num lbl">${P.titoloBreve} · ${n} / ${tot}</div><img class="logo" src="${LOGO}">`;

// Copertina
pages.push(`<section class="pg" style="display:flex;flex-direction:column;justify-content:space-between">
  <div class="lbl">${P.account}</div>
  <div><div class="lbl r" style="margin-bottom:30px">${P.sottotitolo}</div><h1>${P.titolo}</h1></div>
  <div style="display:flex;justify-content:space-between;align-items:flex-end"><p>${P.nota}</p><img src="${LOGO}" style="height:110px"></div>
</section>`);

// Panoramica
const prime = P.contenuti.map((c) => slidesOf(c)[0]);
pages.push(`<section class="pg">
  <div class="lbl r">Il piano del mese</div>
  <h2 style="margin-top:20px;max-width:1300px">${P.idea}</h2>
  <p style="margin-top:22px;max-width:1300px">${P.ideaTesto}</p>
  <div class="thumbs" style="grid-template-columns:repeat(4,1fr);gap:40px;margin-top:56px;width:1240px">
    ${P.contenuti.map((c, i) => `<div><img src="${prime[i]}"><div class="lbl" style="margin-top:18px">${c.quando}</div><div style="font-size:24px;margin-top:6px;font-weight:560">${c.formato}</div><div style="font-size:22px;color:#3a3e44">${c.lavoro}</div></div>`).join('')}
  </div>
  ${piede(2)}
</section>`);

// Un contenuto per pagina
P.contenuti.forEach((c, i) => {
  const sl = slidesOf(c);
  const cols = sl.length === 1 ? 1 : 3;
  const w = sl.length === 1 ? 600 : 960;
  pages.push(`<section class="pg">
    <div style="display:grid;grid-template-columns:${w}px 1fr;gap:90px;height:100%">
      <div style="display:flex;align-items:center"><div class="thumbs" style="grid-template-columns:repeat(${cols},1fr);width:${w}px">${sl.map((s) => `<img src="${s}">`).join('')}</div></div>
      <div style="padding-bottom:90px">
        <div class="lbl r">${String(i + 1).padStart(2, '0')} · ${c.quando}</div>
        <h2 style="margin-top:16px">${c.titolo}</h2>
        <div style="margin-top:22px"><span class="lbl tag">${c.formato}</span><span class="lbl tag">${c.lavoro}</span></div>
        <p style="margin-top:24px">${c.perche}</p>
        <div class="lbl" style="margin-top:34px;margin-bottom:12px">Testo del post</div>
        <div class="cap">${c.didascalia}</div>
      </div>
    </div>
    ${piede(3 + i)}
  </section>`);
});

// Cosa serve dal cliente
pages.push(`<section class="pg">
  <div class="lbl r">Prima di pubblicare</div>
  <h2 style="margin-top:20px">Cosa ci serve da voi</h2>
  <table style="margin-top:50px;width:1400px">${P.richieste.map((r, i) => `<tr><td style="width:90px" class="lbl r">${String(i + 1).padStart(2, '0')}</td><td>${r}</td></tr>`).join('')}</table>
  ${piede(tot)}
</section>`);

const tmp = resolve(here, '_presentazione.html');
writeFileSync(tmp, `<!doctype html><html lang="it"><head><meta charset="utf-8"><style>${css}</style></head><body>${pages.join('')}</body></html>`);
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(url(tmp), { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
const out = resolve(dir, P.file);
await page.pdf({ path: out, width: '1920px', height: '1080px', printBackground: true });
await browser.close();
rmSync(tmp, { force: true });
console.log('ok', out);
