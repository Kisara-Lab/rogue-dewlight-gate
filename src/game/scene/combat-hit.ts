import type { JourneySceneContext } from "./scene-context.ts";
import { CHIME_CRASH_PARRY_STAGGER, CHIME_CRASH_RESONANCE_STAGGER, crashChimeSylph, isChimeSylph } from "../../ai/chime-sylph.ts";
import { isRiftWitch } from "../../ai/rift-witch.ts";
import { hitGuardian } from "../../boss";
import { creatureKind } from "../../content/creatures.ts";
import { ELITES } from "../../content/elites.ts";
import { isArmorBreakingMove, isSkill, type MoveId, MOVES, PARRY, PARRY_ENERGY, SKILL_IDS } from "../../content/skills.ts";
import { creatureTuning, type Enemy, hurtCreature, juggleCorpse, liftCreature, slamCreature } from "../../creature";
import { createDrop } from "../../drops";
import { t, tEliteName } from "../../i18n/index.ts";
import { combatProps, GROUND_Y } from "../../level";
import { detonateMorgaCrystal, hitMorgaBoss } from "../../morga-boss.ts";
import { hitElvenPrincess } from "../../princess";
import { recordBestiary } from "../../state";
import { hasTownItem } from "../../town/economy.ts";
import { isInTown, TOWN_CLOCK_BELFRY_Y, TOWN_STREET_Y } from "../../town/level.ts";
import { slashAbyssPrisms } from "../abyss-prisms.ts";
import { app, persist, toast } from "../app-state.ts";
import { ringChimeBell } from "../chime-bells.ts";
import { hitFrostPillar } from "../frost-pillars.ts";
import { flipPrismMirror } from "../prism-mirrors.ts";
import { skillContains, type SkillHit } from "@kisara-lab/action-skill";
import Phaser from "phaser";

export function parried(this: JourneySceneContext, fastChain = false) {
    const now = this.clock,
      x = this.x + this.facing * 26,
      y = this.y - 34;
    const stats = this.stats;
    const hasContractShard = app.save.town?.assassinContractShard === true;
    this.skills.cancel();
    this.parryAt = fastChain ? -999 : now;
    this.strikeAt = now;
    this.airJumps = stats.maxAirJumps;
    this.riposteUntil = now + stats.riposteWindow;
    if (hasContractShard) {
      this.assassinShadowStrikeUntil = now + 5.0;
    }
    if (this.encounterMetrics) this.encounterMetrics.parries++;
    if (stats.dashResetOnKillOrParry) {
      this.dashAt = -999;
      this.speedBoostUntil = now + 0.4;
    }
    this.energy = Math.min(
      100,
      this.energy +
        PARRY_ENERGY +
        stats.riposteParryEnergy +
        (stats.synergyMirrorVolley ? 15 : 0) +
        (hasContractShard ? 6 : 0),
    );
    if (stats.synergyMirrorVolley) {
      for (const dir of [-1, 1]) {
        this.projectiles.push({
          id: `proj-${++this.projSerial}`,
          x: this.x + dir * 18,
          y: this.y - 36,
          vx: dir * 460,
          vy: -30,
          radius: 9,
          born: now,
          life: 2.2,
          reflected: true,
          homing: true,
          damage: 2 + stats.reflectBonusDamage,
          color: 0xfff0b2,
        });
      }
    }
    this.effects.burst(x, y, now, "hit", app.reduced, this.facing);
    this.skillArt.impact(x, y, now, this.facing, 1);
    this.skillArt.parryBurst(x, y, now, this.facing);
    this.skillArt.wave(x, y, now, 1, false);
    if (!fastChain) {
      this.spawnFloatText(t("float.parry"), x, y - 34, "#fff2b2");
    }
    app.sfx.play("parry");
    if (app.reduced) return;
    if (fastChain) {
      this.hitPause = Math.max(this.hitPause, 0.024);
      if (app.preferences.shake) this.cameras.main.shake(60, 0.004);
      return;
    }
    this.hitPause = Math.max(this.hitPause, PARRY.feel.hitstop);
    this.slowLeft = Math.max(this.slowLeft, 0.2);
    this.skillArt.flash(now, 1);
    this.punch(0.08);
    if (app.preferences.shake) this.cameras.main.shake(120, PARRY.feel.shake);
  }

export function spawnMirageClone(this: JourneySceneContext, parent: Enemy, now: number) {
    const lo = parent.edgeMin ?? parent.home - 240;
    const hi = parent.edgeMax ?? parent.home + 240;
    const oppSide = parent.x >= this.x ? -1 : 1;
    let cloneX = Phaser.Math.Clamp(this.x + oppSide * 135, lo + 20, hi - 20);
    if (Math.abs(cloneX - this.x) < 70) {
      cloneX = Phaser.Math.Clamp(this.x - oppSide * 145, lo + 20, hi - 20);
    }
    const clone: Enemy = {
      ...parent,
      id: `mirage-${parent.id}-${++this.projSerial}`,
      x: cloneX,
      y: parent.floor,
      home: cloneX,
      hp: 1,
      maxHp: 1,
      elite: "mirage",
      eliteName: "幻影分身",
      mirageOf: parent.id,
      splitDone: true,
      miragePending: false,
      wild: true,
      ambient: false,
      dormant: false,
      phase: "alert",
      phaseAt: now,
      seenAt: now,
      cool: now + 0.35,
      hurtAt: -999,
      diedAt: -999,
      corpse: undefined,
      token: undefined,
      go: undefined,
      wardShield: 0,
      wardedBy: undefined,
    };
    this.enemies.push(clone);
    this.effects.burst(cloneX, parent.y - 24, now, "collect", app.reduced);
    app.sfx.play("blink");
    this.spawnFloatText(t("float.mirageSplit"), parent.x, parent.y - 68, "#8ae8ff");
  }

export function onEnemyDefeated(this: JourneySceneContext, e: Enemy, now: number) {
    const stats = this.stats;
    if (!e.mirageOf) {
      recordBestiary(app.save, creatureKind(e.type));
      if (e.elite) recordBestiary(app.save, `elite:${e.elite}`);
    }
    this.effects.burst(e.x, e.y - 20, now, "defeat", app.reduced);
    app.sfx.play("heavyHit");
    if (creatureKind(e.type) === "spore" && !e.exploded) {
      e.exploded = true;
      this.explodeAt(
        e.x,
        e.y - 24,
        creatureTuning(e).explosionRadius ?? 138,
        now,
        e.id,
        true,
      );
    }
    // A kill lands with its own beat.
    if (!app.reduced) {
      this.hitPause = Math.max(this.hitPause, 0.09);
      this.slowLeft = 0.25;
      this.skillArt.wave(e.x, e.y - 20, now, 0.9, false);
    }
    const freshKill = now - this.lastKillAt >= stats.streakDuration;
    this.killStreak = freshKill ? 1 : this.killStreak + 1;
    const myStreak = this.killStreak;
    this.lastKillAt = now;
    if (this.encounterMetrics) {
      this.encounterMetrics.maxStreak = Math.max(
        this.encounterMetrics.maxStreak,
        myStreak,
      );
    }
    if (freshKill) this.streakToasted = 0;
    if (stats.dashResetOnKillOrParry) {
      this.dashAt = -999;
      this.speedBoostUntil = now + 0.4;
    }
    const elite = !e.mirageOf && e.elite ? ELITES[e.elite] : undefined;
    if (elite) {
      this.energy = Math.min(100, this.energy + elite.dropEnergy);
      if (elite.dropBead && this.collectBead(`elite-${e.id}`)) persist();
      if (e.elite === "warden")
        for (const other of this.enemies)
          if (other.wardedBy === e.id) {
            other.wardShield = 0;
            other.wardedBy = undefined;
            other.cool = Math.max(other.cool, now + 0.9);
          }
      if (e.elite === "venom") {
        this.venomPools.push({
          id: `venom-${++this.projSerial}`,
          x: e.x,
          y: e.floor,
          radius: 72,
          born: now,
          until: now + 4,
          lastTick: -999,
        });
      }
      if (e.elite === "mirage") {
        for (const other of this.enemies) {
          if (other.mirageOf === e.id && other.hp > 0) {
            other.hp = 0;
            other.diedAt = now;
          }
        }
      }
      if (
        e.elite === "venom" ||
        e.elite === "mirage" ||
        e.elite === "warden" ||
        e.elite === "thunder"
      ) {
        this.drops.push(
          createDrop(
            e.elite === "venom" || this.hp < this.maxHp
              ? "dew-heart"
              : "sun-orb",
            e.x,
            e.y - 20,
            e.floor,
            now,
            e.hitDirection ?? 1,
          ),
        );
      } else if (e.elite === "gale") {
        this.drops.push(
          createDrop(
            "sun-orb",
            e.x,
            e.y - 20,
            e.floor,
            now,
            e.hitDirection ?? 1,
          ),
        );
      }
      toast(t("toast.eliteDown", { name: e.elite ? tEliteName(e.elite) : (e.eliteName ?? "Elite"), energy: elite.dropEnergy }));
    } else if (creatureKind(e.type) === "crusher") {
      this.drops.push(
        createDrop(
          this.hp < this.maxHp ? "dew-heart" : "sun-orb",
          e.x,
          e.y - 20,
          e.floor,
          now,
          e.hitDirection ?? 1,
        ),
      );
    } else if (myStreak % 4 === 0) {
      this.drops.push(
        createDrop("sun-orb", e.x, e.y - 20, e.floor, now, e.hitDirection ?? 1),
      );
    }
    if (
      stats.sporeExplosionRadius > 0 &&
      !e.mirageOf &&
      (!stats.synergyPetalStorm || myStreak >= 4 || e.hp <= 0)
    ) {
      this.skillArt.wave(e.x, e.y - 24, now, 0.85, false);
      this.damageEnemiesInRadius(
        e.x,
        e.y - 24,
        stats.sporeExplosionRadius,
        1,
        35,
        now,
        e.id,
      );
    }
    if (
      stats.healOnEliteOrStreak &&
      (elite || myStreak % 5 === 0) &&
      this.hp < this.maxHp
    ) {
      this.hp = Math.min(this.maxHp, this.hp + 1);
      this.spawnFloatText("+1 ♥", this.x, this.y - 72, "#9ef5c8");
      app.sfx.play("heal");
    }
    if (e.wild) {
      // Ambient foes feed the fight, never the collection list.
      this.energy = Math.min(100, this.energy + 6);
      if (e.ambient) e.respawnAt = now + 40;
    } else if (this.collectBead(e.id)) persist();
    if (myStreak >= 3 && myStreak > this.streakToasted) {
      this.streakToasted = myStreak;
      toast(t("toast.killStreak", { count: myStreak }));
    }
  }

export function pulseWaveDamage(this: JourneySceneContext, x: number, y: number, radius: number, now: number) {
    this.skillArt.wave(x, y - 20, now, 1, false);
    if (
      isInTown(this.x) &&
      this.town?.plane === "exterior" &&
      Math.hypot(x - -4230, y - TOWN_CLOCK_BELFRY_Y) <= Math.max(135, radius + 45)
    ) {
      const dist = Math.hypot(x - -4230, y - TOWN_CLOCK_BELFRY_Y);
      if (
        this.town.tryStrikeBell(
          dist <= 135 ? x : -4230,
          dist <= 135 ? y : TOWN_CLOCK_BELFRY_Y,
          app.save,
        )
      ) {
        app.sfx.play("bellToll");
        this.effects.burst(-4230, 505, now, "awaken", app.reduced);
        toast(t("town.toast.bellSwing"));
        persist();
      }
    }
    for (const e of this.enemies) {
      if (
        e.dormant ||
        e.hp <= 0 ||
        Math.abs(e.x - x) > radius ||
        Math.abs(e.y - y) > 130
      )
        continue;
      const dir = Math.sign(e.x - x) || this.facing;
      const res = hurtCreature(e, now, dir, 55, true);
      if (res !== "blocked") {
        this.effects.burst(e.x, e.y - 20, now, "hit", app.reduced, dir);
        if (e.hp <= 0) this.onEnemyDefeated(e, now);
      }
    }
    for (const b of this.bosses) {
      if (
        b.hp <= 0 ||
        ["sleep", "intro", "defeated"].includes(b.phase) ||
        Math.abs(b.x - x) > radius + 30 ||
        Math.abs(b.y - y) > 130
      )
        continue;
      if (hitGuardian(b, now, true)) {
        this.effects.burst(b.x, b.y - 45, now, "hit", app.reduced, this.facing);
        this.finishBoss(b, false);
      }
    }
    if (
      this.princess &&
      this.princess.hp > 0 &&
      !["dialog", "defeated", "awaken", "blink"].includes(
        this.princess.phase,
      ) &&
      Math.abs(this.princess.x - x) <= radius + 34 &&
      Math.abs(this.princess.y - this.princess.lift - y) <= 135
    ) {
      const p = this.princess;
      const dir = Math.sign(p.x - x) || this.facing;
      const res = hitElvenPrincess(p, 2, dir, now, { heavy: true });
      this.handlePrincessEvents(p, res.events, now);
      if (res.dealt > 0 || res.shieldBroken || res.chantInterrupted) {
        this.effects.burst(p.x, p.y - p.lift - 45, now, "hit", app.reduced, dir);
      }
      if (res.defeated) this.onPrincessDefeated(p, now);
    }
    if (
      this.morga &&
      this.morga.hp > 0 &&
      !["sleep", "defeated"].includes(this.morga.phase) &&
      Math.abs(this.morga.x - x) <= radius + 36 &&
      Math.abs(this.morga.y - y) <= 135
    ) {
      if (hitMorgaBoss(this.morga, 2, now)) {
        this.effects.burst(
          this.morga.x,
          this.morga.y - 72,
          now,
          "hit",
          app.reduced,
          Math.sign(this.morga.x - x) || this.facing,
        );
        if (this.morga.hp <= 0) this.onMorgaDefeated(this.morga, now);
      }
    }
    if (
      isInTown(this.x) &&
      this.town &&
      (this.town.hasActiveCombat() || this.town.plane === "sewer")
    ) {
      const townPulse = this.town.applyHeroAttackHit(
        {
          left: x - radius,
          right: x + radius,
          top: y - 130,
          bottom: y + 40,
        },
        2,
        this.facing >= 0 ? 1 : -1,
        app.save,
        true,
      );
      if (townPulse.hits > 0) {
        this.applyTownCombatEvents(townPulse.events);
        if (townPulse.cellarEvents.length > 0) {
          this.applyTownCellarEvents(townPulse.cellarEvents);
        }
        if (townPulse.assistEvents.length > 0) {
          this.applyTownAssistEvents(townPulse.assistEvents);
        }
      }
    }
  }

export function resolveSkillHit(this: JourneySceneContext, hit: SkillHit<MoveId>) {
    const now = this.clock,
      stats = this.stats,
      move = MOVES[hit.skill],
      feel = move.feel,
      attack = move.kind === "attack";
    let landed = 0,
      dummyHit = false,
      heavy = false,
      riposteUsed = false,
      shardApplied = false,
      hitCombatTarget = false;
    const riposteWave =
      now - this.riposteSwingAt < 0.25 && this.riposteSwingId
        ? this.projectiles.find((p) => p.id === this.riposteSwingId)
        : undefined;
    const riposteReady =
      now < this.riposteUntil || now - this.riposteSwingAt < 0.25;
    const temperBonus = !isInTown(this.x) && app.save.town?.pendingTemper ? 1 : 0;
    const shardBonus = now < this.assassinShadowStrikeUntil ? 1 : 0;
    const heavyBonus =
      hit.skill === "slash3" || hit.skill === "rise2"
        ? stats.heavyBonusDamage
        : 0;
    const streakBreak =
      stats.streakArmorBreak &&
      this.killStreak >= 6 &&
      now - this.lastKillAt < stats.streakDuration;
    const aerialBonus = !this.onGround ? stats.aerialBonusDamage : 0;
    // The through-cut hits everything between where the hero vanished and
    // where they stand now.
    const path = hit.skill === "branch2";
    const pogo = hit.skill === "pogo";
    const from = Math.min(this.blinkFrom.x, this.x) - 45,
      to = Math.max(this.blinkFrom.x, this.x) + 45;
    let bodies = 0;
    const inRange = (x: number, y: number, boss = false) =>
      path
        ? x > from - (boss ? 30 : 0) &&
          x < to + (boss ? 30 : 0) &&
          Math.abs(y - this.y) < hit.height
        : pogo
          ? Math.abs(x - this.x) < hit.reach + (boss ? 36 : 12) &&
            y >= this.y - 36 &&
            y <= this.y + hit.height + (boss ? 30 : 12)
          : skillContains(hit, this, {
              id: "query",
              x,
              y,
              padding: boss ? (attack ? 30 : 25) : 0,
            });
    const spark = (x: number, y: number) => {
      this.effects.burst(x, y, now, "hit", app.reduced, hit.facing);
      this.skillArt.impact(x, y, now, hit.facing, feel.spark);
    };
    for (const b of this.bosses) {
      if (b.hp <= 0) continue;
      const wasBossBound = b.phase === "bound";
      if (
        inRange(b.x, b.y, true) &&
        !["sleep", "intro", "defeated"].includes(b.phase) &&
        (!attack || now >= b.hurtUntil) &&
        this.skills.claim(hit, `boss:${b.id}`) &&
        hitGuardian(b, now, !attack)
      ) {
        spark(b.x, b.y - 45);
        if (b.lastDamage > 0) {
          let extra = 0;
          const bossWaveId = `boss:${b.id}`;
          if (
            riposteReady &&
            !riposteUsed &&
            !riposteWave?.hitIds?.includes(bossWaveId)
          ) {
            extra += stats.riposteBonus;
            riposteUsed = true;
            riposteWave?.hitIds?.push(bossWaveId);
            this.spawnFloatText(
              t("float.riposteBonus", { bonus: stats.riposteBonus }),
              b.x,
              b.y - 105,
              "#fff0b5",
            );
          }
          if (heavyBonus > 0) extra += heavyBonus;
          if (aerialBonus > 0) extra += aerialBonus;
          if (temperBonus > 0) extra += temperBonus;
          if (app.save.outlandSeal && !attack) extra += 1;
          if (shardBonus > 0) {
            extra += shardBonus;
            shardApplied = true;
          }
          if (extra > 0 && b.hp > 0) {
            b.hp = Math.max(0, b.hp - extra);
            b.lastDamage += extra;
            if (!b.hp) {
              b.lift = 0;
              b.phase = "defeated";
              b.until = now;
              b.phaseAt = now;
              b.wave = [];
              b.hazards.length = 0;
              b.nextCombo = undefined;
            }
          }
          if (wasBossBound && stats.bindHitEnergy > 0) {
            this.energy = Math.min(100, this.energy + stats.bindHitEnergy);
          }
        }
        b.flinchAt = now;
        b.flinchDir = hit.facing;
        b.flinchPower =
          move.kind === "blink" || hit.skill === "slash3" ? 2.4 : 1;
        landed++;
        if (b.lastDamage > 0) hitCombatTarget = true;
        heavy = b.lastDamage >= 2;
        if (b.lastDamage === 0 && now - this.blockedToastAt > 2.5) {
          this.blockedToastAt = now;
          app.sfx.play("shieldBreak");
          toast(t("toast.mirrorBlocked"));
        }
        // Sword hits on a guardian have always returned a little light.
        if (attack) this.energy = Math.min(100, this.energy + 5);
        this.finishBoss(b, attack);
      }
    }
    if (
      this.princess &&
      this.princess.hp > 0 &&
      !["dialog", "defeated", "awaken", "blink"].includes(
        this.princess.phase,
      ) &&
      inRange(this.princess.x, this.princess.y - this.princess.lift, true) &&
      this.skills.claim(hit, `princess:${this.princess.id}`)
    ) {
      const pr = this.princess;
      const wasPrincessBound = pr.phase === "bound";
      const dir = hit.facing || (pr.x >= this.x ? 1 : -1);
      const isHeavyMove =
        !attack || hit.skill === "slash3" || hit.skill === "rise2";
      let rawDmg =
        (isHeavyMove ? 2 : 1) +
        (pr.phase === "bound" || pr.phase === "recover" ? 1 : 0) +
        heavyBonus +
        temperBonus +
        shardBonus +
        aerialBonus +
        (app.save.outlandSeal && !attack ? 1 : 0);
      if (
        riposteReady &&
        !riposteUsed &&
        !riposteWave?.hitIds?.includes(`princess:${pr.id}`)
      ) {
        rawDmg += stats.riposteBonus;
        riposteUsed = true;
        riposteWave?.hitIds?.push(`princess:${pr.id}`);
        this.spawnFloatText(
          t("float.riposteBonus", { bonus: stats.riposteBonus }),
          pr.x,
          pr.y - pr.lift - 108,
          "#fff0b5",
        );
      }
      const res = hitElvenPrincess(pr, rawDmg, dir, now, {
        heavy: isHeavyMove || streakBreak,
        lightCombo: attack && hit.skill !== "slash3",
      });
      spark(pr.x, pr.y - pr.lift - 45);
      this.handlePrincessEvents(pr, res.events, now);
      if (res.dealt > 0 || res.shieldBroken || res.chantInterrupted) {
        if (shardBonus > 0) shardApplied = true;
        if (wasPrincessBound && stats.bindHitEnergy > 0) {
          this.energy = Math.min(100, this.energy + stats.bindHitEnergy);
        }
        landed++;
        hitCombatTarget = true;
        heavy =
          heavy || isHeavyMove || res.shieldBroken || res.chantInterrupted;
        if (attack) this.energy = Math.min(100, this.energy + 5);
      }
      if (res.defeated) this.onPrincessDefeated(pr, now);
    }
    if (
      this.morga &&
      this.morga.hp > 0 &&
      !["sleep", "defeated"].includes(this.morga.phase) &&
      inRange(this.morga.x, this.morga.y, true) &&
      this.skills.claim(hit, `morga:${this.morga.id}`)
    ) {
      const m = this.morga;
      const wasMorgaBound = m.phase === "bound";
      const isHeavyMove =
        !attack || hit.skill === "slash3" || hit.skill === "rise2";
      let dmg =
        (isHeavyMove ? 2 : 1) +
        heavyBonus +
        temperBonus +
        shardBonus +
        aerialBonus +
        (app.save.outlandSeal && !attack ? 1 : 0);
      if (
        riposteReady &&
        !riposteUsed &&
        !riposteWave?.hitIds?.includes(`morga:${m.id}`)
      ) {
        dmg += stats.riposteBonus;
        riposteUsed = true;
        riposteWave?.hitIds?.push(`morga:${m.id}`);
        this.spawnFloatText(
          t("float.riposteBonus", { bonus: stats.riposteBonus }),
          m.x,
          m.y - 148,
          "#fff0b5",
        );
      }
      if (hitMorgaBoss(m, dmg, now)) {
        if (shardBonus > 0) shardApplied = true;
        if (wasMorgaBound && stats.bindHitEnergy > 0) {
          this.energy = Math.min(100, this.energy + stats.bindHitEnergy);
        }
        spark(m.x, m.y - 72);
        landed++;
        hitCombatTarget = true;
        heavy = heavy || isHeavyMove;
        if (attack) this.energy = Math.min(100, this.energy + 6);
        if (m.hp <= 0) this.onMorgaDefeated(m, now);
      }
    }
    for (const e of this.enemies) {
      if (e.dormant || !inRange(e.x, e.y)) continue;
      if (e.hp <= 0) {
        // A body still tumbling can be hit again, and again (keep pogo bounce even with Reduced Motion).
        if (
          (!app.reduced || pogo) &&
          e.corpse &&
          e.corpse.restAt === undefined &&
          this.skills.claim(hit, e.id) &&
          juggleCorpse(
            e,
            hit.bothSides ? Math.sign(e.x - this.x) || hit.facing : hit.facing,
            feel.push,
            !!feel.slam,
          )
        ) {
          if (!app.reduced) spark(e.x, e.y - 20);
          bodies++;
        }
        continue;
      }
      if (!this.skills.claim(hit, e.id)) continue;
      const fling =
        !feel.pull || e.hp <= 1 || hit.section === move.hits.length - 1;
      const away = Math.sign(e.x - this.x) || hit.facing;
      const wasBound = e.bound > now;
      const wasChimeDive = isChimeSylph(e) && e.chimeSkill === "dive";
      const wasChanting =
        e.elite === "elf-chanter" &&
        e.phase === "windup" &&
        e.elfChantMode === "buff";
      const armorBreak = isArmorBreakingMove(
        move.kind,
        hit.skill,
        streakBreak,
        riposteReady,
      );
      const result = hurtCreature(
        e,
        now,
        feel.pull ? (fling ? away : -away) : hit.facing,
        feel.pull && fling ? feel.push * 2.5 : feel.push,
        armorBreak,
      );
      if (result === "deflected") {
        this.triggerHeroDeflect(e, now);
        if (now - this.blockedToastAt > 2.5) {
          this.blockedToastAt = now;
          toast(t("toast.witchShield"));
        }
        continue;
      }
      spark(e.x, e.y - 20);
      if (
        isRiftWitch(e) &&
        e.witchAegisShatterAt !== undefined &&
        Math.abs(e.witchAegisShatterAt - now) < 0.01
      ) {
        app.sfx.play("shieldBreak");
        this.effects.burst(e.x, e.y - 36, now, "defeat", app.reduced);
        this.spawnFloatText(t("float.shieldStagger"), e.x, e.y - 84, "#ffd280");
        if (!app.reduced && app.preferences.shake) this.cameras.main.shake(150, 0.0085);
      }
      if (result === "blocked") {
        if (now - this.blockedToastAt > 2.5) {
          this.blockedToastAt = now;
          app.sfx.play(
            e.elite === "elf-shield" || e.elite === "rift-sword"
              ? "elfShieldClang"
              : "shieldBreak",
          );
          toast(
            e.elite === "elf-shield"
              ? t("toast.blockElfShield")
              : e.elite === "rift-sword"
                ? t("toast.blockRiftSword")
                : e.elite === "thorn"
                  ? t("toast.blockThorn")
                  : t("toast.blockWarden"),
          );
        } else if (e.elite === "elf-shield" || e.elite === "rift-sword") {
          app.sfx.play("elfShieldClang");
        }
        continue;
      }
      if (wasChanting) {
        this.onChantInterrupted(e, now, hit.facing);
      }
      if (wasBound && stats.bindHitEnergy > 0) {
        this.energy = Math.min(100, this.energy + stats.bindHitEnergy);
      }
      if (
        riposteReady &&
        !riposteUsed &&
        e.hp > 0 &&
        !riposteWave?.hitIds?.includes(e.id)
      ) {
        riposteUsed = true;
        riposteWave?.hitIds?.push(e.id);
        for (let k = 0; k < stats.riposteBonus && e.hp > 0; k++) {
          hurtCreature(e, now, hit.facing, 12, true);
        }
        this.spawnFloatText(
          t("float.riposteBonus", { bonus: stats.riposteBonus }),
          e.x,
          e.y - 68,
          "#fff0b5",
        );
      }
      if (heavyBonus > 0 && e.hp > 0) {
        hurtCreature(e, now, hit.facing, 12, true);
      }
      if (temperBonus > 0 && e.hp > 0) {
        hurtCreature(e, now, hit.facing, 10, true);
      }
      if (shardBonus > 0 && e.hp > 0) {
        hurtCreature(e, now, hit.facing, 12, true);
      }
      if (shardBonus > 0) {
        shardApplied = true;
      }
      if (app.save.outlandSeal && !attack && e.hp > 0) {
        hurtCreature(e, now, hit.facing, 10, true);
      }
      if (stats.aerialBonusDamage > 0 && aerialBonus > 0 && e.hp > 0) {
        hurtCreature(e, now, hit.facing, 12, true);
      }
      if (feel.lift) liftCreature(e);
      if (feel.slam) slamCreature(e);
      if (pogo && wasChimeDive && e.hp > 0) {
        crashChimeSylph(e, now, CHIME_CRASH_PARRY_STAGGER, hit.facing);
        app.sfx.play("shieldBreak");
        this.spawnFloatText(t("float.pogoBreak"), e.x, e.y - 84, "#9efad4");
        if (!app.reduced && app.preferences.shake) this.cameras.main.shake(140, 0.008);
      }
      hitCombatTarget = true;
      landed++;
      if (e.hp <= 0) {
        this.onEnemyDefeated(e, now);
      }
    }
    if (hitCombatTarget && stats.synergySkyDancer && !this.onGround) {
      this.dashAt = -999;
    }
    for (const p of combatProps) {
      if (this.brokenProps.has(p.id)) continue;
      if (this.lockedEncounter && p.arenaId !== this.lockedEncounter.id)
        continue;
      if (inRange(p.x, p.y - 22) && this.skills.claim(hit, `prop:${p.id}`)) {
        this.triggerProp(p.id, now);
        landed++;
      }
    }
    const pillarBreak = isArmorBreakingMove(
      move.kind,
      hit.skill,
      streakBreak,
      riposteReady,
    );
    for (const fp of this.frostPillars) {
      if (fp.state !== "standing") continue;
      if (inRange(fp.x, fp.y - 28) && this.skills.claim(hit, fp.id)) {
        const res = hitFrostPillar(fp, hit.facing, pillarBreak, now);
        spark(fp.x, fp.y - 28);
        landed++;
        if (res === "launched") {
          app.sfx.play("shieldBreak");
          this.hitPause = Math.max(this.hitPause, 0.06);
          this.spawnFloatText(t("float.iceShot"), fp.x, fp.y - 78, "#9ef6ff");
        } else {
          app.sfx.play("elfShieldClang");
          this.spawnFloatText(t("float.iceCrack"), fp.x, fp.y - 74, "#d8faff");
        }
      }
    }
    let chimeBellBounced = false;
    for (const bell of this.chimeBells) {
      if (bell.state !== "hostile") continue;
      const bellNear =
        inRange(bell.x, bell.y + 24) ||
        (pogo
          ? Math.abs(bell.x - this.x) < hit.reach + 38 &&
            bell.y >= this.y - 38 &&
            bell.y <= this.y + hit.height + 38
          : Math.hypot(bell.x - this.x, bell.y - (this.y - 26)) <=
              Math.max(66, hit.reach + 28) &&
            (hit.bothSides || (bell.x - this.x) * hit.facing >= -32));
      if (!bellNear || !this.skills.claim(hit, bell.id)) continue;
      const sylph = this.enemies.find(
        (cand) => cand.id === bell.sourceId && cand.hp > 0,
      );
      const res = ringChimeBell(bell, sylph, now);
      if (res.damage <= 0) continue;
      landed++;
      chimeBellBounced = true;
      spark(bell.x, bell.y);
      this.vy = -515;
      this.jumpCuttable = true;
      this.onGround = false;
      this.groundIndex = -1;
      this.lastGround = -999;
      this.launchAt = now;
      this.airJumps = Math.max(this.airJumps, 1);
      this.skills.restoreAir("rise");
      this.skillArt.wave(bell.x, bell.y, now, 0.72, false);
      app.sfx.play("bead", 980);
      if (sylph) {
        const pulseDir = Math.sign(sylph.x - bell.x) || hit.facing;
        this.chimePulses.push({
          id: `cp-${++this.projSerial}`,
          fromX: bell.x,
          fromY: bell.y,
          toX: sylph.x,
          toY: sylph.y - 30,
          born: now,
          expiresAt: now + 0.35,
          wingBreak: res.wingBreak,
        });
        for (let k = 0; k < res.damage && sylph.hp > 0; k++) {
          hurtCreature(sylph, now, pulseDir, k === 0 ? 34 : 10, true);
        }
        if (sylph.hp > 0 && res.wingBreak) {
          crashChimeSylph(sylph, now, CHIME_CRASH_RESONANCE_STAGGER, pulseDir);
          app.sfx.play("shieldBreak");
          this.hitPause = Math.max(this.hitPause, 0.08);
          if (!app.reduced && app.preferences.shake)
            this.cameras.main.shake(150, 0.0085);
          this.spawnFloatText(t("float.chimeBreak"), sylph.x, sylph.y - 88, "#ffe89c");
        } else if (sylph.hp > 0) {
          this.spawnFloatText(t("float.chimeCounter"), bell.x, bell.y - 44, "#9efad4");
        }
        if (sylph.hp <= 0) this.onEnemyDefeated(sylph, now);
      }
    }
    for (const pm of this.prismMirrors) {
      if (pm.state !== "hostile") continue;
      const nearMirror =
        inRange(pm.x, pm.y + 20) ||
        (Math.hypot(pm.x - this.x, pm.y - (this.y - 26)) <=
          Math.max(66, hit.reach + 26) &&
          (hit.bothSides || (pm.x - this.x) * hit.facing >= -30));
      if (!nearMirror || !this.skills.claim(hit, pm.id)) continue;
      if (flipPrismMirror(pm, now)) {
        landed++;
        spark(pm.x, pm.y);
        app.sfx.play("bead", 1060);
        this.skillArt.wave(pm.x, pm.y, now, 0.58, false);
        this.spawnFloatText(t("float.mirrorFlip"), pm.x, pm.y - 40, "#ffe48a");
      }
    }
    const prismHitBox = path
      ? {
          left: from,
          right: to,
          top: this.y - hit.height - 32,
          bottom: this.y + 32,
        }
      : pogo
        ? {
            left: this.x - hit.reach - 18,
            right: this.x + hit.reach + 18,
            top: this.y - 36,
            bottom: this.y + hit.height + 16,
          }
        : {
            left: hit.bothSides
              ? this.x - hit.reach - 28
              : this.x + (hit.facing > 0 ? -24 : -hit.reach - 28),
            right: hit.bothSides
              ? this.x + hit.reach + 28
              : this.x + (hit.facing > 0 ? hit.reach + 28 : 24),
            top: this.y - hit.height - 32,
            bottom: this.y + 32,
          };
    if (
      isInTown(this.x) &&
      this.town?.tryStrikeBell(
        this.x,
        this.y,
        app.save,
        hit.facing >= 0 ? 1 : -1,
        !!hit.bothSides,
      )
    ) {
      app.sfx.play("bellToll");
      this.effects.burst(-4230, 505, now, "awaken", app.reduced);
      if (!app.reduced && app.preferences.shake) this.cameras.main.shake(140, 0.005);
      toast(t("town.toast.bellSwing"));
      persist();
    }
    const heavyForManhole =
      !attack ||
      hit.skill === "slash3" ||
      hit.skill === "pogo" ||
      hit.skill === "rise2";
    const nearManhole =
      isInTown(this.x) &&
      this.town?.plane === "exterior" &&
      !app.save.town?.manholeOpened &&
      Math.hypot(this.x - -3350, this.y - TOWN_STREET_Y) <= 105 &&
      (hit.bothSides || (-3350 - this.x) * hit.facing >= -28);
    if (
      nearManhole &&
      !heavyForManhole &&
      !hasTownItem(app.save, "manhole-crowbar")
    ) {
      if (this.skills.claim(hit, "manhole-need-heavy")) {
        app.sfx.play("shieldBreak");
        toast(t("town.toast.manholeNeedHeavy"));
      }
    } else if (
      isInTown(this.x) &&
      this.town?.trySmashManhole(
        this.x,
        this.y,
        app.save,
        hit.facing >= 0 ? 1 : -1,
        !!hit.bothSides,
      )
    ) {
      app.sfx.play("gateCreak");
      this.effects.burst(-3350, TOWN_STREET_Y - 12, now, "hit", app.reduced);
      if (!app.reduced && app.preferences.shake) this.cameras.main.shake(130, 0.006);
      toast(t("town.toast.manholeSmash"));
      persist();
    }
    const townArmorBreak = isArmorBreakingMove(
      move.kind,
      hit.skill,
      streakBreak,
      riposteReady,
    );
    const townBaseDmg =
      hit.skill.startsWith("branch") ||
      hit.skill === "rise" ||
      hit.skill === "bloom" ||
      hit.skill === "slash3"
        ? 2
        : 1;
    const townStrike = isInTown(this.x)
      ? this.town?.applyHeroAttackHit(
          prismHitBox,
          townBaseDmg + shardBonus + aerialBonus,
          hit.facing >= 0 ? 1 : -1,
          app.save,
          townArmorBreak,
          (id) => this.skills.claim(hit, id),
        )
      : null;
    if (townStrike && townStrike.hits > 0) {
      landed += townStrike.hits;
      if (shardBonus > 0 && townStrike.damageHits > 0) shardApplied = true;
      if (townStrike.boundHits > 0 && stats.bindHitEnergy > 0) {
        this.energy = Math.min(100, this.energy + stats.bindHitEnergy);
      }
      if (townStrike.damageHits > 0 && stats.synergySkyDancer && !this.onGround) {
        this.dashAt = -999;
      }
      spark(this.x + hit.facing * 42, this.y - 30);
      this.applyTownCombatEvents(townStrike.events);
    }
    if (shardApplied && shardBonus > 0) {
      this.assassinShadowStrikeUntil = -999;
      this.spawnFloatText(
        t("float.pactMark"),
        this.x + hit.facing * 42,
        this.y - 76,
        "#ff7692",
      );
    }
    if (townStrike && townStrike.cellarEvents.length > 0) {
      this.applyTownCellarEvents(townStrike.cellarEvents);
    }
    if (townStrike && townStrike.assistEvents.length > 0) {
      this.applyTownAssistEvents(townStrike.assistEvents);
    }
    const abyssDetonations = slashAbyssPrisms(this.abyssPrisms, prismHitBox);
    for (const det of abyssDetonations) {
      landed++;
      heavy = true;
      app.sfx.play("explode");
      this.effects.burst(det.x, det.y, now, "awaken", app.reduced);
      this.skillArt.wave(det.x, det.y, now, 1.15, true);
      if (!app.reduced && app.preferences.shake) this.cameras.main.shake(175, 0.009);
      this.spawnFloatText(t("float.prismOverload"), det.x, det.y - 46, "#ffb3f6");
      for (const e of this.enemies) {
        if (e.dormant || e.hp <= 0) continue;
        if (Math.hypot(e.x - det.x, e.y - 28 - det.y) > det.radius) continue;
        e.wardShield = 0;
        e.wardedBy = undefined;
        const pdir = Math.sign(e.x - det.x) || hit.facing;
        for (let k = 0; k < det.damage && e.hp > 0; k++) {
          hurtCreature(e, now, pdir, k === 0 ? 48 : 10, true);
        }
        e.bound = Math.max(e.bound, now + 2.2);
        this.effects.burst(e.x, e.y - 24, now, "hit", app.reduced, pdir);
        if (e.hp <= 0) this.onEnemyDefeated(e, now);
      }
      if (
        this.morga &&
        this.morga.hp > 0 &&
        !["sleep", "defeated"].includes(this.morga.phase) &&
        Math.hypot(this.morga.x - det.x, this.morga.y - 48 - det.y) <=
          det.radius + 110
      ) {
        if (detonateMorgaCrystal(this.morga, now, det.bossDamage)) {
          this.morgaArt?.triggerBackfire(det.x, det.y, now + 0.55);
          this.spawnFloatText(
            t("morga.coreRecoil", { dmg: det.bossDamage }),
            this.morga.x,
            this.morga.y - 160,
            "#ffe494",
          );
          if (this.morga.hp <= 0) this.onMorgaDefeated(this.morga, now);
        }
      }
    }
    if (riposteUsed) {
      this.riposteUntil = -999;
      this.skillArt.wave(
        this.x + this.facing * 45,
        this.y - 32,
        now,
        0.9,
        false,
      );
    }
    if (
      stats.sporeExplosionRadius > 0 &&
      hit.skill === "slash3" &&
      landed > 0
    ) {
      this.skillArt.wave(
        this.x + this.facing * 50,
        this.y - 24,
        now,
        0.8,
        false,
      );
      this.damageEnemiesInRadius(
        this.x + this.facing * 50,
        this.y - 24,
        stats.sporeExplosionRadius,
        1,
        35,
        now,
      );
    }
    if (
      stats.heavyWaveRadius > 0 &&
      (hit.skill === "slash3" || hit.skill === "rise2") &&
      landed > 0 &&
      this.heavyWaveFor !== hit.instance
    ) {
      this.heavyWaveFor = hit.instance;
      this.pulseWaveDamage(
        this.x + this.facing * 40,
        this.y,
        stats.heavyWaveRadius,
        now,
      );
    }
    if (
      isSkill(hit.skill) &&
      this.training &&
      this.x < 1100 &&
      inRange(650, GROUND_Y) &&
      this.skills.claim(hit, "dummy")
    ) {
      spark(650, GROUND_Y - 40);
      dummyHit = true;
      this.trainingHits.add(hit.skill);
      if (this.trainingHits.size === 3 && !app.save.skillTutorial) {
        app.save.skillTutorial = true;
        persist();
        toast(t("toast.trainingDone"));
      }
    }
    if (pogo && (landed > 0 || bodies > 0 || dummyHit) && !chimeBellBounced) {
      this.vy = -495;
      this.jumpCuttable = true;
      this.onGround = false;
      this.groundIndex = -1;
      this.lastGround = -999;
      this.launchAt = now;
      this.airJumps = Math.max(this.airJumps, 1);
      this.skills.restoreAir("rise");
      this.skillArt.wave(this.x, this.y + 18, now, 0.65, false);
      app.sfx.play("doubleJump", 740);
    }
    if (!landed && (bodies || dummyHit)) {
      if (dummyHit) {
        this.skills.confirm(hit.instance);
        this.strikeAt = now;
      }
      if (!app.reduced) {
        this.hitPause = Math.max(this.hitPause, 0.045);
        app.sfx.play("hit");
      }
      return;
    }
    if (!landed) return;
    // Everything a hit feels like hangs off real contact, never the timeline.
    this.skills.confirm(hit.instance);
    if (
      (isSkill(hit.skill) || hit.skill === "branch2" || hit.skill === "rise2") &&
      stats.skillHitCooldownRefund > 0 &&
      this.cooldownRefundFor !== hit.instance
    ) {
      this.cooldownRefundFor = hit.instance;
      for (const id of SKILL_IDS) {
        this.skills.cooldowns[id] = Math.max(
          0,
          this.skills.cooldowns[id] - stats.skillHitCooldownRefund,
        );
      }
    }
    this.strikeAt = now;
    app.sfx.play(
      heavy || riposteUsed || hit.skill === "slash3" || move.kind === "blink"
        ? "heavyHit"
        : "hit",
    );
    this.energy = Math.min(100, this.energy + feel.energy * landed);
    if (!app.reduced) {
      this.hitPause = Math.min(
        0.145,
        Math.max(this.hitPause, feel.hitstop * (heavy ? 1.25 : 1)),
      );
      if (app.preferences.shake) this.cameras.main.shake(110, feel.shake);
      if (move.kind === "blink" || hit.skill === "slash3" || riposteUsed) {
        this.punch(0.075);
        this.skillArt.flash(now, 1);
      }
    }
  }
