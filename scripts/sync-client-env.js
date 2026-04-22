const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const serverEnvPath = path.join(rootDir, 'server', '.env');
const clientEnvPath = path.join(rootDir, 'client', '.env');

function parseEnv(content) {
  return content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'))
    .reduce((acc, line) => {
      const idx = line.indexOf('=');
      if (idx === -1) return acc;
      const key = line.slice(0, idx).trim();
      const value = line.slice(idx + 1).trim();
      acc[key] = value;
      return acc;
    }, {});
}

let backendUrl = (process.env.BACKEND_URL || '').trim();

if (!backendUrl && fs.existsSync(serverEnvPath)) {
  const serverEnv = parseEnv(fs.readFileSync(serverEnvPath, 'utf8'));
  backendUrl = (serverEnv.BACKEND_URL || '').trim();
}

if (!backendUrl) {
  console.error('BACKEND_URL is missing. Set it in environment variables or server/.env.');
  process.exit(1);
}

const normalizedBackendUrl = backendUrl.replace(/\/+$/, '');
const clientEnvContent = `VITE_API_URL=${normalizedBackendUrl}/api\n`;

fs.writeFileSync(clientEnvPath, clientEnvContent, 'utf8');
console.log(`Synced client/.env with VITE_API_URL=${normalizedBackendUrl}/api`);
