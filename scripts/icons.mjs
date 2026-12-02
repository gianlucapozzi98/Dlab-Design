#!/usr/bin/env node
/**
 * Genera favicon, icone e logo raster in public/ dal marchio vettoriale (src/assets/logo/).
 * - icone: il marchio senza scritte (marchio.svg): blocco rosso con la S e D bruna con la S bianca;
 * - public/logo.png: il logo completo su bianco, per i dati strutturati (schema.org «logo»).
 */
import sharp from 'sharp';
import fs from 'node:fs/promises';

const marchio = await fs.readFile('src/assets/logo/marchio.svg', 'utf8');
const logo = await fs.readFile('src/assets/logo/logo.svg', 'utf8');
const vb = marchio.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number);
const inner = marchio.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');

/** marchio centrato in un quadrato, occupando la frazione `fill` del lato */
const square = (bg, fill) => {
  const [x, y, w, h] = vb;
  const side = Math.max(w, h) / fill;
  const ox = x - (side - w) / 2;
  const oy = y - (side - h) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${ox} ${oy} ${side} ${side}">${bg ? `<rect x="${ox}" y="${oy}" width="${side}" height="${side}" fill="${bg}"/>` : ''}${inner}</svg>`;
};

await fs.mkdir('public', { recursive: true });
await fs.writeFile('public/favicon.svg', square(null, 1) + '\n');
const png = (svg, size) => sharp(Buffer.from(svg), { density: 600 }).resize(size, size).png().toBuffer();
const sq = square('#ffffff', 0.84);
await fs.writeFile('public/apple-touch-icon.png', await png(sq, 180));
await fs.writeFile('public/icon-192.png', await png(sq, 192));
await fs.writeFile('public/icon-512.png', await png(sq, 512));
await fs.writeFile('public/icon-maskable-512.png', await png(square('#ffffff', 0.6), 512));
await fs.writeFile('public/logo.png', await sharp(Buffer.from(logo), { density: 900 }).resize({ height: 600 }).flatten({ background: '#ffffff' }).png().toBuffer());

// favicon.ico (PNG dentro ICO, 32×32): il marchio a tutto campo, senza margini
const p32 = await png(square(null, 1), 32);
const head = Buffer.alloc(22);
head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(1, 4);
head.writeUInt8(32, 6); head.writeUInt8(32, 7); head.writeUInt8(0, 8); head.writeUInt8(0, 9);
head.writeUInt16LE(1, 10); head.writeUInt16LE(32, 12); head.writeUInt32LE(p32.length, 14); head.writeUInt32LE(22, 18);
await fs.writeFile('public/favicon.ico', Buffer.concat([head, p32]));
await fs.writeFile('public/site.webmanifest', JSON.stringify({
  name: 'D-Labdesign', short_name: 'D-Labdesign', lang: 'it', start_url: '/', display: 'browser',
  background_color: '#eeede8', theme_color: '#eeede8',
  icons: [
    { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
}, null, 2) + '\n');
console.log('icone e logo.png generati in public/');
