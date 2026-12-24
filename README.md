# Rspack PR reproductions

Small, independently runnable reproductions of issues found while reviewing Rspack
pull requests. Case directories use `NN-PR_ID-SHORT_COMMIT_ID`.

| Case | Pull request | Reviewed commit | Problem |
| --- | --- | --- | --- |
| [01-16386-e156d24](./01-16386-e156d24/) | [#16386](https://github.com/web-infra-dev/rspack/pull/16386) | [`e156d24`](https://github.com/web-infra-dev/rspack/commit/e156d242f031897c4d1b35e696479d753ca68921) | Duplicate startup `await` can call a library's exported `then` |
| [02-16401-124b1c2](./02-16401-124b1c2/) | [#16401](https://github.com/web-infra-dev/rspack/pull/16401) | [`124b1c2`](https://github.com/web-infra-dev/rspack/commit/124b1c221352ac221d8233d69e6c6685056b5185) | Retaining original JSON keys conflicts with mangled property reads through a named CommonJS reexport |
| [03-16401-c5f554c](./03-16401-c5f554c/) | [#16401](https://github.com/web-infra-dev/rspack/pull/16401) | [`c5f554c`](https://github.com/web-infra-dev/rspack/commit/c5f554cfa0615ef72d9c53be506c8f184c61d7bf) | A prototype method call in one entry disables JSON tree shaking in another independent runtime |
| [04-16411-5672f91](./04-16411-5672f91/) | [#16411](https://github.com/web-infra-dev/rspack/pull/16411) | [`5672f91`](https://github.com/web-infra-dev/rspack/commit/5672f91b41f78c9d3118035838dbfb12b4d7c733) | An initially missing nested context loses its immediate removal and aggregate removal |
| [05-16543-2ccaed2](./05-16543-2ccaed2/) | [#16543](https://github.com/web-infra-dev/rspack/pull/16543) | [`2ccaed2`](https://github.com/web-infra-dev/rspack/commit/2ccaed212ab6c25bc40d1b4096d1473aedd92724) | Clearing a resolver after a Yarn install still returns the previous dependency |
| [06-16198-c8d8b6e](./06-16198-c8d8b6e/) | [#16198](https://github.com/web-infra-dev/rspack/pull/16198) | [`c8d8b6e`](https://github.com/web-infra-dev/rspack/commit/c8d8b6e3eeceefb740a8941da1f6f51cb21b0296) | A handled synchronous accept error stops further updates to an async ESM dependency |
| [07-16198-c8d8b6e](./07-16198-c8d8b6e/) | [#16198](https://github.com/web-infra-dev/rspack/pull/16198) | [`c8d8b6e`](https://github.com/web-infra-dev/rspack/commit/c8d8b6e3eeceefb740a8941da1f6f51cb21b0296) | Returning a dynamic import from an accept callback prevents chunk-version catch-up |
| [08-16545-3e1d7cd](./08-16545-3e1d7cd/) | [#16545](https://github.com/web-infra-dev/rspack/pull/16545) | [`3e1d7cd`](https://github.com/web-infra-dev/rspack/commit/3e1d7cd0cde668971934a5ac7e9fb20fc49bf8ad) | Keeping a quoted re-export emits invalid ESM |
| [09-16545-3e1d7cd](./09-16545-3e1d7cd/) | [#16545](https://github.com/web-infra-dev/rspack/pull/16545) | [`3e1d7cd`](https://github.com/web-infra-dev/rspack/commit/3e1d7cd0cde668971934a5ac7e9fb20fc49bf8ad) | A retained external moves ahead of its prerequisite split chunk |
| [10-16470-5d545e9](./10-16470-5d545e9/) | [#16470](https://github.com/web-infra-dev/rspack/pull/16470) | [`5d545e9`](https://github.com/web-infra-dev/rspack/commit/5d545e903e7fc801de95d48129ddcb102d50c93e) | Materializing external map JSON after a content-hash edit takes longer |
| [11-16470-5d545e9](./11-16470-5d545e9/) | [#16470](https://github.com/web-infra-dev/rspack/pull/16470) | [`5d545e9`](https://github.com/web-infra-dev/rspack/commit/5d545e903e7fc801de95d48129ddcb102d50c93e) | DevTool retains the minimizer's intermediate source map and unminified input after emit |
| [12-16470-5d545e9](./12-16470-5d545e9/) | [#16470](https://github.com/web-infra-dev/rspack/pull/16470) | [`5d545e9`](https://github.com/web-infra-dev/rspack/commit/5d545e903e7fc801de95d48129ddcb102d50c93e) | Computing several SRI algorithms for one large asset no longer runs them in parallel |
| [13-16470-c6ec478](./13-16470-c6ec478/) | [#16470](https://github.com/web-infra-dev/rspack/pull/16470) | [`c6ec478`](https://github.com/web-infra-dev/rspack/commit/c6ec478e89492da3a7fba80a36481b4c1f724096) | An inline source map keeps the plugin-provided input map alive after emit |
| [14-16470-ca5d312](./14-16470-ca5d312/) | [#16470](https://github.com/web-infra-dev/rspack/pull/16470) | [`ca5d312`](https://github.com/web-infra-dev/rspack/commit/ca5d3122ab09991916b7bb2d8a7f52523b4ce331) | External no-sources maps keep discarded original source content alive through the emitted JavaScript |
| [15-16543-183d42d](./15-16543-183d42d/) | [#16543](https://github.com/web-infra-dev/rspack/pull/16543) | [`183d42d`](https://github.com/web-infra-dev/rspack/commit/183d42dba1777e74379b80032f51a981be402bf5) | Clearing a PnP resolver ignores a newly installed, closer manifest |
| [16-16554-94c8e84](./16-16554-94c8e84/) | [#16554](https://github.com/web-infra-dev/rspack/pull/16554) | [`94c8e84`](https://github.com/web-infra-dev/rspack/commit/94c8e84581dafc28d13c6691f6216df07bd2439c) | Aliases declared in a later tsconfig lose the earlier baseUrl |
| [17-16420-3f81372](./17-16420-3f81372/) | [#16420](https://github.com/web-infra-dev/rspack/pull/16420) | [`3f81372`](https://github.com/web-infra-dev/rspack/commit/3f8137291e09b185d6dc146428f76f2cffb36e7e) | Lazy SRI allows a modified async script to execute on an independent entry path |
| [18-16420-45bc0a8](./18-16420-45bc0a8/) | [#16420](https://github.com/web-infra-dev/rspack/pull/16420) | [`45bc0a8`](https://github.com/web-infra-dev/rspack/commit/45bc0a88b3537b18084386877c79484aa746e12c) | An initially loaded member of an async cycle loses SRI coverage |
| [19-16545-227188f](./19-16545-227188f/) | [#16545](https://github.com/web-infra-dev/rspack/pull/16545) | [`227188f`](https://github.com/web-infra-dev/rspack/commit/227188f25f6f9af948d2a703fb93344c77dd077d) | Unicode local re-export still produces invalid ESM |
| [20-16545-227188f](./20-16545-227188f/) | [#16545](https://github.com/web-infra-dev/rspack/pull/16545) | [`227188f`](https://github.com/web-infra-dev/rspack/commit/227188f25f6f9af948d2a703fb93344c77dd077d) | An intermediate module bypasses the prior-chunk ordering guard |
| [21-16580-30ca66e](./21-16580-30ca66e/) | [#16580](https://github.com/web-infra-dev/rspack/pull/16580) | [`30ca66e`](https://github.com/web-infra-dev/rspack/commit/30ca66e8cccd15b7c145f0da6994ace75010448b) | A failed build removes the executor while another async loader can still import |
| [22-16580-30ca66e](./22-16580-30ca66e/) | [#16580](https://github.com/web-infra-dev/rspack/pull/16580) | [`30ca66e`](https://github.com/web-infra-dev/rspack/commit/30ca66e8cccd15b7c145f0da6994ace75010448b) | A local CSS watch edit rebuilds all producers of an unchanged shared stylesheet |
| [23-16545-3437f2f](./23-16545-3437f2f/) | [#16545](https://github.com/web-infra-dev/rspack/pull/16545) | [`3437f2f`](https://github.com/web-infra-dev/rspack/commit/3437f2ff751cd2b4cd7c6314b766745acfc11258) | Retaining an external import breaks a default re-export's live binding |
| [24-16545-3437f2f](./24-16545-3437f2f/) | [#16545](https://github.com/web-infra-dev/rspack/pull/16545) | [`3437f2f`](https://github.com/web-infra-dev/rspack/commit/3437f2ff751cd2b4cd7c6314b766745acfc11258) | An extracted earlier array entry is missing from the ordering guard |
| [25-16569-3aecb83](./25-16569-3aecb83/) | [#16569](https://github.com/web-infra-dev/rspack/pull/16569) | [`3aecb83`](https://github.com/web-infra-dev/rspack/commit/3aecb83c090e6876ea5849c1e3f9027adabc92a7) | Overlapping directory contexts lose a linked file's startup change when its real target is ignored |
| [26-16545-3c7a8bd](./26-16545-3c7a8bd/) | [#16545](https://github.com/web-infra-dev/rspack/pull/16545) | [`3c7a8bd`](https://github.com/web-infra-dev/rspack/commit/3c7a8bdd7a19d6aa0469583e1e9041d870e5c2bb) | New regression hooks import filesystem paths as URLs and fail on Windows drive paths |
| [27-16545-05d51be](./27-16545-05d51be/) | [#16545](https://github.com/web-infra-dev/rspack/pull/16545) | [`05d51be`](https://github.com/web-infra-dev/rspack/commit/05d51be7b4b6f3732687e4602257796ade2e614a) | Lazy and resolve-only dependencies bypass the prior-chunk evaluation-order guard |
| [28-16612-399de8f](./28-16612-399de8f/) | [#16612](https://github.com/web-infra-dev/rspack/pull/16612) | [`399de8f`](https://github.com/web-infra-dev/rspack/commit/399de8fdef30d8223288a6fa22d8db0a0c2bab1a) | A shared chunk can change request order without invalidating its hash |
| [29-16612-399de8f](./29-16612-399de8f/) | [#16612](https://github.com/web-infra-dev/rspack/pull/16612) | [`399de8f`](https://github.com/web-infra-dev/rspack/commit/399de8fdef30d8223288a6fa22d8db0a0c2bab1a) | Splitting a named re-export runs an external before its initializer |
| [30-16612-9b03040](./30-16612-9b03040/) | [#16612](https://github.com/web-infra-dev/rspack/pull/16612) | [`9b03040`](https://github.com/web-infra-dev/rspack/commit/9b03040596345edd4b660a1efc89f9bf9ac4afe8) | A later static import hides the first synchronous request for an external |
| [31-16612-9b03040](./31-16612-9b03040/) | [#16612](https://github.com/web-infra-dev/rspack/pull/16612) | [`9b03040`](https://github.com/web-infra-dev/rspack/commit/9b03040596345edd4b660a1efc89f9bf9ac4afe8) | Swapping two independent entries changes whether the second can initialize |
| [32-16612-9b03040](./32-16612-9b03040/) | [#16612](https://github.com/web-infra-dev/rspack/pull/16612) | [`9b03040`](https://github.com/web-infra-dev/rspack/commit/9b03040596345edd4b660a1efc89f9bf9ac4afe8) | A shared named async chunk initializes externals in the wrong order for its CommonJS caller |
| [33-16569-63b567a](./33-16569-63b567a/) | [#16569](https://github.com/web-infra-dev/rspack/pull/16569) | [`63b567a`](https://github.com/web-infra-dev/rspack/commit/63b567a5dbd2e3d78d9a1e3e919537d13e2bb8b9) | Registering a file under a directory link suppresses its parent context’s startup notification |
| [34-16569-63b567a](./34-16569-63b567a/) | [#16569](https://github.com/web-infra-dev/rspack/pull/16569) | [`63b567a`](https://github.com/web-infra-dev/rspack/commit/63b567a5dbd2e3d78d9a1e3e919537d13e2bb8b9) | An ignored physical file suppresses live edits for an allowed parent context on Linux |
| [35-16639-721350d](./35-16639-721350d/) | [#16639](https://github.com/web-infra-dev/rspack/pull/16639) | [`721350d`](https://github.com/web-infra-dev/rspack/commit/721350d84f664a5c57b79799495f101d6195906f) | Forwarding a CommonJS namespace hides its default export and can fold a presence check to false |
| [36-16639-721350d](./36-16639-721350d/) | [#16639](https://github.com/web-infra-dev/rspack/pull/16639) | [`721350d`](https://github.com/web-infra-dev/rspack/commit/721350d84f664a5c57b79799495f101d6195906f) | Namespace default values reject inherited array and object methods |
| [37-16569-9ff89cf](./37-16569-9ff89cf/) | [#16569](https://github.com/web-infra-dev/rspack/pull/16569) | [`9ff89cf`](https://github.com/web-infra-dev/rspack/commit/9ff89cf5cbdc89d8983439ec814ad0151ea1b33e) | Creating an ignored empty directory wakes its parent when a missing dependency is registered below it |
| [38-16569-9ff89cf](./38-16569-9ff89cf/) | [#16569](https://github.com/web-infra-dev/rspack/pull/16569) | [`9ff89cf`](https://github.com/web-infra-dev/rspack/commit/9ff89cf5cbdc89d8983439ec814ad0151ea1b33e) | Replacing a watched file symlink while preserving its mtime can leave the build on the old target |
| [39-16569-9ff89cf](./39-16569-9ff89cf/) | [#16569](https://github.com/web-infra-dev/rspack/pull/16569) | [`9ff89cf`](https://github.com/web-infra-dev/rspack/commit/9ff89cf5cbdc89d8983439ec814ad0151ea1b33e) | A directory link registered as a file drops live changes for its parent context |
| [40-16569-9ff89cf](./40-16569-9ff89cf/) | [#16569](https://github.com/web-infra-dev/rspack/pull/16569) | [`9ff89cf`](https://github.com/web-infra-dev/rspack/commit/9ff89cf5cbdc89d8983439ec814ad0151ea1b33e) | Moving an unregistered ancestor leaves a stale file baseline and hides a replacement with the same mtime |
| [41-16656-eae5a08](./41-16656-eae5a08/) | [#16656](https://github.com/web-infra-dev/rspack/pull/16656) | [`eae5a08`](https://github.com/web-infra-dev/rspack/commit/eae5a0883638f219c1493631b9108376e2b02b5c) | A fresh HTTP target keeps a redirect alias on its previous version during an upgrade |
| [42-16656-eae5a08](./42-16656-eae5a08/) | [#16656](https://github.com/web-infra-dev/rspack/pull/16656) | [`eae5a08`](https://github.com/web-infra-dev/rspack/commit/eae5a0883638f219c1493631b9108376e2b02b5c) | Restarting an HTTP upgrade build fails on a 503 despite valid locked content |
| [43-16694-2fa4acf](./43-16694-2fa4acf/) | [#16694](https://github.com/web-infra-dev/rspack/pull/16694) | [`2fa4acf`](https://github.com/web-infra-dev/rspack/commit/2fa4acf9415d3ac948c323a6eee9d3a75997282e) | The new warning-filter fixture fails the existing configuration type check |
| [44-16473-31fc8b9](./44-16473-31fc8b9/) | [#16473](https://github.com/web-infra-dev/rspack/pull/16473) | [`31fc8b9`](https://github.com/web-infra-dev/rspack/commit/31fc8b98224fb701924424f53f9ea1af87d44e8e) | Shared fallback compilation fails when compression deletes original JavaScript assets |
| [45-16473-934a07b](./45-16473-934a07b/) | [#16473](https://github.com/web-infra-dev/rspack/pull/16473) | [`934a07b`](https://github.com/web-infra-dev/rspack/commit/934a07b0b2ec49bec78ce459a9ae88d215efdc0d) | Replacing a shared fallback asset before stage 2501 makes a working build fail |
| [46-16651-345e82f](./46-16651-345e82f/) | [#16651](https://github.com/web-infra-dev/rspack/pull/16651) | [`345e82f`](https://github.com/web-infra-dev/rspack/commit/345e82f85244ce7d430bf9b11e4b30cc01a883ac) | A bundled descendant's external runs before an earlier external initializer |
| [47-16849-39e430d](./47-16849-39e430d/) | [#16849](https://github.com/web-infra-dev/rspack/pull/16849) | [`39e430d`](https://github.com/web-infra-dev/rspack/commit/39e430dacdedb8e16c2fae3eef7db0b9c47405c2) | The deprecated copyPermissions option drops virtual file permissions |
| [48-17278-6aff328](./48-17278-6aff328/) | [#17278](https://github.com/web-infra-dev/rspack/pull/17278) | [`6aff328`](https://github.com/web-infra-dev/rspack/commit/6aff328967db76b5180746923cbb54a34d3f95cd) | An outputFileSystem getter returning `null` still allows disk cleanup and writes |
| [49-17968-061f136](./49-17968-061f136/) | [#17968](https://github.com/web-infra-dev/rspack/pull/17968) | [`061f136`](https://github.com/web-infra-dev/rspack/commit/061f13610e0e47a034bf8e37561b628877fb934e) | Dojang rejects a previously working path ending in two backslashes after café |
| [50-17776-e4b7939](./50-17776-e4b7939/) | [#17776](https://github.com/web-infra-dev/rspack/pull/17776) | [`e4b7939`](https://github.com/web-infra-dev/rspack/commit/e4b7939ef6838d6c66dc4b88161683e9017b8f82) | A runtime CommonJS property check enters a branch with an unbound import |
| [51-17798-45f31c7](./51-17798-45f31c7/) | [#17798](https://github.com/web-infra-dev/rspack/pull/17798) | [`45f31c7`](https://github.com/web-infra-dev/rspack/commit/45f31c7dd8d1bc389903df371fe05922a7868c24) | Inlining an export inserts a semicolon inside a parenthesized expression after a postfix update |
| [52-17968-5e9effd](./52-17968-5e9effd/) | [#17968](https://github.com/web-infra-dev/rspack/pull/17968) | [`5e9effd`](https://github.com/web-infra-dev/rspack/commit/5e9effd3442ef34723fa6686911a706b10e3f5f2) | Dojang rejects parentheses around the iterable in a `for ... in` template |
| [53-17831-ebb33aa](./53-17831-ebb33aa/) | [#17831](https://github.com/web-infra-dev/rspack/pull/17831) | [`ebb33aa`](https://github.com/web-infra-dev/rspack/commit/ebb33aa723a5ed0694b0a709eaef79218bae4b28) | Ignoring a directory symlink leaves watched files bound to its old target |
| [54-17831-ebb33aa](./54-17831-ebb33aa/) | [#17831](https://github.com/web-infra-dev/rspack/pull/17831) | [`ebb33aa`](https://github.com/web-infra-dev/rspack/commit/ebb33aa723a5ed0694b0a709eaef79218bae4b28) | Removing dependencies sharing a directory symlink takes quadratic time |
| [55-17776-5a76f8c](./55-17776-5a76f8c/) | [#17776](https://github.com/web-infra-dev/rspack/pull/17776) | [`5a76f8c`](https://github.com/web-infra-dev/rspack/commit/5a76f8c7e78aec8d5b884616669801e0cce17fb4) | A guarded check on an external namespace becomes a required named import |
| [56-18041-083972d](./56-18041-083972d/) | [#18041](https://github.com/web-infra-dev/rspack/pull/18041) | [`083972d`](https://github.com/web-infra-dev/rspack/commit/083972d6352609f1464e0bdf65fdc5d28d46c56b) | Mangling a computed key drops its side effect |
| [57-18041-083972d](./57-18041-083972d/) | [#18041](https://github.com/web-infra-dev/rspack/pull/18041) | [`083972d`](https://github.com/web-infra-dev/rspack/commit/083972d6352609f1464e0bdf65fdc5d28d46c56b) | Mangling a JSON array index produces an invalid binding |

Check each case's saved evidence with Node.js 22 or newer, without installing dependencies:

```sh
node 01-16386-e156d24/verify.mjs
node 02-16401-124b1c2/verify.mjs
node 03-16401-c5f554c/verify.mjs
node 04-16411-5672f91/verify.mjs
node 05-16543-2ccaed2/verify.mjs
node 06-16198-c8d8b6e/verify.mjs
node 07-16198-c8d8b6e/verify.mjs
node 08-16545-3e1d7cd/verify.mjs
node 09-16545-3e1d7cd/verify.mjs
node 15-16543-183d42d/verify.mjs
node 16-16554-94c8e84/verify.mjs
node 17-16420-3f81372/verify.mjs
node 18-16420-45bc0a8/verify.mjs
node 23-16545-3437f2f/verify.mjs
node 24-16545-3437f2f/verify.mjs
node 25-16569-3aecb83/verify.mjs
node 33-16569-63b567a/verify.mjs
node 34-16569-63b567a/verify.mjs
```

For #16470, see each case's README for the toolchain or binding prerequisites:

```sh
node 10-16470-5d545e9/verify.mjs
node 11-16470-5d545e9/verify.mjs
node 12-16470-5d545e9/verify.mjs
node 13-16470-c6ec478/verify.mjs
node 14-16470-ca5d312/verify.mjs
node 19-16545-227188f/verify.mjs
node 20-16545-227188f/verify.mjs
```

Each case includes its input or live harness and captured comparison results.
Bundler cases also include their build configuration and actual generated bundles.
The watcher case checks saved event captures; its README explains how to rerun
the live comparison with matching native bindings and Watchpack.

For #16569, cases 25, 33 and 34 accept `node verify.mjs --live` from their
own directories (macOS for 25/33; Linux for 34). This executes the watcher comparison when `BASE_BINDING` and `PR_BINDING` point to the documented
artifacts and the case's npm dependencies are installed. Without `--live`,
it verifies the saved captures.

For #16580, the verifiers execute live builds with matching wrappers/bindings; see the case READMEs for `BASE_CORE`, `BASE_BINDING`, `HEAD_CORE`, and `HEAD_BINDING`:

```sh
node 21-16580-30ca66e/verify.mjs
node 22-16580-30ca66e/verify.mjs
```

Case 26 runs the real integration suites in a built checkout of its reviewed
revision; see its README for setup:

```sh
RSPACK_REPO=/absolute/path/to/rspack node 26-16545-3c7a8bd/verify.mjs
```

Case 27 runs native controls and 12 live base/head bundler comparisons. Set
`BASE_CORE`, `BASE_BINDING`, `HEAD_CORE`, and `HEAD_BINDING` as documented in its
README, then run:

```sh
node 27-16545-05d51be/verify.mjs
```

Cases 28 and 29 run live native ESM, merge-base and reviewed-head controls for
#16612. Set the wrapper and binding paths as described in either case README:

```sh
node 28-16612-399de8f/verify.mjs
node 29-16612-399de8f/verify.mjs
```

For the later revision of #16612, set the wrapper and binding paths as
described in the case READMEs. Each verifier rebuilds the case on both
revisions and runs the consumer in fresh Node processes:

```sh
node 30-16612-9b03040/verify.mjs
node 31-16612-9b03040/verify.mjs
node 32-16612-9b03040/verify.mjs
```

For #16639, install each case's npm dependencies and download the two CI
bindings as described in its README, or set `BASE_BINDING` and `PR_BINDING`
to their absolute paths. Both verifiers rebuild and execute the fixtures:

```sh
node 35-16639-721350d/verify.mjs
node 36-16639-721350d/verify.mjs
```

Cases 37 and 38 compare the native watcher on the base and PR CI builds with
Watchpack on macOS arm64. Follow the setup in each case README, then run:

```sh
node 37-16569-9ff89cf/verify.mjs
node 38-16569-9ff89cf/verify.mjs
```

For the later revision of #16569, download the matching Linux CI bindings
in each case (or set `BASE_BINDING` and `PR_BINDING`) as described in its
README. The first case also needs `npm ci` for its Watchpack control. Both
verifiers run the watchers against the filesystem:

```sh
node 39-16569-9ff89cf/verify.mjs
node 40-16569-9ff89cf/verify.mjs
```

For #16656, install each case's npm dependencies and download its base and PR
bindings (or set their paths as described in the case README). Each verifier
starts a loopback origin and runs both Rspack revisions and webpack:

```sh
node 41-16656-eae5a08/verify.mjs
node 42-16656-eae5a08/verify.mjs
```

For #16694, compile the exact base and PR configuration fixtures and a typed
module control using the pinned published Rspack declarations:

```sh
cd 43-16694-2fa4acf
npm ci --ignore-scripts --omit=optional
node verify.mjs
```

For #16473, build the exact base and head JavaScript wrappers and download the
matching base CI binding, then install case 44's pinned compression plugin as
documented in its README. The native sources are unchanged by the PR:

```sh
node 44-16473-31fc8b9/verify.mjs
```

Case 45 covers an earlier asset replacement on the later #16473 head. Set
the wrapper and binding paths in the case README and run:

```sh
node 45-16473-934a07b/verify.mjs
```

For #16651, install case 46's pinned wrapper and download the base and PR CI
bindings (or set `BASE_BINDING` and `PR_BINDING`) as described in its README.
The verifier performs a native ESM control and eight live builds/executions:

```sh
node 46-16651-345e82f/verify.mjs
```

Case 47 uses the published Rspack 2.3.4 control and a checkout built at the
reviewed head. Follow the setup in the case README and run the live comparison.

```sh
RSPACK_PR_ROOT=/path/to/rspack node 47-16849-39e430d/verify.mjs
```

Case 48 compares two built Rspack checkouts and runs four isolated builds.

```sh
RSPACK_BASE_ROOT=/path/to/base RSPACK_PR_ROOT=/path/to/head node 48-17278-6aff328/verify.mjs
```

Case 49 builds the Dojang probe in temporary source trees. Use a Rspack
checkout containing the merge base and PR head.

```sh
RSPACK_ROOT=/path/to/rspack node 49-17968-061f136/verify.mjs
```

Case 50 checks a CommonJS default import against native Node.js and two
Rspack revisions. Follow the setup in the case README and run the verifier.

```sh
RSPACK_BASE_ROOT=/path/to/base RSPACK_PR_ROOT=/path/to/head node 50-17776-e4b7939/verify.mjs
```

Case 51 compares parenthesized ESM and CommonJS expressions after a postfix
update. Build the two revisions as described in the case README and run the
live comparison.

```sh
RSPACK_BASE_ROOT=/path/to/base RSPACK_PR_ROOT=/path/to/head node 51-17798-45f31c7/verify.mjs
```

Case 52 builds the Dojang probe against the merge base and PR head and
compares three loop headers with and without parentheses.

```sh
RSPACK_ROOT=/path/to/rspack node 52-17968-5e9effd/verify.mjs
```

Cases 53 and 54 use the macOS arm64 native bindings from the base and PR CI
jobs. Follow each README to download the libraries or set `BASE_BINDING` and
`PR_BINDING`. Case 53 also checks Watchpack 2.8.1.

```sh
npm ci --prefix 53-17831-ebb33aa
node 53-17831-ebb33aa/verify.mjs
node 54-17831-ebb33aa/verify.mjs
```

Case 55 compares a guarded property check on a CommonJS external in production
with and without module concatenation. Build the two revisions as described
in the case README and run the live comparison.

```sh
RSPACK_BASE_ROOT=/path/to/base RSPACK_PR_ROOT=/path/to/head node 55-17776-5a76f8c/verify.mjs
```

Cases 56 and 57 compare the JSON destructuring output of the base and PR
builds. Follow the case READMEs to obtain the CI bindings and build the
JavaScript wrapper.

```sh
RSPACK_ROOT=/path/to/rspack node 56-18041-083972d/verify.mjs
RSPACK_ROOT=/path/to/rspack node 57-18041-083972d/verify.mjs
```
