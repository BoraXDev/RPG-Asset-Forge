# Proposed contribution workflow

**Release gate:** This candidate still carries its original proprietary license. This document does not grant permission to copy, modify, redistribute or submit third-party assets. Public contributions must wait until the rights holder approves an appropriate license and the repository is opened for contributions.

Once that gate is cleared:

1. Discuss nontrivial changes in an issue before implementing them.
2. Make a focused branch and preserve existing asset IDs, formats and provenance.
3. Run `npm test` and `npm run build`. For browser changes, install `scripts/requirements-test.txt` and the matching Playwright browsers, then run `python scripts/browser_test.py` with `BROWSER=chromium`, `firefox` or `webkit`.
4. Provide a description, reproduction steps, test evidence and screenshots where useful. Do not invent test results or add assets without permission.
5. Review generated exports, compatibility and any privacy or security implications.

The static catalog lives in `src/catalog.js`. Edit source, not generated `dist/index.html`.
