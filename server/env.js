// Loads server/.env by its file location, so the server works no matter
// which folder it is started from. Import this first in index.js:
// imports run before index.js's own code, and db.js reads process.env
// as soon as it loads.
import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';

dotenv.config({ path: fileURLToPath(new URL('./.env', import.meta.url)), quiet: true });
