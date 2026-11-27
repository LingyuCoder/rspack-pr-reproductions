# The deprecated copyPermissions option drops virtual file permissions

`VirtualModulesPlugin` provides `copy.txt`. The output file already exists
with the same bytes and mode `0644`. The copy pattern enables
`copyPermissions` and leaves `preservePermissions` unset.

| Build | Output mode |
| --- | --- |
| Rspack 2.3.4 | `0700` |
| PR head | `0644` |

The previous implementation reads `VirtualFileSystem.permissions()`, which
supplies `0700` for this input. The alias now reads `FileMetadata.mode`. The
virtual file's metadata leaves that field empty, so the copy keeps the existing
output mode.

## Run live

Use Node.js 22.16 or newer on macOS or Linux. Build the reviewed Rspack checkout
with `pnpm run build:cli:dev` after installing its dependencies. Then run these
commands in this case directory.

```sh
npm install --ignore-scripts
RSPACK_PR_ROOT=/path/to/rspack node verify.mjs
```

The verifier runs both builds on fresh temp directories and checks the output
modes. Set `BASE_PACKAGE_JSON` to use an existing install of Rspack 2.3.4.

## Revisions

- Reviewed [PR head](https://github.com/web-infra-dev/rspack/commit/39e430dacdedb8e16c2fae3eef7db0b9c47405c2).
- [PR merge base](https://github.com/web-infra-dev/rspack/commit/7cc26715a1d676f2216054ca358acd1cde011cf6).
- Released control [v2.3.4](https://github.com/web-infra-dev/rspack/commit/8537a05cf457a5a36efa8a497ff894c4a5d7713a). Its copy plugin and virtual filesystem sources are identical to the merge base.
- Captured on macOS arm64 with Node.js 24.22.0. The result is saved in [observed.json](./observed.json).
