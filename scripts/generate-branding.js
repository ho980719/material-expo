/*
  Simple branding generator using sharp to create:
  - app icon (1024x1024)
  - android adaptive foreground (432x432)
  - splash images (light/dark) on solid background

  Usage:
    npm run brand:generate "Title"

  It renders a minimal monogram logo using plain SVG and composes bitmaps.
*/

const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const TITLE = process.argv[2] || 'Material';
const out = (...p) => path.join(__dirname, '..', 'assets', 'app', ...p);

async function ensureDirs() {
  fs.mkdirSync(out(), { recursive: true });
}

function svgLogo({ size = 800, fg = '#111827', bg = 'transparent' }) {
  const radius = Math.round(size * 0.18);
  const fontSize = Math.round(size * 0.34);
  const text = TITLE.slice(0, 2).toUpperCase();
  return `<?xml version="1.0"?>
  <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
    <rect width="100%" height="100%" fill="${bg}"/>
    <g transform="translate(${size / 2}, ${size / 2})">
      <rect x="-${size / 3}" y="-${size / 3}" rx="${radius}" ry="${radius}" width="${(2 * size) / 3}" height="${(2 * size) / 3}" fill="${fg}"/>
      <text x="0" y="${fontSize / 3}" font-size="${fontSize}" font-family="Arial, Helvetica, sans-serif" font-weight="700" text-anchor="middle" fill="#ffffff">${text}</text>
    </g>
  </svg>`;
}

async function generate() {
  await ensureDirs();

  // Icon 1024
  const iconSvg = svgLogo({ size: 1024, fg: '#111827' });
  await sharp(Buffer.from(iconSvg)).png().toFile(out('icon.png'));

  // Adaptive foreground 432 (transparent)
  const fgSvg = svgLogo({ size: 432, fg: '#111827', bg: 'transparent' });
  await sharp(Buffer.from(fgSvg)).png().toFile(out('adaptive-foreground.png'));

  // Monochrome 432
  const monoSvg = svgLogo({ size: 432, fg: '#000000', bg: 'transparent' });
  await sharp(Buffer.from(monoSvg)).png().toFile(out('adaptive-mono.png'));

  // Splash light 1242x2688 (portrait 3x)
  const splashLight = await sharp({ create: { width: 1242, height: 2688, channels: 3, background: '#ffffff' } })
    .png()
    .toBuffer();
  const mark512 = await sharp(Buffer.from(svgLogo({ size: 512, fg: '#111827', bg: 'transparent' }))).png().toBuffer();
  await sharp(splashLight)
    .composite([{ input: mark512, gravity: 'center' }])
    .toFile(out('splash.png'));

  // Splash dark
  const splashDark = await sharp({ create: { width: 1242, height: 2688, channels: 3, background: '#000000' } })
    .png()
    .toBuffer();
  const mark512Light = await sharp(Buffer.from(svgLogo({ size: 512, fg: '#ffffff', bg: 'transparent' }))).png().toBuffer();
  await sharp(splashDark)
    .composite([{ input: mark512Light, gravity: 'center' }])
    .toFile(out('splash-dark.png'));

  console.log('Branding assets generated in assets/app');
}

generate().catch((e) => {
  console.error(e);
  process.exit(1);
});


