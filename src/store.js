import { readFileSync, writeFileSync, existsSync } from 'node:fs';

export function load(path) {
  if (!existsSync(path)) return { books: [], members: [], loans: [], reservations: [] };
  return { books: [], members: [], loans: [], reservations: [], ...JSON.parse(readFileSync(path, 'utf8')) };
}

export function save(path, library) {
  writeFileSync(path, JSON.stringify(library, null, 2) + '\n');
}
