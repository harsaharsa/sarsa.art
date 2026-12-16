#!/usr/bin/env node
// Resizes JPGs/PNGs to display widths and generates WebP variants across public/.
// Run: node scripts/optimize-images.mjs

import { execFileSync } from 'node:child_process'
import { readdirSync } from 'node:fs'
import { join } from 'node:path'

for (const file of readdirSync('public/images').filter((f) => f.endsWith('.jpg'))) {
  const input = join('public/images', file)
  const webp = input.replace(/\.jpg$/, '.webp')
  execFileSync('magick', [input, '-resize', '840x>', '-quality', '85', input])
  execFileSync('cwebp', ['-quiet', '-q', '80', input, '-o', webp])
  console.log(`Optimized ${input} → ${webp}`)
}

execFileSync('magick', ['public/og-image.jpg', '-resize', '1200x>', '-quality', '85', 'public/og-image.jpg'])
execFileSync('cwebp', ['-quiet', '-q', '80', 'public/og-image.jpg', '-o', 'public/og-image.webp'])

// Portfolio & company inline assets
execFileSync('magick', ['public/assets/composer-pro.png', '-resize', '1400x>', '-quality', '85', 'public/assets/composer-pro-preview.jpg'])
execFileSync('cwebp', ['-quiet', '-q', '82', 'public/assets/composer-pro-preview.jpg', '-o', 'public/assets/composer-pro-preview.webp'])

execFileSync('magick', ['public/assets/bioenergetics-berlin.jpg', '-resize', '1400x>', '-quality', '85', 'public/assets/bioenergetics-berlin.jpg'])
execFileSync('cwebp', ['-quiet', '-q', '82', 'public/assets/bioenergetics-berlin.jpg', '-o', 'public/assets/bioenergetics-berlin.webp'])

execFileSync('cwebp', ['-quiet', '-q', '82', 'public/assets/harri.jpg', '-o', 'public/assets/harri.webp'])
execFileSync('cwebp', ['-quiet', '-q', '82', 'public/assets/know-thyself.png', '-o', 'public/assets/know-thyself.webp'])
console.log('Optimized public/assets/ images')
