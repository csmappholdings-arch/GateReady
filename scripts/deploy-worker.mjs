import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';

const REQUIRED_SECRETS = [
  'STRIPE_SECRET_KEY',
  'STRIPE_WEBHOOK_SECRET',
  'STRIPE_PRICE_SILVER_MONTHLY',
  'STRIPE_PRICE_SILVER_YEARLY',
  'STRIPE_PRICE_GOLD_MONTHLY',
  'STRIPE_PRICE_GOLD_YEARLY',
  'STRIPE_PRICE_PLATINUM_MONTHLY',
  'STRIPE_PRICE_PLATINUM_YEARLY',
  'RESEND_API_KEY',
  'FIREBASE_SERVICE_ACCOUNT_JSON'
];

// Load .env as fallback without overriding already-set CI / Cloudflare Build env vars
const envPath = path.resolve(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath, override: false, quiet: true });
}

const missingNames = REQUIRED_SECRETS.filter((name) => {
  const val = process.env[name];
  return !val || !String(val).trim();
});

if (missingNames.length > 0) {
  console.error(
    `[Deploy] Missing required secret(s) in environment (names only): ${missingNames.join(', ')}`
  );
  process.exit(1);
}

for (const secretName of REQUIRED_SECRETS) {
  const value = String(process.env[secretName]).trim();
  console.log(`[Deploy] Binding secret via wrangler secret put: ${secretName}`);
  const result = spawnSync('npx', ['--yes', 'wrangler', 'secret', 'put', secretName], {
    input: value,
    encoding: 'utf8',
    stdio: ['pipe', 'pipe', 'pipe']
  });

  if (result.status !== 0) {
    const errText = (result.stderr || result.stdout || '').trim();
    console.error(
      `[Deploy] FAILED wrangler secret put ${secretName} (exit ${result.status ?? 1}): ${errText}`
    );
    process.exit(result.status || 1);
  }
  console.log(`[Deploy] Bound secret: ${secretName}`);
}

console.log('[Deploy] Building frontend & prerendered pages (npm run build)...');
const buildResult = spawnSync('npm', ['run', 'build'], { stdio: 'inherit' });
if (buildResult.status !== 0) {
  process.exit(buildResult.status || 1);
}

console.log('[Deploy] Deploying Cloudflare Worker & static assets (npx wrangler deploy)...');
const deployResult = spawnSync('npx', ['--yes', 'wrangler', 'deploy'], { stdio: 'inherit' });
if (deployResult.status !== 0) {
  process.exit(deployResult.status || 1);
}

console.log('[Deploy] Successfully bound all 10 secrets and deployed gateready Worker.');
