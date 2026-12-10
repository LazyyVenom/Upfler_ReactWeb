export type SkinTone =
  | "peach"
  | "light"
  | "tan"
  | "warmBrown"
  | "deepBronze";

export type HeadShape = "classic" | "round" | "square";

export type HairStyle =
  | "trainer"
  | "spiky"
  | "messy"
  | "sidePart"
  | "curly"
  | "buzz"
  | "long"
  | "ponytail"
  | "bun"
  | "bob"
  | "braids"
  | "wavy";

export type HairColor =
  | "brown"
  | "black"
  | "golden"
  | "fireRed"
  | "emerald"
  | "silver";

export type EyeExpression =
  | "trainer"
  | "focused"
  | "happy"
  | "cool"
  | "wink"
  | "lashes";

export type EyeColor =
  | "dark"
  | "darkBrown"
  | "oceanBlue"
  | "amber"
  | "emerald"
  | "crimson";

export type EyebrowStyle = "neutral" | "intense" | "raised" | "soft";

export type MouthExpression =
  | "smile"
  | "smirk"
  | "grin"
  | "neutral"
  | "lipstick";

export type FacialHair = "none" | "shaved" | "mustache" | "beard" | "stubble" | "lightBeard";

export type Headwear =
  | "none"
  | "trainerCap"
  | "beanie"
  | "headphones"
  | "bandana"
  | "bow"
  | "flowerClip";

export type HeadwearColor =
  | "red"
  | "blue"
  | "black"
  | "white"
  | "gold";

export type Glasses =
  | "none"
  | "pixelShades"
  | "retroRound"
  | "vrVisor";

export type GlassesColor = "black" | "gold" | "neon" | "silver";

export type FaceAccessory =
  | "none"
  | "blush"
  | "earring";

type AvatarDisplayMode = "standalone" | "framed";

export type BackgroundPattern =
  | "none"
  | "emerald"
  | "ocean"
  | "sunset"
  | "purple"
  | "dark"
  | "slate";

export type AuraEffect = "none" | "sparkles";

export type ShirtColor =
  | "navy"
  | "crimson"
  | "charcoal"
  | "emerald"
  | "purple"
  | "amber"
  | "white"
  | "teal";

export interface PixelAvatarConfig {
  skinTone: SkinTone;
  headShape: HeadShape;
  hairStyle: HairStyle;
  hairColor: HairColor;
  eyes: EyeExpression;
  eyeColor: EyeColor;
  eyebrows: EyebrowStyle;
  mouth: MouthExpression;
  facialHair: FacialHair;
  headwear: Headwear;
  headwearColor: HeadwearColor;
  glasses: Glasses;
  glassesColor: GlassesColor;
  accessory: FaceAccessory;
  shirtColor?: ShirtColor;
  background: BackgroundPattern;
  bgColor: string;
  aura: AuraEffect;
  displayMode?: AvatarDisplayMode;
}

interface AvatarManifestItem {
  slug: string;
  slot: string;
  name: string;
  color_channel?: string | null;
}

export interface AvatarManifestResponse {
  items_by_slot: Record<string, AvatarManifestItem[]>;
}

export interface UserAvatarResponse {
  loadout: Partial<PixelAvatarConfig>;
  svg_data: string;
  version: number;
}

