export interface EnemyProjectile {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  born: number;
  life: number;
  reflected?: boolean;
  homing?: boolean;
  crescent?: boolean;
  pierce?: boolean;
  armorBreak?: boolean;
  lotus?: boolean;
  snipe?: boolean;
  elfArrow?: boolean;
  arcaneOrb?: boolean;
  elfBladeWave?: boolean;
  fireball?: boolean;
  chimeNote?: boolean;
  prismNeedle?: boolean;
  enchant?: "flame" | "frost" | "arcane";
  sourceId?: string;
  facing?: number;
  damage: number;
  color: number;
  hitIds?: string[];
}

export interface GroundWave {
  id: string;
  x: number;
  y: number;
  vx: number;
  radius: number;
  height: number;
  born: number;
  life: number;
  hitPlayer?: boolean;
  color?: number;
  knight?: boolean;
  frostWave?: boolean;
}

export interface VenomPool {
  id: string;
  x: number;
  y: number;
  radius: number;
  born: number;
  until: number;
  lastTick: number;
}

export interface ProjectileTarget {
  x: number;
  y: number;
  hp: number;
}

export function reflectProjectile(
  p: EnemyProjectile,
  now: number,
  bonusDamage = 0,
): EnemyProjectile {
  p.reflected = true;
  p.vx = -p.vx * (p.snipe ? 1.18 : 1.45);
  p.vy = -p.vy * 0.6;
  p.born = now;
  p.life = 2.4;
  p.damage = Math.max(p.snipe ? 3 : 2, p.damage + bonusDamage);
  if (p.arcaneOrb || p.fireball) p.armorBreak = true;
  p.color = p.lotus || p.arcaneOrb || p.fireball ? 0xfff3b0 : 0xfff0b2;
  p.hitIds = [];
  return p;
}

export function stepProjectiles(
  list: EnemyProjectile[],
  dt: number,
  now: number,
  bounds?: { left: number; right: number },
  targets?: readonly ProjectileTarget[],
  playerTarget?: { x: number; y: number },
) {
  for (let i = list.length - 1; i >= 0; i--) {
    const p = list[i];
    if (p.homing && p.reflected && targets?.length) {
      let nearest: ProjectileTarget | undefined;
      let bestDist = Infinity;
      for (const t of targets) {
        if (t.hp <= 0) continue;
        const d = Math.hypot(t.x - p.x, t.y - 30 - p.y);
        if (d < bestDist && d < 640) {
          bestDist = d;
          nearest = t;
        }
      }
      if (nearest) {
        const speed = Math.max(360, Math.hypot(p.vx, p.vy));
        const dx = nearest.x - p.x;
        const dy = nearest.y - 30 - p.y;
        const len = Math.max(1, Math.hypot(dx, dy));
        const tx = (dx / len) * speed;
        const ty = (dy / len) * speed;
        const turn = Math.min(1, dt * 8);
        p.vx += (tx - p.vx) * turn;
        p.vy += (ty - p.vy) * turn;
      }
    } else if (p.arcaneOrb && !p.reflected && playerTarget) {
      const speed = Math.max(220, Math.hypot(p.vx, p.vy));
      const dx = playerTarget.x - p.x;
      const dy = playerTarget.y - 28 - p.y;
      const len = Math.max(1, Math.hypot(dx, dy));
      if (len < 680) {
        const tx = (dx / len) * speed;
        const ty = (dy / len) * speed;
        const turn = Math.min(1, dt * 1.45);
        p.vx += (tx - p.vx) * turn;
        p.vy += (ty - p.vy) * turn;
      }
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    const outOfBounds = bounds && (p.x < bounds.left || p.x > bounds.right);
    if (now - p.born >= p.life || outOfBounds) {
      list.splice(i, 1);
    }
  }
}

export function stepGroundWaves(
  waves: GroundWave[],
  dt: number,
  now: number,
  bounds?: { left: number; right: number },
) {
  for (let i = waves.length - 1; i >= 0; i--) {
    const w = waves[i];
    w.x += w.vx * dt;
    const outOfBounds = bounds && (w.x < bounds.left || w.x > bounds.right);
    if (now - w.born >= w.life || outOfBounds) {
      waves.splice(i, 1);
    }
  }
}

export function stepVenomPools(pools: VenomPool[], now: number) {
  for (let i = pools.length - 1; i >= 0; i--) {
    if (now >= pools[i].until) pools.splice(i, 1);
  }
}

export function cleanseVenomPools(
  pools: VenomPool[],
  x: number,
  y: number,
  radius: number,
): number {
  let removed = 0;
  for (let i = pools.length - 1; i >= 0; i--) {
    const p = pools[i];
    if (Math.hypot(p.x - x, p.y - y) <= radius + p.radius * 0.5) {
      pools.splice(i, 1);
      removed++;
    }
  }
  return removed;
}
