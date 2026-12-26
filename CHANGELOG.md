## [0.4.63] - 2026-12-26

### Added
- **HTTP compression** (#741): `sendJsonWithEtag` in `lib/index.js` now negotiates `br` / `gzip` via `Accept-Encoding` with `Vary: Accept-Encoding` and bounded compressed buffer caching.
- **Lazy `zh-ru` endpoint** (#767): added `/api/dsh-russian-lang/dict/zh-ru` and `?zhRu=0` option on `/api/dsh-russian-lang/dict/core`.
- **Startup benchmark** (#742): added `tools/bench_startup.mjs` reporting shard sizes, namespace counts, parse/merge latency, and heap delta.
- **Cache & headroom tests** (#726, #765): added `test/test_batch2_perf.mjs` enforcing `lib/client.js <= 208 KiB`, shard `< 256 KiB`, compression, and ETag cache invariants.

