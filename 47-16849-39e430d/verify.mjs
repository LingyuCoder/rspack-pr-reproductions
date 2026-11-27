import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';

const prRoot = process.env.RSPACK_PR_ROOT;
assert.ok(prRoot, 'Set RSPACK_PR_ROOT to the built checkout for PR #16849');
assert.notEqual(process.platform, 'win32', 'Run the Unix permission comparison on macOS or Linux');
const baseRequire = process.env.BASE_PACKAGE_JSON
  ? createRequire(path.resolve(process.env.BASE_PACKAGE_JSON))
  : createRequire(import.meta.url);
const prRequire = createRequire(path.resolve(prRoot, 'packages/rspack/package.json'));

async function copyVirtualFile({ rspack, CopyRspackPlugin, experiments }) {
  const context = fs.mkdtempSync(path.join(os.tmpdir(), 'rspack-copy-virtual-'));
  const dist = path.join(context, 'dist');
  const output = path.join(dist, 'copy.txt');
  const contents = 'virtual file\n';
  let compiler;
  try {
    fs.writeFileSync(path.join(context, 'index.js'), 'module.exports = 0;\n');
    fs.mkdirSync(dist);
    fs.writeFileSync(output, contents);
    fs.chmodSync(output, 0o644);
    assert.equal(fs.existsSync(path.join(context, 'copy.txt')), false);

    compiler = rspack({
      context,
      mode: 'development',
      target: 'node',
      entry: './index.js',
      output: { path: dist },
      plugins: [
        new experiments.VirtualModulesPlugin({ 'copy.txt': contents }),
        new CopyRspackPlugin({ patterns: [{ from: 'copy.txt', copyPermissions: true }] }),
      ],
    });
    await new Promise((resolve, reject) => compiler.run((error, stats) => {
      if (error) return reject(error);
      if (stats.hasErrors()) return reject(new Error(stats.toString({ all: false, errors: true })));
      assert.ok(stats.compilation.getAsset('copy.txt'), 'CopyRspackPlugin emits the virtual file');
      resolve();
    }));
    assert.equal(fs.readFileSync(output, 'utf8'), contents);
    return '0' + (fs.statSync(output).mode & 0o777).toString(8);
  } finally {
    if (compiler) await new Promise(resolve => compiler.close(resolve));
    fs.rmSync(context, { recursive: true, force: true });
  }
}

const base = await copyVirtualFile(baseRequire('@rspack/core'));
const head = await copyVirtualFile(prRequire('@rspack/core'));
assert.equal(base, '0700', 'Rspack 2.3.4 applies the virtual input mode');
assert.equal(head, '0644', 'The reviewed revision leaves the previous output mode');
console.log(JSON.stringify({ node: process.version, platform: process.platform, arch: process.arch, base, head }, null, 2));
