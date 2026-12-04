// characters/pixelLayers.js
// Builds 32x48 layered pixel frames using crisp integer coordinates.
// Layers: body, skinTone, hairBack, hairFront, eyesFace, outfit, accessory.
// Any layer can be swapped with Piskel-exported 32x48 grids without changing app code.

function createCanvas32x48() {
  return Array.from({ length: 48 }, () => Array(32).fill('.'));
}

function fillRect(canvas, x, y, w, h, code) {
  for (let r = y; r < y + h; r += 1) {
    if (r < 0 || r >= 48) continue;
    for (let c = x; c < x + w; c += 1) {
      if (c < 0 || c >= 32) continue;
      canvas[r][c] = code;
    }
  }
}

function setPx(canvas, x, y, code) {
  if (y >= 0 && y < 48 && x >= 0 && x < 32) {
    canvas[y][x] = code;
  }
}

export function compose32x48Frame({
  customization = {},
  appearance = {},
  pose = {},
}) {
  const canvas = createCanvas32x48();

  const bobY = pose.bobY || 0;
  const slouchY = appearance.posture === 'slouched' ? 1 : appearance.posture === 'upright' ? -1 : 0;
  const yOff = bobY + slouchY;
  const isActiveFit = appearance.fitLook === 'active';
  const torsoW = isActiveFit ? 14 : 12;
  const torsoX = isActiveFit ? 9 : 10;

  // 1. HAIR BACK (behind head/neck)
  const hairStyle = customization.hairStyle || 'spiky';
  if (hairStyle === 'bob') {
    fillRect(canvas, 9, 10 + yOff, 14, 13, 'H');
  } else if (hairStyle === 'ponytail') {
    fillRect(canvas, 10, 9 + yOff, 12, 8, 'H');
    fillRect(canvas, 22, 12 + yOff, 3, 9, 'H');
  } else if (hairStyle === 'curly') {
    fillRect(canvas, 8, 8 + yOff, 16, 11, 'H');
  }

  // 2. BODY (legs, shoes, torso base, arms)
  // Trousers & shoes (planted at bottom)
  fillRect(canvas, 11, 33, 4, 11, 'P');
  fillRect(canvas, 17, 33, 4, 11, 'P');
  fillRect(canvas, 10, 44, 5, 3, 'B');
  fillRect(canvas, 17, 44, 5, 3, 'B');

  // Torso
  fillRect(canvas, torsoX, 22 + yOff, torsoW, 12, 'T');

  // Arms (pose-reactive)
  const armRaise = pose.armRaise || 0;
  const leftArmX = torsoX - 3;
  const rightArmX = torsoX + torsoW;
  fillRect(canvas, leftArmX, 22 + yOff - armRaise, 3, 9, 'T');
  fillRect(canvas, leftArmX, 31 + yOff - armRaise, 3, 2, 'S');

  if (pose.waveRight) {
    fillRect(canvas, rightArmX, 16 + yOff, 3, 7, 'T');
    fillRect(canvas, rightArmX + 1, 14 + yOff, 2, 2, 'S');
  } else {
    fillRect(canvas, rightArmX, 22 + yOff - armRaise, 3, 9, 'T');
    fillRect(canvas, rightArmX, 31 + yOff - armRaise, 3, 2, 'S');
  }

  // 3. SKIN TONE (head, ears, neck)
  fillRect(canvas, 14, 19 + yOff, 4, 3, 'S'); // neck
  fillRect(canvas, 10, 9 + yOff, 12, 11, 'S'); // face
  setPx(canvas, 9, 14 + yOff, 'S'); // left ear
  setPx(canvas, 22, 14 + yOff, 'S'); // right ear

  // 4. OUTFIT DETAILS
  const outfit = customization.outfit || 'tee';
  if (outfit === 'suit') {
    fillRect(canvas, 14, 22 + yOff, 4, 6, 'C'); // crisp shirt V
    fillRect(canvas, 15, 24 + yOff, 2, 6, 'D'); // tie
  } else if (outfit === 'hoodie') {
    fillRect(canvas, 11, 21 + yOff, 10, 3, 'C'); // hood collar
    fillRect(canvas, 12, 29 + yOff, 8, 4, 'C'); // pocket
  } else if (outfit === 'coat') {
    fillRect(canvas, torsoX, 22 + yOff, torsoW, 16, 'T');
    fillRect(canvas, 15, 22 + yOff, 2, 16, 'C');
  } else if (outfit === 'sport') {
    fillRect(canvas, torsoX, 25 + yOff, torsoW, 2, 'C'); // chest stripe
  } else if (outfit === 'apron') {
    fillRect(canvas, 12, 23 + yOff, 8, 12, 'C'); // apron front
  } else {
    fillRect(canvas, 13, 22 + yOff, 6, 2, 'C'); // tee collar
  }

  // 5. EYES & FACE
  const blink = Boolean(pose.blink);
  const eyeState = appearance.eyes || 'normal';
  const expr = appearance.expression || 'calm';

  if (blink || pose.sleeping) {
    fillRect(canvas, 12, 14 + yOff, 2, 1, 'K');
    fillRect(canvas, 18, 14 + yOff, 2, 1, 'K');
  } else if (eyeState === 'tired' || eyeState === 'dark-circles') {
    fillRect(canvas, 12, 14 + yOff, 2, 1, 'E');
    fillRect(canvas, 18, 14 + yOff, 2, 1, 'E');
    if (eyeState === 'dark-circles') {
      fillRect(canvas, 12, 15 + yOff, 2, 1, 'Z');
      fillRect(canvas, 18, 15 + yOff, 2, 1, 'Z');
    }
  } else {
    fillRect(canvas, 12, 13 + yOff, 2, 2, 'E');
    fillRect(canvas, 18, 13 + yOff, 2, 2, 'E');
  }

  // Mouth
  if (pose.yawn) {
    fillRect(canvas, 15, 17 + yOff, 2, 2, 'K');
  } else if (expr === 'happy') {
    setPx(canvas, 14, 17 + yOff, 'M');
    fillRect(canvas, 15, 18 + yOff, 2, 1, 'M');
    setPx(canvas, 17, 17 + yOff, 'M');
  } else if (expr === 'weary') {
    fillRect(canvas, 14, 18 + yOff, 4, 1, 'M');
  } else {
    fillRect(canvas, 15, 18 + yOff, 2, 1, 'M');
  }

  // 6. HAIR FRONT
  if (hairStyle === 'spiky') {
    fillRect(canvas, 10, 7 + yOff, 12, 4, 'H');
    fillRect(canvas, 10, 5 + yOff, 2, 2, 'H');
    fillRect(canvas, 14, 4 + yOff, 3, 3, 'H');
    fillRect(canvas, 19, 5 + yOff, 2, 2, 'H');
  } else if (hairStyle === 'short') {
    fillRect(canvas, 10, 7 + yOff, 12, 4, 'H');
  } else if (hairStyle === 'bob') {
    fillRect(canvas, 10, 7 + yOff, 12, 4, 'H');
    fillRect(canvas, 10, 10 + yOff, 2, 4, 'H');
    fillRect(canvas, 20, 10 + yOff, 2, 4, 'H');
  } else if (hairStyle === 'curly') {
    fillRect(canvas, 9, 6 + yOff, 14, 5, 'H');
    setPx(canvas, 10, 5 + yOff, 'H');
    setPx(canvas, 15, 5 + yOff, 'H');
    setPx(canvas, 20, 5 + yOff, 'H');
  } else if (hairStyle === 'parted') {
    fillRect(canvas, 10, 7 + yOff, 12, 4, 'H');
    fillRect(canvas, 10, 10 + yOff, 5, 2, 'H');
  } else if (hairStyle === 'ponytail') {
    fillRect(canvas, 10, 7 + yOff, 12, 4, 'H');
  }

  // 7. ACCESSORY
  const acc = customization.accessory || 'none';
  if (acc === 'glasses') {
    fillRect(canvas, 11, 13 + yOff, 4, 2, 'A');
    fillRect(canvas, 17, 13 + yOff, 4, 2, 'A');
    fillRect(canvas, 15, 13 + yOff, 2, 1, 'A');
  } else if (acc === 'sunglasses') {
    fillRect(canvas, 11, 13 + yOff, 10, 2, 'A');
    fillRect(canvas, 12, 14 + yOff, 3, 1, 'D');
    fillRect(canvas, 17, 14 + yOff, 3, 1, 'D');
  } else if (acc === 'cap') {
    fillRect(canvas, 10, 6 + yOff, 12, 3, 'A');
    fillRect(canvas, 9, 8 + yOff, 15, 2, 'D');
  } else if (acc === 'scarf') {
    fillRect(canvas, 11, 20 + yOff, 10, 3, 'A');
    fillRect(canvas, 17, 23 + yOff, 3, 5, 'D');
  } else if (acc === 'headband') {
    fillRect(canvas, 10, 9 + yOff, 12, 2, 'D');
  }

  // 8. ACTION PROPS, GLOW & RECOVERY SHIMMER
  if (pose.prop === 'water') {
    fillRect(canvas, 24, 24 + yOff, 3, 4, 'W');
  } else if (pose.prop === 'food') {
    fillRect(canvas, 24, 25 + yOff, 3, 3, 'F');
  } else if (pose.prop === 'zzz' && pose.frameIdx % 2 === 0) {
    fillRect(canvas, 24, 6, 3, 1, 'G');
    setPx(canvas, 25, 7, 'G');
    fillRect(canvas, 24, 8, 3, 1, 'G');
  }

  if (appearance.glow === 'soft' && pose.frameIdx % 2 === 0) {
    setPx(canvas, 4, 12, 'G');
    setPx(canvas, 27, 14, 'G');
    setPx(canvas, 5, 26, 'G');
  }

  if (appearance.recoveryShimmer && pose.frameIdx % 2 === 1) {
    setPx(canvas, 26, 10, 'R');
    setPx(canvas, 6, 18, 'R');
  }

  return canvas.map((row) => row.join(''));
}
