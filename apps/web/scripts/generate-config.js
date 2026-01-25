import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from .env file
const envPath = path.resolve(__dirname, '../.env');
const result = dotenv.config({ path: envPath });

if (result.error) {
  console.warn('No .env file found, using defaults or process.env');
}

// Define the config object structure
const appConfig = {
  apiUrl: process.env.API_URL || 'http://localhost:3000/api',
  production: process.env.NODE_ENV === 'production',
};

// Ensure public directory exists
const publicDir = path.resolve(__dirname, '../public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

// Write config.json
const configPath = path.join(publicDir, 'config.json');
fs.writeFileSync(configPath, JSON.stringify(appConfig, null, 2));

console.log(`Config generated at ${configPath}`);
console.log(JSON.stringify(appConfig, null, 2));