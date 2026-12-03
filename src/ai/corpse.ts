import { clamp, GRAVITY, type Enemy, type HurtResult } from "./types.ts";

export interface CorpseCollisionHit {
  corpse: Enemy;
  target: Enemy;
  result: HurtResult;
  direction: number;
}

/** Hit a body that has not come to rest yet: it is thrown again. Visual
 *  only. Returns false once the body has settled. */
export function juggleCorpse(
  e: Enemy,
  direction: number,
  power: number,
  slam = false,
) {
  const c = e.corpse;
  if (!c || c.restAt !== undefined) return false;
  const doll = c.doll.state;
  c.vx = direction * (240 + power * 2.2);
  c.vy = slam ? 720 : -(300 + power * 1.3);
  c.struck?.clear();
  if (!slam) e.y = Math.min(e.y, e.floor - 2);
  doll.phase = "air";
  doll.phaseAge = 0;
  doll.turnTotal = 0;
  doll.bounces = 0;
  doll.spin = direction * 17;
  return true;
}

/** Fast-flying defeated corpses knock into and damage living enemies once per fling. */
export function stepCorpseCollisionsWith(
  enemies: readonly Enemy[],
  time: number,
  hurt: (
    e: Enemy,
    time: number,
    direction: number,
    push?: number,
    armorBreak?: boolean,
  ) => HurtResult,
): CorpseCollisionHit[] {
  const hits: CorpseCollisionHit[] = [];
  for (const e of enemies) {
    if (e.dormant || e.hp > 0 || !e.corpse || e.corpse.restAt !== undefined)
      continue;
    if (Math.hypot(e.corpse.vx, e.corpse.vy) < 260) continue;
    for (const other of enemies) {
      if (
        other === e ||
        other.dormant ||
        other.hp <= 0 ||
        e.corpse.struck?.has(other.id)
      )
        continue;
      if (Math.abs(other.x - e.x) < 42 && Math.abs(other.y - e.y) < 52) {
        (e.corpse.struck ??= new Set()).add(other.id);
        const direction = Math.sign(e.corpse.vx) || 1;
        const result = hurt(other, time, direction, 58, false);
        e.corpse.vx *= 0.68;
        e.corpse.vy = Math.min(e.corpse.vy, -180);
        hits.push({ corpse: e, target: other, result, direction });
      }
    }
  }
  return hits;
}

export function stepCorpse(e: Enemy, time: number, dt: number) {
  const c = e.corpse!;
  if (c.restAt !== undefined) return;
  const min = e.edgeMin ?? e.minX,
    max = e.edgeMax ?? e.maxX;
  let remaining = Math.min(dt, 0.25);
  while (remaining > 1e-8) {
    const h = Math.min(1 / 120, remaining);
    remaining -= h;
    const grounded = e.y >= e.floor;
    c.doll.tick(h, grounded, c.vx);
    c.vx = c.doll.drag(c.vx, h, grounded);
    c.vy += GRAVITY * h;
    const x = e.x + c.vx * h;
    e.x = clamp(x, min, max);
    // The platform edge throws the body back; it never slides off.
    if (e.x !== x) c.vx = c.doll.wall(c.vx);
    e.y += c.vy * h;
    if (e.y >= e.floor && c.vy >= 0) {
      e.y = e.floor;
      c.vy = c.doll.land(c.vy);
    }
  }
  if (
    (c.doll.state.phase === "down" && Math.abs(c.vx) < 8) ||
    time - e.diedAt > 4
  )
    c.restAt = time;
}
