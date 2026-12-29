// Makes the app's PNG icons from client/public/icon.svg (docs/DESIGN.md, "The app icon").
// It lives here because the server already has sharp. Run from server/: npm run icons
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

for (const { name, size, logoSize, background: fill = 'transparent' } of ICONS) {
  const width = Math.round(size * logoSize);
  const logo = await sharp(fileURLToPath(new URL('icon.svg', PUBLIC)), { density: 300 })
    .resize(width, width, { fit: 'contain', background: 'transparent' })
    .png()
    .toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background: fill } })
    .composite([{ input: logo, gravity: 'centre' }])
    .png({ compressionLevel: 9 })
    .toFile(fileURLToPath(new URL(name, PUBLIC)));
  console.log(`client/public/${name}`);
}
