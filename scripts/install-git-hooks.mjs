// Points this clone's Git hooks at .githooks/ (the push guard in CONTRIBUTING.md).
// Runs from `npm install` at the repo root through the "prepare" script.
// It never fails an install: in CI, on a host, without Git or outside a clone it does nothing.
import { execFileSync } from 'node:child_process';
import { chmodSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const hooksDir = path.join(root, '.githooks');

try {
  const skip =
    process.env.CI ||
    process.env.VERCEL ||
    process.env.NETLIFY ||
    process.env.RENDER ||
    !existsSync(path.join(root, '.git')) ||
    !existsSync(hooksDir);

  if (!skip) {
    execFileSync('git', ['config', 'core.hooksPath', '.githooks'], { cwd: root, stdio: 'ignore' });
    // Git ignores hooks that are not executable (macOS and Linux). No effect on Windows.
    chmodSync(path.join(hooksDir, 'pre-push'), 0o755);
    console.log('Push guard installed (.githooks/pre-push).');
  }
} catch {
  // No Git on this machine: nothing to install.
}
