import type { LocaleDictionary } from "../../types.ts";

export const TOWN_EN_US: LocaleDictionary = {
  // === Cinema Dialog Chrome ===
  "cinema.mood.annoyed": "Peeved",
  "cinema.mood.smug": "Smug",
  "cinema.mood.mocking": "Teasing",
  "cinema.mood.tsundere": "Flustered",
  "cinema.mood.panicked": "Panicked",
  "cinema.mood.neutral": "Projection",
  "cinema.skipDefault": "Skip Scene (Esc) ⏭",
  "cinema.skipDialog": "End Dialogue (Esc) ✕",
  "cinema.mirrorEyebrow": "KEY RELIC · CELESTIAL TOKEN",
  "cinema.mirrorTitle": "✦ Key Relic Acquired · {{term:relic-moon-mirror}} (Sealed)",
  "cinema.mirrorSub": "Awaiting remaining tokens & repeal of the Seal Edict · Inactive for now",
  "cinema.hintContinue": "Space / Enter / F / Click to continue ▸",
  "cinema.hintReveal": "Click or press Space to reveal line…",

  // === Town Modal Chrome ===
  "townModal.eyebrow": "Morning Mist Town · {{term:sivi}} Frontier",
  "townModal.coinsLabel": "{{term:bead-coins}}",
  "townModal.repFallback": "{{term:sivi}} Renown",
  "townModal.close": "Close (Esc)",
  "townModal.tagPermanent": "Permanent",
  "townModal.tagConsumable": "Consumable",
  "townModal.tagStolen": "Stolen Goods",
  "townModal.owned": "Owned",
  "townModal.vipFree": "Complimentary",
  "townModal.buy": "Buy · {price} {{term:bead-coins}}",
  "townModal.bountyCond": "Goal: {hint} · Bounty ◈ {coins} {{term:bead-coins}}",
  "townModal.bountyDone": "Claimed",
  "townModal.bountyClaim": "Claim ◈ {coins} {{term:bead-coins}}",
  "townModal.bountyActive": "Active",
  "townModal.bountyAccept": "Accept",
  "townModal.repDelta": "Renown: {delta}",
  "townModal.sellIntel": "Deliver · +{payout} {{term:bead-coins}}",
  "townModal.emptyIntel":
    "No unsold dispatches on hand. Use the {{term:relic-moon-mirror}} at the Tavern 2F, Windwatch Carriage, Manor Eaves, or Clocktower Overlook—or infiltrate, bribe Toby, or earn a Pass.",
  "townModal.fenceLoot": "Fence · +{coins} {{term:bead-coins}}",
  "townModal.emptyFence":
    "No stolen royal curios on hand. Fine silver gleams in the Archon Manor's second-floor cabinet.",

  // === Town Panel Titles & Subtitles ===
  "townPanel.shop.blacksmith.title": "Foothill Smithy · Ulf",
  "townPanel.shop.blacksmith.sub": "Blade tempering, boon fuses, pommel weights & cloak dyes",
  "townPanel.shop.tavern.title": "Morning Mist Tavern · Bren",
  "townPanel.shop.tavern.sub": "Hot stew, northern ales, travel flasks & upper inn key",
  "townPanel.shop.mage.title": "Court Mage's Satchel · Vena",
  "townPanel.shop.mage.sub": "Celestial aether tinctures & stardust lens polish",
  "townPanel.shop.blackmarket.title": "Sewer Black Market · Grayrat",
  "townPanel.shop.blackmarket.sub": "Smuggled crystal phials, skeleton keys & shadow signets",
  "townPanel.bounties.title": "{{term:morning-mist-town}} · Bounty Board",
  "townPanel.bounties.sub": "Royal commissions, archon inspections & a silver-sealed side job",
  "townPanel.intel.manor.title": "Archon Manor · Official Dispatch Desk",
  "townPanel.intel.manor.sub": "Submit files to Clerk Alden: steady {{term:sivi}} Renown and modest coin",
  "townPanel.intel.mage.title": "Court Mage · Premium Aether Intel",
  "townPanel.intel.mage.sub": "Sell secrets to Vena: highest payout plus a small Renown boost (+2)",
  "townPanel.intel.blackmarket.title": "Sewer Black Market · Anonymous Intel",
  "townPanel.intel.blackmarket.sub": "Offload dispatches to Grayrat: rich coin, at the cost of Manor suspicion",
  "townPanel.fence.title": "Sewer Black Market · Fence Stolen Goods",
  "townPanel.fence.sub": "Grayrat pays cash for royal silverware and curios—no questions asked",

  // === Town Economy / Price Notes / Errors ===
  "town.price.blackmarketDiscount": "Shadow Rate -20%",
  "town.price.notoriousMarkup": "Caution Markup +20%",
  "town.price.honoredFree": "Star Laureate · Free",
  "town.price.honoredDiscount": "Star Laureate -25%",
  "town.price.trustedDiscount": "Honored Guest -15%",
  "town.err.noItem": "Item does not exist",
  "town.err.alreadyOwned": "You already own this permanent item",
  "town.err.temperActive": "Northern Forge Tempering is already active—spend it past the gate first",
  "town.err.boonFuseActive": "{{term:item-boon-fuse}} is already primed for your next blessing choice",
  "town.err.allBoonsOwned":
    "All 12 {{term:dew-blessing}}s are already owned—{{term:item-boon-fuse}} has no remaining target.",
  "town.err.boonFuseNoPool":
    "Too few unowned {{term:dew-blessing}}s remain for the fuse to swap—no purchase needed.",
  "town.err.dyeAlreadyActive": "This dye is already active on your cloak and blade.",
  "town.err.flaskMax": "{{term:item-ale-flask}} capacity full (max 2 flasks)",
  "town.err.notEnoughCoins": "Not enough {{term:bead-coins}} (need {price}, have {have})",
  "town.err.noLoot": "Unknown stolen item",
  "town.err.missingLoot": "You are not carrying this item",
  "town.err.noIntel": "Unknown dispatch",
  "town.err.missingIntel": "You have not acquired this dispatch",
  "town.err.soldIntel": "This dispatch has already been delivered",
  "town.err.noBounty": "Unknown bounty",
  "town.err.bountyDone": "Bounty already claimed",
  "town.err.bountyNotActive": "Accept this commission on the Bounty Board first",
  "town.err.bountyNotReady": "Commission objective not yet met",

  // === Etiquette ===
  "town.etiquette.autoSheathed":
    "Entered {{term:sivi}} frontier · Blade auto-sheathed (double-click or hold LMB to draw)",
  "town.etiquette.doubleDraw":
    "Steel drawn! Townsfolk recoil and {{term:sivi}} guards grip their hilts—swing again to trigger a bounty!",
  "town.etiquette.walkHint": "Sheathed Stroll · Double-click or hold LMB to draw; press F to talk",
  "town.etiquette.holdDraw":
    "Blade drawn! Passersby scatter as {{term:sivi}} sentries go on alert!",
  "town.etiquette.sheathedCalm": "Blade sheathed · The street settles back into calm",

  // === Stealth / Cellar / East Assist ===
  "town.stealth.alarm": "Suspicion full! Clerk Alden shouts for the guards—Archon Manor sounds the alarm!",
  "town.cellar.cleared": "Cellar moss-rats cleared! Claim your reward at the Bounty Board or tell Bren.",
  "town.assist.wonSignet":
    "Repelled the East Slope rift-beasts alongside the {{term:sivi}} Vanguard! +8 {{term:bead-coins}} · +8 Renown · ✦ Awarded {{term:relic-sivi-star-signet}} (+1 Max HP)!",
  "town.assist.won":
    "Repelled the East Slope rift-beasts alongside the {{term:sivi}} Vanguard! +8 {{term:bead-coins}} · +8 Renown",

  // === Wanted & Combat ===
  "town.wanted.unitGuard": "{{term:sivi}} Shieldbearer",
  "town.wanted.unitArcher": "Rooftop Longbowman",
  "town.wanted.unitCaptain": "{{term:npc-hero-roland}}",
  "town.wanted.unitMage": "{{term:npc-hero-vena}}",
  "town.wanted.lv1":
    "East Outpost blows the brass whistle! ★1 Alert (press F near a guard to pay {cost} {{term:bead-coins}}, or swing again for lockdown!)",
  "town.wanted.lv2Street": "★★ Town Lockdown! Shops shutter as rooftop archers and {{term:sivi}} shieldbearers close in!",
  "town.wanted.lv2Guard": "Guard wounded! ★★ The curfew bell tolls as longbowmen take the rooftops!",
  "town.wanted.lv3":
    "★★★ Maximum Wanted! Roland & Vena burst from the tavern, and the East Watchtower Sivi Siege Ballista arms!",
  "town.wanted.noCase": "No active bounty on your head",
  "town.wanted.tooHigh":
    "★★+ offenses cannot be settled with a fine—slip into the sewer, retreat past the iron gate, or repel Roland!",
  "town.wanted.fineNoCoins": "Not enough {{term:bead-coins}} (fine requires {cost})",
  "town.wanted.fineNeedNear": "Approach an on-duty {{term:sivi}} guard to negotiate a fine",
  "town.wanted.duelWinSignet":
    "Windwatch Cliff duel won! Roland salutes: +{stake} {{term:bead-coins}} · +8 Renown · ✦ Awarded {{term:relic-sivi-star-signet}}!",
  "town.wanted.duelWin":
    "Windwatch Cliff duel won! Roland salutes: +{stake} {{term:bead-coins}} · +8 {{term:sivi}} Renown",
  "town.wanted.captainRepelled":
    "Captain Roland drops to one knee and whistles a stand-down! ★★★ Wanted cleared · +8 {{term:bead-coins}}",
  "town.wanted.ballistaBroken":
    "✦ Shattered the East Watchtower Sivi Siege Ballista! No more bolts this ★3 pursuit!",
  "town.wanted.ballistaParried":
    "✦ Perfect Parry returned the ballista bolt! The East Watchtower Siege Ballista is wrecked!",
  "town.wanted.shieldBlock":
    "{{term:sivi}} tower shield blocked your light slash! Use heavy cleave, skills, {{term:parry}}, or flank!",
  "town.wanted.gateSlam":
    "The iron gate slams shut behind you! Pursuers and arrows are sealed outside Mount Rafael.",
  "town.wanted.sewerEvade": "Slipped past the town watch in the drainage sewer—Wanted level cleared!",

  // === West Assassin (Mistveil Shadow) ===
  "town.assassin.disengage":
    "Retreated east of the Sheared Stele—{{term:west-assassin}} sheathes and melts into the crimson mist.",
  "town.assassin.retreatPerfect":
    "\"...Twenty shadow-slashes, not a single blade slipped through? My employer never paid for this... Contract suspended.\"",
  "town.assassin.retreatClear":
    "\"...You weathered all twenty through-slashes? This nameless pact stays sheathed for today.\"",
  "town.assassin.toastFirst":
    "✦ Survived the 20-slash barrage ({parries}/20 parried)! {{term:west-assassin}} retreats · Obtained {{term:relic-assassin-shard}} + 20 {{term:bead-coins}}",
  "town.assassin.toastPerfect":
    "✦ Flawless 20/20 {{term:parry}}! {{term:west-assassin}} vanishes in awe ({{term:relic-assassin-shard}} held)",
  "town.assassin.toastClear":
    "✦ Weathered the 20-slash barrage ({parries}/20 parried)! {{term:west-assassin}} withdraws into the mist",
  "town.assassin.wakeup":
    "White steel tore through the mist before you could trace its path... You jolt awake in cold sweat by Windwatch Cliff (no loss).",

  // === Town Prompts & Interactions ===
  "town.prompt.openGate": "Press F · Push open the rusted iron gate to {{term:morning-mist-town}}",
  "town.prompt.payFine": "Press F · Pay fine to clear ★1 ({cost} {{term:bead-coins}})",
  "town.prompt.talkNpc": "Press F · Talk to {name}",
  "town.prompt.scry": "Press F · {label}",
  "town.prompt.scryNoMirror": "Press S / F · {spot} (missing {{term:relic-moon-mirror}} to refract)",
  "town.prompt.manholeExt": "Press F · Cast-Iron Manhole (heavy-cleave open or pry with crowbar)",
  "town.prompt.manholeSewer": "Press F · Cast-Iron Manhole (locked from above; needs crowbar)",
  "town.prompt.grate": "Press F · Rusted Manor Grate (yank with T {{term:vine-bind}} or pry with crowbar)",
  "town.prompt.portalEnter": "Press F · Enter {label}",
  "town.prompt.portalReturn": "Press F · Exit via {label}",
  "town.prompt.archiveLocked":
    "Press F · Archon's Archive Desk (wait for doze / ring bell / bind clerk, or use Key / Pass / Code / Force)",
  "town.prompt.vaultLocked":
    "Press F · Basement Vault Chest (needs Skeleton Key / Bell Pass / Toby's Code / Force)",
  "town.prompt.landmark": "Press F · Inspect {title}",

  "town.interact.gateOpen":
    "The rusted iron gate swings wide; warm autumn wind and crimson maple leaves rush in.",
  "town.interact.curfewTitle": "Town Under Lockdown",
  "town.interact.curfewMsg":
    "The curfew bell still rings—shops and stalls are shuttered! Clear your Wanted level first.",
  "town.interact.overlookTitle": "Windwatch Belfry Overlook",
  "town.interact.overlookMirror":
    "Hold F or S / ↓ with the {{term:relic-moon-mirror}} to charge a silver-blue beam and eavesdrop on the tavern below.",
  "town.interact.overlookNoMirror":
    "The belfry overlooks the entire tavern courtyard, carrying faint Vanguard whispers... yet you lack a mirror to refract starlight (acquire the {{term:relic-moon-mirror}} inside the gate).",
  "town.interact.duelTitle": "Windwatch Cliff Duel",
  "town.interact.duelMsg": "The duel is not yet decided—you cannot leave via portals!",
  "town.interact.manholeTitle": "Cast-Iron Manhole",
  "town.interact.manholeExtMsg":
    "The heavy cover is rusted shut. Smash it open with a downward slash, or pry it silently with Ulf's Forged Iron Crowbar.",
  "town.interact.manholeSewerMsg":
    "The street manhole above is still sealed—smash it from street level or pry it with a Forged Iron Crowbar.",
  "town.interact.grateTitle": "Rusted Manor Basement Grate",
  "town.interact.grateMsg":
    "Rusted iron bars block the vault. Yank them loose with T ({{term:vine-bind}}) or pry them with a Forged Iron Crowbar.",
  "town.interact.archiveTitle": "Archon's 2F Archive",
  "town.interact.archiveGain":
    "Rifled the mahogany drawers—copied both the {{term:intel-manor-tariff}} and the {{term:intel-vanguard-route}}!",
  "town.interact.archiveGainLedgerOnly":
    "Rifled the mahogany drawers—copied the {{term:intel-manor-tariff}}!",
  "town.interact.archiveGainRouteOnly":
    "Rifled the mahogany drawers—copied the {{term:intel-vanguard-route}}!",
  "town.interact.archiveDone":
    "You have already copied both the tariff ledger and the vanguard dispatch from this desk.",
  "town.interact.archiveBlocked":
    "Clerk Alden is watching the desk! Wait for him to doze, ring the belfry bell, bind him through the window with T, or use a Key / Pass / Code / Force.",
  "town.interact.silverGain":
    "Pocketed the {{term:loot-royal-silverware}}! Fence it to Grayrat in the sewer black market for coin.",
  "town.interact.silverDone": "The royal silverware cabinet is already empty.",
  "town.interact.vaultGain":
    "Unlocked the heavy brass-clasped chest—recovered the {{term:intel-dragon-edict}} and {{term:intel-vanguard-route}}!",
  "town.interact.vaultGainEdictOnly":
    "Unlocked the heavy brass-clasped chest—recovered the {{term:intel-dragon-edict}}!",
  "town.interact.vaultGainRouteOnly":
    "Unlocked the heavy brass-clasped chest—recovered the {{term:intel-vanguard-route}}!",
  "town.interact.vaultDone": "You have already secured the {{term:intel-dragon-edict}} from this chest.",
  "town.interact.vaultBlocked":
    "Double-tumbler royal lock: requires Skeleton Key, Bell Repair Pass, Toby's drunken code, Honored Guest renown (≥10), or forcing the guards.",
  "town.interact.innRestFirst":
    "Unlocked the warm upstairs room (HP & {{term:light-energy}} full) and found 2 stray {{term:bead-coins}} plus a Vanguard cipher scrap in the drawer!",
  "town.interact.innRest":
    "Rested by the warm lamp with your {{term:item-inn-key}}—HP and {{term:light-energy}} fully restored.",
  "town.interact.innLockedFirst":
    "Found 2 {{term:bead-coins}} and a Vanguard cipher scrap in the desk drawer! Buy the {{term:item-inn-key}} from Bren downstairs to rest here for free.",
  "town.interact.innLocked":
    "The upstairs guest room is locked—buy the {{term:item-inn-key}} from Innkeeper Bren to rest here anytime.",
  "town.interact.sewerStashFirst":
    "Pried loose a damp brick to uncover a smuggler's tin box with 5 {{term:bead-coins}}!",
  "town.interact.sewerStashDone": "The eastern drainage wall-stash is already empty.",
  "town.interact.bellRung":
    "\"BONG—!\" The century-old bronze bell sends golden ripples across the mist; Clerk Alden leans out to look (22s zero-suspicion window)!",

  // === Main.ts Town & Sky-Gate Toasts / World Prompts ===
  "town.toast.mirrorGot":
    "Acquired Key Relic: {{term:relic-moon-mirror}} (Sealed) · Serena slips away",
  "town.toast.scryDone":
    "{{term:relic-moon-mirror}} scry complete · New dispatch stowed—deliver to the Manor, Vena, or Grayrat.",
  "town.toast.shopCurfew":
    "Town is under lockdown—street shops are shuttered! Clear your Wanted level or visit the Sewer Black Market.",
  "town.toast.fineWaived":
    "{{term:relic-sivi-star-signet}} waives the fine—★1 Outpost alert lifted!",
  "town.toast.finePaid":
    "Paid {paid} {{term:bead-coins}} to the {{term:sivi}} watch—★1 alert lifted.",
  "town.toast.beerNeedCoins":
    "Buying stout for Toby costs 4 {{term:bead-coins}} (have {have})",
  "town.toast.tobyBribed":
    "Toby downs two mugs of dark rye stout and spills both the {{term:intel-vanguard-route}} and the Manor vault code!",
  "town.toast.bellPass":
    "Archon Valentin grants the Bell Repair Pass: Manor 2F & Belfry are now open to you without suspicion!",
  "town.toast.innRested":
    "Rested in the warm Upper Inn room—HP and {{term:light-energy}} fully restored.",
  "town.toast.duelStart":
    "Windwatch Cliff duel begins! Cross blades with Captain Roland in an honorable bout!",
  "town.toast.duelWantedBlocked":
    "Clear your ★ Wanted alert first before Roland will meet you for an honorable duel on Windwatch Cliff.",
  "town.toast.stanceHonestSignet":
    "Reported the Celestial truth (+6 Renown); a {{term:sivi}} survey banner rises on the East Slope · ✦ Awarded {{term:relic-sivi-star-signet}}!",
  "town.toast.stanceHonest":
    "Reported the Celestial truth (+6 {{term:sivi}} Renown); a {{term:sivi}} blue-silver survey banner rises on the East Slope.",
  "town.toast.stanceConceal":
    "You kept silent, claiming only century-old mist lies behind the gate (Renown unchanged).",
  "town.toast.stanceMisdirect":
    "Misdirected the court with tales of Abyssal fiends (-4 Renown): the {{term:sivi}} outpost seals the pass.",
  "town.toast.bellSwing": "\"BONG—!\" The Windwatch bronze bell resonates across the entire town.",
  "town.toast.bellWave": "\"BONG—!\" Your sword-arc rings the Windwatch bronze bell from afar!",
  "town.toast.manholeSmash":
    "Shattered the street manhole latch! Press F or drop through to enter the sewer.",
  "town.toast.manholeNeedHeavy":
    "The cast-iron grate won't budge—use a heavy cleave, downward plunge, or Iron Crowbar!",
  "town.toast.grateYank":
    "{{term:vine-bind}} tears open the rusted Manor grate! Press F to pass into the drainage sewer.",
  "town.toast.manholeJump": "Leapt down the open street manhole into the drainage sewer!",
  "town.toast.exploreAllSignet":
    "✦ Explored all 6 districts of {{term:morning-mist-town}} (incl. Sewer)! +5 {{term:bead-coins}} · +5 Renown · ✦ Awarded {{term:relic-sivi-star-signet}}!",
  "town.toast.exploreAll":
    "✦ Explored all 6 districts of {{term:morning-mist-town}} (incl. Sewer)! +5 {{term:bead-coins}} · +5 {{term:sivi}} Renown",
  "town.toast.surveyFlag":
    "{{term:sivi}} Northern Survey Banner: Archon Valentin logged your honest report and halted blind mobilization.",
  "town.toast.warningOrb":
    "Shattered the Twin Warning Ward! Severed {{term:sivi}} scout alerts and reclaimed 20 {{term:light-energy}} + 1 {{term:dew-shield}}!",
  "town.toast.missingMirror":
    "{spot}: the {{term:relic-moon-mirror}} could refract lingering echoes here... (obtain the {{term:relic-moon-mirror}} first)",
  "town.toast.eastAssistSignet":
    "East Slope rift-beasts cleared! +{coins} {{term:bead-coins}} · +{rep} Renown · ✦ Awarded {{term:relic-sivi-star-signet}} (+1 Max HP)!",
  "town.toast.eastAssist":
    "East Slope rift-beasts cleared! The Vanguard gifts you +{coins} {{term:bead-coins}} · +{rep} {{term:sivi}} Renown",
  "town.toast.bailoutPaid":
    "Overwhelmed by the {{term:sivi}} watch—escorted to the gate for {paid} {{term:bead-coins}} bail (all progress kept).",
  "town.toast.bailoutFree":
    "Overwhelmed by the {{term:sivi}} watch—escorted to the gate (bail waived by Star Signet · all progress kept).",
  "town.toast.bailoutBroke":
    "Overwhelmed by the {{term:sivi}} watch—escorted to the gate with no {{term:bead-coins}} left (all progress kept).",
  "town.toast.cellarRescue":
    "Knocked unconscious in the shadows—recovered safely back by the iron gate (no loss, all progress kept).",
  "town.toast.duelLost":
    "Narrowly defeated at Windwatch Cliff! Roland sheathes and lends a hand (no loss—rematch anytime).",
  "town.rumor.wanted3":
    "Town Rumor: Captain Roland himself burst out of the tavern during the lockdown, and even Court Mage Vena cast spells in the street.",
  "town.rumor.bell":
    "Town Rumor: The century-old bronze bell in the clocktower rang out on its own; Archon Manor is asking who climbed up to test it.",
  "town.rumor.sewer":
    "Town Rumor: Shadows have been slipping through the street manhole and east floodgate at night—Grayrat's sewer dock is booming.",
  "town.rumor.outland":
    "Town Rumor: Tremors stopped beneath Mount Rafael as an abyssal forge fell silent; Blacksmith Ulf stayed up all night asking for news.",
  "town.rumor.mirror":
    "Town Rumor: A silver-blue crescent glint has been seen near the Windwatch carriage and tavern upper window—the coachman swears it's Celestial light.",
  "town.rumor.vanguard":
    "Town Rumor: The three Sivi Vanguard knights in the tavern are only outriders; the main royal column still marches down the Sivi Highroad.",
  "town.rumor.kitchen":
    "Town Rumor: The tavern kitchen trapdoor drops into the drainage sewer, and an unguarded floodgate hides behind the east-slope shrubs.",
  "town.toast.purchased": "Purchased {name}",
  "town.toast.bountyAccepted": "Accepted bounty: {title}",
  "town.toast.bountyClaimedSignet":
    "Claimed {title} (+{coins} {{term:bead-coins}}) · ✦ Awarded {{term:relic-sivi-star-signet}} (+1 Max HP)!",
  "town.toast.bountyClaimed": "Claimed {title} (+{coins} {{term:bead-coins}})",
  "town.toast.intelSoldSignet":
    "Delivered {title} to {buyer} (+{payout} {{term:bead-coins}}) · ✦ Awarded {{term:relic-sivi-star-signet}} (+1 Max HP)!",
  "town.toast.intelSold": "Delivered {title} to {buyer} (+{payout} {{term:bead-coins}})",
  "town.toast.lootFenced": "Fenced {title} to Grayrat (+{payout} {{term:bead-coins}})",
  "town.buyer.manor": "Archon Manor",
  "town.buyer.mage": "Court Mage Vena",
  "town.buyer.blackmarket": "the Sewer Black Market",

  // === Elven Sky-Gate World Prompts ===
  "elvenGate.promptAstrolabe": "F · Inspect Astrolabe Lift (Sealed)",
  "elvenGate.promptWaystone": "F · Gaze at the {{term:elven-sky-gate}}",
  "elvenGate.promptSurveyFlag": "F · Inspect {{term:sivi}} Survey Banner",
};
