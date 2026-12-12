# Salus Assets & Licenses

Every asset in Salus is original or uses a verified free/open-source license. No copied artwork, no real people, and no film/TV/game characters.

| Asset / File | Origin | License |
| --- | --- | --- |
| `characters/pixelLayers.js` | Original 32×48 procedural pixel layers created for Salus | MIT (Salus Project) |
| `characters/archetypes.json` | Original 8 character archetypes created for Salus | MIT (Salus Project) |
| `characters/mirrorCharacterSprites.js` | Original layered sprite composer & animations | MIT (Salus Project) |
| `@expo-google-fonts/inter` | Google Fonts (Inter) | SIL Open Font License 1.1 |
| `@expo/vector-icons` (`Ionicons`) | Ionic Framework | MIT |
| `data/quotes.json` | Public-domain Stoic translations (unverified attributions flagged) | Public Domain |

## Replacing App Icon & Splash Assets
Release PNGs in `assets/` (`icon.png`, `android-icon-foreground.png`, `android-icon-background.png`, `android-icon-monochrome.png`, `splash-icon.png`, `favicon.png`) are generated from the 32x48 pixel character by `scripts/generateReleaseAssets.js`.

To replace them with custom artwork:
1. Export crisp nearest-neighbor PNGs (`512x512` or `1024x1024`, no anti-aliasing/blur) from Piskel or Aseprite.
2. Overwrite the matching files in `assets/` (keep `android-icon-foreground.png` centered within the inner ~66% safe zone on a transparent background).
3. Or edit the pixel grid/palette in `scripts/generateReleaseAssets.js` and re-run `node scripts/generateReleaseAssets.js`.

## App Icon
- `assets/icon.png` and `assets/adaptive-icon-foreground.png` (and `assets/favicon.png`): original artwork created for Salus.
