# Checking a nested property on an external requires a missing named export

[PR #17776](https://github.com/web-infra-dev/rspack/pull/17776) changes which
exports are marked as used by a static key check. The [CommonJS dependency](./dep.cjs)
exports only `version = 1`. The [entry](./entry.mjs) checks a feature only on
version 2 or later.

```js
import * as api from './dep.cjs';
import { version } from './dep.cjs';

console.log(version >= 2 && 'flag' in api.default.v2);
```

Native Node prints `false`. The production build uses ESM output and keeps
`./dep.cjs` external with `{ module: './dep.cjs', interop: 'default' }` and
`externalsType: 'module'`.

| Production build | Merge base | PR head |
| --- | --- | --- |
| Defaults | `false` | `SyntaxError: Named export 'v2' not found.` |
| `minimize: false` | `false` | Same error |
| `concatenateModules: false` | `false` | `false` |

The base keeps `import * as … from "./dep.cjs"`. With minification disabled,
the PR emits `import { v2, version } from "./dep.cjs"`. Node tries to link
`v2` before evaluating the version guard.

The [new early return](https://github.com/web-infra-dev/rspack/blob/5a76f8c7e78aec8d5b884616669801e0cce17fb4/crates/rspack_plugin_javascript/src/dependency/esm/esm_import_specifier_dependency.rs#L422-L425)
keeps the right object path but drops the [namespace access flag](https://github.com/web-infra-dev/rspack/blob/5a76f8c7e78aec8d5b884616669801e0cce17fb4/crates/rspack_plugin_javascript/src/dependency/esm/esm_import_specifier_dependency.rs#L236-L244).
[External module generation](https://github.com/web-infra-dev/rspack/blob/5a76f8c7e78aec8d5b884616669801e0cce17fb4/crates/rspack_core/src/external_module.rs#L893-L906)
uses that flag when deciding whether it can replace a namespace import with
named imports.

## Run the comparison

Build the [merge base](https://github.com/web-infra-dev/rspack/commit/c0e5477177f761d77cec1c024ac91ae5eab14d6d)
and [PR head](https://github.com/web-infra-dev/rspack/commit/5a76f8c7e78aec8d5b884616669801e0cce17fb4)
in separate Rspack checkouts with `pnpm install` and `pnpm run build:cli:dev`.
Use Node.js 22.16.0 to match the recorded diagnostic. From this directory run

```sh
RSPACK_BASE_ROOT=/path/to/base RSPACK_PR_ROOT=/path/to/head node verify.mjs
```

The verifier executes the original entry and six freshly built bundles in
separate processes. It asserts the regression shown above, so a corrected head
will fail the regression assertion. See [observed.json](./observed.json) for
the first import and runtime result from each build.

The recorded comparison used Node.js 22.16.0 on macOS arm64 and Rspack
2.4.0-rc.0. Both revisions share identical JavaScript sources. To reuse a
single built wrapper, point both roots at it and set `BASE_BINDING` and
`PR_BINDING` to the respective native `.node` files.
