# Dojang rejects a previously working path ending in two backslashes

This string template writes a Windows folder into an inline script.

```html
<script>const dir = "<%="C:\\café\\"%>";</script>
```

The merge base renders the following script. The two backslashes before the
closing quote form a pair, so the quote closes the string.

```html
<script>const dir = "C:\\café\\";</script>
```

The [new escape check](https://github.com/web-infra-dev/rspack/blob/061f13610e0e47a034bf8e37561b628877fb934e/crates/rspack_dojang/src/expr.rs#L298-L307)
looks only at the preceding byte. It skips the closing quote and reports an
unterminated string. The [old check](https://github.com/web-infra-dev/rspack/blob/1f6424f52ea8f411b0fa2a9dd3d5836798d532e6/crates/rspack_dojang/src/expr.rs#L281-L293)
accidentally accepted this input because it passed a byte offset to a character
iterator. With one extra UTF-8 byte in é, it inspected the quote itself.

| Input | Merge base | PR head |
| --- | --- | --- |
| Folder in the script above | Rendered | Unterminated string |
| Same literal without the final backslashes | Rendered | Rendered |
| ASCII literal with an escaped interior quote | Rendered | Rendered |
| Same folder with cafe instead of café | Unterminated string | Unterminated string |

The ASCII limitation predates this PR. Counting the consecutive backslashes
immediately before a quote would preserve the byte scan and allow the quote to
close the string whenever the count is even.

## Run live

Use Node.js 22 or later, Git, tar, Cargo and the Rspack toolchain
(nightly-2026-11-13). Set `RSPACK_ROOT` to a Rspack checkout containing
[the merge base](https://github.com/web-infra-dev/rspack/commit/1f6424f52ea8f411b0fa2a9dd3d5836798d532e6)
and [the reviewed head](https://github.com/web-infra-dev/rspack/commit/061f13610e0e47a034bf8e37561b628877fb934e).

```sh
RSPACK_ROOT=/path/to/rspack node verify.mjs
```

The verifier exports each revision to a separate temporary directory and
builds the probe against its locked `rspack_dojang` crate. It calls
`Dojang::add_with_option` and `render` with the escape settings used by
[HtmlRspackPlugin](https://github.com/web-infra-dev/rspack/blob/061f13610e0e47a034bf8e37561b628877fb934e/crates/rspack_plugin_html/src/template.rs#L203-L218).
The probe records the registration error where the plugin would call `expect`.
It does not run a full Rspack build.

[Observed results](./observed.json) were captured on macOS arm64 using
Node.js 22.16.0 and rustc 1.102.0-nightly (8eb778d04).
