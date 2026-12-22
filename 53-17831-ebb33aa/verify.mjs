import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const binding = engine => process.env[engine.toUpperCase() + '_BINDING']
  || path.join(here, '.bindings', engine, 'rspack.darwin-arm64.node');

async function capture(engine, filter) {
  const root = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), 'watch-hop-'));
  const current = path.join(root, 'current');
  const file = path.join(current, 'file.js');
  const a = path.join(root, 'A', 'file.js');
  const b = path.join(root, 'B', 'file.js');
  const witness = path.join(root, 'witness.js');
  for (const dir of ['A', 'B']) fs.mkdirSync(path.join(root, dir));
  for (const name of [a, b, witness]) fs.writeFileSync(name, 'initial');
  fs.symlinkSync('A', current);
  const options = { followSymlinks: true, aggregateTimeout: 50 };
  if (filter === 'regex') options.ignored = /\/current$/;
  if (filter === 'function') options.ignored = p => p === current;
  const wp = engine === 'watchpack';
  const Watcher = wp ? require('watchpack') : require(binding(engine)).NativeWatcher;
  const watcher = new Watcher(options);
  const changes = new Set();
  const collect = (changed, removed) => {
    for (const p of changed) changes.add(path.relative(root, p));
    for (const p of removed) changes.add('-' + path.relative(root, p));
  };
  const drain = () => {
    const result = [...changes].sort();
    changes.clear();
    return result;
  };
  if (wp) watcher.on('aggregated', collect);
  const watch = first => {
    const files = [file, witness];
    const startTime = Date.now();
    if (wp) return watcher.watch({ files, startTime });
    watcher.watch([first ? files : [], []], [[], []], [[], []], BigInt(startTime),
      (err, batch) => {
        if (err) throw err;
        collect(batch.changedFiles, batch.removedFiles);
      }, () => {});
  };
  async function edit(name, text) {
    fs.appendFileSync(name, text);
    fs.appendFileSync(witness, text);
    const deadline = Date.now() + 5000;
    while (!changes.has('witness.js') && Date.now() < deadline) await sleep(20);
    assert.ok(changes.has('witness.js'), 'control event timed out');
    await sleep(650);
    return drain();
  }
  try {
    await sleep(500);
    watch(true);
    await sleep(700);
    drain();
    const before = await edit(a, ' before');
    fs.symlinkSync('B', path.join(root, 'next'));
    fs.renameSync(path.join(root, 'next'), current);
    await sleep(650);
    drain(); // The change of the ignored link itself is outside the assertion.
    watch(false);
    await sleep(650);
    drain();
    const newTarget = await edit(b, ' new');
    const oldTarget = await edit(a, ' old');
    assert.equal(fs.readFileSync(file, 'utf8'), 'initial new');
    return { engine, filter, before, newTarget, oldTarget };
  } finally {
    await watcher.close();
    fs.rmSync(root, { recursive: true, force: true });
  }
}

const [, , mode, engine, filter] = process.argv;
if (mode === '--capture') {
  console.log(JSON.stringify(await capture(engine, filter)));
} else {
  const results = [];
  const both = ['current/file.js', 'witness.js'];
  const control = ['witness.js'];
  for (const [engine, filter] of [
    ['base', 'regex'], ['pr', 'regex'], ['watchpack', 'regex'],
    ['pr', 'none'], ['pr', 'function'],
  ]) {
    const child = spawnSync(process.execPath, [fileURLToPath(import.meta.url),
      '--capture', engine, filter], { encoding: 'utf8', timeout: 60000 });
    if (child.error) throw child.error;
    assert.equal(child.status, 0, child.stderr || child.stdout);
    const row = JSON.parse(child.stdout);
    results.push(row);
    console.log(engine, filter, 'new', row.newTarget, 'old', row.oldTarget);
    const stale = engine === 'pr' && filter !== 'none';
    assert.deepEqual(row.before, both);
    assert.deepEqual(row.newTarget, stale ? control : both);
    assert.deepEqual(row.oldTarget, stale ? both : control);
  }
  if (mode === '--record') {
    const hash = name => createHash('sha256').update(fs.readFileSync(binding(name))).digest('hex');
    fs.writeFileSync(path.join(here, 'observed.json'), JSON.stringify({
      platform: process.platform, arch: process.arch, osRelease: os.release(), node: process.version,
      watchpack: require('watchpack/package.json').version,
      sha256: { base: hash('base'), pr: hash('pr') }, results,
    }, null, 2) + '\n');
  }
}
