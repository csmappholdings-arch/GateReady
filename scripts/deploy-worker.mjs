import { spawnSync } from 'node:child_process';

console.log('[Deploy] Building frontend & prerendered pages (npm run build)...');
const buildResult = spawnSync('npm', ['run', 'build'], { stdio: 'inherit' });
if (buildResult.status !== 0) {
  process.exit(buildResult.status || 1);
}

const deployArgs = ['--yes', 'wrangler', 'deploy', '--keep-vars'];
const optionalSecretsFile = process.env.WRANGLER_SECRETS_FILE?.trim();
if (optionalSecretsFile) {
  deployArgs.push('--secrets-file', optionalSecretsFile);
}

console.log(
  '[Deploy] Deploying Cloudflare Worker & static assets with inherit bindings from wrangler.toml [secrets]...'
);
const deployResult = spawnSync('npx', deployArgs, { stdio: 'inherit' });
if (deployResult.status !== 0) {
  process.exit(deployResult.status || 1);
}

console.log(
  '[Deploy] Successfully deployed gateready Worker with permanent secret inherit bindings and scheduled cron trigger.'
);
