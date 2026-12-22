# An ignored directory symlink leaves a watched child bound to the old target

With `followSymlinks: true`, watch the file `current/file.js` and ignore only the path ending in `/current`. The filter accepts the logical file and both physical files. Replace the directory link `current → A` atomically with `current → B`. Call `watch()` again with the same dependencies, which is an empty delta for NativeWatcher.

After that update, changing `B/file.js` should invalidate `current/file.js`. Changing `A/file.js` should stay quiet. The verifier makes no assertion about the replacement event itself. It edits a separate watched file in every round to check event delivery and verifies the file reached through the symlink.

| Watcher | Ignore filter | Edit B reports the logical file | Edit A still reports it |
| --- | --- | --- | --- |
| Base | Exact suffix regex | Yes | No |
| PR | Exact suffix regex | No | Yes |
| Watchpack 2.8.1 | Exact suffix regex | Yes | No |
| PR | None | Yes | No |
| PR | Function matching just the link | No | Yes |

The [retained subscription check](https://github.com/web-infra-dev/rspack/blob/ebb33aa723a5ed0694b0a709eaef79218bae4b28/crates/rspack_watcher/src/graph/rebind.rs#L331-L362) only probes hops with active subscriptions. Filtering the directory link removes its subscription. The allowed target remains present, so the [rebind check](https://github.com/web-infra-dev/rspack/blob/ebb33aa723a5ed0694b0a709eaef79218bae4b28/crates/rspack_watcher/src/graph/rebind.rs#L386-L408) skips the child. Keeping resolution dependencies separately would let a new watch batch detect the switch without emitting events for the ignored link.

## Run

Use macOS arm64, Node.js 22+ and GitHub CLI with access to the Actions artifacts. Run these commands from this directory.

```sh
npm ci
gh run download 51101538104 -R web-infra-dev/rspack -n bindings-aarch64-apple-darwin -D .bindings/base
gh run download 51114586871 -R web-infra-dev/rspack -n bindings-aarch64-apple-darwin -D .bindings/pr
node verify.mjs
```

You can also point `BASE_BINDING` and `PR_BINDING` at matching native libraries. Each scenario starts its own process and creates a fresh directory. Use `node verify.mjs --record` to refresh [observed.json](./observed.json) with the live event sets and library hashes.

The [base job](https://github.com/web-infra-dev/rspack/actions/runs/51101538104/job/157798082279) built `c9ab0287de73cdd35fa1031bef5ea4a76b5918aa` (artifact `17565811193`). The [PR job](https://github.com/web-infra-dev/rspack/actions/runs/51114586871/job/157843969221) built merge `0d011391fca4f5f21410cfb250f973be471eb12f` (artifact `17570439938`). Its parents are that base and [PR #17831 head](https://github.com/web-infra-dev/rspack/commit/ebb33aa723a5ed0694b0a709eaef79218bae4b28) `ebb33aa723a5ed0694b0a709eaef79218bae4b28`. The base is also the merge base. The captured runs used Node.js 22.16.0 on macOS 26.6.2 arm64.
