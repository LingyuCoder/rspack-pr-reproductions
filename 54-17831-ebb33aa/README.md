# Removing many dependencies under one directory symlink takes quadratic time

Register N distinct missing paths under one directory with `followSymlinks: true`. Remove all of them in a single `watch()` delta. A shared link such as `current → real` gives each logical path an additional subscription on the same entry. Dropping a large linked subtree can therefore delay all other work on the watcher thread.

| Missing paths | Base, shared link | PR, direct directory | PR, shared link |
| ---: | ---: | ---: | ---: |
| 5,000 | 2.9 ms | 2.4 ms | 13.1 ms |
| 10,000 | 4.7 ms | 4.0 ms | 44.2 ms |
| 20,000 | 6.9 ms | 6.5 ms | 159.2 ms |
| 40,000 | 13.4 ms | 13.4 ms | 627.4 ms |

Each number is the median of five measurements on an Apple M5 Max. The timed interval starts at the removal call and ends when a synchronous `collectTimeInfoEntries()` issued immediately afterwards returns. Both messages are served by the watcher thread in order with these synchronous options. The verifier checks that the missing count went from N to zero. Registration, settling time and `close()` are outside the interval.

The [batch removal](https://github.com/web-infra-dev/rspack/blob/ebb33aa723a5ed0694b0a709eaef79218bae4b28/crates/rspack_watcher/src/graph/watch_batch.rs#L319-L323) closes each [hop subscription](https://github.com/web-infra-dev/rspack/blob/ebb33aa723a5ed0694b0a709eaef79218bae4b28/crates/rspack_watcher/src/graph/watch_batch.rs#L464-L477) individually. The existing [close_sub](https://github.com/web-infra-dev/rspack/blob/ebb33aa723a5ed0694b0a709eaef79218bae4b28/crates/rspack_watcher/src/graph/engine.rs#L518-L527) calls `retain` on the same ordered list N times, visiting N + (N − 1) + … + 1 IDs. The base graph did not attach these hops. Filtering each affected list once per batch would preserve the order of surviving subscriptions.

## Run

Use macOS arm64, Node.js 22+ and GitHub CLI with access to the Actions artifacts. Run these commands from this directory.

```sh
gh run download 51101538104 -R web-infra-dev/rspack -n bindings-aarch64-apple-darwin -D .bindings/base
gh run download 51114586871 -R web-infra-dev/rspack -n bindings-aarch64-apple-darwin -D .bindings/pr
node verify.mjs
```

You can also point `BASE_BINDING` and `PR_BINDING` at matching native libraries. The verifier starts a separate process per configuration and warms up each one. It checks for a slowdown above 5× relative to both controls at 40,000 paths and growth above 8× for a 4× input increase from 10,000 to 40,000. These thresholds detect the observed regression and timings vary by machine. Use `node verify.mjs --record` to refresh [observed.json](./observed.json) with the live measurements and library hashes.

The [base job](https://github.com/web-infra-dev/rspack/actions/runs/51101538104/job/157798082279) built `c9ab0287de73cdd35fa1031bef5ea4a76b5918aa` (artifact `17565811193`). The [PR job](https://github.com/web-infra-dev/rspack/actions/runs/51114586871/job/157843969221) built merge `0d011391fca4f5f21410cfb250f973be471eb12f` (artifact `17570439938`). Its parents are that base and [PR #17831 head](https://github.com/web-infra-dev/rspack/commit/ebb33aa723a5ed0694b0a709eaef79218bae4b28) `ebb33aa723a5ed0694b0a709eaef79218bae4b28`. The base is also the merge base. The captured runs used Node.js 22.16.0 on macOS 26.6.2 arm64.
