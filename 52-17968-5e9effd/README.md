# Dojang rejects parentheses around a loop's iterable

A template can loop over the scripts exposed by HtmlRspackPlugin.

```html
<% for x in (htmlRspackPlugin.files.js) { %><%= x %><% } %>
```

With `["main.js"]` as the script list, this should render `main.js`.
[The new expression parser](https://github.com/web-infra-dev/rspack/blob/5e9effd3442ef34723fa6686911a706b10e3f5f2/crates/rspack_dojang/src/eval.rs#L55-L67)
accepts adjacent operands to preserve the loop header. After the keyword
`in`, the next token is `ParenOpen`. Parsing stops there, so
`Dojang::add_with_option` returns
`Unexpected token after expression: Some(ParenOpen)`.
[HtmlRspackPlugin](https://github.com/web-infra-dev/rspack/blob/5e9effd3442ef34723fa6686911a706b10e3f5f2/crates/rspack_plugin_html/src/template.rs#L203-L218)
calls `expect` on that result and cannot render the template.

The merge base strips grouping parentheses and produces the three entries
[run_for_range expects](https://github.com/web-infra-dev/rspack/blob/5e9effd3442ef34723fa6686911a706b10e3f5f2/crates/rspack_dojang/src/context.rs#L315-L352).
The probe varies only the expression following `in`.

| Iterable | Merge base | PR head |
| --- | --- | --- |
| `htmlRspackPlugin.files.js` | main.js | main.js |
| `(htmlRspackPlugin.files.js)` | main.js | Registration error |
| `arr` | AB | AB |
| `(arr)` | AB | Registration error |
| `range(3)` | 012 | 012 |
| `(range(3))` | 012 | Registration error |

## Run the comparison

Use Node.js 22 or later, Git, tar, Cargo and the Rust toolchain pinned in
Rspack (`nightly-2026-11-13`). The checkout must contain both
[the merge base](https://github.com/web-infra-dev/rspack/commit/1f6424f52ea8f411b0fa2a9dd3d5836798d532e6)
and [the PR head](https://github.com/web-infra-dev/rspack/commit/5e9effd3442ef34723fa6686911a706b10e3f5f2).

```sh
RSPACK_ROOT=/path/to/rspack node verify.mjs
```

The verifier extracts each revision into a temporary directory and builds
[the probe](./probe.rs) against its locked `rspack_dojang` crate. It uses
the plugin's escape settings and records registration errors before calling
`render`. The comparison runs at the Dojang API boundary and skips the JS
binding and bundler.

[Observed results](./observed.json) were captured on macOS arm64 using
Node.js 22.16.0 and rustc 1.102.0-nightly (8eb778d04).
