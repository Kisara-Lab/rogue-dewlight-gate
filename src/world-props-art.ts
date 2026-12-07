import type Phaser from "phaser";

type G = Phaser.GameObjects.Graphics;

/** Sculpted vine-stone intermission gate with stained-glass apex crest and light veil. */
export function drawRoomGate(
  g: G,
  gx: number,
  groundY: number,
  open: boolean,
  time: number,
  reduced: boolean,
) {
  const pulse = reduced ? 0 : Math.sin(time * 2.2 + gx) * 0.12;
  // Twin stone columns & pointed botanical arch
  g.lineStyle(12, 0x26483e, 0.88);
  g.beginPath();
  g.moveTo(gx - 24, groundY);
  g.lineTo(gx - 24, 174);
  g.lineTo(gx + 5, 118);
  g.lineTo(gx + 34, 174);
  g.lineTo(gx + 34, groundY);
  g.strokePath();

  g.lineStyle(6, 0x4b7c62, 0.9);
  g.strokePath();
  g.lineStyle(1.4, 0xd8e8bd, 0.72);
  g.lineBetween(gx - 18, 176, gx - 18, groundY);
  g.lineBetween(gx + 28, 176, gx + 28, groundY);

  // Stained-glass crest rosette at gate apex
  g.fillStyle(open ? 0xffe9a6 : 0x9de6d2, 0.28 + pulse * 0.4);
  g.fillCircle(gx + 5, 148, 22);
  g.lineStyle(1.8, open ? 0xfff0be : 0xcdf5e6, 0.85);
  g.strokeCircle(gx + 5, 148, 15);
  g.fillStyle(open ? 0xfff3cb : 0xd6fff0, 0.82);
  g.fillTriangle(gx + 5, 134, gx - 4, 152, gx + 14, 152);

  // Ivy leaves climbing columns
  for (let j = 0; j < 10; j++) {
    const side = j % 2 ? 37 : -27,
      ly = 192 + j * 48;
    g.fillStyle(j % 3 === 0 ? 0xa6cc8d : 0x6f9e78, 0.85);
    g.fillEllipse(gx + side, ly, 24, 9);
    if (j % 3 === 0) {
      g.fillStyle(0xf5e5af, 0.85);
      g.fillCircle(gx + side + (side > 0 ? 4 : -4), ly - 3, 2);
    }
  }

  if (!open) {
    g.fillStyle(0xbdecd6, 0.16);
    g.fillRect(gx - 16, 174, 42, groundY - 174);
    g.lineStyle(1.5, 0xe8f3cc, 0.72);
    g.lineBetween(gx + 5, 174, gx + 5, groundY);
    for (let k = 0; k < 4; k++) {
      const cy = 260 + k * 140 + (reduced ? 0 : Math.sin(time * 2 + k) * 6);
      g.fillStyle(0xffe7ab, 0.85);
      g.fillCircle(gx + 5, cy, k === 1 ? 6 : 3.5);
    }
  } else {
    g.fillStyle(0xf8e7b2, 0.08 + pulse * 0.12);
    g.fillEllipse(gx + 5, 460, 74, 500);
    g.lineStyle(1.5, 0xfff2c7, 0.45);
    g.strokeEllipse(gx + 5, groundY - 3, 76, 10);
  }
}

/** Braided thorny vine walls sealing active encounters. */
export function drawEncounterSeal(
  g: G,
  left: number,
  right: number,
  groundY: number,
  time: number,
  reduced: boolean,
  outland = false,
) {
  const pulse = reduced ? 0.8 : 0.75 + 0.25 * Math.sin(time * 4);
  const topY = outland ? (groundY >= 1520 ? 1480 : 180) : 175;
  for (const x of [left, right]) {
    if (outland) {
      g.fillStyle(0xb840a8, 0.09);
      g.fillRect(x - 20, topY, 40, groundY - topY);
      g.fillStyle(0xff6b8b, 0.16);
      g.fillEllipse(x, groundY - 3, 56, 12);
      for (let n = 0; n < 3; n++) {
        const base = x - 18 + n * 14;
        g.lineStyle(4.5 - n * 0.7, n % 2 ? 0x6f326b : 0x3b1f44, 0.94);
        g.beginPath();
        g.moveTo(base, groundY);
        for (let y = groundY - 40; y >= topY; y -= 40)
          g.lineTo(base + Math.sin(y * 0.05 + n * 1.4) * 9, y);
        g.strokePath();
      }
      for (let y = topY + 60; y < groundY - 60; y += 110) {
        g.fillStyle(0xd95aff, 0.45 * pulse);
        g.fillCircle(x, y, 7);
        g.fillStyle(0xffd2ee, 0.9);
        g.fillCircle(x, y, 3.2);
      }
      continue;
    }
    g.fillStyle(0xa7dc9b, 0.08);
    g.fillRect(x - 22, 175, 44, groundY - 175);
    g.fillStyle(0xc8f0ba, 0.14);
    g.fillEllipse(x, groundY - 3, 54, 12);
    for (let n = 0; n < 3; n++) {
      const base = x - 20 + n * 14;
      g.lineStyle(5 - n * 0.8, n % 2 ? 0x5c8f5c : 0x3f6b47, 0.92);
      g.beginPath();
      g.moveTo(base, groundY);
      for (let y = groundY - 36; y >= 175; y -= 36)
        g.lineTo(base + Math.sin(y * 0.045 + n * 1.3) * 11, y);
      g.strokePath();
    }
    for (let y = 240; y < groundY - 60; y += 110) {
      g.fillStyle(0xdcf5b8, 0.45 * pulse);
      g.fillCircle(x, y, 7);
      g.fillStyle(0xfff1b8, 0.9);
      g.fillCircle(x, y, 3.2);
    }
  }
}

/** Glowing amber seal borders marking an active guardian arena. */
export function drawBossBarrier(
  g: G,
  left: number,
  right: number,
  groundY: number,
  time: number,
  reduced: boolean,
) {
  const pulse = reduced ? 0.8 : 0.75 + 0.25 * Math.sin(time * 3.5);
  for (const x of [left + 10, right - 10]) {
    g.fillStyle(0xe8c184, 0.07);
    g.fillRect(x - 18, 170, 36, groundY - 170);
    g.lineStyle(3, 0xe8c184, 0.75 * pulse);
    for (let n = 0; n < 2; n++) {
      g.beginPath();
      g.moveTo(x - 10 + n * 12, groundY);
      for (let y = groundY - 35; y > 170; y -= 35)
        g.lineTo(x - 10 + n * 12 + Math.sin(y * 0.04 + n) * 8, y);
      g.strokePath();
    }
    g.fillStyle(0xffebbd, 0.8 * pulse);
    g.fillTriangle(x, 220, x - 5, 234, x + 5, 234);
  }
}

/** Carved lotus pedestal and levitating prism crystal with alignment dial. */
export function drawPrism(
  g: G,
  px: number,
  py: number,
  order: number,
  mechanic: "reflect" | "hold" | "guard" | string,
  active: boolean,
  ready: boolean,
  angleIndex: number,
  targetDir: number,
  time: number,
  reduced: boolean,
) {
  const accent = order === 0 ? 0xf4d89b : 0xb8ead3;
  const bob = reduced ? 0 : Math.sin(time * 2.6 + px * 0.01) * 3;
  const cy = py - 67 + bob;

  // Stepped mossy pedestal + cupped lotus collar
  g.fillStyle(0x284b44, 0.92);
  g.fillRoundedRect(px - 17, py - 10, 34, 10, 3);
  g.fillStyle(0x456d5c, 0.94);
  g.fillRoundedRect(px - 12, py - 46, 24, 38, 4);
  g.lineStyle(1.4, 0xbcdcb9, 0.55);
  g.lineBetween(px - 8, py - 42, px - 8, py - 12);
  g.fillStyle(0x74a684, 0.9);
  g.fillTriangle(px - 15, py - 46, px - 6, py - 56, px, py - 46);
  g.fillTriangle(px + 15, py - 46, px + 6, py - 56, px, py - 46);

  // Halo & bezel ring
  g.fillStyle(accent, ready ? 0.18 : 0.06);
  g.fillCircle(px, cy, 35);
  g.lineStyle(2, accent, ready ? 0.95 : 0.38);
  g.strokeCircle(px, cy, 19);
  g.lineStyle(1, 0xfff5d4, ready ? 0.45 : 0.15);
  g.strokeCircle(px, cy, 24);

  // Faceted diamond crystal prism
  const coreCol = order === 0 ? 0xf7e1a8 : 0xcaf2de;
  g.fillStyle(coreCol, active ? 0.95 : 0.38);
  g.fillPoints(
    [
      { x: px, y: cy - 17 },
      { x: px + 11, y: cy + 1 },
      { x: px, y: cy + 15 },
      { x: px - 11, y: cy + 1 },
    ],
    true,
  );
  g.lineStyle(1.2, 0xffffff, active ? 0.85 : 0.35);
  g.lineBetween(px, cy - 17, px, cy + 15);

  if (mechanic === "reflect") {
    const pointer = (angleIndex * Math.PI) / 2 - Math.PI / 2,
      target = (targetDir * Math.PI) / 2 - Math.PI / 2;
    g.lineStyle(2.2, 0xf2d994, 0.88);
    g.lineBetween(
      px + Math.cos(target) * 21,
      cy + Math.sin(target) * 21,
      px + Math.cos(target) * 29,
      cy + Math.sin(target) * 29,
    );
    g.fillStyle(0xffe9a8, 0.9);
    g.fillCircle(px + Math.cos(target) * 30, cy + Math.sin(target) * 30, 2.4);
    g.lineStyle(2.2, 0xeef8da, 0.95);
    g.lineBetween(
      px,
      cy,
      px + Math.cos(pointer) * 15,
      cy + Math.sin(pointer) * 15,
    );
  } else if (mechanic === "hold") {
    g.fillStyle(0xaad69b, 0.92);
    g.fillEllipse(px + 27, cy - 1, 10, 16);
    g.lineStyle(1, 0xe8f5cf, 0.7);
    g.lineBetween(px + 27, cy - 8, px + 27, cy + 6);
  } else if (mechanic === "guard") {
    g.lineStyle(1.6, 0xecc699, 0.92);
    g.strokeCircle(px + 27, cy - 1, 6.5);
    g.fillStyle(0xffdfba, 0.7);
    g.fillCircle(px + 27, cy - 1, 2.5);
  }
}

/** Crumbled stone pit edges, dark chasm haze, mist plumes, and guide lanterns (or Canopy Cloud-Gap in Room 4). */
export function drawGroundPit(
  g: G,
  left: number,
  right: number,
  groundY: number,
  time: number,
  reduced: boolean,
  room?: number,
) {
  const w = right - left;
  if (room === 4) {
    // Canopy Cloud-Gap: open dawn cloud sea beneath parted ancient boughs (zero dark pit shaft)
    for (let layer = 0; layer < 3; layer++) {
      const cy = groundY + 34 + layer * 44;
      const sway = reduced ? 0 : Math.sin(time * 0.45 + layer * 1.4) * 14;
      g.fillStyle(
        layer === 0 ? 0xdff0ee : layer === 1 ? 0xf6ebd2 : 0xb8d8e0,
        0.22 - layer * 0.04,
      );
      g.fillEllipse((left + right) * 0.5 + sway, cy, w * (0.95 + layer * 0.2), 34 + layer * 10);
    }
    for (let m = 0; m < 4; m++) {
      const rise = reduced ? 0.45 : (time * 0.25 + m * 0.25) % 1;
      const mx = left + ((m + 0.5) * w) / 4;
      g.fillStyle(m % 2 ? 0xfff0c8 : 0xd6f4ef, (1 - rise) * 0.28);
      g.fillEllipse(mx, groundY + 70 - rise * 78, w * 0.44, 15);
    }
    // Torn bough tips & dangling vines framing both sides of the canopy gap
    g.fillStyle(0x314b4a, 0.92);
    g.fillTriangle(left - 20, groundY, left + 4, groundY, left - 6, groundY + 26);
    g.fillTriangle(
      right - 4,
      groundY,
      right + 20,
      groundY,
      right + 6,
      groundY + 26,
    );
    g.lineStyle(2.5, 0x5c8470, 0.72);
    g.lineBetween(left - 4, groundY + 8, left + 4, groundY + 46);
    g.lineBetween(right + 4, groundY + 8, right - 5, groundY + 42);
    g.lineStyle(3, 0xf2f0c4, 0.9);
    g.lineBetween(left - 24, groundY + 1, left, groundY + 1);
    g.lineBetween(right, groundY + 1, right + 24, groundY + 1);
  } else if (room === 5) {
    // Dawn Flower-Ravine Gap: warm morning mist & twin flowering vines reaching across
    for (let layer = 0; layer < 3; layer++) {
      const cy = groundY + 34 + layer * 42;
      const sway = reduced ? 0 : Math.sin(time * 0.42 + layer * 1.3) * 12;
      g.fillStyle(
        layer === 0 ? 0xffdfc0 : layer === 1 ? 0xfad2cf : 0xf4e8c4,
        0.22 - layer * 0.04,
      );
      g.fillEllipse(
        (left + right) * 0.5 + sway,
        cy,
        w * (0.95 + layer * 0.18),
        32 + layer * 10,
      );
    }
    for (let m = 0; m < 4; m++) {
      const rise = reduced ? 0.45 : (time * 0.24 + m * 0.25) % 1;
      const mx = left + ((m + 0.5) * w) / 4;
      g.fillStyle(m % 2 ? 0xffe4b0 : 0xffced4, (1 - rise) * 0.28);
      g.fillEllipse(mx, groundY + 68 - rise * 74, w * 0.42, 14);
    }
    // Paired blossoming vines stretching toward each other from both chasm rims
    g.lineStyle(3, 0x6ba676, 0.85);
    g.lineBetween(left - 10, groundY + 8, left + w * 0.28, groundY + 26);
    g.lineBetween(right + 10, groundY + 8, right - w * 0.28, groundY + 24);
    g.fillStyle(0xffd2d6, 0.88);
    g.fillCircle(left + w * 0.28, groundY + 26, 4.2);
    g.fillStyle(0xffe6a6, 0.88);
    g.fillCircle(right - w * 0.28, groundY + 24, 4.2);
    g.lineStyle(3, 0xfff0c8, 0.92);
    g.lineBetween(left - 24, groundY + 1, left, groundY + 1);
    g.lineBetween(right, groundY + 1, right + 24, groundY + 1);
  } else if (room === 2) {
    // Shattered Mirror-Bridge Chasm Gap: frosty gorge haze, jagged bridge ends, crystal shards & rift glint
    for (let layer = 0; layer < 3; layer++) {
      const cy = groundY + 34 + layer * 44;
      const sway = reduced ? 0 : Math.sin(time * 0.45 + layer * 1.4) * 12;
      g.fillStyle(
        layer === 0 ? 0xaedff0 : layer === 1 ? 0xc8b8f2 : 0x7daecc,
        0.22 - layer * 0.04,
      );
      g.fillEllipse((left + right) * 0.5 + sway, cy, w * (0.95 + layer * 0.2), 34 + layer * 10);
    }
    for (let m = 0; m < 4; m++) {
      const rise = reduced ? 0.45 : (time * 0.25 + m * 0.25) % 1;
      const mx = left + ((m + 0.5) * w) / 4;
      g.fillStyle(m % 2 ? 0xc4f0ff : 0xd8b8ff, (1 - rise) * 0.28);
      g.fillEllipse(mx, groundY + 72 - rise * 78, w * 0.42, 15);
    }
    // Fractured bridge piers & suspended crystal splinters
    g.fillStyle(0x365b73, 0.94);
    g.fillTriangle(left - 18, groundY, left + 4, groundY, left - 4, groundY + 32);
    g.fillTriangle(right - 4, groundY, right + 18, groundY, right + 4, groundY + 32);
    g.fillStyle(0xb6e8f8, 0.72);
    g.fillTriangle(left + w * 0.3, groundY + 26, left + w * 0.36, groundY + 12, left + w * 0.42, groundY + 30);
    g.fillStyle(0xd2b0ff, 0.65);
    g.fillTriangle(right - w * 0.34, groundY + 20, right - w * 0.28, groundY + 6, right - w * 0.22, groundY + 26);
    g.lineStyle(3, 0xdcf6ff, 0.92);
    g.lineBetween(left - 24, groundY + 1, left, groundY + 1);
    g.lineBetween(right, groundY + 1, right + 24, groundY + 1);
  } else if (room === 3) {
    // Greenhouse Sunken Aqueduct Channel: bronze sluice grates, warm mist & jade canal water
    g.fillStyle(0x1f4f54, 0.62);
    g.fillRect(left + 2, groundY + 46, w - 4, 180);
    g.fillStyle(0x6fd8c6, 0.22);
    g.fillRect(left + 2, groundY + 46, w - 4, 12);
    g.lineStyle(2, 0xb89c60, 0.55);
    for (let bar = 1; bar < 5; bar++) {
      const bx = left + (bar * w) / 5;
      g.lineBetween(bx, groundY + 12, bx, groundY + 56);
    }
    for (let m = 0; m < 4; m++) {
      const rise = reduced ? 0.45 : (time * 0.24 + m * 0.25) % 1;
      const mx = left + ((m + 0.5) * w) / 4;
      g.fillStyle(m % 2 ? 0xcaf7dc : 0xffe8b4, (1 - rise) * 0.28);
      g.fillEllipse(mx, groundY + 66 - rise * 72, w * 0.42, 14);
    }
    g.fillStyle(0x3a6a64, 0.92);
    g.fillTriangle(left - 16, groundY, left + 2, groundY, left - 2, groundY + 24);
    g.fillTriangle(right - 2, groundY, right + 16, groundY, right + 2, groundY + 24);
    g.lineStyle(3, 0xd8f8cc, 0.9);
    g.lineBetween(left - 24, groundY + 1, left, groundY + 1);
    g.lineBetween(right, groundY + 1, right + 24, groundY + 1);
  } else {
    g.fillStyle(0x06161d, 0.78);
    g.fillRect(left + 2, groundY + 4, w - 4, 240);
    g.fillStyle(0x091d25, 0.45);
    g.fillRect(left + 2, groundY + 6, w - 4, 96);

    // Rising pit mist ribbons
    for (let m = 0; m < 4; m++) {
      const rise = reduced ? 0.45 : (time * 0.28 + m * 0.25) % 1;
      const mx = left + ((m + 0.5) * w) / 4;
      g.fillStyle(0xb7e8d8, (1 - rise) * 0.24);
      g.fillEllipse(mx, groundY + 76 - rise * 82, w * 0.42, 16);
    }

    // Crumbled cliff stones & high-contrast lip highlights
    g.fillStyle(0x2d514b, 0.9);
    g.fillTriangle(left - 18, groundY, left + 2, groundY, left - 2, groundY + 26);
    g.fillTriangle(
      right - 2,
      groundY,
      right + 18,
      groundY,
      right + 2,
      groundY + 26,
    );
    g.lineStyle(3, 0xd9f6c6, 0.88);
    g.lineBetween(left - 24, groundY + 1, left, groundY + 1);
    g.lineBetween(right, groundY + 1, right + 24, groundY + 1);
  }

  for (const lx of [left - 15, right + 15]) {
    const sway = reduced ? 0 : Math.sin(time * 2.8 + lx) * 1.8;
    g.lineStyle(2.2, room === 4 ? 0xb89c62 : 0x5c8c77, 0.92);
    g.lineBetween(lx, groundY, lx, groundY - 22);
    g.lineBetween(lx, groundY - 22, lx + sway, groundY - 17);
    g.fillStyle(room === 4 ? 0xffe4a0 : 0xffe6a3, 0.26);
    g.fillCircle(lx + sway, groundY - 15, 13);
    g.fillStyle(0xfff3c4, 0.95);
    g.fillCircle(lx + sway, groundY - 15, 3.6);
  }
}

/** Ornate botanical gateway arch with counter-rotating rune rings. */
export function drawPortal(
  g: G,
  px: number,
  groundY: number,
  ready: boolean,
  time: number,
  reduced: boolean,
) {
  const pulse = reduced ? 0 : Math.sin(time * 2.5) * 4;
  // Stepped threshold
  g.fillStyle(0x284d46, 0.9);
  g.fillRoundedRect(px - 46, groundY - 6, 92, 6, 3);
  g.lineStyle(6, ready ? 0x5c967e : 0x365249, 0.92);
  g.beginPath();
  g.moveTo(px - 36, groundY);
  g.lineTo(px - 36, groundY - 78);
  g.arc(px, groundY - 78, 36, Math.PI, Math.PI * 2);
  g.lineTo(px + 36, groundY);
  g.strokePath();
  g.lineStyle(1.4, ready ? 0xe9f2c7 : 0x628075, 0.72);
  g.beginPath();
  g.moveTo(px - 30, groundY - 4);
  g.lineTo(px - 30, groundY - 78);
  g.arc(px, groundY - 78, 30, Math.PI, Math.PI * 2);
  g.lineTo(px + 30, groundY - 4);
  g.strokePath();

  if (ready) {
    g.fillStyle(0x98f2cf, 0.16);
    g.fillEllipse(px, groundY - 56, 56 + pulse, 104);
    g.fillStyle(0xfff5d1, 0.18);
    g.fillEllipse(px, groundY - 58, 34, 72);
    g.lineStyle(1.8, 0xf2e4ad, 0.85);
    g.strokeCircle(px, groundY - 68, 22 + pulse * 0.4);
    // Orbiting rune ticks
    for (let n = 0; n < 6; n++) {
      const a = (n * Math.PI) / 3 + (reduced ? 0 : time * 1.2);
      g.fillStyle(0xfff5cf, 0.9);
      g.fillCircle(
        px + Math.cos(a) * (24 + pulse * 0.4),
        groundY - 68 + Math.sin(a) * (24 + pulse * 0.4),
        1.8,
      );
    }
    g.fillStyle(0xf8e7ae, 0.28);
    g.fillEllipse(px, groundY - 2, 88, 11);
  }
}

/** Floating diamond memory lantern with soft resonance ripples. */
export function drawMemory(
  g: G,
  mx: number,
  my: number,
  time: number,
  reduced: boolean,
) {
  const bob = reduced ? 0 : Math.sin(time * 2.4 + mx) * 3;
  const cy = my - 54 + bob;
  g.fillStyle(0xf2e7b1, 0.14);
  g.fillCircle(mx, cy, 18);
  g.lineStyle(1.2, 0xe8f0c0, 0.45);
  g.strokeCircle(mx, cy, 15 + (reduced ? 0 : Math.sin(time * 3) * 1.5));
  g.fillStyle(0xe8e2a6, 0.88);
  g.fillPoints(
    [
      { x: mx, y: cy - 11 },
      { x: mx + 8, y: cy },
      { x: mx, y: cy + 8 },
      { x: mx - 8, y: cy },
    ],
    true,
  );
  g.fillStyle(0xffffff, 0.75);
  g.fillCircle(mx - 1, cy - 2, 2);
}

/** Iridescent glass dew bead pickup. */
export function drawBead(
  g: G,
  bx: number,
  by: number,
  time: number,
  reduced: boolean,
) {
  const bob = reduced ? 0 : Math.sin(time * 2 + bx) * 4;
  const y = by + bob;
  g.fillStyle(0xc8f3e3, 0.05);
  g.fillCircle(bx, y, 10);
  g.lineStyle(0.9, 0xd2f6ed, 0.72);
  g.beginPath();
  g.arc(bx, y, 4.8, -0.8, 3.5);
  g.strokePath();
  g.fillStyle(0xb1e6df, 0.42);
  g.fillCircle(bx, y, 3.8);
  g.fillStyle(0xfff8d7, 0.94);
  g.fillCircle(bx - 1, y - 1.8, 1.3);
  if (!reduced && Math.sin(time * 1.7 + bx * 0.03) > 0.94) {
    g.lineStyle(0.8, 0xe7f7db, 0.78);
    g.lineBetween(bx - 6, y, bx + 6, y);
    g.lineBetween(bx, y - 6, bx, y + 6);
  }
}

/** Multi-petal bouncy dew-bud blossom sitting in a mossy calyx. */
export function drawSpringPad(
  g: G,
  sx: number,
  sy: number,
  bounce: number,
  time: number,
  reduced: boolean,
) {
  const pulse = reduced ? 0 : Math.sin(time * 4 + sx) * 3;
  const py = sy - 7 - bounce * 10 + pulse * 0.4;
  // Moss calyx base
  g.fillStyle(0x2f5e4d, 0.92);
  g.fillEllipse(sx, sy - 2, 48, 11);
  g.fillStyle(0x9be8cf, 0.16 + bounce * 0.24);
  g.fillEllipse(sx, sy - 4, 58, 20);
  // Side cupping petals + bright upward bud
  g.fillStyle(0x7ac7a4, 0.85);
  g.fillEllipse(sx - 13, py + 2, 16, 8);
  g.fillEllipse(sx + 13, py + 2, 16, 8);
  g.lineStyle(2, 0xcff8e2, 0.9);
  g.strokeEllipse(sx, py, 36 + bounce * 10, 12);
  g.fillStyle(0xf8eaab, 0.92);
  g.fillTriangle(sx, py - 17, sx - 8, py - 3, sx + 8, py - 3);
  g.fillStyle(0xffffff, 0.8);
  g.fillCircle(sx, py - 8, 2.2);
}

/** Faceted explosive dew-crystal cluster anchored on carved stone base. */
export function drawCombatProp(
  g: G,
  cx: number,
  cy: number,
  time: number,
  reduced: boolean,
) {
  const pulse = reduced ? 0 : Math.sin(time * 3.5 + cx) * 3;
  g.fillStyle(0x285648, 0.94);
  g.fillRoundedRect(cx - 16, cy - 11, 32, 11, 4);
  g.fillStyle(0x9ff4d2, 0.18);
  g.fillCircle(cx, cy - 30, 28 + pulse);
  // Central & side crystal shards
  g.fillStyle(0x7ed4b4, 0.75);
  g.fillTriangle(cx - 13, cy - 12, cx - 18, cy - 34, cx - 5, cy - 28);
  g.fillTriangle(cx + 13, cy - 12, cx + 18, cy - 34, cx + 5, cy - 28);
  g.fillStyle(0xbcf7df, 0.92);
  g.fillTriangle(cx, cy - 55 - pulse * 0.5, cx - 11, cy - 26, cx + 11, cy - 26);
  g.fillTriangle(cx, cy - 8, cx - 11, cy - 26, cx + 11, cy - 26);
  // Glowing internal fracture + danger halo
  g.lineStyle(1.4, 0xfff5cb, 0.9);
  g.lineBetween(cx, cy - 48, cx - 3, cy - 28);
  g.lineBetween(cx - 3, cy - 28, cx + 4, cy - 15);
  g.lineStyle(1.6, 0xfff0b2, 0.85);
  g.strokeCircle(cx, cy - 28, 15);
}
