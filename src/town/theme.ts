type C = CanvasRenderingContext2D;

const TAU = Math.PI * 2;

function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function oval(
  c: C,
  x: number,
  y: number,
  rx: number,
  ry: number,
  color: string | CanvasGradient,
  angle = 0,
) {
  c.beginPath();
  c.ellipse(x, y, Math.max(0.2, rx), Math.max(0.2, ry), angle, 0, TAU);
  c.fillStyle = color;
  c.fill();
}

export function paintTownSky(c: C, w = 1280, h = 720): void {
  const sky = c.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, "#1c2745");
  sky.addColorStop(0.28, "#354566");
  sky.addColorStop(0.56, "#7e676c");
  sky.addColorStop(0.8, "#d4986d");
  sky.addColorStop(1, "#f2c68c");
  c.fillStyle = sky;
  c.fillRect(0, 0, w, h);

  // Soft morning sun halo toward the west-northwest horizon
  const sunX = w * 0.28;
  const sunY = h * 0.56;
  const sunGlow = c.createRadialGradient(sunX, sunY, 10, sunX, sunY, 340);
  sunGlow.addColorStop(0, "rgba(255, 240, 206, 0.92)");
  sunGlow.addColorStop(0.24, "rgba(249, 202, 138, 0.52)");
  sunGlow.addColorStop(0.65, "rgba(222, 146, 104, 0.16)");
  sunGlow.addColorStop(1, "rgba(222, 146, 104, 0)");
  c.fillStyle = sunGlow;
  c.fillRect(sunX - 340, sunY - 340, 680, 680);

  oval(c, sunX, sunY, 36, 36, "rgba(255, 248, 224, 0.88)");

  // Faint upper sky archipelago silhouette (Sivi northern clouds)
  c.save();
  c.fillStyle = "rgba(86, 104, 142, 0.24)";
  c.beginPath();
  c.moveTo(w * 0.12, h * 0.22);
  c.quadraticCurveTo(w * 0.19, h * 0.18, w * 0.25, h * 0.22);
  c.lineTo(w * 0.21, h * 0.26);
  c.lineTo(w * 0.15, h * 0.25);
  c.closePath();
  c.fill();
  c.restore();

  // Soft high clouds catching warm peach sunlight
  const rand = rng(4109);
  for (let i = 0; i < 11; i++) {
    const cx = rand() * w;
    const cy = h * 0.14 + rand() * (h * 0.34);
    const rw = 80 + rand() * 140;
    const rh = 14 + rand() * 18;
    const g = c.createLinearGradient(cx, cy - rh, cx, cy + rh);
    g.addColorStop(0, "rgba(255, 232, 202, 0.24)");
    g.addColorStop(1, "rgba(170, 128, 134, 0.05)");
    oval(c, cx, cy, rw, rh, g, -0.05);
  }

  // Far slate-blue mountain ridge
  c.beginPath();
  c.moveTo(0, h);
  c.lineTo(0, h * 0.64);
  for (let x = 0; x <= w; x += 64) {
    const ridge =
      h * 0.6 +
      Math.sin(x * 0.0042 + 0.5) * 34 +
      Math.cos(x * 0.011) * 16 +
      Math.sin(x * 0.023) * 6;
    c.lineTo(x, ridge);
  }
  c.lineTo(w, h);
  c.closePath();
  const farMt = c.createLinearGradient(0, h * 0.54, 0, h);
  farMt.addColorStop(0, "#4c546e");
  farMt.addColorStop(1, "#2f3445");
  c.fillStyle = farMt;
  c.fill();

  // Warm valley morning mist band
  const mist = c.createLinearGradient(0, h * 0.62, 0, h * 0.88);
  mist.addColorStop(0, "rgba(248, 202, 152, 0)");
  mist.addColorStop(0.5, "rgba(246, 198, 146, 0.24)");
  mist.addColorStop(1, "rgba(240, 184, 134, 0.05)");
  c.fillStyle = mist;
  c.fillRect(0, h * 0.62, w, h * 0.26);
}

export function paintTownMidground(c: C, w = 1400, h = 460): void {
  c.clearRect(0, 0, w, h);
  const rand = rng(7813);

  // Rolling autumn foothills with warm russet hue
  c.beginPath();
  c.moveTo(0, h);
  c.lineTo(0, h * 0.44);
  for (let x = 0; x <= w; x += 40) {
    const y =
      h * 0.44 +
      Math.sin(x * 0.005) * 28 +
      Math.cos(x * 0.013) * 12;
    c.lineTo(x, y);
  }
  c.lineTo(w, h);
  c.closePath();
  const hillGrad = c.createLinearGradient(0, h * 0.36, 0, h);
  hillGrad.addColorStop(0, "#3a404e");
  hillGrad.addColorStop(0.55, "#2b303a");
  hillGrad.addColorStop(1, "#1e222b");
  c.fillStyle = hillGrad;
  c.fill();

  // Distant gable roofs and smoking chimneys of Sivi outskirts
  for (let x = 40; x < w - 60; x += 95 + rand() * 70) {
    const baseY = h * 0.56 + Math.sin(x * 0.005) * 20;
    const bw = 46 + rand() * 34;
    const bh = 36 + rand() * 28;
    c.fillStyle = "#222733";
    c.fillRect(x, baseY, bw, bh + 45);
    c.beginPath();
    c.moveTo(x - 6, baseY + 2);
    c.lineTo(x + bw * 0.5, baseY - 20);
    c.lineTo(x + bw + 6, baseY + 2);
    c.closePath();
    c.fillStyle = "#483333";
    c.fill();
    // Warm lit tiny cottage windows
    if (rand() > 0.3) {
      c.fillStyle = "rgba(255, 206, 128, 0.52)";
      c.fillRect(x + bw * 0.28, baseY + 12, 6, 8);
      c.fillRect(x + bw * 0.62, baseY + 12, 6, 8);
    }
    // Thin drifting chimney smoke
    if (rand() > 0.45) {
      c.fillStyle = "#262b38";
      c.fillRect(x + bw * 0.72, baseY - 26, 6, 16);
      for (let s = 0; s < 4; s++) {
        oval(
          c,
          x + bw * 0.75 + s * 6,
          baseY - 34 - s * 11,
          5 + s * 2.5,
          3.5 + s * 1.4,
          "rgba(245, 224, 206, 0.14)",
        );
      }
    }
  }

  // Crimson & amber mountain maple treeline silhouettes
  for (let x = 15; x < w; x += 34 + rand() * 22) {
    const ty = h * 0.62 + rand() * 38;
    const tr = 18 + rand() * 22;
    const tone =
      rand() > 0.55
        ? "#8b3a2e"
        : rand() > 0.35
          ? "#a94d32"
          : "#3c4b47";
    c.fillStyle = "#242126";
    c.fillRect(x - 2, ty, 4, 48);
    oval(c, x, ty - 4, tr, tr * 0.78, tone, (rand() - 0.5) * 0.3);
    oval(
      c,
      x + tr * 0.3,
      ty + 2,
      tr * 0.62,
      tr * 0.5,
      "rgba(232, 138, 78, 0.25)",
    );
  }
}

export function paintSewerBackdrop(c: C, w = 1280, h = 420): void {
  const bg = c.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, "#0b1118");
  bg.addColorStop(0.55, "#151f29");
  bg.addColorStop(1, "#0d161d");
  c.fillStyle = bg;
  c.fillRect(0, 0, w, h);

  // Repeating vaulted masonry stone bays
  const bayW = 160;
  for (let bx = 0; bx < w; bx += bayW) {
    c.strokeStyle = "rgba(86, 108, 124, 0.24)";
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(bx + 8, h);
    c.lineTo(bx + 8, 110);
    c.arc(bx + bayW * 0.5, 110, bayW * 0.5 - 8, Math.PI, 0);
    c.lineTo(bx + bayW - 8, h);
    c.stroke();

    // Iron wall sconce & warm torch glow every 2 bays
    if ((bx / bayW) % 2 === 0) {
      const tx = bx + bayW * 0.5;
      const ty = 138;
      const glow = c.createRadialGradient(tx, ty, 2, tx, ty, 96);
      glow.addColorStop(0, "rgba(255, 206, 128, 0.36)");
      glow.addColorStop(0.45, "rgba(218, 128, 62, 0.12)");
      glow.addColorStop(1, "rgba(218, 128, 62, 0)");
      c.fillStyle = glow;
      c.fillRect(tx - 96, ty - 96, 192, 192);
      oval(c, tx, ty, 4, 7, "#ffd28a");
    }
  }

  // Masonry joints
  c.strokeStyle = "rgba(5, 10, 14, 0.45)";
  c.lineWidth = 1.5;
  for (let row = 0; row < 10; row++) {
    const y = 38 * row + 24;
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(w, y);
    c.stroke();
    const offset = (row % 2) * 36;
    for (let x = offset; x < w; x += 72) {
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x, y + 38);
      c.stroke();
    }
  }
}
