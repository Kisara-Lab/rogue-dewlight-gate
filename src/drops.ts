export type DropKind = "dew-heart" | "sun-orb";

export interface CombatDrop {
  id: string;
  kind: DropKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  floor: number;
  born: number;
  life: number;
}

const GRAVITY = 1280;
let dropSerial = 0;

export function createDrop(
  kind: DropKind,
  x: number,
  y: number,
  floor: number,
  now: number,
  dir = 1,
): CombatDrop {
  return {
    id: `drop-${++dropSerial}`,
    kind,
    x,
    y: Math.min(y, floor - 6),
    vx: (dir || 1) * (55 + (dropSerial % 3) * 28),
    vy: -310 - (dropSerial % 2) * 45,
    floor,
    born: now,
    life: 16,
  };
}

export function stepDrops(
  drops: CombatDrop[],
  player: { x: number; y: number },
  dt: number,
  now: number,
): CombatDrop[] {
  const picked: CombatDrop[] = [];
  for (let i = drops.length - 1; i >= 0; i--) {
    const d = drops[i];
    if (now - d.born >= d.life) {
      drops.splice(i, 1);
      continue;
    }
    const tx = player.x;
    const ty = player.y - 28;
    const dist = Math.hypot(tx - d.x, ty - d.y);
    if (dist < 155) {
      const pull = Math.min(1, dt * (8 + (155 - dist) / 14));
      d.x += (tx - d.x) * pull;
      d.y += (ty - d.y) * pull;
      d.vx = 0;
      d.vy = 0;
    } else {
      d.vy += GRAVITY * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.y >= d.floor - 10) {
        d.y = d.floor - 10;
        if (d.vy > 80) {
          d.vy = -d.vy * 0.42;
          d.vx *= 0.65;
        } else {
          d.vy = 0;
          d.vx *= Math.exp(-dt * 9);
        }
      }
    }
    if (Math.hypot(tx - d.x, ty - d.y) < 34) {
      picked.push(d);
      drops.splice(i, 1);
    }
  }
  return picked;
}
