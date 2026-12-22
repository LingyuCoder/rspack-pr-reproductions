import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const revisions = {
  base: '7b097d2422efc6a9271b3236f0e615d6e3c4664b',
  head: '45f31c7dd8d1bc389903df371fe05922a7868c24',
};

function execute(file) {
  const result = spawnSync(process.execPath, [file], { encoding: 'utf8' });
  if (result.error) throw result.error;
  if (result.status === 0) return result.stdout.trim();
  const message = result.stderr.match(/^SyntaxError: .+$/m);
  if (!message) throw new Error(result.stderr);
  return message[0];
}

async function build(rspack, entry, optimization = {}, modern = false) {
  const path = mkdtempSync(join(tmpdir(), 'rspack-asi-'));
  try {
    const output = modern
      ? { path, filename: 'bundle.mjs', module: true, library: { type: 'modern-module' } }
      : { path, filename: 'bundle.cjs' };
    const options = {
      context: import.meta.dirname,
      entry,
      mode: 'production',
      target: 'node',
      output,
      optimization,
    };
    const stats = await new Promise((resolve, reject) => {
      rspack(options, (error, stats) => error ? reject(error) : resolve(stats));
    });
    if (stats.hasErrors()) {
      const error = stats.toString({ all: false, errors: true, colors: false });
      assert.match(error, /Chunk minification failed/);
      assert.match(error, /Expression expected/);
      assert.match(error, /\(;\(\/\* inlined export \.enabled/);
      return { error: 'Chunk minification failed: Expression expected' };
    }
    const file = join(path, output.filename);
    const code = readFileSync(file, 'utf8');
    const result = execute(file);
    if (optimization.minimize !== false) return { result };
    const line = code.split('\n').find(line => line.includes('inlined export .enabled'));
    assert(line, 'Expected enabled to be inlined');
    if (optimization.concatenateModules) {
      assert.match(code, /CONCATENATED MODULE: .\/flags\.mjs/);
    }
    return { result, line: line.trim() };
  } finally {
    rmSync(path, { recursive: true, force: true });
  }
}

function runRevision(root, binding) {
  const env = { ...process.env };
  delete env.RSPACK_BINDING;
  delete env.NAPI_RS_NATIVE_LIBRARY_PATH;
  delete env.NAPI_RS_FORCE_WASI;
  if (binding) env.NAPI_RS_NATIVE_LIBRARY_PATH = resolve(binding);
  const args = [fileURLToPath(import.meta.url), '--build', resolve(root)];
  return JSON.parse(execFileSync(process.execPath, args, { env, encoding: 'utf8' }));
}

if (process.argv[2] === '--build') {
  const core = join(process.argv[3], 'packages/rspack/dist/index.js');
  const { rspack, rspackVersion } = await import(pathToFileURL(core));
  const esm = './entry.mjs';
  console.log(JSON.stringify({
    rspackVersion,
    production: await build(rspack, esm),
    concatenated: await build(rspack, esm, { minimize: false, concatenateModules: true }),
    separate: await build(rspack, esm, { minimize: false, concatenateModules: false }),
    modern: await build(rspack, esm, { minimize: false, runtimeChunk: false }, true),
    commonjs: await build(rspack, './entry.cjs', { minimize: false }),
    inlineOff: await build(rspack, esm, { inlineExports: false }),
  }));
} else {
  const { RSPACK_BASE_ROOT, RSPACK_PR_ROOT, BASE_BINDING, PR_BINDING } = process.env;
  assert(RSPACK_BASE_ROOT && RSPACK_PR_ROOT, 'Set RSPACK_BASE_ROOT and RSPACK_PR_ROOT');
  const native = {
    esm: execute(join(import.meta.dirname, 'entry.mjs')),
    commonjs: execute(join(import.meta.dirname, 'entry.cjs')),
  };
  const base = runRevision(RSPACK_BASE_ROOT, BASE_BINDING);
  const head = runRevision(RSPACK_PR_ROOT, PR_BINDING);
  console.log(JSON.stringify({
    node: process.version, platform: process.platform, arch: process.arch,
    revisions, native, base, head,
  }, null, 2));
  assert.deepEqual(native, { esm: '1', commonjs: '1' });
  assert.equal(base.production.result, '1');
  assert.equal(head.production.error, 'Chunk minification failed: Expression expected');
  assert.equal(base.inlineOff.result, '1');
  assert.equal(head.inlineOff.result, '1');
  for (const mode of ['concatenated', 'separate', 'modern', 'commonjs']) {
    assert.equal(base[mode].result, '1');
    assert.equal(head[mode].result, "SyntaxError: Unexpected token ';'");
    assert.match(base[mode].line, /^\(\(\/\* inlined export/);
    assert.match(head[mode].line, /^\(;\(\/\* inlined export/);
  }
}
