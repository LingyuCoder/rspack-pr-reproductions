import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const revisions = {
  base: '1f6424f52ea8f411b0fa2a9dd3d5836798d532e6',
  head: '061f13610e0e47a034bf8e37561b628877fb934e',
};
const root = process.env.RSPACK_ROOT;
assert(root, 'Set RSPACK_ROOT to a Rspack checkout containing both commits');

function run(revision) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'dojang-'));
  try {
    const archive = path.join(cwd, 'source.tar');
    execFileSync('git', [
      '-C', root, 'archive', '--output', archive, revision, '--',
      'Cargo.toml', 'Cargo.lock', 'rust-toolchain.toml', '.cargo', 'scripts', 'crates', 'xtask',
    ]);
    execFileSync('tar', ['-xf', archive], { cwd });
    const examples = path.join(cwd, 'crates/rspack_dojang/examples');
    fs.mkdirSync(examples, { recursive: true });
    fs.copyFileSync(new URL('./probe.rs', import.meta.url), path.join(examples, 'probe.rs'));
    const stdout = execFileSync('cargo', [
      'run', '--locked', '--quiet', '--target-dir', path.join(cwd, 'build'),
      '-p', 'rspack_dojang', '--example', 'probe',
    ], { cwd, encoding: 'utf8' });
    return JSON.parse(stdout);
  } finally {
    fs.rmSync(cwd, { recursive: true, force: true });
  }
}

const base = run(revisions.base);
const head = run(revisions.head);
console.log(JSON.stringify({ revisions, node: process.version, platform: process.platform,
  arch: process.arch, base, head }, null, 2));
assert.equal(base.folder.rendered, '<script>const dir = "C:\\\\café\\\\";</script>');
assert.match(head.folder.addError, /does not have terminated " for string/);
for (const result of [base, head]) {
  assert.equal(result.noTrailingSlash.rendered, 'C:\\\\café');
  assert.equal(result.escapedQuote.rendered, 'a\\"b');
  assert.match(result.asciiFolder.addError, /does not have terminated " for string/);
}
