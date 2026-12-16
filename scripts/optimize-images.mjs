#!/usr/bin/env node
// Resizes JPGs to max display width and generates WebP variants.
// Run: node scripts/optimize-images.mjs

import { execSync } from 'child_process';
import { readdirSync } from 'fs';
import { join } from 'path';

const MAX_WIDTH = 840;
const IMAGE_DIRS = ['public/images'];

for (const dir of IMAGE_DIRS) {
  const jpgs = readdirSync(dir).filter((f) => f.endsWith('.jpg'));
  for (const file of jpgs) {
    const input = join(dir, file);
    const webp = join(dir, file.replace(/\.jpg$/, '.webp'));

    execSync(`magick "${input}" -resize "${MAX_WIDTH}x>" -quality 85 "${input}"`);
    execSync(`cwebp -q 80 "${input}" -o "${webp}"`);
    console.log(`Optimized ${input} → ${webp}`);
  }
}

const ogImage = 'public/og-image.jpg';
execSync(`magick "${ogImage}" -resize "1200x>" -quality 85 "${ogImage}"`);
execSync(`cwebp -q 80 "${ogImage}" -o "public/og-image.webp"`);
console.log(`Optimized ${ogImage}`);
