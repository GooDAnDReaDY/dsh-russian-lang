## [0.4.64] - 2026-12-26

### Added
- **Compatibility matrix test** (#746): `test/test_compat_matrix.mjs` verifies `engines.dsh`, `dsh.compatibility.dsh`, `@deepseek-ai/dsh-*` peers, and `dshReleases`.
- **Contract invariants test** (#732): `test/test_invariants.mjs` verifies valid JSON, zero unintended CJK across all `ru/` & `ru-plugins/`, and shard/bundle size limits.
- **HTTP endpoint integration test** (#759): `test/test_http_dict_endpoints.mjs` exercises `/api/dsh-russian-lang/dict/core` (`shard`, `304`, `gzip`, `?zhRu=0`, `403`, `405`).
- **Playwright UI smoke scaffold** (#769): `tools/smoke_ui_screens.mjs` checks key screens for raw keys, CJK remnants, and console errors when `DSH_URL` is set.

### Fixed
- **Legacy `openwiki` tests** (#762): archived `test_v0330/0331/0332_release.mjs` under `test/archive/` so clean checkouts run without missing-`openwiki/` failures.

