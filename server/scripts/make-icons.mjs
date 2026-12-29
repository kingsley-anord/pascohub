// Makes the app's PNG icons and favicon.ico from client/public/icon.svg (docs/DESIGN.md, "The app icon").
// It lives here because the server already has sharp. Run from server/: npm run icons
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

import sharp from 'sharp';

import tailwind from '../../client/tailwind.config.js';

const PUBLIC = new URL('../../client/public/', import.meta.url);
const background = tailwind.theme.colors.primary.DEFAULT;

// `logoSize` is the logo's share of the icon. Phones cut the corners of icons with a background,
// and Android can cut a maskable icon down to a circle 80% wide.
const ICONS = [
  { name: 'icon-192.png', size: 192, logoSize: 1 },
  { name: 'icon-512.png', size: 512, logoSize: 1 },
  { name: 'icon-maskable-512.png', size: 512, logoSize: 0.75, background },
  { name: 'apple-touch-icon.png', size: 180, logoSize: 0.9, background },
];

function drawLogo(size) {
  return sharp(fileURLToPath(new URL('icon.svg', PUBLIC)), { density: 600 })
    .resize(size, size)
    .png({ compressionLevel: 9 })
    .toBuffer();
}

for (const { name, size, logoSize, background: fill } of ICONS) {
  const logo = await drawLogo(Math.round(size * logoSize));
  const icon = sharp({ create: { width: size, height: size, channels: 4, background: fill ?? 'transparent' } })
    .composite([{ input: logo, gravity: 'centre' }])
    .png({ compressionLevel: 9 });
  if (fill) icon.removeAlpha(); // nothing see-through, which some phones would show as white or black
  await icon.toFile(fileURLToPath(new URL(name, PUBLIC)));
  console.log(`client/public/${name}`);
}

// favicon.ico is for browsers that can't show an SVG one: a 22-byte header, then one PNG.
const FAVICON_SIZE = 32;
const favicon = await drawLogo(FAVICON_SIZE);
const header = Buffer.alloc(22);
header.writeUInt16LE(1, 2); // an icon
header.writeUInt16LE(1, 4); // one picture
header.writeUInt8(FAVICON_SIZE, 6);
header.writeUInt8(FAVICON_SIZE, 7);
header.writeUInt16LE(1, 10);
header.writeUInt16LE(32, 12); // bits per pixel
header.writeUInt32LE(favicon.length, 14);
header.writeUInt32LE(header.length, 18);
await writeFile(new URL('favicon.ico', PUBLIC), Buffer.concat([header, favicon]));
console.log('client/public/favicon.ico');
