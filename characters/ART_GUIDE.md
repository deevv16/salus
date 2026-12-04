# Salus Pixel Art Guide (`32×48` Layered Format)

You do **not** need to touch any React Native code to replace or upgrade the character artwork.

## 1. Canvas & Layers in Piskel (Free)
1. Open [Piskel](https://www.piskelapp.com/) (free, browser or desktop).
2. Set the sprite size to **32 px wide × 48 px tall**.
3. Create **7 separate layers** in this exact order (bottom to top):
   - `body` — torso silhouette, arms, trousers, shoes
   - `skinTone` — face, neck, hands (uses skin palette index `S`)
   - `hairBack` — hair behind the ears/neck (uses hair palette index `H`)
   - `hairFront` — bangs/top hair (uses hair palette index `H`)
   - `eyesFace` — eyes (`E`/`K`), under-eye (`Z`), mouth (`M`)
   - `outfit` — shirt/jacket/coat (`T` main, `C` trim)
   - `accessory` — glasses/sunglasses/cap/scarf (`A` main, `D` accent)

## 2. Palette Indexes
Instead of hard-coding hex colors inside the pixel grid, each pixel uses a single character:
- `.` = transparent
- `S` = skin tone
- `H` = hair color
- `E` = open eye, `K` = closed eye (blink)
- `M` = mouth
- `T` = outfit main color, `C` = outfit trim/collar
- `P` = trousers, `B` = shoes
- `A` = accessory primary, `D` = accessory accent
- `G` = soft glow / recovery shimmer sparkle

## 3. Swapping Art Later
Export each layer as a 32×48 character grid (48 strings of 32 characters) and drop it into `characters/pixelLayers.js` (or a JSON layer file). The renderer in `components/PixelCharacter.js` will automatically scale it crisply with nearest-neighbor (`shapeRendering="crispEdges"`) and cache the composed frames.
