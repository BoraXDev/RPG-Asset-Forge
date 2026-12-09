# Engine import notes (manual, not engine-certified)

The exported ZIP includes individual transparent PNGs and SVGs and, when requested, a sprite sheet and `atlas/metadata.json`. Frame coordinates use the top-left origin in pixels. Each icon is square, with four pixels of space per cell (two on each edge). Frame metadata includes `x`, `y`, `width`, `height`, and `category`; IDs are stable filenames. Read `manifest.json` for style metadata.

## Unity
Extract the ZIP. Import individual PNG files as Sprite (2D and UI). Use the individual PNGs if you do not have an atlas import pipeline. For manual sprite-sheet slicing, the frame rectangles in metadata have a top-left origin; convert to Unity bottom-left pixel coordinates using `yUnity = sheetHeight - y - height`. Texture compression and filtering can alter appearance; choose settings appropriate to your game. The app does not generate Unity `.meta` files or packages.

## Godot
Extract the PNGs into your project and use them as Texture2D assets. An atlas may be represented with an AtlasTexture whose region is the metadata's `(x,y,width,height)` rectangle. Use filtering appropriate to the game's style. The app does not generate Godot resource files or import settings.

These are integration notes, not results of Unity or Godot execution. Validate imports in your own engine version and platform before using in production.


## Phaser JSON hash (v2 beta)
An atlas export includes `atlas/phaser.json` with `frames[id].frame` (x, y, w, h) and `meta.size`, referencing `spritesheet.png`. Frame coordinates and PNG pixel equivalence are tested; this is an integration candidate, not a verified Phaser runtime integration. Keep both files together. Follow your installed Phaser version's atlas loader documentation.
