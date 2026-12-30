# Contributing

Thank you for contributing to `@goodandready/dsh-russian-lang`!

1. Keep terminology aligned with [`glossary.json`](./glossary.json).
2. Preserve all `{placeholders}` exactly as in the English source.
3. Avoid unintended CJK characters and invisible Unicode characters.
4. Run before opening a PR:
   ```bash
   python3 build.py
   npm run check
   ```
5. Every file in `lib/` must stay below `256 KiB` and `lib/client.js` below `208 KiB`.
