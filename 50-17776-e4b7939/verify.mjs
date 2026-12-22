import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const revisions = {
  base: '21d2d4c2f4fd68bb0ab48adf0762185f725ab96d',
  head: 'e4b7939ef6838d6c66dc4b88161683e9017b8f82',
};

function execute(file) {
  const result = spawnSync(process.execPath, [file], { encoding: 'utf8' });
  if (result.error) throw result.error;
  if (result.status === 0) return result.stdout.trim();
  const error = result.stderr.match(/^ReferenceError: .+$/m);
  if (!error) throw new Error(result.stderr);
  return error[0];
}

async function build(rspack, mode, optimization = {}) {
  const output = mkdtempSync(join(tmpdir(), 'rspack-in-guard-'));
  try {
    const options = {
      context: import.meta.dirname,
      entry: './entry.mjs',
      target: 'node',
      mode,
      optimization,
      output: { path: output, filename: 'bundle.cjs' },
    };
    const stats = await new Promise((resolve, reject) => {
      rspack(options, (error, stats) => error ? reject(error) : resolve(stats));
    });
    assert.equal(stats.hasErrors(), false, stats.toString('errors-only'));
    return execute(join(output, 'bundle.cjs'));
  } finally {
    rmSync(output, { recursive: true, force: true });
  }
}

function runRevision(root, binding) {
  const env = { ...process.env };
  delete env.NAPI_RS_NATIVE_LIBRARY_PATH;
  delete env.NAPI_RS_FORCE_WASI;
  if (binding) env.NAPI_RS_NATIVE_LIBRARY_PATH = resolve(binding);
  const args = [fileURLToPath(import.meta.url), '--build', resolve(root)];
  return JSON.parse(execFileSync(process.execPath, args, { env, encoding: 'utf8' }));
}

if (process.argv[2] === '--build') {
  const core = join(process.argv[3], 'packages/rspack/dist/index.js');
  const { rspack, rspackVersion } = await import(pathToFileURL(core));
  console.log(JSON.stringify({
    rspackVersion,
    production: await build(rspack, 'production'),
    development: await build(rspack, 'development'),
    providedExportsOff: await build(rspack, 'production', { providedExports: false }),
  }));
} else {
  const { RSPACK_BASE_ROOT, RSPACK_PR_ROOT, BASE_BINDING, PR_BINDING } = process.env;
  assert(RSPACK_BASE_ROOT && RSPACK_PR_ROOT, 'Set RSPACK_BASE_ROOT and RSPACK_PR_ROOT');
  const native = execute(join(import.meta.dirname, 'entry.mjs'));
  const base = runRevision(RSPACK_BASE_ROOT, BASE_BINDING);
  const head = runRevision(RSPACK_PR_ROOT, PR_BINDING);
  console.log(JSON.stringify({
    node: process.version, platform: process.platform, arch: process.arch,
    revisions, native, base, head,
  }, null, 2));
  assert.equal(native, '2');
  assert.equal(base.providedExportsOff, native);
  assert.equal(head.providedExportsOff, native);
  for (const mode of ['production', 'development']) {
    assert.equal(base[mode], 'fallback');
    assert.equal(head[mode], 'ReferenceError: config is not defined');
  }
}
