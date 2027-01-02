import type { JourneySceneContext } from "./scene-context.ts";
import { FROST_CHILL_DURATION, FROST_FREEZE_DURATION, FROST_IMPACT_STAGGER, isFrostWarden } from "../../ai/frost-warden.ts";
import { isRiftWitch, WITCH_BIND_DURATION } from "../../ai/rift-witch.ts";
import { hitGuardian } from "../../boss";
import { computeEliteMaxHp, ELITES } from "../../content/elites.ts";
import type { Hit as HitContext } from "../../content/hits.ts";
import { PARRY_WINDOW } from "../../content/skills.ts";
import { creatureTuning, type Enemy, hurtCreature, reviveCreature } from "../../creature";
import { createDrop, stepDrops } from "../../drops";
import { t } from "../../i18n/index.ts";
import { combatProps, GROUND_Y, ROOM_WIDTH, stones, WORLD_WIDTH } from "../../level";
import { hitMorgaBoss } from "../../morga-boss.ts";
import { isInOutland, OUTLAND_B2_Y, OUTLAND_BOSS_ARENA, OUTLAND_ENTRY, OUTLAND_MAX_X, OUTLAND_ORIGIN_X } from "../../outland-level.ts";
import { hitElvenPrincess } from "../../princess";
import { reflectProjectile, stepGroundWaves, stepProjectiles, stepVenomPools } from "../../projectiles";
import { defaultTownSave } from "../../state";
import { isInTown } from "../../town/level.ts";
import { app, persist, syncBgm, toast } from "../app-state.ts";
import { offerBoon } from "../boon-flow.ts";
import { stepChimeEntities } from "../chime-bells.ts";
import { stepFrostPillars } from "../frost-pillars.ts";
import { stepPrismEntities } from "../prism-mirrors.ts";
import { render } from "../ui-events.ts";

export function applyEliteAuras(this: JourneySceneContext, now: number) {
    const wardens = this.enemies.filter((e) => {
      if (e.hp <= 0 || e.dormant || e.bound > now) return false;
      if (e.elite === "warden") return true;
      if (e.elite === "abyss-forgemaster") {
        return this.abyssPrisms.some(
          (p) =>
            p.hp > 0 &&
            p.source === "forgemaster" &&
            (!p.ownerId || p.ownerId === e.id),
        );
      }
      return false;
    });
    const radius = ELITES.warden.auraRadius ?? 420;
    for (const e of this.enemies) {
      if (e.hp <= 0 || e.elite === "warden" || e.elite === "abyss-forgemaster")
        continue;
      const warden = wardens.find(
        (w) =>
          w.id !== e.id &&
          Math.abs(w.x - e.x) <= radius &&
          Math.abs(w.floor - e.floor) < 170,
      );
      if (!warden) {
        e.wardedBy = undefined;
        if (now >= (e.elfBuffUntil ?? -999)) e.wardShield = undefined;
        continue;
      }
      if ((e.wardShield ?? 0) <= 0 && now >= (e.wardAt ?? -999) + 4) {
        e.wardShield = 1;
        e.wardedBy = warden.id;
        e.wardAt = now;
      }
    }
  }

export function applyHeroFrost(this: JourneySceneContext, now: number) {
    if (this.frozen) return;
    if (this.chilled && now >= this.freezeImmuneUntil) {
      this.frozenUntil = now + FROST_FREEZE_DURATION;
      this.freezeStruggleCount = 0;
      this.chilledUntil = -999;
      this.skills.cancel();
      this.skills.clearBuffer();
      this.dashAt = -999;
      this.vx = 0;
      this.effects.burst(this.x, this.y - 28, now, "hit", app.reduced);
      app.sfx.play("shieldBreak");
      this.spawnFloatText(t("float.frozen"), this.x, this.y - 84, "#9ef6ff");
      toast(t("toast.frozenBreak"));
      render();
    } else {
      this.chilledUntil = Math.max(
        this.chilledUntil,
        now + FROST_CHILL_DURATION,
      );
      this.spawnFloatText(t("float.chillStack"), this.x, this.y - 76, "#7ee8ff");
    }
  }

export function triggerHeroDeflect(this: JourneySceneContext, enemy: Enemy, now: number) {
    const away = Math.sign(this.x - enemy.x) || -this.facing;
    this.deflectedAt = now;
    this.deflectedUntil = now + 0.34;
    this.skills.cancel();
    this.dashAt = -999;
    this.shoveVx = away * 380;
    this.shoveUntil = now + 0.14;
    this.vx = away * 380;
    this.vy = Math.min(this.vy, -145);
    this.onGround = false;
    this.groundIndex = -1;
    const gx = (this.x + enemy.x) * 0.5;
    const gy = Math.min(this.y, enemy.y) - 34;
    this.effects.burst(gx, gy, now, "hit", app.reduced, away);
    this.skillArt.impact(gx, gy, now, away, 0.9);
    this.skillArt.parryBurst(gx, gy, now, -away);
    this.spawnFloatText(
      (enemy.witchAegisCharges ?? 0) === 1
        ? t("float.hexCrack")
        : t("float.hexDeflect"),
      enemy.x,
      enemy.y - 84,
      "#e8bdff",
    );
    app.sfx.play("elfShieldClang");
    app.sfx.play("parry");
    if (!app.reduced) {
      this.hitPause = Math.max(this.hitPause, 0.095);
      this.punch(0.06);
      if (app.preferences.shake) this.cameras.main.shake(95, 0.0055);
    }
  }

export function damageEnemiesInRadius(this: JourneySceneContext, x: number, y: number, radius: number, hits: number, push: number, now: number, excludeId?: string) {
    for (const e of this.enemies) {
      if (
        e.id === excludeId ||
        e.dormant ||
        e.hp <= 0 ||
        Math.hypot(e.x - x, e.y - 24 - y) > radius
      )
        continue;
      const dir = Math.sign(e.x - x) || this.facing;
      for (let h = 0; h < hits && e.hp > 0; h++) {
        const res = hurtCreature(e, now, dir, h === 0 ? push : 12, true);
        if (res === "blocked" || res === "deflected") break;
      }
      if (
        isRiftWitch(e) &&
        e.witchAegisShatterAt !== undefined &&
        Math.abs(e.witchAegisShatterAt - now) < 0.01
      ) {
        app.sfx.play("shieldBreak");
        this.effects.burst(e.x, e.y - 36, now, "defeat", app.reduced);
        this.spawnFloatText(t("float.shieldStagger"), e.x, e.y - 84, "#ffd280");
        if (!app.reduced && app.preferences.shake) this.cameras.main.shake(140, 0.008);
      }
      this.effects.burst(e.x, e.y - 20, now, "hit", app.reduced, dir);
      if (e.hp <= 0) this.onEnemyDefeated(e, now);
    }
  }

export function explodeAt(this: JourneySceneContext, x: number, y: number, radius: number, now: number, sourceId?: string, hurtHero = true) {
    this.effects.burst(x, y, now, "defeat", app.reduced);
    this.skillArt.wave(x, y, now, 1.05, false);
    app.sfx.play("explode");
    if (!app.reduced && app.preferences.shake) this.cameras.main.shake(150, 0.008);
    this.damageEnemiesInRadius(x, y, radius, 2, 75, now, sourceId);
    if (hurtHero && Math.hypot(this.x - x, this.y - 28 - y) <= radius * 0.85) {
      this.damage(
        false,
        this.x - x,
        {
          kind: "ground",
          sourceX: x,
          sourceY: y,
          direction: this.x < x ? -1 : 1,
          instance: `explode:${sourceId ?? Math.round(x)}:${Math.round(now * 10)}`,
        },
        false,
      );
    }
  }

export function triggerProp(this: JourneySceneContext, propId: string, now: number) {
    const p = combatProps.find((item) => item.id === propId);
    if (!p || this.brokenProps.has(propId)) return;
    this.brokenProps.add(propId);
    this.energy = Math.min(100, this.energy + 12);
    this.spawnFloatText(t("float.dewCrystal"), p.x, p.y - 72, "#a8f7dc");
    this.explodeAt(p.x, p.y - 24, p.radius, now, `prop:${propId}`, false);
    for (const b of this.bosses) {
      if (
        b.hp > 0 &&
        !["sleep", "intro", "defeated"].includes(b.phase) &&
        Math.abs(b.x - p.x) <= p.radius + 30
      ) {
        if (hitGuardian(b, now, true)) this.finishBoss(b, false);
      }
    }
    this.drops.push(
      createDrop("sun-orb", p.x, p.y - 20, p.y, now, this.facing),
    );
  }

export function rescaleElitesForDifficulty(this: JourneySceneContext) {
    for (const e of this.enemies) {
      if (!e.elite || e.mirageOf) continue;
      const room = e.room ?? Math.max(0, Math.floor(e.x / ROOM_WIDTH));
      const nextHp = computeEliteMaxHp(
        creatureTuning(e).baseHp,
        e.elite,
        app.save.difficulty,
        room,
      );
      if (e.hp <= 0) {
        e.maxHp = nextHp;
        continue;
      }
      if (!e.dormant && e.hp < (e.maxHp ?? e.hp)) {
        e.maxHp = nextHp;
        e.hp = Math.min(e.hp, nextHp);
        continue;
      }
      e.hp = nextHp;
      e.maxHp = nextHp;
    }
  }

export function onChantInterrupted(this: JourneySceneContext, e: Enemy, now: number, dir: number) {
    this.drops.push(createDrop("sun-orb", e.x, e.y - 20, e.floor, now, dir));
    this.spawnFloatText(t("float.chantBreak"), e.x, e.y - 76, "#ffe494");
    app.sfx.play("shieldBreak");
  }

export function stepCombatSystems(this: JourneySceneContext, now: number, dt: number) {
    const stats = this.stats;
    const seal = this.encounterSeal();
    let bounds: { left: number; right: number };
    if (seal) {
      bounds = seal;
    } else if (isInOutland(this.x)) {
      bounds = { left: OUTLAND_ORIGIN_X + 20, right: OUTLAND_MAX_X - 20 };
    } else if (
      this.town &&
      (isInTown(this.x) || this.town.plane !== "exterior")
    ) {
      const tb = this.town.getBounds(!!app.save.town?.gateOpened);
      bounds = { left: tb.minX, right: WORLD_WIDTH - 20 };
    } else {
      bounds = { left: 20, right: WORLD_WIDTH - 20 };
    }
    const targets = this.enemies.filter((e) => !e.dormant && e.hp > 0);
    const homingTargets = [
      ...targets,
      ...this.bosses
        .filter((b) => b.hp > 0 && !["sleep", "intro", "defeated"].includes(b.phase))
        .map((b) => ({ x: b.x, y: b.y - 25, hp: b.hp })),
      ...(this.princess &&
      this.princess.hp > 0 &&
      !["dialog", "defeated", "awaken", "blink"].includes(this.princess.phase)
        ? [{ x: this.princess.x, y: this.princess.y - this.princess.lift, hp: this.princess.hp }]
        : []),
      ...(this.morga &&
      this.morga.hp > 0 &&
      !["sleep", "defeated"].includes(this.morga.phase)
        ? [{ x: this.morga.x, y: this.morga.y - 36, hp: this.morga.hp }]
        : []),
    ];
    stepProjectiles(this.projectiles, dt, now, bounds, homingTargets, {
      x: this.x,
      y: this.y,
    });
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      if (p.life <= 0) {
        this.projectiles.splice(i, 1);
        continue;
      }
      const propHit = combatProps.find(
        (cp) =>
          !this.brokenProps.has(cp.id) &&
          (!this.lockedEncounter || cp.arenaId === this.lockedEncounter.id) &&
          Math.hypot(p.x - cp.x, p.y - (cp.y - 26)) < p.radius + 24,
      );
      if (propHit) {
        this.triggerProp(propHit.id, now);
        this.projectiles.splice(i, 1);
        continue;
      }
      if (p.reflected) {
        let hitSomething = false;
        for (const e of targets) {
          if (e.hp <= 0) continue;
          if (p.hitIds?.includes(e.id)) continue;
          if (Math.hypot(p.x - e.x, p.y - (e.y - 28)) < p.radius + 26) {
            (p.hitIds ??= []).push(e.id);
            const wasAlive = e.hp > 0;
            const dir = Math.sign(p.vx) || 1;
            const wasChanting =
              e.elite === "elf-chanter" &&
              e.phase === "windup" &&
              e.elfChantMode === "buff";
            const breaksShield =
              e.elite === "elf-shield" || isRiftWitch(e)
                ? !!p.armorBreak
                : true;
            let blocked = false;
            let deflected = false;
            for (let k = 0; k < p.damage && e.hp > 0; k++) {
              const r = hurtCreature(
                e,
                now,
                dir,
                k === 0 ? 45 : 12,
                breaksShield,
              );
              if (r === "blocked" || r === "deflected") {
                blocked = k === 0;
                deflected = r === "deflected" && k === 0;
                break;
              }
            }
            this.effects.burst(e.x, e.y - 24, now, "hit", app.reduced, dir);
            this.skillArt.impact(
              e.x,
              e.y - 24,
              now,
              dir,
              p.crescent ? 0.9 : 0.6,
            );
            if (
              isRiftWitch(e) &&
              e.witchAegisShatterAt !== undefined &&
              Math.abs(e.witchAegisShatterAt - now) < 0.01
            ) {
              app.sfx.play("shieldBreak");
              this.effects.burst(e.x, e.y - 36, now, "defeat", app.reduced);
              this.spawnFloatText(t("float.shieldStagger"), e.x, e.y - 84, "#ffd280");
              if (!app.reduced && app.preferences.shake)
                this.cameras.main.shake(150, 0.0085);
            }
            if (deflected) {
              app.sfx.play("elfShieldClang");
              this.spawnFloatText(t("float.hexWeaken"), e.x, e.y - 76, "#e8bdff");
              if (!p.pierce) {
                hitSomething = true;
                break;
              }
              continue;
            }
            if (blocked && e.elite === "elf-shield") {
              app.sfx.play("elfShieldClang");
              if (!p.pierce) {
                hitSomething = true;
                break;
              }
              continue;
            }
            if (blocked) {
              app.sfx.play("shieldBreak");
              this.spawnFloatText(t("combat.blocked"), e.x, e.y - 68, "#d4ecff");
              if (!p.pierce) {
                hitSomething = true;
                break;
              }
              continue;
            }
            if (wasChanting && !blocked) {
              this.onChantInterrupted(e, now, dir);
            }
            const brokenLotus =
              !p.crescent && p.lotus && e.elite === "lotus" && e.hp > 0;
            if (brokenLotus) {
              e.cool = Math.max(e.cool, now + 1.6);
              e.lotusMode = undefined;
              e.lotusStaggerUntil = now + 1.15;
              e.phase = "recover";
              e.phaseAt = now;
              app.sfx.play("shieldBreak");
            }
            this.spawnFloatText(
              p.crescent
                ? t("float.counterBreak")
                : brokenLotus
                  ? t("float.bowReflect")
                  : t("float.reflectDmg", { dmg: p.damage }),
              e.x,
              e.y - 68,
              "#fff0b5",
            );
            if (wasAlive && e.hp <= 0) this.onEnemyDefeated(e, now);
            if (stats.reflectSplash) {
              this.damageEnemiesInRadius(e.x, e.y - 24, 115, 1, 30, now, e.id);
            }
            if (!p.pierce) {
              hitSomething = true;
              break;
            }
          }
        }
        if (!hitSomething) {
          for (const b of this.bosses) {
            const bossWaveId = `boss:${b.id}`;
            if (p.hitIds?.includes(bossWaveId)) continue;
            if (
              b.hp > 0 &&
              !["sleep", "intro", "defeated"].includes(b.phase) &&
              Math.hypot(p.x - b.x, p.y - (b.y - 55)) < p.radius + 44
            ) {
              (p.hitIds ??= []).push(bossWaveId);
              if (hitGuardian(b, now, true, false, Math.max(1, p.damage))) {
                this.effects.burst(
                  b.x,
                  b.y - 55,
                  now,
                  "hit",
                  app.reduced,
                  Math.sign(p.vx) || 1,
                );
                this.finishBoss(b, false);
              }
              if (!p.pierce) {
                hitSomething = true;
                break;
              }
            }
          }
        }
        if (
          !hitSomething &&
          this.princess &&
          this.princess.hp > 0 &&
          !["dialog", "defeated", "awaken", "blink"].includes(
            this.princess.phase,
          ) &&
          !p.hitIds?.includes(`princess:${this.princess.id}`) &&
          Math.hypot(
            p.x - this.princess.x,
            p.y - (this.princess.y - this.princess.lift - 48),
          ) <
            p.radius + 42
        ) {
          const pr = this.princess;
          (p.hitIds ??= []).push(`princess:${pr.id}`);
          const dir = Math.sign(p.vx) || 1;
          const res = hitElvenPrincess(pr, Math.max(1, p.damage), dir, now, {
            heavy: true,
          });
          this.handlePrincessEvents(pr, res.events, now);
          this.effects.burst(
            pr.x,
            pr.y - pr.lift - 48,
            now,
            "hit",
            app.reduced,
            dir,
          );
          if (res.defeated) this.onPrincessDefeated(pr, now);
          if (!p.pierce) hitSomething = true;
        }
        if (
          !hitSomething &&
          this.morga &&
          this.morga.hp > 0 &&
          !["sleep", "defeated"].includes(this.morga.phase) &&
          !p.hitIds?.includes(`morga:${this.morga.id}`) &&
          Math.hypot(p.x - this.morga.x, p.y - (this.morga.y - 72)) <
            p.radius + 64
        ) {
          const m = this.morga;
          (p.hitIds ??= []).push(`morga:${m.id}`);
          const dir = Math.sign(p.vx) || 1;
          if (hitMorgaBoss(m, Math.max(1, p.damage), now)) {
            this.effects.burst(m.x, m.y - 72, now, "hit", app.reduced, dir);
            this.skillArt.impact(m.x, m.y - 72, now, dir, 0.9);
            if (m.hp <= 0) this.onMorgaDefeated(m, now);
          }
          if (!p.pierce) hitSomething = true;
        }
        if (
          !hitSomething &&
          isInTown(p.x) &&
          this.town &&
          (this.town.hasActiveCombat() || this.town.plane === "sewer")
        ) {
          const townProjRes = this.town.applyHeroAttackHit(
            {
              left: p.x - p.radius - 20,
              right: p.x + p.radius + 20,
              top: p.y - p.radius - 20,
              bottom: p.y + p.radius + 20,
            },
            Math.max(1, p.damage),
            p.vx >= 0 ? 1 : -1,
            app.save,
            !!p.armorBreak || !!p.crescent,
            (id) => {
              if (p.hitIds?.includes(id)) return false;
              (p.hitIds ??= []).push(id);
              return true;
            },
          );
          if (townProjRes.hits > 0) {
            this.effects.burst(
              p.x,
              p.y,
              now,
              "hit",
              app.reduced,
              p.vx >= 0 ? 1 : -1,
            );
            this.applyTownCombatEvents(townProjRes.events);
            this.applyTownCellarEvents(townProjRes.cellarEvents);
            this.applyTownAssistEvents(townProjRes.assistEvents);
            if (!p.pierce) hitSomething = true;
          }
        }
        if (
          p.id.startsWith("riposte-") &&
          isInTown(p.x) &&
          this.town?.plane === "exterior" &&
          !p.hitIds?.includes("town-bell") &&
          this.town.tryStrikeBell(p.x, p.y, app.save)
        ) {
          (p.hitIds ??= []).push("town-bell");
          app.sfx.play("bellToll");
          this.effects.burst(-4230, 505, now, "awaken", app.reduced);
          toast(t("town.toast.bellWave"));
          persist();
        }
        if (hitSomething) {
          this.projectiles.splice(i, 1);
          continue;
        }
      } else if (
        Math.abs(p.x - this.x) < p.radius + 18 &&
        Math.abs(p.y - (this.y - 32)) < p.radius + 28
      ) {
        const dir = Math.sign(p.vx) || (this.x < p.x ? -1 : 1);
        const parried = this.damage(
          false,
          dir,
          {
            kind: "flying",
            sourceX: p.x,
            sourceY: p.y,
            direction: dir,
            instance: `proj:${p.id}`,
          },
          true,
          p.damage ?? 1,
        );
        if (parried) {
          reflectProjectile(p, now, stats.reflectBonusDamage);
          this.spawnFloatText(t("float.reflect"), p.x, p.y - 26, "#fff2b2");
        } else {
          this.projectiles.splice(i, 1);
        }
      }
    }
    stepGroundWaves(this.groundWaves, dt, now, bounds);
    for (const w of this.groundWaves) {
      if (
        !w.hitPlayer &&
        Math.abs(this.x - w.x) < w.radius &&
        this.y >= w.y - w.height &&
        this.y <= w.y + 36
      ) {
        w.hitPlayer = true;
        const dir = Math.sign(w.vx) || 1;
        const prevHurtAt = this.hurtAt;
        this.damage(
          false,
          dir,
          {
            kind: "ground",
            sourceX: w.x,
            sourceY: w.y,
            direction: dir,
            instance: `wave:${w.id}`,
          },
          false,
        );
        if (w.frostWave && this.hurtAt > prevHurtAt && this.hurtAt === now) {
          this.applyHeroFrost(now);
        }
      }
    }
    stepVenomPools(this.venomPools, now);
    for (const bolt of this.thunderBolts) {
      if (bolt.hit || now < bolt.at || now > bolt.end) continue;
      if (
        Math.abs(this.x - bolt.x) < bolt.radius &&
        this.y > bolt.y - 220 &&
        this.y <= bolt.y + 30
      ) {
        bolt.hit = true;
        this.damage(
          false,
          this.x < bolt.x ? -1 : 1,
          {
            kind: "wave",
            sourceX: bolt.x,
            sourceY: bolt.y,
            direction: this.x < bolt.x ? -1 : 1,
            instance: bolt.id,
          },
          false,
          bolt.damage ?? 1,
        );
      }
    }
    this.thunderBolts = this.thunderBolts.filter((b) => b.end >= now);
    for (const mine of this.lotusMines) {
      if (mine.hit || now < mine.at || now > mine.end) continue;
      mine.hit = true;
      app.sfx.play("lotusBloom");
      this.effects.burst(mine.x, mine.y - 24, now, "hit", app.reduced);
      if (!app.reduced && app.preferences.shake) this.cameras.main.shake(120, 0.007);
      if (
        Math.abs(this.x - mine.x) < mine.radius &&
        Math.abs(this.y - mine.y) < 88
      ) {
        this.damage(
          false,
          this.x < mine.x ? -1 : 1,
          {
            kind: "wave",
            sourceX: mine.x,
            sourceY: mine.y,
            direction: this.x < mine.x ? -1 : 1,
            instance: mine.id,
          },
          false,
        );
      }
    }
    this.lotusMines = this.lotusMines.filter((m) => m.end >= now);
    for (const s of this.knightSnares) {
      if (s.hit || now < s.at || now > s.end) continue;
      s.hit = true;
      app.sfx.play("knightChain");
      if (
        !this.doll.state.active &&
        now >= this.snareBreakUntil &&
        now - this.dashAt >= 0.22 &&
        now - this.blinkAt >= 0.12 &&
        Math.abs(this.x - s.x) < s.radius &&
        Math.abs(this.y - s.y) < 78
      ) {
        this.snaredUntil = now + 1.75;
        this.jumpAt = -999;
        const queuedMob = this.skills.snapshot().queued;
        if (
          queuedMob === "branch" ||
          queuedMob === "branch2" ||
          queuedMob === "rise" ||
          queuedMob === "rise2"
        ) {
          this.skills.clearBuffer();
        }
        this.vx = 0;
        this.effects.burst(this.x, this.y - 26, now, "hit", app.reduced);
        this.spawnFloatText(t("float.voidChains"), this.x, this.y - 80, "#e5b8ff");
        const caster = this.enemies.find(
          (e) => e.id === s.sourceId && e.hp > 0,
        );
        if (caster) {
          caster.cool = Math.min(caster.cool, now + 0.12);
        }
        render();
      }
    }
    this.knightSnares = this.knightSnares.filter((s) => s.end >= now);
    for (const h of this.elfHazards) {
      if (h.hit || now < h.at || now > h.end) continue;
      h.hit = true;
      if (h.kind === "arrow-rain") {
        app.sfx.play("lotusShot");
        this.effects.burst(h.x, h.y - 12, now, "hit", app.reduced);
      }
      if (
        Math.abs(this.x - h.x) < h.radius &&
        Math.abs(this.y - h.y) < (h.kind === "arrow-rain" ? 130 : 72)
      ) {
        const dir = this.x < h.x ? -1 : 1;
        const prevHp = this.hp;
        const prevHurtAt = this.hurtAt;
        this.damage(
          false,
          dir,
          {
            kind: h.kind === "arrow-rain" ? "flying" : "ground",
            sourceX: h.x,
            sourceY: h.y,
            direction: dir,
            instance: h.id,
          },
          false,
          h.damage ?? 1,
        );
        if (
          h.kind === "frost-pulse" &&
          this.hp < prevHp &&
          this.hurtAt === now &&
          this.hurtAt !== prevHurtAt
        ) {
          this.chilledUntil = Math.max(this.chilledUntil, now + 1.8);
          this.spawnFloatText(t("float.frostSlow"), this.x, this.y - 76, "#9eeeff");
        }
      }
    }
    this.elfHazards = this.elfHazards.filter((h) => h.end >= now);
    for (const h of this.witchHazards) {
      if (h.hit || now < h.at || now > h.end) continue;
      h.hit = true;
      if (h.kind === "witch-bind") {
        if (
          !this.doll.state.active &&
          now >= this.stunImmuneUntil &&
          now - this.dashAt >= 0.22 &&
          now - this.blinkAt >= 0.12 &&
          Math.abs(this.x - h.x) <= h.radius &&
          Math.abs(this.y - h.y) <= 84
        ) {
          this.stunnedUntil = now + WITCH_BIND_DURATION;
          this.stunImmuneUntil = now + WITCH_BIND_DURATION + 3.5;
          this.skills.cancel();
          this.dashAt = -999;
          this.vx = 0;
          this.effects.burst(this.x, this.y - 30, now, "bind", app.reduced);
          this.spawnFloatText(t("float.snare3s"), this.x, this.y - 84, "#e8bdff");
          toast(t("toast.starSnared"));
          render();
        }
      } else {
        this.effects.burst(h.x, h.y - 24, now, "defeat", app.reduced);
        this.skillArt.wave(h.x, h.y - 16, now, 1.15, false);
        if (
          Math.abs(this.x - h.x) <= h.radius &&
          Math.abs(this.y - h.y) <= 98
        ) {
          const dir = this.x < h.x ? -1 : 1;
          this.damage(
            false,
            dir,
            {
              kind: "ground",
              sourceX: h.x,
              sourceY: h.y,
              direction: dir,
              instance: h.id,
            },
            false,
            2,
          );
        }
      }
    }
    this.witchHazards = this.witchHazards.filter((h) => h.end >= now);
    const pillarStep = stepFrostPillars(
      this.frostPillars,
      dt,
      now,
      bounds,
      targets,
      { x: this.x, y: this.y },
    );
    for (const ph of pillarStep.hits) {
      const e = ph.enemy;
      if (e.hp <= 0) continue;
      for (let k = 0; k < 2 && e.hp > 0; k++) {
        hurtCreature(e, now, ph.dir, k === 0 ? 65 : 14, true);
      }
      this.effects.burst(e.x, e.y - 30, now, "hit", app.reduced, ph.dir);
      this.skillArt.impact(e.x, e.y - 30, now, ph.dir, 1);
      if (isFrostWarden(e) && e.hp > 0) {
        e.frostSkill = undefined;
        e.windupDur = undefined;
        e.warn = 0;
        e.token = false;
        e.phase = "recover";
        e.phaseAt = now;
        e.frostStaggerUntil = now + FROST_IMPACT_STAGGER;
        e.cool = Math.max(e.cool, now + FROST_IMPACT_STAGGER);
        this.spawnFloatText(t("float.iceCoreBreak"), e.x, e.y - 84, "#9ef6ff");
        app.sfx.play("shieldBreak");
        if (!app.reduced) {
          this.hitPause = Math.max(this.hitPause, 0.08);
          if (app.preferences.shake) this.cameras.main.shake(150, 0.008);
        }
      } else {
        app.sfx.play("heavyHit");
        this.spawnFloatText(t("float.iceSmash"), e.x, e.y - 74, "#bfefff");
      }
      if (e.hp <= 0) this.onEnemyDefeated(e, now);
    }
    for (const exp of pillarStep.expired) {
      app.sfx.play("explode");
      this.effects.burst(exp.x, exp.y - 24, now, "hit", app.reduced);
      if (
        exp.heroInRange &&
        !this.doll.state.active &&
        now - this.dashAt >= 0.22 &&
        now - this.blinkAt >= 0.12
      ) {
        this.applyHeroFrost(now);
      }
    }
    stepChimeEntities(
      this.chimeBells,
      this.chimeUpdrafts,
      this.chimePulses,
      now,
    );
    stepPrismEntities(this.prismMirrors, this.prismBeams, now);
    for (const pool of this.venomPools) {
      if (
        this.onGround &&
        Math.abs(this.x - pool.x) < pool.radius &&
        Math.abs(this.y - pool.y) < 28 &&
        now - pool.lastTick >= 1.25
      ) {
        pool.lastTick = now;
        this.damage(
          false,
          this.x < pool.x ? -1 : 1,
          {
            kind: "ground",
            sourceX: pool.x,
            sourceY: pool.y,
            direction: this.x < pool.x ? -1 : 1,
            instance: `venom:${pool.id}:${Math.floor(now)}`,
          },
          false,
        );
      }
    }
    const picked = stepDrops(this.drops, { x: this.x, y: this.y }, dt, now);
    for (const d of picked) {
      if (d.kind === "dew-heart") {
        if (this.hp < this.maxHp) {
          this.hp = Math.min(this.maxHp, this.hp + 1);
          this.spawnFloatText(t("float.dewDrop"), d.x, d.y - 30, "#9ef5c8");
          app.sfx.play("heal");
        } else if (stats.synergyEternalDew && this.dewShield < 1) {
          this.dewShield = 1;
          this.spawnFloatText(t("float.dewShieldPlain"), d.x, d.y - 30, "#a8f7dc");
          app.sfx.play("shieldBreak");
        } else {
          const prevEnergy = this.energy;
          this.energy = Math.min(100, this.energy + 20);
          const gained = Math.round(this.energy - prevEnergy);
          this.spawnFloatText(
            gained > 0 ? t("float.lightGain", { amount: gained }) : t("float.lightFull"),
            d.x,
            d.y - 30,
            "#e6f5c2",
          );
          app.sfx.play("drop");
        }
      } else {
        const prevEnergy = this.energy;
        this.energy = Math.min(100, this.energy + 25);
        const gained = Math.round(this.energy - prevEnergy);
        this.spawnFloatText(
          gained > 0 ? t("float.lightGain", { amount: gained }) : t("float.lightFull"),
          d.x,
          d.y - 30,
          "#ffeaa7",
        );
        app.sfx.play("drop");
      }
    }
  }

export function damage(this: JourneySceneContext, fall: boolean, direction = 0, hit?: HitContext, parryable = true, amount = 1) {
    const guard = this.skills.active;
    if (
      !fall &&
      parryable &&
      !this.doll.state.active &&
      guard?.skill === "parry" &&
      guard.age < PARRY_WINDOW
    ) {
      this.parried();
      return true;
    }
    if (
      !fall &&
      (this.doll.state.active ||
        this.clock < this.invulnUntil ||
        this.clock - this.hurtAt < 1.5 ||
        this.clock - this.dashAt < 0.22 ||
        // Gone for an instant: nothing can touch a blink.
        this.clock - this.blinkAt < 0.12 ||
        // A parry covers the rest of the same volley.
        this.clock - this.parryAt < 0.35 ||
        (hit && hit.instance === this.doll.state.instance))
    )
      return;
    if (!fall && this.dewShield > 0) {
      this.dewShield = 0;
      this.invulnUntil = Math.max(this.invulnUntil, this.clock + 0.9);
      this.effects.burst(this.x, this.y - 30, this.clock, "collect", app.reduced);
      this.spawnFloatText(t("float.dewShieldBlock"), this.x, this.y - 76, "#a8f7dc");
      app.sfx.play("shieldBreak");
      return;
    }
    this.skills.cancel();

    this.attackAt = -999;
    this.hp = Math.max(0, this.hp - amount);
    if (this.encounterMetrics) this.encounterMetrics.hits++;
    this.hitDirection = hit?.direction ?? direction;
    this.hurtAt = this.clock;
    this.effects.burst(this.x, this.y - 30, this.clock, "hurt", app.reduced);
    app.sfx.play("hurt");
    if (!app.reduced) {
      // Being hit stops the world for a beat, too.
      this.hitPause = Math.max(this.hitPause, 0.07);
      if (app.preferences.shake) this.cameras.main.shake(160, 0.007);
    }
    if (this.hp <= 0) {
      const lostPrincessBoonSeed = this.princess
        ? app.pendingPrincessBoonSeed
        : null;
      const failedEncounter = this.lockedEncounter;
      this.lockedEncounter = undefined;
      this.clearTransientCombat();
      this.purgeMirageClones();
      this.encounterMetrics = undefined;
      if (failedEncounter && !this.encounterCleared.has(failedEncounter.id)) {
        this.encountered.delete(failedEncounter.id);
        this.secondWave.delete(failedEncounter.id);
        for (const e of this.enemies) {
          if (e.arena !== failedEncounter.id) continue;
          reviveCreature(e, this.clock);
          e.dormant = true;
        }
      }
      this.dewShield = 0;
      this.airJumps = this.stats.maxAirJumps;
      this.skills.reset();
      this.doll.reset();
      this.art.defeat(this.x, this.y, this.clock, this.facing);
      this.art.actor.reset();
      if (isInTown(this.x) && this.town) {
        const townDefeat = this.town.handleDefeat(app.save);
        app.save.town = {
          ...(app.save.town ?? defaultTownSave()),
          plane: this.town.plane,
        };
        this.x = townDefeat.x;
        this.y = townDefeat.y;
        this.applyOutlandBounds(true);
        this.hp = this.maxHp;
        this.energy = 100;
        this.safe = { x: this.x, y: this.y };
        this.vx = 0;
        this.vy = 0;
        this.onGround = true;
        this.groundIndex = -1;
        this.hurtAt = -999;
        this.chilledUntil = -999;
        this.snaredUntil = -999;
        this.frozenUntil = -999;
        persist();
        syncBgm(0);
        toast(
          townDefeat.reason === "duel"
            ? t("town.toast.duelLost")
            : townDefeat.reason === "rescue"
              ? t("town.toast.cellarRescue")
              : townDefeat.reason === "paid"
                ? t("town.toast.bailoutPaid", { paid: townDefeat.bailPaid })
                : townDefeat.reason === "signet-waived"
                  ? t("town.toast.bailoutFree")
                  : t("town.toast.bailoutBroke"),
        );
        return;
      }
      const wasInOutlandDeath = isInOutland(this.x);
      if (app.save.town?.pendingTemper) {
        app.save.town.pendingTemper = false;
      }
      const fightingMorga =
        this.morga &&
        this.morga.hp > 0 &&
        !["sleep", "defeated"].includes(this.morga.phase);
      const arena = this.arenaBoss;
      const cp = wasInOutlandDeath
        ? fightingMorga
          ? { x: OUTLAND_BOSS_ARENA.right - 80, y: OUTLAND_B2_Y }
          : this.y >= 1520
            ? { x: 44820, y: OUTLAND_B2_Y }
            : OUTLAND_ENTRY
        : arena
          ? { x: arena.arena.left + 80, y: arena.arena.y }
          : (app.save.checkpointAt ??
            (app.save.checkpoint
              ? stones[app.save.checkpoint - 1]
              : { x: 130, y: GROUND_Y }));
      if (arena) this.spawnBosses();
      else {
        this.activeRematch = undefined;
        this.spawnBosses();
      }
      this.x =
        cp.x -
        (wasInOutlandDeath || arena || app.save.checkpointAt ? 0 : 65);
      this.y = cp.y;
      if (wasInOutlandDeath) this.applyOutlandBounds(true);
      this.snaredUntil = -999;
      this.snareBreakUntil = -999;
      this.snareStruggleAt = -999;
      this.snareBreakAt = -999;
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
      this.hp = this.maxHp;
      this.energy = 100;
      this.safe = { x: this.x, y: this.y };
      this.vx = 0;
      this.vy = 0;
      this.onGround = false;
      this.groundIndex = -1;
      this.hurtAt = -999;
      this.blinkAt = -999;
      this.parryAt = -999;
      this.invulnUntil = this.clock + 1.5;
      toast(t("toast.stoneRespawn"));
      if (
        lostPrincessBoonSeed !== null &&
        !app.save.pendingBoonSeeds?.includes(lostPrincessBoonSeed)
      ) {
        app.save.pendingBoonSeeds = [
          ...(app.save.pendingBoonSeeds ?? []),
          lostPrincessBoonSeed,
        ];
      }
      if (lostPrincessBoonSeed !== null) {
        persist();
        offerBoon(0, { exactSeed: lostPrincessBoonSeed });
      }
    } else if (fall) {
      this.lockedEncounter = undefined;
      this.doll.reset();
      this.art.actor.reset();
      this.vx = 0;
      this.x = this.safe.x;
      this.y = this.safe.y;
      this.airJumps = this.stats.maxAirJumps;
      this.jumpCuttable = false;
      this.onGround = false;
      this.groundIndex = -1;
      toast(t("toast.windRescue"));
    } else {
      const impact = hit ?? {
        kind: "ground",
        sourceX: this.x - direction,
        sourceY: this.y,
        direction: Math.sign(direction) || -this.facing,
        instance: `hit:${++this.hitSerial}`,
      };
      this.doll.start(impact);
      this.vx = this.doll.state.direction * this.doll.profile.horizontal;
      this.vy = -this.doll.profile.upward;
      this.onGround = false;
      this.groundIndex = -1;

      this.attackAt = -999;
      const accumulator = this.accumulator;
      this.clearInput();
      this.accumulator = accumulator;
    }
    this.vy = fall ? 0 : this.vy;
    this.lastGround = -999;
    persist();
  }
