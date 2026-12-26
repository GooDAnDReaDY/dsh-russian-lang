## [0.4.65] - 2026-12-26

### Added
- **Security linter** (#758): `tools/lint_security.py` scans all dictionaries for invisible/bidi/control characters and unsafe HTML/script patterns.
- **JSON Schema** (#770): `schemas/locale-dict.schema.json` + validation across all `ru/*.json` and `ru-plugins/*.json` files.
- **Typography linter** (#757): `tools/lint_typography.py` reports double spaces, stray spaces before punctuation, and ASCII ellipses.
- **Length/truncation linter** (#734): `tools/lint_length.py` flags short EN strings whose RU translation exceeds 2.2x length.
- **TM consistency linter** (#738): `tools/lint_consistency.py` reports identical EN strings translated differently across core namespaces.

