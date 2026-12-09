## v2.1.0-rc.4 — Interaction repair
- Reuse catalog cards and images on color, stroke and glow adjustments instead of replacing the grid. Debounce continuous input and lazily load thumbnails.
- Correct the exported manifest version.
- Add browser interaction and cancel/retry regression checks.

## 2.1.0-rc.3 — Offline launch packaging fix

- Make root index.html a generated standalone offline entry point; move the source template into src/.
- Update launch scripts, startup fallback and packaging checks. No icon or license changes.

# v2.1.0-rc.2 — double verification and SVG round-trip

- Accept the exporter’s single attribute-free SVG group without accepting arbitrary groups, transforms or embedded code.
- Support explicit absolute elliptical arc commands, including validated radii and binary flags, in paths, coordinate editing and uniform scaling. All 160 built-in geometries are now accepted by the editor.
- Prevent Save from silently discarding an unapplied path or unfinished point drawing; other editor actions may still reset pending path text.
- Use UTF-8 explicitly in Python browser tests for Windows portability and add release regressions to CI.

# v2.1.0-rc.1 — release hardening

- Preserve zero-width stroke and canonical decimal coordinates.
- Add layer transforms, numeric point editing, bounded SVG path import and opt-in recovery.
- Add quality regression tests and Windows Chromium CI candidate.
- Preserve original catalog and license.

# v2.0.0-beta.1 — Ultimate Game Asset Studio (development candidate)
- Visual shape and click-to-draw editor; 12 layers per custom icon with independent color, fill, stroke, order, undo/redo and export preview.
- Validated workspace v2, compatible with legacy v1 import; reject malformed layer data and oversized serialized workspaces.
- Six catalog color shortcuts, Phaser-style atlas JSON and expanded test matrix.
- Retain all 160 built-in icons, three modifier packs and original license. No new runtime dependencies.

# v1.5.0-dev — Workshop
- Added 40 original outline icons in 4 categories, separate from the protected 120-icon catalog.
- Added independent curated collections, bulk add visible, collection filter and collection export scope.
- Added bounded custom path editor and workspace JSON round trip, with validation and atomic rejection of malformed inputs.
- Expanded Node and Chromium tests and configured CI for Workshop scenarios.
- Proprietary license remains unchanged; not an open-source release.

# v1.4.0-dev

- Three-pane desktop workspace and responsive layout.
- Export budget preflight, hidden selection disclosure, focus restoration and accessible progress.
- Added five red/green UX regressions and a 320px overflow check; updated browser assertion to compare modifier name independent of CSS capitalization.

# v1.3.0-dev — reliability and reusable settings
- Reject case-insensitive ZIP filename collisions, reserved Windows device names, trailing dots and file/directory conflicts.
- Propagate cancellation into ZIP assembly, check after each blob read, yield periodically and include the end record in ZIP32 size accounting.
- Save/load validated, portable JSON design presets offline; reject invalid files and limit size to 16 KiB.
- Add five failing-before-fix ZIP regression tests and a browser preset round-trip/invalid-input test; extend browser CI.
- Preserve original icon catalog and license; no public release.

# v1.2.0-dev — foundation candidate
- Add 128, 256, 512 and 1024 px exports.
- Bound batch and atlas pixel budgets; reject oversized requests before allocating canvases.
- Add selected-icon preview, metadata and clear selection.
- Harden ZIP path and filename validation and add regression tests.
- Prepare GitHub Actions browser matrix, issue templates and release gates.
- Preserve all 120 icon definitions, modifier packs and original proprietary license.

# v1.1.0 — reconstructed development candidate
- Recovered original 120 icon definitions and 3 modifier packs into readable modules.
- Unified SVG preview and raster export; repaired zero stroke and filtered export behavior.
- Added visual modifier colors, selection export, manifest, cancellation, empty-state handling, contrast, responsive layout, keyboard focus.
- Replaced bundled ZIP/worker implementation with local dependency-free ZIP32 generation and browser canvas rendering. Main-thread rendering yields between batches; performance is not benchmarked against original.
- Replaced IndexedDB-backed static catalog with direct immutable source data; prior local database state is not migrated.
- Added standalone offline build, no Vite or third-party runtime dependencies.
- No change to original LICENSE.txt. No new icon geometry or separate Sci-Fi library.
