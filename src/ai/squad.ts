import { ELITES } from "../content/elites.ts";
import { isElfLegion } from "./elf-legion.ts";
import { resetEliteCombatState } from "./elites.ts";
import {
  clamp,
  creatureTuning,
  roamMax,
  roamMin,
  type Enemy,
  type PlayerView,
} from "./types.ts";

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
    fliers = 0,
    activeMelee = 0,
    activeRanged = 0;
  let waiting: Enemy | undefined,
    waitingScore = Infinity,
    ready: Enemy | undefined,
    readyScore = Infinity,
    newest: Enemy | undefined,
    coolingHolder: Enemy | undefined;
  const active: Enemy[] = [];
  const meleeFighters: Enemy[] = [];
  const wardens: Enemy[] = [];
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
      const ot = creatureTuning(other);
      if (at.hp <= 0 && ot.scare > 0 && Math.abs(other.x - at.x) < 220) {
        other.scareAt = time;
      }
      other.cool = Math.min(other.cool, time + 0.2);
      other.seenAt = time;
      if (other.phase === "patrol" || other.phase === "return") {
        other.dir = player.x < other.x ? -1 : 1;
        other.phase = "alert";
        other.phaseAt = time;
      }
    }
  };
  const candidates: {
    enemy: Enemy;
    tune: ReturnType<typeof creatureTuning>;
    canAct: boolean;
    distance: number;
    isRanged: boolean;
  }[] = [];

  for (const e of enemies) {
    if (e.dormant) continue;
    if (e.hp <= 0) {
      if (e.corpse && !e.mourned) {
        e.mourned = true;
        rally(e, ALERT_RANGE);
      }
      continue;
    }
    e.sepPush = 0;
    if (time >= (e.flankHoldUntil ?? -999)) {
      e.flankSide = undefined;
      e.flankHoldUntil = undefined;
    }
    e.supportX = undefined;
    e.thunderSide = undefined;
    e.lotusSide = undefined;
    e.elfFormationX = undefined;
    e.elfHasAllies = false;
    if (e.hurtAt > -100 && e.heardAt !== e.hurtAt) {
      e.heardAt = e.hurtAt;
      rally(e, ALERT_RANGE * 0.75);
    }
    const tune = creatureTuning(e);
    const isRanged =
      tune.attackMode === "ranged" ||
      e.elite === "lotus" ||
      e.elite === "elf-archer" ||
      e.elite === "elf-chanter" ||
      e.elite === "rift-witch";
    const refY = tune.flying ? e.y : e.floor;
    const heightLimit = Math.max(
      FIGHT_HEIGHT,
      tune.sightHeight ?? FIGHT_HEIGHT,
      tune.strikeHeight ?? FIGHT_HEIGHT,
    );
    const near =
      Math.abs(e.x - player.x) < FIGHT_RANGE &&
      Math.abs(refY - player.y) < heightLimit;
    if (near) {
      active.push(e);
      if (e.elite === "warden") wardens.push(e);
    }
    // Flyers in one fight fly at staggered heights, whatever they are doing.
    e.slot = tune.flying && near ? fliers++ : undefined;
    if (e.phase === "windup" || e.phase === "strike") {
      // An announced attack counts wherever the player has gone since.
      holders++;
      if (isRanged) activeRanged++;
      else if (tune.attackMode !== "explode") activeMelee++;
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
      if (e.phase === "patrol" || e.phase === "return") {
        e.token = e.go = undefined;
        e.flankSide = undefined;
        e.flankHoldUntil = undefined;
      } else {
        e.token = e.go = false;
      }
      continue;
    }
    if (
      !tune.flying &&
      e.elite !== "warden" &&
      (tune.attackMode === "melee" || tune.attackMode === "lunge")
    ) {
      meleeFighters.push(e);
    }
    e.go = false;
    const distance = Math.abs(e.x - player.x);
    const effectiveRange =
      e.elite === "knight" ||
      e.elite === "elf-blade" ||
      e.elite === "rift-sword" ||
      e.elite === "rift-saber"
        ? Math.max(tune.strikeRange, 340)
        : e.elite === "elf-shield"
          ? 210
          : e.elite === "elf-archer"
            ? 460
            : e.elite === "elf-chanter"
              ? 480
              : e.elite === "rift-witch"
                ? 440
                : e.elite === "chime-sylph"
                  ? 430
                  : e.elite === "prism-weaver"
                    ? 490
                    : e.elite === "frost-warden"
                      ? 265
                      : tune.strikeRange;
    const inRange =
      distance < effectiveRange && Math.abs(player.y - e.y) < tune.strikeHeight;
    const canAct = time >= e.cool && inRange;
    candidates.push({ enemy: e, tune, canAct, distance, isRanged });
  }

  for (const c of candidates) {
    const { enemy: e, canAct, distance, isRanged } = c;
    let actionScore = (canAct ? 0 : 1e6) + distance - (time - e.phaseAt) * 40;
    if (canAct) {
      if (e.elite === "knight" && player.snared) actionScore -= 400;
      else if (
        e.elite === "elf-chanter" &&
        e.elfHasAllies &&
        time >= (e.elfChantCooldown ?? -999)
      )
        actionScore -= 380;
      else if (
        (e.elite === "thorn" || e.elite === "elf-shield") &&
        time < (e.counterUntil ?? -999)
      )
        actionScore -= 320;
      if (isRanged && activeMelee >= 1 && activeRanged === 0)
        actionScore -= 260;
    }
    if (e.token) {
      holders++;
      if (e.phase === "engage") {
        if (actionScore < readyScore) {
          ready = e;
          readyScore = actionScore;
        }
        if (!canAct && (!coolingHolder || e.cool > coolingHolder.cool)) {
          coolingHolder = e;
        }
      }
      continue;
    }
    e.token = false;
    if (e.phase !== "engage") continue;
    // Ready attackers cut to the front; waiting enemies still escalate over time.
    const score = actionScore;
    if (score < waitingScore) {
      waiting = e;
      waitingScore = score;
    }
  }

  // Gentle pairwise horizontal separation so fighters never stack on the same pixel.
  for (let i = 0; i < active.length; i++) {
    for (let j = i + 1; j < active.length; j++) {
      const a = active[i],
        b = active[j];
      const ta = creatureTuning(a),
        tb = creatureTuning(b);
      if (ta.flying !== tb.flying || Math.abs(a.floor - b.floor) >= 80)
        continue;
      if (
        (a.elite === "warden" || b.elite === "warden") &&
        Math.abs(a.x - b.x) < 70
      )
        continue;
      const minSep = a.type === 3 || b.type === 3 ? 62 : 46;
      const gap = Math.abs(a.x - b.x);
      if (gap < minSep) {
        const pushDir =
          Math.abs(a.x - b.x) < 1e-3
            ? a.id < b.id
              ? -1
              : 1
            : a.x < b.x
              ? -1
              : 1;
        const strength = (1 - gap / minSep) * 85;
        a.sepPush = (a.sepPush ?? 0) + pushDir * strength;
        b.sepPush = (b.sepPush ?? 0) - pushDir * strength;
      }
    }
  }

  // If multiple ground melee fighters crowd one side, commit one flanker with hysteresis hold.
  if (meleeFighters.length >= 2) {
    const holdActive = meleeFighters.some(
      (m) => m.flankSide !== undefined && time < (m.flankHoldUntil ?? -999),
    );
    if (!holdActive) {
      const left = meleeFighters.filter((m) => m.x < player.x);
      const right = meleeFighters.filter((m) => m.x >= player.x);
      if (left.length >= 2 && right.length === 0) {
        const flanker =
          left.find((m) => m.phase === "engage" && !m.token) ?? left[1];
        flanker.flankSide = 1;
        flanker.flankHoldUntil = time + 0.85;
      } else if (right.length >= 2 && left.length === 0) {
        const flanker =
          right.find((m) => m.phase === "engage" && !m.token) ?? right[1];
        flanker.flankSide = -1;
        flanker.flankHoldUntil = time + 0.85;
      }
    }
  }

  // Wardens prioritize unshielded high-value / damaged allies and hold safe backline positions.
  const wardenRadius = ELITES.warden.auraRadius ?? 420;
  for (const w of wardens) {
    const wTune = creatureTuning(w);
    let bestAlly: Enemy | undefined,
      bestScore = Infinity;
    for (const ally of active) {
      if (
        ally === w ||
        ally.elite === "warden" ||
        Math.abs(ally.floor - w.floor) >= 170
      )
        continue;
      const d = Math.abs(ally.x - w.x);
      if (d > wardenRadius) continue;
      const roleBias =
        ally.elite === "knight" ||
        ally.elite === "thunder" ||
        ally.elite === "lotus"
          ? -160
          : ally.type === 3
            ? -100
            : 0;
      const shieldBias = (ally.wardShield ?? 0) === 0 ? -220 : 0;
      const injuredBias = ally.hp < (ally.maxHp ?? 3) ? -90 : 0;
      const score = roleBias + shieldBias + injuredBias + d * 0.5;
      if (score < bestScore) {
        bestAlly = ally;
        bestScore = score;
      }
    }
    if (bestAlly) {
      const away = bestAlly.x >= player.x ? 1 : -1;
      let targetX = bestAlly.x + away * 135;
      if (Math.abs(w.x - player.x) < 115) {
        const fleeSide = w.x >= player.x ? 1 : -1;
        targetX =
          player.x + fleeSide * Math.max(190, Math.abs(targetX - player.x));
      }
      w.supportX = clamp(targetX, roamMin(w, wTune), roamMax(w, wTune));
    }
  }

  // Paired thunder assassins split onto opposite draw flanks and stagger by 0.56s.
  const thunders = active.filter(
    (e) => e.elite === "thunder" && e.bound <= time,
  );
  if (thunders.length >= 2) {
    const sorted = [...thunders].sort((a, b) => a.x - b.x);
    sorted[0].thunderSide = -1;
    for (let k = 1; k < sorted.length; k++) sorted[k].thunderSide = 1;
    for (const leader of thunders) {
      const leaderActive =
        (leader.phase === "windup" && leader.thunderSlash) ||
        (leader.thunderSlash && time - (leader.thunderSlashAt ?? -999) < 0.56);
      if (!leaderActive) continue;
      const anchor =
        leader.phase === "windup"
          ? leader.phaseAt
          : (leader.thunderSlashAt ?? time);
      for (const peer of thunders) {
        if (peer === leader || peer.thunderSlash) continue;
        peer.cool = Math.max(peer.cool, anchor + 0.56);
      }
    }
  }

  // Paired Crimson Lotus archers split to opposite long-range flanks & stagger volleys by 0.55s.
  const lotuses = active.filter((e) => e.elite === "lotus" && e.bound <= time);
  if (lotuses.length >= 2) {
    const sorted = [...lotuses].sort((a, b) => a.x - b.x);
    sorted[0].lotusSide = -1;
    for (let k = 1; k < sorted.length; k++) sorted[k].lotusSide = 1;
    for (const leader of lotuses) {
      if (leader.phase !== "windup") continue;
      for (const peer of lotuses) {
        if (peer === leader || peer.phase === "windup") continue;
        peer.cool = Math.max(peer.cool, leader.phaseAt + 0.55);
      }
    }
  } else if (lotuses.length === 1) {
    lotuses[0].lotusSide = undefined;
  }

  // Elven Kingdom Legion formation: front shieldbearer, rear archer/chanter, pincer spellsword.
  const elfMembers = active.filter((e) => isElfLegion(e) && e.bound <= time);
  if (elfMembers.length > 0) {
    const shields = elfMembers.filter((e) => e.elite === "elf-shield");
    const archers = elfMembers.filter((e) => e.elite === "elf-archer");
    const chanters = elfMembers.filter((e) => e.elite === "elf-chanter");
    const blades = elfMembers.filter((e) => e.elite === "elf-blade");
    const hasAllies = elfMembers.length >= 2;
    for (const ch of chanters) ch.elfHasAllies = hasAllies;
    const rearPool = [...archers, ...chanters];
    const rearAvgX = rearPool.length
      ? rearPool.reduce((sum, u) => sum + u.x, 0) / rearPool.length
      : (shields[0]?.x ?? player.x + 120);
    const shieldSide = rearAvgX >= player.x ? 1 : -1;
    if (rearPool.length > 0) {
      for (const s of shields) {
        const st = creatureTuning(s);
        s.elfFormationX = clamp(
          player.x + shieldSide * 92,
          roamMin(s, st),
          roamMax(s, st),
        );
      }
    }
    const frontShield = shields[0];
    for (const a of archers) {
      const at = creatureTuning(a);
      const desired = frontShield
        ? frontShield.x + shieldSide * 175
        : player.x + shieldSide * 305;
      a.elfFormationX = clamp(desired, roamMin(a, at), roamMax(a, at));
    }
    for (const ch of chanters) {
      const ct = creatureTuning(ch);
      const rearAnchor = archers[0] ?? frontShield ?? blades[0];
      const desired = rearAnchor
        ? rearAnchor.x + shieldSide * 150
        : player.x + shieldSide * 350;
      ch.elfFormationX = clamp(desired, roamMin(ch, ct), roamMax(ch, ct));
    }
    if (hasAllies) {
      for (const b of blades) {
        const bt = creatureTuning(b);
        const pincerSide = frontShield ? -shieldSide : b.x >= player.x ? 1 : -1;
        b.elfFormationX = clamp(
          player.x + pincerSide * 165,
          roamMin(b, bt),
          roamMax(b, bt),
        );
      }
    }
  }

  // A player in trouble gets a breather; a healthy one faces a real squad.
  const slots = (player.hp ?? 5) <= 2 ? 3 : 4;
  if (holders > slots && newest) {
    // The limit just dropped with two already committed: the later telegraph
    // is called off before it can strike, scrubbing any elite windup flags.
    newest.phase = "engage";
    newest.phaseAt = time;
    newest.warn = 0;
    newest.token = false;
    resetEliteCombatState(newest);
    newest.cool = Math.max(newest.cool, time + 0.4);
    holders--;
  }
  if (waiting) {
    if (holders < slots) {
      waiting.token = true;
      if (waitingScore < readyScore) ready = waiting;
    } else if (waitingScore < 1e5 && readyScore >= 1e6 && coolingHolder) {
      // Unblock ready ranged/flank fighters when close melee allies are cooling down.
      coolingHolder.token = false;
      coolingHolder.go = false;
      waiting.token = true;
      ready = waiting;
    }
  }
  if (ready && time - lastWarn >= WARN_GAP) ready.go = true;
}
