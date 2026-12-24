# Mangling a computed key drops its side effect

```js
import * as ns from './data.json' with { type: 'json' };

let i = 0;
const { default: { [i++ && false || 'longMarker']: value } } = ns;
console.log(i);
```

With [this JSON object](./data.json), the computed key always evaluates to
`longMarker`. JavaScript still has to evaluate `i++`. Node and the CI base
print `1`. The PR prints `0` in production with default optimizations.
Disabling `mangleExports` restores `1`.

[Removing the synthetic default](https://github.com/web-infra-dev/rspack/blob/083972d6352609f1464e0bdf65fdc5d28d46c56b/crates/rspack_plugin_javascript/src/dependency/esm/esm_import_specifier_dependency.rs#L886-L915)
allows the template to look up the mangled key. The unminified output
contains `[/* longMarker */"t"]` in place of the entire expression.

## Run the comparison

Use Node.js 22.16+, macOS arm64, GitHub CLI and a checkout of
[Rspack at the CI base](https://github.com/web-infra-dev/rspack/commit/fd010f5a573e3aaf1b6b6ae37c32c862d549d627).
Run `pnpm install` and `pnpm run build:js` in that checkout. Both revisions
use identical JavaScript wrapper sources. Run these commands from this case
directory while the CI artifacts are available.

```sh
gh run download 51491329142 -R web-infra-dev/rspack -n bindings-aarch64-apple-darwin -D .bindings/base
gh run download 51491497882 -R web-infra-dev/rspack -n bindings-aarch64-apple-darwin -D .bindings/pr
RSPACK_ROOT=/path/to/rspack node verify.mjs
```

The [base run](https://github.com/web-infra-dev/rspack/actions/runs/51491329142)
built `fd010f5a573e3aaf1b6b6ae37c32c862d549d627` (artifact `17730355196`).
The [PR job](https://github.com/web-infra-dev/rspack/actions/runs/51491497882/job/159128470086)
built merge `e15f472a41e77af23f1dc254abbc28e60b6129f0` (artifact `17729224231`).
Its parents are that base and [PR #18041](https://github.com/web-infra-dev/rspack/pull/18041)
head `083972d6352609f1464e0bdf65fdc5d28d46c56b`.

To use local builds, set `BASE_BINDING` and `PR_BINDING` to the native
libraries built with `pnpm run build:binding:dev` on each revision.
The verifier starts a fresh process for each binding, runs the bundles
and asserts the regression. A fixed build will fail the regression assertion.
[Captured results](./observed.json) use Node.js 22.16.0 and Rspack 2.4.0-rc.0
on macOS arm64. Pass `--record` to refresh them.
