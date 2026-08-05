import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';
import app from './app.js';
import { connectDB } from './config/db.js';

// Load the server's .env file regardless of the directory npm/nodemon was run from.
const currentDir = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(currentDir, '../.env') });

const required = ['MONGO_URI', 'JWT_SECRET', 'CLIENT_URL'];
const missing = required.filter((key) => !process.env[key]);
if (missing.length) {
  console.error(`Configuration error: missing ${missing.join(', ')}.`);
  console.error('Copy server/.env.example to server/.env, then provide the required values.');
  process.exit(1);
}

const port = process.env.PORT || 5000;
await connectDB();
app.listen(port, () => console.log(`API listening on port ${port}`));
