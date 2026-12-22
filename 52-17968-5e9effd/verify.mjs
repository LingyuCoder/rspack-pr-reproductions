import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const revisions = {
  base: '1f6424f52ea8f411b0fa2a9dd3d5836798d532e6',
  head: '5e9effd3442ef34723fa6686911a706b10e3f5f2',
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
for (const [key, expected] of [['array', 'AB'], ['files', 'main.js'], ['range', '012']]) {
  assert.equal(base[key].rendered, expected);
  assert.equal(head[key].rendered, expected);
  assert.equal(base[key + 'Grouped'].rendered, expected);
  assert.equal(head[key + 'Grouped'].addError, 'Unexpected token after expression: Some(ParenOpen)');
}
