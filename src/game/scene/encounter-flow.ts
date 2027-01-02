import type { JourneySceneContext } from "./scene-context.ts";
import { BOSS_ORDER, BOSSES, type BossId } from "../../content/bosses.ts";
import { computeEliteMaxHp, ELITES } from "../../content/elites.ts";
import { creatureTuning, type Enemy, reviveCreature } from "../../creature";
import { encodeLog, t, tBossName, term, tRoomName } from "../../i18n/index.ts";
import { beadId, combatProps, type CreatureSpawn, type Encounter, encounterBounds, encounters, enemySpawns, GROUND_Y, platforms, ROOM_WIDTH, rooms, ROOMS_PER_REGION, samplePlatformHeight, stones, WORLD_WIDTH } from "../../level";
import { isInOutland, OUTLAND_B2_Y, OUTLAND_ORIGIN_X, OUTLAND_WIDTH, RIFT_GATE_SURFACE } from "../../outland-level.ts";
import { shouldTriggerPrincess } from "../../princess";
import { collect, type EncounterGrade, recordGrade } from "../../state";
import { isInTown, isValidTownPosition, type TownPlane } from "../../town/level.ts";
import { app, closeTownModals, persist, sound, syncBgm, toast } from "../app-state.ts";
import { computeBoonSeed, offerBoon } from "../boon-flow.ts";
import { render } from "../ui-events.ts";
import { allEncounters, allPlatforms, allWildSpawns } from "./scene-context.ts";
import { enterSurfaceRegion } from "./world-interact.ts";
import Phaser from "phaser";

export function clearTransientCombat(this: JourneySceneContext) {
    this.projectiles = [];
    this.groundWaves = [];
    this.venomPools = [];
    this.thunderBolts = [];
    this.lotusMines = [];
    this.knightSnares = [];
    this.elfHazards = [];
    this.witchHazards = [];
    this.frostPillars = [];
    this.chimeBells = [];
    this.chimeUpdrafts = [];
    this.chimePulses = [];
    this.prismMirrors = [];
    this.prismBeams = [];
    this.abyssPrisms = [];
    this.assassinHurtAt = -999;
    this.assassinShadowStrikeUntil = -999;
    this.shoveUntil = -999;
    this.shoveVx = 0;
    this.outlandMisdirectTriggered = false;
    this.snaredUntil = -999;
    this.snareBreakUntil = -999;
    this.snareStruggleAt = -999;
    this.snareBreakAt = -999;
    this.heavyWaveFor = -1;
    this.cooldownRefundFor = -1;
    this.chilledUntil = -999;
    this.deflectedUntil = -999;
    this.deflectedAt = -999;
    this.stunnedUntil = -999;
    this.stunImmuneUntil = -999;
    this.frozenUntil = -999;
    this.freezeImmuneUntil = -999;
    this.freezeStruggleAt = -999;
    this.freezeBreakAt = -999;
    this.freezeStruggleCount = 0;
    this.statusPreview = undefined;
    this.drops = [];
    this.princess = null;
    this.princessArt?.hide();
    this.princessDefeatOfferAt = -999;
    app.princessChoice = null;
    app.pendingPrincessBoonSeed = null;
  }

export function purgeMirageClones(this: JourneySceneContext) {
    this.enemies = this.enemies.filter((e) => !e.mirageOf);
    this.creatures?.prune(new Set(this.enemies.map((e) => e.id)));
  }

export function resetTitleVisuals(this: JourneySceneContext) {
    this.lockedEncounter = undefined;
    this.encounterMetrics = undefined;
    this.activeRematch = undefined;
    this.princess = null;
    this.princessArt?.hide();
    this.moonDeerG?.clear().setVisible(false);
    this.moonDeerAir?.clear().setVisible(false);
    this.terrainG?.clear().setVisible(false);
    this.windArt?.draw(this.clock, this.cameras.main, this, app.reduced, false, this.windTurns, false);
  }

export function warpToRoom(this: JourneySceneContext, roomIndex: number) {
    const r = rooms[roomIndex];
    if (!r) return;
    closeTownModals();
    this.activeRematch = undefined;
    this.lockedEncounter = undefined;
    this.encounterMetrics = undefined;
    this.clearTransientCombat();
    this.purgeMirageClones();
    this.town?.clearTransientCombat(app.save, this.clock);
    this.spawnBosses();
    this.x = r.x + 140;
    this.y = GROUND_Y;
    this.vx = 0;
    this.vy = 0;
    this.onGround = false;
    this.groundIndex = -1;
    this.airJumps = this.stats.maxAirJumps;
    this.safe = { x: this.x, y: this.y };
    this.lastRoom = roomIndex;
    this.roomBannerIndex = roomIndex;
    this.roomBannerAt = this.clock;
    this.recordVisitedSurfaceRoom(roomIndex);
    // Out-of-combat fast travel acts as a full rest, matching monument recovery.
    this.hp = this.maxHp;
    this.energy = 100;
    this.dashAt = -999;
    this.attackAt = -999;
    this.bindAt = -999;
    this.applyOutlandBounds(true);
    this.clearInput();
    this.effects.reset();
    this.resetAnimations();
    this.framing.reset();
    const regionTip = enterSurfaceRegion(this);
    persist();
    syncBgm(0);
    app.sfx.play("boon");
    const warped = t("toast.warped", { name: tRoomName(roomIndex) });
    toast(regionTip ? `${warped} · ${regionTip}` : warped);
  }

export function rematchEncounter(this: JourneySceneContext, arenaId: string) {
    const a = allEncounters.find((item) => item.id === arenaId);
    if (!a) return;
    closeTownModals();
    const bounds = encounterBounds(a);
    this.activeRematch = undefined;
    this.lockedEncounter = undefined;
    this.encounterMetrics = undefined;
    this.clearTransientCombat();
    this.purgeMirageClones();
    this.town?.clearTransientCombat(app.save, this.clock);
    this.spawnBosses();
    this.encountered.delete(a.id);
    this.secondWave.delete(a.id);
    this.encounterCleared.delete(a.id);
    this.princessTriggered.delete(a.id);
    for (const e of this.enemies) {
      if (e.arena !== a.id) continue;
      reviveCreature(e, this.clock);
      e.dormant = true;
    }
    this.x = bounds.left + 80;
    this.y = a.y;
    this.applyOutlandBounds(true);
    this.vx = 0;
    this.vy = 0;
    this.onGround = false;
    this.groundIndex = -1;
    this.airJumps = this.stats.maxAirJumps;
    this.safe = { x: this.x, y: this.y };
    this.lastRoom = a.room;
    this.roomBannerIndex = a.room;
    this.roomBannerAt = this.clock;
    if (a.room < rooms.length) this.recordVisitedSurfaceRoom(a.room);
    else if (!app.save.outlandVisited) app.save.outlandVisited = true;
    this.hp = this.maxHp;
    this.energy = 100;
    this.hurtAt = -999;
    this.blinkAt = -999;
    this.parryAt = -999;
    this.invulnUntil = this.clock + 1.2;
    this.attackAt = -999;
    this.dashAt = -999;
    this.bindAt = -999;
    this.hitPause = 0;
    this.clearInput();
    this.effects.reset();
    this.resetAnimations();
    this.framing.reset();
    if (!isInOutland(this.x) && !isInTown(this.x)) {
      this.region = Math.min(2, Math.max(0, Math.floor(this.x / (ROOM_WIDTH * ROOMS_PER_REGION))));
    }
    persist();
    syncBgm(0);
    app.sfx.play("boon");
  }

export function rematchPrincess(this: JourneySceneContext, encounterId?: string, preservedBoonSeed: number | null = null) {
    closeTownModals();
    const a =
      (encounterId
        ? allEncounters.find((e) => e.id === encounterId)
        : undefined) ??
      encounters.find((e) =>
        e.wave2.some((w) => w.elite?.startsWith("elf-")),
      ) ??
      encounters[encounters.length - 1];
    const bounds = encounterBounds(a);
    app.gradeBanner = null;
    this.activeRematch = undefined;
    this.lockedEncounter = undefined;
    this.encounterMetrics = undefined;
    this.clearTransientCombat();
    this.purgeMirageClones();
    this.town?.clearTransientCombat(app.save, this.clock);
    this.spawnBosses();
    this.x = bounds.left + 120;
    this.y = a.y;
    this.applyOutlandBounds(true);
    this.vx = 0;
    this.vy = 0;
    this.onGround = false;
    this.groundIndex = -1;
    this.airJumps = this.stats.maxAirJumps;
    this.safe = { x: this.x, y: this.y };
    this.lastRoom = a.room;
    this.roomBannerIndex = a.room;
    this.roomBannerAt = this.clock;
    this.clearInput();
    this.effects.reset();
    this.resetAnimations();
    this.framing.reset();
    this.spawnPrincess(a.id, bounds, false, preservedBoonSeed);
    syncBgm(0);
    toast(t("toast.rematchPrincess"));
  }

export function rematchBoss(this: JourneySceneContext, bossId: BossId) {
    const profile = BOSSES[bossId];
    if (!profile) return;
    closeTownModals();
    app.gradeBanner = null;
    this.encounterMetrics = undefined;
    this.activeRematch = bossId;
    this.lockedEncounter = undefined;
    this.clearTransientCombat();
    this.purgeMirageClones();
    this.town?.clearTransientCombat(app.save, this.clock);
    this.spawnBosses();
    this.x = profile.left + 80;
    this.y = profile.y;
    this.applyOutlandBounds(true);
    this.vx = 0;
    this.vy = 0;
    this.onGround = false;
    this.groundIndex = -1;
    this.airJumps = this.stats.maxAirJumps;
    this.safe = { x: this.x, y: this.y };
    this.lastRoom = profile.room;
    this.roomBannerIndex = profile.room;
    this.roomBannerAt = this.clock;
    this.hp = this.maxHp;
    this.energy = 100;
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
    if (!isInOutland(this.x) && !isInTown(this.x)) {
      this.region = Math.min(2, Math.max(0, Math.floor(this.x / (ROOM_WIDTH * ROOMS_PER_REGION))));
    }
    syncBgm(0);
    app.sfx.play("boon");
    toast(t("toast.rematchBoss", { name: tBossName(bossId) }));
  }

export function resetWorld(this: JourneySceneContext) {
    this.training =
      !app.save.trainingSkipped &&
      (!app.save.skillTutorial || !!app.save.trainingReopened);
    this.trainingHits.clear();
    this.elevatorCooldownUntil = -999;
    this.activeRematch = undefined;
    this.spawnBosses();
    this.collectedStamp = -1;
    this.pickupAt = -999;
    this.pickupCount = 0;
    this.pickupSoundAt = -999;
    this.windTurns = {};
    this.guideKey = "";
    this.windRide = null;
    this.guideCacheAt = -999;
    this.framing.reset();
    this.effects?.reset();
    this.resetAnimations();
    this.regionSeen.clear();
    for (const room of app.save.visitedRooms ?? [0]) {
      this.regionSeen.add(Math.floor(room / ROOMS_PER_REGION));
    }
    this.lastGround = -999;
    this.elvenGatePulseAt = -999;
    this.elvenGazeUntil = -999;
    this.lastCameraRegion = "";
    this.saveClock = 0;
    this.label?.setVisible(false);
    this.started = true;
    this.clock = 0;
    this.accumulator = 0;
    this.slowLeft = 0;
    this.launchAt = -999;
    this.hitPause = 0;
    this.punchAt = -999;
    this.punchPower = 0;
    this.blockedToastAt = -999;
    this.attackStyle = 0;
    this.stride = 0;
    this.turnAt = -999;
    this.brakeAt = -999;
    this.previousMove = 0;
    this.airJumps = this.stats.maxAirJumps;
    this.airJumpAt = -999;
    this.dashLungeAt = -999;
    this.healAt = -999;
    this.riposteUntil = -999;
    this.riposteSwingAt = -999;
    this.riposteSwingId = undefined;
    this.speedBoostUntil = -999;
    this.dewShield = 0;
    this.postDashUntil = -999;
    this.wasDashing = false;
    this.springAt.clear();
    this.clearFloats();
    this.clearTransientCombat();
    this.princessTriggered.clear();
    this.brokenProps.clear();
    this.encounterMetrics = undefined;
    this.purgeMirageClones();

    this.hp = this.maxHp;
    this.energy = 100;
    this.vx = 0;
    this.vy = 0;
    this.hurtAt = -999;
    this.invulnUntil = -999;
    this.blinkAt = -999;
    this.parryAt = -999;
    this.strikeAt = -999;
    this.skillSpentAt = -999;
    this.lastMove = undefined;
    this.lastMoveAt = -999;
    this.freezePreviewAi = false;
    this.previewLotusPose = null;
    this.previewLotusCycleAt = -999;
    this.terrainPreviewMode = undefined;
    this.support = undefined;
    this.wallContact = undefined;
    this.attackAt = -999;
    this.dashAt = -999;
    this.bindAt = -999;
    this.jumpAt = -999;
    this.heavyWaveFor = -1;
    this.cooldownRefundFor = -1;
    this.groundIndex = -1;
    this.onGround = false;
    const cp =
      app.save.checkpointAt ??
      (app.save.checkpoint ? stones[app.save.checkpoint - 1] : { x: 130, y: GROUND_Y });
    const savedPlane: TownPlane = app.save.town?.plane ?? "exterior";
    const rawPosition = app.save.position;
    const position =
      rawPosition &&
      !app.save.town?.gateOpened &&
      rawPosition.x >= 0 &&
      rawPosition.x < 108
        ? { x: 108, y: rawPosition.y }
        : rawPosition;
    const safePosition =
      position &&
      (isInTown(position.x)
        ? isValidTownPosition(position.x, position.y, savedPlane)
        : allPlatforms.some((p) => {
            if (p.moving) return false;
            if (position.x <= p.x + 15 || position.x >= p.x + p.w - 15)
              return false;
            const baseP = { ...p, y: p.baseY ?? p.y };
            const py =
              baseP.slope || baseP.steps
                ? samplePlatformHeight(baseP, position.x)
                : baseP.y;
            return Math.abs(py - position.y) < 6;
          }))
        ? position
        : null;
    const resolvedPlane: TownPlane =
      safePosition && isInTown(safePosition.x) ? savedPlane : "exterior";
    this.town?.reset(resolvedPlane, !!app.save.town?.gateOpened, app.save);
    if (app.save.town && app.save.town.plane !== resolvedPlane) {
      app.save.town.plane = resolvedPlane;
    }
    this.x =
      safePosition?.x ??
      cp.x - (app.save.checkpointAt ? 0 : app.save.checkpoint ? 65 : 0);
    this.y = safePosition?.y ?? cp.y;
    this.safe = { x: this.x, y: this.y };
    this.applyOutlandBounds(true);
    this.region = Math.min(
      2,
      Math.max(0, Math.floor(this.x / (ROOM_WIDTH * ROOMS_PER_REGION))),
    );
    const startRoom = Math.min(
      rooms.length - 1,
      Math.max(0, Math.floor(this.x / ROOM_WIDTH)),
    );
    if (!isInTown(this.x) && !isInOutland(this.x)) {
      this.regionSeen.add(this.region);
      this.recordVisitedSurfaceRoom(startRoom);
    } else if (isInOutland(this.x)) {
      app.save.outlandVisited = true;
    }
    this.lastRoom = startRoom;
    this.roomBannerIndex = startRoom;
    this.roomBannerAt = isInTown(this.x) ? -999 : 0;
    this.bossTrail.clear();
    allPlatforms.forEach((p, i) => {
      p.baseY ??= p.y;
      p.y = p.baseY;
      p.phase = i;
      p.frozen = 0;
      p.motionTime = 0;
    });
    const makeEnemy = (
      e: CreatureSpawn,
      id: string,
      extra: Partial<Enemy> = {},
    ): Enemy => {
      const tune = creatureTuning(e);
      let support = allPlatforms.find(
        (p) => e.x >= p.x && e.x <= p.x + p.w && Math.abs(p.y - e.y) < 1,
      );
      if (!support && tune.flying) {
        support = allPlatforms
          .filter(
            (p) =>
              e.x >= p.x &&
              e.x <= p.x + p.w &&
              p.y >= e.y - 1 &&
              p.y <= e.y + 240,
          )
          .sort((a, b) => a.y - b.y)[0];
      }
      const floorY = support ? support.y : e.y;
      const elite = e.elite ? ELITES[e.elite] : undefined;
      const baseHp = tune.baseHp;
      const room = extra.room ?? Math.max(0, Math.floor(e.x / ROOM_WIDTH));
      const hp =
        extra.hp ?? computeEliteMaxHp(baseHp, e.elite, app.save.difficulty, room);
      return {
        ...e,
        ...extra,
        room,
        home: e.x,
        floor: floorY,
        hp,
        maxHp: hp,
        elite: e.elite,
        eliteName: elite?.name,
        dir: 1,
        bound: 0,
        warn: 0,
        cool: 0,
        id,
        phase: "patrol",
        phaseAt: 0,
        hurtAt: -999,
        diedAt: -999,
        attackDir: 1,
        attackHit: false,
        gait: 0,
        edgeMin: (support?.x ?? e.x - 120) + 12,
        edgeMax: (support ? support.x + support.w : e.x + 120) - 12,
        minX: Math.max(e.x - 90, (support?.x ?? e.x - 120) + 28),
        maxX: Math.min(
          e.x + 90,
          (support ? support.x + support.w : e.x + 120) - 28,
        ),
      };
    };
    // The first twenty ids are bead ids: keep their order for old saves.
    this.enemies = [
      ...enemySpawns.map((e, i) => makeEnemy(e, `enemy-${i}`, { hp: 2 })),
      ...allWildSpawns.map((e, i) =>
        makeEnemy(e, `wild-${i}`, {
          wild: true,
          ambient: true,
          room: e.room,
        }),
      ),
      ...allEncounters.flatMap((a) => {
        const bounds = encounterBounds(a);
        return [a.wave, a.wave2].flatMap((wave, waveIndex) =>
          wave.map((e, i) => {
            const enemy = makeEnemy(e, `wave-${a.id}-${waveIndex + 1}-${i}`, {
              wild: true,
              arena: a.id,
              room: a.room,
              wave: waveIndex + 1,
              dormant: true,
            });
            enemy.edgeMin = Math.max(enemy.edgeMin ?? bounds.left, bounds.left);
            enemy.edgeMax = Math.min(
              enemy.edgeMax ?? bounds.right,
              bounds.right,
            );
            enemy.minX = Math.max(enemy.minX, enemy.edgeMin + 16);
            enemy.maxX = Math.min(enemy.maxX, enemy.edgeMax - 16);
            return enemy;
          }),
        );
      }),
    ];
    this.encountered.clear();
    this.secondWave.clear();
    this.encounterCleared.clear();
    const persistedCleared = new Set<string>([
      ...(app.save.clearedEncounters ?? []),
      ...Object.keys(app.save.bestGrades),
    ]);
    for (const cid of persistedCleared) {
      this.encountered.add(cid);
      this.secondWave.add(cid);
      this.encounterCleared.add(cid);
      for (const e of this.enemies) {
        if (e.arena === cid) {
          e.hp = 0;
          e.dormant = true;
          e.diedAt = -999;
        }
      }
    }
    this.lockedEncounter = undefined;
    this.gateToastAt = -999;
    this.killStreak = 0;
    this.lastKillAt = -999;
    this.streakToasted = 0;
    this.beads = [];
    platforms.forEach((p, i) => {
      for (let j = 0; j < (p.w > 300 ? 4 : 2); j++)
        this.beads.push({
          x: p.x + 45 + j * 65,
          y: p.y - 55,
          id: beadId(p, i, j),
        });
    });
    this.totalBeads = new Set([
      ...app.save.beads,
      ...this.beads.map((b) => b.id),
      ...this.enemies.filter((e) => !e.wild).map((e) => e.id),
      ...this.enemies
        .filter((e) => e.elite && ELITES[e.elite].dropBead)
        .map((e) => `elite-${e.id}`),
      ...BOSS_ORDER.map((id) => `boss-${id}`),
      ...allEncounters.flatMap((a) => [0, 1, 2].map((k) => `grade-${a.id}-${k}`)),
      ...Array.from({ length: 10 }, (_, k) => `princess-bead-${k}`),
    ]).size;
    this.clearInput();
  }

export function returnToCheckpoint(this: JourneySceneContext) {
    closeTownModals();
    this.lockedEncounter = undefined;
    this.encounterMetrics = undefined;
    this.activeRematch = undefined;
    this.town?.clearTransientCombat(app.save, this.clock);
    for (const a of allEncounters) {
      if (app.save.clearedEncounters?.includes(a.id)) {
        this.encountered.add(a.id);
        this.encounterCleared.add(a.id);
        continue;
      }
      if (this.encounterCleared.has(a.id)) continue;
      this.encountered.delete(a.id);
      this.secondWave.delete(a.id);
      for (const e of this.enemies) {
        if (e.arena !== a.id) continue;
        reviveCreature(e, this.clock);
        e.dormant = true;
      }
    }
    for (const a of allEncounters) {
      if (!app.save.clearedEncounters?.includes(a.id)) continue;
      this.secondWave.add(a.id);
      for (const e of this.enemies) {
        if (e.arena !== a.id) continue;
        reviveCreature(e, this.clock);
        e.dormant = true;
      }
    }
    this.spawnBosses();
    const cp =
      app.save.checkpointAt ??
      (app.save.checkpoint ? stones[app.save.checkpoint - 1] : { x: 130, y: GROUND_Y });
    this.x = cp.x - (app.save.checkpointAt ? 0 : app.save.checkpoint ? 65 : 0);
    this.y = cp.y;
    this.vx = 0;
    this.vy = 0;
    this.onGround = false;
    this.groundIndex = -1;
    this.safe = { x: this.x, y: this.y };
    if (!isInTown(this.x)) {
      this.applyOutlandBounds(true);
      if (!isInOutland(this.x)) {
        this.region = Math.min(2, Math.max(0, Math.floor(this.x / (ROOM_WIDTH * ROOMS_PER_REGION))));
      }
      syncBgm(0);
    }
    this.hp = this.maxHp;
    this.energy = 100;
    this.hurtAt = -999;
    this.blinkAt = -999;
    this.parryAt = -999;
    this.invulnUntil = this.clock + 1.5;
    this.attackAt = -999;
    this.skillSpentAt = -999;
    this.lastMove = undefined;
    this.lastMoveAt = -999;
    this.bindAt = -999;
    this.dashAt = -999;
    this.pickupAt = -999;
    this.airJumps = this.stats.maxAirJumps;
    this.airJumpAt = -999;
    this.dashLungeAt = -999;
    this.healAt = -999;
    this.riposteUntil = -999;
    this.riposteSwingAt = -999;
    this.riposteSwingId = undefined;
    this.speedBoostUntil = -999;
    this.dewShield = 0;
    this.postDashUntil = -999;
    this.wasDashing = false;
    this.springAt.clear();
    this.clearFloats();
    this.clearTransientCombat();
    this.princessTriggered.clear();
    this.brokenProps.clear();
    this.encounterMetrics = undefined;
    this.purgeMirageClones();
    this.bossTrail.clear();
    const cpRoom = Math.min(
      rooms.length - 1,
      Math.max(
        0,
        Math.floor(
          (app.save.checkpointAt?.x ??
            (app.save.checkpoint ? stones[app.save.checkpoint - 1].x : 130)) /
            ROOM_WIDTH,
        ),
      ),
    );
    this.lastRoom = cpRoom;
    this.roomBannerIndex = cpRoom;
    this.roomBannerAt = -999;
    this.windRide = null;
    this.guideCacheAt = -999;
    this.clearInput();
    this.effects.reset();
    this.resetAnimations();
    this.framing.reset();
    persist();
    toast(t("toast.checkpoint"));
  }

export function encounterSeal(this: JourneySceneContext) {
    const a = this.lockedEncounter;
    if (a) return encounterBounds(a);
    if (
      this.princess &&
      !["dialog", "defeated"].includes(this.princess.phase)
    ) {
      return this.princess.arena;
    }
    return undefined;
  }

export function wakeEncounterWave(this: JourneySceneContext, a: Encounter, wave: number, now: number) {
    let woke = 0;
    for (const e of this.enemies)
      if (e.arena === a.id && e.wave === wave && e.dormant) {
        e.dormant = false;
        e.phase = "alert";
        e.phaseAt = now;
        e.seenAt = now;
        e.dir = this.x < e.x ? -1 : 1;
        woke++;
      }
    if (woke) sound(300);
  }

export function tickEncounters(this: JourneySceneContext, now: number) {
    if (this.freezePreviewAi) return;
    const encounterRoomTitle = (room: number) =>
      room === 6 ? term("abyssal-outpost") : room === 7 ? term("abyssal-foundry") : tRoomName(room);
    for (const a of allEncounters) {
      const inside =
        Math.abs(this.x - a.x) <= a.width / 2 && Math.abs(this.y - a.y) <= 160;
      if (!this.encountered.has(a.id)) {
        if (!inside) continue;
        this.encountered.add(a.id);
        this.lockedEncounter = a;
        for (const cp of combatProps) {
          if (cp.arenaId === a.id) this.brokenProps.delete(cp.id);
        }
        if (this.encounterMetrics?.id !== a.id) {
          this.encounterMetrics = {
            id: a.id,
            startedAt: now,
            hits: 0,
            parries: 0,
            maxStreak: this.killStreak,
          };
        }
        this.wakeEncounterWave(a, 1, now);
        toast(
          a.room >= 6
            ? t("encounter.startRift", { room: encounterRoomTitle(a.room) })
            : t("encounter.startVine", { room: encounterRoomTitle(a.room) }),
        );
      } else if (
        inside &&
        !this.encounterCleared.has(a.id) &&
        !this.lockedEncounter
      ) {
        // A fall or death released the vines; stepping back in seals it again.
        this.lockedEncounter = a;
        for (const cp of combatProps) {
          if (cp.arenaId === a.id) this.brokenProps.delete(cp.id);
        }
        if (this.encounterMetrics?.id !== a.id) {
          this.encounterMetrics = {
            id: a.id,
            startedAt: now,
            hits: 0,
            parries: 0,
            maxStreak: this.killStreak,
          };
        }
      }
      const awake = this.enemies.filter((e) => e.arena === a.id && !e.dormant);
      if (!awake.length || awake.some((e) => e.hp > 0)) continue;
      if (!this.secondWave.has(a.id)) {
        this.secondWave.add(a.id);
        this.wakeEncounterWave(a, 2, now);
        toast(t("toast.wave2", { room: encounterRoomTitle(a.room) }));
        continue;
      }
      if (this.encounterCleared.has(a.id)) continue;
      this.encounterCleared.add(a.id);
      const wasAlreadyCleared = app.save.clearedEncounters?.includes(a.id) ?? false;
      if (!wasAlreadyCleared) {
        app.save.clearedEncounters = [...(app.save.clearedEncounters ?? []), a.id];
      }
      this.energy = Math.min(100, this.energy + 20);
      if (this.lockedEncounter?.id === a.id) this.lockedEncounter = undefined;
      this.projectiles = this.projectiles.filter((p) => p.reflected);
      this.groundWaves = [];
      const metrics =
        this.encounterMetrics?.id === a.id
          ? this.encounterMetrics
          : {
              id: a.id,
              startedAt: now - 25,
              hits: 0,
              parries: 0,
              maxStreak: 0,
            };
      this.encounterMetrics = undefined;
      const elapsed = Math.max(1, now - metrics.startedAt);
      const grade: EncounterGrade =
        metrics.hits === 0 ||
        (metrics.hits <= 1 && (metrics.parries >= 2 || elapsed < 26))
          ? "S"
          : metrics.hits <= 2
            ? "A"
            : "B";
      const isNewBest = recordGrade(app.save, a.id, grade);
      let sBonusText = t("encounter.metrics", { sec: elapsed.toFixed(1), hits: metrics.hits, parries: metrics.parries });
      if (grade === "S") {
        this.energy = Math.min(100, this.energy + 15);
        const beforeTier = Math.floor(app.save.beads.length / 20);
        let addedBeads = 0;
        for (let k = 0; k < 3; k++) {
          if (collect(app.save, `grade-${a.id}-${k}`)) addedBeads++;
        }
        if (addedBeads > 0) this.checkBeadResonance(beforeTier);
        sBonusText =
          addedBeads > 0
            ? t("encounter.sBonus", { beads: addedBeads })
            : t("encounter.sBonusDone");
      }
      app.gradeBanner = {
        room: encounterRoomTitle(a.room),
        grade,
        isNewBest,
        detail: sBonusText,
        until: performance.now() + 4200,
      };
      if (
        a.id === RIFT_GATE_SURFACE.unlockEncounterId &&
        !app.save.outlandGateUnlocked
      ) {
        app.save.outlandGateUnlocked = true;
        const legacyGateLog =
          "碎镜长桥暗蚀裂隙：击败维尔与鸦影后，桥心撕开了一道通往魔王先遣外域的隐蔽裂隙门。";
        const encodedGateLog = encodeLog("log.outlandGate");
        if (
          !app.save.logs.includes(legacyGateLog) &&
          !app.save.logs.includes(encodedGateLog)
        ) {
          app.save.logs.push(encodedGateLog);
        }
        toast(t("toast.riftOpened"));
      }
      const isLegion = a.wave2.some((w) => w.elite?.startsWith("elf-"));
      const princessMissing = (app.save.bestiary["boss:elf-princess"] ?? 0) <= 0;
      if (
        (!wasAlreadyCleared || princessMissing) &&
        isLegion &&
        !this.princessTriggered.has(a.id) &&
        (wasAlreadyCleared || shouldTriggerPrincess())
      ) {
        const princessSeed = !wasAlreadyCleared
          ? computeBoonSeed(allEncounters.indexOf(a) * 19 + 7)
          : null;
        if (
          princessSeed !== null &&
          !app.save.pendingBoonSeeds?.includes(princessSeed)
        ) {
          app.save.pendingBoonSeeds = [...(app.save.pendingBoonSeeds ?? []), princessSeed];
        }
        persist();
        app.sfx.play("grade");
        this.princessTriggered.add(a.id);
        this.spawnPrincess(
          a.id,
          encounterBounds(a),
          true,
          princessSeed,
        );
        toast(t("toast.princessArrive"));
        continue;
      }
      if (wasAlreadyCleared) {
        persist();
        app.sfx.play("grade");
        toast(
          a.room >= 6
            ? t("encounter.clearRift", { room: encounterRoomTitle(a.room), grade })
            : t("encounter.clearVine", { room: encounterRoomTitle(a.room), grade }),
        );
        render();
        continue;
      }
      const encounterSeed = computeBoonSeed(allEncounters.indexOf(a) * 19 + 7);
      app.save.pendingBoonSeeds = [...(app.save.pendingBoonSeeds ?? []), encounterSeed];
      persist();
      app.sfx.play("grade");
      toast(
        a.room >= 6
          ? t("encounter.clearRift", { room: encounterRoomTitle(a.room), grade })
          : t("encounter.clearVine", { room: encounterRoomTitle(a.room), grade }),
      );
      offerBoon(0, { exactSeed: encounterSeed });
    }
    if (this.lockedEncounter) {
      const bounds = encounterBounds(this.lockedEncounter);
      for (const e of this.enemies) {
        if (e.arena === this.lockedEncounter.id && !e.dormant && e.hp > 0) {
          e.x = Phaser.Math.Clamp(e.x, bounds.left + 16, bounds.right - 16);
          e.seenAt = Math.max(e.seenAt ?? -Infinity, now);
        }
      }
    }
  }

export function tickRespawns(this: JourneySceneContext, now: number) {
    let prunedMirage = false;
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const m = this.enemies[i];
      if (m.mirageOf && m.hp <= 0 && now - m.diedAt > 1.25) {
        this.enemies.splice(i, 1);
        prunedMirage = true;
      }
    }
    if (prunedMirage) {
      this.creatures?.prune(new Set(this.enemies.map((e) => e.id)));
    }
    let nearby = this.enemies.filter(
      (e) => e.wild && e.hp > 0 && !e.dormant && Math.abs(e.x - this.x) < 1200,
    ).length;
    for (const e of this.enemies) {
      if (!e.ambient || e.hp > 0 || e.dormant) continue;
      if (e.respawnAt === undefined || now < e.respawnAt) continue;
      // Never materialise an enemy on top of the player, or crowd the arena.
      if (Math.abs(e.x - this.x) < 900 || nearby >= 6) {
        e.respawnAt = now + 3;
        continue;
      }
      if (e.elite && !e.mirageOf) {
        const room = e.room ?? Math.max(0, Math.floor(e.x / ROOM_WIDTH));
        e.maxHp = computeEliteMaxHp(
          creatureTuning(e).baseHp,
          e.elite,
          app.save.difficulty,
          room,
        );
      }
      reviveCreature(e, now);
      nearby++;
    }
  }

export function applyOutlandBounds(this: JourneySceneContext, force = false) {
    const inOut = isInOutland(this.x);
    const inTownOrOpen =
      !!this.town &&
      (isInTown(this.x) ||
        this.town.plane !== "exterior" ||
        (!!app.save.town?.gateOpened && this.x < 720));
    const regionKey = inOut
      ? "outland"
      : inTownOrOpen
        ? `town-${this.town.plane}-${app.save.town?.gateOpened ? 1 : 0}`
        : "sanctuary";
    // Phaser clamps around a centered origin, but this scene zooms about
    // (0, 0). Offset the bounds so zooming out cannot push the Gate or the
    // player off the left edge. Resizing and zoom changes affect this offset.
    const camera = this.cameras.main;
    const offsetX = (camera.width - camera.displayWidth) / 2;
    const offsetY = (camera.height - camera.displayHeight) / 2;
    const boundsKey = `${regionKey}:${offsetX}:${offsetY}:${camera.displayHeight}`;
    if (!force && boundsKey === this.lastCameraRegion) return;
    this.lastCameraRegion = boundsKey;
    this.wasInOutland = inOut;
    if (inOut) {
      camera.setBounds(
        OUTLAND_ORIGIN_X - 400 + offsetX,
        -300 + offsetY,
        OUTLAND_WIDTH + 800,
        OUTLAND_B2_Y + 900,
      );
    } else if (inTownOrOpen) {
      const lim = this.town.getCameraLimits(!!app.save.town?.gateOpened);
      camera.setBounds(
        lim.boundsX + offsetX,
        lim.boundsY + offsetY,
        lim.boundsW,
        lim.boundsH,
      );
    } else {
      // A portrait viewport can show much more than 330 world units below
      // the arena floor. Leave enough room to frame it above the skill bar.
      const belowFloor = Math.max(330, camera.displayHeight / 3);
      camera.setBounds(
        offsetX,
        -640 + offsetY,
        WORLD_WIDTH,
        GROUND_Y + 640 + belowFloor,
      );
    }
  }
