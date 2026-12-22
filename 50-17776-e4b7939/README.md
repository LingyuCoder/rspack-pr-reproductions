# A runtime CommonJS property check enters a branch with an unbound import

[PR #17776](https://github.com/web-infra-dev/rspack/pull/17776) keeps the
`in` expression at runtime. With [a static CommonJS export](./config.cjs),
the [entry](./entry.mjs) adds a property and reads it under that check.

```js
import config from "./config.cjs";

config.extra = 2;
if ("extra" in config) {
  console.log(config.extra);
} else {
  console.log("fallback");
}
```

Node prints `2`. The merge base incorrectly prints `fallback`. On the PR
head the condition succeeds, but the bundle crashes when it reads the value.

| Build | Merge base | PR head |
| --- | --- | --- |
| Production | `fallback` | `ReferenceError: config is not defined` |
| Development | `fallback` | `ReferenceError: config is not defined` |
| Production with `optimization.providedExports: false` | `2` | `2` |

The [renderer](https://github.com/web-infra-dev/rspack/blob/e4b7939ef6838d6c66dc4b88161683e9017b8f82/crates/rspack_plugin_javascript/src/dependency/esm/esm_import_specifier_dependency.rs#L627-L636)
now leaves the condition undecided. The [branch guard](https://github.com/web-infra-dev/rspack/blob/e4b7939ef6838d6c66dc4b88161683e9017b8f82/crates/rspack_plugin_javascript/src/dependency/branch_guard.rs#L335-L342)
still treats the missing static export as proof that the branch is unreachable.
This [skips rewriting](https://github.com/web-infra-dev/rspack/blob/e4b7939ef6838d6c66dc4b88161683e9017b8f82/crates/rspack_plugin_javascript/src/dependency/esm/esm_import_specifier_dependency.rs#L731-L742)
the reference in the body. Only the assignment and the condition use the
generated import variable. Returning `None` for this path in the branch guard
keeps the read active.

## Run live

Use Node.js 22.16 or later and build two Rspack checkouts at the
[merge base](https://github.com/web-infra-dev/rspack/commit/21d2d4c2f4fd68bb0ab48adf0762185f725ab96d)
and the [reviewed head](https://github.com/web-infra-dev/rspack/commit/e4b7939ef6838d6c66dc4b88161683e9017b8f82).
Run `pnpm install` and `pnpm run build:cli:dev` in each checkout. From this
directory, run the comparison.

```sh
RSPACK_BASE_ROOT=/path/to/base RSPACK_PR_ROOT=/path/to/head node verify.mjs
```

The verifier runs the entry directly, builds six bundles in temporary
directories, executes them in separate Node processes and asserts the table
above. A fixed head will fail the regression assertion.

[Observed results](./observed.json) were captured on macOS arm64 with Node.js
22.16.0 and Rspack 2.4.0-beta.0. The two revisions share identical JavaScript
sources. To reuse one built wrapper as in this run, point both roots at it
and set `BASE_BINDING` and `PR_BINDING` to the separate native `.node` files
built from the two commits.
