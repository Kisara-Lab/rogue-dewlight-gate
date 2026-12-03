import { DollHitController } from "@dewlight/action-a";
import {
  CREATURES,
  creatureKind,
  type CreatureTuning,
} from "./content/creatures.ts";
import { ELITES, type EliteKind } from "./content/elites.ts";
import { HIT_PROFILES, type HitKind } from "./content/hits.ts";

/** patrol: unaware, pacing at home. alert: just noticed the player.
 *  engage: fighting for position. windup, strike, recover: one attack.
 *  hop, pass: harmless repositioning. return: walking home. */
export type CreaturePhase =
  | "patrol"
  | "alert"
  | "engage"
  | "windup"
  | "strike"
  | "recover"
  | "hop"
  | "pass"
  | "return";
/** What a creature can know about the player. */
export interface PlayerView {
  x: number;
  y: number;
  hp?: number;
  /** A sword swing or skill is winding up or hitting right now. */
  attacking?: boolean;
  /** Instance of the skill being wound up, while it can still be read. */
  casting?: number;
}
/** A defeated creature's body, knocked away and left to settle; fast flings bowl living foes. */
export interface Corpse {
  doll: DollHitController<HitKind>;
  vx: number;
  vy: number;
  /** Where it was defeated; reduced motion keeps the body there. */
  x: number;
  y: number;
  /** Time the body came to rest; it fades from then on. */
  restAt?: number;
  /** Living enemies already bowled over during this fling. */
  struck?: Set<string>;
}
export interface Enemy {
  x: number;
  y: number;
  home: number;
  floor: number;
  type: number;
  hp: number;
  /** Hit points it was created with, for the health pips in the HUD layer. */
  maxHp?: number;
  dir: number;
  bound: number;
  warn: number;
  cool: number;
  id: string;
  guard?: string;
  phase: CreaturePhase;
  phaseAt: number;
  hurtAt: number;
  hitDirection?: number;
  diedAt: number;
  attackDir: number;
  attackHit: boolean;
  /** The stretch it paces while unaware. */
  minX: number;
  maxX: number;
  gait: number;
  liftVy?: number;
  liftOffset?: number;
  /** How far a knocked-out body may travel on its platform. */
  edgeMin?: number;
  edgeMax?: number;
  corpse?: Corpse;
  /** Remaining knock-back speed. */
  shove?: number;
  /** Slammed while airborne: bounces once on landing. */
  rebound?: boolean;
  /** When it last saw the player. */
  seenAt?: number;
  /** Since when the player has been inside its strike box. */
  inRangeAt?: number;
  /** Squad coordination: holds an attack slot / may begin its telegraph this
   *  frame. Undefined while nobody coordinates it. */
  token?: boolean;
  go?: boolean;
  /** Altitude slot among flying creatures sharing a fight. */
  slot?: number;
  /** Current height offset easing toward that slot. */
  stackY?: number;
  /** The last skill wind-up it noticed, and when it will act on it. */
  sawCast?: number;
  dodgeAt?: number;
  /** A companion just fell nearby. */
  scareAt?: number;
  mourned?: boolean;
  hopAt?: number;
  hopDir?: number;
  passAt?: number;
  passTo?: number;
  /** Ambient and wave creatures never award a collectible bead. */
  wild?: boolean;
  /** Ambient creatures return after a rest; authored shadows stay defeated. */
  ambient?: boolean;
  /** Elite modifier reusing the base rig. */
  elite?: EliteKind;
  eliteName?: string;
  /** A warden's light shield, spent on the next hit. */
  wardShield?: number;
  wardedBy?: string;
  wardAt?: number;
  /** Last time a thorn shell or light shield turned a blade aside. */
  blockedAt?: number;
  /** Last wound whose alarm this creature already passed on. */
  heardAt?: number;
  /** Held out of sight and fight until its encounter is entered. */
  dormant?: boolean;
  /** Encounter that wakes this creature. */
  arena?: string;
  /** Which wave of the encounter it belongs to. */
  wave?: number;
  /** Simulated time at which an ambient creature may come back. */
  respawnAt?: number;
  /** Stalker blink origin & timestamp for trail visuals. */
  blinkFromX?: number;
  blinkAt?: number;
  /** Spore self-destruct fuse start time & completion flag. */
  fuseAt?: number;
  exploded?: boolean;
  /** Mirage split tracking & parent link for summoned clones. */
  splitDone?: boolean;
  miragePending?: boolean;
  mirageOf?: string;
}

export type CreatureEvent =
  | {
      kind: "projectile";
      enemy: Enemy;
      x: number;
      y: number;
      vx: number;
      vy: number;
    }
  | { kind: "shockwave"; enemy: Enemy; x: number; y: number }
  | { kind: "explode"; enemy: Enemy; x: number; y: number; radius: number }
  | { kind: "venom"; enemy: Enemy; x: number; y: number }
  | { kind: "mirage-split"; enemy: Enemy; x: number; y: number };

export function creatureTuning(e: {
  type: number;
  elite?: EliteKind;
}): CreatureTuning {
  const base = CREATURES[creatureKind(e.type)];
  const spec = e.elite ? ELITES[e.elite] : undefined;
  if (!spec) return base;
  return {
    ...base,
    walk: base.walk * spec.speed,
    chase: base.chase * spec.speed,
    cooldown: base.cooldown * spec.cooldown,
    lowCooldown: base.lowCooldown * spec.cooldown,
  };
}
const clamp = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v));
/** Where the creature may go while fighting: its platform, within its leash
 *  (encounter waves roam across their entire sealed arena). */
function roamMin(e: Enemy, t: CreatureTuning) {
  const edge = (e.edgeMin ?? e.minX - 16) + 16;
  return e.arena ? edge : Math.max(e.home - t.leash, edge);
}
function roamMax(e: Enemy, t: CreatureTuning) {
  const edge = (e.edgeMax ?? e.maxX + 16) - 16;
  return e.arena ? edge : Math.min(e.home + t.leash, edge);
}
/** Repeatable 0..1 roll for one creature and one occasion. */
function roll(e: Enemy, occasion: number) {
  const v = Math.sin(e.home * 12.9898 + occasion * 78.233) * 43758.5453;
  return v - Math.floor(v);
}

export function liftCreature(e: Enemy) {
  if (e.corpse) {
    // A finishing launcher sends the body up instead of away.
    e.corpse.vy = -520;
    e.corpse.vx *= 0.35;
  }
  if (e.hp <= 0) return;
  const t = creatureTuning(e);
  if (t.superArmorOnWindup && e.phase === "windup") return;
  e.liftVy = -t.liftSpeed;
  e.liftOffset = Math.min(0, e.liftOffset ?? 0);
  e.phase = "recover";
  e.warn = 0;
  e.token = false;
}

export type HurtResult = "hit" | "blocked" | "dead";
/** `push` is how far the blow shoves the creature, in pixels.
 *  `armorBreak` marks a heavy or skill hit that can crack thorn shells or super-armor. */
export function hurtCreature(
  e: Enemy,
  time: number,
  direction: number,
  push = 12,
  armorBreak = false,
): HurtResult {
  if (e.hp <= 0) return "dead";
  // The thorn shell turns aside a normal blade from the side it is facing.
  if (e.elite === "thorn" && !armorBreak && direction === -e.dir) {
    e.hurtAt = time;
    e.blockedAt = time;
    e.hitDirection = direction;
    e.shove = direction * 20;
    e.seenAt = time;
    return "blocked";
  }
  // A warden's light shield absorbs one hit, then the link must rebuild.
  if ((e.wardShield ?? 0) > 0) {
    e.wardShield = 0;
    e.wardedBy = undefined;
    e.blockedAt = time;
    e.hurtAt = time;
    e.hitDirection = direction;
    e.shove = direction * 8;
    return "blocked";
  }
  const t = creatureTuning(e);
  const superArmor = !!(
    t.superArmorOnWindup &&
    e.phase === "windup" &&
    !armorBreak
  );
  e.hp--;
  e.hurtAt = time;
  e.hitDirection = direction;
  e.seenAt = time;
  if (!superArmor) {
    e.phase = "recover";
    e.phaseAt = time;
    e.warn = 0;
    e.cool = time + 0.65;
    e.token = false;
    e.x = clamp(e.x + direction * 12, roamMin(e, t), roamMax(e, t));
    // The rest of a heavy shove plays out over the next moments.
    e.shove = direction * Math.max(0, push - 12) * SHOVE_RATE;
    // Hit again in the air: held up for the next blow.
    if (e.liftVy !== undefined) e.liftVy = Math.min(e.liftVy, -250);
  }
  if (e.hp <= 0) {
    e.diedAt = time;
    e.liftVy = undefined;
    const doll = new DollHitController(HIT_PROFILES);
    doll.start(
      {
        kind: "defeat",
        sourceX: e.x - direction,
        sourceY: e.y,
        direction,
        instance: `${e.id}:defeat`,
      },
      true,
    );
    e.corpse = {
      doll,
      vx:
        doll.state.direction *
        doll.profile.horizontal *
        (1 + Math.max(0, push - 12) / 80),
      vy: -doll.profile.upward,
      x: e.x,
      y: e.y,
    };
    return "dead";
  }
  if (
    e.elite === "mirage" &&
    !e.mirageOf &&
    !e.splitDone &&
    e.hp <= Math.ceil((e.maxHp ?? t.baseHp + 1) / 2)
  ) {
    e.splitDone = true;
    e.miragePending = true;
  }
  return "hit";
}

/** Ambient creatures come back after a rest. Authored shadows never do. */
export function reviveCreature(e: Enemy, time: number) {
  const t = creatureTuning(e);
  e.hp = e.maxHp ?? t.baseHp;
  e.x = e.home;
  e.y = e.floor;
  e.phase = "patrol";
  e.phaseAt = time;
  e.hurtAt = -999;
  e.diedAt = -999;
  e.bound = 0;
  e.warn = 0;
  e.cool = 0;
  e.seenAt = undefined;
  e.inRangeAt = undefined;
  e.corpse = undefined;
  e.mourned = false;
  e.shove = 0;
  e.rebound = false;
  e.liftVy = undefined;
  e.liftOffset = undefined;
  e.stackY = undefined;
  e.slot = e.heardAt = undefined;
  e.wardShield = e.wardedBy = e.wardAt = undefined;
  e.blockedAt = undefined;
  e.token = e.go = undefined;
  e.respawnAt = undefined;
  e.blinkFromX = e.blinkAt = undefined;
  e.fuseAt = undefined;
  e.exploded = false;
  e.splitDone = false;
  e.miragePending = false;
}

/** Drive a creature down: one in the air is thrown at the ground and
 *  rebounds; one on the ground is popped up. */
export function slamCreature(e: Enemy) {
  if (e.hp <= 0) return;
  const t = creatureTuning(e);
  if (t.superArmorOnWindup && e.phase === "windup") return;
  if (e.liftVy !== undefined && (e.liftOffset ?? 0) < -12) {
    e.liftVy = 760;
    e.rebound = true;
  } else {
    e.liftVy = -240;
    e.liftOffset = Math.min(0, e.liftOffset ?? 0);
  }
  e.phase = "recover";
  e.warn = 0;
  e.token = false;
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

export interface CorpseCollisionHit {
  corpse: Enemy;
  target: Enemy;
  result: HurtResult;
  direction: number;
}

/** Fast-flying defeated corpses knock into and damage living enemies once per fling. */
export function stepCorpseCollisions(
  enemies: readonly Enemy[],
  time: number,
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
        const result = hurtCreature(other, time, direction, 58, false);
        e.corpse.vx *= 0.68;
        e.corpse.vy = Math.min(e.corpse.vy, -180);
        hits.push({ corpse: e, target: other, result, direction });
      }
    }
  }
  return hits;
}
/** Its blow was parried: thrown back and off balance, unhurt. */
export function staggerCreature(e: Enemy, time: number, direction: number) {
  if (e.hp <= 0) return;
  e.hurtAt = time;
  e.hitDirection = direction;
  e.phase = "recover";
  e.phaseAt = time;
  e.warn = 0;
  e.cool = time + 1.4;
  e.token = false;
  e.seenAt = time;
  e.shove = direction * 90 * SHOVE_RATE;
}
const GRAVITY = 1350;
/** A shove decays at this rate per second; its travel is speed / rate. */
const SHOVE_RATE = 10;
function stepCorpse(e: Enemy, time: number, dt: number) {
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

/** Seconds between two telegraphs of one squad, so each can be read. */
const WARN_GAP = 0.3;
/** Creatures this close to the player take part in the same fight. */
const FIGHT_RANGE = 520;
const FIGHT_HEIGHT = 220;
/** A companion's fall or wound carries this far through the garden. */
const ALERT_RANGE = 700;

/** Squad rules, once per step before the creatures act: only a few may
 *  attack at a time, telegraphs never overlap, and the rest keep their
 *  distance. Also spreads the word when one of them falls. */
export function coordinateCreatures(
  enemies: readonly Enemy[],
  time: number,
  player: PlayerView,
) {
  let holders = 0,
    lastWarn = -Infinity,
    fliers = 0;
  let waiting: Enemy | undefined,
    waitingScore = Infinity,
    ready: Enemy | undefined,
    readyDistance = Infinity,
    newest: Enemy | undefined;
  /** Word of a wound or a fall: nearby creatures stop waiting for their turn. */
  const rally = (at: Enemy, radius: number) => {
    for (const other of enemies) {
      if (
        other === at ||
        other.hp <= 0 ||
        other.dormant ||
        Math.abs(other.x - at.x) >= radius ||
        Math.abs(other.floor - at.floor) >= FIGHT_HEIGHT
      )
        continue;
      other.cool = Math.min(other.cool, time + 0.2);
      other.seenAt = time;
      if (other.phase === "patrol" || other.phase === "return") {
        other.dir = player.x < other.x ? -1 : 1;
        other.phase = "alert";
        other.phaseAt = time;
      }
    }
  };
  for (const e of enemies) {
    if (e.dormant) continue;
    if (e.hp <= 0) {
      if (e.corpse && !e.mourned) {
        e.mourned = true;
        rally(e, ALERT_RANGE);
      }
      continue;
    }
    if (e.hurtAt > -100 && e.heardAt !== e.hurtAt) {
      e.heardAt = e.hurtAt;
      rally(e, ALERT_RANGE * 0.75);
    }
    const tune = creatureTuning(e);
    const near =
      Math.abs(e.x - player.x) < FIGHT_RANGE &&
      Math.abs(e.floor - player.y) < FIGHT_HEIGHT;
    // Flyers in one fight fly at staggered heights, whatever they are doing.
    e.slot = tune.flying && near ? fliers++ : undefined;
    if (e.phase === "windup" || e.phase === "strike") {
      // An announced attack counts wherever the player has gone since.
      holders++;
      e.go = false;
      lastWarn = Math.max(
        lastWarn,
        e.phase === "windup" ? e.phaseAt : e.phaseAt - tune.windup,
      );
      if (e.phase === "windup" && (!newest || e.phaseAt > newest.phaseAt))
        newest = e;
      continue;
    }
    // A bound creature takes no turn and holds no slot.
    const fighting =
      near && e.bound <= time && (e.phase === "alert" || e.phase === "engage");
    if (!fighting) {
      if (e.phase === "patrol" || e.phase === "return")
        e.token = e.go = undefined;
      else e.token = e.go = false;
      continue;
    }
    e.go = false;
    const distance = Math.abs(e.x - player.x);
    if (e.token) {
      holders++;
      if (e.phase === "engage" && distance < readyDistance) {
        ready = e;
        readyDistance = distance;
      }
      continue;
    }
    e.token = false;
    if (e.phase !== "engage") continue;
    // The nearest goes first; the longer one has waited, the sooner its turn.
    const score = distance - (time - e.phaseAt) * 30;
    if (score < waitingScore) {
      waiting = e;
      waitingScore = score;
    }
  }
  // A player in trouble gets a breather; a healthy one faces a real squad.
  const slots = (player.hp ?? 5) <= 2 ? 3 : 4;
  if (holders > slots && newest) {
    // The limit just dropped with two already committed: the later telegraph
    // is called off before it can strike.
    newest.phase = "engage";
    newest.phaseAt = time;
    newest.warn = 0;
    newest.token = false;
    newest.cool = Math.max(newest.cool, time + 0.4);
    holders--;
  }
  if (waiting && holders < slots) {
    waiting.token = true;
    if (Math.abs(waiting.x - player.x) < readyDistance) ready = waiting;
  }
  if (ready && time - lastWarn >= WARN_GAP) ready.go = true;
}

/** One creature's turn. Returns true when its melee strike connects.
 *  Non-melee actions emit events into the optional `events` array.
 *  Simulated time only: menus, blur and hidden tabs freeze every stage. */
export function stepCreature(
  e: Enemy,
  time: number,
  dt: number,
  player: PlayerView,
  events?: CreatureEvent[],
) {
  if (e.dormant) return false;
  if (e.miragePending) {
    e.miragePending = false;
    events?.push({ kind: "mirage-split", enemy: e, x: e.x, y: e.y });
  }
  if (e.hp <= 0) {
    if (e.corpse) stepCorpse(e, time, dt);
    return false;
  }
  const t = creatureTuning(e);
  const lo = roamMin(e, t),
    hi = roamMax(e, t);
  if (e.shove) {
    e.x = clamp(e.x + e.shove * dt, lo, hi);
    e.shove *= Math.exp(-dt * SHOVE_RATE);
    if (Math.abs(e.shove) < 4) e.shove = 0;
  }
  if (e.liftVy !== undefined) {
    e.liftVy += 1000 * dt;
    e.liftOffset = (e.liftOffset ?? 0) + e.liftVy * dt;
    e.y = e.floor - t.hover + e.liftOffset;
    e.phase = "recover";
    e.phaseAt = time;
    e.warn = 0;
    e.cool = time + 0.65;
    if (e.liftOffset >= 0 && e.liftVy > 0 && e.rebound) {
      // Driven into the ground: it comes back up once.
      e.rebound = false;
      e.liftVy = -320;
      e.liftOffset = 0;
    } else if (e.liftOffset >= 0 && e.liftVy > 0) {
      e.liftVy = undefined;
      e.liftOffset = 0;
      e.y = e.floor - t.hover;
    }
    return false;
  }
  if (e.bound > time) {
    // Binding cancels the telegraph. Release cannot cause an unannounced strike.
    e.phase = "engage";
    e.phaseAt = time;
    e.seenAt = time;
    e.warn = 0;
    e.token = false;
    e.cool = Math.max(e.cool, time + 0.3);
    return false;
  }
  const dx = player.x - e.x,
    distance = Math.abs(dx),
    toward = dx < 0 ? -1 : 1;
  const sees =
    distance < t.sight && Math.abs(player.y - e.floor) < t.sightHeight;
  if (sees) e.seenAt = time;
  const aware = time - (e.seenAt ?? -Infinity) < t.memory;
  const low = e.hp <= 1;
  const before = e.x;
  let hit = false;
  const enter = (phase: CreaturePhase) => {
    e.phase = phase;
    e.phaseAt = time;
    // Waiting for an opening starts over with every change of plan.
    e.inRangeAt = undefined;
  };
  const move = (direction: number, speed: number) => {
    e.x = clamp(e.x + direction * speed * dt, lo, hi);
  };
  const age = time - e.phaseAt;
  if (e.phase === "windup") {
    e.warn = Math.max(0, t.windup - age);
    if (e.warn <= 0) {
      if (t.attackMode === "explode") {
        e.exploded = true;
        e.hp = 0;
        e.diedAt = time;
        e.token = false;
        events?.push({
          kind: "explode",
          enemy: e,
          x: e.x,
          y: e.y - 24,
          radius: t.explosionRadius ?? 138,
        });
        return false;
      }
      enter("strike");
      e.attackHit = false;
      if (t.attackMode === "ranged") {
        const speed = t.projectileSpeed ?? 390;
        const sx = e.x + e.attackDir * 24;
        const sy = e.y - 34;
        const tx = player.x - sx;
        const ty = clamp(player.y - 34 - sy, -140, 140);
        const len = Math.max(1, Math.hypot(tx, ty));
        const vx = (tx / len) * speed;
        const vy = (ty / len) * speed;
        events?.push({
          kind: "projectile",
          enemy: e,
          x: sx,
          y: sy,
          vx,
          vy,
        });
        if (e.home >= 24000) {
          const cos = Math.cos(0.16),
            sin = Math.sin(0.16);
          events?.push({
            kind: "projectile",
            enemy: e,
            x: sx,
            y: sy - 6,
            vx: vx * cos - vy * sin,
            vy: vx * sin + vy * cos,
          });
        }
      } else if (t.attackMode === "slam") {
        events?.push({ kind: "shockwave", enemy: e, x: e.x, y: e.floor });
      }
      if (e.elite === "venom") {
        events?.push({ kind: "venom", enemy: e, x: e.x, y: e.floor });
      }
    }
  } else if (e.phase === "strike") {
    move(e.attackDir, t.strikeSpeed);
    const meleeBox =
      t.attackMode === "melee" ||
      t.attackMode === "lunge" ||
      t.attackMode === "slam";
    if (
      meleeBox &&
      !e.attackHit &&
      Math.abs(player.x - e.x) < (t.attackMode === "slam" ? 56 : 47) &&
      Math.abs(player.y - e.y) < 67
    ) {
      hit = true;
      e.attackHit = true;
    }
    if (age >= t.strikeTime) {
      enter("recover");
      e.cool = time + t.cooldown * (low ? t.lowCooldown : 1);
      e.token = false;
    }
  } else if (e.phase === "recover") {
    if (age >= t.recover) enter(aware ? "engage" : "return");
  } else if (e.phase === "alert") {
    e.dir = toward;
    if (age >= t.alert) {
      enter("engage");
      // Sizing the player up: no attack in the first moments.
      e.cool = Math.max(e.cool, time + 0.25);
    }
  } else if (e.phase === "hop") {
    move(e.hopDir ?? -toward, t.hop!.speed);
    if (age >= t.hop!.time) {
      enter("engage");
      e.hopAt = time;
    }
  } else if (e.phase === "pass") {
    const remaining = (e.passTo ?? e.x) - e.x;
    e.dir = remaining < 0 ? -1 : 1;
    move(e.dir, t.pass!.speed);
    if (Math.abs(remaining) < 8 || age >= t.pass!.time) {
      enter("engage");
      e.passAt = time;
      e.dir = player.x < e.x ? -1 : 1;
    }
  } else if (e.phase === "patrol") {
    if (sees) {
      e.dir = toward;
      enter("alert");
    } else {
      e.x = clamp(e.x + e.dir * t.walk * dt, e.minX, e.maxX);
      if (e.x >= e.maxX || e.x <= e.minX) e.dir *= -1;
    }
  } else if (e.phase === "return") {
    const home = e.home - e.x;
    if (sees) enter("engage");
    else if (Math.abs(home) < 4) enter("patrol");
    else {
      e.dir = home < 0 ? -1 : 1;
      move(e.dir, t.walk * 1.4);
    }
  } else if (!aware) {
    enter("return");
  } else {
    // Engaged: face the player and fight for position.
    e.dir = toward;
    const scared = time - (e.scareAt ?? -Infinity) < t.scare;
    const waiting = e.token === false;
    let near = t.band[0],
      far = t.band[1];
    // Wounded walkers grow careful; everyone without a turn hangs back.
    if (low && !t.flying && t.attackMode === "melee") {
      near += 40;
      far += 40;
    }
    if (waiting && t.attackMode === "melee") {
      near += 45;
      far += 60;
    }
    // A skill being wound up can be read, after a moment and not every time.
    if (player.casting !== undefined && player.casting !== e.sawCast) {
      e.sawCast = player.casting;
      if (distance < t.dodgeRange && roll(e, player.casting) < t.dodge)
        e.dodgeAt = time + t.reaction;
    }
    if (e.dodgeAt !== undefined && time - e.dodgeAt > 0.4)
      e.dodgeAt = undefined;
    const dodge = e.dodgeAt !== undefined && time >= e.dodgeAt;
    const pressed = time - e.hurtAt < 0.9 && distance < near + 30;
    const away = -toward;
    const room = away < 0 ? e.x - lo : hi - e.x;
    if (
      t.hop &&
      (dodge || pressed) &&
      room > 40 &&
      time - (e.hopAt ?? -Infinity) > t.hop.cooldown
    ) {
      e.dodgeAt = undefined;
      e.hopDir = away;
      enter("hop");
    } else if (
      t.pass &&
      (dodge || (waiting && age > 1) || room < 30) &&
      time - (e.passAt ?? -Infinity) > t.pass.cooldown &&
      Math.abs(clamp(player.x + toward * t.pass.offset, lo, hi) - e.x) > 70
    ) {
      e.dodgeAt = undefined;
      e.passTo = clamp(player.x + toward * t.pass.offset, lo, hi);
      enter("pass");
    } else {
      let cornered = false;
      if (scared || dodge || distance < near) {
        move(away, t.retreat);
        // Nowhere left to back into: stand and fight.
        cornered = Math.abs(e.x - before) < 1e-6;
      } else if (distance > far) move(toward, t.chase);
      // Waiting for a slot is not permission to stand still: keep pressing.
      else if (waiting) move(toward, t.walk * 1.2);
      const inRange =
        distance < t.strikeRange && Math.abs(player.y - e.y) < t.strikeHeight;
      if (!inRange) e.inRangeAt = undefined;
      else e.inRangeAt ??= time;
      const patience = t.patience * (low ? t.lowPatience : 1);
      // Prefer a moment when the player is not mid-swing, but never wait forever.
      const opening =
        !player.attacking ||
        cornered ||
        time - (e.inRangeAt ?? time) > patience;
      // Two flyers sharing a flight stagger their dives by altitude slot.
      const stagger = t.flying ? (e.slot ?? 0) * 0.15 : 0;
      if (
        inRange &&
        opening &&
        !scared &&
        e.go !== false &&
        time > e.cool + stagger
      ) {
        if (t.attackMode === "lunge" && t.blinkDistance) {
          e.blinkFromX = e.x;
          e.blinkAt = time;
          // Blink to the far flank inside the legal roam bounds.
          e.x = clamp(player.x + toward * t.blinkDistance, lo, hi);
          const postToward = player.x < e.x ? -1 : 1;
          e.attackDir = postToward;
          e.dir = postToward;
        } else {
          e.attackDir = toward;
        }
        if (t.attackMode === "explode") {
          e.fuseAt = time;
        }
        enter("windup");
        e.warn = t.windup;
        e.token = true;
      }
    }
  }
  e.gait += Math.abs(e.x - before) / 40;
  const phaseAge = time - e.phaseAt;
  // Ease between altitude slots so the group never jumps.
  e.stackY =
    (e.stackY ?? 0) +
    ((e.slot ?? 0) * t.stack - (e.stackY ?? 0)) * (1 - Math.exp(-dt * 5));
  const float = t.flying
    ? t.hover + Math.sin(time * 2 + e.home) * t.bob + e.stackY
    : 0;
  // The moth's dive stays within the same readable vertical attack band.
  const dive =
    e.phase === "strike"
      ? Math.sin(Math.min(1, phaseAge / t.strikeTime) * Math.PI) *
        t.dive *
        (e.slot ? 1.35 : 1)
      : 0;
  const rise =
    e.phase === "hop"
      ? Math.sin(Math.min(1, phaseAge / t.hop!.time) * Math.PI) * t.hop!.height
      : e.phase === "pass"
        ? Math.sin(Math.min(1, phaseAge / t.pass!.time) * Math.PI) *
          t.pass!.rise
        : 0;
  e.y = e.floor - float + dive - rise;
  return hit;
}
