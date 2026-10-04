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
  // The eshop's price-discovery API is mounted at /eshop-api on the backend
  // HOST ROOT (see tradenxt-server app.js: `app.use('/eshop-api', ...)`), NOT
  // under /api/v1. We need the backend ORIGIN, then append /eshop-api.
  //
  // We resolve the origin from the first env var that is actually present in
  // the build environment, trying the names most likely to be set in Amplify:
  //   VITE_API_BASE_URL  — Vite-style var (matches tradenxt-web's convention)
  //   SERVER_BASE_URL    — the backend's own base (e.g. ".../api/v1")
  //   VITE_ESHOP_API_BASE / ESHOP_API_BASE — explicit overrides, if ever set
  // Any path on the value (/api/v1, /api, trailing slash) is stripped to the
  // origin. If NONE are set, we fall back to a per-branch hardcoded origin so
  // the deployed site still works instead of silently using the relative /api
  // (which 404s against the static host). Set the right env var in the Amplify
  // console to override the fallback for uat/prod.
  // TEMPORARY DIAGNOSTIC: fallback origins intentionally set to a bogus host.
  // If the deployed eshop calls https://FALLBACK-NOT-ENV.tradenxt.in/eshop-api,
  // then NO env var reached the build and the fallback is being used. If it
  // calls api-dev.tradenxt.in, the env var (VITE_API_BASE_URL / SERVER_BASE_URL)
  // is working. Revert these to the real hosts once confirmed.
  const BRANCH_ORIGIN_FALLBACK = {
    uat: 'https://fallback-not-env.tradenxt.in',
    dev: 'https://fallback-not-env.tradenxt.in',
  };

  const originCandidates = [
    process.env.VITE_API_BASE_URL,
    process.env.SERVER_BASE_URL,
    process.env.VITE_ESHOP_API_BASE,
    process.env.ESHOP_API_BASE,
  ].filter(Boolean);

  const toOrigin = (raw) => {
    try {
      return new URL(raw).origin;
    } catch {
      // Not a full URL — strip a trailing /api or /api/v1 path if present.
      return raw.replace(/\/api(\/v\d+)?\/?$/, '').replace(/\/+$/, '');
    }
  };

  let originSource = originCandidates[0] ? 'env var' : `branch fallback (${branch})`;
  const resolvedOrigin = originCandidates.length
    ? toOrigin(originCandidates[0])
    : (BRANCH_ORIGIN_FALLBACK[branch] || BRANCH_ORIGIN_FALLBACK.dev);

  const eshopApiBase = `${resolvedOrigin}/eshop-api`;
  console.log(
    `eshop VITE_API_BASE → ${eshopApiBase}  (from ${originSource}` +
      (originCandidates[0] ? `: ${originCandidates[0]}` : '') + ')',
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
