import type {
  CollectibleCard,
  ChestTier,
  ChestTierConfig,
  DrawnCard,
} from "../types/treasure";

/**
 * Required number of cards to unlock any cosmetic or pet
 */
export const REQUIRED_CARDS_PER_UNLOCK = 4;

/**
 * 3 Chest Tier Configurations
 */
export const CHEST_CONFIGS: Record<ChestTier, ChestTierConfig> = {
  wooden: {
    tier: "wooden",
    name: "Wooden Treasure Bag",
    subtitle: "Explorer Bag",
    description: "Handcrafted timber chest with forged brass bindings. Grants 1 User Skin Card and 1 Pet Card.",
    skinCardsCount: 1,
    petCardsCount: 1,
    totalCards: 2,
    accentColor: "#d97706", // Amber / Warm Wood
    bgGlowColor: "rgba(217, 119, 6, 0.25)",
  },
  iron: {
    tier: "iron",
    name: "Iron Treasure Bag",
    subtitle: "Adventurer Bag",
    description: "Reinforced steel chest infused with cyan mana runes. Grants 2 User Skin Cards and 2 Pet Cards.",
    skinCardsCount: 2,
    petCardsCount: 2,
    totalCards: 4,
    accentColor: "#06b6d4", // Cyan / Electric Steel
    bgGlowColor: "rgba(6, 182, 212, 0.25)",
  },
  gold: {
    tier: "gold",
    name: "Gold Treasure Bag",
    subtitle: "Champion Bag",
    description: "Ornate 24k gold reliquary embedded with celestial gems. Grants 3 User Skin Cards and 3 Pet Cards.",
    skinCardsCount: 3,
    petCardsCount: 3,
    totalCards: 6,
    accentColor: "#eab308", // Golden Yellow
    bgGlowColor: "rgba(234, 179, 8, 0.35)",
  },
};

/**
 * 5 Collectible Pet Cards
 */
export const PET_CARDS: CollectibleCard[] = [
  {
    id: "pet_dragon",
    name: "Shenron Dragon Card",
    category: "pet",
    targetValue: "dragon",
    requiredCount: REQUIRED_CARDS_PER_UNLOCK,
    description: "An ancient serpentine dragon summoned through unwavering discipline. Grants soaring vitality and celestial aura.",
    perkSummary: "+30% All XP & 7 Dragon Balls Aura",
    colorAccent: "#f59e0b",
    petSpeciesPreview: "dragon",
  },
  {
    id: "pet_owl",
    name: "Astral Owl Card",
    category: "pet",
    targetValue: "owl",
    requiredCount: REQUIRED_CARDS_PER_UNLOCK,
    description: "A wise cosmic owl that absorbs starlight wisdom during deep reflection sessions and evening learning.",
    perkSummary: "+25% Learnings XP & Night Focus Boost",
    colorAccent: "#f59e0b",
    petSpeciesPreview: "owl",
  },
  {
    id: "pet_kitty",
    name: "Cyber Kitty Card",
    category: "pet",
    targetValue: "kitty",
    requiredCount: REQUIRED_CARDS_PER_UNLOCK,
    description: "A sharp, cybernetic feline companion obsessed with daily routines and streak protection.",
    perkSummary: "+20% Habit Streak Defense & Treat Bonus",
    colorAccent: "#f59e0b",
    petSpeciesPreview: "kitty",
  },
  {
    id: "pet_shiba",
    name: "Pixel Shiba Card",
    category: "pet",
    targetValue: "shiba",
    requiredCount: REQUIRED_CARDS_PER_UNLOCK,
    description: "A cheerful, resolute pup whose boundless loyalty elevates your daily mood and check-in gifts.",
    perkSummary: "+10% Bond Gains & Daily Check-in Gifts",
    colorAccent: "#f59e0b",
    petSpeciesPreview: "shiba",
  },
  {
    id: "pet_fox",
    name: "Kitsune Fox Card",
    category: "pet",
    targetValue: "fox",
    requiredCount: REQUIRED_CARDS_PER_UNLOCK,
    description: "A nimble flame-tailed fox that thrives on task momentum and swift daily execution.",
    perkSummary: "+15% Active Task XP & Momentum Boosts",
    colorAccent: "#f59e0b",
    petSpeciesPreview: "fox",
  },
];

/**
 * 27 Collectible User Skin Cards (Cosmetics)
 */
export const USER_SKIN_CARDS: CollectibleCard[] = [
  // --- Auras & Accessories ---
  {
    id: "skin_aura_sparkles",
    name: "Astral Sparkles Aura",
    category: "skin",
    slot: "aura",
    targetValue: "sparkles",
    requiredCount: REQUIRED_CARDS_PER_UNLOCK,
    description: "Cosmic starlight particles swirling gracefully around your avatar.",
    perkSummary: "Permanent Starlight Aura Visual Effect",
    colorAccent: "#06b6d4",
    avatarPreviewConfig: { aura: "sparkles" },
  },
  {
    id: "skin_accessory_blush",
    name: "Rosy Anime Blush",
    category: "skin",
    slot: "accessory",
    targetValue: "blush",
    requiredCount: REQUIRED_CARDS_PER_UNLOCK,
    description: "Delicate peach blush pixels adding warmth to your expressions.",
    colorAccent: "#06b6d4",
    avatarPreviewConfig: { accessory: "blush" },
  },
  {
    id: "skin_accessory_earring",
    name: "Cyber Gold Earring",
    category: "skin",
    slot: "accessory",
    targetValue: "earring",
    requiredCount: REQUIRED_CARDS_PER_UNLOCK,
    description: "Polished metallic gold stud for stylish edge.",
    colorAccent: "#06b6d4",
    avatarPreviewConfig: { accessory: "earring" },
  },
  {
    id: "skin_accessory_freckles",
    name: "Sunlit Freckles",
    category: "skin",
    slot: "accessory",
    targetValue: "freckles",
    requiredCount: REQUIRED_CARDS_PER_UNLOCK,
    description: "Charming sun-kissed freckle pixels across both cheeks.",
    colorAccent: "#06b6d4",
    avatarPreviewConfig: { accessory: "freckles" },
  },

  // --- Glasses & Cyber Visors ---
  {
    id: "skin_glasses_vrVisor",
    name: "Holo-Matrix VR Visor",
    category: "skin",
    slot: "glasses",
    targetValue: "vrVisor",
    requiredCount: REQUIRED_CARDS_PER_UNLOCK,
    description: "High-tech cyberspace headset with glowing cyan neon HUD telemetry.",
    colorAccent: "#06b6d4",
    avatarPreviewConfig: { glasses: "vrVisor", glassesColor: "neonCyan" },
  },
  {
    id: "skin_glasses_retroRound",
    name: "Steampunk Round Specs",
    category: "skin",
    slot: "glasses",
    targetValue: "retroRound",
    requiredCount: REQUIRED_CARDS_PER_UNLOCK,
    description: "Vintage gold-rimmed circular spectacles favored by scholars and inventors.",
    colorAccent: "#06b6d4",
    avatarPreviewConfig: { glasses: "retroRound", glassesColor: "gold" },
  },
  {
    id: "skin_glasses_pixelShades",
    name: "Thug 8-Bit Pixel Shades",
    category: "skin",
    slot: "glasses",
    targetValue: "pixelShades",
    requiredCount: REQUIRED_CARDS_PER_UNLOCK,
    description: "Iconic dark sunglasses with sharp pixel staircases.",
    colorAccent: "#06b6d4",
    avatarPreviewConfig: { glasses: "pixelShades", glassesColor: "black" },
  },

  // --- Headwear ---
  {
    id: "skin_headwear_headphones",
    name: "DJ Studio Beats Headphones",
    category: "skin",
    slot: "headwear",
    targetValue: "headphones",
    requiredCount: REQUIRED_CARDS_PER_UNLOCK,
    description: "Over-ear hi-fi studio cans with glowing bass earcups.",
    colorAccent: "#06b6d4",
    avatarPreviewConfig: { headwear: "headphones", headwearColor: "emerald" },
  },
  {
    id: "skin_headwear_bandana",
    name: "Shinobi Forehead Bandana",
    category: "skin",
    slot: "headwear",
    targetValue: "bandana",
    requiredCount: REQUIRED_CARDS_PER_UNLOCK,
    description: "A battle-ready crimson ninja headband tied tight.",
    colorAccent: "#06b6d4",
    avatarPreviewConfig: { headwear: "bandana", headwearColor: "red" },
  },
  {
    id: "skin_headwear_beanie",
    name: "Slouchy Urban Beanie",
    category: "skin",
    slot: "headwear",
    targetValue: "beanie",
    requiredCount: REQUIRED_CARDS_PER_UNLOCK,
    description: "Cozy knit beanie for comfortable chill late-night coding sessions.",
    colorAccent: "#06b6d4",
    avatarPreviewConfig: { headwear: "beanie", headwearColor: "blue" },
  },
  {
    id: "skin_headwear_trainerCap",
    name: "Championship Trainer Cap",
    category: "skin",
    slot: "headwear",
    targetValue: "trainerCap",
    requiredCount: REQUIRED_CARDS_PER_UNLOCK,
    description: "The iconic forward-facing cap of seasoned champion trainers.",
    colorAccent: "#06b6d4",
    avatarPreviewConfig: { headwear: "trainerCap", headwearColor: "red" },
  },

  // --- Hair Styles ---
  {
    id: "skin_hair_spiky",
    name: "Cyber Spiky Hair",
    category: "skin",
    slot: "hairStyle",
    targetValue: "spiky",
    requiredCount: REQUIRED_CARDS_PER_UNLOCK,
    description: "Dynamic gravity-defying spiky anime tufts.",
    colorAccent: "#06b6d4",
    avatarPreviewConfig: { hairStyle: "spiky" },
  },
  {
    id: "skin_hair_messy",
    name: "Windblown Anime Messy Hair",
    category: "skin",
    slot: "hairStyle",
    targetValue: "messy",
    requiredCount: REQUIRED_CARDS_PER_UNLOCK,
    description: "Effortlessly stylish voluminous windswept locks.",
    colorAccent: "#06b6d4",
    avatarPreviewConfig: { hairStyle: "messy" },
  },
  {
    id: "skin_hair_sidePart",
    name: "Executive Side Part Hair",
    category: "skin",
    slot: "hairStyle",
    targetValue: "sidePart",
    requiredCount: REQUIRED_CARDS_PER_UNLOCK,
    description: "Crisply combed side parted aesthetic for clean focus.",
    colorAccent: "#06b6d4",
    avatarPreviewConfig: { hairStyle: "sidePart" },
  },
  {
    id: "skin_hair_curly",
    name: "Retro Afro Curls",
    category: "skin",
    slot: "hairStyle",
    targetValue: "curly",
    requiredCount: REQUIRED_CARDS_PER_UNLOCK,
    description: "Thick textured pixel ringlets bursting with personality.",
    colorAccent: "#06b6d4",
    avatarPreviewConfig: { hairStyle: "curly" },
  },
  {
    id: "skin_hair_buzz",
    name: "Tactical Buzz Cut",
    category: "skin",
    slot: "hairStyle",
    targetValue: "buzz",
    requiredCount: REQUIRED_CARDS_PER_UNLOCK,
    description: "Minimalist cropped buzz cut for sharp discipline.",
    colorAccent: "#06b6d4",
    avatarPreviewConfig: { hairStyle: "buzz" },
  },

  // --- Hair Colors ---
  {
    id: "skin_haircolor_silver",
    name: "Platinum Silver Dye",
    category: "skin",
    slot: "hairColor",
    targetValue: "silver",
    requiredCount: REQUIRED_CARDS_PER_UNLOCK,
    description: "Shimmering metallic platinum silver locks with divine glint.",
    colorAccent: "#06b6d4",
    avatarPreviewConfig: { hairColor: "silver" },
  },
  {
    id: "skin_haircolor_fireRed",
    name: "Crimson Fire Dye",
    category: "skin",
    slot: "hairColor",
    targetValue: "fireRed",
    requiredCount: REQUIRED_CARDS_PER_UNLOCK,
    description: "Intense blazing ruby dye radiating passionate fire energy.",
    colorAccent: "#06b6d4",
    avatarPreviewConfig: { hairColor: "fireRed" },
  },
  {
    id: "skin_haircolor_emerald",
    name: "Emerald Matrix Dye",
    category: "skin",
    slot: "hairColor",
    targetValue: "emerald",
    requiredCount: REQUIRED_CARDS_PER_UNLOCK,
    description: "Vivid neon green matrix pigment.",
    colorAccent: "#06b6d4",
    avatarPreviewConfig: { hairColor: "emerald" },
  },
  {
    id: "skin_haircolor_golden",
    name: "Electric Gold Dye",
    category: "skin",
    slot: "hairColor",
    targetValue: "golden",
    requiredCount: REQUIRED_CARDS_PER_UNLOCK,
    description: "Super Saiyan energized radiant gold dye.",
    colorAccent: "#06b6d4",
    avatarPreviewConfig: { hairColor: "golden" },
  },
  {
    id: "skin_haircolor_black",
    name: "Obsidian Black Dye",
    category: "skin",
    slot: "hairColor",
    targetValue: "black",
    requiredCount: REQUIRED_CARDS_PER_UNLOCK,
    description: "Deep midnight obsidian black hair dye.",
    colorAccent: "#06b6d4",
    avatarPreviewConfig: { hairColor: "black" },
  },

  // --- Eyes & Expressions ---
  {
    id: "skin_eyes_wink",
    name: "Playful Starlight Wink",
    category: "skin",
    slot: "eyes",
    targetValue: "wink",
    requiredCount: REQUIRED_CARDS_PER_UNLOCK,
    description: "A charismatic one-eye wink with subtle eye sparkle.",
    colorAccent: "#06b6d4",
    avatarPreviewConfig: { eyes: "wink" },
  },
  {
    id: "skin_eyes_focused",
    name: "Deep Focus Eyes",
    category: "skin",
    slot: "eyes",
    targetValue: "focused",
    requiredCount: REQUIRED_CARDS_PER_UNLOCK,
    description: "Laser-focused piercing gaze for deep work flow states.",
    colorAccent: "#06b6d4",
    avatarPreviewConfig: { eyes: "focused" },
  },
  {
    id: "skin_eyes_cool",
    name: "Lidded Chill Eyes",
    category: "skin",
    slot: "eyes",
    targetValue: "cool",
    requiredCount: REQUIRED_CARDS_PER_UNLOCK,
    description: "Calm, composed half-lidded gaze unbothered by distractions.",
    colorAccent: "#06b6d4",
    avatarPreviewConfig: { eyes: "cool" },
  },

  // --- Eye Colors ---
  {
    id: "skin_eyecolor_crimson",
    name: "Ruby Crimson Iris",
    category: "skin",
    slot: "eyeColor",
    targetValue: "crimson",
    requiredCount: REQUIRED_CARDS_PER_UNLOCK,
    description: "Mystical ruby red irises that gleam like dragon eyes.",
    colorAccent: "#06b6d4",
    avatarPreviewConfig: { eyeColor: "crimson" },
  },
  {
    id: "skin_eyecolor_emerald",
    name: "Jade Emerald Iris",
    category: "skin",
    slot: "eyeColor",
    targetValue: "emerald",
    requiredCount: REQUIRED_CARDS_PER_UNLOCK,
    description: "Luminous emerald green eyes shining with vital wisdom.",
    colorAccent: "#06b6d4",
    avatarPreviewConfig: { eyeColor: "emerald" },
  },
  {
    id: "skin_eyecolor_amber",
    name: "Dragon Amber Iris",
    category: "skin",
    slot: "eyeColor",
    targetValue: "amber",
    requiredCount: REQUIRED_CARDS_PER_UNLOCK,
    description: "Warm golden honey irises with intense clarity.",
    colorAccent: "#06b6d4",
    avatarPreviewConfig: { eyeColor: "amber" },
  },

  // --- Facial Hair ---
  {
    id: "skin_facialhair_beard",
    name: "Grand Sage Beard",
    category: "skin",
    slot: "facialHair",
    targetValue: "beard",
    requiredCount: REQUIRED_CARDS_PER_UNLOCK,
    description: "A distinguished full beard symbolizing years of mastery.",
    colorAccent: "#06b6d4",
    avatarPreviewConfig: { facialHair: "beard" },
  },
  {
    id: "skin_facialhair_mustache",
    name: "Vintage Gentleman Stache",
    category: "skin",
    slot: "facialHair",
    targetValue: "mustache",
    requiredCount: REQUIRED_CARDS_PER_UNLOCK,
    description: "A crisp retro mustache groomed with precision.",
    colorAccent: "#06b6d4",
    avatarPreviewConfig: { facialHair: "mustache" },
  },

  // --- Skin Tone & Backdrops ---
  {
    id: "skin_skintone_paleGhost",
    name: "Mystic Slate Spirit Tone",
    category: "skin",
    slot: "skinTone",
    targetValue: "paleGhost",
    requiredCount: REQUIRED_CARDS_PER_UNLOCK,
    description: "Ethereal mystical slate-silver skin tone of astral travellers.",
    colorAccent: "#06b6d4",
    avatarPreviewConfig: { skinTone: "paleGhost" },
  },
  {
    id: "skin_bg_purple",
    name: "Royal Nebula Cosmic Backdrop",
    category: "skin",
    slot: "background",
    targetValue: "purple",
    requiredCount: REQUIRED_CARDS_PER_UNLOCK,
    description: "Deep violet cosmic interstellar nebula badge background.",
    colorAccent: "#06b6d4",
    avatarPreviewConfig: { background: "purple", bgColor: "#581c87" },
  },
  {
    id: "skin_bg_sunset",
    name: "Cyberpunk Sunset Backdrop",
    category: "skin",
    slot: "background",
    targetValue: "sunset",
    requiredCount: REQUIRED_CARDS_PER_UNLOCK,
    description: "Vibrant neon orange sunset horizon background.",
    colorAccent: "#06b6d4",
    avatarPreviewConfig: { background: "sunset", bgColor: "#7c2d12" },
  },
];

/**
 * Master catalog map indexed by card ID
 */
export const MASTER_CARD_CATALOG: Record<string, CollectibleCard> = [
  ...PET_CARDS,
  ...USER_SKIN_CARDS,
].reduce(
  (acc, card) => {
    acc[card.id] = card;
    return acc;
  },
  {} as Record<string, CollectibleCard>
);

export const ALL_COLLECTIBLE_CARDS: CollectibleCard[] = [
  ...PET_CARDS,
  ...USER_SKIN_CARDS,
];

/**
 * Random draw from card pool
 */
function rollRandomCard(cardPool: CollectibleCard[]): CollectibleCard {
  const index = Math.floor(Math.random() * cardPool.length);
  return cardPool[index] || cardPool[0];
}

/**
 * Generate exact loot drops for a given chest tier
 * 🪵 Wooden: 1 User Skin Card + 1 Pet Card (Total 2)
 * ⛓️ Iron: 2 User Skin Cards + 2 Pet Cards (Total 4)
 * 👑 Gold: 3 User Skin Cards + 3 Pet Cards (Total 6)
 */
export function generateChestLoot(
  tier: ChestTier,
  currentCardCounts: Record<string, number>
): {
  skinDrawn: DrawnCard[];
  petDrawn: DrawnCard[];
  allDrawn: DrawnCard[];
} {
  const config = CHEST_CONFIGS[tier];
  const simCounts = { ...currentCardCounts };

  const processCardDraw = (card: CollectibleCard): DrawnCard => {
    const prev = simCounts[card.id] || 0;
    const next = prev + 1;
    simCounts[card.id] = next;
    const isNewUnlock = prev < REQUIRED_CARDS_PER_UNLOCK && next >= REQUIRED_CARDS_PER_UNLOCK;

    return {
      card,
      isNewUnlock,
      previousCount: prev,
      newCount: next,
    };
  };

  const skinDrawn: DrawnCard[] = [];
  for (let i = 0; i < config.skinCardsCount; i++) {
    const pickedCard = rollRandomCard(USER_SKIN_CARDS);
    skinDrawn.push(processCardDraw(pickedCard));
  }

  const petDrawn: DrawnCard[] = [];
  for (let i = 0; i < config.petCardsCount; i++) {
    const pickedCard = rollRandomCard(PET_CARDS);
    petDrawn.push(processCardDraw(pickedCard));
  }

  // Interleave cards: skin, pet, skin, pet...
  const allDrawn: DrawnCard[] = [];
  const maxPairs = Math.max(skinDrawn.length, petDrawn.length);
  for (let i = 0; i < maxPairs; i++) {
    if (skinDrawn[i]) allDrawn.push(skinDrawn[i]);
    if (petDrawn[i]) allDrawn.push(petDrawn[i]);
  }

  return {
    skinDrawn,
    petDrawn,
    allDrawn,
  };
}
