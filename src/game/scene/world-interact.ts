import type { JourneySceneContext } from "./scene-context.ts";
import { shouldTriggerMoonDeerCutscene } from "../../content/moon-deer-cutscene.ts";
import { ELVEN_GROUND_GAZE_TEXT, ELVEN_SKY_GATE, elvenGateInspectionText, elvenGroundGazeText, isNearElvenAstrolabeConsole, isNearElvenGroundWaystone } from "../../elven-gate.ts";
import { encodeLog, getLocale, t, tBossName, term, tPrismName, tRoomName, usesChineseSource } from "../../i18n/index.ts";
import { GROUND_Y, memories, type Platform, platforms, type Prism, prisms, ROOM_WIDTH, rooms, ROOMS_PER_REGION, stones } from "../../level";
import { isInOutland, OUTLAND_B1_Y, OUTLAND_ENTRY, outlandMemories, RIFT_GATE_SURFACE } from "../../outland-level.ts";
import { attractPickup } from "../../pickups";
import { collect, defaultTownSave } from "../../state";
import { isInTown } from "../../town/level.ts";
import { recordWindTrial } from "../../trials";
import { windZones } from "../../wind";
import { app, bossCleared, persist, sound, syncBgm, toast } from "../app-state.ts";
import { startMoonDeerCutscene } from "../cutscene-flow.ts";
import { gateRequiredBoss } from "../hud.ts";
import { handlePayTownFine, openTownBounties, openTownNpcDialog, openTownScryDialog } from "../town-modals.ts";
import { render } from "../ui-events.ts";
import { allPlatforms } from "./scene-context.ts";

/** Walking and fast travel share the same first-entry log and guidance. */
export function enterSurfaceRegion(scene: JourneySceneContext) {
  if (isInOutland(scene.x) || isInTown(scene.x)) return;
  const region = Math.min(
    2,
    Math.max(0, Math.floor(scene.x / (ROOM_WIDTH * ROOMS_PER_REGION))),
  );
  // Outland and town can share a clamped index with an unvisited garden.
  scene.region = region;
  if (scene.regionSeen.has(region)) return;
  scene.regionSeen.add(region);

  const keys = ["toast.region0", "toast.region1", "toast.region2"] as const;
  const key = keys[region] ?? keys[0];
  const encoded = encodeLog(key);
  const tip = t(key);
  // Older saves stored translated messages directly.
  const known = [encoded, tip, t(key, undefined, "zh-CN")];
  if (known.some((line) => app.save.logs.includes(line))) return;
  app.save.logs.push(encoded);
  return tip;
}

export function recordVisitedSurfaceRoom(this: JourneySceneContext, roomIndex: number) {
    if (roomIndex < 0 || roomIndex >= rooms.length) return;
    const list = (app.save.visitedRooms ??= [0]);
    if (!list.includes(roomIndex)) list.push(roomIndex);
  }

export function collectBead(this: JourneySceneContext, id: string) {
    const beforeTier = Math.floor(app.save.beads.length / 20);
    if (!collect(app.save, id)) return false;
    this.checkBeadResonance(beforeTier);
    return true;
  }

export function checkBeadResonance(this: JourneySceneContext, beforeTier: number) {
    if (Math.floor(app.save.beads.length / 20) <= beforeTier) return false;
    this.energy = 100;
    this.spawnFloatText(t("float.dewResonance"), this.x, this.y - 82, "#ffeaa7");
    toast(t("toast.beadResonance"));
    app.sfx.play("boon");
    return true;
  }

export function recordTrial(this: JourneySceneContext, room: number, step: "rise" | "turn") {
    if (room < 0 || room >= rooms.length) return;
    const before = app.save.trials.length;
    if (recordWindTrial(app.save.trials, room, step)) {
      const encoded = encodeLog("log.windTrial", { room });
      const count = app.save.trials.filter((x) => x.startsWith("seal-")).length;
      app.save.logs.push(encoded);
      this.effects.burst(this.x, this.y - 35, this.clock, "collect", app.reduced);
      toast(t("toast.windTrialDone", { room: tRoomName(room), count }));
      sound(920);
    }
    if (before !== app.save.trials.length) persist();
  }

export function prismHint(this: JourneySceneContext, p: Prism) {
    if (app.save.lenses.includes(p.id)) return t("prism.done");
    if (p.mechanic === "reflect")
      return t("prism.rotate", {
        cur: ["↑", "→", "↓", "←"][app.save.angles[p.id] ?? 0],
        target: ["↑", "→", "↓", "←"][p.direction],
      });
    const bindCost = this.stats.bindCost;
    if (p.mechanic === "hold") {
      if (
        platforms.some(
          (v) => v.receiver === p.id && (v.frozen ?? 0) > this.clock,
        )
      )
        return t("prism.leafReady");
      return this.energy < bindCost
        ? t("prism.leafWait", { cost: bindCost })
        : t("prism.leafNeed");
    }
    if (p.mechanic === "guard") {
      if (
        !this.enemies.some(
          (e) => e.guard === p.id && e.hp > 0 && e.bound <= this.clock,
        )
      )
        return t("prism.guardReady");
      return this.energy < bindCost
        ? t("prism.guardWait", { cost: bindCost })
        : t("prism.guardNeed");
    }
    return t("prism.light", {
      name: usesChineseSource(getLocale()) ? tPrismName(p.id, p.room, p.order) : term("dew-prism"),
    });
  }

export function activatePrism(this: JourneySceneContext, p: Prism) {
    if (app.save.lenses.includes(p.id)) {
      toast(t("toast.prismDone"));
      return;
    }
    if (p.order > 0 && !app.save.lenses.includes(`lens-${p.room}-${p.order - 1}`)) {
      toast(t("toast.prismLocked"));
      return;
    }
    if (
      p.mechanic === "hold" &&
      !platforms.some(
        (v) => v.receiver === p.id && (v.frozen ?? 0) > this.clock,
      )
    ) {
      toast(t("toast.prismNeedLeaf"));
      return;
    }
    if (
      p.mechanic === "guard" &&
      this.enemies.some(
        (e) => e.guard === p.id && e.hp > 0 && e.bound <= this.clock,
      )
    ) {
      toast(t("toast.prismGuarded"));
      return;
    }
    if (p.mechanic === "reflect") {
      app.save.angles[p.id] = ((app.save.angles[p.id] ?? 0) + 1) % 4;
      sound(430);
      persist();
      if (app.save.angles[p.id] !== p.direction) {
        toast(t("toast.prismTurn"));
        return;
      }
    }
    app.save.lenses.push(p.id);
    this.hp = Math.min(this.maxHp, this.hp + 1);
    this.energy = 100;
    if (this.stats.synergyEternalDew && this.dewShield < 1) {
      this.dewShield = 1;
      this.spawnFloatText(t("float.dewShield"), p.x, p.y - 118, "#a8f7dc");
    }
    this.effects.burst(p.x, p.y - 67, this.clock, "collect", app.reduced);
    this.spawnFloatText(t("float.fullLightHeart"), p.x, p.y - 95, "#b8f7d4");
    app.sfx.play("boon");
    const encoded = encodeLog("log.prismLit", {
      room: p.room,
      prismId: p.id,
      order: p.order,
    });
    const legacyEntry = `${rooms[p.room].name} · ${p.name}已点亮。`;
    if (
      !app.save.logs.includes(encoded) &&
      !app.save.logs.includes(legacyEntry)
    ) {
      app.save.logs.push(encoded);
    }
    toast(
      p.room === 0
        ? [
            t("prism.lit0"),
            t("prism.lit1"),
            t("prism.lit2"),
            t("prism.lit3"),
          ][p.order]
        : p.order === 3
          ? t("prism.litDone")
          : [t("prism.dirLeft"), t("prism.dirMid"), t("prism.dirDrop")][
              p.order
            ],
    );
    persist();
  }

export function notifyClosedGate(this: JourneySceneContext, roomIndex: number, now: number) {
    if (now - this.gateToastAt < 2.5) return;
    this.gateToastAt = now;
    const bossName = tBossName(gateRequiredBoss(roomIndex));
    toast(t("toast.closedGate", { name: bossName }));
  }

export function activePlatforms(this: JourneySceneContext): Platform[] {
    if (this.town && (isInTown(this.x) || this.town.plane !== "exterior")) {
      return [...this.town.getPlatforms(app.save), platforms[0]];
    }
    return allPlatforms;
  }

export function stepWorldInteractions(this: JourneySceneContext, now: number, dt: number, inOutNow: boolean, locked: boolean) {
    this.beads.forEach((b) => {
      if (Math.abs(this.x - b.x) > 100) return;
      if (!this.collected.has(b.id) && attractPickup(b, this, dt)) {
        const beforeTier = Math.floor(app.save.beads.length / 20);
        collect(app.save, b.id);
        this.effects.burst(b.x, b.y, now, "collect", app.reduced);
        this.pickupCount = now - this.pickupAt < 1.2 ? this.pickupCount + 1 : 1;
        this.pickupAt = now;
        if (this.checkBeadResonance(beforeTier)) {
          // Resonance helper handles refill, toast, float text, and sound.
        } else if (now - this.pickupSoundAt > 0.12) {
          app.sfx.play("bead", 760 + Math.min(8, this.pickupCount) * 35);
          this.pickupSoundAt = now;
        }
      }
    });
    const prism = prisms.find(
      (p) => Math.abs(this.x - p.x) < 70 && Math.abs(this.y - p.y) < 65,
    );
    const interact = stones.findIndex(
      (s) => Math.abs(this.x - s.x) < 85 && Math.abs(this.y - s.y) < 90,
    );
    const memory = [...memories, ...outlandMemories].find(
      (m) => Math.abs(this.x - m.x) < 90 && Math.abs(this.y - m.y) < 85,
    );
    const nearSurfaceRiftGate =
      !!app.save.outlandGateUnlocked &&
      !this.lockedEncounter &&
      !this.arena &&
      Math.abs(this.x - RIFT_GATE_SURFACE.x) < 95 &&
      Math.abs(this.y - RIFT_GATE_SURFACE.y) < 90;
    const nearOutlandReturn =
      Math.abs(this.x - OUTLAND_ENTRY.x) < 95 &&
      Math.abs(this.y - OUTLAND_ENTRY.y) < 90;
    const nearElvenGround = isNearElvenGroundWaystone(this.x, this.y);
    const nearElvenSummit = isNearElvenAstrolabeConsole(this.x, this.y);
    const vaneNearby = windZones.find(
      (z) =>
        z.push !== 0 &&
        Math.abs(this.x - z.x - z.w / 2) < 85 &&
        Math.abs(this.y - z.y - z.h) < 110,
    );
    const nearRoom0Banner =
      !inOutNow &&
      !isInTown(this.x) &&
      app.save.town?.intelStance === "honest" &&
      Math.abs(this.x - 500) < 105 &&
      Math.abs(this.y - GROUND_Y) < 90;
    const nearOutlandScoutOrb =
      inOutNow &&
      app.save.town?.intelStance === "misdirect" &&
      !app.save.town?.outlandOrbShattered &&
      Math.abs(this.x - 40380) < 85 &&
      Math.abs(this.y - OUTLAND_B1_Y) < 90;
    this.label.setVisible(
      interact >= 0 || !!memory || !!prism || !!vaneNearby || nearOutlandScoutOrb,
    );
    if (interact >= 0) {
      const s = stones[interact];
      this.label
        .setPosition(s.x, s.y - 165)
        .setText(
          app.save.stones.includes(interact)
            ? t("stone.rest", { name: t(`monument.${interact}.name`) })
            : t("stone.awaken", { name: t(`monument.${interact}.name`) }),
        );
    } else if (prism) {
      this.label
        .setPosition(
          prism.x,
          prism.y -
            (this.enemies.some(
              (e) =>
                e.hp > 0 &&
                !e.dormant &&
                Math.abs(e.x - prism.x) < 200 &&
                Math.abs(e.floor - prism.y) < 70,
            )
              ? 165
              : 110),
        )
        .setText(this.prismHint(prism));
    } else if (nearOutlandScoutOrb) {
      this.label
        .setPosition(40380, OUTLAND_B1_Y - 122)
        .setText(t("prompt.outlandOrb"));
    } else if (memory)
      this.label
        .setPosition(memory.x, memory.y - 96)
        .setText(t("prompt.readMemory"));
    else if (vaneNearby) {
      this.label
        .setPosition(
          vaneNearby.x + vaneNearby.w / 2,
          vaneNearby.y + vaneNearby.h - 135,
        )
        .setText(t("prompt.flipWind"));
    }
    const act1Ready = bossCleared("dew-crown");
    if (act1Ready && this.x > 3480 && this.x < 3720) {
      this.label
        .setVisible(true)
        .setPosition(3600, 918)
        .setText(t("prompt.act1Complete"));
    }
    if (
      act1Ready &&
      Math.abs(this.x - 12080) < 85 &&
      Math.abs(this.y - 1100) < 60
    ) {
      this.label
        .setVisible(true)
        .setPosition(12080, 948)
        .setText(t("prompt.revisitGarden"));
    }
    if (nearSurfaceRiftGate) {
      this.label
        .setVisible(true)
        .setPosition(RIFT_GATE_SURFACE.x, RIFT_GATE_SURFACE.y - 120)
        .setText(t("prompt.enterOutland"));
    }
    if (nearOutlandReturn) {
      this.label
        .setVisible(true)
        .setPosition(OUTLAND_ENTRY.x, OUTLAND_ENTRY.y - 120)
        .setText(t("prompt.returnBridge"));
    }
    if (!this.label.visible && nearElvenSummit) {
      this.label
        .setVisible(true)
        .setPosition(ELVEN_SKY_GATE.x, ELVEN_SKY_GATE.platformY - 122)
        .setText(t("elvenGate.promptAstrolabe"));
    } else if (!this.label.visible && nearElvenGround) {
      this.label
        .setVisible(true)
        .setPosition(ELVEN_SKY_GATE.waystoneX, ELVEN_SKY_GATE.groundY - 126)
        .setText(t("elvenGate.promptWaystone"));
    }
    if (!this.label.visible && nearRoom0Banner) {
      this.label
        .setVisible(true)
        .setPosition(500, GROUND_Y - 122)
        .setText(t("elvenGate.promptSurveyFlag"));
    }
    const discovery = isInTown(this.x) ? this.town?.trackDiscovery(this.x, app.save) : null;
    if (discovery?.completedAll) {
      app.sfx.play("boon");
      if (discovery.signetGranted) {
        this.hp = Math.min(this.maxHp, this.hp + 1);
      }
      toast(
        discovery.signetGranted
          ? t("town.toast.exploreAllSignet")
          : t("town.toast.exploreAll"),
      );
      persist();
    }
    const townPrompt = this.town
      ? this.town.getInteractPrompt(this.x, this.y, app.save)
      : null;
    const gatePriority = !app.save.town?.gateOpened && this.x < 145 && !!townPrompt;
    if (townPrompt && (gatePriority || !this.label.visible)) {
      this.label
        .setVisible(true)
        .setPosition(gatePriority ? 100 : this.x, gatePriority ? 985 : this.y - 112)
        .setText(townPrompt);
    }
    if (!locked && !this.skillPose && this.pressed("F")) {
      const townInteract = this.town?.tryInteract(this.x, this.y, app.save);
      if (townInteract) {
        if (townInteract.type === "open-gate") {
          app.save.town = { ...(app.save.town ?? defaultTownSave()), gateOpened: true };
          app.sfx.play(townInteract.sfx);
          this.applyOutlandBounds(true);
          toast(townInteract.message);
          persist();
          render();
          return;
        }
        if (townInteract.type === "npc") {
          app.sfx.play("ui", 480);
          openTownNpcDialog(townInteract.npcId);
          persist();
          return;
        }
        if (townInteract.type === "scry") {
          this.effects.burst(
            townInteract.spot.targetX,
            townInteract.spot.targetY,
            now,
            "collect",
            app.reduced,
          );
          openTownScryDialog(townInteract.spot, townInteract.intelAdded);
          persist();
          return;
        }
        if (townInteract.type === "open-bounties") {
          app.sfx.play("ui", 520);
          openTownBounties();
          return;
        }
        if (townInteract.type === "portal") {
          this.lockedEncounter = undefined;
          this.encounterMetrics = undefined;
          this.clearTransientCombat();
          this.x = townInteract.x;
          this.y = townInteract.y;
          this.vx = 0;
          this.vy = 0;
          this.onGround = true;
          this.groundIndex = -1;
          this.safe = { x: townInteract.x, y: townInteract.y };
          app.save.town = {
            ...(app.save.town ?? defaultTownSave()),
            plane: townInteract.plane,
          };
          this.applyOutlandBounds(true);
          this.resetAnimations();
          this.framing.reset();
          if (!app.reduced) this.cameras.main.fadeIn(220, 12, 22, 26);
          app.sfx.play(townInteract.sfx);
          toast(t("toast.enterPortal", { label: townInteract.message }));
          persist();
          render();
          return;
        }
        if (townInteract.type === "wanted-fine") {
          handlePayTownFine(townInteract);
          return;
        }
        if (townInteract.type === "landmark") {
          if (townInteract.healHero) {
            this.hp = this.maxHp;
            this.energy = 100;
          }
          if (townInteract.sfx) {
            app.sfx.play(townInteract.sfx);
            this.effects.burst(this.x, this.y - 48, now, "awaken", app.reduced);
          }
          toast(`${townInteract.title}：${townInteract.message}`);
          persist();
          render();
          return;
        }
      } else if (nearSurfaceRiftGate) {
        this.lockedEncounter = undefined;
        this.encounterMetrics = undefined;
        this.clearTransientCombat();
        this.x = OUTLAND_ENTRY.x;
        this.y = OUTLAND_ENTRY.y;
        this.vx = 0;
        this.vy = 0;
        this.onGround = true;
        this.groundIndex = -1;
        this.safe = { x: OUTLAND_ENTRY.x, y: OUTLAND_ENTRY.y };
        this.applyOutlandBounds(true);
        this.resetAnimations();
        this.framing.reset();
        persist();
        syncBgm(0);
        app.sfx.play("blink");
        toast(t("toast.enterOutland"));
        return;
      }
      if (nearOutlandReturn) {
        this.lockedEncounter = undefined;
        this.encounterMetrics = undefined;
        this.clearTransientCombat();
        this.x = RIFT_GATE_SURFACE.x;
        this.y = RIFT_GATE_SURFACE.y;
        this.vx = 0;
        this.vy = 0;
        this.onGround = true;
        this.groundIndex = -1;
        this.safe = { x: RIFT_GATE_SURFACE.x, y: RIFT_GATE_SURFACE.y };
        this.applyOutlandBounds(true);
        this.resetAnimations();
        this.framing.reset();
        persist();
        syncBgm(0);
        app.sfx.play("blink");
        toast(t("toast.returnBridge"));
        return;
      }
      if (
        act1Ready &&
        Math.abs(this.x - 12080) < 85 &&
        Math.abs(this.y - 1100) < 60
      ) {
        this.x = 3760;
        this.resetAnimations();
        this.y = 1100;
        this.vx = 0;
        this.vy = 0;
        this.safe = { x: this.x, y: this.y };
        this.framing.reset();
        persist();
        toast(t("toast.revisitGarden"));
        return;
      }
      if (this.x > 3480 && this.x < 3720 && act1Ready) {
        this.x = 12080;
        this.resetAnimations();
        this.y = 1100;
        this.vx = 0;
        this.vy = 0;
        this.safe = { x: this.x, y: this.y };
        this.framing.reset();
        persist();
        toast(t("toast.act1Done"));
        return;
      }
      const vane = windZones.find(
        (z) =>
          z.push !== 0 &&
          Math.abs(this.x - z.x - z.w / 2) < 85 &&
          Math.abs(this.y - z.y - z.h) < 110,
      );
      if (vane && interact < 0 && !prism && !memory) {
        const restoring = now < (this.windTurns[vane.id] ?? -1);
        this.windTurns[vane.id] = restoring ? -1 : now + 8;
        this.effects.burst(
          vane.x + vane.w / 2,
          vane.y + vane.h - 60,
          now,
          "collect",
          app.reduced,
        );
        toast(
          restoring
            ? t("toast.windflowerReset")
            : t("toast.windflowerFlip"),
        );
        sound(restoring ? 680 : 540);
        this.recordTrial(Math.floor(this.x / ROOM_WIDTH), "turn");
      } else if (interact >= 0) {
        if (interact === 0 && this.guardian.hp > 0) {
          toast(t("toast.stoneSealed"));
          return;
        }
        if (!app.save.stones.includes(interact)) {
          app.save.stones.push(interact);
          this.framing.focusOn(stones[interact].x, stones[interact].y, now);
          this.effects.burst(
            stones[interact].x,
            stones[interact].y - 87,
            now,
            "awaken",
            app.reduced,
          );
          app.save.checkpoint = interact + 1;
          app.save.checkpointAt = {
            x: stones[interact].x - 65,
            y: stones[interact].y,
          };
          this.safe = { ...app.save.checkpointAt };
          app.save.logs.push(encodeLog("log.stone", { index: interact }));
          this.hp = this.maxHp;
          this.energy = 100;
          app.sfx.play("heal");
          persist();
          toast(t(`stone.story.${interact}`));
        } else {
          this.hp = this.maxHp;
          this.energy = 100;
          app.save.checkpoint = interact + 1;
          app.save.checkpointAt = {
            x: stones[interact].x - 65,
            y: stones[interact].y,
          };
          this.safe = { ...app.save.checkpointAt };
          this.chilledUntil = -999;
          this.snaredUntil = -999;
          this.frozenUntil = -999;
          this.freezeStruggleCount = 0;
          this.effects.burst(this.x, this.y - 32, now, "collect", app.reduced);
          persist();
          app.sfx.play("heal");
          toast(
            t("stone.healed", { name: t(`monument.${interact}.name`), story: t(`stone.story.${interact}`) }),
          );
        }
      } else if (prism) {
        this.activatePrism(prism);
      } else if (nearOutlandScoutOrb) {
        app.sfx.play("shieldBreak");
        this.effects.burst(40380, OUTLAND_B1_Y - 64, now, "awaken", app.reduced);
        this.energy = Math.min(100, this.energy + 20);
        this.dewShield = Math.max(this.dewShield, 1);
        app.save.town = {
          ...(app.save.town ?? defaultTownSave()),
          outlandOrbShattered: true,
        };
        persist();
        toast(
          t("town.toast.warningOrb"),
        );
      } else if (memory) {
        let logEntry = memory.text;
        let locMemory = memory.text;
        const setStaticNote = (key: string) => {
          logEntry = encodeLog(key);
          locMemory = t(key);
        };
        if (memory.x === 240) setStaticNote("note.room0Intro");
        else if (memory.x === 385) setStaticNote("note.rafaerel");
        else if (memory.x === 40320) setStaticNote("note.outlandB1");
        else if (memory.x === 44420) setStaticNote("note.outlandShaft");
        else if (memory.x === 44640) setStaticNote("note.outlandB2");
        else {
          const roomIdx = rooms.findIndex((r) => r.x + 150 === memory.x);
          if (roomIdx >= 0) {
            setStaticNote(roomIdx === 0 ? "note.room0Boss" : `note.room${roomIdx}`);
          } else {
            const prismMatch = prisms.find(
              (p) => p.x + (p.order % 2 ? -120 : 120) === memory.x && p.y === memory.y,
            );
            if (prismMatch) {
              const bodyKey = `note.prism${Math.floor(prismMatch.room / 2)}`;
              logEntry = encodeLog("log.notePrism", {
                room: prismMatch.room,
                prismId: prismMatch.id,
                prismOrder: prismMatch.order,
                bodyKey,
              });
              locMemory = t("log.notePrism", {
                room: tRoomName(prismMatch.room),
                prism: tPrismName(
                  prismMatch.id,
                  prismMatch.room,
                  prismMatch.order,
                ),
                body: t(bodyKey),
              });
            }
          }
        }
        if (!app.save.logs.includes(logEntry) && !app.save.logs.includes(memory.text)) {
          app.save.logs.push(logEntry);
        }
        toast(locMemory);
        persist();
      } else if (nearElvenSummit) {
        const info = elvenGateInspectionText(app.save);
        this.elvenGatePulseAt = now;
        app.sfx.play(info.royalResonance ? "victory" : "boon");
        this.effects.burst(
          ELVEN_SKY_GATE.x,
          ELVEN_SKY_GATE.platformY - 62,
          now,
          info.royalResonance ? "awaken" : "collect",
          app.reduced,
        );
        const encSummit = encodeLog(info.logKey);
        const zhSummit = t(info.logKey, undefined, "zh-CN");
        const enSummit = t(info.logKey, undefined, "en-US");
        if (
          !app.save.logs.includes(encSummit) &&
          !app.save.logs.includes(zhSummit) &&
          !app.save.logs.includes(enSummit) &&
          !app.save.logs.includes(info.log)
        ) {
          app.save.logs.push(encSummit);
        }
        toast(info.body);
        persist();
      } else if (nearElvenGround) {
        this.elvenGazeUntil = now + 2.8;
        this.elvenGatePulseAt = now;
        app.sfx.play("boon");
        this.effects.burst(
          ELVEN_SKY_GATE.waystoneX,
          ELVEN_SKY_GATE.groundY - 64,
          now,
          "collect",
          app.reduced,
        );
        const gaze = elvenGroundGazeText();
        const encGround = encodeLog("elvenGate.groundLog");
        const zhGround = t("elvenGate.groundLog", undefined, "zh-CN");
        const enGround = t("elvenGate.groundLog", undefined, "en-US");
        if (
          !app.save.logs.includes(encGround) &&
          !app.save.logs.includes(zhGround) &&
          !app.save.logs.includes(enGround) &&
          !app.save.logs.includes(ELVEN_GROUND_GAZE_TEXT.log)
        ) {
          app.save.logs.push(encGround);
        }
        toast(gaze.toast);
        persist();
      } else if (nearRoom0Banner) {
        app.sfx.play("boon");
        this.effects.burst(500, GROUND_Y - 64, now, "collect", app.reduced);
        toast(t("town.toast.surveyFlag"));
      }
    }
    if (isInTown(this.x)) {
      this.roomBannerAt = -999;
      this.lastRoom = -1;
    } else if (!isInOutland(this.x) && !isInTown(this.x)) {
      const roomIndex = Math.min(
        rooms.length - 1,
        Math.max(0, Math.floor(this.x / ROOM_WIDTH)),
      );
      this.recordVisitedSurfaceRoom(roomIndex);
      if (roomIndex !== this.lastRoom) {
        this.lastRoom = roomIndex;
        this.roomBannerIndex = roomIndex;
        this.roomBannerAt = now;
      }
    } else if (isInOutland(this.x)) {
      if (!app.save.outlandVisited) {
        app.save.outlandVisited = true;
        persist();
      }
      const outRoom = this.y >= 1520 ? 7 : 6;
      if (outRoom !== this.lastRoom) {
        this.lastRoom = outRoom;
        this.roomBannerIndex = outRoom;
        this.roomBannerAt = now;
      }
      if (
        app.save.town?.intelStance === "misdirect" &&
        !app.save.town?.outlandOrbShattered &&
        !this.outlandMisdirectTriggered &&
        Math.abs(this.x - 40380) < 160 &&
        this.y < 1520
      ) {
        this.outlandMisdirectTriggered = true;
        app.sfx.play("moonScan");
        this.effects.burst(40380, OUTLAND_B1_Y - 64, now, "awaken", app.reduced);
        for (const e of this.enemies) {
          if (
            isInOutland(e.x) &&
            e.hp > 0 &&
            !e.dormant &&
            e.floor < 1520 &&
            Math.abs(e.x - 40380) <= 1500
          ) {
            e.phase = "alert";
            e.seenAt = now;
          }
        }
        toast(
          t("toast.outlandWard"),
        );
      }
    }
    for (const b of this.bosses) {
      const target = Math.max(0, Math.min(100, (b.hp / b.maxHp) * 100));
      const key = String(b.id);
      const cur = this.bossTrail.get(key) ?? target;
      this.bossTrail.set(
        key,
        cur > target ? Math.max(target, cur - dt * 28) : target,
      );
    }
    const regionTip = enterSurfaceRegion(this);
    if (regionTip) toast(regionTip);
    if (
      !app.moonDeerDialog &&
      !this.freezePreviewAi &&
      !isInOutland(this.x) &&
      shouldTriggerMoonDeerCutscene(app.save, this.x, this.y, this.onGround)
    ) {
      startMoonDeerCutscene(this);
    }
  }
