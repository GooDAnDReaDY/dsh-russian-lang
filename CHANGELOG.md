## [0.4.66] - 2026-12-26

### Added
- **Russian pluralization** (#733): `pluralRu(n, one, few, many)` helper in `lib/pure.js` and `tools/lint_plurals.py` audit.
- **Russian `Intl` helpers** (#748): `formatBytesRu` and `formatDateRu` exported from `lib/pure.js`.
- **Dead key audit** (#737): `tools/audit_dead_keys.py` reports extra/orphaned keys across `ru/` and `ru-plugins/`.
- **Wording drift baseline** (#756): `tools/baseline_drift.py` and `upstream/drift-baseline.json`.
- **Plugin ranking** (#761): `tools/rank_plugins.py` ranks supported plugins by dictionary size for priority maintenance.

