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
};
