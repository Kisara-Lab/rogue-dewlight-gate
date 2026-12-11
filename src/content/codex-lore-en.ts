import type { CodexQuote } from "./codex-lore.ts";

export interface ChronicleSpecEn {
  id: string;
  artKey: string;
  title: string;
  subtitle: string;
  tag: string;
  faction: string;
  accent: string;
  era: string;
  relatedIds: readonly string[];
  summary: string;
  fieldLeads: string;
  lore: string;
  chronicle: readonly string[];
  quote: CodexQuote;
}

/**
 * Full English translations for all 25 Chronicles in Volume VII of the Dewlight Compendium.
 * Strictly aligned with the immutable GLOSSARY (zero forbidden aliases).
 */
export const CHRONICLE_SPECS_EN: readonly ChronicleSpecEn[] = [
  {
    id: "dewlight-gate",
    artKey: "chronicle:gate",
    title: "Dewlight Gate & the Wild Orchard",
    subtitle: "Era Archive I · Threshold Between Frost and Dawn",
    tag: "World Origin",
    faction: "Dewlight Courtyard · Boundary Relic",
    accent: "#a8e6c6",
    era: "Pre-Frost Age → Present",
    relatedIds: ["garden:0", "monument:0", "bgm:theme", "chronicle:old-gardener"],
    summary:
      "The rusted iron gate behind Mount Rafael is no mere orchard fence—it is a threshold woven from starlight and morning mist, holding six vertical gardens suspended between autumn and dawn.",
    fieldLeads:
      "Inspect the rusted gate on Dewdrop Porch and push westward into Morning Mist Town to witness the contrast between crimson autumn maples and eternal courtyard dew.",
    lore: "Years ago the field was left to frost, yet the orchard remembered how to bloom without a pruning knife.",
    chronicle: [
      "Standing at the foot of Mount Rafael on the northern frontier of the Sivi Kingdom, the iron gate appears to mortal travelers as nothing more than a weathered archway choked by clover. Yet the moment a lantern-bearer steps across its sill, autumn wind yields to cool emerald vapor and glass chimes hanging from unseen eaves.",
      "Scholars who once peered through its lattice believed the gate was raised to keep the outside world out. In truth, the Old Gardener forged it as a gentle dam—retaining the last breath of celestial dew so the six gardens behind the mountain would not wither when the High Court withdrew above the clouds.",
    ],
    quote: {
      text: "Everything we left behind still knew how to bloom.",
      source: "Refrain of Wild Orchard",
    },
  },
  {
    id: "old-gardener",
    artKey: "chronicle:gardener",
    title: "The Old Gardener & the Prism Era",
    subtitle: "Era Archive II · Architect of the Six Terraces",
    tag: "Lost Figure",
    faction: "Old Gardener · Courtyard Heritage",
    accent: "#ffe7a4",
    era: "First Lantern Age",
    relatedIds: ["monument:0", "monument:1", "monument:2", "chronicle:prisms-and-beads"],
    summary:
      "Long before Sivi raised its border steles, a solitary caretaker tended the six terraces—leaving behind Dewlight Prisms, singing chimes, and tireless automatons.",
    fieldLeads:
      "Awaken all three Waystones (Dewlight, Refraction, Overgrowth) and study the Frost-Slumber Warden, Chime Sylph, and Prism Weaver.",
    lore: "No portrait of the Gardener survives; only the angle of the morning prisms remembers their height.",
    chronicle: [
      "Every stone terrace, glasshouse rail, and suspended copper bell in Dewlight Courtyard bears the same patient craftsmanship. Rather than bending nature with royal decrees, the Old Gardener tuned mirrors to guide dawnlight down into shaded gullies and coaxed climbing vines to answer a traveler's call.",
      "When the long Frost-Slumber descended, the Gardener vanished without leaving a grave. Their legacy endures in three waking waystones and a trio of antique guardian constructs that still carry out their final maintenance directives—even against those who come bearing light.",
    ],
    quote: {
      text: "Light does not conquer shadow by shouting; it simply remembers where the mirror stood.",
      source: "Etched on the Refraction Waystone",
    },
  },
  {
    id: "traveler",
    artKey: "chronicle:traveler",
    title: "The Dewbound Wayfarer & the Blade-Dance Oath",
    subtitle: "Era Archive III · Bearer of the Lantern-Blade",
    tag: "Protagonist",
    faction: "Dewbound Wayfarer",
    accent: "#9ef5d8",
    era: "Present Journey",
    relatedIds: ["skill:combo", "skill:parry", "skill:bind", "chronicle:morning-star-etiquette"],
    summary:
      "A silent traveler carrying an emerald lantern-blade that channels Light Energy through graceful parries, vine-tethers, and crescent ripostes.",
    fieldLeads:
      "Master Refracting Bough (Q), Rising Tendril (E), Dewbloom Whirl (R), and timely Parries to awaken Resonance Synergies.",
    lore: "Where the cloak brushes dry moss, faint dew-beads gather before the blade is even drawn.",
    chronicle: [
      "Neither knight of Sivi nor emissary of the Celestial Court, the Wayfarer walks with a blade whose spine drinks ambient morning mist. In the peaceful streets of Morning Mist Town, the sword rests quietly at the hip; past the rusted gate, it answers hostility with measured arcs of emerald light.",
      "Each Guardian felled and each Dewlight Blessing accepted leaves a quiet mark upon the blade's rhythm. Even Morningstar Princess Elenoa recognized in that stance an echo of older courtyard duels—disciplined, unhurried, and unwilling to yield.",
    ],
    quote: {
      text: "Carry no malice into the garden; carry only a steady edge.",
      source: "Wayfarer's Margin Note",
    },
  },
  {
    id: "six-gardens",
    artKey: "chronicle:gardens",
    title: "The Six Terraced Gardens · Atlas of Dawn",
    subtitle: "Geography Archive · From Porch to Canopy",
    tag: "Geography",
    faction: "Dewlight Courtyard · Six Acts",
    accent: "#8ee8d0",
    era: "Timeless Architecture",
    relatedIds: ["garden:0", "garden:1", "garden:2", "garden:3", "garden:4", "garden:5"],
    summary:
      "Six rising gardens—Dewdrop Porch, Fern & Shallow Brook, Shattered Mirror Bridge, Stilled Conservatory, Windchime Canopy, and Garden of Intertwined Bloom—form a vertical pilgrimage toward dawn.",
    fieldLeads:
      "Follow the Dewlight Prisms from Dewdrop Porch eastward, taking the optional Brook detour for early Blessings and Wind-Whisper Seals.",
    lore: "Each garden holds a different hour of morning, waiting for footsteps to join them into a single day.",
    chronicle: [
      "The lower terraces rest in damp clover and shallow streams where mist hangs ankle-deep. Ascending onto Shattered Mirror Bridge and the Stilled Conservatory, glass architecture takes over—refracting beams across wide chasms where sliding leaf-platforms respond to Vine Bind.",
      "Higher still, Windchime Canopy suspends timber walkways directly beneath the Elven Sky-Gate, catching high-altitude winds before opening into the Garden of Intertwined Bloom where the Final-Bloom Guardian awaits.",
    ],
    quote: {
      text: "Climb slowly; the highest bell can only be heard by those who crossed the brook.",
      source: "Old Gardener's Terrace Ledger",
    },
  },
  {
    id: "flora-mutations",
    artKey: "chronicle:flora",
    title: "Courtyard Ecology & Dew-Blight Mutations",
    subtitle: "Natural History · Six Courtyard Denizens",
    tag: "Ecology",
    faction: "Courtyard Wildlife",
    accent: "#9bf27e",
    era: "Post-Frost Age",
    relatedIds: ["creature:moss", "creature:moth", "creature:spitter", "creature:crusher", "creature:stalker", "creature:spore"],
    summary:
      "Decades of stagnant mist and subterranean rift leakage twisted gentle garden caretakers and flora into six distinct hostile forms.",
    fieldLeads:
      "Observe each creature's telegraph: Moss Shades flank, Spitters hop back, Crushers slam with super-armor, and Burst Spores can be batted back into crowds.",
    lore: "Even the thorns still face the morning sun; only their patience has rotted.",
    chronicle: [
      "When the Old Gardener's prisms dimmed, the courtyard's balanced cycle of dew and wind began to curdle. Moss Shades grew territorial along shaded steps, Dew Moths learned to dive in staggered altitude tiers, and Burst Spores swelled with volatile luminescence.",
      "Yet none of these creatures are wholly corrupted by the Abyss. When felled by clean lantern-light, their lingering essence often condenses back into Glass Beads or healing Dew Hearts—as if the garden itself thanks the blade for pruning away the rot.",
    ],
    quote: {
      text: "Prune the overgrowth, and the healthy shoot returns by dusk.",
      source: "Stilled Conservatory Herbarium",
    },
  },
  {
    id: "crown-wardens",
    artKey: "chronicle:wardens",
    title: "Chronicle of the Four Crown Guardians",
    subtitle: "Guardian Archive · Trials of the Four Acts",
    tag: "Guardians",
    faction: "Courtyard Guardians",
    accent: "#ffae85",
    era: "Second Lantern Age",
    relatedIds: ["boss:dew-crown", "boss:twin", "boss:mirror", "boss:final"],
    summary:
      "Four crowned sentinels—Dew-Crown, Twin-Shade, Mirror-Breaker, and Final-Bloom—stand watch over the four acts of the courtyard.",
    fieldLeads:
      "Challenge all four Guardians in sequence or revisit them via the Compendium rematch button to test new Resonance Synergies.",
    lore: "They do not hate the intruder; they simply refuse to let an unprepared hand wake the dawn.",
    chronicle: [
      "Dew-Crown Guardian kneels at the porch to test whether a traveler understands the rhythm of parry and leap. Twin-Shade Guardians split one loyalty across Shattered Mirror Bridge, forcing the Wayfarer to manage dual flanks.",
      "Mirror-Breaker Guardian hides behind twin panes of glass that yield only to reflected crystal or Vine Bind, while Final-Bloom Guardian fights enraged from the very first heartbeat—demanding everything learned across all six gardens.",
    ],
    quote: {
      text: "Four crowns guard one dawn; break them with grace, not haste.",
      source: "Garden of Intertwined Bloom Inscription",
    },
  },
  {
    id: "elven-sovereign",
    artKey: "chronicle:elven",
    title: "The Celestial Elven Realm & the High Court Compact",
    subtitle: "Faction Archive I · Sovereign Above the Clouds",
    tag: "Faction",
    faction: "Celestial High Court",
    accent: "#7ef5c8",
    era: "Ancient Compact → Present",
    relatedIds: ["boss:elf-princess", "landmark:elven-sky-gate", "chronicle:elven-sky-gate", "chronicle:morning-star-etiquette"],
    summary:
      "Suspended above Windchime Canopy lies the Celestial Elven Realm, bound by an ancient compact to guard the Star-Dragon Gate and keep mortal empires at arm's length.",
    fieldLeads:
      "Encounter the four High Court patrol elites in Windchime Canopy and ascend the starlight updraft to inspect the sealed Elven Sky-Gate.",
    lore: "Below the windchimes belongs to morning dew; above the windchimes belongs to the stars.",
    chronicle: [
      "Unlike the kingdoms of the Origin Continent, the Celestial Elves built their citadel atop drifting marble strata anchored above Mount Rafael. Centuries ago, their High Court swore to keep the sole sky-road to the Dragon Realm sealed from mortal greed.",
      "Under the Celestial Seal Edict, the vertical Astrolabe Lift remains locked, leaving only Silverwall Shieldbearers, Elven Marksmen, Starlight Chanters, and Elven Spellblades patrolling the canopy border.",
    ],
    quote: {
      text: "Below the windchimes lies dew; above the windchimes lies the sky.",
      source: "Elven Sky-Gate Ground Waystone",
    },
  },
  {
    id: "morning-star-etiquette",
    artKey: "chronicle:princess",
    title: "Morningstar Princess Elenoa & the Restraint of the Compact",
    subtitle: "Character Archive · Duelist of Twin Starlight",
    tag: "Royal Figure",
    faction: "Celestial High Court · First Princess",
    accent: "#f5b4e0",
    era: "Present Era",
    relatedIds: ["boss:elf-princess", "bgm:p1", "bgm:p2", "chronicle:moon-princess-serena"],
    summary:
      "First Princess of the Celestial Court. Even in her fiercest courtyard duel, Elenoa honors the ancient border compact—fighting with a standard rapier, leaving her Noble Regalia in the citadel and withholding Super-Tier Magic.",
    fieldLeads:
      "Reach Windchime Canopy to face Elenoa's choice: bow in courtesy or draw steel for a dual-cast spellblade duel.",
    lore: "She restrains the storm in her palm not out of pity, but because the gardens below are too fragile to survive her true wrath.",
    chronicle: [
      "Morningstar Princess Elenoa descends into Windchime Canopy with poise sharp as frost. When confronting a trespasser, she first offers an honorable withdrawal; only when steel is raised does she answer with twin-slot spellblade choreography.",
      "Observant chroniclers—and her younger sister Moon-Stag Serena—note a striking detail: throughout the entire courtyard bout, Elenoa carries neither the royal Noble Regalia enshrined in the High Court nor unleashes a single incantation of Super-Tier Magic. Bound by the border compact and unwilling to shatter the canopy below, she measures the Wayfarer strictly with mortal-scale swordsmanship and dual-cast arcane arts.",
    ],
    quote: {
      text: "Were I to unseal my Regalia here, neither canopy nor terrace would remain to witness the morning.",
      source: "Unspoken Marginalia of the High Court",
    },
  },
  {
    id: "rift-hunters",
    artKey: "chronicle:hunters",
    title: "Three Rift Hunters · Strangers from the Tear",
    subtitle: "Faction Archive II · Stormflash, Crimson-Lotus & Runeblade",
    tag: "Rift Elites",
    faction: "Abyssal Rift · Independent Hunters",
    accent: "#c484ff",
    era: "Rift Intrusion Era",
    relatedIds: ["elite:thunder", "elite:lotus", "elite:knight", "chronicle:demon-scouts"],
    summary:
      "Three formidable rift-born duelists—Stormflash Assassin, Crimson-Lotus Archer, and Runeblade Knight—slip through fractures to hunt worthy blades.",
    fieldLeads:
      "Parry Stormflash's through-slash, reflect Crimson-Lotus's arrows, and mash Space/Shift or Parry to shatter Runeblade Knight's Void Chains.",
    lore: "They seek neither beads nor crowns—only a worthy resonance against their steel.",
    chronicle: [
      "Unlike the disciplined regiments of the Abyssal Outpost, these three wanderers stepped through minor cracks along the upper terraces on their own whim. Each embodies an extreme discipline: lightning draw, scorching archery, and chained greatsword execution.",
      "Defeating them yields generous Light Energy and serves as a proving ground before descending into the subterranean Abyssal Outland.",
    ],
    quote: {
      text: "If your parry rings true, the rift itself will step aside.",
      source: "Scorched Arrow-Shaft Note",
    },
  },
  {
    id: "prisms-and-beads",
    artKey: "chronicle:prisms",
    title: "Dewlight Prisms, Glass Beads & Bead Coins",
    subtitle: "Relic Archive · Currency of Light and Trade",
    tag: "Relics",
    faction: "Courtyard Mechanics · Frontier Trade",
    accent: "#88f0ff",
    era: "First Lantern Age → Present",
    relatedIds: ["skill:props", "landmark:morning-mist-town", "chronicle:old-gardener"],
    summary:
      "Dewlight Prisms chart safe paths through the mist, while Glass Beads gathered past the gate serve as both courtyard memory and Bead Coins in Morning Mist Town.",
    fieldLeads:
      "Collect Glass Beads inside the gardens to grow your permanent ledger while spending Bead Coins freely in Morning Mist Town shops.",
    lore: "A bead spent in the smithy never leaves your memory of the garden.",
    chronicle: [
      "The Old Gardener cut Dewlight Prisms from clear river quartz so travelers could tell where solid ledges lay beneath shifting mist. Beside them condense Glass Beads—droplets of crystallized morning dew that chime softly in a traveler's pouch.",
      "Outside the iron gate, Sivi merchants prize these beads as Bead Coins. Thanks to the dual-ledger pact of the frontier, spending Bead Coins at Blacksmith Ulf's forge or Innkeeper Bren's tavern never diminishes the permanent Glass Bead tally recorded in your journey journal.",
    ],
    quote: {
      text: "Glass Beads belong to the garden; Bead Coins belong to the road.",
      source: "Blacksmith Ulf",
    },
  },
  {
    id: "vines-and-winds",
    artKey: "chronicle:vines",
    title: "Obedient Vines & the Blossom-Wind Current",
    subtitle: "Mechanics Archive · Living Tools of the Terrace",
    tag: "Mechanics",
    faction: "Courtyard Flora",
    accent: "#7ef5b4",
    era: "Timeless",
    relatedIds: ["skill:bind", "skill:aerial", "garden:1", "garden:3"],
    summary:
      "Courtyard vines answer the lantern-blade's T-key call—binding foes, anchoring sliding glasshouse leaves, cleansing venom, and even yanking open rusted grates.",
    fieldLeads:
      "Use Vine Bind (T) to halt elites, lock Conservatory platforms, strip Mirror-Breaker's glass shields, or tear open the Manor basement grate in Morning Mist Town.",
    lore: "The garden remembers gentle hands and lends its tendrils to those who ask.",
    chronicle: [
      "Visitors from Sivi assume the vines clinging to Mount Rafael are mere weeds. Yet when addressed with Light Energy, they whip forward in emerald ribbons—snaring aggressive foes, stabilizing swaying conservatory decks, and ripping rusted iron bars apart.",
      "Paired with the shifting blossom-wind currents of Fern & Shallow Brook and Windchime Canopy, a nimble traveler can cross chasms without ever touching dry stone.",
    ],
    quote: {
      text: "A vine that binds a shadow can also cradle a trembling ledge.",
      source: "Overgrowth Waystone",
    },
  },
  {
    id: "dawn-chronology",
    artKey: "chronicle:timeline",
    title: "Brief Chronology of the Dewlight Era",
    subtitle: "Timeline Archive · From Frost-Slumber to Morning",
    tag: "Timeline",
    faction: "Cross-Realm Record",
    accent: "#ffd578",
    era: "200 Years Ago → Present",
    relatedIds: ["chronicle:dragon-realm-flame", "chronicle:sivi-frontier-town", "chronicle:elven-sky-gate"],
    summary:
      "A unified chronology linking the Old Gardener's terraces, Sivi's guardian fire-dragon, the 35-year Dragon Loss, the Abyssal rift, and the Wayfarer's awakening.",
    fieldLeads:
      "Cross-reference the border steles, Morning Mist Town archives, and Abyssal Outland logs to piece together the full timeline.",
    lore: "History does not move in straight lines here; it loops like mist around Mount Rafael.",
    chronicle: [
      "Two hundred years ago, a fire-dragon from the overseas Dragon Realm sheltered the Sivi Kingdom. Thirty-five years ago, that dragon vanished—prompting the Sivi Crown to look northward toward Mount Rafael and the rumored Star-Dragon Gate above the Celestial Realm.",
      "In the same decades, subterranean rifts tore open beneath Shattered Mirror Bridge, drawing Forge Lord Morga's Abyssal vanguard and forcing the Celestial High Court to enact the Seal Edict. Today, the Wayfarer steps across the rusted gate at the exact hinge of all three powers.",
    ],
    quote: {
      text: "Thirty-five autumns without flame, and still the bells wait for dawn.",
      source: "Sivi Frontier Almanac",
    },
  },
  {
    id: "demon-scouts",
    artKey: "chronicle:scouts",
    title: "Rift Swordsman Veil & Eclipse Saber Crowshade",
    subtitle: "Abyssal Dossier I · Twin Blades on the Mirror Bridge",
    tag: "Abyssal Scouts",
    faction: "Abyssal Outland · Vanguard",
    accent: "#a86eff",
    era: "Present Intrusion",
    relatedIds: ["elite:rift-sword", "elite:rift-saber", "garden:2", "chronicle:abyssal-vanguard"],
    summary:
      "A paired reconnaissance duo sent up from the Abyssal Outland onto Shattered Mirror Bridge—combining Veil's parrying straight-sword with Crowshade's crimson iai odachi.",
    fieldLeads:
      "Break Veil's guard stance with heavy cleaves or Parry, and watch the crimson flash before Crowshade's leaping iai slash.",
    lore: "Even outriders of the Abyss learn to respect a blade that refuses to flinch.",
    chronicle: [
      "Long before the subterranean gate beneath Shattered Mirror Bridge broke open, Veil and Crowshade slipped upward through hairline fissures to map the courtyard's defenses.",
      "Moon-Stag Serena delights in mocking their theatrical poses from above—though any traveler who underestimates their staggered combo rhythm quickly pays for it.",
    ],
    quote: {
      text: "Steel tests steel; the bridge remembers who stepped back first.",
      source: "Bridge Pillar Scratchings",
    },
  },
  {
    id: "witch-codex",
    artKey: "chronicle:witch",
    title: "Star-Abyss Grimoire & Shamu's Rigid Sequence",
    subtitle: "Abyssal Dossier II · Rift Witch Shamu",
    tag: "Abyssal Caster",
    faction: "Abyssal Outland · High Arcanist",
    accent: "#c084fc",
    era: "Present Intrusion",
    relatedIds: ["elite:rift-witch", "garden:3", "garden:4"],
    summary:
      "High-ranking rift arcanist Shamu hovers inside a hexagonal crystal barrier and casts in an unbreakable three-spell cycle: Fireball → Star-Abyss Bind → Explosion.",
    fieldLeads:
      "Shatter Shamu's hexagonal crystal shield with heavy strikes, skills, or reflected projectiles before her third-step Explosion finishes chanting.",
    lore: "Her grimoire forbids improvisation—which is both her greatest strength and her fatal flaw.",
    chronicle: [
      "Dispatched from the Abyssal Outland to disrupt the Conservatory and Windchime Canopy, Rift Witch Shamu relies on an Inherent Defense hex-barrier that deflects casual light slashes.",
      "Because her Star-Abyss Grimoire locks her into a strict three-stage liturgical order, a sharp-eyed Wayfarer can predict every chant and collapse her barrier mid-incantation.",
    ],
    quote: {
      text: "First flame, second chain, third ruin—never out of order.",
      source: "Torn Grimoire Margin",
    },
  },
  {
    id: "frost-automatons",
    artKey: "chronicle:frost",
    title: "The Frost-Slumber & Thermal Constructs",
    subtitle: "Relic Construct I · Frost-Slumber Warden",
    tag: "Ancient Construct",
    faction: "Old Gardener · Automaton",
    accent: "#7ee8ff",
    era: "Frost-Slumber Age",
    relatedIds: ["elite:frost-warden", "garden:1", "garden:3"],
    summary:
      "Heavy halberd automatons built by the Old Gardener to regulate conservatory temperatures; their frozen thermal cores now treat every warm intruder as a blight.",
    fieldLeads:
      "Avoid taking two Chill stacks (which trigger a 2.4s Freeze), and slash their summoned Glass Icicles back into their core to shatter their armor.",
    lore: "They still guard the thermostat of a winter that ended decades ago.",
    chronicle: [
      "During the harsh Frost-Slumber, the Old Gardener forged Frost-Slumber Wardens to keep delicate orchids from freezing—or overheating. When their regulator dials iced solid, their logic inverted.",
      "Today they patrol the brook and conservatory, summoning crystalline icicles that a clever Wayfarer can bat straight back into the Warden's chest.",
    ],
    quote: {
      text: "Hold the glass steady; let no fever touch the leaves.",
      source: "Stamped inside a Warden's Collar",
    },
  },
  {
    id: "windchime-canopy",
    artKey: "chronicle:chime",
    title: "Windchime Canopy & Acoustic Constructs",
    subtitle: "Relic Construct II · Chime Sylph",
    tag: "Ancient Construct",
    faction: "Old Gardener · Automaton",
    accent: "#8ef7cd",
    era: "First Lantern Age",
    relatedIds: ["elite:chime-sylph", "garden:4", "skill:aerial"],
    summary:
      "Winged acoustic constructs built to tune the high-altitude copper bells of Windchime Canopy—summoning resonant bells that double as midair pogo perches.",
    fieldLeads:
      "Bounce off Chime Sylph's floating resonance bells and ride the emerald updraft left behind after its gale dive.",
    lore: "Even in battle, every dive ends in a clear, ringing fifth.",
    chronicle: [
      "Where timber bridges sway above the clouds, Chime Sylphs once tuned wind currents so fragile glass chimes would never shatter in gales.",
      "Their graceful lances still cleave downward along harmonic arcs, leaving emerald updrafts that reward aerial mastery.",
    ],
    quote: {
      text: "Strike the bell midair, and the wind will answer underfoot.",
      source: "Canopy Tuning Note",
    },
  },
  {
    id: "prism-optics",
    artKey: "chronicle:optics",
    title: "Shattered Mirror Bridge & Optical Constructs",
    subtitle: "Relic Construct III · Prism Weaver",
    tag: "Ancient Construct",
    faction: "Old Gardener · Automaton",
    accent: "#ffe48a",
    era: "First Lantern Age",
    relatedIds: ["elite:prism-weaver", "garden:2", "skill:parry"],
    summary:
      "Optical constructs that once calibrated dawnlight across Shattered Mirror Bridge; flip their floating mirrors with your blade to bounce lethal beams back into their core.",
    fieldLeads:
      "Strike floating refraction mirrors to reverse the laser path (2 dmg single-mirror, 4 dmg twin-mirror), or execute a razor-timed Parry.",
    lore: "Light obeys whichever hand turns the glass last.",
    chronicle: [
      "Built to keep Shattered Mirror Bridge bathed in golden angles even on overcast mornings, Prism Weavers blink away whenever approached directly.",
      "Turning their own floating mirrors against them remains the cleanest tribute to the Old Gardener's optical craft.",
    ],
    quote: {
      text: "Never chase a reflection; turn the mirror instead.",
      source: "Bridge Optics Tablet",
    },
  },
  {
    id: "abyssal-vanguard",
    artKey: "chronicle:abyss",
    title: "Abyssal Outland & Forge Lord Morga's Stronghold",
    subtitle: "Outland Archive · Subterranean B1 & B2",
    tag: "Abyssal Outland",
    faction: "Abyssal Outland · Forge Garrison",
    accent: "#ff6848",
    era: "Present Siege",
    relatedIds: ["outland:b1", "outland:b2", "boss:morga", "bgm:d1", "bgm:d2", "bgm:db1"],
    summary:
      "Beneath Shattered Mirror Bridge lies a two-tier subterranean fortress—Abyssal Outpost (B1) and Abyssal Foundry (B2)—where Forge Lord Morga smelts stolen light into siege arms.",
    fieldLeads:
      "Descend the rift beneath Shattered Mirror Bridge, shatter Forgemaster prisms, and defeat Forge Lord Morga to earn the Abyssal Forge Seal.",
    lore: "Every hammer-blow below rattled the wine casks in Morning Mist Town.",
    chronicle: [
      "Driven by the Demon Lord's vanguard, Abyss-Iron Halberdiers, Light-Thief Arbalests, and Foundry Flail Juggernauts carved an iron bastion directly beneath Mount Rafael's roots. Corrupted prisms drain ambient dewlight to feed Morga's chained furnace.",
      "Silencing Forge Lord Morga seals the rift's roar, calms the Elven Sky-Gate's base tremor, and earns the Abyssal Forge Seal—an accomplishment noted by Blacksmith Ulf, the Sivi Garrison, and Moon-Stag Serena alike.",
    ],
    quote: {
      text: "Steal the morning's spark, and hammer it into chains.",
      source: "Foundry Anvil Rune",
    },
  },
  {
    id: "elven-sky-gate",
    artKey: "chronicle:sky-gate",
    title: "Elven Sky-Gate & the Halted Astrolabe Lift",
    subtitle: "Celestial Archive · Gateway to the Cloud Citadel",
    tag: "Sky-Gate",
    faction: "Celestial High Court",
    accent: "#aef6e2",
    era: "Seal Edict Era",
    relatedIds: ["landmark:elven-sky-gate", "chronicle:elven-sovereign", "chronicle:moon-princess-serena"],
    summary:
      "Rising above Windchime Canopy, the twin marble pylons and triple-ring Astrolabe Lift connect the gardens to the Celestial Elven Realm—currently locked under the Seal Edict.",
    fieldLeads:
      "Ride the vertical starlight updraft in Windchime Canopy to the summit platform (y=160) to trigger Moon-Stag Serena's cutscene and inspect the Astrolabe.",
    lore: "Four emerald-gold chains hold the lift still, waiting for the remaining tokens and a new decree.",
    chronicle: [
      "The Elven Sky-Gate was once a grand thoroughfare of silver banners and rising starlight. When subterranean rifts opened beneath Mount Rafael and mortal kingdoms began inquiring after the Star-Dragon Gate, the High Court locked the Astrolabe Lift.",
      "Even carrying Moon-Stag Serena's Moon Mirror and Elenoa's dueling mark wakes only a sympathetic shimmer in the socket—proving that the ascent into the Celestial Realm belongs to a chapter yet to dawn.",
    ],
    quote: {
      text: "When all tokens gather and the Edict lifts, the stars themselves will lower the stair.",
      source: "Astrolabe Plinth Engraving",
    },
  },
  {
    id: "origin-continent-sivi",
    artKey: "chronicle:sivi",
    title: "Origin Continent, Sivi Kingdom & Mount Rafael",
    subtitle: "World Archive I · Mortal Realm Beyond the Gate",
    tag: "Mortal Empire",
    faction: "Origin Continent · Sivi Kingdom",
    accent: "#e8b474",
    era: "Current Century",
    relatedIds: ["landmark:morning-mist-town", "chronicle:dragon-realm-flame", "chronicle:sivi-frontier-town"],
    summary:
      "Beyond the rusted gate stretches the Origin Continent—home to the northern Sivi Kingdom, whose autumn maple post road climbs right up to Mount Rafael's foot.",
    fieldLeads:
      "Push open the rusted iron gate at x=0 to step directly out into Sivi's northern frontier at Morning Mist Town.",
    lore: "One step westward trades emerald spring mist for crimson maple wind.",
    chronicle: [
      "To citizens of the Origin Continent, Mount Rafael is an enigmatic northern border peak veiled in year-round fog. The Sivi Kingdom established Morning Mist Town at its base to levy tariffs, monitor the rusted gate, and maintain the northern highroad.",
      "Farther west past Windwatch Cliff lies the Broken Sivi Post Road—guarded by an anonymous Mistveil Shadow hired under a causality-veiled pact from deep within the Origin Continent.",
    ],
    quote: {
      text: "Beyond the iron door lies a whole continent that has forgotten how to listen to dew.",
      source: "Northern Border Stele",
    },
  },
  {
    id: "dragon-realm-flame",
    artKey: "chronicle:dragon",
    title: "The Overseas Dragon Realm & the Fire-Dragon of Old",
    subtitle: "World Archive II · Thirty-Five Years Without Flame",
    tag: "Ancient Lore",
    faction: "Dragon Realm · Sivi Memory",
    accent: "#ff8c5a",
    era: "200 → 35 Years Ago",
    relatedIds: ["chronicle:origin-continent-sivi", "chronicle:sivi-heroes-dispatch", "chronicle:elven-sovereign"],
    summary:
      "Two centuries ago a fire-dragon from the overseas Dragon Realm sheltered Sivi; thirty-five years ago it vanished, driving Sivi's court to seek passage through the Star-Dragon Gate.",
    fieldLeads:
      "Uncover the Copy of the Lost-Dragon Royal Edict inside Archon Manor's basement vault and speak with Court Mage Vena.",
    lore: "A kingdom that once warmed itself by dragon-fire never truly gets used to northern winter.",
    chronicle: [
      "Old Sivi ballads sing of a great arcane fire-dragon that crossed the sea two hundred years ago and forged a protective pact with the realm. Its departure thirty-five years ago left the northern frontier vulnerable and restless.",
      "Rumors in the capital insist that the sole surviving passage to the Dragon Realm lies high inside the Celestial Elven Citadel—explaining why Sivi's royal dispatches, Vanguard scouts, and carriage envoys all converge upon sleepy Morning Mist Town.",
    ],
    quote: {
      text: "Thirty-five winters since the hearth-flame flew east; still the Crown counts the days.",
      source: "Copy of the Lost-Dragon Royal Edict",
    },
  },
  {
    id: "sivi-heroes-dispatch",
    artKey: "chronicle:vanguard",
    title: "The Sivi Royal Decree & the Vanguard Trio",
    subtitle: "Faction Archive III · Roland, Vena & Toby",
    tag: "Vanguard Trio",
    faction: "Sivi Kingdom · Royal Vanguard",
    accent: "#72b8f5",
    era: "Present Week",
    relatedIds: ["landmark:sivi-vanguard-duel", "landmark:morning-mist-town", "bgm:t2"],
    summary:
      "While Sivi's main royal host marches slowly down the highroad, three advance scouts—Vanguard Greatsword Roland, Court Mage Vena, and Young Scout Toby—slip into Morning Mist Town ahead of schedule.",
    fieldLeads:
      "Meet the trio in Morning Mist Tavern, watch them relocate to the Northern Stele and Windwatch Cliff as you progress, and fight beside them on the East Slope.",
    lore: "Three very different temperaments bound by one sealed royal dispatch.",
    chronicle: [
      "Captain Roland carries the honor of a seasoned greatsword duelist; Court Mage Vena carries royal funds and a sharp eye for Celestial aether; Young Scout Toby carries a weakness for northern dark rye stout and a knack for finding sewer shortcuts.",
      "Depending on whether you report honestly, conceal the truth, or misdirect them, their flags, wards, and dialogues shift across both sides of the iron gate.",
    ],
    quote: {
      text: "The main column is still eating road-dust; we're here to see if the gate is myth or iron.",
      source: "Vanguard Greatsword Roland",
    },
  },
  {
    id: "moon-princess-serena",
    artKey: "chronicle:serena",
    title: "Moon-Stag Serena & the Smuggled Moon Mirror",
    subtitle: "Character Archive · Second Princess of the Celestial Court",
    tag: "Royal Figure",
    faction: "Celestial High Court · Second Princess",
    accent: "#9ae4ff",
    era: "Present Era",
    relatedIds: ["landmark:elven-sky-gate", "bgm:m1", "chronicle:morning-star-etiquette"],
    summary:
      "Elenoa's mischievous younger sister projects a silver-blue Lunar-Stag avatar down to the Elven Sky-Gate, teasing the Wayfarer about every deed and tossing down a sealed Moon Mirror.",
    fieldLeads:
      "Climb to the Elven Sky-Gate summit platform (y=160) to meet Serena, then use her Moon Mirror in Morning Mist Town to scry hidden conversations.",
    lore: "She insists she isn't interested—while watching every single step you take.",
    chronicle: [
      "Bored to tears by Elenoa's strict enforcement of the Seal Edict, Moon-Stag Serena sneaks projections down to the Astrolabe Lift to roast whoever dares climb Windchime Canopy. Her Moon Mirror reflects everything touched by moonlight around Mount Rafael—from Glass Bead hoarding to East Slope skirmishes.",
      "Even more curiously, when Serena aims her royal Moon Mirror down the western post road, it shows nothing but causality-erased gray fog—leaving her grumbling about some Origin Continent heavyweight buying out a veil-pact (probably...?).",
    ],
    quote: {
      text: "Remember—nothing happened up here today! And don't you dare die halfway there, dummy!",
      source: "Moon-Stag Serena",
    },
  },
  {
    id: "sivi-frontier-town",
    artKey: "chronicle:town",
    title: "35th Year Without Dragons · Morning Mist Town",
    subtitle: "Frontier Archive · Four Shops, Four Paths, One Town",
    tag: "Frontier Town",
    faction: "Sivi Northern Frontier",
    accent: "#f4a460",
    era: "Present Autumn",
    relatedIds: ["landmark:morning-mist-town", "landmark:sivi-star-signet", "bgm:t1", "bgm:t3"],
    summary:
      "A five-district autumn post town layered across rooftops, interiors, and a four-exit drainage sewer—offering four open-ended ways to uncover Sivi's secrets with zero quest locks.",
    fieldLeads:
      "Explore all 6 zones (including the Sewer), ring the belfry bell, infiltrate or charm Archon Manor, and balance Renown between Honored Guest and Shadow Notorious.",
    lore: "Warm stew above, smuggling rafts below, and crimson maple leaves drifting between.",
    chronicle: [
      "From the East Outpost and Blacksmith Ulf's forge to Morning Mist Tavern, Archon Manor, and Windwatch Cliff, every building opens into playable multi-story cross-sections. Whether you earn Archon Valentin's Bell Repair Pass, bribe Toby with stout, scry from the belfry with the Moon Mirror, or smash open the street manhole, every route converges cleanly.",
      "Reaching Northern Star Laureate renown grants the Sivi Star Signet (+1 Max HP), street discounts, and free honey ale—while embracing Shadow Notorious unlocks Grayrat's best black-market rates.",
    ],
    quote: {
      text: "Keep steel sheathed in the lane, or the belfry bell will answer for you.",
      source: "Morning Mist Town Charter",
    },
  },
  {
    id: "sivi-wanted-chaos",
    artKey: "chronicle:wanted",
    title: "Curfew Bells, ★3 Lockdown & Windwatch Duels",
    subtitle: "Frontier Martial Law · Zero-Softlock Escapes",
    tag: "Martial Law",
    faction: "Sivi Garrison · Vanguard",
    accent: "#ff6b6b",
    era: "Present Autumn",
    relatedIds: ["landmark:sivi-vanguard-duel", "bgm:t4", "chronicle:sivi-heroes-dispatch"],
    summary:
      "Drawing steel in Morning Mist Town escalates from ★1 guard whistles to ★2 rooftop lockdowns and ★3 Roland & Vena pursuits with the East Watchtower Siege Ballista—all with zero-softlock resolutions.",
    fieldLeads:
      "Pay a ★1 fine, slip into the drainage sewer for 5 seconds, slam the iron gate shut at x=0, shatter/parry the Siege Ballista, or challenge Roland honorably on Windwatch Cliff.",
    lore: "Even a town under martial law leaves an escape hatch for a quick blade.",
    chronicle: [
      "Sivi's frontier etiquette is clear: double-click or hold attack to draw steel, and townsfolk scatter while shieldbearers brace. Escalating to ★3 brings Vanguard Greatsword Roland, Court Mage Vena, and the towering East Watchtower Siege Ballista into the street.",
      "Yet no matter how chaotic the clash becomes, progress is never lost—whether you repel Roland in the street, vanish down the sewer, slam the iron gate shut behind you, or accept an honorable bailout at the border.",
    ],
    quote: {
      text: "Ring the curfew bell if you must—just don't expect the iron gate to stay open behind them.",
      source: "Sewer Broker Grayrat",
    },
  },
];
