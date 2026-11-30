import { execSync } from 'child_process';
import { existsSync, rmSync, cpSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// DEPLOY_ENV replaces AWS_BRANCH. Set it in Vercel project settings.
// AWS_BRANCH is kept as a fallback so existing pipelines don't break immediately.
const env = process.env.DEPLOY_ENV || process.env.AWS_BRANCH || 'dev';
const mode = env === 'uat' ? 'uat' : env === 'prod' || env === 'production' ? 'production' : 'development';

// ─── eshop API base ────────────────────────────────────────────────────────
//
// VITE_API_BASE must be set in the Vercel environment variables for each
// deployment environment. It replaces the old hardcoded AWS Amplify branch map.
//
// Example Vercel env var values:
//   dev  → https://tradenxt-server-dev.onrender.com/eshop-api
//   uat  → https://tradenxt-server-uat.onrender.com/eshop-api
//   prod → https://tradenxt-server.onrender.com/eshop-api
//
// An explicit VITE_API_BASE in the environment always wins.
// If neither is set, the build fails loudly rather than shipping a broken bundle.
const eshopApiBase = process.env.VITE_API_BASE;

// ── 1. Build the main platform (landing page) ────────────────────────────
console.log(`Building platform with mode: ${mode} (env: ${env})`);
execSync(`npx vite build --mode ${mode}`, { stdio: 'inherit' });

// ── 2. Build the nested eshop storefront under /eshop ────────────────────
const eshopDir  = join(__dirname, 'eshop');
const eshopDist = join(eshopDir, 'dist');
const platformDist = join(__dirname, 'dist');
const eshopOut  = join(platformDist, 'eshop');

if (existsSync(eshopDir)) {
  if (!eshopApiBase) {
    throw new Error(
      `[build] VITE_API_BASE is not set. ` +
      `Set it in your Vercel environment variables to the Render backend URL + /eshop-api. ` +
      `Example: https://tradenxt-server.onrender.com/eshop-api`
    );
  }

  console.log(`Building eshop storefront (base=/eshop/) …`);
  console.log(`eshop VITE_API_BASE → ${eshopApiBase}`);

  if (!existsSync(join(eshopDir, 'node_modules'))) {
    console.log('Installing eshop dependencies …');
    execSync('npm install', { cwd: eshopDir, stdio: 'inherit' });
  }

  execSync('npm run build', {
    cwd: eshopDir,
    stdio: 'inherit',
    env: { ...process.env, VITE_BASE: '/eshop/', VITE_API_BASE: eshopApiBase },
  });

  rmSync(eshopOut, { recursive: true, force: true });
  cpSync(eshopDist, eshopOut, { recursive: true });
  console.log(`eshop copied to ${eshopOut}`);
} else {
  console.log('No eshop/ directory found — skipping storefront build.');
}
