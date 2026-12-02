// Produzione dicembre 2026. Piano e motivazioni in social/2026-12/PIANO.md.
// Solo fatti dai testi del cliente (src/content/**) e da ciò che si vede nelle foto.

const firma = (LOGO, colore = 'var(--grafite)', pos = 'left:72px;bottom:64px') =>
  `<div class="firma" style="${pos}"><img src="${LOGO}" alt=""><span class="mono" style="color:${colore};font-size:20px">Treviglio · Alcentro</span></div>`;

/* ---------- 1 · CAROSELLO · Dal foglio alla cucina (Casa | 01) ---------- */
const A = 'progetti/casa-01/';
const tavola = (img, n, lab, testo, pos = 'center') => ({ asset, LOGO }) => `
<div class="s dark">
  <img class="bg" src="${asset(A + img)}" style="object-position:${pos}">
  <div class="scrim"></div>
  <div class="top mono" style="color:var(--lucido)"><span>Casa | 01</span><span>${n} / 07</span></div>
  <div class="cart" style="color:var(--lucido);background:rgba(20,22,26,.72)">
    <div class="n mono"><span>Tav.</span><b>${n}</b></div>
    <div><div class="mono lab" style="color:var(--quotaC)">${lab}</div><p>${testo}</p></div>
  </div>
</div>`;

const carA = [
  {
    file: '01-carosello-dal-foglio-alla-cucina/01.jpg',
    html: ({ asset, LOGO }) => `
<div class="s dark">
  <img class="bg" src="${asset(A + 'dopo-03.jpg')}" style="object-position:38% 40%">
  <div class="scrim" style="background:linear-gradient(180deg,rgba(20,22,26,.6) 0%,rgba(20,22,26,0) 22%,rgba(20,22,26,.15) 40%,rgba(20,22,26,.8) 58%,rgba(20,22,26,.94) 100%)"></div>
  <div class="top mono" style="color:var(--lucido)"><span>Casa | 01</span><span>01 / 07</span></div>
  <div style="position:absolute;left:72px;right:72px;bottom:150px">
    <div class="mono" style="color:var(--quotaC);margin-bottom:28px">Dal foglio alla cucina</div>
    <h1 style="font-size:104px">Prima di essere<br>una cucina,<br>era un foglio.</h1>
  </div>
  <div class="mono" style="position:absolute;left:72px;bottom:72px;color:var(--grafC);font-size:22px">Scorrete la sequenza →</div>
</div>`,
  },
  { file: '01-carosello-dal-foglio-alla-cucina/02.jpg', html: tavola('prima.jpg', '02', 'Prima', 'Si parte da qui: murature, pavimento, illuminazione. Tutto da ripensare.') },
  {
    file: '01-carosello-dal-foglio-alla-cucina/03.jpg',
    html: ({ asset, LOGO }) => `
<div class="s">
  <div class="top mono" style="color:var(--grafite)"><span>Casa | 01</span><span>03 / 07</span></div>
  <div class="frame" style="left:72px;right:72px;top:170px;height:690px;transform:rotate(-1.2deg);box-shadow:0 30px 60px -30px rgba(20,22,26,.45)"><img src="${asset(A + 'pianta.jpg')}"></div>
  <div class="quota" style="left:72px;right:72px;top:900px"><span class="mono" style="font-size:20px">Disegnata a mano</span></div>
  <div class="cart" style="color:var(--ink)">
    <div class="n mono"><span>Tav.</span><b>03</b></div>
    <div><div class="mono lab" style="color:var(--quotaT)">Il disegno</div><p>Cucina, isola, arredi: ogni scelta passa prima dalla matita.</p></div>
  </div>
</div>`,
  },
  { file: '01-carosello-dal-foglio-alla-cucina/04.jpg', html: tavola('durante.jpg', '04', 'Il cantiere', 'Nuove pareti in cartongesso, impianti, pavimento. Il disegno diventa materia.', '40% center') },
  { file: '01-carosello-dal-foglio-alla-cucina/05.jpg', html: tavola('dopo-02.jpg', '05', 'Su misura', 'Progetto e arredi a disegno, prodotti nella nostra falegnameria.', '30% center') },
  { file: '01-carosello-dal-foglio-alla-cucina/06.jpg', html: tavola('dopo-01.jpg', '06', 'Dopo', 'Cucina e zona giorno, rifatte da cima a fondo: dalle murature alla scelta dei materiali.', '35% center') },
  {
    file: '01-carosello-dal-foglio-alla-cucina/07.jpg',
    html: ({ asset, LOGO }) => `
<div class="s">
  <div class="top mono" style="color:var(--grafite)"><span>Casa | 01</span><span>07 / 07</span></div>
  <div style="position:absolute;left:72px;right:72px;top:300px">
    <div class="mono" style="color:var(--quotaT);margin-bottom:36px">E voi?</div>
    <h2 style="font-size:92px">Avete una stanza da ripensare?</h2>
    <p class="lead" style="margin-top:44px;color:var(--grafite);max-width:860px">Partiamo da un foglio, insieme. Prenotate un appuntamento in showroom.</p>
  </div>
  <div class="quota" style="left:72px;width:600px;top:860px"></div>
  <div class="mono" style="position:absolute;left:72px;top:930px;line-height:1.7;color:var(--ink)">Appuntamenti<br><span style="font-size:48px;letter-spacing:.02em">0363 57152</span></div>
  ${firma(LOGO)}
</div>`,
  },
];

/* ---------- 2 · POST · Non c'è progetto senza un'idea ---------- */
const postB = {
  file: '02-post-non-ce-progetto-senza-idea.jpg',
  html: ({ asset, LOGO }) => `
<div class="s">
  <div style="position:absolute;left:72px;top:64px;width:4px;height:520px;background:var(--quota)"></div>
  <div style="position:absolute;left:120px;right:72px;top:64px">
    <div class="mono" style="color:var(--quotaT)">Il nostro modo di lavorare</div>
    <h1 style="font-size:118px;margin-top:40px">Non c’è<br>progetto<br>senza<br>un’idea.</h1>
  </div>
  <div class="frame" style="right:72px;top:700px;width:400px;height:486px"><img src="${asset('opening/mg_9963.jpg')}" style="object-position:86% 50%;transform:scale(1.02)"></div>
  <div style="position:absolute;left:72px;top:700px;width:520px">
    <p style="font-size:36px;line-height:1.35;font-weight:430;color:var(--grafite)">E un’idea è fatta inizialmente di parole… magari anche solo di una parola.</p>
    <p style="font-size:36px;line-height:1.35;font-weight:600;margin-top:26px">Quindi… mai gettare le parole al vento!</p>
    <div class="mono" style="font-size:19px;color:var(--matita);margin-top:40px;line-height:1.5">Sulla parete d’ingresso del Lab,<br>il giorno dell’inaugurazione.</div>
  </div>
  ${firma(LOGO)}
</div>`,
};

/* ---------- 3 · CAROSELLO · Quattro modi per portare luce in un negozio ---------- */
const T = 'progetti/negozio-tabaccheria/';
const lezione = (img, n, titolo, testo, pos = 'center') => ({ asset, LOGO }) => `
<div class="s">
  <div class="top mono" style="color:var(--grafite)"><span>Luce e negozio</span><span>${String(+n + 2).padStart(2, '0')} / 07</span></div>
  <div class="frame" style="left:72px;right:72px;top:140px;height:820px"><img src="${asset(T + img)}" style="object-position:${pos}"></div>
  <div class="quota" style="left:72px;right:72px;top:995px"></div>
  <div style="position:absolute;left:72px;right:72px;top:1060px;display:grid;grid-template-columns:150px 1fr;gap:10px">
    <div class="num" style="font-size:72px;line-height:1">${n}</div>
    <div><h2 style="font-size:50px">${titolo}</h2><p style="font-size:31px;line-height:1.36;color:var(--grafite);margin-top:18px">${testo}</p></div>
  </div>
</div>`;

const carC = [
  {
    file: '03-carosello-luce-in-negozio/01.jpg',
    html: ({ asset, LOGO }) => `
<div class="s">
  <div class="frame" style="right:0;top:0;width:560px;height:1350px"><img src="${asset(T + 'img-9482a.jpg')}" style="object-position:50% 50%"></div>
  <div style="position:absolute;left:72px;top:64px;width:400px" class="mono"><span style="color:var(--quotaT)">Progetto negozio</span><br><span style="color:var(--grafite)">Tabaccheria</span></div>
  <div style="position:absolute;left:72px;width:420px;top:330px">
    <h1 style="font-size:96px">Quattro modi per portare luce in un negozio.</h1>
  </div>
  <div class="mono" style="position:absolute;left:72px;top:1010px;color:var(--grafite);font-size:22px;line-height:1.6">Appunti di progetto<br>01 / 07 →</div>
  ${firma(LOGO, 'var(--grafite)', 'left:72px;bottom:64px')}
</div>`,
  },
  {
    file: '03-carosello-luce-in-negozio/02.jpg',
    html: ({ asset }) => `
<div class="s">
  <div class="top mono" style="color:var(--grafite)"><span>Luce e negozio</span><span>02 / 07</span></div>
  <div class="frame" style="left:72px;right:72px;top:140px;height:820px"><img src="${asset(T + 'prima.jpg')}" style="object-position:50% 22%"></div>
  <div class="mono" style="position:absolute;left:96px;top:164px;background:var(--lucido);padding:8px 14px;color:var(--quotaT)">Prima</div>
  <div class="quota" style="left:72px;right:72px;top:995px"></div>
  <div style="position:absolute;left:72px;right:72px;top:1060px">
    <h2 style="font-size:50px">Il punto di partenza.</h2>
    <p style="font-size:31px;line-height:1.36;color:var(--grafite);margin-top:18px;max-width:900px">Pareti colorate e luce affidata a poche applique. Lo spazio c’era: mancava la luce giusta.</p>
  </div>
</div>`,
  },
  { file: '03-carosello-luce-in-negozio/03.jpg', html: lezione('durante.jpg', '01', 'Il soffitto lavora per voi.', 'Un controsoffitto studiato nasconde la luce: una fascia continua lungo la parete, faretti solo dove servono.', '50% 30%') },
  { file: '03-carosello-luce-in-negozio/04.jpg', html: lezione('img-9463a.jpg', '02', 'Superfici chiare.', 'Ecolegno e laccato chiaro restituiscono la luce all’ambiente invece di assorbirla.', '50% 55%') },
  { file: '03-carosello-luce-in-negozio/05.jpg', html: lezione('img-9471a.jpg', '03', 'Materia, non solo colore.', 'I pannelli con effetto materico danno profondità alla parete: la luce ne disegna la superficie.', '40% 50%') },
  { file: '03-carosello-luce-in-negozio/06.jpg', html: lezione('img-9472a.jpg', '04', 'La leggerezza del vetro.', 'Il vetro protegge e separa senza fermare né lo sguardo né la luce.', '0% 70%;transform:scale(1.6);transform-origin:6% 100%') },
  {
    file: '03-carosello-luce-in-negozio/07.jpg',
    html: ({ asset, LOGO }) => `
<div class="s dark">
  <div class="top mono" style="color:var(--grafC)"><span>Luce e negozio</span><span>07 / 07</span></div>
  <div style="position:absolute;left:72px;right:72px;top:250px">
    <div class="mono" style="color:var(--quotaC);margin-bottom:36px">In sintesi</div>
    <h2 style="font-size:84px">La luce non si aggiunge alla fine. Si disegna dall’inizio.</h2>
    <p class="lead" style="margin-top:48px;color:var(--grafC);max-width:880px">Controsoffitti, illuminazione, colori e materiali si decidono insieme, fin dal primo disegno.</p>
  </div>
  <div style="position:absolute;left:72px;right:72px;top:1010px;display:flex;gap:0" class="mono">
    ${['Soffitto', 'Superfici', 'Materia', 'Vetro'].map((t, i) => `<div style="flex:1;border-top:2px solid var(--quotaC);padding-top:16px;font-size:20px;color:var(--lucido)"><span style="color:var(--quotaC)">0${i + 1}</span> ${t}</div>`).join('')}
  </div>
  <div class="firma" style="left:72px;bottom:64px"><img src="${LOGO}" alt=""><span class="mono" style="color:var(--grafC);font-size:20px">Treviglio · Alcentro</span></div>
</div>`,
  },
];

/* ---------- 4 · POST · Martedì e mercoledì, su appuntamento ---------- */
const giorni = [['Lun', 0], ['Mar', 1], ['Mer', 1], ['Gio', 0], ['Ven', 0], ['Sab', 0]];
const postD = {
  file: '04-post-su-appuntamento.jpg',
  html: ({ asset, LOGO }) => `
<div class="s dark">
  <div class="frame" style="left:0;right:0;top:0;height:500px"><img src="${asset('opening/mg_9873.jpg')}" style="object-position:62% 18%;transform:scale(1.18);transform-origin:62% 10%;filter:saturate(.9)"></div>
  <div style="position:absolute;left:0;right:0;top:380px;height:120px;background:linear-gradient(180deg,rgba(20,22,26,0),var(--ink))"></div>
  <div class="mono" style="position:absolute;left:72px;top:64px;color:var(--lucido);background:rgba(20,22,26,.6);padding:8px 14px">Showroom · Alcentro, Treviglio</div>
  <div style="position:absolute;left:72px;right:72px;top:540px">
    <h1 style="font-size:84px">Martedì e mercoledì,<br>lo showroom è<br><span style="color:var(--quotaC)">su appuntamento.</span></h1>
    <p style="font-size:32px;line-height:1.38;color:var(--grafC);margin-top:30px;max-width:880px">Prenotate la vostra visita: ci sediamo al tavolo e parliamo del vostro progetto, con calma.</p>
  </div>
  <div style="position:absolute;left:72px;right:72px;top:990px;display:grid;grid-template-columns:repeat(6,1fr)">
    ${giorni.map(([g, a]) => `<div class="mono" style="border-top:${a ? '6px solid var(--quotaC)' : '2px solid #3a3e44'};padding-top:14px;font-size:22px;color:${a ? 'var(--quotaC)' : 'var(--grafC)'}">${g}</div>`).join('')}
  </div>
  <div style="position:absolute;left:72px;right:72px;bottom:64px;display:flex;justify-content:space-between;align-items:flex-end">
    <div class="mono" style="color:var(--lucido);line-height:1.5"><span style="color:var(--grafC);font-size:20px">Appuntamenti</span><br><span style="font-size:46px;letter-spacing:.02em">0363 57152</span></div>
    <div class="mono" style="color:var(--grafC);font-size:20px;text-align:right;line-height:1.6">Via M.O. Giulio Setti 7e<br>Parcheggio sotterraneo<br>da Via Setti</div>
  </div>
</div>`,
};

export const SLIDES = [...carA, postB, ...carC, postD];
