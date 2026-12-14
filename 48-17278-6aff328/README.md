# A plugin getter that disables output still allows disk writes

The plugin installs a getter for `compiler.outputFileSystem` during
`initialize`. The getter returns `null` before and after the build. With
`output.clean: true`, the build should leave an existing marker in the
output directory and skip writing the bundle. Ordinary assignment to
`null` serves as a control.

| Setup | Merge base | Reviewed head |
| --- | --- | --- |
| Assign `null` | Marker remains, no bundle | Marker remains, no bundle |
| Getter returning `null` | Marker remains, no bundle | Marker deleted, bundle written |

The [binding call](https://github.com/web-infra-dev/rspack/blob/6aff328967db76b5180746923cbb54a34d3f95cd/packages/rspack/src/Compiler.ts#L976)
reads the private field. Defining an own property bypasses the setter and
leaves the field unset, so Rspack selects native disk output. The
[merge base](https://github.com/web-infra-dev/rspack/blob/149bce0b5035aadd8e710545c2fd5d3cac73cbf3/packages/rspack/src/Compiler.ts#L962)
reads the public property.

## Run live

Use Node.js 24. Build Rspack in two separate checkouts at
[the merge base](https://github.com/web-infra-dev/rspack/commit/149bce0b5035aadd8e710545c2fd5d3cac73cbf3)
and [the PR head](https://github.com/web-infra-dev/rspack/commit/6aff328967db76b5180746923cbb54a34d3f95cd).
Run `pnpm install` and `pnpm run build:cli:dev` in each checkout. From
this case directory, run the verifier with both checkout paths.

```sh
RSPACK_BASE_ROOT=/path/to/base RSPACK_PR_ROOT=/path/to/head node verify.mjs
```

The script runs each revision in a separate Node process. Each build
uses a fresh temporary directory and cleans it up on exit. To use a
separately downloaded native binding, set `BASE_BINDING` or `PR_BINDING`
to the matching `.node` file. The verifier asserts the regression at the
reviewed revision and fails when both getter cases preserve the marker.

[Observed results](./observed.json) were captured on macOS arm64 with
Node.js 24.22.0.
