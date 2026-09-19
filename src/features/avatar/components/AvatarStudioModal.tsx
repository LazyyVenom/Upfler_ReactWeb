import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Modal from "@/shared/components/Modal/Modal";
import PixelAvatarSvg from "./PixelAvatarSvg";
import type {
  PixelAvatarConfig,
  SkinTone,
  HeadShape,
  HairStyle,
  HairColor,
  EyeExpression,
  EyeColor,
  EyebrowStyle,
  MouthExpression,
  FacialHair,
  Headwear,
  HeadwearColor,
  Glasses,
  GlassesColor,
  FaceAccessory,
  BackgroundPattern,
  AuraEffect,
  AvatarManifestResponse,
  ShirtColor,
} from "../types/avatar";
import {
  DEFAULT_AVATAR_CONFIG,
  SKIN_PALETTES,
  HAIR_PALETTES,
  EYE_PALETTES,
  HEADWEAR_PALETTES,
  GLASSES_PALETTES,
  BACKGROUND_PALETTES,
  SHIRT_PALETTES,
} from "../data/avatarPresets";
import {
  getRandomPixelAvatar,
  pixelAvatarToDataUri,
  downloadAvatarSvg,
  saveStoredAvatarConfig,
} from "../utils/avatarUtils";
import { fetchAvatarManifest } from "../services/avatarApi";
import {
  FaDice,
  FaRedo,
  FaDownload,
  FaCheck,
  FaLock,
  FaExclamationCircle,
  FaGem,
} from "react-icons/fa";
import { Button } from "@/shared/components/Button";
import UnderlineTabs from "@/shared/components/Tabs/UnderlineTabs";
import { useTreasureStore, ALL_COLLECTIBLE_CARDS } from "@/features/treasure";

interface AvatarStudioModalProps {
  initialConfig: PixelAvatarConfig;
  isOpen: boolean;
  onClose: () => void;
  onSave: (config: PixelAvatarConfig, dataUri: string) => void;
}

type StudioTab =
  | "face"
  | "expression"
  | "hair"
  | "headwear"
  | "outfit"
  | "backdrop";

interface OptionTileProps {
  label: string;
  isSelected: boolean;
  isUnlocked: boolean;
  unlockBadge?: string;
  onClick: () => void;
  children: React.ReactNode;
}

const OptionTile: React.FC<OptionTileProps> = ({
  label,
  isSelected,
  isUnlocked,
  unlockBadge,
  onClick,
  children,
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`group relative flex flex-col items-center justify-center w-[64px] h-[64px] p-1 rounded-lg border text-center transition-all cursor-pointer shrink-0 ${
      isSelected
        ? "border-ui-bold bg-ui-hover text-ui-text font-semibold ring-1 ring-ui-bold"
        : "border-ui-border bg-ui-surface hover:bg-ui-hover hover:border-ui-border-bold"
    }`}
  >
    <div className="w-8 h-8 rounded-md overflow-hidden border border-ui-border bg-ui-surface-inset shrink-0 flex items-center justify-center mb-1">
      {children}
    </div>
    <span
      className={`text-[8.5px] truncate w-full leading-tight ${
        isSelected
          ? "text-ui-text font-semibold"
          : "text-ui-text-muted group-hover:text-ui-text"
      }`}
    >
      {label}
    </span>
    {isSelected && isUnlocked && (
      <div className="absolute top-1 right-1 w-3 h-3 rounded-full bg-ui-bold text-ui-text-inverse flex items-center justify-center text-[7px]">
        <FaCheck />
      </div>
    )}
    {!isUnlocked && (
      <div className="absolute inset-0 bg-black/75 rounded-lg flex flex-col items-center justify-center text-ui-accent gap-0.5 z-10 p-0.5">
        <FaLock size={10} />
        <span className="text-[7.5px] font-bold uppercase tracking-wider text-center leading-none">
          {unlockBadge || "Locked"}
        </span>
      </div>
    )}
  </button>
);

export const AvatarStudioModal: React.FC<AvatarStudioModalProps> = ({
  initialConfig,
  isOpen,
  onClose,
  onSave,
}) => {
  const [config, setConfig] = useState<PixelAvatarConfig>(initialConfig);
  const [activeTab, setActiveTab] = useState<StudioTab>("face");
  const [copiedNotification, setCopiedNotification] = useState(false);
  const [isRolling, setIsRolling] = useState(false);
  const [manifest, setManifest] = useState<AvatarManifestResponse | null>(null);
  const [lockNotice, setLockNotice] = useState<string | null>(null);

  // Synchronize config with currently selected avatar whenever modal opens
  const [prevOpen, setPrevOpen] = useState(isOpen);
  if (isOpen !== prevOpen) {
    setPrevOpen(isOpen);
    if (isOpen && initialConfig) {
      setConfig({ ...initialConfig });
    }
  }

  // Fetch live asset manifest with unlock criteria
  useEffect(() => {
    if (isOpen) {
      fetchAvatarManifest()
        .then((data) => setManifest(data))
        .catch(() => {
          // Graceful fallback to all unlocked if offline
        });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const checkUnlock = (
    slot: string,
    slug: string,
  ): { isUnlocked: boolean; badge?: string; desc?: string } => {
    // 1. Check Treasure Cards Collection (4 cards unlock condition)
    const treasureStore = useTreasureStore.getState();
    const treasureCard = ALL_COLLECTIBLE_CARDS.find(
      (c) => c.category === "skin" && c.slot === slot && c.targetValue === slug
    );

    if (treasureCard) {
      const cardCount = treasureStore.cardCounts[treasureCard.id] || 0;
      if (cardCount >= 4) {
        return { isUnlocked: true };
      }
    }

    if (!manifest || !manifest.items_by_slot[slot]) {
      // If item is in treasure catalog and still locked
      if (treasureCard) {
        const cardCount = treasureStore.cardCounts[treasureCard.id] || 0;
        return {
          isUnlocked: false,
          badge: `${cardCount}/4`,
          desc: `Collect 4 cards from Treasure Chests to unlock (${cardCount}/4 collected).`,
        };
      }
      return { isUnlocked: true };
    }
    const item = manifest.items_by_slot[slot].find((i) => i.slug === slug);
    if (!item) {
      if (treasureCard) {
        const cardCount = treasureStore.cardCounts[treasureCard.id] || 0;
        return {
          isUnlocked: false,
          badge: `${cardCount}/4`,
          desc: `Collect 4 cards from Treasure Chests to unlock (${cardCount}/4 collected).`,
        };
      }
      return { isUnlocked: true };
    }

    if (item.is_unlocked) return { isUnlocked: true };

    let badge = "Locked";
    let desc = "This item is currently locked.";
    if (treasureCard) {
      const cardCount = treasureStore.cardCounts[treasureCard.id] || 0;
      badge = `${cardCount}/4`;
      desc = `Collect 4 cards from Treasure Chests to unlock (${cardCount}/4 collected).`;
    } else if (item.tier === "PREMIUM") {
      badge = "PRO";
      desc = "Requires active Upfler PRO Membership.";
    } else if (item.tier === "LEVEL") {
      badge = `Lvl ${item.required_value}`;
      desc = `Unlocks when you reach Level ${item.required_value}.`;
    } else if (item.tier === "STREAK") {
      badge = `${item.required_value}d`;
      desc = `Unlocks with a ${item.required_value}-day habit streak.`;
    } else if (item.tier === "ACHIEVEMENT") {
      badge = "Reward";
      desc = "Complete milestone achievements to unlock.";
    }

    return { isUnlocked: false, badge, desc };
  };

  const handleSelectOption = <K extends keyof PixelAvatarConfig>(
    slot: string,
    slug: string,
    key: K,
    value: PixelAvatarConfig[K],
    extraUpdates?: Partial<PixelAvatarConfig>,
  ) => {
    const unlockInfo = checkUnlock(slot, slug);
    if (!unlockInfo.isUnlocked) {
      setLockNotice(unlockInfo.desc || `Item locked: ${unlockInfo.badge}`);
      setTimeout(() => setLockNotice(null), 3000);
      return;
    }
    setConfig((prev) => ({
      ...prev,
      [key]: value,
      ...extraUpdates,
    }));
  };

  const handleRandomize = () => {
    setIsRolling(true);
    setTimeout(() => setIsRolling(false), 300);
    const random = getRandomPixelAvatar();
    setConfig(random);
  };

  const handleReset = () => {
    if (initialConfig) {
      setConfig({ ...initialConfig });
    } else {
      setConfig(DEFAULT_AVATAR_CONFIG);
    }
  };

  const handleSave = () => {
    saveStoredAvatarConfig(config);
    const dataUri = pixelAvatarToDataUri(config);
    onSave(config, dataUri);
    onClose();
  };

  const handleDownload = () => {
    downloadAvatarSvg(config, "my-pixel-avatar.svg");
    setCopiedNotification(true);
    setTimeout(() => setCopiedNotification(false), 2000);
  };

  // Options Data
  const headShapeOptions: { id: HeadShape; label: string }[] = [
    { id: "classic", label: "Classic" },
    { id: "round", label: "Round" },
    { id: "square", label: "Square" },
  ];

  const accessoryOptions: { id: FaceAccessory; label: string }[] = [
    { id: "none", label: "None" },
    { id: "blush", label: "Blush" },
    { id: "earring", label: "Earring" },
    { id: "freckles", label: "Freckles" },
  ];

  const eyeOptions: { id: EyeExpression; label: string }[] = [
    { id: "trainer", label: "Keen" },
    { id: "focused", label: "Focus" },
    { id: "happy", label: "Happy" },
    { id: "cool", label: "Lidded" },
    { id: "wink", label: "Wink" },
  ];

  const eyebrowOptions: { id: EyebrowStyle; label: string }[] = [
    { id: "neutral", label: "Neutral" },
    { id: "intense", label: "Intense" },
    { id: "raised", label: "Raised" },
    { id: "soft", label: "Soft" },
  ];

  const mouthOptions: { id: MouthExpression; label: string }[] = [
    { id: "smile", label: "Smile" },
    { id: "smirk", label: "Smirk" },
    { id: "grin", label: "Grin" },
    { id: "neutral", label: "Neutral" },
  ];

  const hairOptions: { id: HairStyle; label: string }[] = [
    { id: "trainer", label: "Classic" },
    { id: "spiky", label: "Spiky" },
    { id: "messy", label: "Tousled" },
    { id: "sidePart", label: "Side Part" },
    { id: "curly", label: "Curls" },
    { id: "buzz", label: "Buzz" },
  ];

  const facialHairOptions: { id: FacialHair; label: string }[] = [
    { id: "none", label: "Clean" },
    { id: "stubble", label: "Stubble" },
    { id: "mustache", label: "Mustache" },
    { id: "lightBeard", label: "Light Beard" },
    { id: "beard", label: "Beard" },
  ];

  const headwearOptions: { id: Headwear; label: string }[] = [
    { id: "none", label: "None" },
    { id: "trainerCap", label: "Cap" },
    { id: "beanie", label: "Beanie" },
    { id: "headphones", label: "Headset" },
    { id: "bandana", label: "Bandana" },
  ];

  const glassesOptions: { id: Glasses; label: string }[] = [
    { id: "none", label: "None" },
    { id: "pixelShades", label: "Shades" },
    { id: "retroRound", label: "Round" },
    { id: "vrVisor", label: "Visor" },
  ];

  const backgroundOptions: { id: BackgroundPattern; label: string }[] = [
    { id: "ocean", label: "Ocean" },
    { id: "emerald", label: "Emerald" },
    { id: "sunset", label: "Sunset" },
    { id: "purple", label: "Purple" },
    { id: "dark", label: "Midnight" },
    { id: "slate", label: "Slate" },
  ];

  const auraOptions: { id: AuraEffect; label: string }[] = [
    { id: "none", label: "None" },
    { id: "sparkles", label: "Sparkles" },
  ];

  const shirtOptions: { id: ShirtColor; label: string }[] = (
    Object.keys(SHIRT_PALETTES) as ShirtColor[]
  ).map((key) => ({
    id: key,
    label: SHIRT_PALETTES[key].label,
  }));

  const studioTabs = [
    { key: "face" as const, label: "Face" },
    { key: "expression" as const, label: "Expression" },
    { key: "hair" as const, label: "Hair" },
    { key: "headwear" as const, label: "Hats" },
    { key: "outfit" as const, label: "Outfit" },
    { key: "backdrop" as const, label: "Backdrop" },
  ];

  return (
    <Modal
      onClose={onClose}
      label="Pixel Avatar Studio"
      className="max-w-[740px] w-full p-0 overflow-hidden bg-ui-surface border border-ui-border rounded-2xl shadow-2xl"
    >
      <div className="flex flex-col h-[500px] max-h-[85vh]">
        {/* Studio Top Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-ui-border bg-ui-surface shrink-0">
          <div>
            <h2 className="text-sm font-bold text-ui-text-heading">
              Custom Pixel Avatar
            </h2>
            <p className="text-[11px] text-ui-text-muted">
              Customize your personal profile avatar
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <Link
              to="/treasures"
              onClick={onClose}
              className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg border border-ui-accent/30 bg-ui-accent/10 hover:bg-ui-accent/20 text-ui-accent transition-colors"
              title="Open Treasure Vault to collect skin cards"
            >
              <FaGem size={11} />
              <span>Treasures</span>
            </Link>
            <button
              type="button"
              onClick={handleRandomize}
              className={`flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg border border-ui-border bg-ui-surface hover:bg-ui-hover text-ui-text transition-all cursor-pointer ${
                isRolling ? "scale-95" : ""
              }`}
              title="Roll random avatar"
            >
              <FaDice className={`text-ui-accent ${isRolling ? "animate-spin" : ""}`} />
              <span>Randomize</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg border border-ui-border bg-ui-surface hover:bg-ui-hover text-ui-text-muted hover:text-ui-text transition-colors cursor-pointer"
              title="Reset avatar"
            >
              <FaRedo size={9} />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Lock Notification Toast */}
        {lockNotice && (
          <div className="px-5 py-2 bg-ui-warning/10 border-b border-ui-warning/20 text-ui-warning text-xs flex items-center justify-between gap-2 animate-fadeIn shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <FaExclamationCircle className="shrink-0 text-ui-warning" />
              <span className="font-medium truncate">{lockNotice}</span>
            </div>
            <Link
              to="/treasures"
              onClick={onClose}
              className="text-[11px] font-bold text-ui-warning underline shrink-0 cursor-pointer"
            >
              Open Treasures &rarr;
            </Link>
          </div>
        )}

        {/* Studio Body: Left Stage & Right Customizer Tabs */}
        <div className="flex flex-col md:flex-row flex-1 min-h-0 overflow-hidden">
          {/* Left Stage: Clean Avatar Showcase Card */}
          <div className="w-full md:w-[210px] bg-ui-surface-raised border-b md:border-b-0 md:border-r border-ui-border p-4 flex flex-col items-center justify-between gap-3 shrink-0">
            <div className="flex flex-col items-center gap-2.5 w-full my-auto">
              <div className="w-[148px] h-[148px] rounded-full overflow-hidden border-2 border-ui-border-bold/50 bg-ui-surface-inset shadow-md flex items-center justify-center p-0">
                <PixelAvatarSvg config={config} size={148} />
              </div>
            </div>

            {/* Quick Export Tool */}
            <div className="w-full flex items-center justify-center">
              <button
                type="button"
                onClick={handleDownload}
                className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-ui-text-muted hover:text-ui-text rounded-lg border border-ui-border bg-ui-surface hover:bg-ui-hover transition-colors cursor-pointer"
              >
                {copiedNotification ? (
                  <>
                    <FaCheck className="text-ui-success" />
                    <span>SVG Exported!</span>
                  </>
                ) : (
                  <>
                    <FaDownload size={10} />
                    <span>Export SVG</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right Stage: Clean Tabs & Controls */}
          <div className="flex-1 flex flex-col min-h-0 bg-ui-surface">
            {/* Underline Tabs */}
            <div className="px-4 pt-1 shrink-0 bg-ui-surface">
              <UnderlineTabs<StudioTab>
                tabs={studioTabs}
                activeKey={activeTab}
                onChange={(key) => setActiveTab(key)}
                size="sm"
              />
            </div>

            {/* Tab Content Panels */}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3.5">
              {/* TAB 1: FACE & SKIN */}
              {activeTab === "face" && (
                <div className="flex flex-col gap-3.5">
                  {/* Skin Tone */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center gap-2">
                      <label className="text-xs font-semibold text-ui-text-heading">
                        Skin Tone
                      </label>
                      <span className="text-[11px] text-ui-text-muted">
                        {SKIN_PALETTES[config.skinTone]?.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {(Object.keys(SKIN_PALETTES) as SkinTone[]).map(
                        (skinKey) => {
                          const pal = SKIN_PALETTES[skinKey];
                          const isSelected = config.skinTone === skinKey;
                          const unlockInfo = checkUnlock("skinTone", skinKey);
                          return (
                            <button
                              key={skinKey}
                              type="button"
                              title={`${pal.label}${!unlockInfo.isUnlocked ? ` (${unlockInfo.badge})` : ""}`}
                              onClick={() =>
                                handleSelectOption(
                                  "skinTone",
                                  skinKey,
                                  "skinTone",
                                  skinKey,
                                )
                              }
                              style={{ backgroundColor: pal.base }}
                              className={`relative w-5 h-5 rounded-full transition-all cursor-pointer hover:scale-110 shrink-0 ${
                                isSelected
                                  ? "ring-2 ring-offset-1.5 ring-ui-bold ring-offset-ui-surface scale-105"
                                  : "opacity-85 hover:opacity-100 border border-black/20"
                              }`}
                            >
                              {!unlockInfo.isUnlocked && (
                                <div className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center text-ui-accent text-[8px]">
                                  <FaLock />
                                </div>
                              )}
                            </button>
                          );
                        },
                      )}
                    </div>
                  </div>

                  {/* Head Shape */}
                  <div className="flex flex-col gap-1.5 pt-3 border-t border-ui-border">
                    <label className="text-xs font-semibold text-ui-text-heading">
                      Head Shape
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {headShapeOptions.map((opt) => {
                        const isSelected = config.headShape === opt.id;
                        const unlockInfo = checkUnlock("headShape", opt.id);
                        return (
                          <OptionTile
                            key={opt.id}
                            label={opt.label}
                            isSelected={isSelected}
                            isUnlocked={unlockInfo.isUnlocked}
                            unlockBadge={unlockInfo.badge}
                            onClick={() =>
                              handleSelectOption(
                                "headShape",
                                opt.id,
                                "headShape",
                                opt.id,
                              )
                            }
                          >
                            <PixelAvatarSvg
                              config={{
                                ...config,
                                headShape: opt.id,
                                headwear: "none",
                                aura: "none",
                              }}
                              size={32}
                            />
                          </OptionTile>
                        );
                      })}
                    </div>
                  </div>

                  {/* Facial Hair / Beard */}
                  <div className="flex flex-col gap-1.5 pt-3 border-t border-ui-border">
                    <label className="text-xs font-semibold text-ui-text-heading">
                      Facial Hair
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {facialHairOptions.map((opt) => {
                        const isSelected = config.facialHair === opt.id;
                        const unlockInfo = checkUnlock("facialHair", opt.id);
                        return (
                          <OptionTile
                            key={opt.id}
                            label={opt.label}
                            isSelected={isSelected}
                            isUnlocked={unlockInfo.isUnlocked}
                            unlockBadge={unlockInfo.badge}
                            onClick={() =>
                              handleSelectOption(
                                "facialHair",
                                opt.id,
                                "facialHair",
                                opt.id,
                              )
                            }
                          >
                            <PixelAvatarSvg
                              config={{
                                ...config,
                                facialHair: opt.id,
                                headwear: "none",
                                aura: "none",
                              }}
                              size={32}
                            />
                          </OptionTile>
                        );
                      })}
                    </div>
                  </div>

                  {/* Face Accessories */}
                  <div className="flex flex-col gap-1.5 pt-3 border-t border-ui-border">
                    <label className="text-xs font-semibold text-ui-text-heading">
                      Accessories
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {accessoryOptions.map((opt) => {
                        const isSelected = config.accessory === opt.id;
                        const unlockInfo = checkUnlock("accessory", opt.id);
                        return (
                          <OptionTile
                            key={opt.id}
                            label={opt.label}
                            isSelected={isSelected}
                            isUnlocked={unlockInfo.isUnlocked}
                            unlockBadge={unlockInfo.badge}
                            onClick={() =>
                              handleSelectOption(
                                "accessory",
                                opt.id,
                                "accessory",
                                opt.id,
                              )
                            }
                          >
                            <PixelAvatarSvg
                              config={{
                                ...config,
                                accessory: opt.id,
                                headwear: "none",
                                aura: "none",
                              }}
                              size={32}
                            />
                          </OptionTile>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: EXPRESSIONS & EYES */}
              {activeTab === "expression" && (
                <div className="flex flex-col gap-3.5">
                  {/* Eye Expressions */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-ui-text-heading">
                      Eye Expression
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {eyeOptions.map((opt) => {
                        const isSelected = config.eyes === opt.id;
                        const unlockInfo = checkUnlock("eyes", opt.id);
                        return (
                          <OptionTile
                            key={opt.id}
                            label={opt.label}
                            isSelected={isSelected}
                            isUnlocked={unlockInfo.isUnlocked}
                            unlockBadge={unlockInfo.badge}
                            onClick={() =>
                              handleSelectOption("eyes", opt.id, "eyes", opt.id)
                            }
                          >
                            <PixelAvatarSvg
                              config={{
                                ...config,
                                eyes: opt.id,
                                glasses: "none",
                                headwear: "none",
                                aura: "none",
                              }}
                              size={32}
                            />
                          </OptionTile>
                        );
                      })}
                    </div>
                  </div>

                  {/* Eye Color */}
                  <div className="flex flex-col gap-1.5 pt-3 border-t border-ui-border">
                    <div className="flex items-center gap-2">
                      <label className="text-xs font-semibold text-ui-text-heading">
                        Eye Color
                      </label>
                      <span className="text-[11px] text-ui-text-muted">
                        {EYE_PALETTES[config.eyeColor]?.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {(Object.keys(EYE_PALETTES) as EyeColor[]).map((eyeKey) => {
                        const pal = EYE_PALETTES[eyeKey];
                        const isSelected = config.eyeColor === eyeKey;
                        const unlockInfo = checkUnlock("eyeColor", eyeKey);
                        return (
                          <button
                            key={eyeKey}
                            type="button"
                            title={`${pal.label}${!unlockInfo.isUnlocked ? ` (${unlockInfo.badge})` : ""}`}
                            onClick={() =>
                              handleSelectOption(
                                "eyeColor",
                                eyeKey,
                                "eyeColor",
                                eyeKey,
                              )
                            }
                            style={{ backgroundColor: pal.iris }}
                            className={`relative w-5 h-5 rounded-full transition-all cursor-pointer hover:scale-110 shrink-0 ${
                              isSelected
                                ? "ring-2 ring-offset-1.5 ring-ui-bold ring-offset-ui-surface scale-105"
                                : "opacity-85 hover:opacity-100 border border-black/20"
                            }`}
                          >
                            {!unlockInfo.isUnlocked && (
                              <div className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center text-ui-accent text-[8px]">
                                <FaLock />
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Eyebrows */}
                  <div className="flex flex-col gap-1.5 pt-3 border-t border-ui-border">
                    <label className="text-xs font-semibold text-ui-text-heading">
                      Eyebrows
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {eyebrowOptions.map((opt) => {
                        const isSelected = config.eyebrows === opt.id;
                        const unlockInfo = checkUnlock("eyebrows", opt.id);
                        return (
                          <OptionTile
                            key={opt.id}
                            label={opt.label}
                            isSelected={isSelected}
                            isUnlocked={unlockInfo.isUnlocked}
                            unlockBadge={unlockInfo.badge}
                            onClick={() =>
                              handleSelectOption(
                                "eyebrows",
                                opt.id,
                                "eyebrows",
                                opt.id,
                              )
                            }
                          >
                            <PixelAvatarSvg
                              config={{
                                ...config,
                                eyebrows: opt.id,
                                headwear: "none",
                                aura: "none",
                              }}
                              size={32}
                            />
                          </OptionTile>
                        );
                      })}
                    </div>
                  </div>

                  {/* Mouth Expression */}
                  <div className="flex flex-col gap-1.5 pt-3 border-t border-ui-border">
                    <label className="text-xs font-semibold text-ui-text-heading">
                      Mouth Expression
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {mouthOptions.map((opt) => {
                        const isSelected = config.mouth === opt.id;
                        const unlockInfo = checkUnlock("mouth", opt.id);
                        return (
                          <OptionTile
                            key={opt.id}
                            label={opt.label}
                            isSelected={isSelected}
                            isUnlocked={unlockInfo.isUnlocked}
                            unlockBadge={unlockInfo.badge}
                            onClick={() =>
                              handleSelectOption(
                                "mouth",
                                opt.id,
                                "mouth",
                                opt.id,
                              )
                            }
                          >
                            <PixelAvatarSvg
                              config={{
                                ...config,
                                mouth: opt.id,
                                facialHair: "none",
                                headwear: "none",
                                aura: "none",
                              }}
                              size={32}
                            />
                          </OptionTile>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: HAIR & COLORS */}
              {activeTab === "hair" && (
                <div className="flex flex-col gap-3.5">
                  {/* Hairstyle */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-ui-text-heading">
                      Hairstyle
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {hairOptions.map((opt) => {
                        const isSelected = config.hairStyle === opt.id;
                        const unlockInfo = checkUnlock("hairStyle", opt.id);
                        return (
                          <OptionTile
                            key={opt.id}
                            label={opt.label}
                            isSelected={isSelected}
                            isUnlocked={unlockInfo.isUnlocked}
                            unlockBadge={unlockInfo.badge}
                            onClick={() =>
                              handleSelectOption(
                                "hairStyle",
                                opt.id,
                                "hairStyle",
                                opt.id,
                              )
                            }
                          >
                            <PixelAvatarSvg
                              config={{
                                ...config,
                                hairStyle: opt.id,
                                headwear: "none",
                                aura: "none",
                              }}
                              size={32}
                            />
                          </OptionTile>
                        );
                      })}
                    </div>
                  </div>

                  {/* Hair Color */}
                  <div className="flex flex-col gap-1.5 pt-3 border-t border-ui-border">
                    <div className="flex items-center gap-2">
                      <label className="text-xs font-semibold text-ui-text-heading">
                        Hair Color
                      </label>
                      <span className="text-[11px] text-ui-text-muted">
                        {HAIR_PALETTES[config.hairColor]?.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {(Object.keys(HAIR_PALETTES) as HairColor[]).map(
                        (hairKey) => {
                          const pal = HAIR_PALETTES[hairKey];
                          const isSelected = config.hairColor === hairKey;
                          const unlockInfo = checkUnlock("hairColor", hairKey);
                          return (
                            <button
                              key={hairKey}
                              type="button"
                              title={`${pal.label}${!unlockInfo.isUnlocked ? ` (${unlockInfo.badge})` : ""}`}
                              onClick={() =>
                                handleSelectOption(
                                  "hairColor",
                                  hairKey,
                                  "hairColor",
                                  hairKey,
                                )
                              }
                              style={{ backgroundColor: pal.base }}
                              className={`relative w-5 h-5 rounded-full transition-all cursor-pointer hover:scale-110 shrink-0 ${
                                isSelected
                                  ? "ring-2 ring-offset-1.5 ring-ui-bold ring-offset-ui-surface scale-105"
                                  : "opacity-85 hover:opacity-100 border border-black/20"
                              }`}
                            >
                              {!unlockInfo.isUnlocked && (
                                <div className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center text-ui-accent text-[8px]">
                                  <FaLock />
                                </div>
                              )}
                            </button>
                          );
                        },
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: HATS & GLASSES */}
              {activeTab === "headwear" && (
                <div className="flex flex-col gap-3.5">
                  {/* Headwear */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-ui-text-heading">
                      Hats & Headwear
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {headwearOptions.map((opt) => {
                        const isSelected = config.headwear === opt.id;
                        const unlockInfo = checkUnlock("headwear", opt.id);
                        return (
                          <OptionTile
                            key={opt.id}
                            label={opt.label}
                            isSelected={isSelected}
                            isUnlocked={unlockInfo.isUnlocked}
                            unlockBadge={unlockInfo.badge}
                            onClick={() =>
                              handleSelectOption(
                                "headwear",
                                opt.id,
                                "headwear",
                                opt.id,
                              )
                            }
                          >
                            <PixelAvatarSvg
                              config={{
                                ...config,
                                headwear: opt.id,
                                aura: "none",
                              }}
                              size={32}
                            />
                          </OptionTile>
                        );
                      })}
                    </div>
                  </div>

                  {/* Headwear Color */}
                  {config.headwear !== "none" && (
                    <div className="flex flex-col gap-1.5 pt-3 border-t border-ui-border">
                      <div className="flex items-center gap-2">
                        <label className="text-xs font-semibold text-ui-text-heading">
                          Headwear Color
                        </label>
                        <span className="text-[11px] text-ui-text-muted">
                          {HEADWEAR_PALETTES[config.headwearColor]?.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {(
                          Object.keys(HEADWEAR_PALETTES) as HeadwearColor[]
                        ).map((hwKey) => {
                          const pal = HEADWEAR_PALETTES[hwKey];
                          const isSelected = config.headwearColor === hwKey;
                          const unlockInfo = checkUnlock("headwearColor", hwKey);
                          return (
                            <button
                              key={hwKey}
                              type="button"
                              title={`${pal.label}${!unlockInfo.isUnlocked ? ` (${unlockInfo.badge})` : ""}`}
                              onClick={() =>
                                handleSelectOption(
                                  "headwearColor",
                                  hwKey,
                                  "headwearColor",
                                  hwKey,
                                )
                              }
                              style={{ backgroundColor: pal.base }}
                              className={`relative w-5 h-5 rounded-full transition-all cursor-pointer hover:scale-110 shrink-0 ${
                                isSelected
                                  ? "ring-2 ring-offset-1.5 ring-ui-bold ring-offset-ui-surface scale-105"
                                  : "opacity-85 hover:opacity-100 border border-black/20"
                              }`}
                            >
                              {!unlockInfo.isUnlocked && (
                                <div className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center text-ui-accent text-[8px]">
                                  <FaLock />
                                </div>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Glasses */}
                  <div className="flex flex-col gap-1.5 pt-3 border-t border-ui-border">
                    <label className="text-xs font-semibold text-ui-text-heading">
                      Glasses & Shades
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {glassesOptions.map((opt) => {
                        const isSelected = config.glasses === opt.id;
                        const unlockInfo = checkUnlock("glasses", opt.id);
                        return (
                          <OptionTile
                            key={opt.id}
                            label={opt.label}
                            isSelected={isSelected}
                            isUnlocked={unlockInfo.isUnlocked}
                            unlockBadge={unlockInfo.badge}
                            onClick={() =>
                              handleSelectOption(
                                "glasses",
                                opt.id,
                                "glasses",
                                opt.id,
                              )
                            }
                          >
                            <PixelAvatarSvg
                              config={{
                                ...config,
                                glasses: opt.id,
                                headwear: "none",
                                aura: "none",
                              }}
                              size={32}
                            />
                          </OptionTile>
                        );
                      })}
                    </div>
                  </div>

                  {/* Glasses Color */}
                  {config.glasses !== "none" && (
                    <div className="flex flex-col gap-1.5 pt-3 border-t border-ui-border">
                      <div className="flex items-center gap-2">
                        <label className="text-xs font-semibold text-ui-text-heading">
                          Frames Color
                        </label>
                        <span className="text-[11px] text-ui-text-muted">
                          {GLASSES_PALETTES[config.glassesColor]?.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {(Object.keys(GLASSES_PALETTES) as GlassesColor[]).map(
                          (gKey) => {
                            const pal = GLASSES_PALETTES[gKey];
                            const isSelected = config.glassesColor === gKey;
                            const unlockInfo = checkUnlock("glassesColor", gKey);
                            return (
                              <button
                                key={gKey}
                                type="button"
                                title={`${pal.label}${!unlockInfo.isUnlocked ? ` (${unlockInfo.badge})` : ""}`}
                                onClick={() =>
                                  handleSelectOption(
                                    "glassesColor",
                                    gKey,
                                    "glassesColor",
                                    gKey,
                                  )
                                }
                                style={{ backgroundColor: pal.frame }}
                                className={`relative w-5 h-5 rounded-full transition-all cursor-pointer hover:scale-110 shrink-0 ${
                                  isSelected
                                    ? "ring-2 ring-offset-1.5 ring-ui-bold ring-offset-ui-surface scale-105"
                                    : "opacity-85 hover:opacity-100 border border-black/20"
                                }`}
                              >
                                {!unlockInfo.isUnlocked && (
                                  <div className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center text-ui-accent text-[8px]">
                                    <FaLock />
                                  </div>
                                )}
                              </button>
                            );
                          },
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 5: OUTFIT & T-SHIRT */}
              {activeTab === "outfit" && (
                <div className="flex flex-col gap-3.5">
                  {/* T-Shirt Color */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center gap-2">
                      <label className="text-xs font-semibold text-ui-text-heading">
                        T-Shirt Color
                      </label>
                      <span className="text-[11px] text-ui-text-muted">
                        {SHIRT_PALETTES[config.shirtColor || "navy"]?.label}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {shirtOptions.map((opt) => {
                        const isSelected =
                          (config.shirtColor || "navy") === opt.id;
                        const pal = SHIRT_PALETTES[opt.id];
                        const unlockInfo = checkUnlock("shirtColor", opt.id);
                        return (
                          <OptionTile
                            key={opt.id}
                            label={opt.label}
                            isSelected={isSelected}
                            isUnlocked={unlockInfo.isUnlocked}
                            unlockBadge={unlockInfo.badge}
                            onClick={() =>
                              handleSelectOption(
                                "shirtColor",
                                opt.id,
                                "shirtColor",
                                opt.id,
                              )
                            }
                          >
                            <div
                              className="w-5 h-5 rounded-full border border-white/20 shadow-xs flex items-center justify-center overflow-hidden"
                              style={{ backgroundColor: pal.base }}
                            >
                              <div
                                className="w-2.5 h-2.5 rounded-full"
                                style={{ backgroundColor: pal.collar }}
                              />
                            </div>
                          </OptionTile>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 6: BACKDROP & AURA */}
              {activeTab === "backdrop" && (
                <div className="flex flex-col gap-3.5">
                  {/* Background Theme */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center gap-2">
                      <label className="text-xs font-semibold text-ui-text-heading">
                        Background Theme
                      </label>
                      <span className="text-[11px] text-ui-text-muted">
                        {BACKGROUND_PALETTES[config.background]?.label}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {backgroundOptions.map((opt) => {
                        const isSelected = config.background === opt.id;
                        const unlockInfo = checkUnlock("background", opt.id);
                        return (
                          <OptionTile
                            key={opt.id}
                            label={opt.label}
                            isSelected={isSelected}
                            isUnlocked={unlockInfo.isUnlocked}
                            unlockBadge={unlockInfo.badge}
                            onClick={() =>
                              handleSelectOption(
                                "background",
                                opt.id,
                                "background",
                                opt.id,
                                {
                                  bgColor:
                                    BACKGROUND_PALETTES[opt.id]?.base ||
                                    "#27272a",
                                },
                              )
                            }
                          >
                            <div
                              className="w-5 h-5 rounded-full border border-white/20 shadow-xs"
                              style={{
                                backgroundColor:
                                  BACKGROUND_PALETTES[opt.id]?.base || "#27272a",
                              }}
                            />
                          </OptionTile>
                        );
                      })}
                    </div>
                  </div>

                  {/* Aura Effect */}
                  <div className="flex flex-col gap-1.5 pt-3 border-t border-ui-border">
                    <label className="text-xs font-semibold text-ui-text-heading">
                      Aura Effects
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {auraOptions.map((opt) => {
                        const isSelected = config.aura === opt.id;
                        const unlockInfo = checkUnlock("aura", opt.id);
                        return (
                          <OptionTile
                            key={opt.id}
                            label={opt.label}
                            isSelected={isSelected}
                            isUnlocked={unlockInfo.isUnlocked}
                            unlockBadge={unlockInfo.badge}
                            onClick={() =>
                              handleSelectOption("aura", opt.id, "aura", opt.id)
                            }
                          >
                            <PixelAvatarSvg
                              config={{ ...config, aura: opt.id }}
                              size={32}
                            />
                          </OptionTile>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Modal Footer Bar */}
        <div className="flex items-center justify-between px-5 py-3 border-t border-ui-border bg-ui-surface shrink-0">
          <span className="text-[11px] text-ui-text-muted hidden sm:inline">
            Saved avatar applies across your public profile, posts, and leaderboard
          </span>
          <div className="flex items-center gap-2 ml-auto">
            <Button variant="outline" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleSave}>
              Save Avatar
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default AvatarStudioModal;
