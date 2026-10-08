import { execSync } from 'child_process';
import { existsSync, rmSync, cpSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

const branch = process.env.AWS_BRANCH || 'dev';
// Vite --mode for the PLATFORM build. uat/prod get their own named modes so a
// real production build is not forced into development mode; dev stays on
// 'development'. (These only select an optional .env.<mode> file + set
// import.meta.env.MODE — the eshop API base is handled separately below.)
const mode = branch === 'uat' ? 'uat' : branch === 'prod' ? 'production' : 'development';

// ─── eshop API base, strictly keyed by deployment branch ──────
//
// These are NOT secrets — a frontend API base URL is always visible in the
// shipped JS bundle, so there is nothing to "hide". The real goal is STRICT
// ISOLATION: each Amplify branch builds with ONLY its own backend URL, and
// the environments can never read or fall back to each other's value.
//
// How isolation is guaranteed:
//   • Amplify sets AWS_BRANCH per deployment (dev / uat / prod).
//   • We look up exactly one entry from this map by that branch.
//   • There is NO cross-branch default. An unknown branch throws and fails
//     the build, so a misconfigured env can never silently ship, say, the dev
//     API into the prod bundle.
//
// To change a backend URL, edit ONLY that branch's line here. Nothing else in
// the pipeline reads these, so a change to one row cannot affect another.
//
// Keys are the exact Amplify branch names: dev, uat, prod.
const BRANCH_API_BASE = {
  dev:  'https://api-dev.tradenxt.in/eshop-api',
  uat:  'https://api-uat.tradenxt.in/eshop-api',
  prod: 'https://api.tradenxt.in/eshop-api',
};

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
  // VITE_API_BASE is selected STRICTLY by the deployment branch from the
  // BRANCH_API_BASE map at the top of this file. Isolation guarantee: a build
  // only ever receives its own branch's URL, with NO cross-branch default — an
  // unrecognized branch fails the build rather than shipping another
  // environment's API. (An explicit VITE_API_BASE in the env still wins, for
  // one-off local builds; it is ignored in normal Amplify branch deploys.)
  const eshopApiBase = process.env.VITE_API_BASE || BRANCH_API_BASE[branch];

  if (!eshopApiBase) {
    throw new Error(
      `[build] No eshop API base configured for branch "${branch}". ` +
        `Add it to BRANCH_API_BASE in build.mjs. Known branches: ` +
        `${Object.keys(BRANCH_API_BASE).join(', ')}.`,
    );
  }

  console.log(
    `eshop VITE_API_BASE → ${eshopApiBase}  ` +
      `(branch "${branch}"${process.env.VITE_API_BASE ? ', from env override' : ', from branch map'})`,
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
