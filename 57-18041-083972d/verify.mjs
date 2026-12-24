import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = import.meta.dirname;
const expected = '10';
const original = 'undefined';
const options = { mangleExports: 'size' };
const diagnostic = 'Invalid element in binding pattern';
const invalid = /\/\* 10 \*\/"\w+"/;
const syntaxError = 'SyntaxError: Invalid destructuring assignment target';

function execute(file) {
  const child = spawnSync(process.execPath, [file], {
    encoding: 'utf8', env: { ...process.env, NODE_ENV: 'production' },
  });
  if (child.error) throw child.error;
  if (child.status === 0) return child.stdout.trim();
  const error = child.stderr.match(/^SyntaxError: .+$/m);
  if (!error) throw new Error(child.stderr);
  return error[0];
}

async function build(rspack, optimization) {
  const path = mkdtempSync(join(tmpdir(), 'rspack-json-'));
  try {
    const config = {
      context: here, mode: 'production', target: 'node', entry: './entry.mjs',
      output: { path, filename: 'bundle.cjs' }, optimization,
    };
    const stats = await new Promise((resolve, reject) =>
      rspack(config, (error, stats) => error ? reject(error) : resolve(stats)));
    if (stats.hasErrors()) {
      const message = stats.toString({ all: false, errors: true, colors: false });
      assert.ok(message.includes(diagnostic), message);
      assert.match(message, invalid);
      return { error: diagnostic };
    }
    const bundle = join(path, 'bundle.cjs');
    const output = execute(bundle);
    if (optimization.minimize !== false) return { output };
    const source = readFileSync(bundle, 'utf8');
    const pattern = source.split('\n').find(line => line.includes('const { default:'));
    assert.ok(pattern, source);
    return { output, pattern: pattern.split(' = ')[0].trim() };
  } finally {
    rmSync(path, { recursive: true, force: true });
  }
}

function compare(revision) {
  const root = process.env.RSPACK_ROOT;
  assert.ok(root, 'Set RSPACK_ROOT to a Rspack checkout with a built @rspack/core');
  const binding = process.env[revision.toUpperCase() + '_BINDING']
    || join(here, '.bindings', revision, 'rspack.darwin-arm64.node');
  const env = { ...process.env, RSPACK_BINDING: resolve(binding) };
  const args = [fileURLToPath(import.meta.url), '--build', resolve(root)];
  return JSON.parse(execFileSync(process.execPath, args, { encoding: 'utf8', env }));
}

if (process.argv[2] === '--build') {
  const core = join(process.argv[3], 'packages/rspack/dist/index.js');
  const { rspack, rspackVersion } = await import(pathToFileURL(core));
  console.log(JSON.stringify({
    rspackVersion,
    production: await build(rspack, options),
    separate: await build(rspack, { ...options, concatenateModules: false, minimize: false }),
    noMangle: await build(rspack, { mangleExports: false }),
  }));
} else {
  const native = execute(join(here, 'entry.mjs'));
  const base = compare('base');
  const pr = compare('pr');
  const results = { node: process.version, platform: process.platform, arch: process.arch, native, base, pr };
  const json = JSON.stringify(results, null, 2) + '\n';
  process.stdout.write(json);
  assert.equal(native, expected);
  assert.equal(base.production.output, original);
  assert.equal(base.separate.output, original);
  assert.equal(base.noMangle.output, original);
  assert.equal(pr.production.error, diagnostic);
  assert.equal(pr.separate.output, syntaxError);
  assert.match(pr.separate.pattern, invalid);
  assert.equal(pr.noMangle.output, native);
  if (process.argv.includes('--record')) writeFileSync(join(here, 'observed.json'), json);
}
