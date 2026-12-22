# A semicolon lands inside a parenthesized expression after an update

[PR #17798](https://github.com/web-infra-dev/rspack/pull/17798) protects inlined
exports at automatic semicolon insertion (ASI) boundaries. The [entry](./entry.mjs)
already wraps a logical expression in parentheses.

```js
import { enabled, log } from './flags.mjs'

let count = 0
count++
(enabled && log(count))
```

The postfix update ends the previous statement. Node prints `1`.
[The imported module](./flags.mjs) exports both a constant and a function so
the concatenated build keeps the module while inlining `enabled`.
[The CommonJS entry](./entry.cjs) exercises the same boundary with a full require.

| Configuration | Merge base | PR head |
| --- | --- | --- |
| Production defaults | Prints `1` | Minification fails with `Expression expected` |
| Unminified ESM, concatenation on or off | Prints `1` | Node rejects the bundle with `Unexpected token ';'` |
| Unminified modern-module | Prints `1` | Same syntax error |
| Unminified CommonJS | Prints `1` | Same syntax error |
| Production with `inlineExports: false` | Prints `1` | Prints `1` |

The [parser drops parentheses from the AST](https://github.com/web-infra-dev/rspack/blob/45f31c7dd8d1bc389903df371fe05922a7868c24/crates/rspack_plugin_javascript/src/parser_and_generator/mod.rs#L315-L326).
The [statement walker](https://github.com/web-infra-dev/rspack/blob/45f31c7dd8d1bc389903df371fe05922a7868c24/crates/rspack_plugin_javascript/src/visitors/dependency/parser/walk.rs#L245-L254)
uses the inner expression's span, so [the ASI check](https://github.com/web-infra-dev/rspack/blob/45f31c7dd8d1bc389903df371fe05922a7868c24/crates/rspack_plugin_javascript/src/visitors/dependency/parser/mod.rs#L981-L993)
identifies `enabled` as the start of the statement. The opening parenthesis
remains in the source. [Prepending a semicolon to the replacement](https://github.com/web-infra-dev/rspack/blob/45f31c7dd8d1bc389903df371fe05922a7868c24/crates/rspack_core/src/concatenated_module.rs#L2435-L2437)
produces invalid JavaScript in the concatenated bundle.

```js
count++
(;(/* inlined export .enabled */true) && log(count))
```

## Run the comparison

Use Node.js 22.16 or later and two Rspack checkouts at the
[merge base](https://github.com/web-infra-dev/rspack/commit/7b097d2422efc6a9271b3236f0e615d6e3c4664b)
and [PR head](https://github.com/web-infra-dev/rspack/commit/45f31c7dd8d1bc389903df371fe05922a7868c24).
In each checkout run `pnpm install` and `pnpm run build:cli:dev`. From this
case directory run the verifier.

```sh
RSPACK_BASE_ROOT=/path/to/base RSPACK_PR_ROOT=/path/to/head node verify.mjs
```

The verifier runs both entries in Node, builds six configurations on each
revision, checks the output of each successful build and asserts the regression.
A corrected head will fail the regression assertion.

[Observed results](./observed.json) were captured on macOS arm64 with Node.js
22.16.0 and Rspack 2.4.0-beta.0. The JavaScript wrapper sources are identical
across these revisions. To reuse a single built wrapper as in this run, set
both roots to its checkout and set `BASE_BINDING` and `PR_BINDING` to the
respective native `.node` files built with `pnpm run build:binding:dev`.
