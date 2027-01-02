import { usesChineseSource } from "./types.ts";
import { localizeText } from "./localized-content.ts";
import { getLocale, term } from "./engine.ts";
import type { GlossaryId } from "./glossary.ts";
import type { Locale } from "./types.ts";

const SHOP_ITEM_EN: Record<
  string,
  { glossaryId: GlossaryId; desc: string; effectSummary: string }
> = {
  "whetstone-oil": {
    glossaryId: "item-whetstone-oil",
    desc: "Tempered lantern-blade oil blended at the foothill smithy; calms dew-spirit and pulse in one stroke.",
    effectSummary: "Instantly restores full HP & Light Energy, plus 1 Dew Shield",
  },
  "iron-grate-crowbar": {
    glossaryId: "item-iron-grate-crowbar",
    desc: "A flat-tipped steel prybar Ulf forged off the books—silently lifts street manholes and rusted cellar grates.",
    effectSummary: "Permanent · Silently pry open the street manhole & Manor basement grate",
  },
  "sivi-pommel": {
    glossaryId: "item-sivi-pommel",
    desc: "Counterweighted pommel forged to Sivi royal balance standards, making every blade-dance lighter on the draw.",
    effectSummary: "Permanent Passive · All blade skills cost 10% less Light Energy",
  },
  "forge-temper": {
    glossaryId: "item-forge-temper",
    desc: "Ulf whets your lantern-blade over northern coal embers for a keen combat edge beyond the gate.",
    effectSummary: "Run Buff · +1 attack & skill damage past the gate (resets on defeat)",
  },
  "boon-fuse": {
    glossaryId: "item-boon-fuse",
    desc: "A tinder fuse inlaid with wind-dew crystal that coaxes dual-blessing synergies at courtyard altars.",
    effectSummary: "Run Buff · Next courtyard blessing choice favors Resonance Synergies",
  },
  "dye-crimson": {
    glossaryId: "item-dye-crimson",
    desc: "Pressings of Mount Rafael autumn maple and amber ore dust—turns cloak and blade-glow to living flame.",
    effectSummary: "Instant Cosmetic · Crimson maple cloak & amber blade-glow (everywhere)",
  },
  "dye-sivi": {
    glossaryId: "item-dye-sivi",
    desc: "Cool blue-silver glaze matching Sivi royal standards, lending a frost-azure sheen to your edge.",
    effectSummary: "Instant Cosmetic · Sivi blue-silver cloak & frost-azure blade-glow",
  },
  "dye-default": {
    glossaryId: "item-dye-default",
    desc: "Linen cloth steeped in clear spring water to wash away dyes and restore emerald dewlight.",
    effectSummary: "Instant Cosmetic · Restores default emerald cloak & dewlight glow",
  },
  "mist-ale": {
    glossaryId: "item-mist-ale",
    desc: "The tavern's signature honeyed malt; a warm mug loosens the tongues of off-duty Vanguard scouts.",
    effectSummary: "Restores full HP & Light Energy + reveals a fresh town rumor",
  },
  "black-stout": {
    glossaryId: "item-black-stout",
    desc: "Heavy cask-aged northern rye stout. Grants a Dew Shield—or buys Young Scout Toby's drunken secrets.",
    effectSummary: "Full HP, Light Energy & +1 Dew Shield; lets you treat Toby for intel & codes",
  },
  "traveler-stew": {
    glossaryId: "item-traveler-stew",
    desc: "Slow-simmered northern venison stew from an iron cauldron—steaming, savory, and fortifying.",
    effectSummary: "Instantly restores full HP & Light Energy, plus 1 Dew Shield",
  },
  "ale-flask": {
    glossaryId: "item-ale-flask",
    desc: "Copper-lipped leather flask packed with concentrated honey-malt for emergencies past the gate.",
    effectSummary: "Carry up to 2 · Press V at low Light Energy for a free +1 HP & full Light recovery",
  },
  "inn-key": {
    glossaryId: "item-inn-key",
    desc: "Brass key to the south-window room upstairs at Morning Mist Tavern—free rest anytime, with a keen view.",
    effectSummary: "Permanent · Unlimited free full HP & Light Energy rest on Tavern 2F",
  },
  "star-tincture": {
    glossaryId: "item-star-tincture",
    desc: "Concentrated aether-dew brewed by Court Mage Vena from celestial formulas, clarifying light in a breath.",
    effectSummary: "Instantly refills 100 Light Energy & full HP, plus 1 Dew Shield",
  },
  "arcane-lens-polish": {
    glossaryId: "item-arcane-lens-polish",
    desc: "Vena's treasured crystal-mirror dust—speeds up Moon Mirror scrying and raises her intel payouts.",
    effectSummary: "Permanent Passive · +2 Bead Coins on intel sold to Vena & faster belfry scrying",
  },
  "smuggled-crystal": {
    glossaryId: "item-smuggled-crystal",
    desc: "Sealed phial of drifting northern sky-lane crystal dust, priced strictly by the bottle down here.",
    effectSummary: "Instantly refills 100 Light Energy and grants 1 Dew Shield",
  },
  "shadow-lockpick": {
    glossaryId: "item-shadow-lockpick",
    desc: "Fine steel-wire picks lifted from a High Court caravan—quiet enough for the Archon's mahogany archive.",
    effectSummary: "Permanent · Silently unlock the Archon Manor 2F Archive & Basement Vault",
  },
  "smuggler-pass": {
    glossaryId: "item-smuggler-pass",
    desc: "Carved wooden chit stamped with ripples and an old brass scale—waives the middleman's cut.",
    effectSummary: "Permanent Passive · +25% Bead Coins on all black-market intel & fencing",
  },
};

const INTEL_EN: Record<string, { glossaryId: GlossaryId; summary: string }> = {
  "manor-tariff-ledger": {
    glossaryId: "intel-manor-tariff",
    summary:
      "Records Morning Mist Town skimming cloud-crystal ore from unregistered caravans. Both Archon and underworld want it back.",
  },
  "vanguard-route-memo": {
    glossaryId: "intel-vanguard-route",
    summary:
      "Vanguard cipher caught at the tavern: the main royal column still marches slowly along the Sivi Highroad while these three scout the iron gate.",
  },
  "moon-mirror-carriage-whisper": {
    glossaryId: "intel-carriage-whisper",
    summary:
      "Overheard through the royal carriage curtains from Windwatch Cliff—whispers of the ancient Dragon Gate and courtly gambits.",
  },
  "archon-smuggling-seal": {
    glossaryId: "intel-archon-seal",
    summary:
      "Underground pass-phrase spied from the Manor eaves—grants direct leverage at the drainage sewer smuggling dock.",
  },
  "sivi-dragon-edict": {
    glossaryId: "intel-dragon-edict",
    summary:
      "Secret copy of the thirty-five-year royal edict locked in the Manor basement—detailing Sivi's pact to seek passage through the Celestial Realm.",
  },
};

const BOUNTY_EN: Record<
  string,
  { title: string; issuer: string; desc: string; objectiveHint: string }
> = {
  "bounty-bell-echo": {
    title: "[Belfry Check] Ring the Great Windwatch Bell",
    issuer: "Archon Manor",
    desc: "Autumn fog thickens and the belfry bell has gone untested. Climb to the top and toll the bronze bell once to calibrate the town watch.",
    objectiveHint: "Climb the Clocktower Belfry and press F or slash the bronze bell",
  },
  "bounty-manor-ledger": {
    title: "[Quiet Commission] Inspect the Mahogany Archive",
    issuer: "Tavern Drop · Anonymous",
    desc: "Two crates of crystal dust vanished from last month's tariff rolls. If you can lay hands on the Northern Seal Tariff Ledger…",
    objectiveHint: "Reach the Archon Manor 2F Archive desk with a key, pass, or stealth",
  },
  "bounty-outland-echo": {
    title: "[Royal Call · 35th Year] Subterranean Tremors",
    issuer: "Sivi Northern Garrison",
    desc: "Metallic tremors echo beneath Mount Rafael. Any traveler who has quelled a courtyard Guardian or the subterranean Forge Lord may claim coin.",
    objectiveHint: "Defeat any Courtyard Guardian or Forge Lord Morga, then report back",
  },
  "bounty-serena-roof": {
    title: "[Silver-Wax Side Job] \"Stop Walking on the Dirt\"",
    issuer: "Unsigned (Silver-Blue Wax)",
    desc: "\"Bounce off a market awning onto the clocktower roof, would you? Aim that little mirror toward the royal carriage while you're up there. Reward included.\"",
    objectiveHint: "Bounce from a market canopy to the Belfry, or scry the Windwatch Carriage",
  },
  "bounty-cellar-rats": {
    title: "[Tavern Pest Control] Clear the Cellar Moss-Rats",
    issuer: "Innkeeper Bren",
    desc: "Giant moss-rats have chewed their way under my kitchen trapdoor and into the ale casks. Clear the drainage cellar and I'll owe you one!",
    objectiveHint: "Enter the sewer via the tavern trapdoor or manhole and defeat the cellar rats",
  },
};

const LOOT_EN: Record<string, { glossaryId: GlossaryId; desc: string }> = {
  "royal-silverware": {
    glossaryId: "loot-royal-silverware",
    desc: "Crested Sivi silver teapots and trays lifted from the Manor's second floor. Grayrat pays handsomely for palace curios.",
  },
};

const NPC_GLOSSARY: Record<string, GlossaryId> = {
  "guard-east-1": "npc-guard-allen",
  "guard-east-2": "npc-guard-marco",
  "archer-watch": "npc-archer-lin",
  "blacksmith-ulf": "npc-blacksmith-ulf",
  "villager-mira": "npc-villager-mira",
  "guard-plaza": "npc-guard-kain",
  "bartender-bren": "npc-bartender-bren",
  "hero-captain": "npc-hero-roland",
  "hero-mage": "npc-hero-vena",
  "hero-scout": "npc-hero-toby",
  "manor-clerk": "npc-clerk-alden",
  "archon-valentin": "npc-archon-valentin",
  "sewer-broker": "npc-broker-grayrat",
};

const PORTAL_LABEL_EN: Record<string, string> = {
  "east-floodgate": "East Slope Floodgate",
  "tavern-trapdoor": "Kitchen Cellar Trapdoor",
  "street-manhole": "Street Cast-Iron Manhole",
  "manor-grate": "Manor Basement Grate",
  "tavern-door": "Morning Mist Tavern Front Door",
  "tavern-balcony": "Tavern 2F Balcony Window",
  "manor-door": "Archon Manor Front Door",
  "manor-2f-window": "Manor 2F Stained Window (Climb or Dash-Break)",
  "manor-belfry": "Clocktower Belfry Hatch",
};

const SCRY_LABEL_EN: Record<string, string> = {
  "tavern-eavesdrop": "Moon Mirror · Eavesdrop on Tavern",
  "carriage-scry": "Moon Mirror · Peer Through Carriage Curtains",
  "manor-eave-scry": "Moon Mirror · Spy from Manor Eaves",
  "clocktower-overlook": "Belfry Overlook · Hold F / Crouch S for Moon Mirror Beam",
};

const LANDMARK_EN: Record<string, { title: string; note: string }> = {
  "border-stele": {
    title: "Sivi Northern Border Stele",
    note: "Inscription: 'Raised in the 20th Year Without Dragons. All who emerge from the forbidden gate bearing lantern-blades must sheathe before the post town.'",
  },
  "outpost-watch": {
    title: "East Village Watchpost",
    note: "A Sivi shieldbearer lowers his spear: 'Wind's sharp out here—keep your steel sheathed. Those three Vanguard knights are back at the tavern already.'",
  },
  "smithy-forge": {
    title: "Foothill Smithy",
    note: "Red-hot coals temper Sivi gauntlets. The smith eyes your glowing blade: 'Came out of the cold emerald mist? Doesn't show a speck of rust.'",
  },
  "bounty-board": {
    title: "Town Bounty Board",
    note: "Pinned with the 35th-Year Royal Call and supply notices; tucked in the corner is a silver-wax note: 'The rooftops have a better view.'",
  },
  "tavern-bar": {
    title: "Morning Mist Tavern Oak Bar",
    note: "The innkeeper polishes copper mugs. In the corner sit three royal Vanguard scouts—their main column still marches down the Sivi Highroad.",
  },
  "manor-archive": {
    title: "Archon's Archive Desk",
    note: "Spread with northern tariff rolls and royal dispatches; the window looks out toward Windwatch Cliff and the waiting carriage.",
  },
  "manor-silverware": {
    title: "Royal Silverware Cabinet",
    note: "Gleaming Sivi silver teapots and platters. Grayrat in the sewer would pay well for these.",
  },
  "clocktower-bell": {
    title: "Windwatch Great Bronze Bell",
    note: "A century-old bronze bell. Slash it or press F to toll—its golden chime scatters fog across the whole town!",
  },
  "royal-carriage": {
    title: "Twin-Horse Royal Carriage",
    note: "A noble coach bearing Sivi's silver star crest rests west of the plaza. The coachman dozes while cool fragrance lingers behind velvet curtains.",
  },
  "windwatch-cliff": {
    title: "Windwatch Cliff Rail",
    note: "Westward stretches the crimson maple valley and the old stone post road toward Sivi's heartland; distant cloud-spires shimmer on the horizon.",
  },
  "west-sheared-stele": {
    title: "Sheared Old Boundary Stele",
    note: "Half a bluestone stele sliced cleanly at an angle like glass. Faint runes read: 'No post road ahead. If a shadow cuts the maples, turn back.'",
  },
  "sewer-blackmarket": {
    title: "Sewer Black-Market Dock",
    note: "A hooded broker stacks contraband casks on damp timber: 'When the watch tightens up top, the east floodgate or this waterway is safest.'",
  },
  "manor-basement-vault": {
    title: "Basement Vault Sealed Chest",
    note: "A heavy brass-locked court archive chest—rumored to hold a copy of the thirty-five-year-old Gate Edict.",
  },
  "tavern-inn-desk": {
    title: "Tavern 2F Guest Desk",
    note: "A warm-lit desk by the south window, scattered with cipher notes jotted down overnight by Roland and Vena.",
  },
  "sewer-stash": {
    title: "East Drainage Wall Stash",
    note: "A smuggler's reserve tin wedged behind loose masonry in the eastern drainage tunnel.",
  },
};

const REP_SUMMARY_EN: Record<string, string> = {
  notorious:
    "Street shops add a +20% caution markup; Sewer Black Market grants -20% discounts and extra intel coin",
  trusted:
    "15% off at the Smithy & Tavern, bonus Manor intel payouts, and keyless access to the Archive",
  honored:
    "25% off street shops, free Morning Mist Honey Ale, and awarded the Sivi Star Signet (+1 Max HP)",
  neutral:
    "Standard market prices across both Morning Mist Town shops and the Sewer Black Market",
};

export function tShopItem(
  item: { id: string; name: string; desc: string; effectSummary: string },
  locale: Locale = getLocale(),
): { name: string; desc: string; effectSummary: string } {
  if (usesChineseSource(locale)) {
    return { name: localizeText(item.name, locale), desc: localizeText(item.desc, locale), effectSummary: localizeText(item.effectSummary, locale) };
  }
  const en = SHOP_ITEM_EN[item.id];
  if (!en) {
    return { name: item.name, desc: item.desc, effectSummary: item.effectSummary };
  }
  return {
    name: term(en.glossaryId, locale),
    desc: localizeText(en.desc, locale),
    effectSummary: localizeText(en.effectSummary, locale),
  };
}

export function tTownIntel(
  intel: { id: string; title: string; summary: string },
  locale: Locale = getLocale(),
): { title: string; summary: string } {
  if (usesChineseSource(locale)) {
    return { title: localizeText(intel.title, locale), summary: localizeText(intel.summary, locale) };
  }
  const en = INTEL_EN[intel.id];
  if (!en) return { title: intel.title, summary: intel.summary };
  return { title: term(en.glossaryId, locale), summary: localizeText(en.summary, locale) };
}

export function tTownBounty(
  bounty: {
    id: string;
    title: string;
    issuer: string;
    desc: string;
    objectiveHint: string;
  },
  locale: Locale = getLocale(),
): { title: string; issuer: string; desc: string; objectiveHint: string } {
  if (usesChineseSource(locale)) {
    return {
      title: localizeText(bounty.title, locale),
      issuer: localizeText(bounty.issuer, locale),
      desc: localizeText(bounty.desc, locale),
      objectiveHint: localizeText(bounty.objectiveHint, locale),
    };
  }
  const en = BOUNTY_EN[bounty.id];
  if (en) {
    return {
      title: localizeText(en.title, locale),
      issuer: localizeText(en.issuer, locale),
      desc: localizeText(en.desc, locale),
      objectiveHint: localizeText(en.objectiveHint, locale),
    };
  }
  return {
    title: bounty.title,
    issuer: bounty.issuer,
    desc: bounty.desc,
    objectiveHint: bounty.objectiveHint,
  };
}

export function tTownLoot(
  loot: { id: string; title: string; desc: string },
  locale: Locale = getLocale(),
): { title: string; desc: string } {
  if (usesChineseSource(locale)) return { title: localizeText(loot.title, locale), desc: localizeText(loot.desc, locale) };
  const en = LOOT_EN[loot.id];
  if (!en) return { title: loot.title, desc: loot.desc };
  return { title: term(en.glossaryId, locale), desc: localizeText(en.desc, locale) };
}

export function tNpcName(
  npcId: string,
  fallback: string,
  locale: Locale = getLocale(),
): string {
  if (usesChineseSource(locale)) return localizeText(fallback, locale);
  const gid = NPC_GLOSSARY[npcId];
  return gid ? term(gid, locale) : fallback;
}

export function tPortalLabel(
  portalId: string,
  fallback: string,
  locale: Locale = getLocale(),
): string {
  if (usesChineseSource(locale)) return localizeText(fallback, locale);
  return localizeText(PORTAL_LABEL_EN[portalId] ?? fallback, locale);
}

export function tScryLabel(
  spotId: string,
  fallback: string,
  locale: Locale = getLocale(),
): string {
  if (usesChineseSource(locale)) return localizeText(fallback, locale);
  return localizeText(SCRY_LABEL_EN[spotId] ?? fallback, locale);
}

export function tLandmark(
  lm: { id: string; title: string; note: string },
  locale: Locale = getLocale(),
): { title: string; note: string } {
  if (usesChineseSource(locale)) return { title: localizeText(lm.title, locale), note: localizeText(lm.note, locale) };
  const en = LANDMARK_EN[lm.id];
  return en
    ? { title: localizeText(en.title, locale), note: localizeText(en.note, locale) }
    : { title: lm.title, note: lm.note };
}

export function tRepSummary(
  tier: string,
  fallback: string,
  locale: Locale = getLocale(),
): string {
  if (usesChineseSource(locale)) return localizeText(fallback, locale);
  return localizeText(REP_SUMMARY_EN[tier] ?? fallback, locale);
}
