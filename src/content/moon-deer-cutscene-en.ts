import { activeSynergies } from "../boons.ts";
import type { DialogueMood, DialogueNode } from "../dialogue.ts";
import type { Save } from "../state.ts";
import type { PlayerDeedInsight } from "./moon-deer-cutscene.ts";

const SERENA_NAME_EN = "Moon-Stag Serena";
const SERENA_TITLE_EN = "Second Princess of the Celestial Court · Lunar-Stag Projection";

export function analyzePlayerDeedsEn(save: Partial<Save>): PlayerDeedInsight {
  const bestiary = save.bestiary ?? {};
  const cleared = save.clearedBosses ?? [];
  const boons = save.boons ?? [];
  const beads = save.beads ?? [];
  const lenses = save.lenses ?? [];
  const trials = save.trials ?? [];
  const stones = save.stones ?? [];
  const logs = save.logs ?? [];
  const grades = Object.values(save.bestGrades ?? {});
  const elapsed = save.elapsed ?? 0;

  const metElenora = (bestiary["boss:elf-princess"] ?? 0) > 0;
  const sealedMorga = save.outlandSeal === true;
  const enteredOutland =
    save.outlandVisited === true ||
    (bestiary["elite:abyss-halberdier"] ?? 0) > 0 ||
    (bestiary["elite:abyss-imp"] ?? 0) > 0 ||
    (bestiary["elite:abyss-arbalest"] ?? 0) > 0 ||
    (bestiary["elite:abyss-brute"] ?? 0) > 0 ||
    (bestiary["elite:abyss-forgemaster"] ?? 0) > 0;

  let featId: PlayerDeedInsight["featId"];
  let featMood: DialogueMood;
  let featText: string;

  if (metElenora && sealedMorga) {
    featId = "elenora-and-morga";
    featMood = "tsundere";
    featText =
      "...Wait a second?! Your sword-tassel carries my stiff-necked sister's starlight blade marks AND you silenced that ear-splitting subterranean foundry?! Sure, Elenoa obeys the border compact—she never brings down her royal Noble Regalia and holds back her Super-Tier Magic so she won't flatten the gardens—still, handling both Forge Lord Morga and a focused Elenoa? I'll be laughing about this all the way back to the High Court!";
  } else if (metElenora) {
    featId = "elenora";
    featMood = "tsundere";
    featText =
      "...Wait a second?! Why are my stiff-necked sister's starlight blade marks all over your tassel? You actually crossed swords with Elenoa and walked up here in one piece?! ...Oh, right—she's obsessed with the old compact, so she only carries a standard rapier down here, leaving her Noble Regalia in the citadel and never unleashing Super-Tier Magic lest she vaporize the canopy. Even so, besting her dual-cast spellblade is downright terrifying!";
  } else if (sealedMorga) {
    featId = "morga";
    featMood = "tsundere";
    featText =
      "...Huh? That obnoxious Abyssal hammering rattling beneath Shattered Mirror Bridge just stopped—don't tell me a soggy little lantern-bearer like you was the one who shut down Forge Lord Morga?!";
  } else if (enteredOutland) {
    featId = "outland-fled";
    featMood = "mocking";
    featText =
      "Heh... the Moon Mirror caught everything! You cracked open that pitch-black rift beneath Shattered Mirror Bridge, woke a whole nest of Abyssal vanguards—and then slipped up here for fresh air while Forge Lord Morga is still swinging his hammer?";
  } else if (cleared.includes("final")) {
    featId = "final-cleared";
    featMood = "tsundere";
    featText =
      "...Hold on?! You already toppled the Final-Bloom Guardian, woke the dawn itself, and only NOW remembered to climb my sky-gate? Treating the Celestial frontier like an after-dinner stroll, are we?!";
  } else if (
    (bestiary["elite:elf-shield"] ?? 0) > 0 ||
    (bestiary["elite:elf-archer"] ?? 0) > 0 ||
    (bestiary["elite:elf-chanter"] ?? 0) > 0 ||
    (bestiary["elite:elf-blade"] ?? 0) > 0
  ) {
    featId = "elf-legion";
    featMood = "mocking";
    featText =
      "Ha! What nerve—you knocked my sister's High Court sentries right off their perches in Windchime Canopy! If Elenoa sees her precious silver-shield patrol looking that scuffed, she'll crack her scabbard in half!";
  } else if ((bestiary["elite:rift-witch"] ?? 0) > 0) {
    featId = "rift-witch";
    featMood = "smug";
    featText =
      "Oh? You even knocked that loudmouthed crystal-shield fanatic, Rift Witch Shamu, straight out of midair? About time somebody deflated her ego!";
  } else if (
    (bestiary["elite:rift-sword"] ?? 0) > 0 ||
    (bestiary["elite:rift-saber"] ?? 0) > 0
  ) {
    featId = "rift-duo";
    featMood = "mocking";
    featText =
      "Hmm? There's dark-flame ash on your boots—so you're the one who shattered the stances of Rift Swordsman Veil and Eclipse Saber Crowshade on Shattered Mirror Bridge?";
  } else if (cleared.includes("mirror")) {
    featId = "mirror-boss";
    featMood = "smug";
    featText =
      "Fresh off smashing the Mirror-Breaker Guardian's twin glass shields, and already riding the updraft straight onto my astrolabe—blade still warm, is it?";
  } else if (
    (bestiary["elite:frost-warden"] ?? 0) > 0 ||
    (bestiary["elite:chime-sylph"] ?? 0) > 0 ||
    (bestiary["elite:prism-weaver"] ?? 0) > 0
  ) {
    featId = "ancient-automatons";
    featMood = "mocking";
    featText =
      "Good grief, not even the old gardener's antique courtyard automatons escaped you—you certainly don't hesitate to dismantle priceless heirlooms!";
  } else if (
    (bestiary["elite:thunder"] ?? 0) > 0 ||
    (bestiary["elite:lotus"] ?? 0) > 0 ||
    (bestiary["elite:knight"] ?? 0) > 0
  ) {
    featId = "rift-hunters";
    featMood = "smug";
    featText =
      "Oh? Even those arrogant rift-hunters stumbled against your little lantern-blade? Color me mildly impressed.";
  } else {
    featId = "sivi-default";
    featMood = "mocking";
    featText =
      "Don't tell me you're another dim-witted scout from that Sivi Kingdom down the mountain, sniffing around for dragon eggs? Honestly, I heard their royal heroes were still crawling down the highroad—how did an even shabbier one sneak in first?";
  }

  let habitId: PlayerDeedInsight["habitId"];
  let habitMood: DialogueMood;
  let habitText: string;

  const highTownActivity =
    save.town?.westAssassinDefeated === true ||
    (save.town?.westAssassinEncounters ?? 0) > 0 ||
    (!!save.town?.gateOpened &&
      ((save.town?.wantedPeak ?? 0) >= 2 ||
        save.town?.rolandDuelWon ||
        save.town?.captainRepelled ||
        save.town?.eastSlopeDefended ||
        save.town?.tobyDrunk ||
        (save.town?.stolenLoot?.length ?? 0) > 0 ||
        (save.town?.intelStance !== undefined && save.town.intelStance !== "none")));

  if (highTownActivity) {
    habitId = "town-wanderer";
    const chaos =
      (save.town?.wantedPeak ?? 0) >= 3 ||
      save.town?.captainRepelled === true ||
      save.town?.rolandDuelWon === true;
    habitMood = save.town?.westAssassinDefeated
      ? "tsundere"
      : (save.town?.westAssassinEncounters ?? 0) > 0
        ? "mocking"
        : chaos
          ? "smug"
          : "mocking";
    const slammedGate = (save.town?.gateSlams ?? 0) > 0;
    if (save.town?.westAssassinDefeated) {
      habitText =
        "...Wait a second?! When I aimed my royal Moon Mirror down the western post road past Mount Rafael, it showed nothing but causality-erased gray fog! (probably...?) Ahem—must be some cloaked heavyweight on the Origin Continent buying out a veil-pact... or someone too lazy to pave the road further west hiring a lunatic to block it! ...And you actually parried that maniac's entire twenty-slash barrage?!";
    } else if ((save.town?.westAssassinEncounters ?? 0) > 0) {
      habitText =
        "Pfft—my royal Moon Mirror saw nothing but causality-scrambled gray mist out west (probably...?), except a crystal-clear shot of some shadow-blade slicing you twenty times straight back to Windwatch Cliff! Must be a sweeper hired by some Origin Continent bigshot—serves you right for poking the mist's edge!";
    } else if (chaos && slammedGate) {
      habitText =
        "...Hold everything! You stirred up a full lockdown in Morning Mist Town, crossed swords with that greatsword Vanguard captain, and then slammed the rusted iron gate shut in their faces?! Oh, that is delicious—no wonder you caught my eye!";
    } else if (save.town?.eastSlopeDefended) {
      habitText =
        "Whoa! Not only did you stroll outside the gate unscathed, you actually teamed up with those three Sivi Vanguard knuckleheads to clear the East Slope rift-beasts? Even sharp-tongued Court Mage Vena looked impressed!";
    } else if (save.town?.tobyDrunk || (save.town?.stolenLoot?.length ?? 0) > 0) {
      habitText =
        "Tsk, tsk—getting a poor young scout drunk on dark rye stout for secrets AND pocketing the royal silver tea set upstairs at Archon Manor? You're an even bigger troublemaker than I am!";
    } else if (chaos) {
      habitText =
        "...Wait a minute! You turned Morning Mist Town upside down under curfew and actually traded blows in the street with that greatsword Vanguard captain?! Oh, you really are my kind of reckless fool!";
    } else {
      habitText =
        "My Moon Mirror caught every bit of it! Ringing the town bell, juggling court dispatches, leading the Archon and Vanguard by the nose—not bad at all, little schemer.";
    }
  } else if (beads.length >= 45) {
    habitId = "bead-squirrel";
    habitMood = "mocking";
    habitText =
      "And listen to your pockets clinking with every step—stuffed to bursting with Glass Beads! Are you here to challenge the Celestial Court, or are you a squirrel hoarding shiny trinkets for winter?";
  } else if (lenses.length >= 12) {
    habitId = "prism-perfectionist";
    habitMood = "smug";
    habitText =
      "Not to mention that obsessive streak... lighting every Dewlight Prism across every garden like daylight—you're practically channeling the late old gardener!";
  } else if (trials.filter((t) => t.startsWith("seal-")).length >= 2) {
    habitId = "wind-poet";
    habitMood = "mocking";
    habitText =
      "You even tucked away a tidy bundle of Wind-Whisper Seals... stopping to play with windchimes and glass blossoms while the world is upside down? How delightfully unbothered.";
  } else if (
    save.town?.gateOpened &&
    (save.town?.bellRung || (save.town?.talkedNpcs?.length ?? 0) >= 2)
  ) {
    habitId = "town-wanderer";
    habitMood = "mocking";
    habitText =
      "...Wait, why are crimson maple leaves stuck to your boots? Snuck out the rusted iron gate to ring bells and tavern-hop in Morning Mist Town while nobody was looking? You certainly know how to amuse yourself!";
  } else if (
    logs.some(
      (l) =>
        l.includes("拉法瑞尔山前残笺") ||
        l.includes("note.rafaerel") ||
        l.includes("Mount Rafael"),
    )
  ) {
    habitId = "rafaerel-note";
    habitMood = "smug";
    habitText =
      "Still got grass-dust from that faded note on Dewdrop Porch—so you already knew the Sivi heroes were eyeing the ancient gate, and you're playing innocent up here?";
  } else if (stones.length >= 2) {
    habitId = "stone-keeper";
    habitMood = "smug";
    habitText =
      "You even stopped to awaken the slumbering waystones along the path, dusting off the old gardener's lanterns... what an overly dutiful little traveler.";
  } else {
    habitId = "prism-skipper";
    habitMood = "mocking";
    habitText =
      "You barely bothered lighting a handful of Dewlight Prisms—just barreled straight up into Windchime Canopy without a backward glance. Is there nothing in your head besides climbing higher?";
  }

  let styleId: PlayerDeedInsight["styleId"];
  let styleMood: DialogueMood;
  let styleText: string;

  const sCount = grades.filter((g) => g === "S").length;
  const bCount = grades.filter((g) => g === "B").length;

  if (save.difficulty === "challenge") {
    styleId = "challenge-masochist";
    styleMood = "mocking";
    styleText =
      "Best of all—with a gentle breeze path wide open, you deliberately dialed the realm to its fiercest storm! A true blade-addict hunting for punishment, aren't you?";
  } else if (boons.length >= 4 || activeSynergies(boons).length >= 1) {
    styleId = "boon-lantern-tree";
    styleMood = "mocking";
    styleText =
      "And look at all those stacked Dewlight Blessings and glowing synergies jingling off you—you're lit up like a festival lantern-tree! Trying to make sure every sky-sentry spots you from a league away?";
  } else if (sCount >= 2) {
    styleId = "sharp-duelist";
    styleMood = "tsundere";
    styleText =
      "...Hmph. Not that I'm praising you or anything, but the way you sliced through those vine arenas without a speck of dust on your hem was annoyingly crisp. No wonder you've got such a prickly streak!";
  } else if (bCount >= 2 && sCount === 0) {
    styleId = "scrappy-survivor";
    styleMood = "mocking";
    styleText =
      "Pfft... took quite a few thumps down in those vine gauntlets, didn't you? Your cloak hem is shredded by brambles, yet you still gritted your teeth and climbed all the way up here!";
  } else if (elapsed >= 22 * 60_000) {
    styleId = "leisure-stroller";
    styleMood = "smug";
    styleText =
      "Ever since pushing past Mount Rafael's gate, you've been meandering at your own sweet pace—treating the six gardens like a sunny backyard picnic, huh?";
  } else if (elapsed > 0 && elapsed <= 7 * 60_000 && cleared.length >= 2) {
    styleId = "hasty-runner";
    styleMood = "smug";
    styleText =
      "Blazing straight from the porch to Windchime Canopy without catching a breath—in such a hurry, is somebody waiting for you above the clouds?";
  } else {
    styleId = "bare-handed";
    styleMood = "mocking";
    styleText =
      "Barely a single Dewlight Blessing to your name, yet you march right up to a royal astrolabe with a plain blade... Are you monumentally arrogant, or just blissfully clueless?";
  }

  return {
    featId,
    featMood,
    featText,
    habitId,
    habitMood,
    habitText,
    styleId,
    styleMood,
    styleText,
  };
}

export function buildMoonDeerScriptEn(save: Partial<Save>): DialogueNode[] {
  const insight = analyzePlayerDeedsEn(save);

  return [
    {
      id: "complain-1",
      speaker: SERENA_NAME_EN,
      title: SERENA_TITLE_EN,
      mood: "annoyed",
      cue: "bind",
      text: "Tch—finally somebody stepped onto this dusty terrace! My stiff-necked sister Elenoa recites the Celestial Seal Edict day and night, locking the whole astrolabe like an iron coffin so I can't even sneak down to listen to the windchimes!",
      nextId: "complain-2",
    },
    {
      id: "complain-2",
      speaker: SERENA_NAME_EN,
      title: SERENA_TITLE_EN,
      mood: "annoyed",
      cue: "complain",
      text: "Always patrolling with that Morningstar blade of hers, wearing a marble-statue scowl about 'royal dignity'... The entire High Court is practically growing mold!",
      nextId: "mock-1",
    },
    {
      id: "mock-1",
      speaker: SERENA_NAME_EN,
      title: SERENA_TITLE_EN,
      mood: "smug",
      cue: "mock",
      text: "...Hey, you down there—pinned like a wooden post by one lunar ring and didn't even dodge! Splashed in dew-mud, waving a little lantern-blade, riding our royal starlight updraft like you own the sky—",
      nextId: "mirror-scan",
    },
    {
      id: "mirror-scan",
      speaker: SERENA_NAME_EN,
      title: SERENA_TITLE_EN,
      mood: "smug",
      cue: "mirror-scan",
      text: "Oh, wipe that skeptical glare off your face! Wherever moonlight and breeze touch Mount Rafael, every little stunt you pulled down below shines clear as glass in my Moon Mirror!",
      nextId: "deed-feat",
    },
    {
      id: "deed-feat",
      speaker: SERENA_NAME_EN,
      title: SERENA_TITLE_EN,
      mood: insight.featMood,
      cue: "interest",
      text: insight.featText,
      nextId: "deed-habit",
    },
    {
      id: "deed-habit",
      speaker: SERENA_NAME_EN,
      title: SERENA_TITLE_EN,
      mood: insight.habitMood,
      cue: "mock",
      text: insight.habitText,
      nextId: "deed-style",
    },
    {
      id: "deed-style",
      speaker: SERENA_NAME_EN,
      title: SERENA_TITLE_EN,
      mood: insight.styleMood,
      cue: "mock",
      text: insight.styleText,
      choices: [
        {
          id: "choice-glare",
          label: "(Grip your lantern-blade and meet the Moon-Stag's gaze)",
          hint: "Silent defiance",
          nextId: "reply-glare",
        },
        {
          id: "choice-point",
          label: "(Lift your chin and point toward the sealed gate overhead)",
          hint: "Signal ascent",
          nextId: "reply-point",
        },
      ],
    },
    {
      id: "reply-glare",
      speaker: SERENA_NAME_EN,
      title: SERENA_TITLE_EN,
      mood: "smug",
      cue: "mock",
      text: "Heh... bound tight in my silver lunar ring and you STILL dare glare back like that? Plenty of spine, I'll give you that!",
      nextId: "tsundere-flip",
    },
    {
      id: "reply-point",
      speaker: SERENA_NAME_EN,
      title: SERENA_TITLE_EN,
      mood: "smug",
      cue: "interest",
      text: "Oh? Aiming for the royal citadel gate above the clouds, are we? Hmph—at least this stray wanderer has decent taste!",
      nextId: "tsundere-flip",
    },
    {
      id: "tsundere-flip",
      speaker: SERENA_NAME_EN,
      title: SERENA_TITLE_EN,
      mood: "tsundere",
      cue: "interest",
      text: "...Tch, boring. Let's get one thing straight—it's NOT like I've taken a shine to you! It's just rare to meet an oddball carrying the old gardener's glow instead of those greasy mortal envoys. Leaving you ignored would be a crime against entertainment.",
      nextId: "invite-mirror",
    },
    {
      id: "invite-mirror",
      speaker: SERENA_NAME_EN,
      title: SERENA_TITLE_EN,
      mood: "tsundere",
      cue: "bestow-mirror",
      text: "Listen up: if you actually survive long enough to pry open this stuffy sky-gate, come up to the Celestial Court and keep me entertained. Catch—and don't smudge it!",
      nextId: "mirror-warning",
    },
    {
      id: "mirror-warning",
      speaker: SERENA_NAME_EN,
      title: SERENA_TITLE_EN,
      mood: "smug",
      cue: "mock",
      text: "That Moon Mirror shard is one of the tokens to reopen the sky-road—sure, you're still missing the rest and the lift is sealed, so you can't use it on the dial yet! Still, lose it and I'll freeze you into a windchime!",
      nextId: "sister-panic",
    },
    {
      id: "sister-panic",
      speaker: SERENA_NAME_EN,
      title: SERENA_TITLE_EN,
      mood: "panicked",
      cue: "sister-warn",
      text: "—Uh-oh!! Wait, I feel Elenoa's starlight sweeping this way! If she catches me projecting below the gate AND tossing out a royal Moon Mirror, she'll make me copy the Seal Edict a hundred times!",
      nextId: "vanish-line",
    },
    {
      id: "vanish-line",
      speaker: SERENA_NAME_EN,
      title: SERENA_TITLE_EN,
      mood: "panicked",
      cue: "vanish",
      text: "Remember—nothing happened up here today! I'm out—and don't you dare die halfway there, dummy!",
      nextId: null,
    },
  ];
}
