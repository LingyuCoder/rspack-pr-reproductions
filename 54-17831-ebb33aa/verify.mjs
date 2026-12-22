import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const binding = engine => process.env[engine.toUpperCase() + '_BINDING']
  || path.join(here, '.bindings', engine, 'rspack.darwin-arm64.node');
const sizes = [5000, 10000, 20000, 40000];

async function measure(NativeWatcher, n, linked) {
  const root = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), 'watch-drop-'));
  fs.mkdirSync(path.join(root, 'real'));
  if (linked) fs.symlinkSync('real', path.join(root, 'current'));
  const dir = path.join(root, linked ? 'current' : 'real');
  const paths = Array.from({ length: n }, (_, i) => path.join(dir, i + '.js'));
  const watcher = new NativeWatcher({ followSymlinks: true, aggregateTimeout: 100 });
  function update(added, removed) {
    watcher.watch([[], []], [[], []], [added, removed], BigInt(Date.now()),
      err => { if (err) throw err; }, () => {});
    // This synchronous message follows the watch request on the actor queue.
    return watcher.collectTimeInfoEntries().fileTimestamps.missing.length;
  }
  try {
    assert.equal(update(paths, []), n);
    await sleep(200);
    const start = performance.now();
    const left = update([], paths);
    const elapsed = performance.now() - start;
    assert.equal(left, 0);
    return Number(elapsed.toFixed(3));
  } finally {
    await watcher.close();
    fs.rmSync(root, { recursive: true, force: true });
  }
}

const [, , mode, engine, kind] = process.argv;
if (mode === '--capture') {
  const { NativeWatcher } = createRequire(import.meta.url)(binding(engine));
  const run = n => measure(NativeWatcher, n, kind === 'link');
  await run(2000);
  const samples = [];
  for (const n of sizes) {
    const ms = [];
    for (let i = 0; i < 5; i++) ms.push(await run(n));
    samples.push({ n, ms, median: ms.toSorted((a, b) => a - b)[2] });
  }
  console.log(JSON.stringify(samples));
} else {
  const results = {};
  for (const [name, engine, kind] of [
    ['baseLink', 'base', 'link'], ['prDirect', 'pr', 'direct'], ['prLink', 'pr', 'link'],
  ]) {
    const child = spawnSync(process.execPath, [fileURLToPath(import.meta.url),
      '--capture', engine, kind], { encoding: 'utf8', timeout: 120000 });
    if (child.error) throw child.error;
    assert.equal(child.status, 0, child.stderr || child.stdout);
    const rows = results[name] = JSON.parse(child.stdout);
    console.log(name, 'median ms', rows.map(row => row.median));
  }
  const last = key => results[key].at(-1).median;
  assert.ok(last('prLink') > 5 * Math.max(last('baseLink'), last('prDirect')),
    'large shared-hop slowdown did not reproduce');
  assert.ok(last('prLink') > 8 * results.prLink[1].median,
    'quadrupling subscribers did not show superlinear growth');
  if (mode === '--record') {
    const hash = name => createHash('sha256').update(fs.readFileSync(binding(name))).digest('hex');
    fs.writeFileSync(path.join(here, 'observed.json'), JSON.stringify({
      platform: process.platform, arch: process.arch, cpu: os.cpus()[0].model,
      osRelease: os.release(), node: process.version,
      sha256: { base: hash('base'), pr: hash('pr') }, results,
    }, null, 2) + '\n');
  }
}
