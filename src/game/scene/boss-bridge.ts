import type { JourneySceneContext } from "./scene-context.ts";
import { coordinateTwins, createGuardian, type DewGuardian, parryGuardian, stepGuardian } from "../../boss";
import { GuardianArt } from "../../boss-art";
import { BOSS_ORDER, BOSSES } from "../../content/bosses.ts";
import type { Hit as HitContext } from "../../content/hits.ts";
import { encodeLog, t, tBossName, term } from "../../i18n/index.ts";
import { GROUND_Y } from "../../level";
import { MorgaArt } from "../../morga-art.ts";
import { createMorgaBoss, type MorgaBoss, parryMorgaBoss, stepMorgaBoss } from "../../morga-boss.ts";
import { isInOutland, OUTLAND_B2_Y, OUTLAND_BOSS_ARENA } from "../../outland-level.ts";
import { createElvenPrincess, type ElvenPrincess, parryElvenPrincess, type PrincessEvent, startPrincessDuel, stepElvenPrincess } from "../../princess";
import { PrincessArt } from "../../princess-art";
import { collect, recordBestiary } from "../../state";
import { spawnAbyssPrism } from "../abyss-prisms.ts";
import { app, bossCleared, persist, syncBgm, toast } from "../app-state.ts";
import { computeBoonSeed, offerBoon } from "../boon-flow.ts";
import { render } from "../ui-events.ts";

export function spawnBosses(this: JourneySceneContext) {
    const list: DewGuardian[] = [];
    for (const id of BOSS_ORDER) {
      const defeated = bossCleared(id) && this.activeRematch !== id;
      if (BOSSES[id].twin) {
        list.push(
          createGuardian(defeated, app.save.difficulty, id, -150),
          createGuardian(defeated, app.save.difficulty, id, 150),
        );
      } else list.push(createGuardian(defeated, app.save.difficulty, id));
    }
    this.bosses = list;
    this.guardian = list.find((b) => b.bossId === "dew-crown")!;
    this.spawnMorga(false);
    while (this.guardianArts.length < list.length) {
      const b = list[this.guardianArts.length];
      const variant =
        b.bossId === "twin"
          ? b.id.endsWith("-right")
            ? "twin-right"
            : "twin-left"
          : b.bossId;
      this.guardianArts.push(new GuardianArt(this, variant));
    }
    this.guardianArt = this.guardianArts[0];
    this.guardianArts.forEach((art, i) =>
      art.actor.setVisible(i < list.length),
    );
  }

export function spawnMorga(this: JourneySceneContext, phase2 = false, force = false) {
    if (app.save.outlandSeal && !phase2 && !force) {
      this.morga = null;
      this.morgaArt?.hide();
      return;
    }
    this.morga = createMorgaBoss({
      difficulty: app.save.difficulty ?? app.selectedDifficulty,
      clock: this.clock,
      phase2,
    });
    this.morgaArt ??= new MorgaArt(this);
  }

export function onMorgaDefeated(this: JourneySceneContext, b: MorgaBoss, now: number) {
    recordBestiary(app.save, "boss:morga");
    this.abyssPrisms = [];
    this.groundWaves = [];
    this.witchHazards = this.witchHazards.filter(
      (h) => h.sourceId !== b.id && !h.id.startsWith("mpillar-"),
    );
    this.effects.burst(b.x, b.y - 60, now, "awaken", app.reduced);
    app.sfx.play("victory");
    if (!app.reduced) {
      this.slowLeft = Math.max(this.slowLeft, 0.7);
      this.skillArt.flash(now, 1);
      this.punch(0.09);
      if (app.preferences.shake) this.cameras.main.shake(480, 0.012);
    }
    const firstClear = !app.save.outlandSeal;
    app.save.outlandSeal = true;
    this.hp = this.maxHp;
    this.energy = 100;
    const legacyMorgaLog =
      "极渊铸主 · 莫尔加：铸心铁链断裂，魔王先遣锻炉陷入沉寂，旅者获赐「极渊锻印」。";
    const encodedMorgaLog = encodeLog("log.morgaDefeated");
    if (
      !app.save.logs.includes(legacyMorgaLog) &&
      !app.save.logs.includes(encodedMorgaLog)
    ) {
      app.save.logs.push(encodedMorgaLog);
    }
    persist();
    syncBgm(0);
    toast(
      firstClear ? t("morga.wonFirst") : t("morga.wonAgain"),
    );
    render();
  }

export function spawnPrincess(this: JourneySceneContext, encounterId: string, arena: { left: number; right: number }, startInDialog: boolean, boonSeed: number | null) {
    this.previewPrincessPose = undefined;
    this.hp = this.maxHp;
    this.energy = 100;
    this.chilledUntil = -999;
    this.snaredUntil = -999;
    this.deflectedUntil = -999;
    this.deflectedAt = -999;
    this.stunnedUntil = -999;
    this.stunImmuneUntil = -999;
    this.frozenUntil = -999;
    this.freezeImmuneUntil = -999;
    this.freezeStruggleAt = -999;
    this.freezeBreakAt = -999;
    this.freezeStruggleCount = 0;
    this.frostPillars = [];
    this.chimeBells = [];
    this.chimeUpdrafts = [];
    this.chimePulses = [];
    this.prismMirrors = [];
    this.prismBeams = [];
    this.invulnUntil = this.clock + 1.2;
    this.princessTrail = 100;
    this.princessDefeatOfferAt = -999;
    const spawnX = Math.max(
      arena.left + 140,
      Math.min(arena.right - 140, this.x + 210),
    );
    this.princess = createElvenPrincess({
      id: `princess-${encounterId}`,
      encounterId,
      x: spawnX,
      y: GROUND_Y,
      arena,
      difficulty: app.save.difficulty,
      clock: this.clock,
      startInDialog,
    });
    this.princess.facing = this.x <= this.princess.x ? -1 : 1;
    this.princessArt ??= new PrincessArt(this);
    this.effects.burst(
      this.princess.x,
      this.princess.y - 60,
      this.clock,
      "awaken",
      app.reduced,
    );
    app.sfx.play("princessIntro");
    if (startInDialog) {
      app.pendingPrincessBoonSeed = boonSeed;
      app.princessChoice = {
        title: term("elven-sovereign"),
        subtitle: "ELVEN SOVEREIGN",
        dialogue:
          t("princess.choicePrompt"),
        restored: true,
      };
      this.clearInput();
      syncBgm(0);
      render();
    } else {
      app.princessChoice = null;
      app.pendingPrincessBoonSeed = boonSeed;
      syncBgm(0);
      render();
    }
  }

export function resolvePrincessChoice(this: JourneySceneContext, choice: "apologize" | "provoke") {
    const p = this.princess;
    app.princessChoice = null;
    this.clearInput();
    if (choice === "apologize") {
      this.princess = null;
      this.princessArt?.hide();
      const legacyEntry =
        "晨星王女 · 艾蕾诺亚：你敛剑致礼退避，王女冷哼离去，高庭恢复宁静。";
      const encodedEntry = encodeLog("log.princessApologize");
      if (!app.save.logs.includes(legacyEntry) && !app.save.logs.includes(encodedEntry)) {
        app.save.logs.push(encodedEntry);
      }
      const seed = app.pendingPrincessBoonSeed;
      app.pendingPrincessBoonSeed = null;
      if (seed !== null && !app.save.pendingBoonSeeds?.includes(seed)) {
        app.save.pendingBoonSeeds = [...(app.save.pendingBoonSeeds ?? []), seed];
      }
      persist();
      app.sfx.play("ui", 520);
      syncBgm(0);
      toast(t("toast.princessLeave"));
      if (seed !== null) offerBoon(0, { exactSeed: seed });
      else render();
      return;
    }
    if (p) {
      startPrincessDuel(p, this.clock);
      this.safe = { x: p.arena.left + 80, y: GROUND_Y };
    }
    app.sfx.play("bossRoar");
    syncBgm(0);
    toast(t("toast.princessFight"));
    render();
  }

export function finishBoss(this: JourneySceneContext, b: DewGuardian, bySword = false) {
    const group = this.bosses.filter((x) => x.bossId === b.bossId);
    if (group.some((x) => x.hp > 0)) return;
    recordBestiary(app.save, `boss:${b.bossId}`);
    if (app.save.clearedBosses.includes(b.bossId)) {
      if (this.activeRematch === b.bossId) this.activeRematch = undefined;
      this.hp = this.maxHp;
      this.energy = 100;
      this.effects.burst(b.x, b.y - 40, this.clock, "awaken", app.reduced);
      app.sfx.play("victory");
      persist();
      syncBgm(0);
      toast(t("toast.bossRematchWon", { name: tBossName(b.bossId) }));
      render();
      return;
    }
    app.save.clearedBosses.push(b.bossId);
    this.collectBead(`boss-${b.bossId}`);
    const profile = BOSSES[b.bossId];
    const encodedClear = encodeLog(
      bySword ? "log.guardianClearedSword" : "log.guardianClearedLight",
      { bossId: b.bossId },
    );
    const legacyClear = bySword
      ? `${profile.name}：剑锋击碎了守关的壳，庭院重新听见了晨光。`
      : `${profile.name}：冠冕认出了你的灯，战斗庭院安静下来。`;
    if (!app.save.logs.includes(encodedClear) && !app.save.logs.includes(legacyClear)) {
      app.save.logs.push(encodedClear);
    }
    app.save.checkpointAt = { x: profile.right + 80, y: profile.y };
    this.hp = this.maxHp;
    this.energy = 100;
    this.safe = { ...app.save.checkpointAt };
    this.effects.burst(b.x, b.y - 40, this.clock, "awaken", app.reduced);
    app.sfx.play("victory");
    if (!app.reduced) {
      this.slowLeft = Math.max(this.slowLeft, 0.7);
      this.skillArt.flash(this.clock, 1);
      this.punch(0.09);
      if (app.preferences.shake) this.cameras.main.shake(500, 0.012);
    }
    toast(t("toast.bossCleared", { name: tBossName(b.bossId) }));
    if (b.bossId === "final") {
      this.endingAt = performance.now();
      app.mode = "end";
    }
    const pendingSeed =
      b.bossId === "final" ? null : computeBoonSeed(b.bossId.length * 13);
    if (pendingSeed !== null) {
      app.gradeBanner = null;
      app.save.pendingBoonSeeds = [...(app.save.pendingBoonSeeds ?? []), pendingSeed];
    }
    persist();
    syncBgm(0);
    if (pendingSeed === null) render();
    else offerBoon(0, { exactSeed: pendingSeed });
  }

export function stepMorga(this: JourneySceneContext, now: number, dt: number) {
    const m = this.morga;
    if (!m || m.hp <= 0 || m.phase === "defeated") return;
    if (!isInOutland(this.x) || this.y < 1400) return;
    const prevPhase = m.phase;
    const mEvents = stepMorgaBoss(
      m,
      { x: this.x, y: this.y },
      dt,
      now,
      (dmg, dir, stagger) => {
        const hitCtx: HitContext = {
          kind: stagger ? "charge" : "ground",
          sourceX: m.x,
          sourceY: m.y,
          direction: dir,
          instance: `morga:${m.phase}:${Math.floor(now * 20)}`,
        };
        const parried = this.damage(false, dir, hitCtx, true, dmg);
        if (parried && parryMorgaBoss(m, now)) {
          this.energy = Math.min(100, this.energy + 18);
          app.sfx.play("shieldBreak");
          this.effects.burst(m.x, m.y - 72, now, "awaken", app.reduced);
          this.spawnFloatText(t("float.chainBreak"), m.x, m.y - 165, "#ffe494");
          toast(t("toast.morgaParry"));
        }
      },
    );
    if (prevPhase !== m.phase) {
      if (m.phase === "intro") {
        app.sfx.play("bossRoar");
        this.safe = { x: OUTLAND_BOSS_ARENA.right - 90, y: OUTLAND_B2_Y };
        this.hp = this.maxHp;
        this.energy = 100;
        syncBgm(0);
        toast(t("toast.morgaAwake"));
      } else if (m.phase.endsWith("-warn")) {
        app.sfx.play("bossWarn", 240);
      } else if (m.phase === "hammer-slam") {
        app.sfx.play("bossSlam");
        if (!app.reduced && app.preferences.shake) this.cameras.main.shake(220, 0.011);
      } else if (m.phase === "chain-sweep") {
        app.sfx.play("heavySlash");
      }
    }
    for (const ev of mEvents) {
      if (ev.kind === "hammer-wave") {
        this.groundWaves.push({
          id: `mwave-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          vx: ev.dir * 390,
          radius: 34,
          height: 48,
          born: now,
          life: 1.45,
          color: 0xff6b54,
        });
      } else if (ev.kind === "furnace-pillars") {
        for (const tx of ev.targets) {
          this.witchHazards.push({
            id: `mpillar-${++this.projSerial}`,
            kind: "witch-explosion",
            sourceId: m.id,
            x: tx,
            y: ev.y,
            radius: ev.radius,
            born: now,
            at: now + 0.16,
            end: now + 0.56,
            hit: false,
          });
        }
        app.sfx.play("explode");
      } else if (ev.kind === "spawn-crystal") {
        spawnAbyssPrism(this.abyssPrisms, {
          x: ev.x,
          y: ev.y,
          clock: now,
          source: "morga",
          ownerId: m.id,
        });
        this.effects.burst(ev.x, ev.y - 54, now, "collect", app.reduced);
      } else if (ev.kind === "meteor-impact") {
        app.sfx.play("bossSlam");
        this.effects.burst(ev.x, ev.y - 24, now, "defeat", app.reduced);
        this.skillArt.wave(ev.x, ev.y, now, 1.15, true);
        if (!app.reduced && app.preferences.shake) this.cameras.main.shake(280, 0.014);
      } else if (ev.kind === "phase2") {
        app.sfx.play("bossRoar");
        this.effects.burst(ev.x, ev.y - 72, now, "awaken", app.reduced);
        syncBgm(0);
        toast(t("toast.morgaMeltdown"));
        if (!app.reduced && app.preferences.shake) this.cameras.main.shake(420, 0.013);
      }
    }
  }

export function stepBosses(this: JourneySceneContext, now: number, dt: number) {
    if (this.freezePreviewAi) return;
    this.stepMorga(now, dt);
    const twinSync = coordinateTwins(this.bosses, now, this);
    if (twinSync.survivorEnraged) {
      const s = twinSync.survivorEnraged;
      this.effects.burst(s.x, s.y - 60, now, "awaken", app.reduced);
      this.skillArt.wave(s.x, s.y, now, 1, true);
      app.sfx.play("bossRoar");
      toast(t("toast.bossTwinEnrage", { name: tBossName(s.bossId) }));
      if (!app.reduced && app.preferences.shake) this.cameras.main.shake(300, 0.009);
    }
    for (const b of this.bosses) {
      if (b.hp <= 0 || b.phase === "defeated") continue;
      if (b.phase === "sleep" && Math.abs(this.x - b.arena.x) > 1500) continue;
      const prior = b.phase;
      const result = stepGuardian(b, now, dt, this);
      if (prior !== b.phase) {
        if (b.phase === "warn") app.sfx.play("bossWarn", 240);
        if (b.phase === "slam-warn") app.sfx.play("bossWarn", 380);
        if (b.phase === "leap-warn") app.sfx.play("bossWarn", 200);
        if (b.phase === "sweep-warn") app.sfx.play("bossWarn", 290);
        if (b.phase === "leap") app.sfx.play("jump", 520);
        if (b.phase === "intro") {
          app.sfx.play("bossRoar");
          if (!app.reduced) {
            this.punch(0.07);
            if (app.preferences.shake) this.cameras.main.shake(500, 0.008);
          }
        }
        if (b.phase === "sweep") {
          app.sfx.play("heavySlash");
          this.skillArt.wave(b.x, b.y, now, 0.9, true);
          if (!app.reduced && app.preferences.shake)
            this.cameras.main.shake(120, 0.007);
        }
        if (b.phase === "charge" && !app.reduced && app.preferences.shake)
          this.cameras.main.shake(140, 0.004);
        if (b.phase === "slam") {
          const heavy = prior === "leap";
          this.effects.burst(b.x, b.y, now, "land", app.reduced);
          this.skillArt.wave(b.x, b.y, now, heavy ? 1 : 0.7, true);
          app.sfx.play("bossSlam");
          if (!app.reduced && heavy) this.hitPause = Math.max(this.hitPause, 0.05);
          if (!app.reduced && app.preferences.shake)
            this.cameras.main.shake(heavy ? 260 : 160, heavy ? 0.013 : 0.007);
        }
        if (b.phase === "recover")
          this.effects.burst(b.x, b.y - 55, now, "collect", app.reduced);
      }
      if (result.started) {
        this.safe = { x: b.arena.left + 30, y: b.arena.y };
        this.hp = this.maxHp;
        this.energy = 100;
        const legacyAwake = `${b.name}：守关者从沉睡中醒来。读懂冠冕的预警，在破绽时反击。招架能打断冲锋，藤蔓能撕开防御。`;
        const encodedAwake = encodeLog("log.guardianAwake", { bossId: b.bossId });
        if (!app.save.logs.includes(legacyAwake) && !app.save.logs.includes(encodedAwake)) {
          app.save.logs.push(encodedAwake);
        }
        persist();
        toast(t("toast.bossAwake", { name: tBossName(b.bossId) }));
      }
      if (result.damage && this.damage(false, this.x - b.x, result.impact)) {
        const before = b.phase;
        parryGuardian(b, now, result.impact);
        if (before !== b.phase) {
          this.effects.burst(b.x, b.y - 55, now, "collect", app.reduced);
          toast(t("toast.parryGuardian"));
        }
      }
      if (result.returned) {
        this.effects.burst(b.x, b.y - 55, now, "hit", app.reduced, b.flinchDir);
        this.skillArt.impact(b.x, b.y - 55, now, b.flinchDir, 1);
        app.sfx.play("shieldBreak");
        if (
          this.stats.reflectBonusDamage > 0 &&
          b.hp > 0
        ) {
          b.hp = Math.max(0, b.hp - this.stats.reflectBonusDamage);
          b.lastDamage += this.stats.reflectBonusDamage;
          this.spawnFloatText(
            t("float.reflectBonus", { bonus: this.stats.reflectBonusDamage }),
            b.x,
            b.y - 108,
            "#a6f4e4",
          );
        }
        if (!app.reduced) this.hitPause = Math.max(this.hitPause, 0.07);
        if (!b.hp) {
          b.lift = 0;
          b.phase = "defeated";
          b.until = now;
          b.phaseAt = now;
          b.wave = [];
          b.hazards.length = 0;
          b.nextCombo = undefined;
          this.finishBoss(b, true);
        }
      }
      if (result.enraged) {
        const away = this.x < b.x ? -1 : 1;
        if (Math.abs(this.x - b.x) < 260 && !this.doll.state.active) {
          this.skills.cancel();
          this.shoveVx = away * 560;
          this.shoveUntil = now + 0.32;
          this.vy = Math.min(this.vy, -260);
          this.onGround = false;
        }
        this.effects.burst(b.x, b.y - 60, now, "awaken", app.reduced);
        this.skillArt.wave(b.x, b.y, now, 1, true);
        this.skillArt.wave(b.x, b.y - 60, now, 1, false);
        app.sfx.play("bossRoar");
        toast(t("toast.bossEnrage", { name: tBossName(b.bossId) }));
        if (!app.reduced) {
          this.hitPause = Math.max(this.hitPause, 0.2);
          this.slowLeft = Math.max(this.slowLeft, 0.35);
          this.skillArt.flash(now, 1);
          this.punch(0.09);
          if (app.preferences.shake) this.cameras.main.shake(420, 0.012);
        }
      }
    }
  }

export function retryGuardian(this: JourneySceneContext) {
    if (
      this.princess &&
      !["dialog", "defeated"].includes(this.princess.phase)
    ) {
      this.rematchPrincess(this.princess.encounterId, app.pendingPrincessBoonSeed);
      return;
    }
    if (
      this.morga &&
      this.morga.hp > 0 &&
      !["sleep", "defeated"].includes(this.morga.phase)
    ) {
      this.clearTransientCombat();
      this.spawnMorga(false, true);
      this.x = OUTLAND_BOSS_ARENA.right - 90;
      this.y = OUTLAND_B2_Y;
      this.hp = this.maxHp;
      this.energy = 100;
      this.vx = 0;
      this.vy = 0;
      this.onGround = false;
      this.groundIndex = -1;
      this.safe = { x: this.x, y: this.y };
      this.hurtAt = -999;
      this.blinkAt = -999;
      this.parryAt = -999;
      this.invulnUntil = this.clock + 1.5;
      this.attackAt = -999;
      this.dashAt = -999;
      this.bindAt = -999;
      this.hitPause = 0;
      this.applyOutlandBounds(true);
      this.clearInput();
      this.effects.reset();
      this.resetAnimations();
      this.framing.reset();
      persist();
      syncBgm(0);
      toast(t("toast.morgaRetry"));
      return;
    }
    const active = this.arenaBoss;
    if (!active) return;
    const profile = BOSSES[active.bossId];
    this.clearTransientCombat();
    this.purgeMirageClones();
    this.spawnBosses();
    this.x = profile.left + 80;
    this.y = profile.y;
    this.hp = this.maxHp;
    this.energy = 100;
    this.vx = 0;
    this.vy = 0;
    this.onGround = false;
    this.groundIndex = -1;
    this.safe = { x: this.x, y: this.y };
    this.hurtAt = -999;
    this.blinkAt = -999;
    this.parryAt = -999;
    this.invulnUntil = this.clock + 1.5;
    this.attackAt = -999;
    this.dashAt = -999;
    this.bindAt = -999;
    this.hitPause = 0;
    this.clearInput();
    this.effects.reset();
    this.resetAnimations();
    this.framing.reset();
    persist();
    toast(t("toast.bossRetry", { name: tBossName(profile.id) }));
  }

export function handlePrincessEvents(this: JourneySceneContext, p: ElvenPrincess, events: readonly PrincessEvent[], now: number) {
    for (const ev of events) {
      switch (ev.kind) {
        case "chant-start":
          app.sfx.play("princessChant");
          this.spawnFloatText(
            ev.mode === "dual-enchant"
              ? t("princess.dualEnchant")
              : ev.mode === "hybrid"
                ? t("princess.spellBlade")
                : t("princess.dualSeal"),
            p.x,
            p.y - p.lift - 108,
            "#ffe49c",
          );
          break;
        case "chant-complete":
          app.sfx.play("elfEnchant");
          break;
        case "chant-interrupted":
          this.princessArt?.addBurst({
            kind: "chant-interrupted",
            x: ev.x,
            y: ev.y,
            born: now,
            dur: 0.45,
            color: 0xc292ff,
          });
          this.spawnFloatText(t("float.chantBreak"), ev.x, ev.y - p.lift - 96, "#ffe49c");
          app.sfx.play("shieldBreak");
          break;
        case "shield-up":
          app.sfx.play("elfChant");
          this.spawnFloatText(
            t("princess.starShield"),
            ev.x,
            ev.y - p.lift - 92,
            "#f9b8e6",
          );
          break;
        case "shield-break":
          app.sfx.play("shieldBreak");
          this.spawnFloatText(t("float.starShieldBreak"), ev.x, ev.y - p.lift - 92, "#fff2b8");
          break;
        case "heal":
          this.princessArt?.addBurst({
            kind: "heal",
            x: ev.x,
            y: ev.y,
            born: now,
            dur: 0.55,
            color: 0xffe8a6,
          });
          this.spawnFloatText(
            t("princess.starHeal", { amount: ev.amount }),
            ev.x,
            ev.y - p.lift - 112,
            "#ffe8a6",
          );
          app.sfx.play("heal");
          break;
        case "melee":
        case "verdict-slash": {
          if (ev.kind === "verdict-slash") {
            this.princessArt?.addBurst({
              kind: "verdict-slash",
              x: ev.x,
              y: ev.y,
              dir: ev.dir,
              born: now,
              dur: 0.36,
              color: 0xf9a4d8,
            });
            app.sfx.play("princessVerdict");
          } else {
            app.sfx.play("heavySlash");
          }
          const reach = ev.kind === "verdict-slash" ? 132 : ev.range;
          if (
            Math.abs(this.x - ev.x) <= reach &&
            Math.abs(this.y - ev.y) <= 105
          ) {
            const prevHurtAt = this.hurtAt;
            const parried = this.damage(
              false,
              ev.dir,
              {
                kind: "ground",
                sourceX: ev.x,
                sourceY: ev.y,
                direction: ev.dir,
                instance: `princess:${ev.kind}:${now.toFixed(3)}`,
              },
              ev.kind === "melee",
              ev.damage,
            );
            if (parried && ev.kind === "melee") {
              const pe = parryElvenPrincess(p, now);
              if (pe) {
                this.handlePrincessEvents(p, pe, now);
                this.princessArt?.addBurst({
                  kind: "parried",
                  x: p.x,
                  y: p.y - p.lift,
                  born: now,
                  dur: 0.45,
                  color: 0xfff0b2,
                });
                this.energy = Math.min(100, this.energy + 18);
                app.sfx.play("parry");
                toast(t("toast.princessParry"));
              }
            } else if (
              !parried &&
              ev.kind === "melee" &&
              ev.enchanted.frost &&
              this.hurtAt !== prevHurtAt
            ) {
              this.chilledUntil = Math.max(this.chilledUntil, now + 2.0);
              this.spawnFloatText(t("float.chill"), this.x, this.y - 76, "#80e8ff");
            }
          }
          break;
        }
        case "parried":
          this.spawnFloatText(
            t("float.parryBreak"),
            ev.x,
            ev.y - p.lift - 102,
            "#fff2b2",
          );
          break;
        case "flame-trail": {
          const d = ev.delay ?? 0;
          this.elfHazards.push({
            id: `pflame-${++this.projSerial}`,
            kind: "flame-trail",
            x: ev.x,
            y: ev.y,
            radius: 32,
            born: now,
            at: now + 0.5 + d,
            end: now + 1.0 + d,
            hit: false,
            sourceId: p.id,
          });
          break;
        }
        case "frost-nova": {
          const d = ev.delay ?? 0;
          this.elfHazards.push({
            id: `pfrost-${++this.projSerial}`,
            kind: "frost-pulse",
            x: ev.x,
            y: ev.y,
            radius: ev.radius,
            born: now,
            at: now + d,
            end: now + 0.45 + d,
            hit: false,
            sourceId: p.id,
          });
          break;
        }
        case "storm-bolt": {
          const d = ev.delay ?? 0;
          this.thunderBolts.push({
            id: `pbolt-${++this.projSerial}`,
            sourceId: p.id,
            x: ev.x,
            y: ev.y,
            radius: 46,
            born: now,
            at: now + 0.58 + d,
            end: now + 0.86 + d,
            hit: false,
            damage: ev.damage,
          });
          app.sfx.play("thunderCharge");
          break;
        }
        case "star-prison":
          this.knightSnares.push({
            id: `psnare-${++this.projSerial}`,
            x: ev.x,
            y: ev.y,
            radius: ev.radius,
            born: now,
            at: now + 0.58,
            end: now + 0.92,
            hit: false,
            sourceId: p.id,
          });
          app.sfx.play("knightChain");
          break;
        case "star-orb":
          this.projectiles.push({
            id: `porb-${++this.projSerial}`,
            x: ev.x,
            y: ev.y,
            vx: ev.vx,
            vy: ev.vy,
            radius: 10,
            born: now,
            life: 2.8,
            arcaneOrb: true,
            sourceId: p.id,
            damage: ev.damage,
            color: 0xf7b0e0,
          });
          app.sfx.play("spit");
          break;
        case "blade-wave":
          this.projectiles.push({
            id: `pwave-${++this.projSerial}`,
            x: ev.x,
            y: ev.y,
            vx: ev.dir * ev.speed,
            vy: 0,
            radius: 24,
            born: now,
            life: 1.5,
            elfBladeWave: true,
            enchant: ev.frost ? "frost" : "arcane",
            facing: ev.dir,
            sourceId: p.id,
            damage: ev.damage,
            color: ev.frost ? 0x80e8ff : 0xffe596,
          });
          app.sfx.play("heavySlash");
          break;
        case "star-pull":
          this.princessArt?.addBurst({
            kind: "star-pull",
            x: ev.x,
            y: ev.y,
            born: now,
            dur: 0.45,
            color: 0xc792ff,
          });
          app.sfx.play("bind");
          if (
            Math.abs(this.x - ev.x) <= ev.radius &&
            now - this.dashAt >= 0.22 &&
            !this.doll.state.active
          ) {
            if (ev.duration) {
              p.starPull = { x: ev.x, until: now + ev.duration };
            } else {
              this.vx += Math.sign(ev.x - this.x) * 280;
            }
            this.spawnFloatText(t("float.starPull"), this.x, this.y - 76, "#e4bdff");
          }
          break;
        case "arrow-rain": {
          const d = ev.delay ?? 0;
          this.elfHazards.push({
            id: `prain-${++this.projSerial}`,
            kind: "arrow-rain",
            x: ev.x,
            y: ev.y,
            radius: 44,
            born: now,
            at: now + 0.65 + d,
            end: now + 1.05 + d,
            hit: false,
            sourceId: p.id,
            damage: ev.damage,
          });
          app.sfx.play("elfArrowRain");
          break;
        }
        case "tactic-callout": {
          const color =
            ev.tag === "parry-read"
              ? "#ff9cc8"
              : ev.tag === "shield-poise"
                ? "#d8b4ff"
                : "#ffe7a3";
          this.spawnFloatText(ev.text, ev.x, ev.y - p.lift - 122, color);
          app.sfx.play("ui", ev.tag === "parry-read" ? 760 : 660);
          break;
        }
        case "blink-flash":
          this.princessArt?.addBurst({
            kind: "blink-flash",
            fromX: ev.fromX,
            x: ev.toX,
            y: ev.y,
            born: now,
            dur: 0.32,
            color: 0xf7b0e0,
          });
          app.sfx.play("blink");
          break;
        case "awaken":
          app.sfx.play("bossRoar");
          app.sfx.play("princessVerdict");
          this.spawnFloatText(
            t("princess.awaken"),
            ev.x,
            ev.y - p.lift - 115,
            "#f9a4d8",
          );
          toast(t("toast.princessPhase2"));
          if (!app.reduced) {
            this.hitPause = Math.max(this.hitPause, 0.18);
            this.slowLeft = Math.max(this.slowLeft, 0.3);
            this.skillArt.flash(now, 1);
            if (app.preferences.shake) this.cameras.main.shake(380, 0.011);
          }
          break;
        case "defeated":
          this.onPrincessDefeated(p, now);
          break;
      }
    }
  }

export function onPrincessDefeated(this: JourneySceneContext, p: ElvenPrincess, now: number) {
    if (this.princessDefeatOfferAt > 0) return;
    p.starPull = undefined;
    this.thunderBolts = this.thunderBolts.filter((b) => b.sourceId !== p.id);
    this.knightSnares = this.knightSnares.filter((s) => s.sourceId !== p.id);
    this.elfHazards = this.elfHazards.filter((h) => h.sourceId !== p.id);
    // A reflected projectile can finish the duel inside the projectile loop.
    // Expire hostile shots in place so the loop's indices stay valid.
    for (const shot of this.projectiles) {
      if (shot.sourceId === p.id && !shot.reflected) shot.life = 0;
    }
    app.gradeBanner = null;
    recordBestiary(app.save, "boss:elf-princess");
    const beforeTier = Math.floor(app.save.beads.length / 20);
    let addedBeads = 0;
    for (let k = 0; k < 10; k++) {
      if (collect(app.save, `princess-bead-${k}`)) addedBeads++;
    }
    this.checkBeadResonance(beforeTier);
    const legacyEntry =
      "晨星王女 · 艾蕾诺亚：双槽共鸣在晨露剑舞前崩散，王女收起巡庭细剑轻叹：「未借宝具、亦未逾界约之限，单以剑与双咏而论，今夜是你胜了——他日若登云巅王城，再见我真正之锋。」";
    const encodedEntry = encodeLog("log.princessDefeated");
    if (!app.save.logs.includes(legacyEntry) && !app.save.logs.includes(encodedEntry)) {
      app.save.logs.push(encodedEntry);
    }
    if (
      app.pendingPrincessBoonSeed !== null &&
      !app.save.pendingBoonSeeds?.includes(app.pendingPrincessBoonSeed)
    ) {
      app.save.pendingBoonSeeds = [
        ...(app.save.pendingBoonSeeds ?? []),
        app.pendingPrincessBoonSeed,
      ];
    }
    this.hp = this.maxHp;
    this.energy = 100;
    this.effects.burst(p.x, p.y - 45, now, "awaken", app.reduced);
    app.sfx.play("victory");
    if (!app.reduced) {
      this.slowLeft = Math.max(this.slowLeft, 0.45);
      this.skillArt.flash(now, 1);
    }
    this.princessDefeatOfferAt = now + 1.1;
    persist();
    syncBgm(0);
    toast(
      addedBeads > 0
        ? t("princess.wonFirst", { beads: addedBeads })
        : t("princess.wonAgain"),
    );
    render();
  }

export function stepPrincess(this: JourneySceneContext, now: number, dt: number) {
    const p = this.princess;
    if (!p) return;
    const pct = Math.max(0, Math.min(100, (p.hp / p.maxHp) * 100));
    this.princessTrail = Math.max(pct, this.princessTrail - dt * 18);
    if (p.phase === "defeated") {
      stepElvenPrincess(p, { x: this.x, y: this.y }, dt, now);
      if (this.princessDefeatOfferAt > 0 && now >= this.princessDefeatOfferAt) {
        const seed = app.pendingPrincessBoonSeed;
        this.princessDefeatOfferAt = -999;
        this.princess = null;
        this.princessArt?.hide();
        app.pendingPrincessBoonSeed = null;
        syncBgm(0);
        if (seed !== null) offerBoon(0, { exactSeed: seed });
        else render();
      }
      return;
    }
    if (this.freezePreviewAi) {
      this.stepPreviewPrincessPose(now);
      return;
    }
    const events = stepElvenPrincess(
      p,
      {
        x: this.x,
        y: this.y,
        vx: this.vx,
        vy: this.vy,
        onGround: this.onGround,
      },
      dt,
      now,
    );
    this.handlePrincessEvents(p, events, now);
  }
