import type { DialogueChoice, DialogueNode } from "../dialogue.ts";
import type { Save } from "../state.ts";
import type { TownDialogueBundle } from "./dialogue.ts";
import { getFenceableLoot, townCoins } from "./economy.ts";
import type { MoonScrySpotId } from "./level.ts";
import { hasSiviStarSignet, townReputationTier } from "./reputation.ts";
import { resolveVanguardPhase } from "./vanguard-schedule.ts";

export function buildTownNpcDialogueEn(
  npcId: string,
  save: Save,
  wantedLevel = 0,
): TownDialogueBundle {
  const rep = save.town?.reputation ?? 0;
  const bellRung = save.town?.bellRung === true;
  const hasMirror = save.moonMirror === true;
  const hasSeal = save.outlandSeal === true;
  const clearedCount = save.clearedBosses.length;
  const coins = townCoins(save);
  const hasInnKey = !!save.town?.purchasedItems.includes("inn-key");
  const tier = townReputationTier(rep);
  const hasSignet = hasSiviStarSignet(save);

  switch (npcId) {
    case "guard-east-1":
      return {
        npcId,
        speaker: "Watchman Allen",
        title: "East Outpost · Sivi Garrison",
        portrait: "sivi-guard",
        nodes: [
          {
            id: "start",
            speaker: "Watchman Allen",
            title: "East Outpost",
            mood: tier === "notorious" ? "annoyed" : tier === "honored" ? "smug" : "neutral",
            text:
              tier === "honored"
                ? "Salute! A bearer of the Sivi Star Signet passes every checkpoint freely—even Archon Valentin ordered us to waive inspections."
                : tier === "notorious"
                  ? "Halt—word's out about shady traffic in the drainage sewer and the east floodgate. Keep that lantern-blade sheathed unless you want the watch on your heels!"
                  : "Halt—oh, a traveler from behind the rusted iron gate. By Sivi frontier law, keep steel sheathed in town and don't spook the horses.",
            nextId: hasMirror ? "mirror-note" : "second",
          },
          {
            id: "mirror-note",
            speaker: "Watchman Allen",
            title: "East Outpost",
            mood: "annoyed",
            text: "Say, that silver-blue shard at your waist looks uncanny... Celestial craft, is it? Don't flash it at the watchpost windows!",
            nextId: null,
          },
          {
            id: "second",
            speaker: "Watchman Allen",
            title: "East Outpost",
            mood: "neutral",
            text: "Foothill Market and Blacksmith Ulf's smithy lie just ahead. Royal bounties are posted on the timber board in the square.",
            nextId: null,
          },
        ],
      };

    case "guard-east-2":
      return {
        npcId,
        speaker: "Watchman Marco",
        title: "East Outpost · Sivi Garrison",
        portrait: "sivi-guard",
        nodes: [
          {
            id: "start",
            speaker: "Watchman Marco",
            title: "East Outpost",
            mood: "neutral",
            text: bellRung
              ? "That great bronze bell nearly shook the oatcake right out of my hand! Guessing you're the one who ran Archon Valentin's belfry check?"
              : "Keep this quiet—three royal Vanguard scouts slipped into Morning Mist Tavern at dusk and claimed the corner table. Word is they're waiting on the main column along the Sivi Highroad.",
            nextId: "more",
          },
          {
            id: "more",
            speaker: "Watchman Marco",
            title: "East Outpost",
            mood: "smug",
            text: "Thirty-five years without our guardian dragon, and now the capital's eyeing ancient gates. Us frontier watchmen just mind the iron door and ask no questions.",
            nextId: null,
          },
        ],
      };

    case "archer-watch":
      return {
        npcId,
        speaker: "Tower Archer Lin",
        title: "Upper Watchtower · Sky Lookout",
        portrait: "sivi-archer",
        nodes: [
          {
            id: "start",
            speaker: "Tower Archer Lin",
            title: "Watchtower Perch",
            mood: "neutral",
            text: "Climbed all the way up to my lookout? Those red-and-white market awnings have real spring to them—one bounce launches you right onto the tavern eaves.",
            nextId: hasMirror ? "scry-tip" : null,
          },
          {
            id: "scry-tip",
            speaker: "Tower Archer Lin",
            title: "Watchtower Perch",
            mood: "smug",
            text: "High eaves give the cleanest sightlines. If you really are carrying a Celestial scrying mirror, try aiming from the tavern's south window or the clocktower belfry.",
            nextId: null,
          },
        ],
      };

    case "blacksmith-ulf": {
      const choices: DialogueChoice[] = [
        {
          id: "action:open-shop:blacksmith",
          label: "Browse the Smithy shelves",
          hint: `${coins} Bead Coins on hand`,
          nextId: "after-shop",
        },
        {
          id: "chat",
          label: "Ask about blade forging & the sewer",
          nextId: "forge-lore",
        },
      ];
      return {
        npcId,
        speaker: "Blacksmith Ulf",
        title: "Foothill Smithy · Master Forger",
        portrait: "blacksmith",
        nodes: [
          {
            id: "start",
            speaker: "Blacksmith Ulf",
            title: "Foothill Smithy",
            mood: "neutral",
            text: hasSeal
              ? "Whoa! Your lantern-blade still hums with subterranean foundry heat—did you really bring out Forge Lord Morga's embers from beneath the bridge?"
              : "Clang—crept out through Mount Rafael's rusted gate, eh? Fine little lantern-blade you carry: light spine, crisp draw.",
            choices,
          },
          {
            id: "forge-lore",
            speaker: "Blacksmith Ulf",
            title: "Foothill Smithy",
            mood: "smug",
            text: "That cast-iron manhole down the lane is rusted solid, though you don't need to wake the watch—I forged a flat-tipped crowbar, or a heavy downward cleave will bust the latch.",
            nextId: null,
          },
          {
            id: "after-shop",
            speaker: "Blacksmith Ulf",
            title: "Foothill Smithy",
            mood: "neutral",
            text: "Take your pick—Glass Beads belong past the gate, Bead Coins spend right here.",
            nextId: null,
          },
        ],
      };
    }

    case "villager-mira":
      return {
        npcId,
        speaker: "Peddler Mira",
        title: "Foothill Market · Fruit Vendor",
        portrait: "villager",
        nodes: [
          {
            id: "start",
            speaker: "Peddler Mira",
            title: "Foothill Market",
            mood: rep <= -10 ? "annoyed" : "neutral",
            text:
              rep <= -10
                ? "Eek—keep that glowing sword away from my apples! Say what you want so I can pack up my stall."
                : "Fresh-dried autumn apples! By the way, that silver-wax note in the corner of the Bounty Board isn't from the Archon—folks say it reads like a mischievous spirit from behind the gate.",
            choices: [
              { id: "canopy-tip", label: "Ask about bouncing across market canopies", nextId: "canopy" },
              { id: "bye", label: "Just browsing the market", nextId: "bye-node" },
            ],
          },
          {
            id: "canopy",
            speaker: "Peddler Mira",
            title: "Foothill Market",
            mood: "smug",
            text: "See those stacked crates by Ulf's smithy? Double-jump onto the striped awning and you can vault straight to the tavern roof and clocktower! Just keep your blade sheathed—guards have sharp eyes.",
            nextId: null,
          },
          {
            id: "bye-node",
            speaker: "Peddler Mira",
            title: "Foothill Market",
            mood: "neutral",
            text: "Don't forget to grab a bowl of Uncle Bren's hot stew at the tavern.",
            nextId: null,
          },
        ],
      };

    case "guard-plaza":
      return {
        npcId,
        speaker: "Plaza Guard Kain",
        title: "Archon Manor · Plaza Sentry",
        portrait: "sivi-guard",
        nodes: [
          {
            id: "start",
            speaker: "Plaza Guard Kain",
            title: "Clocktower Plaza",
            mood:
              save.town?.bellRepairPass || rep >= 10
                ? "smug"
                : rep <= -10
                  ? "annoyed"
                  : "neutral",
            text:
              save.town?.bellRepairPass || rep >= 10
                ? "With the Bell Repair Pass or Honored Guest standing, the Manor front door and carriage plaza are wide open—Clerk Alden upstairs won't bat an eye."
                : rep <= -10
                  ? "Fair warning: your black-market reputation already reached the Manor! Walking in the front door will send Clerk Alden's suspicion sky-high."
                  : "Ahead stands Archon Manor and the royal twin-horse carriage. Clerk Alden guards the second-floor archive—help the Archon or test the belfry bell if you want official entry.",
            choices: [
              { id: "bell-tip", label: "Ask about the great belfry bell", nextId: "bell" },
            ],
          },
          {
            id: "bell",
            speaker: "Plaza Guard Kain",
            title: "Clocktower Plaza",
            mood: "neutral",
            text: "That bronze bell hasn't been tested in ages—one toll draws everyone out to look. Still, if you ring it for the Archon, Valentin gladly signs a Bell Repair Pass.",
            nextId: null,
          },
        ],
      };

    case "bartender-bren": {
      const vPhase = resolveVanguardPhase(save);
      const trioText =
        vPhase === "tavern"
          ? "Those three in blue cloaks at the right-hand table are no ordinary mercenaries—they're a royal Sivi Vanguard sent ahead while the main column crawls down the highroad."
          : vPhase === "waystone"
            ? "The three Sivi Vanguard regulars just settled their tab and headed toward the Northern Stele and Windwatch Cliff to check some commotion."
            : "The three Sivi Vanguard scouts heard rift-beasts spilling onto the East Slope and grabbed their steel to hold the pass!";
      const shopClosed = wantedLevel >= 2;
      const choices: DialogueChoice[] = [
        ...(shopClosed
          ? []
          : [
              {
                id: "action:open-shop:tavern",
                label: "Order food, ale, or the Upper Inn Key",
                hint: `${coins} Bead Coins on hand`,
                nextId: "end-line",
              } satisfies DialogueChoice,
            ]),
        ...(hasInnKey
          ? [
              {
                id: "action:inn-rest",
                label: "Rest upstairs in your warm room (Free)",
                hint: "Full HP & Light Energy",
                nextId: "rested",
              } satisfies DialogueChoice,
            ]
          : []),
        {
          id: "rumor",
          label: "Ask about the trio in the corner",
          nextId: "trio-hint",
        },
      ];
      return {
        npcId,
        speaker: "Innkeeper Bren",
        title: "Morning Mist Tavern · Proprietor",
        portrait: "bartender",
        nodes: [
          {
            id: "start",
            speaker: "Innkeeper Bren",
            title: "Morning Mist Tavern Bar",
            mood: shopClosed ? "annoyed" : "neutral",
            text: shopClosed
              ? "Curfew bell's clanging outside—frontier law says every honest counter locks down! Clear your bounty first, then we'll talk ale."
              : "Welcome to Morning Mist Tavern! Stew, northern stout, and the upstairs inn key are all settled right here. And that trapdoor behind the kitchen? Leads down to the cellar and drainage sewer.",
            choices,
          },
          {
            id: "trio-hint",
            speaker: "Innkeeper Bren",
            title: "Morning Mist Tavern Bar",
            mood: "mocking",
            text: trioText,
            nextId: null,
          },
          {
            id: "rested",
            speaker: "Innkeeper Bren",
            title: "Morning Mist Tavern",
            mood: "smug",
            text: "Sheets are warmed and the lamp's trimmed. Feeling limber again?",
            nextId: null,
          },
          {
            id: "end-line",
            speaker: "Innkeeper Bren",
            title: "Morning Mist Tavern",
            mood: "neutral",
            text: "Come back anytime for a fresh bowl of stew.",
            nextId: null,
          },
        ],
      };
    }

    case "hero-captain": {
      const wonDuel = save.town?.rolandDuelWon === true;
      const repelled = save.town?.captainRepelled === true;
      const peakWanted = save.town?.wantedPeak ?? 0;
      const stance = save.town?.intelStance ?? "none";
      const choices: DialogueChoice[] = [
        {
          id: "action:start-duel",
          label: wonDuel
            ? "Rematch at Windwatch Cliff (12 Bead Coins stake)"
            : "Accept Duel at Windwatch Cliff (+12 Bead Coins, +8 Renown)",
          hint: "Honorable bout—first yield ends it",
          nextId: "done",
        },
        ...(stance === "none"
          ? [
              {
                id: "stance-branch",
                label: "Discuss what lies behind Mount Rafael's gate",
                hint: "Shapes Sivi's East Slope stance & Renown",
                nextId: "stance-pick",
              },
            ]
          : []),
        {
          id: "advice",
          label: "Just share news from behind the gate",
          nextId: "second",
        },
      ];
      return {
        npcId,
        speaker: "Vanguard Greatsword Roland",
        title: "Sivi Vanguard Trio · Captain",
        portrait: "sivi-captain",
        nodes: [
          {
            id: "start",
            speaker: "Vanguard Greatsword Roland",
            title: "Morning Mist Tavern Corner",
            mood: repelled || wonDuel || clearedCount > 0 ? "smug" : "neutral",
            text: repelled
              ? "That bladework of yours... rare indeed. You drove me back in the street once; next time we cross steel, let's settle it honorably on Windwatch Cliff!"
              : wonDuel
                ? "Fair defeat on Windwatch Cliff! Anytime you want to sharpen your edge, my greatsword is ready."
                : peakWanted >= 2
                  ? "Heard you tangled with the watch outside. Keep the peace—though if your sword-arm itches for a real bout, Windwatch Cliff is open."
                  : clearedCount > 0
                    ? "You actually felled a Guardian behind the gate? Hard to believe. Our royal orders sent us ahead of the main column just to gauge what sleeps behind Mount Rafael."
                    : "Keep your voice low. The main royal host still marches along the Sivi Highroad; the Crown sent us three lightly armed to Morning Mist Town to scout a path toward the Celestial Realm.",
            choices,
          },
          {
            id: "stance-pick",
            speaker: "Vanguard Greatsword Roland",
            title: "Intelligence Stance",
            mood: "neutral",
            text: "Tell me plainly—what report should we carry back to the Sivi Kingdom regarding what lies beyond the rusted gate?",
            choices: [
              {
                id: "action:stance:honest",
                label: "[Report Honestly] The Celestial gardens endure; station a survey post on the East Slope",
                hint: "+6 Renown · Raises a Sivi Survey Banner",
                nextId: "stance-done",
              },
              {
                id: "action:stance:conceal",
                label: "[Conceal the Truth] Claim only century-old fog lingers inside",
                hint: "No Renown change · Keeps the royal host at bay",
                nextId: "stance-done",
              },
              {
                id: "action:stance:misdirect",
                label: "[Misdirect] Warn that Abyssal fiends infest every hall",
                hint: "-4 Renown · Sivi watch seals the pass",
                nextId: "stance-done",
              },
            ],
          },
          {
            id: "stance-done",
            speaker: "Vanguard Greatsword Roland",
            title: "Sivi Vanguard Trio",
            mood: "neutral",
            text: "Your word is noted. Both the outpost and Archon Valentin will hear of it.",
            nextId: null,
          },
          {
            id: "second",
            speaker: "Vanguard Greatsword Roland",
            title: "Sivi Vanguard Trio",
            mood: "neutral",
            text: "If you meet any Celestial princess or ancient mechanism inside, think twice before broadcasting it to the Manor bureaucrats.",
            nextId: null,
          },
          {
            id: "done",
            speaker: "Vanguard Greatsword Roland",
            title: "Windwatch Cliff",
            mood: "smug",
            text: "Come on! Let's cross blades on Windwatch Cliff.",
            nextId: null,
          },
        ],
      };
    }

    case "hero-mage": {
      const stance = save.town?.intelStance ?? "none";
      const mageChoices: DialogueChoice[] = [
        {
          id: "action:open-shop:mage",
          label: "Browse Vena's aether tinctures & lens polish",
          hint: `${coins} Bead Coins on hand`,
          nextId: "second",
        },
        {
          id: "action:open-intel:mage",
          label: "Sell confidential dispatches to Vena",
          hint: "Top coin + 2 Renown",
          nextId: "second",
        },
      ];
      return {
        npcId,
        speaker: "Court Mage Vena",
        title: "Sivi Vanguard Trio · Field Apothecary",
        portrait: "sivi-mage",
        nodes: [
          {
            id: "start",
            speaker: "Court Mage Vena",
            title: "Court Mage's Satchel",
            mood: stance === "conceal" ? "annoyed" : hasMirror ? "smug" : "neutral",
            text:
              stance === "conceal"
                ? "Hmph. You swore only empty fog lay behind the gate, yet my aether dial trembles like a tuning fork. Fine—we'll still trade, but I'm watching that door."
                : hasMirror
                  ? "The refraction pulsing from your cloak is no mortal glasswork—it reads like lunar silver condensed by Celestial royalty. Lucky for you, I carry refined tinctures and a generous royal purse for intel."
                  : "Autumn maples fall outside Mount Rafael, yet a century-old Celestial dew-barrier seals what lies within. The court granted me private funds to buy credible dispatches.",
            choices: mageChoices,
          },
          {
            id: "second",
            speaker: "Court Mage Vena",
            title: "Sivi Vanguard Trio",
            mood: "neutral",
            text: "Sivi has lacked its guardian fire-dragon for thirty-five years... Even a whisper of the Star-Dragon Gate is worth its weight in crystal.",
            nextId: null,
          },
        ],
      };
    }

    case "hero-scout": {
      const hasBeer = !!save.town?.purchasedItems.includes("black-stout");
      const tobyDrunk = save.town?.tobyDrunk === true;
      const scoutChoices: DialogueChoice[] = [
        ...(hasBeer && !tobyDrunk
          ? [
              {
                id: "action:bribe-scout-beer",
                label: "Treat Toby to Northern Dark Rye Stout",
                hint: "Gets him tipsy: instant Vanguard Dispatch + Vault code",
                nextId: "drunk-reveal",
              } satisfies DialogueChoice,
            ]
          : []),
        {
          id: "tip-node",
          label: "Ask about sewer shortcuts & Manor rumors",
          nextId: "tip",
        },
      ];
      return {
        npcId,
        speaker: "Young Scout Toby",
        title: "Sivi Vanguard Trio · Outrider",
        portrait: "sivi-scout",
        nodes: [
          {
            id: "start",
            speaker: "Young Scout Toby",
            title: "Vanguard Scout",
            mood: tobyDrunk ? "tsundere" : "neutral",
            text: tobyDrunk
              ? "*Hic*... That rye stout hits like a warhorse! Please don't tell Captain Roland I handed you the route dispatch and vault code!"
              : "I scouted the whole foothill! There's a hidden floodgate behind the east-slope shrubs leading straight into the drainage sewer... Man, I'd kill for a mug of Bren's Northern Dark Rye Stout right now!",
            choices: scoutChoices,
          },
          {
            id: "drunk-reveal",
            speaker: "Young Scout Toby",
            title: "Loose Lips",
            mood: "panicked",
            text: "Whoa, that's strong! Alright, listen—the main royal column's still crawling down the highroad, and here's our Vanguard dispatch PLUS the Manor vault tumbler code (three left, seven right). Don't rat me out!",
            nextId: null,
          },
          {
            id: "tip",
            speaker: "Young Scout Toby",
            title: "Vanguard Scout",
            mood: "smug",
            text: "If the rusted grate at the west end of the sewer won't budge, word is lantern-bearers can yank it loose with Vine Bind—or dash straight through the Manor's second-floor stained glass!",
            nextId: null,
          },
        ],
      };
    }

    case "archon-valentin": {
      const canPass = !save.town?.bellRepairPass && (bellRung || rep >= 10);
      const stance = save.town?.intelStance ?? "none";
      const archonChoices: DialogueChoice[] = [
        ...(canPass
          ? [
              {
                id: "action:grant-bell-pass",
                label: "Claim Archon's signed Bell Repair Pass",
                hint: "Zero suspicion · Unlocks Manor 2F Archive & Basement Vault",
                nextId: "pass-ok",
              } satisfies DialogueChoice,
            ]
          : []),
        {
          id: "action:open-intel:manor",
          label: "Submit official dispatches to the Archon",
          hint: `Current Renown ${rep}`,
          nextId: "lore",
        },
        ...(stance === "none"
          ? [
              {
                id: "stance-pick-node",
                label: "Deliver formal briefing on Mount Rafael's gate",
                hint: "Honest / Conceal / Misdirect",
                nextId: "stance-pick",
              } satisfies DialogueChoice,
            ]
          : []),
      ];
      return {
        npcId,
        speaker: "Northern Archon Valentin",
        title: "Archon Manor · Ground-Floor Hall",
        portrait: "archon",
        nodes: [
          {
            id: "start",
            speaker: "Northern Archon Valentin",
            title: "Archon's Audience Hall",
            mood:
              stance === "conceal" || tier === "notorious"
                ? "annoyed"
                : tier === "honored"
                  ? "smug"
                  : "neutral",
            text:
              stance === "conceal"
                ? "You claim nothing but mist lies beyond the gate... I will not press you today, yet the royal carriage on Windwatch Cliff rarely settles for a single account."
                : tier === "honored"
                  ? "Morning Mist Town is fortunate to host a Northern Star Laureate. Every archive and vault in this Manor stands open to you!"
                  : tier === "notorious"
                    ? "Your underworld exploits have echoed straight up from the sewer! Mind yourself inside my walls—Alden watches upstairs."
                    : "Welcome to Archon Manor. Calibrate our Windwatch belfry bell or earn the town's trust, and I shall sign a Bell Repair Pass granting access to the thirty-five-year Lost-Dragon archives.",
            choices: archonChoices,
          },
          {
            id: "pass-ok",
            speaker: "Northern Archon Valentin",
            title: "Bell Repair Pass Granted",
            mood: "smug",
            text: "Take this twin-bell brass pass. Both the upper archive and the basement vault are now open to you; Alden and the watch will trouble you no more.",
            nextId: null,
          },
          {
            id: "stance-pick",
            speaker: "Northern Archon Valentin",
            title: "Frontier Briefing",
            mood: "neutral",
            text: "Speak plainly: do the six Celestial gardens truly endure beyond that rusted iron gate, or does peril lurk within?",
            choices: [
              {
                id: "action:stance:honest",
                label: "[Report Honestly] The six Celestial gardens endure—coordinate peaceful survey (+6 Renown)",
                nextId: "lore",
              },
              {
                id: "action:stance:conceal",
                label: "[Conceal the Truth] Only calm mist seals the mountain",
                nextId: "lore",
              },
              {
                id: "action:stance:misdirect",
                label: "[Misdirect] Abyssal fiends hold every terrace (-4 Renown)",
                nextId: "lore",
              },
            ],
          },
          {
            id: "lore",
            speaker: "Northern Archon Valentin",
            title: "Archon's Audience Hall",
            mood: "neutral",
            text: "Small as this post town is, it links the Sivi Highroad to an ancient threshold. Tread with care.",
            nextId: null,
          },
        ],
      };
    }

    case "manor-clerk": {
      const choices: DialogueChoice[] = [
        {
          id: "action:open-intel:manor",
          label: "Submit / sell dispatches to the Manor",
          hint: `Current Renown ${rep}`,
          nextId: "done",
        },
        {
          id: "talk",
          label: "Ask about the archive & the royal carriage",
          nextId: "lore",
        },
        ...(save.town?.intelStance === "none"
          ? [
              {
                id: "stance-branch",
                label: "File an official statement on the gate",
                hint: "Honest / Conceal / Misdirect",
                nextId: "stance-pick",
              },
            ]
          : []),
      ];
      return {
        npcId,
        speaker: "Archon's Clerk Alden",
        title: "Archon Manor · 2F Archivist",
        portrait: "clerk",
        nodes: [
          {
            id: "start",
            speaker: "Archon's Clerk Alden",
            title: "Archon's 2F Archive",
            mood: tier === "notorious" ? "annoyed" : tier === "honored" ? "smug" : "neutral",
            text:
              tier === "honored"
                ? "Ah, our Northern Star Laureate! Archon Valentin gave explicit word—inspect any ledger you wish, and we pay fairly for recovered dispatches."
                : tier === "notorious"
                  ? "Ahem... Rumors from the sewer are troubling. If you wish to mend your standing by turning in illicit dispatches, it is not too late."
                  : "Ahem... You came through the front door properly, I trust? The Archon is auditing northern tariff rolls; we pay official stipends for any stray dispatches.",
            choices,
          },
          {
            id: "stance-pick",
            speaker: "Archon's Clerk Alden",
            title: "Official Inquiry",
            mood: "neutral",
            text: "Archon Valentin asks for the record: what truly lies behind Mount Rafael's rusted iron gate?",
            choices: [
              {
                id: "action:stance:honest",
                label: "[Report Honestly] The six Celestial gardens & Elven Sky-Gate (+6 Renown)",
                hint: "Raises a Sivi Survey Banner on the East Slope",
                nextId: "done",
              },
              {
                id: "action:stance:conceal",
                label: "[Conceal the Truth] Endless morning fog, no passage beyond",
                nextId: "done",
              },
              {
                id: "action:stance:misdirect",
                label: "[Misdirect] Overrun by Abyssal rift-monsters (-4 Renown)",
                nextId: "done",
              },
            ],
          },
          {
            id: "lore",
            speaker: "Archon's Clerk Alden",
            title: "Archon's 2F Archive",
            mood: "neutral",
            text: "That twin-horse carriage on Windwatch Cliff flies the silver star crest—even Archon Valentin may not question its passenger. Keep a respectful distance.",
            nextId: null,
          },
          {
            id: "done",
            speaker: "Archon's Clerk Alden",
            title: "Archon's 2F Archive",
            mood: "neutral",
            text: "Should you uncover further dispatches, the Manor treasury awaits.",
            nextId: null,
          },
        ],
      };
    }

    case "sewer-broker":
    default: {
      const fenceable = getFenceableLoot(save);
      const choices: DialogueChoice[] = [
        {
          id: "action:open-shop:blackmarket",
          label: "Browse smuggled crates",
          hint: `${coins} Bead Coins on hand`,
          nextId: "after",
        },
        ...(fenceable.length > 0
          ? [
              {
                id: "action:open-fence",
                label: `Fence stolen goods (${fenceable.length} royal item)`,
                hint: "High coin · Lowers Renown",
                nextId: "after",
              } satisfies DialogueChoice,
            ]
          : []),
        {
          id: "action:open-intel:blackmarket",
          label: "Sell overheard dispatches",
          hint: "Top underworld coin · Lowers Renown",
          nextId: "after",
        },
      ];
      return {
        npcId,
        speaker: "Sewer Broker Grayrat",
        title: "Drainage Sewer · Underground Fence",
        portrait: "smuggler",
        nodes: [
          {
            id: "start",
            speaker: "Sewer Broker Grayrat",
            title: "Sewer Black-Market Dock",
            mood: "smug",
            text:
              tier === "notorious"
                ? "Heh, your name's the talk of the gutters! Twenty percent off every crate on my raft, plus extra Bead Coins for royal edicts or tariff ledgers!"
                : hasSignet
                  ? "Well now, a shiny Sivi Star Signet slumming it in the drains? Relax—Grayrat cares about Bead Coins, not badges. Fair rates all around."
                  : "Heheh, folks who find my dock down in the drains rarely like front doors. Up-top secrets from the Manor and Vanguard spend like pure crystal down here.",
            choices,
          },
          {
            id: "after",
            speaker: "Sewer Broker Grayrat",
            title: "Sewer Black-Market Dock",
            mood: "neutral",
            text: "Bring me juicy secrets and I'll keep your pouch heavy—just wipe your boots before strolling back upstairs.",
            nextId: null,
          },
        ],
      };
    }
  }
}

export function buildMoonMirrorScryDialogueEn(
  spotId: MoonScrySpotId,
  save: Save,
  intelAdded = true,
): {
  title: string;
  speaker: string;
  intelId: string;
  nodes: DialogueNode[];
} {
  const metDeer = save.moonDeerMet === true;
  const repeatTitle = (id: string) =>
    save.town?.soldIntel.includes(id)
      ? "Delivered · Echo Replay"
      : "Archived · Dispatch Review";
  const repeatText = (id: string) =>
    save.town?.soldIntel.includes(id)
      ? "\"You already sold that secret long ago—the buyer's ledger says so. Consider this a complimentary lunar replay.\""
      : "\"You already have a copy tucked safely in your pack—just go deliver it to the Manor, Vena, or Grayrat!\"";

  if (spotId === "tavern-eavesdrop" || spotId === "clocktower-overlook") {
    const intelId = "vanguard-route-memo";
    return {
      title:
        spotId === "clocktower-overlook"
          ? "Belfry Overlook · Lunar Beam Scry"
          : "Moon Mirror · Window Eavesdrop",
      speaker: "Moon-Stag Serena (Mirror Projection)",
      intelId,
      nodes: [
        {
          id: "scry-1",
          speaker: "Moon-Stag Serena (Mirror Projection)",
          title:
            spotId === "clocktower-overlook"
              ? "Belfry Lunar Refraction"
              : "Tavern 2F Echo",
          mood: "mocking",
          cue: "mirror-scan",
          text: metDeer
            ? "\"Hey, dummy scout—climbing the clocktower to cast a whole silver-blue beam with MY Moon Mirror just to eavesdrop on a tavern? ...Fine, I refracted every word those three Vanguard nitwits whispered.\""
            : "\"Hmph, figured out how to refract the Moon Mirror all on your own? Those Sivi Vanguard knights think they're so slick, yet we caught them grumbling about their main column eating dry rations on the highroad!\"",
          nextId: "scry-2",
        },
        {
          id: "scry-2",
          speaker: "Moon-Stag Serena (Mirror Projection)",
          title: intelAdded ? "Intel Acquired · Vanguard Dispatch" : repeatTitle(intelId),
          mood: "tsundere",
          cue: "interest",
          text: intelAdded
            ? "\"Got it all? Toss that Sivi Vanguard Route Dispatch to the pointy-nosed clerk or Grayrat down in the sewer for a tidy stack of Bead Coins—and don't thank me!\""
            : repeatText(intelId),
          nextId: null,
        },
      ],
    };
  }
  if (spotId === "carriage-scry") {
    const intelId = "moon-mirror-carriage-whisper";
    return {
      title: "Moon Mirror · Curtain Refraction",
      speaker: "Moon-Stag Serena (Mirror Projection)",
      intelId,
      nodes: [
        {
          id: "scry-1",
          speaker: "Moon-Stag Serena (Mirror Projection)",
          title: "Windwatch Royal Carriage",
          mood: "smug",
          cue: "mirror-scan",
          text: "\"Ooh~ Aiming the Moon Mirror straight through the royal carriage curtains? Silver moonlight slips right through triple velvet—and look, a sealed gate dispatch from Sivi's council!\"",
          nextId: "scry-2",
        },
        {
          id: "scry-2",
          speaker: "Moon-Stag Serena (Mirror Projection)",
          title: intelAdded ? "Intel Acquired · Carriage Secret" : repeatTitle(intelId),
          mood: "mocking",
          cue: "interest",
          text: intelAdded
            ? "\"Hmph, mortals still obsessing over dragon-eggs lost thirty-five years ago... Take the Royal Carriage Overheard Secret—the cliff wind caught every syllable for you.\""
            : repeatText(intelId),
          nextId: null,
        },
      ],
    };
  }
  const intelId = "archon-smuggling-seal";
  return {
    title: "Moon Mirror · Eaves Overlook",
    speaker: "Moon-Stag Serena (Mirror Projection)",
    intelId,
    nodes: [
      {
        id: "scry-1",
        speaker: "Moon-Stag Serena (Mirror Projection)",
        title: "Manor Eaves Shadow",
        mood: "annoyed",
        cue: "mirror-scan",
        text: "\"Whoa, perched on the Archon's roof watching the night wagons? That buttoned-up clerk Alden actually stamps wax passes for contraband salt and cloud-crystal dust down in the sewer!\"",
        nextId: "scry-2",
      },
      {
        id: "scry-2",
        speaker: "Moon-Stag Serena (Mirror Projection)",
        title: intelAdded ? "Intel Acquired · Wax Seal" : repeatTitle(intelId),
        mood: "tsundere",
        cue: "interest",
        text: intelAdded
          ? "\"Logged it as the Clocktower Eaves Wax Seal. Next time you wander town, stir up even better drama for me to watch, dummy!\""
          : repeatText(intelId),
        nextId: null,
      },
    ],
  };
}

export function pickTownRumorEn(save: Save): string {
  const town = save.town;
  const candidates: string[] = [];
  if ((town?.wantedPeak ?? 0) >= 3) {
    candidates.push(
      "Town Rumor: Captain Roland himself burst out of the tavern during the lockdown, and even Court Mage Vena cast spells in the street.",
    );
  }
  if (town?.bellRung) {
    candidates.push(
      "Town Rumor: The century-old bronze bell in the clocktower rang out on its own; Archon Manor is asking who climbed up to test it.",
    );
  }
  if (town?.manholeOpened || town?.sewerGrateOpened) {
    candidates.push(
      "Town Rumor: Shadows have been slipping through the street manhole and east floodgate at night—Grayrat's sewer dock is booming.",
    );
  }
  if (save.outlandSeal) {
    candidates.push(
      "Town Rumor: Tremors stopped beneath Mount Rafael as an abyssal forge fell silent; Blacksmith Ulf stayed up all night asking for news.",
    );
  }
  if (save.moonMirror) {
    candidates.push(
      "Town Rumor: A silver-blue crescent glint has been seen near the Windwatch carriage and tavern upper window—the coachman swears it's Celestial light.",
    );
  }
  candidates.push(
    "Town Rumor: The three Sivi Vanguard knights in the tavern are only outriders; the main royal column still marches down the Sivi Highroad.",
    "Town Rumor: The tavern kitchen trapdoor drops into the drainage sewer, and an unguarded floodgate hides behind the east-slope shrubs.",
  );
  return candidates.find((line) => !save.logs.includes(line)) ?? candidates[0];
}
