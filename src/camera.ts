/** Simulation-clock camera: pausing never advances framing or action breathing. */
export class JourneyCamera {
  x = 0;
  y = 0;
  zoom = 1;
  private clock = -1;
  private playerX = 0;
  private playerY = 0;
  private anchorY = 0;
  private lead = 0;
  private leadDir = 0;
  private turnOriginX = 0;
  private viewport = "";
  private focus: { x: number; y: number; born: number } | null = null;
  private peek = 0;
  private liftY = 0;
  private minYLimit = -120;
  awaken(x: number, y: number, clock: number) {
    this.focus = { x, y, born: clock };
  }
  reset() {
    this.clock = -1;
    this.anchorY = 0;
    this.focus = null;
    this.lead = 0;
    this.leadDir = 0;
    this.turnOriginX = 0;
    this.peek = 0;
    this.liftY = 0;
    this.minYLimit = -120;
  }
  update(
    p: {
      x: number;
      y: number;
      vx: number;
      vy: number;
      clock: number;
      onGround: boolean;
      groundY?: number;
      dashAt: number;
      attackAt: number;
      strikeAt?: number;
      arena?: { left: number; right: number; floor: number };
      encounter?: { left: number; right: number; floor: number };
      lookDown?: boolean;
      lookUp?: number;
      minY?: number;
    },
    width: number,
    height: number,
    baseZoom: number,
    worldWidth: number,
    floor: number,
    reduced: boolean,
    minX = 0,
  ) {
    const dt = Math.min(0.05, Math.max(0, p.clock - this.clock));
    const viewport = `${width}/${height}/${baseZoom}`;
    const snap =
      this.viewport !== viewport ||
      this.clock < 0 ||
      p.clock < this.clock ||
      Math.hypot(p.x - this.playerX, p.y - this.playerY) > 550;
    const ease = (rate: number) => 1 - Math.exp(-rate * dt);
    if (
      this.focus &&
      (p.clock < this.focus.born || Math.abs(p.x - this.focus.x) > 320)
    )
      this.focus = null;
    const age = this.focus ? p.clock - this.focus.born : -1;
    const ceremony =
      !reduced && age >= 0 && age < 3
        ? Math.min(1, age / 0.6) * Math.min(1, (3 - age) / 0.8)
        : 0;
    const targetZoom =
      baseZoom * (reduced ? 1 : ceremony > 0 ? 1 - ceremony * 0.065 : 1);
    this.zoom = snap
      ? targetZoom
      : this.zoom + (targetZoom - this.zoom) * ease(5);
    if (p.arena) {
      const arenaZoom = Math.min(
        baseZoom,
        width / (p.arena.right - p.arena.left + 240),
      );
      this.zoom = snap
        ? arenaZoom
        : this.zoom + (arenaZoom - this.zoom) * ease(5);
    } else if (p.encounter) {
      const encZoom = Math.min(
        baseZoom,
        width / (p.encounter.right - p.encounter.left + 160),
      );
      this.zoom = snap ? encZoom : this.zoom + (encZoom - this.zoom) * ease(5);
    }
    const w = width / this.zoom,
      h = height / this.zoom;
    if (snap) {
      this.leadDir = 0;
      this.turnOriginX = p.x;
      this.lead = 0;
      this.peek = 0;
      this.anchorY = p.groundY ?? p.y;
    } else if (Math.abs(p.vx) > 30) {
      const moveDir = Math.sign(p.vx);
      if (this.leadDir === 0 || moveDir === this.leadDir) {
        this.leadDir = moveDir;
        this.turnOriginX = p.x;
      } else if (Math.abs(p.x - this.turnOriginX) >= 70) {
        this.leadDir = moveDir;
        this.turnOriginX = p.x;
      }
    }
    const desiredLead = this.leadDir * Math.min(w * 0.085, 85);
    this.lead = snap ? 0 : this.lead + (desiredLead - this.lead) * ease(2.2);
    this.peek = snap
      ? 0
      : this.peek + ((p.lookDown ? 95 : 0) - this.peek) * ease(6);
    const targetLift = p.arena || p.encounter ? 0 : (p.lookUp ?? 0);
    const targetMinY = p.arena || p.encounter ? -120 : (p.minY ?? -120);
    this.liftY = snap
      ? targetLift
      : this.liftY + (targetLift - this.liftY) * ease(3.2);
    this.minYLimit = snap
      ? targetMinY
      : this.minYLimit + (targetMinY - this.minYLimit) * ease(4.5);
    let tx = p.x - w * 0.5 + this.lead;

    if (p.onGround && !snap) {
      const gY = p.groundY ?? p.y;
      const gScreen = gY - this.y;
      if (
        Math.abs(gY - this.anchorY) > 105 ||
        gScreen < h * 0.34 ||
        gScreen > h * 0.77
      )
        this.anchorY = gY;
    }

    let ty = this.anchorY - h * 0.64;
    if (p.onGround && !p.arena && !p.encounter) ty += this.peek;
    if (!p.arena && !p.encounter) ty -= this.liftY;

    const trueFall =
      !p.onGround &&
      !p.arena &&
      !p.encounter &&
      p.y > this.anchorY + 110 &&
      p.vy > 520;
    if (!p.onGround && !p.arena && !p.encounter) {
      const airUpper = h * 0.22,
        airLower = h * 0.78;
      if (trueFall) ty = Math.max(ty, p.y - h * 0.48);
      if (p.y - this.y < airUpper) ty = Math.min(ty, p.y - airUpper);
      if (p.y - this.y > airLower) ty = Math.max(ty, p.y - airLower);
    }
    if (this.focus && ceremony > 0) {
      tx += (this.focus.x - w * 0.5 - tx) * ceremony * 0.65;
      ty += (this.focus.y - h * 0.72 - ty) * ceremony;
    }
    if (p.arena) {
      tx = (p.arena.left + p.arena.right) / 2 - w / 2;
      ty = p.arena.floor - h * 0.66;
    } else if (p.encounter) {
      const minX = p.encounter.left - 80;
      const maxX = p.encounter.right + 80 - w;
      tx =
        minX >= maxX
          ? (p.encounter.left + p.encounter.right) / 2 - w / 2
          : Math.max(minX, Math.min(maxX, tx));
      ty = p.encounter.floor - h * 0.65;
    }
    this.x = snap ? tx : this.x + (tx - this.x) * ease(reduced ? 14 : 7);
    if (snap) {
      this.y = ty;
    } else {
      const vRate = reduced ? 14 : trueFall ? 5.5 : 3.2;
      let dy = (ty - this.y) * ease(vRate);
      if (!reduced && dt > 0) {
        const nextY = this.y + dy;
        const emergency = p.y - nextY < h * 0.14 || p.y - nextY > h * 0.84;
        if (!emergency) {
          const maxStep = (trueFall ? 760 : 420) * dt;
          dy = Math.max(-maxStep, Math.min(maxStep, dy));
        }
      }
      this.y += dy;
    }
    this.x = Math.max(minX, Math.min(Math.max(minX, worldWidth - w), this.x));
    this.y = Math.max(
      this.minYLimit,
      Math.min(Math.max(this.minYLimit, floor + 290 - h), this.y),
    );
    this.clock = p.clock;
    this.viewport = viewport;
    this.playerX = p.x;
    this.playerY = p.y;
    return this;
  }
}
