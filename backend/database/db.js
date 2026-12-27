import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync } from 'node:fs';

const dir = new URL('../../data/', import.meta.url);
mkdirSync(dir, { recursive: true });

export const db = new DatabaseSync(new URL('erai.db', dir));
db.exec('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;');
db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
