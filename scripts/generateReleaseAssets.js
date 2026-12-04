// scripts/generateReleaseAssets.js
// Generates crisp nearest-neighbor PNG icon & splash assets from a 32x48 Salus pixel character.
// Uses only built-in Node 'zlib' and 'fs' (zero extra dependencies).

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ASSETS_DIR = path.resolve(__dirname, '..', 'assets');

// CRC32 table for valid PNG chunks
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  const combined = Buffer.concat([typeBuf, data]);
  crcBuf.writeUInt32BE(crc32(combined), 0);
  return Buffer.concat([len, combined, crcBuf]);
}

function writeRgbaPng(filePath, width, height, getPixelRgba) {
  const rowSize = 1 + width * 4;
  const raw = Buffer.alloc(rowSize * height);
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * rowSize;
    raw[rowStart] = 0; // filter type 0 (None)
    for (let x = 0; x < width; x += 1) {
      const [r, g, b, a] = getPixelRgba(x, y);
      const off = rowStart + 1 + x * 4;
      raw[off] = r;
      raw[off + 1] = g;
      raw[off + 2] = b;
      raw[off + 3] = a;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const idat = zlib.deflateSync(raw, { level: 6 });
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const png = Buffer.concat([
    sig,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
  fs.writeFileSync(filePath, png);
}

// Build a clean 32x48 pixel character grid
function buildCharacterGrid() {
  const g = Array.from({ length: 48 }, () => Array(32).fill('.'));
  const rect = (x, y, w, h, code) => {
    for (let r = y; r < y + h; r += 1) {
      for (let c = x; c < x + w; c += 1) {
        if (r >= 0 && r < 48 && c >= 0 && c < 32) g[r][c] = code;
      }
    }
  };
  // Hair
  rect(10, 7, 12, 4, 'H');
  rect(9, 10, 2, 4, 'H');
  rect(21, 10, 2, 4, 'H');
  // Head / face
  rect(11, 11, 10, 10, 'S');
  // Eyes & smile
  g[15][13] = 'E';
  g[15][18] = 'E';
  g[18][14] = 'M';
  g[18][15] = 'M';
  g[18][16] = 'M';
  g[18][17] = 'M';
  // Neck & calm green shirt
  rect(14, 21, 4, 2, 'S');
  rect(10, 23, 12, 11, 'T');
  // Arms & hands
  rect(7, 24, 3, 8, 'T');
  rect(22, 24, 3, 8, 'T');
  rect(7, 32, 3, 2, 'S');
  rect(22, 32, 3, 2, 'S');
  // Trousers & shoes
  rect(11, 34, 4, 9, 'P');
  rect(17, 34, 4, 9, 'P');
  rect(10, 43, 5, 3, 'B');
  rect(17, 43, 5, 3, 'B');
  return g;
}

const PALETTE = {
  H: [46, 125, 75, 255],    // Forest green hair
  S: [243, 206, 174, 255],  // Warm skin
  E: [22, 31, 25, 255],     // Eyes
  M: [181, 105, 86, 255],   // Gentle smile
  T: [92, 184, 123, 255],   // Soft sage tee
  P: [61, 86, 70, 255],     // Deep slate-green pants
  B: [38, 52, 43, 255],     // Shoes
};

const grid = buildCharacterGrid();

function sampleCharacter(x, y, size, scale, monochrome = false) {
  const charW = 32 * scale;
  const charH = 48 * scale;
  const startX = Math.floor((size - charW) / 2);
  const startY = Math.floor((size - charH) / 2);
  const gx = Math.floor((x - startX) / scale);
  const gy = Math.floor((y - startY) / scale);
  if (gx < 0 || gx >= 32 || gy < 0 || gy >= 48) return null;
  const code = grid[gy][gx];
  if (code === '.') return null;
  if (monochrome) return [22, 31, 25, 255];
  return PALETTE[code];
}

const BG_SOFT = [234, 244, 238, 255]; // #EAF4EE
const BG_SPLASH = [247, 249, 247, 255]; // #F7F9F7
const TRANSPARENT = [0, 0, 0, 0];

writeRgbaPng(path.join(ASSETS_DIR, 'icon.png'), 512, 512, (x, y) => {
  return sampleCharacter(x, y, 512, 8) || BG_SOFT;
});
writeRgbaPng(path.join(ASSETS_DIR, 'android-icon-foreground.png'), 512, 512, (x, y) => {
  return sampleCharacter(x, y, 512, 6) || TRANSPARENT;
});
writeRgbaPng(path.join(ASSETS_DIR, 'android-icon-background.png'), 512, 512, () => BG_SOFT);
writeRgbaPng(path.join(ASSETS_DIR, 'android-icon-monochrome.png'), 512, 512, (x, y) => {
  return sampleCharacter(x, y, 512, 6, true) || TRANSPARENT;
});
writeRgbaPng(path.join(ASSETS_DIR, 'splash-icon.png'), 512, 512, (x, y) => {
  return sampleCharacter(x, y, 512, 7) || BG_SPLASH;
});
writeRgbaPng(path.join(ASSETS_DIR, 'favicon.png'), 64, 64, (x, y) => {
  return sampleCharacter(x, y, 64, 1) || BG_SOFT;
});

console.log('Generated Salus pixel character release assets in assets/.');
