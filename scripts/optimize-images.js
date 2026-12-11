#!/usr/bin/env node
// Compress the photos in views/images.
//
// Run it where Node is available (your server or laptop):
//   npm install --no-save sharp
//   node scripts/optimize-images.js            # dry run, shows the savings
//   node scripts/optimize-images.js --write    # backs up originals to backups/, then rewrites
//
// After --write, deploy views/images to the server and restart the app.

const fs = require('fs');
const path = require('path');

const DIR = path.join(__dirname, '..', 'views', 'images');
const WRITE = process.argv.includes('--write');
const MAX_WIDTH = 1600;

const kb = (bytes) => (bytes / 1024).toFixed(0) + ' KB';

const run = async () => {
  const sharp = require('sharp');
  const files = fs.readdirSync(DIR).filter((f) => /\.(jpe?g|png)$/i.test(f));
  const backupDir = path.join(__dirname, '..', 'backups', 'images-' + new Date().toISOString().slice(0, 10));

  if (WRITE) fs.mkdirSync(backupDir, { recursive: true });

  let before = 0;
  let after = 0;

  for (const file of files) {
    const src = path.join(DIR, file);
    const original = fs.statSync(src).size;

    const resized = sharp(src).resize({ width: MAX_WIDTH, withoutEnlargement: true });
    const buffer = await (/\.png$/i.test(file)
      ? resized.png({ compressionLevel: 9, palette: true, quality: 85 })
      : resized.jpeg({ quality: 78, mozjpeg: true })
    ).toBuffer();

    before += original;
    after += buffer.length;
    console.log(`${file}: ${kb(original)} → ${kb(buffer.length)}`);

    if (WRITE) {
      fs.copyFileSync(src, path.join(backupDir, file));
      fs.writeFileSync(src, buffer);
    }
  }

  console.log(
    `Total: ${kb(before)} → ${kb(after)} ` +
    (WRITE ? `(written — originals saved in ${backupDir})` : '(dry run, nothing changed)')
  );
};

run().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
