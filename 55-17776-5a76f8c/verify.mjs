import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

function execute(file) {
  const result = spawnSync(process.execPath, [file], { encoding: 'utf8' });
  if (result.error) throw result.error;
  if (result.status === 0) return result.stdout.trim();
  const error = result.stderr.match(/^SyntaxError: Named export 'v2' not found\./m);
  if (!error) throw new Error(result.stderr);
  return error[0];
}

async function build(rspack, optimization = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'rspack-external-in-'));
  try {
    copyFileSync(join(import.meta.dirname, 'dep.cjs'), join(dir, 'dep.cjs'));
    const options = {
      context: import.meta.dirname,
      entry: './entry.mjs',
      mode: 'production',
      target: 'node',
      experiments: { outputModule: true },
      output: { path: dir, filename: 'bundle.mjs', module: true },
      externalsType: 'module',
      externals: { './dep.cjs': { module: './dep.cjs', interop: 'default' } },
      optimization,
    };
    const stats = await new Promise((resolve, reject) => {
      rspack(options, (error, stats) => error ? reject(error) : resolve(stats));
    });
    assert(!stats.hasErrors(), stats.toString('errors-only'));
    const file = join(dir, 'bundle.mjs');
    return {
      firstImport: readFileSync(file, 'utf8').match(/import[^;]+;/)?.[0],
      result: execute(file),
    };
  } finally {
    rmSync(dir, { recursive: true, force: true });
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
    production: await build(rspack),
    unminified: await build(rspack, { minimize: false }),
    noConcatenation: await build(rspack, { concatenateModules: false }),
  }));
} else {
  const { RSPACK_BASE_ROOT, RSPACK_PR_ROOT, BASE_BINDING, PR_BINDING } = process.env;
  assert(RSPACK_BASE_ROOT && RSPACK_PR_ROOT, 'Set RSPACK_BASE_ROOT and RSPACK_PR_ROOT');
  const native = execute(join(import.meta.dirname, 'entry.mjs'));
  const base = runRevision(RSPACK_BASE_ROOT, BASE_BINDING);
  const head = runRevision(RSPACK_PR_ROOT, PR_BINDING);
  console.log(JSON.stringify({
    node: process.version, platform: process.platform, arch: process.arch,
    native, base, head,
  }, null, 2));
  assert.equal(native, 'false');
  assert.equal(base.noConcatenation.result, native);
  assert.equal(head.noConcatenation.result, native);
  for (const key of ['production', 'unminified']) {
    assert.equal(base[key].result, native);
    assert.equal(head[key].result, "SyntaxError: Named export 'v2' not found.");
  }
  assert.match(base.unminified.firstImport, /^import \* as /);
  assert.match(head.unminified.firstImport, /\bv2\b/);
}
