import type { LocaleDictionary } from "../../types.ts";

export const RUNTIME_EN_US: LocaleDictionary = {
  // === HUD Progress Rail Tooltips ===
  "rail.outlandArena": "Abyssal Arena",
  "rail.gardenArena": "Courtyard Encounter",

  // === Elven Sky-Gate Ground Waystone ===
  "elvenGate.groundToast":
    "Waystone Inscription: Below the windchimes belongs to morning dew; above belongs to the stars. Ride the starlight updraft between the twin pylons to ascend.",
  "elvenGate.groundLog":
    "Elven Sky-Gate · Ground Waystone: Below the windchimes belongs to morning dew; above belongs to the stars. Ride the starlight updraft to reach the halted Astrolabe Lift.",

  // === World Interact Prompts (.setText) ===
  "prompt.readMemory": "F · Read Dewlight Memory",
  "prompt.flipWind": "F · Reverse Blossom Wind",
  "prompt.act1Complete": "F · Act I Clear — Proceed to {{term:glass-terrace}}",
  "prompt.revisitGarden": "F · Revisit {{term:dewlight-courtyard}} (Optional)",
  "prompt.enterOutland": "F · Enter Abyssal Rift Gate ({{term:abyssal-outland}})",
  "prompt.returnBridge": "F · Return to {{term:room-bridge}}",
  "prompt.outlandOrb": "F · Inspect Abyssal Warning Ward",
  "prompt.guideInit": "SPACE · Leap onto the bough",

  // === Floating Combat Texts (spawnFloatText) ===
  "float.allBoons": "ALL SYNERGIES!",
  "float.parry": "PARRY!",
  "float.reflect": "REFLECT!",
  "float.chainBreak": "CHAIN BREAK!",
  "float.frozen": "❄ FROZEN!",
  "float.chillStack": "❄ CHILL 1/2",
  "float.chill": "❄ CHILLED",
  "float.frostSlow": "❄ FROST SLOW!",
  "float.shieldStagger": "SHIELD BREAK!",
  "float.dewCrystal": "✧ DEW BLAST",
  "float.mirageSplit": "MIRAGE SPLIT!",
  "float.pogoBreak": "AERIAL BREAK!",
  "float.iceShot": "ICE REBOUND!",
  "float.iceCrack": "ICICLE CRACK!",
  "float.chimeBreak": "CHIME BREAK!",
  "float.chimeCounter": "CHIME ECHO -1!",
  "float.mirrorFlip": "MIRROR FLIPPED!",
  "float.prismOverload": "✦ PRISM OVERLOAD!",
  "float.dewShield": "◈ {{term:dew-shield}}!",
  "float.dewShieldPlain": "◈ {{term:dew-shield}}",
  "float.dewShieldBlock": "◈ SHIELD BLOCKED!",
  "float.fullLightHeart": "+1 ♥ FULL LIGHT",
  "float.iceBurst": "ICE SHATTER!",
  "float.ukemi": "RECOVER +10 LIGHT",
  "float.chainFree": "CHAINS BROKEN!",
  "float.chainStruggle": "BREAKING FREE!",
  "float.aleFlaskHeal": "+1 ♥ ALE FLASK!",
  "float.rootQuake": "ROOT TREMOR -1",
  "float.vineBreak": "VINE BREAK!",
  "float.cleansePool": "CLEANSED!",
  "float.springPad": "↑ SPRING LIFT",
  "float.windSave": "WIND SAVED",
  "float.iceCrush": "SHATTER -2!",
  "float.chainCounter": "CHAIN PARRY!",
  "float.knightParry": "BLADE PARRIED!",
  "float.thunderParry": "FLASH PARRIED!",
  "float.shieldParry": "GUARD BROKEN!",
  "float.frostParry": "HALBERD PARRIED!",
  "float.chimeParry": "WING PARRIED!",
  "float.starHeal": "+{heal} ♥ STARLIGHT",
  "float.starBuff": "STARLIGHT BUFF!",
  "float.riftCounter": "RIFT COUNTER!",
  "float.laserParry": "BEAM PARRY -2!",
  "float.darkPrism": "DARK PRISM! SLASH IT",
  "float.dewResonance": "DEW RESONANCE!",
  "float.chantBreak": "CHANT BROKEN!",
  "float.starShieldBreak": "✦ GUARD BREAK!",
  "float.starPull": "✦ STARLIGHT PULL",
  "float.hexWeaken": "HEX SHIELD CRACKED!",
  "float.voidChains": "⛓ VOID CHAINS!",
  "float.snare3s": "BOUND 3s!",
  "float.iceCoreBreak": "ICE CORE BREAK!",
  "float.iceSmash": "ICE IMPACT -2!",
  "float.dewDrop": "+1 ♥ DEW HEART",
  "float.light20": "+20 LIGHT",
  "float.light25": "+25 LIGHT",
  "float.lightGain": "+{amount} LIGHT",
  "float.lightFull": "LIGHT FULL",
  "float.ballistaParry": "✦ BOLT PARRIED!",
  "float.townParry": "PARRY STAGGER!",
  "float.ballistaBreak": "✦ BALLISTA WRECKED!",

  // === Combat / Boss / Exploration Toasts ===
  "toast.boonFuse":
    "✦ {{term:item-boon-fuse}} ignites—coaxing stronger {{term:synergy-resonance}} blessings!",
  "toast.princessLeave":
    "The Princess departs with a cool huff; calm returns to {{term:dewlight-courtyard}}.",
  "toast.princessFight":
    "{{term:elven-sovereign}} draws steel! Heavy cleave / T interrupts dual-cast · RMB {{term:parry}} lunges",
  "toast.princessParry": "Perfect {{term:parry}} against Elenoa! 2.2s stagger opening!",
  "toast.princessPhase2":
    "{{term:elven-sovereign}} enters Phase 2 · Morningstar Judgment unlocked!",
  "toast.princessArrive": "✦ Starlight descends! {{term:elven-sovereign}} graces the terrace",
  "toast.bossRematchWon": "{name} defeated once more!",
  "toast.bossCleared":
    "{name} has fallen · HP & {{term:light-energy}} restored · Next gate unsealed",
  "toast.bossTwinEnrage": "{name} enrages alone · Attacks accelerate!",
  "toast.bossAwake": "{name} awakens · RMB {{term:parry}} · T {{term:vine-bind}} · Y Retry",
  "toast.bossEnrage": "{name} enters Enraged state · Faster, denser combos!",
  "toast.bossRetry": "{name} rises again. Steady your breath and cross blades.",
  "toast.morgaParry": "Cracked Morga's chains with a crisp {{term:parry}} · 2.6s core opening!",
  "toast.morgaAwake":
    "{{term:boss-morga}} awakens! {{term:parry}} chain-cleaves & shatter dark prisms!",
  "toast.morgaMeltdown":
    "Morga enters Rift Core Overdrive! Take high ledges or shatter prisms to recoil the core!",
  "toast.morgaRetry": "{{term:boss-morga}}'s foundry reignites. Steady your breath and retry.",
  "toast.morgaAlreadyBroken": "Morga's core is already exposed (1.5× damage)—press the attack!",
  "toast.morgaBind": "{{term:vine-bind}} halts Morga briefly · 1.8s!",
  "toast.frozenBreak": "Frozen solid! Mash Space / Shift / Attack 3 times to shatter the ice!",
  "toast.eliteDown": "{name} defeated · +{{term:light-energy}} {energy}",
  "toast.killStreak": "Streak ×{count} · Faster stride & Light regen",
  "toast.mirrorBlocked":
    "Mirror shield deflected your cut · {{term:parry}} crystal lances or use T {{term:vine-bind}}",
  "toast.witchShield":
    "Hex shield deflected light slash · Land 2 skills, heavy cleaves, or reflect fireballs!",
  "toast.trainingDone": "Blade drill complete! Practice phantoms drop no rewards; retry anytime.",
  "toast.prismDone": "This {{term:dew-prism}} already remembers the light's path.",
  "toast.prismLocked": "Light has not reached here yet—activate the previous prism (Tab for map).",
  "toast.prismNeedLeaf":
    "The mirror needs steady footing: anchor the leaf platform with T first, then press F.",
  "toast.prismGuarded": "A sentry disturbs the beam—bind it with T or knock it back first.",
  "toast.prismTurn": "Mirror rotated one notch. Align the bright pointer with the golden mark.",
  "toast.webgpuFallback": "WebGPU interrupted—restored Dream compatibility quality with progress intact.",
  "toast.voidChains": "Snared by Void Chains · Mash Space / Shift to break free, or {{term:parry}}!",
  "toast.healBlocked": "Killing intent locks your breath—cannot heal right now!",
  "toast.hpFull": "Health is already full",
  "toast.aleFlaskUsed":
    "Drank {{term:item-ale-flask}}: restored +1 Heart and 100 {{term:light-energy}}!",
  "toast.healNeedEnergy": "{{term:boon-dew-vitality}} requires 45 {{term:light-energy}}",
  "toast.windowBreak": "Crashed straight through the stained window into Archon Manor 2F!",
  "toast.windowBreakManorOut": "Crashed through the Archon Manor 2F stained window back onto the autumn street!",
  "toast.windowBreakTavernIn": "Crashed straight through the Tavern 2F south window into the Upper Inn!",
  "toast.windowBreakTavernOut": "Burst out through the Tavern 2F window onto the Mistveil eaves above the street!",
  "toast.bindClerk": "{{term:vine-bind}} slips through the window and binds dozing Clerk Alden!",
  "toast.bindWanted": "{{term:vine-bind}} tangled and shattered {label}'s poise!",
  "toast.roofDone": "\"Not a bad view from up here, right?\" Rooftop side-job objective complete!",
  "toast.outlandLift": "Rode the rift lift back up to B1 · {{term:abyssal-outpost}}!",
  "toast.beadResonance":
    "{{term:glass-beads}} resonance · Full {{term:light-energy}} & permanent faster regen",
  "toast.enterPortal": "Entered · {label}",
  "toast.enterOutland": "Descended into {{term:abyssal-outland}} · B1 {{term:abyssal-outpost}}",
  "toast.returnBridge": "Stepped through the rift anchor · Returned to {{term:room-bridge}}",
  "toast.revisitGarden":
    "Returned to {{term:dewlight-courtyard}}. Explore the brook to the right, or pass the gate to resume.",
  "toast.act1Done":
    "Act I complete. Step through the unsealed Dawn Gate toward {{term:glass-terrace}}.",
  "toast.stoneSealed": "The waystone is still sealed in briars—awaken {{term:boss-dew-crown}} first.",
  "toast.starSnared": "Pinned by Star-Abyss Bind for 3 seconds!",
  "toast.wave2": "Wave 2 · {room}",
  "toast.riftOpened":
    "✦ A dark rift tore open on {{term:room-bridge}}—press F to enter {{term:abyssal-outland}}!",
  "toast.westAssassinAppear":
    "??? · {{term:west-assassin}} strikes! {{term:parry}} only the pure-white flash—red glints & holds are baits!",
  "toast.cellarDone": "Cellar moss-rats cleared! Bren's bounty objective is complete!",
  "toast.stoneRespawn": "The waystone held your glow. {{term:glass-beads}} and progress preserved.",
  "toast.windRescue": "Morning wind carried you back to solid footing.",

  // === World Canvas Labels & Wind ===
  "world.trainTitle": "Practice Phantom · Q Dash → E Rise → R Aerial Whirl",
  "world.trainSub": "No rewards · Press Tab to skip or restart drill",
  "world.dawnGateOpen": "✦ Dawn Gate",
  "world.dawnGateClosed": "Sealed Dawn Gate",
  "world.courtyardReturn": "✦ Courtyard Return",
  "world.outlandRiftGate": "✧ Abyssal Rift Gate",
  "world.returnBridgeGate": "✦ Return to {{term:room-bridge}}",
  "world.ukemiHint": "Space / Shift · Recover",
  "wind.updraftLabel": "↑ Reed Updraft",
  "wind.lateralLabel": "{dir} Blossom Wind · F Reverse{timer}",
  "wind.timerSec": " · {sec}s",
  "wind.updraftHint": "↑ Jump to ride wind · Hold S / ↓ to descend",
  "wind.lateralHint": "Tailwind extends leaps · Hold S / ↓ to brace",
  "wind.guideToast":
    "Wind Notes: Jump into Reed Updrafts to climb; Blossom Winds extend tailwind leaps. Hold S / ↓ to descend; Tab for optional trials.",

  // === Tutorial & Outland Notes ===
  "note.room0Intro":
    "A / D to move, Space to jump, F to gather dewlight. Follow the three low ledges to the right—no foes or pits await on the porch.",
  "note.rafaerel":
    "Faded Note at Mount Rafael: The rusted gate stands before Mount Rafael in the Sivi Kingdom, hiding six gardens behind the peak. Word says royal heroes have set out from the capital, hoping to pass through the Celestial Citadel's ancient Dragon Gate in search of dragon eggs... They are still on the highroad.",
  "note.room0Boss":
    "Follow the brook ahead; four motes of light awaken the {{term:boss-dew-crown}}. Break its briar shell with LMB, dodge charges with Shift, and halt it with T.",
  "note.room1":
    "The brook gives light direction. Press F to rotate etched mirrors; align the bright pointer with the golden notch to complete the prism.",
  "note.room2":
    "{{term:creature-moss}} stalks {{term:glass-terrace}}. LMB to slash, Shift to dash, RMB to {{term:parry}}, T to bind. Watch warm crimson telegraphs; {{term:light-energy}} recovers over time.",
  "note.room3":
    "Conservatory mirrors need calm footing. Stand beside one, press T to anchor the sliding leaf ledge, then press F to draw light.",
  "note.room4":
    "Winged shades nest among the windchimes. Link guarded prisms while binding the sentry with T, or knock it back into the moss with LMB.",
  "note.room5":
    "The final garden remembers everything you learned: rotate mirrors, anchor leaves, and quiet the sentries. Every lit prism saves your progress.",
  "note.prism0": "Morning dew gives itself whole to those who pause to listen.",
  "note.prism1": "Even shattered glass can point a wayfarer toward distant dawn.",
  "note.prism2": "Where vines reach for one another, even lonely heights find a path home.",
  "note.outlandB1":
    "{{term:abyssal-outland}} · {{term:abyssal-outpost}}: The dark rift on {{term:room-bridge}} leads straight here. Push east past iron barricades and descend the Abyssal Shaft to B2.",
  "note.outlandShaft":
    "Abyssal Shaft: At the bottom lies B2 · {{term:abyssal-foundry}}. Descend the suspended chain decks or leap straight down—{{term:boss-morga}} awaits at the western altar.",
  "note.outlandB2":
    "{{term:abyssal-foundry}}: You have reached B2. Break westward through Forgemasters to face {{term:boss-morga}}; defeating him unlocks the western rift lift back up.",

  // === Prism Prompts & Tutorial Toasts ===
  "prism.done": "✧ Light Path Linked",
  "prism.rotate": "F · Rotate Mirror {cur} → Align {target}",
  "prism.leafReady": "F · Leaf Anchored — Press to Draw Light",
  "prism.leafWait": "Wait for {cost} {{term:light-energy}}, then press T to anchor leaf",
  "prism.leafNeed": "Press T · Anchor Leaf, then F to Draw Light",
  "prism.guardReady": "F · Sentry Quieted — Press to Draw Light",
  "prism.guardWait": "Wait for {cost} {{term:light-energy}}, or knock the sentry back",
  "prism.guardNeed": "Press T · Bind Sentry, then F to Draw Light",
  "prism.light": "F · Light {name}",
  "prism.lit0": "First mote lit. Press forward along the low ledges—no need to turn back.",
  "prism.lit1": "Dew settles by the brook. Follow the golden beam eastward.",
  "prism.lit2": "The Guardian's lantern-seed lies ahead; catching it awakens the duel.",
  "prism.lit3": "Four motes awaken the {{term:boss-dew-crown}}. Step right: LMB attack, Shift dodge, T bind.",
  "prism.litDone": "All four prisms linked! Drop to ground level and continue eastward.",
  "prism.dirLeft": "The beam stretches leftward along the canopy.",
  "prism.dirMid": "Light drops into the mid-tier brook, guiding you east.",
  "prism.dirDrop": "Drop through the eastern opening, then follow the roots left.",

  // === Waystones, Confirm Dialogs, Region Banners ===
  "stone.rest": "F · Rest at {name}",
  "stone.awaken": "F · Awaken {name}",
  "stone.healed": "{name}'s glow restores your HP and {{term:light-energy}}. {story}",
  "stone.story.0": "Remember: even a tiny drop of dew can hold up the entire morning.",
  "stone.story.1": "Light bends where glass shatters, and the journey carries on.",
  "stone.story.2": "Growth need not always climb upward—it can reach sideways toward another.",
  "log.stone": "{name}: {story}",
  "log.moonDeer":
    "Sky-Gate Summit · {{term:moon-princess-serena}}: Upon first landing on the Astrolabe Lift, Serena's lunar-stag projection bound you with a crescent ring. After venting about Elenoa, she invited you to the Celestial Citadel someday, tossed down a sealed {{term:relic-moon-mirror}}, and vanished when she sensed her sister drawing near.",
  "log.princessDefeated":
    "{{term:elven-sovereign}}: Her dual-cast resonance shattered before your dewlight blade-dance. Sheathing her patrol rapier, she murmured: \"Bound by compact and carrying no Noble Regalia, in swordplay and twin chants tonight is yours—seek my true edge atop the Cloud Citadel someday.\"",
  "log.tavernInnStash":
    "Upper Inn Cipher Scrap: Vanguard Captain Roland wrote, \"Main royal column still delays along the eastern highroad; engage no lantern-bearer behind the Gate lightly.\"",
  "log.notePrism": "{room} · {prism}: {body}",
  "log.prismLit": "{room} · {prism} lit.",
  "note.prismName.0.0": "Porch Glimmer",
  "note.prismName.0.1": "Fern Dew",
  "note.prismName.0.2": "Brook Echo",
  "note.prismName.0.3": "Warden's Seed",
  "note.prismName.std.0": "Dawn Gold Mirror",
  "note.prismName.std.1": "Echo Cyan Mirror",
  "note.prismName.std.2": "Dewlight Prism",
  "note.prismName.std.3": "Root Sconce",
  "log.guardianAwake":
    "{name}: The Act Guardian has awakened. Read its crown's telegraphs and strike in recovery openings; {{term:parry}} halts charges and {{term:vine-bind}} tears open defenses.",
  "log.guardianClearedSword": "{name} fell at last between dawnlight and blade-dance; the gate to the next act stands open.",
  "log.guardianClearedLight": "{name} was left behind in the quiet glow of morning.",
  "log.morgaDefeated":
    "{{term:abyssal-foundry}} · {{term:boss-morga}}: Shattered the dark-gold warhammer and claimed the {{term:relic-outland-seal}} (+1 Max HP & armor-breaking flame on skills).",
  "log.westAssassinClear":
    "Broken Highroad · {{term:west-assassin}}: Weathered the nameless contractor's twenty-slash tempo barrage! The assassin sheathes and vanishes into the mist, leaving behind the {{term:relic-assassin-shard}}.",
  "log.westAssassinSlain":
    "Broken Highroad · {{term:west-assassin}}: Fog thickened along the western road as a silent blade cut you down... Waking on Windwatch Cliff, even the {{term:relic-moon-mirror}} reflects only a fate-erased grey haze.",
  "toast.windTrialDone":
    "{room} · Wind Invitation Complete: Earned {{term:wind-seal}} ({count}/6)",
  "log.windTrial":
    "Wind Invitation · {room}: Mastered updrafts and glass windflowers, earning a {{term:wind-seal}}.",
  "elvenGate.summitLog.mirror":
    "{{term:elven-sky-gate}} · Lunar Echo: Your {{term:relic-moon-mirror}} resonated with the Astrolabe Lift, yet the remaining tokens and High Court decree are still required.",
  "elvenGate.summitLog.all":
    "{{term:elven-sky-gate}} · Twin Resonance: Both Elenoa's mark and the {{term:relic-outland-seal}} lit the astrolabe, awaiting a new High Court decree.",
  "elvenGate.summitLog.princess":
    "{{term:elven-sky-gate}} · Morningstar Echo: The astrolabe recalled your bout with Elenoa, though the Seal Edict still holds it dormant.",
  "elvenGate.summitLog.morga":
    "{{term:elven-sky-gate}} · Stilled Foundry: Subterranean tremors have faded, but the High Court star-locks remain asleep.",
  "elvenGate.summitLog.noMirror":
    "{{term:elven-sky-gate}} · Celestial Edict: Subterranean rifts and mortal schemes compelled the High Court to seal the Astrolabe Lift.",
  "confirm.newJourney": "Starting a new journey will overwrite your saved progress. Continue?",
  "confirm.resetRun": "Restart and clear all saved journey progress?",
  "toast.webgpuDenied":
    "WebGPU unavailable—switched to Dream quality. Use a WebGPU-capable browser on localhost or HTTPS.",
  "toast.region0": "{{term:dewlight-courtyard}}: Step across morning dew back onto the first porch.",
  "toast.region1": "{{term:glass-terrace}}: LMB attack, Shift dash; watch for crimson-gold telegraphs.",
  "toast.region2": "{{term:vine-canopy}}: Press T to bind shades or anchor sliding leaf ledges.",
  "toast.windflowerReset": "Glass Windflower reset: Blossom Wind returns to its original direction.",
  "toast.windflowerFlip": "Glass Windflower turned: Blossom Wind reversed for 8s (interact again to reset).",
  "toast.outlandWard":
    "Twin Warning Ward triggered at the Outland gate! Nearby foes are alerted—press F on the orb to shatter it.",

  // === Combat Feedback, Vine Bind, Encounters, Bosses, Assassin ===
  "princess.choicePrompt":
    "\"A mere dewlight swordsman, yet you routed half my honor guard. Lest anyone claim I bully the weary—your wounds are mended. Will you bow to the Star Crown and withdraw, or dare raise steel against me?\"",
  "princess.ai.stagger": "✦ Staggered Combo",
  "princess.ai.holdSlot": "✦ Slot Feint",
  "princess.ai.blinkCast": "✦ Blink Cast",
  "princess.ai.readParry": "✦ Parry Read",
  "princess.ai.readParryFeint": "✦ Parry Read · Delay",
  "princess.ai.shieldCast": "✦ Shielded Cast",
  "princess.dualEnchant": "✦ DUAL ENCHANT!",
  "princess.spellBlade": "✦ SPELLBLADE!",
  "princess.dualSeal": "✦ TWIN SEALS!",
  "princess.starShield": "◈ STAR SHIELD!",
  "princess.starHeal": "+{amount} ♥ STARLIGHT HEAL",
  "princess.awaken": "✧ MORNINGSTAR AWAKENED!",
  "princess.wonFirst":
    "✧ Defeated Hidden Boss · {{term:elven-sovereign}}! +{beads} {{term:glass-beads}} · Compendium Unlocked",
  "princess.wonAgain": "✧ Defeated {{term:elven-sovereign}} once more! Your edge grows sharper still.",
  "morga.wonFirst":
    "Obtained {{term:relic-outland-seal}}: +1 Max HP & armor-breaking flame on skills! Western rift lift activated.",
  "morga.wonAgain": "Defeated {{term:boss-morga}} once more!",
  "morga.coreRecoil": "CORE RECOIL -{dmg}!",
  "float.synergyUnlock": "✦ Synergy · {name}",
  "float.reflectBonus": "REFLECT +{bonus}",
  "float.hexCrack": "SHIELD CRACKED!",
  "float.hexDeflect": "HEX SHIELD DEFLECT!",
  "float.riposteBonus": "RIPOSTE +{bonus}",
  "float.pactMark": "✦ PACT MARK +1!",
  "float.iceStruggle": "ICE {cur}/{max}",
  "float.bindResist": "BIND RESIST",
  "float.rootQuakeBang": "ROOT TREMOR!",
  "float.riftParry": "RIFT PARRIED!",
  "float.iaiParry": "IAI PARRIED!",
  "float.impact": "IMPACT!",
  "float.flameEnchant": "FLAME EDGE!",
  "float.frostEnchant": "FROST EDGE!",
  "float.arcaneEnchant": "ARCANE EDGE!",
  "float.doubleMirror": "TWIN MIRROR -4!",
  "float.singleMirror": "MIRROR BEAM -2!",
  "float.parryBreak": "PARRY BREAK!",
  "float.counterBreak": "COUNTER BREAK!",
  "float.bowReflect": "ARROW REFLECT!",
  "float.reflectDmg": "REFLECT -{dmg}",
  "toast.blockElfShield": "Silverwall shield blocked frontal slash · Heavy cleave, Parry, or flank",
  "toast.blockRiftSword": "Rift guard deflected light cut · Heavy cleave or Parry his counter-thrust",
  "toast.blockThorn": "Bramble Carapace deflected frontal hit · Flank, heavy cleave, or use skills",
  "toast.blockWarden": "Light Warden shielded that hit · Sever the glowing tether first",
  "toast.bindMirrorLayer": "Vine Bind shattered a mirror layer · Parry crystal lances or bind again",
  "toast.bindMirrorLast": "Vine Bind shattered the last mirror shield · 1.15s opening!",
  "toast.bindBossOpen": "Vine Bind opened a 2.1s window—attacks deal double damage!",
  "toast.bindPrincessCast": "Vine Bind shattered Elenoa's dual-cast · Wide opening!",
  "toast.bindPrincessShield": "Vine Bind broke a Star Shield layer and snared Elenoa!",
  "toast.bindPrincess": "Vine Bind snared Elenoa for 1.8s · Press the attack!",
  "toast.bindWitch": "Vine Bind weakened her Hex Shield · Follow up with skills or heavy cleave!",
  "toast.bindEliteResist": "High-tier foe resisted full snare · Armor break & interrupt still landed",
  "toast.bindElite": "Vine Bind snared the elite · 2s",
  "toast.bindFoe": "Vine Bind gently snared the shade · 3s",
  "toast.bindPlatform": "Vine Bind anchored the glass platform · 5s",
  "toast.bindCleanse": "Vine Bind cleansed the venom pool · Safe footing restored",
  "toast.bindNoEnergy": "{{term:light-energy}} is recovering—wait a moment.",
  "toast.bindBossCd": "Guardian is shaking off vines—bind ready again in {sec}s.",
  "toast.bindNeedTarget": "Move closer to a foe or leaf platform before casting {{term:vine-bind}}.",
  "encounter.startRift": "Ambush · {room} · Rift Sealed",
  "encounter.startVine": "Ambush · {room} · Vines Sealed",
  "encounter.metrics": "Time {sec}s · Hits {hits} · Parries {parries}",
  "encounter.sBonus": "Flawless / Swift Bonus · +15 {{term:light-energy}} · +{beads} {{term:glass-beads}}",
  "encounter.sBonusDone": "Flawless / Swift Bonus · +15 {{term:light-energy}} (first-clear beads claimed)",
  "encounter.clearRift": "{room} · Rift Cleared [RANK {grade}] · Seal Lifted",
  "encounter.clearVine": "{room} · Arena Cleared [RANK {grade}] · Vines Recede",
  "assassin.warn": "✦ Killing intent in the mist! Watch for tempo shifts!",
  "assassin.finalHold": "✦ Final lethal delay… hold your parry!",
  "assassin.perfect20": "✦ FLAWLESS 20/20 PARRY!",
  "assassin.parryCount": "✦ CLANG! PARRY {cur}/{total}",
  "assassin.lethalHit": "✖ LETHAL SEVER!",
  "assassin.baitedHit": "✦ BAITED WHIFF -3!",
  "assassin.slashHit": "✖ THROUGH-SLASH -{dmg} ({no}/{total})",
};
