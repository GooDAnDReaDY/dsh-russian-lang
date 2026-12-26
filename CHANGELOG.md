## [0.4.67] - 2026-12-26

### Added
- **a11y & no-translate guards** (#750, #751): exported `TRANSLATABLE_ATTRS` (incl. `aria-description`), `NO_TRANSLATE_SELECTORS` (incl. `codeViewer`/`worktreeUi`), and `isNonTranslatableText` from `lib/pure.js`.
- **Resilient shard loading** (#766): `getCoreShardSafe(shard)` in `lib/locales.js`.
- **Custom dictionary hot-reload** (#747): debounced `watchUserCustomLocales` watcher in `lib/locales.js`.
- **Live toggle contract test** (#760): `test/test_batch6_dom_resilience.mjs`.

### Fixed
- **Audit fix**: fixed `tools/baseline_drift.py` to capture the real wording drift count from `check-coverage.py` into `upstream/drift-baseline.json`.

