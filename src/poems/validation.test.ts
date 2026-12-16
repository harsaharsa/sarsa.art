import { describe, it, expect } from 'vitest';
import { readdirSync } from 'fs';
import { poetryGridStructure } from '../poetryGridStructure';
import { poemSlugs } from './poems';

function getGridSlugs(): string[] {
  return poetryGridStructure.rows
    .flatMap((row) => row.columns)
    .filter((column) => column.type === 'poem' && column.poem)
    .map((column) => column.poem!);
}

describe('poem alignment', () => {
  it('grid slugs match txt source files', () => {
    const txtSlugs = readdirSync('src/poems/txt')
      .filter((file) => file.endsWith('.txt'))
      .map((file) => file.replace(/\.txt$/, ''))
      .sort();

    expect(getGridSlugs().sort()).toEqual(txtSlugs);
  });

  it('generated poems match txt source files', () => {
    const txtSlugs = readdirSync('src/poems/txt')
      .filter((file) => file.endsWith('.txt'))
      .map((file) => file.replace(/\.txt$/, ''))
      .sort();

    expect([...poemSlugs].sort()).toEqual(txtSlugs);
  });

  it('every grid poem slug exists in generated poems', () => {
    const generated = new Set(poemSlugs);
    for (const slug of getGridSlugs()) {
      expect(generated.has(slug as (typeof poemSlugs)[number])).toBe(true);
    }
  });
});
