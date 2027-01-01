<div align="center">

# Dewlight Gate · Rogue Dewlight Gate

[简体中文](README.md) | **English**

> A high-challenge 2D side-scrolling action roguelike & dual-realm exploration game evolved from [Dewlight Gate](https://github.com/Sekai6/dewlight-gate) `v1.5.0`.  
> Combines responsive parry-focused blade combat, interconnected multi-realm maps (gardens, subterranean Abyssal Outland, Elven Sky-Gate, and Sivi border town), non-linear stealth & 3-star wanted sandbox play, a multilingual Dewlight Compendium, and 20 original dynamic soundtrack cues.

[![Live Play](https://img.shields.io/badge/Play-GitHub%20Pages-2ea44f?logo=github)](https://kisara-lab.github.io/rogue-dewlight-gate/)
[![Action-A](https://img.shields.io/badge/Engine-Action--A%200.2.1-5c6ac4)](https://github.com/Kisara-Lab/action-a)
![Codex](https://img.shields.io/badge/Compendium-7%20Vols%20%C2%B7%20124%20Entries-d9a05b)
![BGM](https://img.shields.io/badge/Original%20BGM-20%20Tracks-3a86a8)
![Skeleton](https://img.shields.io/badge/Procedural%20Rig-261%20Parts-6f42c1)
![i18n](https://img.shields.io/badge/Language-14%20locales-0d9488)
![Tests](https://img.shields.io/badge/Unit%20Tests-298%20Passed-2da44e)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

[Gallery](#gallery) · [Core Features](#core-features) · [Controls](#controls) · [Quick Start & Preview Stages](#quick-start--preview-stages) · [Architecture & Verification](#architecture--verification) · [Save & Compatibility](#save--compatibility) · [Extended Docs](#extended-docs)

</div>

![Twin-Shade Guardians combat and stained-glass HUD](docs/media/boss-twin.png)

---

## Gallery

|        Upgraded Hero Rig & 8-Layer Dewlight Aura        |      Elven Legion Formation & Starlight Hexagram       |
| :-----------------------------------------------------: | :----------------------------------------------------: |
|   ![Hero upgrade screenshot](docs/media/hero-upgrade.png) | ![Elven Legion screenshot](docs/media/elf-legion.png) |
| **Hidden Boss: Morningstar Princess Elenoa (Twin-Chant)** |  **Hidden Underground: Abyssal Outland & Forge Lord Morga** |
| ![Morningstar Princess Elenoa](docs/media/elf-princess.png) | ![Forge Lord Morga screenshot](docs/media/outland-morga.png) |
|  **Elven Sky-Gate · Moon-Stag Serena Cutscene**          | **Sivi Frontier · Morning Mist Town (Sheathed Market)** |
| ![Moon-Stag Serena screenshot](docs/media/moon-deer-serena.png) | ![Morning Mist Town screenshot](docs/media/town-morning-mist.png) |
|   **Runeblade Knight Duel & Void-Chain Counterplay**     |  **English Dewlight Compendium (7 Vols)** |
| ![Runeblade Knight screenshot](docs/media/elite-knight.png) | ![English Dewlight Compendium](docs/media/codex-en.png) |

---

## Core Features

### 1. Interconnected Multi-Realm World

- **Six Distinct Gardens ("6 Gardens, 6 Vistas")**: `Dewdrop Porch` / `Fern & Shallow Brook` → `Shattered Mirror Bridge` / `Stilled Conservatory` → `Windchime Canopy` → `Garden of Intertwined Bloom`, spanning **11 two-wave encounters**, **22 shattering dew crystals**, and **18 spring buds** across bespoke palettes and atmospheric layers.
- **Hidden Underground — Abyssal Outland**: Tear open a rift beneath `Shattered Mirror Bridge` to descend through `Abyssal Outpost` and `Abyssal Foundry`, facing 5 Abyssal Vanguard archetypes and **Forge Lord Morga** to claim the `Abyssal Forge Seal`.
- **Sky Monument — Elven Sky-Gate**: A suspended celestial astrolabe high above the canopy; your first arrival triggers a one-time cutscene with **Moon-Stag Serena**, who grants the key relic **`Moon Mirror`** (unlocking clocktower scrying and cross-realm commentary).
- **Border Town — Morning Mist Town**: Push open the starting iron gate at `x = 0` with `F` to cross seamlessly from misty courtyard twilight into warm autumn maple streets extending to `x = -6,700` across three elevations and six districts—including `Descent Road · Northern Stele`, `East Outpost · Foothill Market`, a three-floor `Morning Mist Tavern · Upper Inn`, a four-floor `Archon Manor · Clocktower Plaza`, `Windwatch Cliff · Royal Carriage`, the drainage sewers, and `Broken Sivi Post Road · Mist's Edge`.

### 2. High-Skill Action Combat & Enemy Ecology

- **Fluid Blade Arts & Parry Loop**: 3-hit ground combo (armor-breaking finisher), aerial slashes, and `S / ↓ + LMB` **pogo bounce**; three Blade Arts (`Q` `Refracting Bough`, `E` `Rising Tendril`, `R` `Dewbloom Whirl`) with free second-stage follow-ups; `0.18s` RMB **Parry** reflects needles, arrows, and guardian blades while priming a ranged crescent **`Riposte`**; ragdoll tech (`DollHitController`), corpse bowling, and `T` **`Vine Bind`**.
- **Roguelike Builds**: Earn `S / A / B` encounter grades to draft from **12 Dewlight Blessings** and activate **6 Resonance Synergies** (such as `Azure Sky Dancer` triple jump, `Thousand-Mirror Volley`, and `Eternal Dewspring`).
- **Game languages** — Choose Simplified Chinese, English, Japanese, Korean, French, Literary Chinese parody, a late Qing and early Republican vernacular parody (`?lang=jindai`), Old English (`?lang=ang`), [Sivi Lera](docs/LANGUAGES.md) (`?lang=sivi`), plain Chinese, Pinyin, Caesar cipher+6, Katakana, or mirrored Chinese on the title screen or in pause settings. Menus, dialogue, cutscenes, and the Codex share the [172-term glossary](docs/GLOSSARY.md).
- **Faction & Boss Overview**:

| Faction / Tier | Representative Units & Highlights |
| :--- | :--- |
| **Garden Denizens (6 Base)** | `Moss Shade`, `Dew Moth`, `Thorn Spitter`, `Stone-Shell Crusher`, `Shadowblade Stalker`, `Burst Spore` |
| **Classic Affix Elites (5)** | `Bramble Carapace`, `Galeborn`, `Light Warden`, `Blight-Dew`, `Mirage Weaver` |
| **Signature High-Threat Elites (3)** | `Stormflash Assassin`, `Crimson-Lotus Archer`, `Runeblade Knight` |
| **Elven Legion (4 Units)** | `Silverwall Shieldbearer`, `Elven Marksman`, `Starlight Chanter`, `Elven Spellblade` |
| **Rift Units & Old Gardeners** | `Rift Swordsman Veil`, `Eclipse Saber Crowshade`, `Rift Witch Shamu`; `Frost-Slumber Warden`, `Chime Sylph`, `Prism Weaver` |
| **Abyssal Vanguard (5 Units)** | `Abyss-Iron Halberdier`, `Rift Lantern Imp`, `Light-Thief Arbalest`, `Foundry Flail Juggernaut`, `Light-Thief Forgemaster` |
| **Act Guardians (4)** | `Dew-Crown Guardian` → `Twin-Shade Guardians` → `Mirror-Breaker Guardian` → `Final-Bloom Guardian` |
| **Hidden Bosses & Gauntlets** | **Morningstar Princess Elenoa** (dual-slot Twin-Chant AI with smart Challenge-mode tactics & two exclusive tracks), **Forge Lord Morga** (two-phase Foundry boss), and **Mistveil Shadow** (20-slash variable-rhythm parry gauntlet guarding `Nameless Pact Shard`) |

### 3. Morning Mist Town Sandbox & Dual-Realm Butterfly Effects

- **Sword Etiquette & Bead Coins Economy**: Entering town automatically sheaths your blade; double-click or hold LMB to draw and startle peddlers or alert guards. A dedicated `save.beadCoins` **Bead Coins** ledger powers four shops: Blacksmith Ulf (forge tempering, boon fuse, cloak & blade dyes), Morning Mist Tavern (stew, stout, warm ale flask), Court Mage Vena (high-value intel buyer), and Sewer Broker Grayrat (fencing & stealth tools), alongside the Bounty Board and tavern cellar cleanup.
- **4-Way Non-Linear Stealth Infiltration**: Vault the manor's second-floor window, strike the clocktower bell with a crescent wave to lure guards out, bind targets through windows with vines, shatter stained glass onto rooftops, break open street manholes into the sewers, or crouch atop the clocktower with the **`Moon Mirror`** to overhear royal carriage secrets—all order-independent with no mandatory quest lock to obtain the `Copy of the Lost-Dragon Royal Edict`.
- **Reputation Tiers × 3-Star Wanted Pursuit**: Reputation tiers (`Shadow Notorious` / `Passing Wayfarer` / `Honored Guest` / `Northern Star Laureate`) shift shop discounts, suspicion gain, and unlock the **`Sivi Star Signet`**. Escalate from ★1 whistle negotiation → ★2 lockdown with rooftop archers & shield flankers → ★3 tavern door-breach led by `Vanguard Greatsword Roland` plus the East Outpost heavy ballista. Three zero-softlock endings let you escape via sewer/iron gate slam, bail out at the entrance, or repel Roland directly.
- **Living Cast & Cross-Realm Commentary**: The vanguard trio relocates dynamically across town (tavern, Northern Stele, East Slope defense, Windwatch Cliff 1v1 duel) based on courtyard progress; three-way intel stances (honest / conceal / misdirect) echo across both realms; **Moon-Stag Serena** reacts with bespoke snark to major town actions.

### 4. Dewlight Compendium, 20 Original Tracks, Localization & Rendering

- **Dewlight Compendium (`B`)**: **7 volumes, 124 entries** (`Garden Denizens` 6 / `Elites & Guardians` 30 / `Blessings & Synergies` 18 / `Blade Arts & Skills` 10 / `Atlas of the Six Gardens` 15 / `Original Soundtrack` 20 / `Chronicles & Factions` 25) with vector specimens, cross-links, low-volume reading accompaniment, and full-volume track previews.
- **20 Original Dynamic BGM Tracks** (`public/audio/bgm/`): Title, exploration acts, encounters, act bosses, Elenoa's duel pair, 3 Abyssal Outland themes, 4 Morning Mist Town cues, and Serena's dedicated cutscene score—automatically ducking during dialogue and Compendium reading.
- **Instant Language Switching (`src/i18n/`)** across the UI, HUD, NPC dialogue, canvas callouts, cutscenes, and all 124 Compendium entries. Enforced by the **172-term glossary** ([docs/GLOSSARY.md](docs/GLOSSARY.md)) and automated unit tests.
- **Procedural Skeletal Rendering**: **261 zero-texture vector parts** (`222` combat + `39` civic `action-a-civic` parts); Canvas by default with optional **WebGPU** atmosphere, high-contrast UI, and reduced-motion modes.

---

## Controls

Designed for desktop browsers (`>= 1024px` wide) with keyboard and mouse.

### Combat & Exploration

| Input | Action |
| :--- | :--- |
| `A` / `D` or `←` / `→` | Move (hold `C` to walk); steer recovery after knockback |
| `SPACE` | Jump / double jump (triple jump with `Azure Sky Dancer`); tech or break free from binds |
| `S` / `↓` | Look down on ledges; drop through thin platforms with `SPACE`; **hold + LMB midair to pogo** |
| `LMB` | 3-hit ground combo (armor-break finisher) / air slash; fires crescent `Riposte` wave when primed |
| `RMB` | `0.18s` `Parry` (reflects needles, arrows & guardian blades; breaks void chains when bound) |
| `Shift` | Dash with i-frames (`0.7s` base cooldown); also techs or struggles free |
| `Q` / `E` / `R` | `Refracting Bough` (`20` `Light Energy`) / `Rising Tendril` (`25`) / `Dewbloom Whirl` (`35`, midair) |
| `T` / `V` | `Vine Bind` (root foes, crack mirror shields, cleanse venom, lock platforms) / `Dewdrop Vitality` (`45` for +1 HP) |
| `F` | Interact, rotate prisms, activate waystones, push gates, traverse portals & sewer hatches |
| `1` / `2` / `3` | Quick-pick a `Dewlight Blessing` during reward selection |
| `B` | Toggle `Dewlight Compendium` (`↑` / `↓` navigate, `Esc` close) |
| `Tab` / `Esc` | Pause journal (fast travel, bestiary, logs, language switcher, graphics & audio settings) |
| `H` / `Y` | Toggle path guidance (`H`); retry current boss fight (`Y`) |

### Morning Mist Town & Stealth

| Input | Action |
| :--- | :--- |
| `F` at `x = 0` | Push open the iron gate to enter or return from `Morning Mist Town` |
| Double-click / hold `LMB` | Toggle between sheathed stroll and drawn blade (startles peddlers & alerts guards) |
| `S` / `↓` (Clocktower, etc.) | Crouch to peer down; channels the `Moon Mirror` scrying beam when owned |
| `F` | Talk to NPCs, trade, take bounties, vault windows, read edicts, open manholes & hatches |

---

## Quick Start & Preview Stages

Requires **Node.js `>= 22.18`** and npm (use `npm.cmd` / `npx.cmd` on Windows PowerShell if script execution is restricted):

```sh
npm ci
npm run dev
```

Available DEV entry points (stripped automatically from production builds):

- **Game**: `http://127.0.0.1:5173/`
- **Engine Labs**: `?action-skill` · `?action-a`
- **Preview Stages (`?scene=`)**:
  - Gardens: `porch` · `brook` · `bridge` · `greenhouse` · `canopy` · `sanctuary`
  - Combat & Elites: `hero` · `showcase` · `thunder` · `lotus` · `knight` · `rift-scouts` · `rift-witch` · `frost-warden` · `chime-sylph` · `prism-weaver`
  - Elven Legion & Elenoa: `elf-showcase` · `elf-legion` · `elf-blade` · `elf-princess-dialog` · `elf-princess`
  - Guardians: `bosses` · `twin` · `mirror` · `final`
  - Abyssal Outland: `outland-gate` · `outland-b1` · `outland-shaft` · `outland-b2` · `outland-showcase` · `outland-boss&phase=2`
  - Sky-Gate & Cutscene: `elven-gate` · `moon-deer`
  - Morning Mist Town & Challenge: `town&spot=market&rep=60&sheathed=1` · `town&wanted=3` · `town-west-assassin`

Production build & preview (automatically deployed to GitHub Pages on push to `main` via [.github/workflows/deploy-pages.yml](.github/workflows/deploy-pages.yml)):

```sh
npm run build
npm run preview
```

> Vite `manualChunks` splits the bundle into `vendor-phaser`, `locales`, `content-skins`, `codex`, `town`, `game-core`, and `main` for efficient caching.

---

## Architecture & Verification

The layered animation engine, skill runtime, and side-scrolling action camera are published separately on npm from [Kisara-Lab/action-a](https://github.com/Kisara-Lab/action-a) (**`@kisara-lab/action-a`**, **`@kisara-lab/action-skill`**, and **`@kisara-lab/action-camera`** `^0.2.1`):

```text
rogue-dewlight-gate/
├── public/audio/bgm/              # 20 original dynamic BGM tracks
├── src/
│   ├── ai/                        # Pure TS AI modules (elites, Elven Legion, Rift, Gardeners, Abyssal)
│   ├── codex/                     # Shared Compendium unlock rules
│   ├── content/                   # Rigs, clips, skins/ (222 combat + 39 civic parts), lore & cutscenes
│   ├── game/
│   │   ├── scene/                 # Modularized scene subsystems (physics, combat, bosses, town bridge, draw)
│   │   └── *.ts                   # HUD, modals, VFX, preview stages, prisms/bells/frost pillars
│   ├── i18n/                      # 14 locales and registers, 172-term glossary
│   ├── town/                      # Morning Mist Town (layout, etiquette, economy, stealth, rep, wanted, shadow)
│   ├── princess*.ts / morga*.ts   # Morningstar Princess Elenoa & Forge Lord Morga AI, visuals & portraits
│   ├── codex-*.ts / boons.ts      # 7-volume 124-entry Compendium & 12 Blessings × 6 Synergies
│   ├── bgm.ts / sfx.ts            # Dynamic BGM cues & WebAudio SFX
│   └── main.ts                    # Phaser scene orchestration & main loop
├── tests/                         # 50 test files, 298 native Node unit tests
├── e2e/                           # Playwright end-to-end smoke tests
└── docs/                          # Glossary, engine guides, release notes & media screenshots
```

Verification commands:

```sh
npx tsc --noEmit
npm test
npm run format:check
npm run build
npx playwright install chromium
npm run test:e2e
```

---

## Save & Compatibility

- **Autosave**: Persists progress, blessings, Compendium discovery, Abyssal Outland flags, and Morning Mist Town state in `localStorage` (`dewlight.save.v2`), with monotonic write revisions preventing stale tabs from clobbering newer saves and automatic legacy migration.
- **Platform & Input**: Built for desktop keyboard + mouse; custom rebinding, touch, gamepad, and multiplayer are not currently supported.
- **Rendering Fallback**: WebGPU lighting requires a WebGPU-capable browser (`localhost` or HTTPS) and gracefully falls back to Canvas if unavailable or lost.

---

## Extended Docs

- Immutable Glossary: [GLOSSARY.md](docs/GLOSSARY.md) (172 canonical terms)
- Engine & Mechanics: [ACTION-A.md](docs/ACTION-A.md) · [ACTION-SKILL.md](docs/ACTION-SKILL.md) · [ACTION-A-DOLL-HIT.md](docs/ACTION-A-DOLL-HIT.md)
- Release History: [rogue.5](docs/RELEASE-rogue.5.md) · [rogue.4](docs/RELEASE-rogue.4.md) · [v1.5.0](docs/RELEASE-v1.5.0.md) · [v1.4.0](docs/RELEASE-v1.4.0.md) · [v1.3.0](docs/RELEASE-v1.3.0.md) · [v1.2.0](docs/RELEASE-v1.2.0.md)

## License

Source code and original artwork are licensed under [MIT](LICENSE). Third-party dependencies such as Phaser follow their respective licenses.
