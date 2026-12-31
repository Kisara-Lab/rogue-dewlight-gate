import type { Clip, Track } from "@kisara-lab/action-a";
import { ATTACKS, LOOPING, TIMING } from "./actions.ts";
import { CREATURES } from "./creatures.ts";
import { skillClip } from "./skill-clips.ts";
import { chanterClip, knightClip, shieldClip } from "./archetype-motion.ts";
import { lotusClip } from "./lotus-motion.ts";
import { princessClip } from "./princess-motion.ts";
import { riftScoutClip } from "./rift-scout-motion.ts";
import { witchClip } from "./witch-motion.ts";
import { frostClip } from "./frost-motion.ts";
import { chimeClip } from "./chime-motion.ts";
import { prismClip } from "./prism-motion.ts";
import { outlandClip } from "./outland-motion.ts";
import { morgaClip } from "./morga-motion.ts";
import { SWORD_ATTACKS } from "./skills.ts";
import type { Rig, SkinVariant } from "./skin-registry.ts";

const track = (
  bone: string,
  channel: Track["channel"],
  duration: number,
  values: number[],
): Track => ({
  bone,
  channel,
  keys: values.map((value, n) => ({
    time: (duration * n) / (values.length - 1),
    value,
    ease: "smooth",
  })),
});
const cache = new Map<string, Clip>();
export function getClip(rig: Rig, action: string, variant?: SkinVariant): Clip {
  const key = `${rig.kind}:${variant ?? ""}:${action}`;
  const cached = cache.get(key);
  if (cached) return cached;
  const authoredSkill = skillClip(action, rig.kind);
  if (authoredSkill) {
    cache.set(key, authoredSkill);
    return authoredSkill;
  }
  if (rig.kind === "elf-princess" || variant === "elf-princess") {
    const authoredPrincess = princessClip(action, rig.bones[1].rest.y!);
    if (authoredPrincess) {
      cache.set(key, authoredPrincess);
      return authoredPrincess;
    }
  }
  if (rig.kind === "lotus" || variant === "lotus") {
    const authoredLotus = lotusClip(action, rig.bones[1].rest.y!);
    if (authoredLotus) {
      cache.set(key, authoredLotus);
      return authoredLotus;
    }
  }
  if (rig.kind === "elf-float" || variant === "elf-chanter") {
    const authoredChanter = chanterClip(action, rig.bones[1].rest.y!);
    if (authoredChanter) {
      cache.set(key, authoredChanter);
      return authoredChanter;
    }
  }
  if (rig.kind === "knight" || variant === "knight") {
    const authoredKnight = knightClip(action, rig.bones[1].rest.y!);
    if (authoredKnight) {
      cache.set(key, authoredKnight);
      return authoredKnight;
    }
  }
  if (rig.kind === "elf-shield" || variant === "elf-shield") {
    const authoredShield = shieldClip(action, rig.bones[1].rest.y!);
    if (authoredShield) {
      cache.set(key, authoredShield);
      return authoredShield;
    }
  }
  if (
    rig.kind === "rift-scout" ||
    variant === "rift-sword" ||
    variant === "rift-saber"
  ) {
    const authoredRift = riftScoutClip(action, rig.bones[1].rest.y!);
    if (authoredRift) {
      cache.set(key, authoredRift);
      return authoredRift;
    }
  }
  if (rig.kind === "witch" || variant === "rift-witch") {
    const authoredWitch = witchClip(action, rig.bones[1].rest.y!);
    if (authoredWitch) {
      cache.set(key, authoredWitch);
      return authoredWitch;
    }
  }
  if (rig.kind === "frost" || variant === "frost-warden") {
    const authoredFrost = frostClip(action, rig.bones[1].rest.y!);
    if (authoredFrost) {
      cache.set(key, authoredFrost);
      return authoredFrost;
    }
  }
  if (rig.kind === "chime" || variant === "chime-sylph") {
    const authoredChime = chimeClip(action, rig.bones[1].rest.y!);
    if (authoredChime) {
      cache.set(key, authoredChime);
      return authoredChime;
    }
  }
  if (rig.kind === "prism" || variant === "prism-weaver") {
    const authoredPrism = prismClip(action, rig.bones[1].rest.y!);
    if (authoredPrism) {
      cache.set(key, authoredPrism);
      return authoredPrism;
    }
  }
  if (action.startsWith("abyss-") && variant?.startsWith("abyss-")) {
    const authoredOutland = outlandClip(action, rig.bones[1].rest.y!);
    if (authoredOutland) {
      cache.set(key, authoredOutland);
      return authoredOutland;
    }
  }
  if (action.startsWith("morga-") && rig.kind === "morga") {
    const authoredMorga = morgaClip(action, rig.bones[1].rest.y!);
    if (authoredMorga) {
      cache.set(key, authoredMorga);
      return authoredMorga;
    }
  }
  const hero = rig.kind === "hero",
    princess = rig.kind === "elf-princess" || variant === "elf-princess",
    elf =
      rig.kind === "elf" ||
      rig.kind === "elf-float" ||
      rig.kind === "rift-scout" ||
      rig.kind === "witch" ||
      rig.kind === "chime" ||
      rig.kind === "prism" ||
      princess,
    boss = rig.kind === "guardian";
  const creature =
    rig.kind === "moss" || rig.kind === "moth"
      ? CREATURES[rig.kind]
      : undefined;
  const durations: Partial<Record<string, number>> = {
    slash: TIMING.attack,
    "rising-slash": TIMING.attack,
    "air-slash": TIMING.attack,
    finisher: SWORD_ATTACKS.slash3.duration,
    alert: creature?.alert ?? 0.35,
    hop: creature?.hop?.time ?? 0.42,
    pass: creature?.pass?.time ?? 0.9,
    dash: TIMING.dash,
    bind: TIMING.bind,
    deflected: 0.34,
    hurt: hero ? TIMING.hurtHero : TIMING.hurt,
    defeat: TIMING.defeat,
    turn: TIMING.turn,
    brake: TIMING.brake,
    start: TIMING.start,
    launch: TIMING.launch,
    land: TIMING.land,
    windup: princess ? 0.56 : rig.kind === "moth" ? 0.85 : boss ? 0.95 : 0.7,
    strike: princess ? 0.24 : boss ? 1.15 : 0.22,
    recover: TIMING.recover,
    "slam-warn": princess ? 0.58 : TIMING.slamWarn,
    slam: princess ? 0.24 : boss ? 0.22 : 0.35,
  };
  const d = durations[action] ?? 1;
  const clip: Clip = {
    name: key,
    duration: d,
    loop: LOOPING.has(action),
    tracks: [],
    transition:
      action === "hurt"
        ? 0.025
        : action === "defeat"
          ? 0.045
          : [
                "slash",
                "rising-slash",
                "air-slash",
                "finisher",
                "strike",
                "slam",
              ].includes(action)
            ? 0.035
            : action === "dash"
              ? 0.025
              : ["recover", "idle", "walk", "run"].includes(action)
                ? 0.12
                : 0.075,
  };
  const add = (bone: string, channel: Track["channel"], values: number[]) =>
    clip.tracks.push(track(bone, channel, d, values));
  const hipRest = rig.bones[1].rest.y!;
  if (action === "alert") {
    // Notices something: straightens up and cranes toward it.
    add("torso", "rotation", [0, -0.16, -0.1]);
    add("head", "rotation", [0, -0.24, -0.08]);
    add("hip", "y", [hipRest, hipRest - 4, hipRest - 1]);
  } else if (action === "hop") {
    // Springs backward: crouch, arms thrown wide, tuck, land.
    add("torso", "rotation", [0.22, -0.3, -0.16, 0.1]);
    add("hip", "y", [hipRest + 4, hipRest - 3, hipRest - 2, hipRest + 3]);
    add("arm", "rotation", [0, -0.9, -0.6, 0]);
    add("armBack", "rotation", [0, 0.9, 0.6, 0]);
    add("head", "rotation", [0, 0.16, 0.1, 0]);
  } else if (action === "pass") {
    // Leans into a fast flight over the player.
    add("torso", "rotation", [0, 0.36, 0.36, 0]);
    add("head", "rotation", [0, -0.2, -0.2, 0]);
  } else if (action === "finisher") {
    // Overhead chop: both arms rise as the body arches back, then everything
    // comes down into a deep forward crouch and settles.
    const slash3 = SWORD_ATTACKS.slash3;
    const times = [
      0,
      0.05,
      0.08,
      slash3.hits[0].at,
      0.18,
      0.32,
      slash3.duration,
    ];
    const arm = [-0.2, 2.4, 1.2, -1.2, -2.2, -0.7, -0.2];
    const fore = [-0.4, -1.7, -0.8, 0.1, 0.7, 0.1, -0.4];
    const torso = [0, -0.5, -0.3, 0.3, 0.6, 0.25, 0];
    const blade = [0.4, -1, -0.2, 0.6, 2.7, 1.6, 0.4];
    const timed = (bone: string, channel: Track["channel"], values: number[]) =>
      clip.tracks.push({
        bone,
        channel,
        unwrapped: true,
        keys: values.map((value, i) => ({
          time: times[i],
          value,
          ease: "smooth",
        })),
      });
    timed("arm", "rotation", arm);
    timed("arm", "x", [9, 6, 8, 12, 14, 11, 9]);
    timed("fore", "rotation", fore);
    timed(
      "weapon",
      "rotation",
      blade.map((a, i) => a - arm[i] - fore[i] - torso[i]),
    );
    timed("torso", "rotation", torso);
    timed("head", "rotation", [0, 0.2, 0.1, -0.12, -0.22, -0.08, 0]);
    timed("hip", "x", [0, -7, -2, 6, 10, 4, 0]);
    timed("hip", "y", [-30, -34, -32, -27, -23, -27, -30]);
    timed("armBack", "rotation", [0.2, 1.6, 1.1, -0.6, -1, -0.2, 0.2]);
    timed("foreBack", "rotation", [-0.3, -1.2, -0.9, -0.3, -0.5, -0.35, -0.3]);
    timed("torso", "scaleY", [1, 1.07, 1.03, 0.95, 0.9, 0.97, 1]);
    timed("torso", "scaleX", [1, 0.95, 0.98, 1.04, 1.08, 1.02, 1]);
    clip.events = [{ time: 0.08, name: "swing" }];
  } else if (ATTACKS.has(action)) {
    // Pose keys at 0 / .06 / .085 (damage) / .16 / .27 / .38 seconds.
    const up = action === "rising-slash";
    const times = [0, 0.06, 0.075, 0.085, 0.16, 0.27, 0.38];
    const arm = up
      ? [-0.2, -1.2, -1.7, -2.1, -2.8, -0.7, -0.2]
      : [-0.2, 1.8, -0.8, -1.9, -2.3, -0.5, -0.2];
    const fore = [-0.4, -1.5, -0.3, 0.2, 0.8, 0.1, -0.4];
    const torso = up
      ? [0, 0.24, 0.12, -0.05, -0.3, -0.1, 0]
      : [0, -0.32, -0.1, 0.2, 0.36, 0.12, 0];
    const airborne = action === "air-slash" || action === "pogo";
    const roll = airborne
      ? [0, -0.24, -0.08, 0.12, 0.28, 0.05, 0]
      : times.map(() => 0);
    const blade = up
      ? [0.4, 2.7, 1.9, 0.5, -0.8, 0.1, 0.4]
      : [0.4, -1, 0.3, 1.15, 2.6, 1, 0.4];
    const timed = (bone: string, channel: Track["channel"], values: number[]) =>
      clip.tracks.push({
        bone,
        channel,
        unwrapped: true,
        keys: values.map((value, i) => ({
          time: times[i],
          value,
          ease: "smooth",
        })),
      });
    timed("arm", "rotation", arm);
    timed("arm", "x", [9, 7, 9, 12, 13, 10, 9]);
    timed("fore", "rotation", fore);
    timed(
      "weapon",
      "rotation",
      blade.map((a, i) => a - arm[i] - fore[i] - torso[i] - roll[i]),
    );
    timed("root", "rotation", roll);
    timed("torso", "rotation", torso);
    timed("head", "rotation", [0, 0.12, 0.02, -0.1, -0.14, -0.05, 0]);
    timed("hip", "x", up ? [0, -2, 1, 3, 2, 0.5, 0] : [0, -3, 1, 4, 4, 1, 0]);
    timed(
      "hip",
      "y",
      up
        ? [-30, -26, -28, -30, -33, -29, -30]
        : [-30, -28, -29, -30, -29, -29, -30],
    );
    timed("armBack", "rotation", [
      0.2,
      airborne ? -1.1 : up ? -0.6 : 0.9,
      airborne ? -0.8 : 0.5,
      airborne ? -1.25 : -0.8,
      airborne ? -0.95 : -0.5,
      0.1,
      0.2,
    ]);
    timed(
      "foreBack",
      "rotation",
      [-0.3, -0.85, -0.6, -0.25, -0.4, -0.35, -0.3],
    );
    timed("torso", "scaleY", [1, 0.94, 0.98, 1.04, 1.06, 0.98, 1]);
    timed("torso", "scaleX", [1, 1.05, 1.02, 0.97, 0.96, 1.02, 1]);
    clip.events = [{ time: 0.065, name: "swing" }];
  } else if (action === "bind") {
    add("arm", "rotation", [-0.2, 1.1, -1.7, -1.5, -0.2]);
    add("fore", "rotation", [-0.4, -1.2, -0.5, -0.3, -0.4]);
    add("torso", "rotation", [0, -0.12, 0.16, 0.1, 0]);
    clip.events = [{ time: 0.12, name: "cast" }];
  } else if (action === "dash") {
    add("torso", "rotation", [0.15, 0.65, 0.6, 0.2]);
    add("head", "rotation", [-0.15, -0.3, -0.3, 0]);
    add("arm", "rotation", [0.3, 1.2, 1, 0.2]);
    add("fore", "rotation", [-0.3, -0.6, -0.6, -0.4]);
    add("hip", "y", [-27, -22, -23, -28]);
    add("armBack", "rotation", [0.4, 1.45, 1.25, 0.35]);
    add("foreBack", "rotation", [-0.4, -0.9, -0.7, -0.35]);
    add("torso", "scaleY", [0.98, 0.93, 0.96, 1]);
  } else if (action === "hurt") {
    add("torso", "rotation", [0, -0.38, -0.18, 0]);
    add("head", "rotation", [0, -0.2, -0.1, 0]);
    add("hip", "x", [0, -5, -3, 0]);
    add("arm", "rotation", [-0.7, -1.2, -0.7, -0.2]);
    add("hip", "y", [
      rig.bones[1].rest.y! + 4,
      rig.bones[1].rest.y! + 5,
      rig.bones[1].rest.y! + 2,
      rig.bones[1].rest.y!,
    ]);
    add("torso", "scaleY", [0.91, 0.94, 0.98, 1]);
    add("armBack", "rotation", [0.8, 0.5, 0.3, 0.2]);
  } else if (action === "defeat") {
    add("root", "rotation", [0, -0.3, -1.3, -1.45]);
    add("root", "y", [0, -5, -7, -8]);
    add("root", "alpha", [1, 1, 0.8, 0]);
  } else if (action === "windup" || action === "slam-warn") {
    add("torso", "rotation", [0, -0.12, -0.26]);
    add("hip", "y", [
      rig.bones[1].rest.y!,
      rig.bones[1].rest.y! + (action === "slam-warn" ? -15 : 6),
    ]);
    add("arm", "rotation", [0, action === "slam-warn" ? -2.8 : 1.2]);
    add("fore", "rotation", [0, -0.8]);
    add("armBack", "rotation", [0, action === "slam-warn" ? 2.6 : -0.7]);
    add("head", "rotation", [0, 0.13]);
  } else if (action === "strike" || action === "slam") {
    add("torso", "rotation", [action === "slam" ? -0.15 : 0.25, 0.5, 0.2]);
    add("arm", "rotation", [action === "slam" ? -2.8 : -1.5, -0.4, 0.1]);
    add("hip", "y", [
      rig.bones[1].rest.y! - 5,
      rig.bones[1].rest.y! + 9,
      rig.bones[1].rest.y! + 3,
    ]);
    if (action === "slam") clip.events = [{ time: 0.1, name: "impact" }];
  } else if (action === "recover" || action === "land") {
    const y = rig.bones[1].rest.y!;
    add("hip", "y", [y + 5, y + 7, y]);
    add("torso", "rotation", [0.2, 0.12, 0]);
    add("arm", "rotation", [-0.8, -0.4, -0.2]);
    if (action === "land") clip.events = [{ time: 0, name: "land" }];
  } else if (action === "launch") {
    add("hip", "y", [-23, -30, -28]);
    add("arm", "rotation", [0.5, -1.7, -0.6]);
    add("fore", "rotation", [-0.4, -1, -0.5]);
  } else if (action === "rise" || action === "apex" || action === "fall") {
    add("arm", "rotation", action === "fall" ? [-1, -1.1] : [-0.7, -0.8]);
    add("fore", "rotation", [-0.9, -0.8]);
    add("armBack", "rotation", [0.8, 0.7]);
    add("head", "rotation", action === "fall" ? [0.1, 0.12] : [-0.08, -0.05]);
  } else if (action === "wall-slide") {
    add("hip", "y", [rig.bones[1].rest.y! + 2, rig.bones[1].rest.y! + 3]);
    add("torso", "rotation", [-0.14, -0.16]);
    add("head", "rotation", [0.14, 0.16]);
    add("arm", "rotation", [-0.45, -0.5]);
    add("fore", "rotation", [-0.6, -0.65]);
    add("armBack", "rotation", [-1.35, -1.4]);
    add("foreBack", "rotation", [-0.35, -0.3]);
  } else if (action === "bound") {
    add("torso", "rotation", [-0.04, 0.04, -0.04]);
    add("arm", "rotation", [-0.9, -0.82, -0.9]);
    add("fore", "rotation", [-1.1, -1, -1.1]);
    add("head", "rotation", [0.08, -0.05, 0.08]);
  } else if (action === "start") {
    add("torso", "rotation", [0, 0.22, 0.15]);
    add("hip", "y", [
      rig.bones[1].rest.y!,
      rig.bones[1].rest.y! + 3,
      rig.bones[1].rest.y!,
    ]);
  } else if (action === "brake" || action === "turn") {
    add("torso", "rotation", [-0.28, -0.15, 0]);
    add("arm", "rotation", [-0.8, -0.4, -0.2]);
  } else if (action === "deflected") {
    // Rebounding off a floating Aegis shield: violent backward jar + arm recoil.
    const hipY = rig.bones[1].rest.y!;
    add("hip", "x", [0, -7, -5, -1]);
    add("hip", "y", [hipY, hipY + 3, hipY + 2, hipY]);
    add("torso", "rotation", [0.1, -0.34, -0.24, 0]);
    add("head", "rotation", [-0.05, 0.22, 0.14, 0]);
    add("armBack", "rotation", [0.2, 0.88, 0.65, 0.2]);
    add("foreBack", "rotation", [-0.3, -0.75, -0.55, -0.3]);
    clip.events = [{ time: 0.02, name: "impact" }];
  }
  const replace = (
    bone: string,
    channel: Track["channel"],
    values: number[],
  ) => {
    clip.tracks = clip.tracks.filter(
      (t) => t.bone !== bone || t.channel !== channel,
    );
    add(bone, channel, values);
  };
  const hip = rig.bones[1].rest.y!;
  if (!hero && action === "windup") {
    replace("hip", "y", [hip, hip + (boss ? 7 : 5), hip + (boss ? 10 : 7)]);
    replace("torso", "rotation", [0, -0.22, -0.34]);
    replace("armBack", "rotation", [0.2, 0.8, 1.1]);
    replace("head", "rotation", [0, 0.1, 0.2]);
  }
  if (!hero && action === "strike") {
    replace("torso", "rotation", [0.25, boss ? 0.48 : 0.65, 0.38, 0.18]);
    replace("hip", "y", [hip + 4, hip - (boss ? 2 : 7), hip - 2, hip + 3]);
    replace("armBack", "rotation", [0.9, 1.45, 1.1, 0.2]);
    replace("head", "rotation", [-0.15, -0.24, -0.12, 0]);
  }
  if (boss && action === "strike") {
    // Charge lasts up to 1.15s: keep the driving posture until logic recovers.
    for (const [bone, channel, values] of [
      ["hip", "y", [hip + 4, hip - 3, hip - 2, hip - 3, hip - 2]],
      ["torso", "rotation", [0.25, 0.52, 0.44, 0.47, 0.44]],
      ["arm", "rotation", [-1.5, -0.8, -0.5, -0.55, -0.5]],
      ["armBack", "rotation", [0.9, 1.45, 1.2, 1.3, 1.2]],
      ["head", "rotation", [-0.15, -0.26, -0.2, -0.22, -0.2]],
    ] as [string, Track["channel"], number[]][]) {
      clip.tracks = clip.tracks.filter(
        (t) => t.bone !== bone || t.channel !== channel,
      );
      clip.tracks.push({
        bone,
        channel,
        keys: values.map((value, i) => ({
          time: [0, 0.08, 0.2, 0.95, 1.15][i],
          value,
          ease: "smooth",
        })),
      });
    }
  }
  if (boss && action === "slam-warn") {
    replace("hip", "y", [hip + 5, hip - 10, hip - 19, hip - 20]);
    replace("torso", "rotation", [0.12, -0.16, -0.3, -0.34]);
    replace("fore", "rotation", [-0.4, -0.9, -1.2, -1.1]);
    // Roots spawn at slam age zero. Complete the downstroke at the END of
    // the unchanged 1.05s warning so visual contact and gameplay agree.
    for (const [bone, channel, values] of [
      ["hip", "y", [hip + 5, hip - 10, hip - 20, hip - 20, hip + 15]],
      ["torso", "rotation", [0.12, -0.16, -0.34, -0.34, 0.62]],
      ["arm", "rotation", [0, -2.2, -2.8, -2.8, -0.4]],
      ["armBack", "rotation", [0, 2.1, 2.6, 2.6, -0.4]],
    ] as [string, Track["channel"], number[]][]) {
      clip.tracks = clip.tracks.filter(
        (t) => t.bone !== bone || t.channel !== channel,
      );
      clip.tracks.push({
        bone,
        channel,
        keys: values.map((value, i) => ({
          time: [0, 0.5, 0.82, 0.94, 1.05][i],
          value,
          ease: "smooth",
        })),
      });
    }
  }
  if (boss && action === "slam") {
    clip.transition = 0;
    clip.events = [{ time: 0, name: "impact" }];
    replace("hip", "y", [hip + 15, hip + 12, hip + 9, hip + 5]);
    replace("torso", "rotation", [0.62, 0.53, 0.4, 0.2]);
    replace("arm", "rotation", [-0.4, -0.3, -0.1, 0.1]);
    replace("armBack", "rotation", [-0.4, -0.3, -0.1, 0.2]);
    replace("head", "rotation", [-0.25, -0.2, -0.12, 0]);
    replace("torso", "scaleY", [0.88, 0.91, 0.95, 1]);
  }
  if (rig.kind === "moth") {
    if (action === "windup") replace("torso", "rotation", [0, -0.18, -0.5]);
    if (action === "strike")
      replace("torso", "rotation", [-0.2, 0.55, 0.35, 0.1]);
    if (action === "hurt") replace("root", "rotation", [-0.25, 0.23, -0.08, 0]);
    if (action === "recover")
      replace("torso", "rotation", [0.4, -0.18, 0.08, 0]);
  }
  if (rig.kind === "moss") {
    if (action === "windup") {
      replace("hip", "y", [hip, hip + 4, hip + 8]);
      replace("torso", "scaleY", [1, 0.94, 0.85]);
      replace("torso", "scaleX", [1, 1.05, 1.14]);
      replace("head", "rotation", [0, 0.18, 0.3]);
    }
    if (action === "strike") {
      replace("torso", "rotation", [0.42, 0.83, 0.65, 0.45]);
      replace("torso", "scaleY", [0.9, 1.15, 1.08, 0.95]);
      replace("torso", "scaleX", [1.1, 0.88, 0.94, 1.04]);
      replace("hip", "y", [hip + 6, hip - 9, hip - 3, hip + 4]);
      replace("arm", "rotation", [-1.4, -1.65, -0.6, -0.2]);
    }
    if (action === "recover") {
      replace("hip", "y", [hip + 6, hip + 7, hip + 2, hip]);
      replace("torso", "scaleY", [0.85, 0.9, 1.03, 1]);
      replace("torso", "scaleX", [1.14, 1.08, 0.98, 1]);
    }
  }
  if (rig.kind === "moth") {
    const folded = action === "windup" ? 0.32 : action === "strike" ? 0.24 : 1;
    add("wingBack", "scaleX", [action === "windup" ? 1 : folded, folded]);
    add("wingFront", "scaleX", [action === "windup" ? 1 : folded, folded]);
    add(
      "wingBack",
      "rotation",
      action === "windup"
        ? [-0.45, -0.95]
        : action === "strike"
          ? [-0.95, -0.8]
          : [-0.45, -0.45],
    );
    add(
      "wingFront",
      "rotation",
      action === "windup"
        ? [0.3, 0.85]
        : action === "strike"
          ? [0.85, 0.7]
          : [0.3, 0.3],
    );
    add(
      "abdomen",
      "rotation",
      action === "strike"
        ? [-0.5, 0.3, 0.1]
        : action === "windup"
          ? [-0.15, -0.6]
          : [-0.15, -0.05, -0.15],
    );
    if (action === "windup") replace("torso", "rotation", [0, -0.4, -0.7]);
    if (action === "strike")
      replace("torso", "rotation", [-0.2, 0.75, 0.6, 0.28]);
    if (action === "recover") {
      replace("torso", "rotation", [0.65, -0.35, 0.15, 0]);
      replace("wingFront", "scaleX", [0.24, 1.15, 1]);
      replace("wingBack", "scaleX", [0.24, 1.15, 1]);
    }
  }
  if (boss && action === "recover") {
    replace("hip", "y", [hip + 8, hip + 4, hip - 1, hip]);
    replace("torso", "rotation", [0.45, 0.3, -0.08, 0]);
    replace("torso", "scaleY", [0.89, 0.94, 1.04, 1]);
  }
  if (rig.kind === "moss") {
    if (action === "windup") {
      replace("hip", "x", [0, -3, -6]);
      replace("armBack", "rotation", [0.2, 0.9, 1.4]);
      replace("foreBack", "rotation", [-0.3, -0.9, -1.2]);
    }
    if (action === "strike") {
      replace("hip", "x", [-6, 1, 7, 3]);
      replace("armBack", "rotation", [1.4, 0.6, -1.3, -0.3]);
      replace("fore", "rotation", [-0.8, -0.15, 0.6, -0.2]);
      replace("head", "rotation", [0.2, -0.22, -0.1, 0.05]);
    }
    if (action === "recover") replace("hip", "x", [5, 2, -1, 0]);
  }
  if (rig.kind === "moth") {
    if (action === "windup") {
      replace("abdomen", "rotation", [-0.15, 0.15, 0.5]);
      replace("head", "rotation", [0, 0.18, 0.32]);
      replace("wingBack", "scaleX", [1, 0.7, 0.28]);
      replace("wingFront", "scaleX", [1, 0.95, 0.32]);
    }
    if (action === "strike")
      replace("abdomen", "rotation", [0.5, -0.55, -0.3, 0.05]);
    if (action === "recover")
      replace("abdomen", "rotation", [-0.3, 0.3, -0.15, -0.1]);
    if (action === "hurt") {
      replace("root", "rotation", [-0.2, 0.48, -0.16, 0]);
      replace("wingBack", "rotation", [-0.6, -1.2, -0.3, -0.45]);
      replace("wingFront", "rotation", [0.2, 0.85, 0.05, 0.3]);
    }
  }
  if (boss && action === "windup") {
    replace("hip", "x", [0, -4, -7]);
    replace("head", "rotation", [0, 0.1, 0.24]);
    replace("foreBack", "rotation", [-0.3, -0.6, -1]);
  }
  if (boss && action === "strike") {
    replace("hip", "x", [-5, 3, 5, 4]);
    replace("head", "rotation", [-0.2, -0.3, -0.2, -0.18]);
    replace("fore", "rotation", [-0.7, -0.15, 0.1, 0]);
  }
  if (hero && action === "bind") {
    replace("hip", "x", [0, -3, 2, 4, 0]);
    replace("armBack", "rotation", [0.2, 0.8, 0.9, 0.4, 0.2]);
    replace("head", "rotation", [0, 0.1, -0.12, -0.1, 0]);
  }
  if (hero && action === "dash") replace("hip", "x", [-2, 4, 5, 0]);
  if (hero && (action === "brake" || action === "turn")) {
    replace("hip", "y", [hip, hip + 3, hip + 2, hip]);
    replace("hip", "x", [0, -2, -1, 0]);
    replace("torso", "rotation", [-0.16, -0.12, 0.04, 0]);
    replace("armBack", "rotation", [0.45, 0.7, 0.35, 0.2]);
    replace("head", "rotation", [0.08, 0.04, -0.02, 0]);
  }
  if (hero && action === "launch") {
    replace("hip", "y", [hip + 4, hip - 2, hip]);
    replace("torso", "rotation", [0.12, -0.08, -0.04]);
    replace("armBack", "rotation", [0.6, -0.85, -0.25]);
  }
  if (rig.kind === "moss" && action === "strike") {
    replace("torso", "rotation", [0.32, 0.58, 0.5, 0.32]);
    replace("hip", "y", [hip + 5, hip - 5, hip - 2, hip + 4]);
    replace("torso", "scaleY", [0.93, 1.1, 1.04, 0.96]);
  }
  if (elf) {
    // Serene tall humanoid posture & bespoke weapon holds for all 4 Elven Legion classes.
    if (action === "idle" || action === "walk" || action === "bound") {
      if (variant === "elf-shield") {
        replace("arm", "rotation", [-0.92, -0.88, -0.92]);
        replace("fore", "rotation", [-0.48, -0.52, -0.48]);
        replace("weapon", "rotation", [1.38, 1.38, 1.38]);
      } else if (variant === "elf-archer") {
        replace("arm", "rotation", [-0.82, -0.78, -0.82]);
        replace("fore", "rotation", [-0.35, -0.38, -0.35]);
        replace("weapon", "rotation", [1.05, 1.05, 1.05]);
      } else if (variant === "elf-chanter") {
        replace("arm", "rotation", [-0.62, -0.68, -0.62]);
        replace("fore", "rotation", [-0.52, -0.48, -0.52]);
        replace("weapon", "rotation", [1.06, 1.08, 1.06]);
        replace("armBack", "rotation", [0.38, 0.52, 0.38]);
      } else if (variant === "elf-blade") {
        replace("arm", "rotation", [-0.46, -0.52, -0.46]);
        replace("fore", "rotation", [-0.38, -0.34, -0.38]);
        replace("weapon", "rotation", [1.45, 1.48, 1.45]);
      } else if (princess) {
        replace("arm", "rotation", [-0.52, -0.58, -0.52]);
        replace("fore", "rotation", [-0.42, -0.38, -0.42]);
        replace("weapon", "rotation", [1.42, 1.46, 1.42]);
        replace("armBack", "rotation", [0.35, 0.48, 0.35]);
      }
    } else if (action === "windup") {
      replace("hip", "y", [
        hip,
        hip + (variant === "elf-chanter" || princess ? -4 : 4),
        hip + (variant === "elf-chanter" || princess ? -7 : 5),
      ]);
      if (variant === "elf-shield") {
        replace("torso", "rotation", [0, -0.1, -0.18]);
        replace("arm", "rotation", [-0.9, -1.15, -1.25]);
        replace("fore", "rotation", [-0.45, -0.3, -0.25]);
        replace("weapon", "rotation", [1.35, 1.45, 1.5]);
        replace("armBack", "rotation", [0.2, 0.65, 0.85]);
      } else if (variant === "elf-archer") {
        replace("torso", "rotation", [0, -0.06, -0.1]);
        replace("arm", "rotation", [-0.85, -1.28, -1.36]);
        replace("fore", "rotation", [-0.35, -0.18, -0.14]);
        replace("weapon", "rotation", [1.15, 1.42, 1.48]);
        replace("armBack", "rotation", [0.3, 0.85, 1.05]);
        replace("foreBack", "rotation", [-0.4, -1.35, -1.55]);
      } else if (variant === "elf-chanter") {
        replace("torso", "rotation", [0, -0.12, -0.18]);
        replace("head", "rotation", [0, -0.1, -0.16]);
        replace("arm", "rotation", [-0.65, -1.6, -1.95]);
        replace("fore", "rotation", [-0.5, -0.45, -0.4]);
        replace("weapon", "rotation", [1.1, 1.85, 2.15]);
        replace("armBack", "rotation", [0.4, 1.35, 1.65]);
        replace("wingBack", "scaleX", [1, 1.12, 1.2]);
        replace("wingFront", "scaleX", [1, 1.12, 1.2]);
      } else if (variant === "elf-blade") {
        replace("torso", "rotation", [0, -0.18, -0.28]);
        replace("arm", "rotation", [-0.5, -1.5, -1.85]);
        replace("fore", "rotation", [-0.4, -0.65, -0.75]);
        replace("weapon", "rotation", [1.45, 1.75, 1.95]);
        replace("armBack", "rotation", [0.2, 0.9, 1.25]);
      } else if (princess) {
        replace("torso", "rotation", [0, -0.2, -0.32]);
        replace("head", "rotation", [0, -0.08, -0.14]);
        replace("arm", "rotation", [-0.55, -1.7, -2.05]);
        replace("fore", "rotation", [-0.4, -0.55, -0.65]);
        replace("weapon", "rotation", [1.42, 1.85, 2.08]);
        replace("armBack", "rotation", [0.35, 1.15, 1.5]);
        replace("wingBack", "scaleX", [1, 1.15, 1.26]);
        replace("wingFront", "scaleX", [1, 1.15, 1.26]);
      }
    } else if (action === "strike") {
      if (variant === "elf-shield") {
        replace("torso", "rotation", [0.1, 0.28, 0.22, 0.08]);
        replace("arm", "rotation", [-1.25, -1.35, -1.15, -0.95]);
        replace("fore", "rotation", [-0.25, -0.2, -0.35, -0.48]);
        replace("weapon", "rotation", [1.5, 1.55, 1.48, 1.4]);
      } else if (variant === "elf-archer") {
        replace("torso", "rotation", [-0.08, -0.18, -0.08, 0]);
        replace("arm", "rotation", [-1.36, -1.42, -1.15, -0.85]);
        replace("fore", "rotation", [-0.14, -0.12, -0.25, -0.35]);
        replace("weapon", "rotation", [1.48, 1.52, 1.35, 1.1]);
        replace("armBack", "rotation", [1.05, 1.35, 0.75, 0.35]);
      } else if (variant === "elf-chanter") {
        replace("torso", "rotation", [-0.15, 0.16, 0.08, 0]);
        replace("arm", "rotation", [-1.95, -1.15, -0.85, -0.65]);
        replace("fore", "rotation", [-0.4, -0.35, -0.45, -0.5]);
        replace("weapon", "rotation", [2.15, 1.45, 1.25, 1.08]);
      } else if (variant === "elf-blade") {
        replace("torso", "rotation", [-0.24, 0.42, 0.28, 0.12]);
        replace("arm", "rotation", [-1.85, -0.65, -0.25, -0.45]);
        replace("fore", "rotation", [-0.75, -0.15, 0.1, -0.35]);
        replace("weapon", "rotation", [1.95, 1.65, 1.85, 1.48]);
        replace("armBack", "rotation", [1.25, 0.85, 0.4, 0.2]);
      } else if (princess) {
        replace("torso", "rotation", [-0.28, 0.46, 0.32, 0.14]);
        replace("arm", "rotation", [-2.0, -0.5, -0.15, -0.48]);
        replace("fore", "rotation", [-0.65, -0.1, 0.15, -0.38]);
        replace("weapon", "rotation", [2.05, 1.65, 1.9, 1.44]);
        replace("armBack", "rotation", [1.45, 0.95, 0.45, 0.3]);
      }
    } else if (princess && action === "slam-warn") {
      replace("hip", "y", [hip, hip - 7, hip - 12]);
      replace("torso", "rotation", [0, -0.06, -0.1]);
      replace("head", "rotation", [0, 0.04, 0.06]);
      replace("arm", "rotation", [-0.45, -0.58, -0.66]);
      replace("fore", "rotation", [-0.35, -0.22, -0.18]);
      replace("weapon", "rotation", [1.35, 2.05, 2.35]);
      replace("armBack", "rotation", [0.35, 1.05, 1.35]);
      replace("wingBack", "scaleX", [1, 1.12, 1.2]);
      replace("wingFront", "scaleX", [1, 1.12, 1.2]);
    } else if (princess && action === "slam") {
      replace("hip", "y", [hip - 14, hip + 6, hip + 2]);
      replace("torso", "rotation", [-0.2, 0.45, 0.18]);
      replace("arm", "rotation", [-2.7, -0.45, -0.1]);
      replace("fore", "rotation", [-0.2, -0.1, -0.35]);
      replace("weapon", "rotation", [2.4, 1.6, 1.45]);
    } else if (action === "recover") {
      replace("hip", "y", [hip + 3, hip + 2, hip]);
      replace("torso", "rotation", [0.12, 0.06, 0]);
    }
  }
  // Continuous first derivatives through interior poses: momentum no longer
  // stops at every authored key. Contact and gameplay durations remain fixed.
  if (!["idle", "walk", "run", "bound"].includes(action))
    for (const t of clip.tracks) {
      t.interpolation = "hermite";
      for (let i = 0; i < t.keys.length; i++) {
        const k = t.keys[i],
          a = t.keys[Math.max(0, i - 1)],
          b = t.keys[Math.min(t.keys.length - 1, i + 1)];
        const slope =
          i === 0 || i === t.keys.length - 1
            ? 0
            : (b.value - a.value) / Math.max(1e-6, b.time - a.time);
        k.tangentIn = k.tangentOut = slope;
      }
    }
  cache.set(key, clip);
  return clip;
}
