## [0.4.62] - 2026-12-26

### Added
- **Unified release pipeline** (#725): `tools/release.py` (defaults to dry-run; `--execute` runs check, tag, sanitized GitHub mirror, `gh release create --latest`, and `npm publish`).
- **Gitea CI mirror check** (#745): added `./scripts/publish-github.sh --check` step to `.gitea/workflows/ci.yml`.
- **Release notes generator** (#755): `tools/changelog_draft.py` builds structured draft entries from git tag diffs.
- **Banner contrast check** (#763): added WCAG `>= 4.5:1` luminance contrast self-check to `tools/update_banner.py`.

### Fixed
- **npm publish warning** (#749): normalized `package.json` `bin.dsh-i18n` to `"bin/dsh-i18n.mjs"` (removed leading `./`).
- **Audit fixes**: updated `test/test_dsh_040a1.mjs` to accept `0.4.0-alpha.2` in `supported_version`; fixed `SyntaxWarning` escape sequence in `tools/self_ru_scan.py`.

