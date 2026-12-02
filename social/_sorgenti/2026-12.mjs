// Produzione dicembre 2026, versione 2 («più pulita, i lavori protagonisti»).
// Piano e motivazioni in social/2026-12/PIANO.md.
// Solo fatti dai testi del cliente (src/content/progetti/**) e da ciò che si vede nelle foto.

const C = 'progetti/casa-01/';
const T = 'progetti/negozio-tabaccheria/';
const N = 'progetti/negozio-abbigliamento/';

// Sistema grafico unico, sobrio: fondo carta, foto protagonista, una riga di testo, marchio piccolo.
const css = `
.lbl{font-family:'Plex';font-size:21px;letter-spacing:.1em;text-transform:uppercase;font-weight:500;color:var(--grafite)}
.lblw{color:var(--lucido)}
.cap{max-width:800px;font-size:34px;line-height:1.28;font-weight:450;letter-spacing:-.012em}
.logo{position:absolute;height:58px}
.ph{position:absolute;overflow:hidden;background:var(--lucido2)}
.ph img{width:100%;height:100%;object-fit:cover;display:block}
`;

const piede = (LOGO, sx, dx = '') => `
  <div style="position:absolute;left:72px;right:72px;bottom:64px;display:flex;justify-content:space-between;align-items:flex-end">
    <div>${sx}</div>
    <div style="display:flex;align-items:flex-end;gap:22px">${dx}<img src="${LOGO}" alt="" style="height:58px"></div>
  </div>`;

/* 1 · POST · Casa | 01, prima e dopo */
const post1 = {
  file: '01-post-casa-01-prima-dopo.jpg',
  css,
  html: ({ asset, LOGO }) => `
<div class="s">
  <div class="ph" style="left:72px;right:72px;top:72px;height:520px"><img src="${asset(C + 'prima.jpg')}" style="object-position:50% 55%"></div>
  <div class="ph" style="left:72px;right:72px;top:606px;height:520px"><img src="${asset(C + 'dopo-01.jpg')}" style="object-position:50% 60%"></div>
  <div class="lbl lblw" style="position:absolute;left:96px;top:94px;background:rgba(20,22,26,.55);padding:6px 12px">Prima</div>
  <div class="lbl lblw" style="position:absolute;left:96px;top:628px;background:rgba(20,22,26,.55);padding:6px 12px">Dopo</div>
  ${piede(LOGO, `<div class="lbl">Casa | 01</div><div class="cap" style="margin-top:10px">Cucina e zona giorno, rifatte da cima a fondo.</div>`)}
</div>`,
};

/* 2 · CAROSELLO · Negozio | Tabaccheria */
const tab = (n, img, pos, testo) => ({
  file: `02-carosello-tabaccheria/${n}.jpg`,
  css,
  html: ({ asset, LOGO }) => `
<div class="s">
  <div class="ph" style="left:72px;right:72px;top:72px;height:1040px"><img src="${asset(T + img)}" style="object-position:${pos}"></div>
  ${piede(LOGO, `<div class="lbl">Negozio | Tabaccheria · ${n}/06</div><div class="cap" style="margin-top:10px">${testo}</div>`)}
</div>`,
});
const car2 = [
  {
    file: '02-carosello-tabaccheria/01.jpg',
    css,
    html: ({ asset, LOGO }) => `
<div class="s dark">
  <img class="bg" src="${asset(T + 'img-9482a.jpg')}" style="object-position:50% 55%">
  <div style="position:absolute;inset:auto 0 0 0;height:420px;background:linear-gradient(180deg,rgba(20,22,26,0),rgba(20,22,26,.78))"></div>
  <div style="position:absolute;left:72px;right:72px;bottom:64px;display:flex;justify-content:space-between;align-items:flex-end">
    <div><div class="lbl lblw">Negozio | Tabaccheria</div><h1 style="font-size:76px;margin-top:16px;font-weight:560">Luce, legno<br>e vetro.</h1></div>
    <img src="${LOGO}" alt="" style="height:58px">
  </div>
</div>`,
  },
  tab('02', 'img-9471a.jpg', '35% 50%', 'Pannelli con effetto materico e mensole sospese.'),
  tab('03', 'img-9463a.jpg', '50% 55%', 'Ecolegno e laccato: il piano d’appoggio corre lungo la parete.'),
  tab('04', 'durante.jpg', '50% 30%', 'Il controsoffitto nasconde la luce: una fascia continua lungo la parete.'),
  tab('05', 'img-9472a.jpg', '0% 70%;transform:scale(1.6);transform-origin:6% 100%', 'Il vetro protegge senza fermare lo sguardo.'),
  {
    file: '02-carosello-tabaccheria/06.jpg',
    css,
    html: ({ asset, LOGO }) => `
<div class="s">
  <div class="ph" style="left:72px;width:460px;top:72px;height:1040px"><img src="${asset(T + 'prima.jpg')}" style="object-position:50% 20%"></div>
  <div class="ph" style="right:72px;width:460px;top:72px;height:1040px"><img src="${asset(T + 'img-9482a.jpg')}" style="object-position:50% 50%"></div>
  <div class="lbl lblw" style="position:absolute;left:94px;top:94px;background:rgba(20,22,26,.55);padding:6px 12px">Prima</div>
  <div class="lbl lblw" style="position:absolute;left:570px;top:94px;background:rgba(20,22,26,.55);padding:6px 12px">Dopo</div>
  ${piede(LOGO, `<div class="lbl">Negozio | Tabaccheria · 06/06</div><div class="cap" style="margin-top:10px">Dal locale vuoto allo spazio finito.</div>`)}
</div>`,
  },
];

/* 3 · CAROSELLO · Negozio | Abbigliamento (foto originali piccole: sempre in cornice, mai ingrandite) */
const ab = (n, inner, testo) => ({
  file: `03-carosello-abbigliamento/${n}.jpg`,
  css,
  html: ({ asset, LOGO }) => `
<div class="s">
  ${inner(asset)}
  ${piede(LOGO, `<div class="lbl">Negozio | Abbigliamento · ${n}/03</div><div class="cap" style="margin-top:10px">${testo}</div>`)}
</div>`,
});
const car3 = [
  {
    file: '03-carosello-abbigliamento/01.jpg',
    css,
    html: ({ asset, LOGO }) => `
<div class="s">
  <div class="lbl" style="position:absolute;left:72px;top:72px">Negozio | Abbigliamento</div>
  <h1 style="position:absolute;left:72px;right:72px;top:150px;font-size:96px;font-weight:560">Il freddo<br>e il caldo.</h1>
  <div class="ph" style="left:72px;right:72px;top:470px;height:624px"><img src="${asset(N + 'negozio5.jpg')}"></div>
  ${piede(LOGO, `<div class="cap" style="color:var(--grafite)">Metallo e legno, insieme.</div>`)}
</div>`,
  },
  ab('02', (a) => `<div class="ph" style="left:72px;right:72px;top:300px;height:624px"><img src="${a(N + 'fiori.jpg')}"></div>`, 'Il banco rivestito in legno dalle venature marcate.'),
  ab('03', (a) => `
  <div class="ph" style="left:72px;width:460px;top:240px;height:780px"><img src="${a(N + 'mensole.jpg')}" style="object-position:100% 50%;width:200%;max-width:none;margin-left:-100%"></div>
  <div class="ph" style="right:72px;width:460px;top:240px;height:780px"><img src="${a(N + 'dettaglio01.jpg')}" style="object-position:0 50%;width:200%;max-width:none"></div>`, 'Montanti in metallo, ripiani bianchi e in vetro.'),
];

/* 4 · POST · Casa | 01, il dettaglio su misura */
const post4 = {
  file: '04-post-casa-01-su-misura.jpg',
  css,
  html: ({ asset, LOGO }) => `
<div class="s dark">
  <img class="bg" src="${asset(C + 'dopo-03.jpg')}" style="object-position:50% 45%">
  <div style="position:absolute;inset:auto 0 0 0;height:420px;background:linear-gradient(180deg,rgba(20,22,26,0),rgba(20,22,26,.8))"></div>
  <div style="position:absolute;left:72px;right:72px;bottom:64px;display:flex;justify-content:space-between;align-items:flex-end">
    <div><div class="lbl lblw">Casa | 01</div><div class="cap" style="margin-top:12px;font-size:40px;max-width:720px">Progetto e arredi a disegno, prodotti nella nostra falegnameria.</div></div>
    <img src="${LOGO}" alt="" style="height:58px">
  </div>
</div>`,
};

export const SLIDES = [post1, ...car2, ...car3, post4];
