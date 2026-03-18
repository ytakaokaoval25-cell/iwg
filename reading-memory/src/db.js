import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DB_PATH = join(__dirname, '../data/db.json');

const defaultDb = {
  books: [],
  notes: [],
  reviews: []
};

export function readDb() {
  if (!existsSync(DB_PATH)) {
    writeFileSync(DB_PATH, JSON.stringify(defaultDb, null, 2), 'utf-8');
    return structuredClone(defaultDb);
  }
  return JSON.parse(readFileSync(DB_PATH, 'utf-8'));
}

export function writeDb(data) {
  writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}
