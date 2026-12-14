import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const revisions = {
  base: '149bce0b5035aadd8e710545c2fd5d3cac73cbf3',
  head: '6aff328967db76b5180746923cbb54a34d3f95cd',
};

async function build(rspack, useGetter) {
  const context = fs.mkdtempSync(path.join(os.tmpdir(), 'rspack-output-getter-'));
  const output = path.join(context, 'dist');
  const marker = path.join(output, 'marker.txt');
  const bundle = path.join(output, 'bundle.js');
  let compiler;
  try {
    fs.writeFileSync(path.join(context, 'entry.js'), 'console.log(42);');
    fs.mkdirSync(output);
    fs.writeFileSync(marker, 'keep');
    compiler = rspack({
      context,
      mode: 'none',
      entry: './entry.js',
      output: { path: output, filename: 'bundle.js', clean: true },
      plugins: [
        {
          apply(compiler) {
            compiler.hooks.initialize.tap('DisableOutput', () => {
              if (useGetter) {
                Object.defineProperty(compiler, 'outputFileSystem', {
                  configurable: true,
                  get: () => null,
                });
              } else {
                compiler.outputFileSystem = null;
              }
            });
          },
        },
      ],
    });
    assert.equal(compiler.outputFileSystem, null);
    const stats = await new Promise((resolve, reject) => {
      compiler.run((err, result) => err ? reject(err) : resolve(result));
    });
    assert.equal(stats.hasErrors(), false, stats.toString('errors-only'));
    assert.equal(compiler.outputFileSystem, null);
    return { markerKept: fs.existsSync(marker), bundleWritten: fs.existsSync(bundle) };
  } finally {
    try {
      if (compiler) await new Promise((resolve, reject) => {
        compiler.close(err => err ? reject(err) : resolve());
      });
    } finally {
      fs.rmSync(context, { recursive: true, force: true });
    }
  }
}

function compare(root, binding) {
  const env = { ...process.env };
  delete env.NAPI_RS_FORCE_WASI;
  delete env.NAPI_RS_NATIVE_LIBRARY_PATH;
  if (binding) env.NAPI_RS_NATIVE_LIBRARY_PATH = path.resolve(binding);
  const args = [fileURLToPath(import.meta.url), '--build', path.resolve(root)];
  return JSON.parse(execFileSync(process.execPath, args, { env, encoding: 'utf8' }));
}

if (process.argv[2] === '--build') {
  const core = path.join(process.argv[3], 'packages/rspack/dist/index.js');
  const { rspack } = await import(pathToFileURL(core));
  console.log(JSON.stringify({
    assignment: await build(rspack, false),
    getter: await build(rspack, true),
  }));
} else {
  const { RSPACK_BASE_ROOT, RSPACK_PR_ROOT, BASE_BINDING, PR_BINDING } = process.env;
  assert(RSPACK_BASE_ROOT && RSPACK_PR_ROOT, 'Set RSPACK_BASE_ROOT and RSPACK_PR_ROOT');
  const base = compare(RSPACK_BASE_ROOT, BASE_BINDING);
  const head = compare(RSPACK_PR_ROOT, PR_BINDING);
  console.log(JSON.stringify({
    node: process.version, platform: process.platform, arch: process.arch,
    revisions, base, head,
  }, null, 2));
  const disabled = { markerKept: true, bundleWritten: false };
  assert.deepEqual(base.assignment, disabled);
  assert.deepEqual(base.getter, disabled);
  assert.deepEqual(head.assignment, disabled);
  assert.deepEqual(head.getter, { markerKept: false, bundleWritten: true });
}
