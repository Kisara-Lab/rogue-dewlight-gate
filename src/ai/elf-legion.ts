import type { CreatureTuning } from "../content/creatures.ts";
import {
  clamp,
  computeBallisticLead,
  type CreatureEvent,
  type CreaturePhase,
  type ElfEnchantKind,
  type Enemy,
  type PlayerView,
} from "./types.ts";

const ENCHANTS: readonly ElfEnchantKind[] = ["flame", "frost", "arcane"];

export function isElfLegion(e: Enemy): boolean {
  return (
    e.elite === "elf-shield" ||
    e.elite === "elf-archer" ||
    e.elite === "elf-chanter" ||
    e.elite === "elf-blade"
  );
}

/** Clear active windup/strike state for Elven Legion units without dropping persistent weapon enchantment. */
export function resetElfCombatState(e: Enemy) {
  e.elfBash = false;
  e.elfArcherMode = undefined;
  e.elfArcherBurst = 0;
  e.elfChantMode = undefined;
  e.elfBladeSkill = undefined;
  e.elfBladeChain = 0;
}

export function elfWindupDuration(e: Enemy): number | undefined {
  if (e.elite === "elf-shield" && e.elfBash) return 0.62;
  if (e.elite === "elf-archer") return e.elfArcherMode === "rain" ? 0.74 : 0.56;
  if (e.elite === "elf-chanter") return e.elfChantMode === "buff" ? 1.0 : 0.72;
  if (e.elite === "elf-blade") {
    if (e.elfBladeSkill === "enchant") return 0.68;
    if (e.elfBladeSkill === "rising") return 0.64;
    if (e.elfBladeSkill === "thrust")
      return (e.elfBladeChain ?? 0) === 0 ? 0.44 : 0.58;
  }
  return undefined;
}

function nextElfEnchant(e: Enemy): ElfEnchantKind {
  const pool = ENCHANTS.filter((el) => el !== e.elfLastEnchant);
  const idx =
    Math.abs(Math.floor(e.home + (e.elfEnchantCooldown ?? 0))) % pool.length;
  return pool[idx] ?? "flame";
}

/** Begin an Elven Legion signature windup skill when ready. */
export function tryStartElfWindup(
  e: Enemy,
  time: number,
  lo: number,
  hi: number,
  distance: number,
  toward: number,
  player: PlayerView,
  enter: (phase: CreaturePhase) => void,
  events?: CreatureEvent[],
): boolean {
  if (e.elite === "elf-shield") {
    e.attackDir = toward;
    e.dir = toward;
    e.elfBash = true;
    enter("windup");
    e.windupDur = 0.62;
    e.warn = 0.62;
    e.token = true;
    return true;
  }
  if (e.elite === "elf-archer") {
    const shots = e.elfArcherShotCount ?? 0;
    const highTarget = Math.abs(player.y - e.y) >= 70;
    const mode: "double" | "rain" =
      highTarget || shots % 2 === 1 ? "rain" : "double";
    const dur = mode === "rain" ? 0.74 : 0.56;
    e.elfArcherMode = mode;
    e.elfArcherBurst = mode === "double" ? 1 : 0;
    e.attackDir = toward;
    e.dir = toward;
    enter("windup");
    e.windupDur = dur;
    e.warn = dur;
    e.token = true;
    return true;
  }
  if (e.elite === "elf-chanter") {
    const canBuff = !!e.elfHasAllies && time >= (e.elfChantCooldown ?? -999);
    const mode: "buff" | "orbs" = canBuff ? "buff" : "orbs";
    const dur = mode === "buff" ? 1.0 : 0.72;
    e.elfChantMode = mode;
    e.attackDir = toward;
    e.dir = toward;
    enter("windup");
    e.windupDur = dur;
    e.warn = dur;
    e.token = true;
    events?.push({
      kind: "elf-chant-start",
      enemy: e,
      x: e.x,
      y: e.y - 36,
      mode,
    });
    return true;
  }
  if (e.elite === "elf-blade") {
    e.attackDir = toward;
    e.dir = toward;
    const enchanted = time < (e.elfEnchantUntil ?? -999);
    const needEnchant = !enchanted && time >= (e.elfEnchantCooldown ?? -999);
    if (needEnchant) {
      e.elfBladeSkill = "enchant";
      enter("windup");
      e.windupDur = 0.68;
      e.warn = 0.68;
      e.token = true;
      return true;
    }
    if (distance < 155) {
      e.elfBladeSkill = "rising";
      e.elfBladeChain = 1;
      enter("windup");
      e.windupDur = 0.64;
      e.warn = 0.64;
      e.token = true;
      return true;
    }
    e.elfBladeSkill = "thrust";
    e.elfBladeChain = 1;
    e.elfBladeStartX = e.x;
    enter("windup");
    e.windupDur = 0.58;
    e.warn = 0.58;
    e.token = true;
    return true;
  }
  return false;
}

/** Emit projectile, buff, or enchantment events as windup transitions into strike. */
export function emitElfWindupEvents(
  e: Enemy,
  time: number,
  lo: number,
  hi: number,
  player: PlayerView,
  events?: CreatureEvent[],
): boolean {
  if (e.elite === "elf-shield" && e.elfBash) {
    e.windupDur = undefined;
    events?.push({
      kind: "elf-shield-bash",
      enemy: e,
      x: e.x + e.attackDir * 28,
      y: e.floor,
      dir: e.attackDir,
    });
    return true;
  }
  if (e.elite === "elf-archer") {
    const mode = e.elfArcherMode ?? "double";
    const sx = e.x + e.attackDir * 24;
    const sy = e.y - 36;
    if (mode === "rain") {
      const lead = computeBallisticLead(
        e.x,
        player.x,
        player.vx,
        420,
        0.45,
        90,
      );
      const center = clamp(player.x + lead, lo + 20, hi - 20);
      events?.push({
        kind: "elf-arrow-rain",
        enemy: e,
        targets: [
          clamp(center - 95, lo + 20, hi - 20),
          center,
          clamp(center + 95, lo + 20, hi - 20),
        ],
        y: e.floor,
        radius: 42,
      });
    } else {
      const speed = 540;
      const leadX = computeBallisticLead(
        sx,
        player.x,
        player.vx,
        speed,
        0.6,
        110,
      );
      const tx = player.x + leadX - sx;
      const ty = clamp(player.y - 34 - sy, -200, 200);
      const len = Math.max(1, Math.hypot(tx, ty));
      events?.push({
        kind: "elf-arrow",
        enemy: e,
        x: sx,
        y: sy,
        vx: (tx / len) * speed,
        vy: (ty / len) * speed,
        rapid: false,
      });
    }
    e.elfArcherShotCount = (e.elfArcherShotCount ?? 0) + 1;
    e.windupDur = undefined;
    return true;
  }
  if (e.elite === "elf-chanter") {
    const mode = e.elfChantMode ?? "orbs";
    e.elfChantLastMode = mode;
    if (mode === "buff") {
      e.elfChantCooldown = time + 6.5;
      events?.push({ kind: "elf-chant-buff", enemy: e, allies: [] });
    } else {
      const speed = 260;
      const sx = e.x + e.attackDir * 20;
      const sy = e.y - 36;
      const tx = player.x - sx;
      const ty = clamp(player.y - 34 - sy, -200, 200);
      const len = Math.max(1, Math.hypot(tx, ty));
      const vx = (tx / len) * speed;
      const vy = (ty / len) * speed;
      for (const offset of [-0.24, 0.24]) {
        const cos = Math.cos(offset);
        const sin = Math.sin(offset);
        events?.push({
          kind: "elf-arcane-orb",
          enemy: e,
          x: sx,
          y: sy,
          vx: vx * cos - vy * sin,
          vy: vx * sin + vy * cos,
        });
      }
    }
    e.windupDur = undefined;
    return true;
  }
  if (e.elite === "elf-blade") {
    const activeEnchant =
      time < (e.elfEnchantUntil ?? -999) ? e.elfEnchant : undefined;
    if (e.elfBladeSkill === "enchant") {
      const next = nextElfEnchant(e);
      e.elfEnchant = next;
      e.elfLastEnchant = next;
      e.elfEnchantUntil = time + 8.0;
      e.elfEnchantCooldown = time + 9.5;
      e.windupDur = undefined;
      events?.push({
        kind: "elf-blade-enchant",
        enemy: e,
        enchant: next,
        x: e.x,
        y: e.y - 32,
      });
      return true;
    }
    if (e.elfBladeSkill === "thrust") {
      e.elfBladeStartX = e.x;
      if (activeEnchant === "arcane") {
        events?.push({
          kind: "elf-blade-wave",
          enemy: e,
          x: e.x + e.attackDir * 28,
          y: e.y - 32,
          vx: e.attackDir * 560,
          vy: 0,
          enchant: "arcane",
          ground: false,
        });
      }
      e.windupDur = undefined;
      return true;
    }
    if (e.elfBladeSkill === "rising") {
      e.windupDur = undefined;
      return true;
    }
  }
  return false;
}

/** Step Elven Legion strike behaviors cleanly per tick. */
export function stepElfStrike(
  e: Enemy,
  t: CreatureTuning,
  time: number,
  age: number,
  lo: number,
  hi: number,
  aware: boolean,
  low: boolean,
  player: PlayerView,
  move: (direction: number, speed: number) => void,
  enter: (phase: CreaturePhase) => void,
  events?: CreatureEvent[],
): { handled: boolean; hit: boolean } {
  let hit = false;
  if (e.elite === "elf-shield" && e.elfBash) {
    move(e.attackDir, 440);
    if (
      !e.attackHit &&
      Math.abs(player.x - e.x) < 60 &&
      Math.abs(player.y - e.y) < 68
    ) {
      hit = true;
      e.attackHit = true;
    }
    if (age >= 0.28) {
      e.elfBash = false;
      e.token = false;
      e.cool = time + 1.35 * (low ? 0.75 : 1);
      enter("recover");
    }
    return { handled: true, hit };
  }

  if (e.elite === "elf-archer") {
    if ((e.elfArcherBurst ?? 0) > 0 && age >= 0.18) {
      e.elfArcherBurst = 0;
      const sx = e.x + e.attackDir * 24;
      const sy = e.y - 36;
      const speed = 560;
      const leadX = computeBallisticLead(
        sx,
        player.x,
        player.vx,
        speed,
        0.65,
        115,
      );
      const tx = player.x + leadX - sx;
      const ty = clamp(player.y - 34 - sy, -200, 200);
      const len = Math.max(1, Math.hypot(tx, ty));
      events?.push({
        kind: "elf-arrow",
        enemy: e,
        x: sx,
        y: sy,
        vx: (tx / len) * speed,
        vy: (ty / len) * speed,
        rapid: true,
      });
    }
    if (age >= 0.3) {
      e.elfArcherMode = undefined;
      e.elfArcherBurst = 0;
      e.token = false;
      e.cool = time + t.cooldown * (low ? t.lowCooldown : 1);
      enter("recover");
    }
    return { handled: true, hit: false };
  }

  if (e.elite === "elf-chanter") {
    if (age >= 0.24) {
      e.cool =
        time + (e.elfChantMode === "buff" ? 1.45 : 1.15 * (low ? 0.8 : 1));
      e.elfChantMode = undefined;
      e.token = false;
      enter("recover");
    }
    return { handled: true, hit: false };
  }

  if (e.elite === "elf-blade") {
    const activeEnchant =
      time < (e.elfEnchantUntil ?? -999) ? e.elfEnchant : undefined;
    if (e.elfBladeSkill === "enchant") {
      if (age >= 0.18) {
        e.elfBladeSkill = undefined;
        e.token = false;
        e.cool = time + 0.24;
        enter("engage");
      }
      return { handled: true, hit: false };
    }
    if (e.elfBladeSkill === "thrust") {
      const frostMult = activeEnchant === "frost" ? 1.2 : 1;
      move(e.attackDir, 560 * frostMult);
      if (
        !e.attackHit &&
        Math.abs(player.x - e.x) < 56 &&
        Math.abs(player.y - e.y) < 68
      ) {
        hit = true;
        e.attackHit = true;
      }
      if (age >= 0.24) {
        if (activeEnchant === "flame") {
          events?.push({
            kind: "elf-flame-trail",
            enemy: e,
            x: ((e.elfBladeStartX ?? e.x) + e.x) * 0.5,
            y: e.floor,
            radius: 56,
          });
        } else if (activeEnchant === "frost") {
          events?.push({
            kind: "elf-frost-pulse",
            enemy: e,
            x: e.x,
            y: e.floor,
            radius: 76,
          });
        }
        if ((e.elfBladeChain ?? 0) > 0 && aware) {
          e.elfBladeChain = 0;
          const backToward = player.x < e.x ? -1 : 1;
          e.attackDir = backToward;
          e.dir = backToward;
          enter("windup");
          e.windupDur = 0.44;
          e.warn = 0.44;
          e.token = true;
        } else {
          e.elfBladeSkill = undefined;
          e.token = false;
          e.cool = time + 0.92 * (low ? 0.72 : 1);
          enter("recover");
        }
      }
      return { handled: true, hit };
    }
    if (e.elfBladeSkill === "rising") {
      move(e.attackDir, 260);
      if (
        !e.attackHit &&
        Math.abs(player.x - e.x) < 62 &&
        Math.abs(player.y - e.y) < 88
      ) {
        hit = true;
        e.attackHit = true;
      }
      if ((e.elfBladeChain ?? 0) > 0 && age >= 0.22) {
        e.elfBladeChain = 0;
        const enchant = activeEnchant ?? "arcane";
        if (activeEnchant === "flame") {
          events?.push({
            kind: "elf-flame-trail",
            enemy: e,
            x: clamp(e.x + e.attackDir * 48, lo, hi),
            y: e.floor,
            radius: 62,
          });
        } else if (activeEnchant === "frost") {
          events?.push({
            kind: "elf-frost-pulse",
            enemy: e,
            x: e.x,
            y: e.floor,
            radius: 86,
          });
        }
        events?.push({
          kind: "elf-blade-wave",
          enemy: e,
          x: clamp(e.x + e.attackDir * 30, lo, hi),
          y: e.floor,
          vx: e.attackDir * 410,
          vy: 0,
          enchant,
          ground: true,
        });
      }
      if (age >= 0.36) {
        e.elfBladeSkill = undefined;
        e.elfBladeChain = 0;
        e.token = false;
        e.cool = time + 1.0 * (low ? 0.72 : 1);
        enter("recover");
      }
      return { handled: true, hit };
    }
  }
  return { handled: false, hit: false };
}
