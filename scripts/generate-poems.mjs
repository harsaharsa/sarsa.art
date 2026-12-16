#!/usr/bin/env node
// Generates src/poems/poems.ts from src/poems/txt/*.txt
// Format: first line is title, blank line separates stanzas, <br> lines preserved
// Run: node scripts/generate-poems.mjs

import { readFileSync, readdirSync, writeFileSync } from 'fs';
import { basename } from 'path';

const TXT_DIR = 'src/poems/txt';
const GRID_FILE = 'src/poetryGridStructure.ts';
const OUT_FILE = 'src/poems/poems.ts';

const escape = (s) => s.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/`/g, '\\`').replace(/\$/g, '\\$');

function getGridSlugs() {
  const content = readFileSync(GRID_FILE, 'utf-8');
  return [...content.matchAll(/poem:\s*"([^"]+)"/g)].map((match) => match[1]);
}

const files = readdirSync(TXT_DIR).filter((f) => f.endsWith('.txt')).sort();
const txtSlugs = files.map((file) => basename(file, '.txt'));
const gridSlugs = getGridSlugs();

const missingTxt = gridSlugs.filter((slug) => !txtSlugs.includes(slug));
const orphanTxt = txtSlugs.filter((slug) => !gridSlugs.includes(slug));

if (missingTxt.length > 0) {
  console.error(`Grid slugs missing txt files: ${missingTxt.join(', ')}`);
  process.exit(1);
}

if (orphanTxt.length > 0) {
  console.error(`Txt files not referenced in grid: ${orphanTxt.join(', ')}`);
  process.exit(1);
}

const poems = files.map((file) => {
  const slug = basename(file, '.txt');
  const content = readFileSync(`${TXT_DIR}/${file}`, 'utf-8');
  const lines = content.split('\n');

  const title = lines[0].trim();
  if (!title) {
    console.error(`${file}: missing title on first line`);
    process.exit(1);
  }

  const stanzas = [];
  let current = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim() === '') {
      if (current.length > 0) {
        stanzas.push(current);
        current = [];
      }
    } else {
      current.push(line);
    }
  }
  if (current.length > 0) {
    stanzas.push(current);
  }

  if (stanzas.length === 0) {
    console.error(`${file}: no stanzas found`);
    process.exit(1);
  }

  return { slug, title, stanzas };
});

const slugUnion = txtSlugs.map((slug) => `"${slug}"`).join(' | ');

let ts = `export type PoemSlug = ${slugUnion};\n\n`;
ts += `export const poemSlugs = [\n${txtSlugs.map((slug) => `  "${slug}",`).join('\n')}\n] as const satisfies readonly PoemSlug[];\n\n`;
ts += 'export const poems = [\n';

for (const poem of poems) {
  ts += '  {\n';
  ts += `    slug: "${escape(poem.slug)}",\n`;
  ts += `    title: "${escape(poem.title)}",\n`;
  ts += '    poem: [\n';
  for (const stanza of poem.stanzas) {
    ts += '      [\n';
    for (const line of stanza) {
      ts += `        "${escape(line)}",\n`;
    }
    ts += '      ],\n';
  }
  ts += '    ],\n';
  ts += '  },\n';
}
ts += '];\n';

writeFileSync(OUT_FILE, ts);
console.log(`Generated ${OUT_FILE} with ${poems.length} poems`);
