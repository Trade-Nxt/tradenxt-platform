import { execSync } from 'child_process';
import { existsSync, rmSync, cpSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

const branch = process.env.AWS_BRANCH || 'dev';
const mode = branch === 'uat' ? 'uat' : 'development';

// ── 1. Build the main platform (landing page) ────────────────
// Unchanged from the original: emits to the platform's Vite outDir (dist/).
console.log(`Building platform with mode: ${mode} (branch: ${branch})`);
execSync(`npx vite build --mode ${mode}`, { stdio: 'inherit' });

// ── 2. Build the nested eshop storefront under /eshop ────────
// Single-origin deployment: the storefront is served from the platform's
// own origin at the `/eshop/` sub-path. We build it with VITE_BASE=/eshop/
// so every asset URL carries that prefix, then drop its dist into the
// platform's build output at dist/eshop. The platform host then serves
// both apps from one origin — no second deployment, no second port.
//
// eshop is a self-contained Vite app (its own package.json / node_modules),
// so it builds independently and cannot affect the platform bundle above.
const eshopDir = join(__dirname, 'eshop');
const eshopDist = join(eshopDir, 'dist');
const platformDist = join(__dirname, 'dist');
const eshopOut = join(platformDist, 'eshop');

if (existsSync(eshopDir)) {
  console.log('Building eshop storefront (base=/eshop/) …');

  // Install eshop deps only when missing — keeps CI fast on warm caches.
  if (!existsSync(join(eshopDir, 'node_modules'))) {
    console.log('Installing eshop dependencies …');
    execSync('npm install', { cwd: eshopDir, stdio: 'inherit' });
  }

  // VITE_BASE drives eshop/vite.config.ts base (sub-path asset URLs).
  //
  // VITE_API_BASE is derived from SERVER_URL (an Amplify environment variable,
  // sourced from Amazon secrets, the SAME var the backend uses). The eshop's
  // price-discovery API is mounted at /eshop-api on the backend, so the base
  // the browser calls is `${SERVER_URL}/eshop-api`. Deriving it here at build
  // time means ONE codebase builds correctly for dev/uat/prod — Amplify sets
  // SERVER_URL per branch and this picks it up. If SERVER_URL is unset (e.g. a
  // local `npm run build`), we leave VITE_API_BASE empty so the eshop falls
  // back to its relative `/api` default via the Vite dev proxy.
  const serverUrl = (process.env.SERVER_URL || '').replace(/\/+$/, '');
  const eshopApiBase = serverUrl ? `${serverUrl}/eshop-api` : '';
  console.log(
    eshopApiBase
      ? `eshop VITE_API_BASE resolved from SERVER_URL → ${eshopApiBase}`
      : 'SERVER_URL not set — eshop will use its relative /api default',
  );

  execSync('npm run build', {
    cwd: eshopDir,
    stdio: 'inherit',
    env: { ...process.env, VITE_BASE: '/eshop/', VITE_API_BASE: eshopApiBase },
  });

  // Place the built storefront under the platform output at /eshop.
  rmSync(eshopOut, { recursive: true, force: true });
  cpSync(eshopDist, eshopOut, { recursive: true });
  console.log(`eshop copied to ${eshopOut}`);
} else {
  console.log('No eshop/ directory found — skipping storefront build.');
}
