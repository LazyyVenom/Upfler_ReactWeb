export type SkinTone =
  | "peach"
  | "light"
  | "tan"
  | "warmBrown"
  | "deepBronze"
  | "paleGhost";

export type HeadShape = "classic" | "round" | "square";

export type HairStyle =
  | "trainer"
  | "spiky"
  | "messy"
  | "sidePart"
  | "curly"
  | "buzz";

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
  | "wink";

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
  | "neutral";

export type FacialHair = "none" | "stubble" | "mustache" | "lightBeard" | "beard";

export type Headwear =
  | "none"
  | "trainerCap"
  | "beanie"
  | "headphones"
  | "bandana";

export type HeadwearColor =
  | "red"
  | "blue"
  | "charcoal"
  | "emerald"
  | "gold";

export type Glasses =
  | "none"
  | "pixelShades"
  | "retroRound"
  | "vrVisor";

export type GlassesColor = "black" | "gold" | "neonCyan" | "silver";

export type FaceAccessory =
  | "none"
  | "blush"
  | "earring"
  | "freckles";

export type BackgroundPattern =
  | "emerald"
  | "ocean"
  | "sunset"
  | "purple"
  | "dark"
  | "slate";

export type AuraEffect = "none" | "sparkles";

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
  background: BackgroundPattern;
  bgColor: string;
  aura: AuraEffect;
}
