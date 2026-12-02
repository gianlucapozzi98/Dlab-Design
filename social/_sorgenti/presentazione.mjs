// Presentazione PDF per il cliente (16:9) e anteprima del feed di un batch.
// Regole: social/MASTER-PROMPT.md §12. Un solo sfondo di pagina in contrasto con le slide,
// nessun riquadro, bordo o ombra dietro le grafiche, grafiche mai ritagliate né modificate.
// Uso: cd social/_sorgenti && node presentazione.mjs batch-001
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { writeFileSync, rmSync, readdirSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../..');
const batch = process.argv[2] ?? 'batch-001';
const dir = resolve(root, 'social/productions', batch);
const url = (p) => pathToFileURL(p).href;
const font = (p) => url(resolve(here, 'node_modules', p));
const LOGO = url(resolve(root, 'src/assets/logo/logo.svg'));
const { PRESENTAZIONE: P } = await import(`./${batch}-presentazione.mjs`);

// Sfondo di pagina: grafite scura. Le slide sono quasi tutte su carta chiara (#EEEDE8):
// un fondo crema o bianco si confonderebbe. Verificato a vista dopo ogni render.
const BG = P.sfondoPagina ?? '#4a4b50';
const INK = '#f2f1ec';
const MUTED = '#c4c6cb';
const ACCENT = '#f0644a';

const slidesOf = (c) => readdirSync(join(dir, c.path)).filter((f) => f.endsWith('.png')).sort().map((f) => url(join(dir, c.path, f)));
const contenuti = P.contenuti.map((c, i) => ({ ...c, n: i + 1, slides: slidesOf(c) }));

const css = `
@font-face{font-family:'Hanken';src:url(${font('@fontsource-variable/hanken-grotesk/files/hanken-grotesk-latin-wght-normal.woff2')}) format('woff2');font-weight:100 900}
@font-face{font-family:'Plex';src:url(${font('@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2')}) format('woff2');font-weight:500}
@page{size:1920px 1080px;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:${BG}}
body{font-family:'Hanken',sans-serif;color:${INK};-webkit-font-smoothing:antialiased}
.pg{width:1920px;height:1080px;position:relative;overflow:hidden;background:${BG};page-break-after:always}
.pg:last-child{page-break-after:auto}
.lbl{font-family:'Plex';font-weight:500;font-size:19px;letter-spacing:.1em;text-transform:uppercase;color:${MUTED}}
.acc{color:${ACCENT}}
h1{font-size:112px;font-weight:580;letter-spacing:-.04em;line-height:.98}
h2{font-size:56px;font-weight:580;letter-spacing:-.03em;line-height:1.04}
p{font-size:25px;line-height:1.45;color:${MUTED}}
img.art{display:block}
.foot{position:absolute;left:96px;right:96px;bottom:44px;display:flex;justify-content:space-between;align-items:center}
.cap{white-space:pre-line;font-size:19px;line-height:1.5;color:${INK}}
`;

const tot = { n: 0 };
const pages = [];
const foot = () => `<div class="foot"><span class="lbl">${P.cliente} · ${P.titoloBreve}</span><span class="lbl">${String(++tot.n).padStart(2, '0')}</span></div>`;

// 1 · Copertina: le quattro copertine in fila, intere, sullo sfondo unico.
pages.push(() => `<section class="pg">
  <div style="position:absolute;left:96px;top:88px;right:96px;display:flex;justify-content:space-between;align-items:flex-start">
    <div><div class="lbl">${P.account}</div><div class="lbl acc" style="margin-top:44px">${P.sottotitolo}</div>
    <h1 style="margin-top:20px">${P.titolo}</h1>
    <p style="margin-top:26px;max-width:900px">${P.direzione}</p></div>
    <div style="width:150px;height:150px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center"><img src="${LOGO}" style="height:96px"></div>
  </div>
  <div style="position:absolute;left:96px;right:96px;bottom:110px;display:flex;gap:28px;justify-content:flex-end">
    ${contenuti.map((c) => `<img class="art" src="${c.slides[0]}" style="height:400px">`).join('')}
  </div>
  ${foot()}
</section>`);

// 2 · Il piano
pages.push(() => `<section class="pg">
  <div style="position:absolute;left:96px;top:88px;width:1300px">
    <div class="lbl acc">Il piano</div>
    <h2 style="margin-top:18px">${P.idea}</h2>
    <p style="margin-top:20px">${P.ideaTesto}</p>
  </div>
  <div style="position:absolute;left:96px;right:96px;top:420px;display:grid;grid-template-columns:repeat(4,1fr);gap:56px">
    ${contenuti.map((c) => `<div style="border-top:2px solid ${ACCENT};padding-top:22px">
      <div class="lbl">Proposta ${c.n} · ${c.quando}</div>
      <div style="font-size:36px;font-weight:580;letter-spacing:-.02em;margin-top:14px">${c.titolo}</div>
      <div class="lbl" style="margin-top:12px;color:${INK}">${c.formato}</div>
      <div style="font-size:22px;color:${MUTED};margin-top:6px">${c.lavoro}</div>
      <p style="font-size:21px;margin-top:18px">${c.perche}</p></div>`).join('')}
  </div>
  ${foot()}
</section>`);

// 3 · Un post singolo per pagina; i caroselli a gruppi di 3 slide, tutte grandi.
for (const c of contenuti) {
  const head = (extra = '') => `<div class="lbl acc">Proposta ${c.n} · ${c.formato}${extra}</div><h2 style="margin-top:14px">${c.titolo}</h2><div class="lbl" style="margin-top:12px">${c.lavoro} · ${c.quando}</div>`;
  if (c.slides.length === 1) {
    pages.push(() => `<section class="pg">
      <img class="art" src="${c.slides[0]}" style="position:absolute;left:96px;top:72px;height:864px">
      <div style="position:absolute;left:880px;top:72px;width:900px">${head()}<p style="margin-top:28px">${c.perche}</p></div>
      ${foot()}
    </section>`);
    continue;
  }
  for (let i = 0; i < c.slides.length; i += 3) {
    const gruppo = c.slides.slice(i, i + 3);
    pages.push(() => `<section class="pg">
      <div style="position:absolute;left:96px;top:56px;right:96px;display:flex;justify-content:space-between;align-items:baseline">
        <div class="lbl acc">Proposta ${c.n} · ${c.formato} · ${c.titolo}</div><div class="lbl">${c.lavoro}</div></div>
      <div style="position:absolute;left:96px;right:96px;top:150px;display:flex;justify-content:center;gap:40px">
        ${gruppo.map((s, k) => `<div><img class="art" src="${s}" style="height:700px"><div class="lbl" style="margin-top:14px">Slide ${i + k + 1} / ${c.slides.length}</div></div>`).join('')}
      </div>
      ${foot()}
    </section>`);
  }
}

// 4 · Testi dei post (se richiesti)
if (P.conTesti) {
  pages.push(() => `<section class="pg">
    <div style="position:absolute;left:96px;top:72px" class="lbl acc">Testi dei post</div>
    <div style="position:absolute;left:96px;right:96px;top:130px;display:grid;grid-template-columns:repeat(4,1fr);gap:48px">
      ${contenuti.map((c) => `<div><div class="lbl" style="color:${INK}">Proposta ${c.n} · ${c.titolo}</div><div class="cap" style="margin-top:16px">${c.didascalia}</div></div>`).join('')}
    </div>
    ${foot()}
  </section>`);
}

// 5 · Cosa serve dal cliente
pages.push(() => `<section class="pg">
  <div style="position:absolute;left:96px;top:88px;width:1400px">
    <div class="lbl acc">Prima di pubblicare</div>
    <h2 style="margin-top:18px">Cosa ci serve da voi</h2>
    ${P.richieste.map((r, i) => `<div style="display:grid;grid-template-columns:90px 1fr;border-top:1.5px solid #6a6c71;padding:24px 0;${i === 0 ? 'margin-top:48px' : ''}"><span class="lbl acc">${String(i + 1).padStart(2, '0')}</span><span style="font-size:27px;line-height:1.4">${r}</span></div>`).join('')}
  </div>
  ${foot()}
</section>`);

// 6 · Anteprima del feed (ultima pagina): griglia a 3 colonne, il più recente in alto a sinistra.
const feedHtml = (scale = 1) => {
  const ordine = [...contenuti].reverse();
  const w = 300 * scale, g = 4 * scale;
  return `<div style="width:${3 * w + 2 * g}px">
    <div style="display:flex;align-items:center;gap:${28 * scale}px;margin-bottom:${30 * scale}px">
      <div style="width:${120 * scale}px;height:${120 * scale}px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center"><img src="${LOGO}" style="height:${78 * scale}px"></div>
      <div><div style="font-size:${30 * scale}px;font-weight:600">${P.handle}</div><div style="font-size:${20 * scale}px;color:${MUTED};margin-top:${6 * scale}px">D-Labdesign by Arredamenti Salini · Treviglio</div></div>
    </div>
    <div style="display:grid;grid-template-columns:repeat(3,${w}px);gap:${g}px">
      ${ordine.map((c) => `<img class="art" src="${c.slides[0]}" style="width:${w}px;height:${w * 1.25}px">`).join('')}
    </div></div>`;
};
pages.push(() => `<section class="pg">
  <div style="position:absolute;left:96px;top:88px;width:640px">
    <div class="lbl acc">Anteprima del feed</div>
    <h2 style="margin-top:18px">Come appariranno sul profilo</h2>
    <p style="margin-top:22px">${P.notaFeed}</p>
  </div>
  <div style="position:absolute;right:160px;top:88px">${feedHtml(1.02)}</div>
  ${foot()}
</section>`);

const html = (body) => `<!doctype html><html lang="it"><head><meta charset="utf-8"><style>${css}</style></head><body>${body}</body></html>`;
const tmp = resolve(here, '_presentazione.html');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });

writeFileSync(tmp, html(pages.map((f) => f()).join('')));
await page.goto(url(tmp), { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
const pdf = resolve(dir, P.file);
await page.pdf({ path: pdf, width: '1920px', height: '1080px', printBackground: true });

// Anteprima del feed come immagine a sé (1080×1350)
await page.setViewportSize({ width: 1080, height: 1350 });
writeFileSync(tmp, html(`<div style="width:1080px;height:1350px;display:flex;align-items:center;justify-content:center;background:${BG}">${feedHtml(1.0)}</div>`));
await page.goto(url(tmp), { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: resolve(dir, 'feed-preview.png') });

await browser.close();
rmSync(tmp, { force: true });
console.log('ok', pdf, `${tot.n} pagine`);
