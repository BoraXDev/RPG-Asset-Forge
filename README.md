# RPG Asset Forge — Ultimate Game Asset Studio v2.1.0-rc.4
Recovered and updated from RPG_Asset_Forge_VERIFIED_FINAL.zip. All 120 original icon IDs, path strings and metadata are preserved in src/catalog.js, along with the three original modifier packs. This is a reconstructed project, not the original Vite repository.

## Run
Extract the ZIP completely, then double-click the root `index.html` (or `START.bat` on Windows). The root HTML contains the entire application; no Node.js, server or network is required. For development, edit `src/app.template.html`, `src/style.css` and the JavaScript modules in `src/`, then run `npm run build` to regenerate both root `index.html` and `dist/index.html`.

## Features
- 160 built-in icons across 17 categories (120 preserved originals and 40 Workshop Expansion icons). Fantasy and Sci-Fi interface themes use the same icon catalog, not two separate libraries.
- Search by name, ID, category or tags. Select a card for a 96 px preview, ID, category and tags, and export it individually. Clear the selection at any time.
- 24, 32, 48, 64, 72, 96, 128, 256, 512 and 1024 pixel exports. Large exports are bounded by decoded pixel budgets (64 million pixels per batch, 32 million per atlas and 8192 px per atlas axis). Filter the catalog or lower resolution if rejected. Color, stroke and glow affect both preview and output. Stroke zero intentionally yields an invisible outline. A small viewBox inset changes framing relative to v1.0.1.
- Fire, Ice and Void modifiers preserve their original naming/tag rules and add visual color/glow to matching icons. Active mods override primary color and enforce minimum glow 10 on affected icons. When several match, Void > Ice > Fire. Other icons retain manual color/glow. Geometry is unchanged.
- Export filtered results (including search), all icons, the selected icon, or a curated collection independent of the active filter. Export ZIP contains transparent PNG, SVG and manifest.json; atlas ZIP additionally contains atlas/spritesheet.png and atlas/metadata.json and atlas/phaser.json. Atlas frames have four pixels of spacing per cell.
- Save a reusable JSON preset containing theme, resolution, primary color, stroke, glow and enabled modifiers. Load it later on another device; invalid files are rejected before settings are applied (16 KiB maximum). Presets do not include icon data or search/selection.
- Export progress, cancellation and error messages. ZIP processing checks cancellation between entries; encoding a single image or entry cannot be interrupted immediately. Windows-reserved names and conflicting paths are rejected. ZIP generation uses an internal ZIP32 store implementation (no compression). No third-party runtime packages are included in the reconstructed code.

## Development
`npm run build` regenerates root index.html and produces dist/ for itch.io or local use; `npm test` checks data, workspace validation and ZIP generation. No npm install needed. Source files are in src/; edit them rather than the generated standalone HTML.

## License / compatibility
Original proprietary LICENSE.txt is unchanged; its purchase language has not been revised for free distribution. Obtain owner approval before changing terms. No claim of verified compatibility across all browsers or game engines. Standard PNG/SVG formats are intended for import; atlas JSON may require integration code. See TEST_REPORT.md in development archive for actual validation scope.

## Browser tests and release readiness
The GitHub Actions workflow is prepared for Node 22 and Chromium, Firefox and WebKit, but has not run on GitHub yet. To run browser tests locally, install `pip install -r scripts/requirements-test.txt`, then `python -m playwright install chromium firefox webkit` and run `python scripts/browser_test.py` and `python scripts/preset_test.py` (select the engine via `BROWSER`). Use `TEST_IN_MEMORY=1` only when local navigation is blocked. See [release gates](docs/RELEASE_GATE.md) and [proposed contribution workflow](CONTRIBUTING.md). The project remains proprietary pending explicit rights-holder approval.

## v1.4 workspace
The desktop workspace separates design settings, catalog and inspector/export controls. Export estimates report scope, dimensions and budget warnings before starting. Selected icons outside the active filter are explicitly identified. Clearing selection restores keyboard focus. Run `python scripts/audit_test.py` for the additional UX regression checks.

## v1.5 Workshop
- 40 newly authored outline icons: Exploration, Creatures, Weather and Game Systems (10 each). The original catalog and modifier definitions are unchanged. New/custom icons use manual styling; modifier packs only target original matching IDs.
- Add one selected icon or all currently visible icons to a collection. Use My collection to view it; choose My collection as the export scope to export it independently of search/category. Clear collection removes membership, not icons.
- Create/edit/remove up to 100 custom icons, including legacy single-path icons. Use the Custom icon dialog with a unique `custom_` ID, name, optional tags and absolute path commands M/L/H/V/C/S/Q/T/A/Z. Each command must be explicit; coordinates are bounded, and raw SVG, transforms, fills, external URLs and arbitrary XML are not accepted. The nominal canvas is 24 × 24. Preview and exports share the same renderer.
- Save workspace exports the custom icons, collection and design preset as a portable JSON file. Load replaces the current workspace after validating all data (512 KiB file limit); save before replacing or closing. No cloud sync; committed workspace recovery is available as an opt-in feature in v2.1. Workspace v1 imports into v2; v2 files must be opened with v2 or newer. Existing standalone presets remain supported. Only import artwork you have the rights to use.
- Open `examples/starter-workspace.json` through Load workspace to try a small exploration collection.
- Atlas metadata describes each icon's rectangular frame in pixels. See [engine import notes](docs/ENGINE_IMPORT.md) for unverified integration examples and coordinate conventions.
- `python scripts/workshop_test.py` adds browser acceptance checks; the CI matrix has been updated but remote runs are not verified. See TEST_REPORT.md for limits.

## v2.0 beta — Visual studio
1. Click **+ Visual studio**. Add a rectangle, diamond, circle, triangle, line or cross, or click points on the 24 × 24 drawing surface and choose Finish drawing. Close path is optional. The advanced path field is a keyboard-accessible alternative; click Apply path.
2. Select a layer, choose its explicit color or inherit the catalog primary color, toggle fill, set stroke width, reorder or remove. Undo/redo retains up to 50 layer edits per dialog. The layer list is bottom-to-top. The small export preview includes global glow; the drawing surface does not.
3. Supply a unique custom_ ID and name, then Save layered icon. Select it in the library and use Edit custom icon to reopen. Up to 12 validated layers per custom icon; 100 custom icons total, subject to the 512 KiB workspace cap. The legacy single-path dialog remains supported.
4. Six palette shortcuts set the global primary color. Explicit layer colors/strokes remain independent of the global stroke/color. Inherited layer color tracks the global primary color.
5. Save workspace as JSON before closing or replacing your work. Opt-in recovery is available in v2.1 (not for unsaved drafts). v1 imports are supported; the new v2 workspace schema prevents older versions silently dropping layer data.
6. Export selected, filtered, collection or all icons as before. Atlas ZIP now includes a Phaser JSON-hash-style metadata file alongside original generic metadata. The coordinates were tested against actual PNGs; Phaser runtime import, Unity/Godot integration and other browsers are not verified here.

This release candidate adds restricted SVG path import, numeric point/control-coordinate editing, layer translation/scaling and opt-in local recovery. It is not an unrestricted SVG editor, and does not include native engine plugins or draggable Bézier handles. Original license unchanged. Do not make public until licensing rights are explicitly resolved.

## v2.1 release candidate — advanced editing and recovery

- Select a layer, enter Move X/Y and Scale, then Transform layer. Scale is about (12,12); only path geometry is transformed, not stroke width. Coordinate changes round to six decimal places. Undo/redo covers geometry edits.
- Select a path coordinate (including curve controls) and update its numeric value. Coordinates are limited to ±128; geometry outside the canvas is clipped.
- SVG import accepts at most 64 KiB, direct path children (or one attribute-free group), explicit absolute M/L/H/V/C/S/Q/T/A/Z commands, 1–12 total layers and supported 24-unit viewBoxes. Each layer uses one hex color, with optional fill and stroke. No script, event attributes, external references, styled or nested groups, styles, gradients, transforms, declarations or arbitrary XML. Round joins/caps and padded export framing may differ from source SVG. Unsupported files are rejected rather than silently flattened.
- Opt in to Local recovery to save committed icons, collection and design settings in browser localStorage. Unsaved editor drafts are not recovered. Disable to remove the saved copy. Storage may be unavailable under file:// or private browsing; keep portable JSON backups. Loading another workspace replaces the current one.
- Original license remains proprietary; do not publish without rights clearance and a license decision.

### RC2 compatibility note
Unfiltered (no-glow) built-in SVG exports are re-importable. Filter/gradient-bearing SVG, relative commands, and general arbitrary SVG remain unsupported. Apply path edits or finish drawing before saving; uncommitted drafts are not autosaved.

### RC3 launch fix
The earlier source-only ZIP exposed an ES-module HTML entry point that does not run when opened with file:// in standard browsers. The root index is now the same standalone generated file as dist/index.html. Run `npm run build` and `npm run test:launch` to verify this packaging contract.

### RC4 interaction repair
Catalog cards now stay in place during global style edits. Rapid input updates state immediately and refreshes previews after 120 ms of inactivity, including keyboard changes. Off-screen thumbnails use native lazy loading. Exported manifest version matches the app. README and original proprietary license remain alongside the offline entry point.
