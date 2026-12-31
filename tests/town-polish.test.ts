import assert from "node:assert/strict";
import test from "node:test";
import { ActionActor, RigPart } from "@kisara-lab/action-a";
import { ACTION_TRAITS } from "../src/content/actions.ts";
import { createRig, getClip } from "../src/content/rigs.ts";
import { fresh } from "../src/state.ts";
import { TownController } from "../src/town/controller.ts";
import { TOWN_STREET_Y } from "../src/town/level.ts";
import {
  applyHeroStrikeToTown,
  bindTownCombatant,
  createTownWantedState,
  parryTownUnit,
  reflectTownProjectile,
  setWantedLevel,
  startLookoutDuel,
  stepTownCombat,
  TOWN_BALLISTA_POS,
  townGroundYAt,
} from "../src/town/wanted.ts";

test("斜坡贴地高度采样与 ActionActor.setWeaponVisible 收剑接口正确生效", () => {
  assert.equal(townGroundYAt(-5400), 1220);
  assert.ok(Math.abs(townGroundYAt(-5075) - 1240) < 0.5);
  assert.equal(townGroundYAt(-2000), TOWN_STREET_Y);
  assert.ok(Math.abs(townGroundYAt(-615) - 1180) < 1.5);
  assert.equal(townGroundYAt(-40), 1100);

  let lastAlpha = 1;
  const rig = createRig("hero");
  const actor = new ActionActor(
    {
      ...rig,
      actions: ACTION_TRAITS,
      clip: (action) => getClip(rig, action),
    },
    (st) => {
      for (const s of rig.skin)
        st.parts.set(s.bone, new RigPart({ cutWidth: 16, cutHeight: 16 }));
      for (let i = 0; i < 2; i++) {
        for (const prefix of ["thigh", "shin", "knee", "ankle", "foot"])
          st.parts.set(`${prefix}${i}`, new RigPart({ cutWidth: 16, cutHeight: 16 }));
      }
      return {
        setVisible() {},
        submit() {
          lastAlpha = st.world["weapon"]?.alpha ?? 1;
        },
        render() {},
        reset() {},
      };
    },
  );
  actor.setWeaponVisible(false);
  actor.draw({
    x: -200,
    y: 1120,
    vx: 180,
    vy: 0,
    facing: -1,
    grounded: true,
    clock: 1.0,
    action: "walk",
    age: 0.4,
  });
  assert.equal(lastAlpha, 0);
});

test("西维盾兵正面格挡、罗兰 24 HP/切磋 20 HP 霸体连招与招架/藤蔓破防", () => {
  const s = fresh();
  const w = createTownWantedState();
  setWantedLevel(w, 3, -1500, 1.0, s);

  const guard = w.units.find((u) => u.role === "sivi-guard")!;
  const captain = w.units.find((u) => u.isCaptain)!;
  const vena = w.units.find((u) => u.role === "sivi-mage")!;
  assert.equal(guard.maxHp, 9);
  assert.equal(vena.maxHp, 11);
  assert.equal(captain.maxHp, 24);
  assert.equal(captain.y, townGroundYAt(captain.x));

  // Shieldbearer blocks frontal light hits from the facing side without losing HP
  guard.facing = -1;
  const blocked = applyHeroStrikeToTown(
    w,
    { left: guard.x - 40, right: guard.x + 40, top: guard.y - 80, bottom: guard.y + 10 },
    1,
    1,
    "exterior",
    2.0,
    s,
    false,
  );
  assert.equal(guard.hp, 9);
  assert.ok(blocked.events.some((e) => e.type === "sfx" && e.sfx === "elfShieldClang"));

  // Heavy / armor-break cleaves bypass guard block & damage Roland
  applyHeroStrikeToTown(
    w,
    { left: guard.x - 40, right: guard.x + 40, top: guard.y - 80, bottom: guard.y + 10 },
    2,
    1,
    "exterior",
    2.5,
    s,
    true,
  );
  assert.equal(guard.hp, 7);

  // Light hit during Roland windup does not stagger on 1st strike (hyper-armor)
  captain.phase = "windup";
  captain.windupKind = "combo";
  captain.phaseAt = 3.0;
  applyHeroStrikeToTown(
    w,
    { left: captain.x - 40, right: captain.x + 40, top: captain.y - 80, bottom: captain.y + 10 },
    1,
    1,
    "exterior",
    3.1,
    s,
    false,
  );
  assert.equal(captain.hp, 23);
  assert.equal(captain.phase, "windup");

  // Perfect parry on Roland swing immediately staggers him (1.15s)
  captain.phase = "attack";
  captain.attackCycle = 4;
  const parry = parryTownUnit(w, `town-${captain.id}-4`, 4.0);
  assert.equal(parry?.staggered, true);
  assert.equal(captain.phase, "stagger");

  // T-key bind staggers nearby active unit cleanly
  guard.phase = "windup";
  const bound = bindTownCombatant(w, guard.x - 100, guard.y, 1, "exterior", 5.0);
  assert.ok(bound);
  assert.equal(guard.phase, "stagger");

  // Lookout Cliff 1v1 Duel spawns upgraded 20 HP Roland grounded on cliff slope/street
  const wDuel = createTownWantedState();
  startLookoutDuel(wDuel, 1.0, s);
  const duelRoland = wDuel.units.find((u) => u.isDuel)!;
  assert.equal(duelRoland.maxHp, 20);
});

test("★3 镇东哨塔「西维重型巨弩」激活瞄准、2 伤巨矢弹反摧毁与塔顶近战毁弩", () => {
  const s = fresh();
  const w = createTownWantedState();
  setWantedLevel(w, 3, -1550, 1.0, s);
  assert.equal(w.ballista.active, true);
  assert.equal(w.ballista.hp, 6);

  // Advance until ballista finishes aiming and fires ballista-bolt
  let fired = false;
  for (let t = 1.1; t <= 5.0; t += 0.1) {
    stepTownCombat(w, 0.1, t, -1550, TOWN_STREET_Y, "exterior", s, false);
    if (w.projectiles.some((p) => p.kind === "ballista-bolt")) {
      fired = true;
      break;
    }
  }
  assert.equal(fired, true);
  const bolt = w.projectiles.find((p) => p.kind === "ballista-bolt")!;
  assert.equal(bolt.damage, 2);

  // Perfect parry reflects bolt back toward tower and shatters the ballista
  assert.equal(reflectTownProjectile(w, bolt.id, 6.0), true);
  let destroyedEv = false;
  for (let i = 0; i < 30; i++) {
    const evs = stepTownCombat(w, 0.05, 6.05 + i * 0.05, -1550, TOWN_STREET_Y, "exterior", s, false);
    if (evs.some((e) => e.type === "ballistaDestroyed" && e.byParry)) {
      destroyedEv = true;
      break;
    }
  }
  assert.equal(destroyedEv, true);
  assert.equal(w.ballista.destroyed, true);

  // Melee route: climbing tower at (-1320, 920) destroys fresh ★3 ballista
  setWantedLevel(w, 3, -1320, 10.0, s);
  const strike = applyHeroStrikeToTown(
    w,
    {
      left: TOWN_BALLISTA_POS.x - 45,
      right: TOWN_BALLISTA_POS.x + 45,
      top: TOWN_BALLISTA_POS.y - 65,
      bottom: TOWN_BALLISTA_POS.y + 15,
    },
    6,
    1,
    "exterior",
    10.5,
    s,
    true,
  );
  assert.equal(w.ballista.destroyed, true);
  assert.ok(strike.events.some((e) => e.type === "ballistaDestroyed" && !e.byParry));
});

test("TownController F 键交互按欧氏距离优先裁决最近目标", () => {
  const s = fresh();
  s.town = { ...s.town!, gateOpened: true };
  const ctrl = new TownController();
  ctrl.reset("exterior", true, s);

  // Near tavern door (-2890, 1260) vs hero/NPC elsewhere: picks tavern door cleanly
  const promptAtDoor = ctrl.getInteractPrompt(-2892, TOWN_STREET_Y, s);
  assert.ok(promptAtDoor?.includes("晨雾酒馆正门"));

  // Near blacksmith (-1610) vs tavern door (-2890): picks blacksmith NPC
  const promptAtSmith = ctrl.getInteractPrompt(-1605, TOWN_STREET_Y, s);
  assert.ok(promptAtSmith?.includes("乌尔夫"));
});
