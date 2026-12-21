// Publishes build/client to the gh-pages branch, which GitHub Pages serves.
// Local-first: run `npm run deploy` from a clean checkout of main.
import {execFileSync} from 'node:child_process';
import {mkdtempSync, rmSync, cpSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const run = (cmd, args, opts = {}) =>
  execFileSync(cmd, args, {stdio: 'inherit', ...opts});
const read = (cmd, args) => execFileSync(cmd, args, {encoding: 'utf8'}).trim();

if (read('git', ['status', '--porcelain'])) {
  console.error('deploy: the working tree has uncommitted changes. Commit them first.');
  process.exit(1);
}

const remote = read('git', ['remote', 'get-url', 'origin']);
const sha = read('git', ['rev-parse', '--short', 'HEAD']);
const dir = mkdtempSync(join(tmpdir(), 'offlineartisan-pages-'));

try {
  cpSync('build/client', dir, {recursive: true});
  run('git', ['init', '--quiet', '--initial-branch', 'gh-pages'], {cwd: dir});
  run('git', ['add', '--all'], {cwd: dir});
  run('git', ['commit', '--quiet', '-m', `Deploy ${sha}`], {cwd: dir});
  // The branch holds build output only, so each deploy replaces it outright.
  run('git', ['push', '--force', remote, 'gh-pages'], {cwd: dir});
  console.log(`deploy: pushed ${sha} to gh-pages`);
} finally {
  rmSync(dir, {recursive: true, force: true});
}
