import { DollHitController } from "@kisara-lab/action-a";
import { isMajorOrLegionElite } from "./content/elites.ts";
import { HIT_PROFILES } from "./content/hits.ts";
import {
  juggleCorpse,
  stepCorpse,
  stepCorpseCollisionsWith,
  type CorpseCollisionHit,
} from "./ai/corpse.ts";
import { stepElfStrike } from "./ai/elf-legion.ts";
import { stepRiftScoutStrike } from "./ai/rift-scouts.ts";
import {
  ensureRiftWitchAegis,
  isRiftWitch,
  resolveRiftWitchAegisHit,
  stepRiftWitchStrike,
} from "./ai/rift-witch.ts";
import {
  FROST_IMPACT_STAGGER,
  isFrostWarden,
  stepFrostWardenStrike,
} from "./ai/frost-warden.ts";
import {
  CHIME_CRASH_PARRY_STAGGER,
  CHIME_HOVER_HEIGHT,
  crashChimeSylph,
  isChimeSylph,
  stepChimeSylphStrike,
} from "./ai/chime-sylph.ts";
import {
  isPrismWeaver,
  overheatPrismWeaver,
  PRISM_HOVER_HEIGHT,
  PRISM_PARRY_STAGGER,
  stepPrismWeaverStrike,
  stepPrismWindupAim,
  tryPrismCloseBlink,
} from "./ai/prism-weaver.ts";
import { stepOutlandStrike } from "./ai/outland-vanguard.ts";
import {
  computeBallisticLead,
  eliteWindupDuration,
  emitEliteWindupEvents,
  resetEliteCombatState,
  stepLotusWindupAim,
  stepThunderStrike,
  tryElitePoiseEscape,
  tryLotusCloseEscape,
  tryStartEliteWindup,
} from "./ai/elites.ts";
import { coordinateCreatures } from "./ai/squad.ts";
import {
  clamp,
  creatureTuning,
  roamMax,
  roamMin,
  SHOVE_RATE,
  type CreatureEvent,
  type CreaturePhase,
  type Enemy,
  type HurtResult,
  type PlayerView,
} from "./ai/types.ts";

export * from "./ai/types.ts";
export { juggleCorpse, type CorpseCollisionHit };
export { coordinateCreatures };

/** Fast-flying defeated corpses knock into and damage living enemies once per fling. */
export function stepCorpseCollisions(
  enemies: readonly Enemy[],
  time: number,
): CorpseCollisionHit[] {
  return stepCorpseCollisionsWith(enemies, time, hurtCreature);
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
  if (
    t.attackMode === "explode" &&
    e.phase === "windup" &&
    e.fuseAt !== undefined
  )
    return;
  e.liftVy = -t.liftSpeed;
  e.liftOffset = Math.min(0, e.liftOffset ?? 0);
  e.phase = "recover";
  e.warn = 0;
  e.token = false;
}

/** `push` is how far the blow shoves the creature, in pixels.
 *  `armorBreak` marks a heavy or skill hit that can crack thorn shells or super-armor. */
export function hurtCreature(
  e: Enemy,
  time: number,
  direction: number,
  push = 12,
  armorBreak = false,
  events?: CreatureEvent[],
): HurtResult {
  if (e.hp <= 0) return "dead";
  if (isRiftWitch(e)) {
    const aegis = resolveRiftWitchAegisHit(
      e,
      time,
      direction,
      armorBreak,
      events,
    );
    if (aegis === "deflected") return "deflected";
  }
  // A thorn shell counter-presses aggressively after turning aside a frontal blow.
  if (e.elite === "thorn" && !armorBreak && direction === -e.dir) {
    e.hurtAt = time;
    e.blockedAt = time;
    e.counterUntil = time + 0.9;
    e.hitDirection = direction;
    e.shove = direction * 20;
    e.cool = Math.min(e.cool, time + 0.25);
    e.seenAt = time;
    return "blocked";
  }
  // An Elven Shieldbearer's tower shield blocks frontal light hits; heavy blows shatter it.
  if (
    e.elite === "elf-shield" &&
    time >= (e.elfShieldBrokenUntil ?? -999) &&
    direction === -e.dir
  ) {
    if (!armorBreak) {
      e.hurtAt = time;
      e.blockedAt = time;
      e.counterUntil = time + 0.85;
      e.hitDirection = direction;
      e.shove = direction * 14;
      e.cool = Math.min(e.cool, time + 0.28);
      e.seenAt = time;
      return "blocked";
    }
    e.elfShieldBrokenUntil = time + 1.8;
  }
  if (
    e.elite === "abyss-halberdier" &&
    !armorBreak &&
    e.phase !== "windup" &&
    e.phase !== "recover" &&
    direction === -e.dir
  ) {
    e.hurtAt = time;
    e.blockedAt = time;
    e.hitDirection = direction;
    e.shove = direction * 12;
    e.cool = Math.min(e.cool, time + 0.25);
    e.seenAt = time;
    return "blocked";
  }
  // Rift Swordsman's shadow-ward stance blocks frontal light hits and snaps into a counter-lunge.
  if (
    e.elite === "rift-sword" &&
    e.phase === "windup" &&
    e.riftSkill === "guard" &&
    direction === -e.dir
  ) {
    if (!armorBreak) {
      e.hurtAt = time;
      e.blockedAt = time;
      e.counterUntil = time + 0.85;
      e.hitDirection = direction;
      e.shove = direction * 10;
      e.riftGuardCounterPending = true;
      e.windupDur = Math.max(0.08, time - e.phaseAt + 0.08);
      e.seenAt = time;
      return "blocked";
    }
    e.riftGuardUntil = undefined;
    e.riftGuardCounterPending = false;
    e.riftSkill = undefined;
    e.windupDur = undefined;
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
  ensureRiftWitchAegis(e, time);
  const superArmor = !!(
    t.superArmorOnWindup &&
    e.phase === "windup" &&
    !armorBreak
  );
  const enchantArmor =
    !armorBreak &&
    e.elite === "elf-blade" &&
    e.phase === "windup" &&
    e.elfBladeSkill === "enchant";
  const poiseArmor =
    !armorBreak && e.elite === "knight" && time < (e.poiseArmorUntil ?? -999);
  const frostSlamArmor =
    !armorBreak &&
    isFrostWarden(e) &&
    e.phase === "windup" &&
    e.frostSkill === "slam";
  const resisted = superArmor || poiseArmor || enchantArmor || frostSlamArmor;
  const chantBroken =
    e.elite === "elf-chanter" &&
    e.phase === "windup" &&
    e.elfChantMode === "buff";
  if (chantBroken) e.elfChantInterruptedUntil = time + 1.15;
  const liveSporeFuse =
    t.attackMode === "explode" &&
    e.phase === "windup" &&
    e.fuseAt !== undefined;
  e.hp--;
  e.hurtAt = time;
  e.hitDirection = direction;
  e.seenAt = time;
  if (armorBreak) {
    e.poiseHits = 0;
    e.poiseArmorUntil = undefined;
    e.poiseEscape = false;
  } else if (
    e.hp > 0 &&
    !liveSporeFuse &&
    (e.elite === "thunder" ||
      e.elite === "lotus" ||
      e.elite === "gale" ||
      e.elite === "knight" ||
      e.elite === "elf-archer" ||
      e.elite === "elf-blade")
  ) {
    if (time - (e.poiseAt ?? -999) > 1.8) e.poiseHits = 0;
    e.poiseHits = (e.poiseHits ?? 0) + 1;
    e.poiseAt = time;
    if (e.poiseHits >= 3) {
      e.poiseHits = 0;
      if (e.elite === "knight") {
        e.poiseArmorUntil = time + 1.1;
        e.cool = Math.min(e.cool, time + 0.15);
      } else {
        e.poiseEscape = true;
        e.cool = Math.min(e.cool, time + 0.25);
      }
    }
  }
  if (liveSporeFuse && e.hp > 0) {
    // Keep the lit spore fuse ticking while knocking the swelling bomb into crowds.
    e.x = clamp(e.x + direction * 14, roamMin(e, t), roamMax(e, t));
    e.shove = direction * Math.max(36, push) * SHOVE_RATE;
  } else if (!resisted) {
    e.phase = e.poiseEscape ? "engage" : "recover";
    e.phaseAt = time;
    e.warn = 0;
    e.cool = Math.max(
      e.witchStaggerUntil ?? -999,
      e.frostStaggerUntil ?? -999,
      e.chimeCrashUntil ?? -999,
      e.prismStaggerUntil ?? -999,
      chantBroken
        ? time + 1.4
        : e.poiseEscape
          ? Math.min(e.cool, time + 0.25)
          : isMajorOrLegionElite(e.elite)
            ? time + 0.42
            : e.elite
              ? time + 0.52
              : time + 0.65,
    );
    e.token = false;
    resetEliteCombatState(e);
    e.x = clamp(e.x + direction * 12, roamMin(e, t), roamMax(e, t));
    // The rest of a heavy shove plays out over the next moments.
    e.shove =
      direction * Math.max(chantBroken ? 60 : 0, push - 12) * SHOVE_RATE;
    // Hit again in the air: held up for the next blow.
    if (e.liftVy !== undefined) e.liftVy = Math.min(e.liftVy, -250);
  }
  if (e.hp <= 0) {
    e.diedAt = time;
    e.miragePending = false;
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
  ensureRiftWitchAegis(e, time);
  e.hp = e.maxHp ?? t.baseHp;
  e.x = e.home;
  e.y = e.floor;
  e.phase = "patrol";
  e.phaseAt = time;
  e.hurtAt = -999;
  e.diedAt = -999;
  e.bound = 0;
  e.bindReadyAt = undefined;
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
  e.flankSide = e.sepPush = e.supportX = e.altOffset = undefined;
  e.thunderSlash = false;
  e.thunderChain = 0;
  e.thunderFromX = e.thunderToX = e.thunderSlashAt = undefined;
  e.thunderCooldown = e.thunderSide = undefined;
  e.lotusShotCount = 0;
  e.lotusMode = undefined;
  e.lotusLastMode = undefined;
  e.lotusStaggerUntil = undefined;
  e.lotusAimX = e.lotusAimY = e.lotusMineCooldown = e.lotusSide = undefined;
  e.vx = e.vy = 0;
  e.knightSkill = undefined;
  e.knightSnareCooldown = e.knightSnareX = undefined;
  e.knightFollowup = false;
  e.flankHoldUntil = e.poiseHits = e.poiseAt = e.poiseArmorUntil = undefined;
  e.poiseEscape = false;
  e.counterUntil = e.windupDur = undefined;
  e.elfShieldBrokenUntil = e.elfChantCooldown = e.elfBuffUntil = undefined;
  e.elfEnchantUntil = e.elfEnchantCooldown = e.elfFormationX = undefined;
  e.elfEnchant = e.elfLastEnchant = undefined;
  e.elfArcherShotCount = 0;
  e.elfHealedOnce = e.elfHasAllies = false;
  e.riftCooldown = e.riftStaggerUntil = e.riftLastSkill = undefined;
  e.riftFromX = e.riftToX = undefined;
  e.witchStep = 0;
  e.witchSpell = e.witchLastSpell = undefined;
  e.witchTargetX = e.witchTargetY = undefined;
  e.witchAegisCharges = 2;
  e.witchAegisCooldownUntil =
    e.witchAegisDeflectAt =
    e.witchAegisDeflectSide =
    e.witchAegisShatterAt =
    e.witchStaggerUntil =
    e.witchCastReleaseAt =
      undefined;
  e.frostSkill = e.frostLastSkill = undefined;
  e.frostPillarCooldown =
    e.frostStaggerUntil =
    e.frostTargetX =
    e.frostStepCount =
      undefined;
  e.chimeSkill = e.chimeLastSkill = undefined;
  e.chimeStepCount =
    e.chimeBellCooldown =
    e.chimeDiveFromX =
    e.chimeDiveFromY =
    e.chimeDiveToX =
    e.chimeCrashUntil =
    e.chimeResonanceCount =
    e.chimeResonanceAt =
      undefined;
  e.chimeUpdraftEmitted = false;
  e.prismSkill = e.prismLastSkill = undefined;
  e.prismStepCount =
    e.prismMirrorCooldown =
    e.prismBlinkCooldown =
    e.prismStaggerUntil =
    e.prismTargetX =
    e.prismTargetY =
    e.prismBlinkFromX =
    e.prismBlinkAt =
      undefined;
  resetEliteCombatState(e);
}

/** Drive a creature down: one in the air is thrown at the ground and
 *  rebounds; one on the ground is popped up. */
export function slamCreature(e: Enemy) {
  if (e.hp <= 0) return;
  const t = creatureTuning(e);
  if (t.superArmorOnWindup && e.phase === "windup") return;
  if (
    t.attackMode === "explode" &&
    e.phase === "windup" &&
    e.fuseAt !== undefined
  )
    return;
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

/** Its blow was parried: thrown back and off balance, unhurt. */
export function staggerCreature(e: Enemy, time: number, direction: number) {
  if (e.hp <= 0) return;
  const parriedThunder =
    e.elite === "thunder" && (e.thunderSlash || (e.thunderChain ?? 0) > 0);
  const parriedKnight = e.elite === "knight";
  const parriedElfShield = e.elite === "elf-shield";
  const parriedElfBlade = e.elite === "elf-blade";
  const parriedRiftSword = e.elite === "rift-sword";
  const parriedRiftSaber = e.elite === "rift-saber";
  if (isChimeSylph(e)) {
    crashChimeSylph(e, time, CHIME_CRASH_PARRY_STAGGER, direction);
    return;
  }
  if (isPrismWeaver(e)) {
    overheatPrismWeaver(e, time, PRISM_PARRY_STAGGER, direction);
    return;
  }
  const parriedFrostWarden = isFrostWarden(e);
  if (parriedElfShield) e.elfShieldBrokenUntil = time + 2.2;
  if (parriedKnight) e.knightStaggerUntil = time + 1.8;
  if (parriedRiftSword) e.riftStaggerUntil = time + 1.9;
  if (parriedRiftSaber) e.riftStaggerUntil = time + 2.0;
  if (parriedFrostWarden) e.frostStaggerUntil = time + FROST_IMPACT_STAGGER;
  e.hurtAt = time;
  e.hitDirection = direction;
  e.phase = "recover";
  e.phaseAt = time;
  e.warn = 0;
  e.cool =
    time +
    (parriedKnight
      ? 2.1
      : parriedThunder ||
          parriedElfShield ||
          parriedElfBlade ||
          parriedRiftSaber
        ? 2.0
        : parriedRiftSword || parriedFrostWarden
          ? 1.9
          : 1.4);
  e.token = false;
  resetEliteCombatState(e);
  e.seenAt = time;
  e.shove =
    direction *
    (parriedKnight
      ? 120
      : parriedThunder ||
          parriedElfShield ||
          parriedElfBlade ||
          parriedRiftSword ||
          parriedRiftSaber ||
          parriedFrostWarden
        ? 115
        : 90) *
    SHOVE_RATE;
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
  if (e.hp <= 0) {
    e.miragePending = false;
    if (e.corpse) stepCorpse(e, time, dt);
    return false;
  }
  if (e.miragePending) {
    e.miragePending = false;
    events?.push({ kind: "mirage-split", enemy: e, x: e.x, y: e.y });
  }
  const t = creatureTuning(e);
  ensureRiftWitchAegis(e, time);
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
    e.phase = "engage";
    e.phaseAt = time;
    e.seenAt = time;
    e.warn = 0;
    e.token = false;
    resetEliteCombatState(e);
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
  const elfBuff = time < (e.elfBuffUntil ?? -999);
  const frostBuff =
    e.elite === "elf-blade" &&
    e.elfEnchant === "frost" &&
    time < (e.elfEnchantUntil ?? -999);
  const haste = (elfBuff ? 1.18 : 1) * (frostBuff ? 1.15 : 1);
  const before = e.x;
  const beforeY = e.y;
  let hit = false;
  const enter = (phase: CreaturePhase) => {
    e.phase = phase;
    e.phaseAt = time;
    e.inRangeAt = undefined;
  };
  const move = (direction: number, speed: number) => {
    e.x = clamp(e.x + direction * speed * haste * dt, lo, hi);
  };
  const age = time - e.phaseAt;
  if (e.phase === "windup") {
    stepLotusWindupAim(e, age, toward, player);
    stepPrismWindupAim(e, age, toward, player);
    e.warn = Math.max(0, eliteWindupDuration(e, t.windup) - age);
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
      if (!emitEliteWindupEvents(e, t, time, lo, hi, player, events, enter)) {
        if (t.attackMode === "ranged") {
          const speed = t.projectileSpeed ?? 390;
          const sx = e.x + e.attackDir * 24;
          const sy = e.y - 34;
          const leadX = computeBallisticLead(
            sx,
            player.x,
            player.vx,
            speed,
            0.55,
            110,
          );
          const tx = player.x + leadX - sx;
          const tyLimit = player.onGround === false ? 200 : 140;
          const ty = clamp(player.y - 34 - sy, -tyLimit, tyLimit);
          const len = Math.max(1, Math.hypot(tx, ty));
          const vx = (tx / len) * speed;
          const vy = (ty / len) * speed;
          events?.push({ kind: "projectile", enemy: e, x: sx, y: sy, vx, vy });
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
      }
      if (e.elite === "venom") {
        events?.push({ kind: "venom", enemy: e, x: e.x, y: e.floor });
      }
    }
  } else if (e.phase === "strike") {
    const elfStrike = stepElfStrike(
      e,
      t,
      time,
      age,
      lo,
      hi,
      aware,
      low,
      player,
      move,
      enter,
      events,
    );
    const riftStrike = !elfStrike.handled
      ? stepRiftScoutStrike(
          e,
          t,
          time,
          dt,
          age,
          lo,
          hi,
          low,
          player,
          move,
          enter,
          events,
        )
      : { handled: false, hit: false };
    const witchStrike =
      !elfStrike.handled && !riftStrike.handled
        ? stepRiftWitchStrike(e, t, time, age, low, enter)
        : { handled: false, hit: false };
    const frostStrike =
      !elfStrike.handled && !riftStrike.handled && !witchStrike.handled
        ? stepFrostWardenStrike(
            e,
            t,
            time,
            age,
            lo,
            hi,
            low,
            player,
            move,
            enter,
          )
        : { handled: false, hit: false };
    const chimeStrike =
      !elfStrike.handled &&
      !riftStrike.handled &&
      !witchStrike.handled &&
      !frostStrike.handled
        ? stepChimeSylphStrike(
            e,
            t,
            time,
            age,
            lo,
            hi,
            low,
            player,
            enter,
            events,
          )
        : { handled: false, hit: false };
    const prismStrike =
      !elfStrike.handled &&
      !riftStrike.handled &&
      !witchStrike.handled &&
      !frostStrike.handled &&
      !chimeStrike.handled
        ? stepPrismWeaverStrike(e, t, time, age, low, enter)
        : { handled: false, hit: false };
    const outlandStrike =
      !elfStrike.handled &&
      !riftStrike.handled &&
      !witchStrike.handled &&
      !frostStrike.handled &&
      !chimeStrike.handled &&
      !prismStrike.handled
        ? stepOutlandStrike(e, t, time, age, lo, hi, low, player, move, enter)
        : { handled: false, hit: false };
    if (elfStrike.handled) {
      hit = elfStrike.hit;
    } else if (riftStrike.handled) {
      hit = riftStrike.hit;
    } else if (witchStrike.handled) {
      hit = witchStrike.hit;
    } else if (frostStrike.handled) {
      hit = frostStrike.hit;
    } else if (chimeStrike.handled) {
      hit = chimeStrike.hit;
    } else if (prismStrike.handled) {
      hit = prismStrike.hit;
    } else if (outlandStrike.handled) {
      hit = outlandStrike.hit;
    } else if (e.thunderSlash) {
      hit = stepThunderStrike(
        e,
        t,
        time,
        age,
        lo,
        hi,
        aware,
        low,
        distance,
        player,
        enter,
        events,
      );
    } else {
      const knightSnare = e.elite === "knight" && e.knightSkill === "snare";
      const knightCleave = e.elite === "knight" && e.knightSkill === "cleave";
      move(e.attackDir, knightSnare ? 40 : knightCleave ? 320 : t.strikeSpeed);
      const meleeBox =
        !knightSnare &&
        (t.attackMode === "melee" ||
          t.attackMode === "lunge" ||
          t.attackMode === "slam");
      if (
        meleeBox &&
        !e.attackHit &&
        Math.abs(player.x - e.x) <
          (knightCleave ? 135 : t.attackMode === "slam" ? 56 : 47) &&
        Math.abs(player.y - e.y) < (knightCleave ? 76 : 67)
      ) {
        hit = true;
        e.attackHit = true;
      }
      if (age >= (knightSnare ? 0.16 : t.strikeTime)) {
        e.cool =
          time +
          (knightSnare
            ? player.snared
              ? 0.12
              : 0.35
            : t.cooldown * (low ? t.lowCooldown : 1));
        e.knightLastSkill = knightSnare ? "snare" : "cleave";
        e.knightSkill = undefined;
        e.token = false;
        const postAway = player.x < e.x ? 1 : -1;
        const postRoom = postAway < 0 ? e.x - lo : hi - e.x;
        if (
          t.attackMode === "lunge" &&
          t.hop &&
          distance < 140 &&
          postRoom > 45 &&
          time - (e.hopAt ?? -Infinity) > t.hop.cooldown
        ) {
          e.hopDir = postAway;
          enter("hop");
        } else {
          enter("recover");
        }
      }
    }
  } else if (e.phase === "recover") {
    if (age >= t.recover) enter(aware ? "engage" : "return");
  } else if (e.phase === "alert") {
    e.dir = toward;
    if (age >= t.alert) {
      enter("engage");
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
      e.flankSide = undefined;
      e.flankHoldUntil = undefined;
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
    e.dir = toward;
    const scared = time - (e.scareAt ?? -Infinity) < t.scare;
    const waiting = e.token === false;
    let near = t.band[0],
      far = t.band[1];
    if (isRiftWitch(e)) {
      near = 175;
      far = 380;
    }
    if (low && !t.flying && t.attackMode === "melee") {
      near += 40;
      far += 40;
    }
    if (waiting && t.attackMode === "melee") {
      near += 45;
      far += 60;
    }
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
      tryElitePoiseEscape(
        e,
        t,
        time,
        lo,
        hi,
        toward,
        away,
        room,
        player,
        enter,
        events,
      )
    ) {
      return false;
    }
    if (
      tryLotusCloseEscape(
        e,
        t,
        time,
        lo,
        hi,
        distance,
        toward,
        away,
        room,
        player,
        enter,
        events,
      )
    ) {
      return false;
    }
    if (tryPrismCloseBlink(e, time, lo, hi, distance, toward, enter)) {
      return false;
    }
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
      !(e.elite === "warden" && e.supportX !== undefined) &&
      (dodge ||
        (waiting && age > 1) ||
        room < 30 ||
        (e.flankSide !== undefined && e.flankSide === -toward) ||
        (t.attackMode === "ranged" && distance < 125 && room < 35)) &&
      time - (e.passAt ?? -Infinity) > t.pass.cooldown &&
      Math.abs(clamp(player.x + toward * t.pass.offset, lo, hi) - e.x) > 70
    ) {
      e.dodgeAt = undefined;
      e.passTo = clamp(player.x + toward * t.pass.offset, lo, hi);
      enter("pass");
    } else {
      let cornered = false;
      const overheadWait =
        !t.flying &&
        Math.abs(player.y - e.y) >= t.strikeHeight &&
        !(e.elite === "warden" && e.supportX !== undefined) &&
        e.elite !== "lotus" &&
        e.elite !== "elf-archer";
      if (e.elite === "warden" && e.supportX !== undefined) {
        const diff = e.supportX - e.x;
        if (Math.abs(diff) > 24) move(diff < 0 ? -1 : 1, t.chase * 0.95);
      } else if (e.elfFormationX !== undefined && !overheadWait) {
        const diff = e.elfFormationX - e.x;
        if (Math.abs(diff) > 26) move(diff < 0 ? -1 : 1, t.chase);
      } else if (e.elite === "thunder" && e.thunderSide !== undefined) {
        const targetFlank = clamp(player.x + e.thunderSide * 210, lo, hi);
        const diff = targetFlank - e.x;
        if (Math.abs(diff) > 28) move(diff < 0 ? -1 : 1, t.chase * 0.95);
      } else if (e.elite === "lotus" && e.lotusSide !== undefined) {
        const targetFlank = clamp(player.x + e.lotusSide * 310, lo, hi);
        const diff = targetFlank - e.x;
        if (Math.abs(diff) > 30) move(diff < 0 ? -1 : 1, t.chase * 0.95);
      } else if (overheadWait) {
        // Player is perched overhead on a platform: step out to a clean ambush lane instead of jittering underfoot.
        const ambushSide = e.x < player.x ? -1 : 1;
        const ambushX = clamp(player.x + ambushSide * 120, lo, hi);
        const diff = ambushX - e.x;
        if (Math.abs(diff) > 18) move(diff < 0 ? -1 : 1, t.walk * 1.45);
      } else if (scared || dodge || distance < near - 8) {
        move(away, t.retreat);
        cornered = Math.abs(e.x - before) < 1e-6;
      } else if (distance > far + 8)
        move(
          toward,
          t.chase *
            (e.elite === "knight" && player.snared
              ? 1.35
              : e.knightFollowup
                ? 1.25
                : 1),
        );
      else if (waiting) move(toward, t.walk * 1.2);
      if (e.sepPush && Math.abs(e.sepPush) > 10) {
        move(Math.sign(e.sepPush), Math.min(85, Math.abs(e.sepPush)));
      }
      const supporting = e.elite === "warden" && e.supportX !== undefined;
      const knightRange =
        e.elite === "knight"
          ? player.snared
            ? 260
            : !e.knightFollowup && time >= (e.knightSnareCooldown ?? -999)
              ? 340
              : e.knightFollowup
                ? 240
                : 195
          : e.elite === "elf-shield"
            ? 210
            : e.elite === "elf-archer"
              ? 460
              : e.elite === "elf-chanter"
                ? 480
                : e.elite === "elf-blade" ||
                    e.elite === "rift-sword" ||
                    e.elite === "rift-saber"
                  ? 340
                  : e.elite === "rift-witch"
                    ? 440
                    : isChimeSylph(e)
                      ? 430
                      : isPrismWeaver(e)
                        ? 490
                        : isFrostWarden(e)
                          ? 265
                          : t.strikeRange;
      const inRange =
        distance < (supporting ? Math.min(t.strikeRange, 95) : knightRange) &&
        Math.abs(player.y - e.y) < t.strikeHeight;
      if (!inRange) e.inRangeAt = undefined;
      else e.inRangeAt ??= time;
      const patience = t.patience * (low ? t.lowPatience : 1);
      const opening =
        !player.attacking ||
        cornered ||
        time - (e.inRangeAt ?? time) > patience;
      const stagger = t.flying ? (e.slot ?? 0) * 0.15 : 0;
      if (
        inRange &&
        opening &&
        !scared &&
        e.go !== false &&
        time > e.cool + stagger
      ) {
        if (
          !tryStartEliteWindup(
            e,
            time,
            lo,
            hi,
            distance,
            toward,
            player,
            enter,
            events,
          )
        ) {
          if (t.attackMode === "lunge" && t.blinkDistance) {
            e.blinkFromX = e.x;
            e.blinkAt = time;
            const behindX = clamp(player.x + toward * t.blinkDistance, lo, hi);
            const frontX = clamp(player.x - toward * t.blinkDistance, lo, hi);
            e.x =
              Math.abs(behindX - player.x) < 75 &&
              Math.abs(frontX - player.x) > Math.abs(behindX - player.x)
                ? frontX
                : behindX;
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
  }
  e.gait += Math.abs(e.x - before) / 40;
  const phaseAge = time - e.phaseAt;
  e.stackY =
    (e.stackY ?? 0) +
    ((e.slot ?? 0) * t.stack - (e.stackY ?? 0)) * (1 - Math.exp(-dt * 5));
  if (
    t.flying &&
    !isRiftWitch(e) &&
    !isChimeSylph(e) &&
    !isPrismWeaver(e) &&
    (t.kind === "moth" || t.kind === "spore")
  ) {
    const maxAlt = t.kind === "moth" ? 105 : 95;
    const rate = t.kind === "moth" ? 4 : 2.8;
    const targetAlt = aware
      ? clamp(e.floor - player.y - t.hover, -12, maxAlt)
      : 0;
    e.altOffset =
      (e.altOffset ?? 0) +
      (targetAlt - (e.altOffset ?? 0)) * (1 - Math.exp(-dt * rate));
  }
  const chimeCrashed = isChimeSylph(e) && time < (e.chimeCrashUntil ?? -999);
  const float = chimeCrashed
    ? 0
    : t.flying
      ? (isChimeSylph(e)
          ? CHIME_HOVER_HEIGHT
          : isPrismWeaver(e)
            ? PRISM_HOVER_HEIGHT
            : e.elite === "elf-chanter"
              ? 62
              : isRiftWitch(e)
                ? 56
                : t.hover) +
        Math.sin(time * (isChimeSylph(e) ? 2.3 : 2) + e.home) *
          (isChimeSylph(e) ? 8 : isPrismWeaver(e) ? 6 : t.bob) +
        e.stackY +
        (e.altOffset ?? 0)
      : 0;
  const dive =
    !chimeCrashed && e.phase === "strike"
      ? Math.sin(Math.min(1, phaseAge / t.strikeTime) * Math.PI) *
        t.dive *
        (e.slot ? 1.35 : 1)
      : 0;
  const rise = chimeCrashed
    ? 0
    : e.phase === "strike" &&
        e.elite === "elf-blade" &&
        e.elfBladeSkill === "rising"
      ? Math.sin(Math.min(1, phaseAge / 0.36) * Math.PI) * 74
      : e.phase === "hop"
        ? Math.sin(Math.min(1, phaseAge / t.hop!.time) * Math.PI) *
          t.hop!.height
        : e.phase === "pass"
          ? Math.sin(Math.min(1, phaseAge / t.pass!.time) * Math.PI) *
            t.pass!.rise
          : 0;
  if (!(isChimeSylph(e) && e.phase === "strike" && e.chimeSkill === "dive")) {
    const scoutLift =
      e.elite === "rift-saber" && e.liftVy === undefined ? (e.liftOffset ?? 0) : 0;
    e.y = e.floor - float + dive - rise + scoutLift;
  }
  e.vx = dt > 1e-4 ? (e.x - before) / dt : 0;
  e.vy = dt > 1e-4 ? (e.y - beforeY) / dt : 0;
  return hit;
}
