import React, { useState } from "react";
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
} from "../types/avatar";
import {
  DEFAULT_AVATAR_CONFIG,
  SKIN_PALETTES,
  HAIR_PALETTES,
  EYE_PALETTES,
  HEADWEAR_PALETTES,
  GLASSES_PALETTES,
} from "../data/avatarPresets";
import {
  getRandomPixelAvatar,
  pixelAvatarToDataUri,
  downloadAvatarSvg,
  saveStoredAvatarConfig,
} from "../utils/avatarUtils";
import {
  FaDice,
  FaRedo,
  FaDownload,
  FaCheck,
} from "react-icons/fa";
import { DarkButton, OutlineButton } from "@/shared/components/Button/Buttons";
import UnderlineTabs from "@/shared/components/Tabs/UnderlineTabs";

interface AvatarStudioModalProps {
  initialConfig: PixelAvatarConfig;
  isOpen: boolean;
  onClose: () => void;
  onSave: (config: PixelAvatarConfig, dataUri: string) => void;
}

type StudioTab = "face" | "expression" | "hair" | "headwear" | "backdrop";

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

  if (!isOpen) return null;

  const updateConfig = <K extends keyof PixelAvatarConfig>(
    key: K,
    value: PixelAvatarConfig[K],
  ) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  const handleRandomize = () => {
    setIsRolling(true);
    setTimeout(() => setIsRolling(false), 300);
    const random = getRandomPixelAvatar();
    setConfig(random);
  };

  const handleReset = () => {
    setConfig(DEFAULT_AVATAR_CONFIG);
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

  const backgroundOptions: { id: BackgroundPattern; label: string; color: string }[] = [
    { id: "emerald", label: "Emerald", color: "#234e40" },
    { id: "ocean", label: "Ocean", color: "#223b59" },
    { id: "sunset", label: "Sunset", color: "#5c3426" },
    { id: "purple", label: "Purple", color: "#3b254a" },
    { id: "dark", label: "Midnight", color: "#0f131d" },
    { id: "slate", label: "Slate", color: "#2b3544" },
  ];

  const auraOptions: { id: AuraEffect; label: string }[] = [
    { id: "none", label: "None" },
    { id: "sparkles", label: "Sparkles" },
  ];

  const studioTabs = [
    { key: "face" as const, label: "Face" },
    { key: "expression" as const, label: "Expression" },
    { key: "hair" as const, label: "Hair" },
    { key: "headwear" as const, label: "Hats" },
    { key: "backdrop" as const, label: "Backdrop" },
  ];

  return (
    <Modal
      onClose={onClose}
      label="Pixel Avatar Studio"
      className="max-w-[740px] w-full p-0 overflow-hidden bg-ui-surface border border-ui-border rounded-2xl shadow-2xl"
    >
      <div className="flex flex-col h-[480px] max-h-[85vh]">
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

        {/* Studio Body: Left Stage & Right Customizer Tabs */}
        <div className="flex flex-col md:flex-row flex-1 min-h-0 overflow-hidden">
          {/* Left Stage: Clean Avatar Showcase Card */}
          <div className="w-full md:w-[210px] bg-ui-surface-raised border-b md:border-b-0 md:border-r border-ui-border p-4 flex flex-col items-center justify-between gap-3 shrink-0">
            <div className="flex flex-col items-center gap-2.5 w-full my-auto">
              <div className="w-[154px] h-[154px] rounded-xl overflow-hidden border border-ui-border bg-ui-surface-inset shadow-xs flex items-center justify-center p-2">
                <PixelAvatarSvg config={config} size={138} />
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
                    <FaCheck className="text-emerald-500" />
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
                          return (
                            <button
                              key={skinKey}
                              type="button"
                              title={pal.label}
                              onClick={() => updateConfig("skinTone", skinKey)}
                              style={{ backgroundColor: pal.base }}
                              className={`w-5 h-5 rounded-full transition-all cursor-pointer hover:scale-110 shrink-0 ${
                                isSelected
                                  ? "ring-2 ring-offset-1.5 ring-ui-bold ring-offset-ui-surface scale-105"
                                  : "opacity-85 hover:opacity-100 border border-black/20"
                              }`}
                            />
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
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => updateConfig("headShape", opt.id)}
                            className={`group relative flex flex-col items-center justify-center w-[64px] h-[64px] p-1 rounded-lg border text-center transition-all cursor-pointer shrink-0 ${
                              isSelected
                                ? "border-ui-bold bg-ui-hover text-ui-text font-semibold ring-1 ring-ui-bold"
                                : "border-ui-border bg-ui-surface hover:bg-ui-hover hover:border-ui-border-bold"
                            }`}
                          >
                            <div className="w-8 h-8 rounded-md overflow-hidden border border-ui-border bg-ui-surface-inset shrink-0 flex items-center justify-center mb-1">
                              <PixelAvatarSvg
                                config={{ ...config, headShape: opt.id, headwear: "none", aura: "none" }}
                                size={32}
                              />
                            </div>
                            <span
                              className={`text-[8.5px] truncate w-full leading-tight ${
                                isSelected
                                  ? "text-ui-text font-semibold"
                                  : "text-ui-text-muted group-hover:text-ui-text"
                              }`}
                            >
                              {opt.label}
                            </span>
                            {isSelected && (
                              <div className="absolute top-1 right-1 w-3 h-3 rounded-full bg-ui-bold text-ui-text-inverse flex items-center justify-center text-[7px]">
                                <FaCheck />
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Face Accents */}
                  <div className="flex flex-col gap-1.5 pt-3 border-t border-ui-border">
                    <label className="text-xs font-semibold text-ui-text-heading">
                      Face Details
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {accessoryOptions.map((opt) => {
                        const isSelected = config.accessory === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => updateConfig("accessory", opt.id)}
                            className={`group relative flex flex-col items-center justify-center w-[64px] h-[64px] p-1 rounded-lg border text-center transition-all cursor-pointer shrink-0 ${
                              isSelected
                                ? "border-ui-bold bg-ui-hover text-ui-text font-semibold ring-1 ring-ui-bold"
                                : "border-ui-border bg-ui-surface hover:bg-ui-hover hover:border-ui-border-bold"
                            }`}
                          >
                            <div className="w-8 h-8 rounded-md overflow-hidden border border-ui-border bg-ui-surface-inset shrink-0 flex items-center justify-center mb-1">
                              <PixelAvatarSvg
                                config={{ ...config, accessory: opt.id, aura: "none", glasses: "none" }}
                                size={32}
                              />
                            </div>
                            <span
                              className={`text-[8.5px] truncate w-full leading-tight ${
                                isSelected
                                  ? "text-ui-text font-semibold"
                                  : "text-ui-text-muted group-hover:text-ui-text"
                              }`}
                            >
                              {opt.label}
                            </span>
                            {isSelected && (
                              <div className="absolute top-1 right-1 w-3 h-3 rounded-full bg-ui-bold text-ui-text-inverse flex items-center justify-center text-[7px]">
                                <FaCheck />
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: EXPRESSIONS */}
              {activeTab === "expression" && (
                <div className="flex flex-col gap-3.5">
                  {/* Eye Expression */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-ui-text-heading">
                      Eyes
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {eyeOptions.map((opt) => {
                        const isSelected = config.eyes === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => updateConfig("eyes", opt.id)}
                            className={`group relative flex flex-col items-center justify-center w-[64px] h-[64px] p-1 rounded-lg border text-center transition-all cursor-pointer shrink-0 ${
                              isSelected
                                ? "border-ui-bold bg-ui-hover text-ui-text font-semibold ring-1 ring-ui-bold"
                                : "border-ui-border bg-ui-surface hover:bg-ui-hover hover:border-ui-border-bold"
                            }`}
                          >
                            <div className="w-8 h-8 rounded-md overflow-hidden border border-ui-border bg-ui-surface-inset shrink-0 flex items-center justify-center mb-1">
                              <PixelAvatarSvg
                                config={{ ...config, eyes: opt.id, glasses: "none", headwear: "none", aura: "none" }}
                                size={32}
                              />
                            </div>
                            <span
                              className={`text-[8.5px] truncate w-full leading-tight ${
                                isSelected
                                  ? "text-ui-text font-semibold"
                                  : "text-ui-text-muted group-hover:text-ui-text"
                              }`}
                            >
                              {opt.label}
                            </span>
                            {isSelected && (
                              <div className="absolute top-1 right-1 w-3 h-3 rounded-full bg-ui-bold text-ui-text-inverse flex items-center justify-center text-[7px]">
                                <FaCheck />
                              </div>
                            )}
                          </button>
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
                      {(Object.keys(EYE_PALETTES) as EyeColor[]).map(
                        (eyeKey) => {
                          const pal = EYE_PALETTES[eyeKey];
                          const isSelected = config.eyeColor === eyeKey;
                          return (
                            <button
                              key={eyeKey}
                              type="button"
                              title={pal.label}
                              onClick={() => updateConfig("eyeColor", eyeKey)}
                              style={{ backgroundColor: pal.iris }}
                              className={`w-5 h-5 rounded-full transition-all cursor-pointer hover:scale-110 shrink-0 ${
                                isSelected
                                  ? "ring-2 ring-offset-1.5 ring-ui-bold ring-offset-ui-surface scale-105"
                                  : "opacity-85 hover:opacity-100 border border-black/20"
                              }`}
                            />
                          );
                        },
                      )}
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
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => updateConfig("eyebrows", opt.id)}
                            className={`group relative flex flex-col items-center justify-center w-[64px] h-[64px] p-1 rounded-lg border text-center transition-all cursor-pointer shrink-0 ${
                              isSelected
                                ? "border-ui-bold bg-ui-hover text-ui-text font-semibold ring-1 ring-ui-bold"
                                : "border-ui-border bg-ui-surface hover:bg-ui-hover hover:border-ui-border-bold"
                            }`}
                          >
                            <div className="w-8 h-8 rounded-md overflow-hidden border border-ui-border bg-ui-surface-inset shrink-0 flex items-center justify-center mb-1">
                              <PixelAvatarSvg
                                config={{ ...config, eyebrows: opt.id, glasses: "none", headwear: "none", aura: "none" }}
                                size={32}
                              />
                            </div>
                            <span
                              className={`text-[8.5px] truncate w-full leading-tight ${
                                isSelected
                                  ? "text-ui-text font-semibold"
                                  : "text-ui-text-muted group-hover:text-ui-text"
                              }`}
                            >
                              {opt.label}
                            </span>
                            {isSelected && (
                              <div className="absolute top-1 right-1 w-3 h-3 rounded-full bg-ui-bold text-ui-text-inverse flex items-center justify-center text-[7px]">
                                <FaCheck />
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Mouth / Smile */}
                  <div className="flex flex-col gap-1.5 pt-3 border-t border-ui-border">
                    <label className="text-xs font-semibold text-ui-text-heading">
                      Mouth
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {mouthOptions.map((opt) => {
                        const isSelected = config.mouth === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => updateConfig("mouth", opt.id)}
                            className={`group relative flex flex-col items-center justify-center w-[64px] h-[64px] p-1 rounded-lg border text-center transition-all cursor-pointer shrink-0 ${
                              isSelected
                                ? "border-ui-bold bg-ui-hover text-ui-text font-semibold ring-1 ring-ui-bold"
                                : "border-ui-border bg-ui-surface hover:bg-ui-hover hover:border-ui-border-bold"
                            }`}
                          >
                            <div className="w-8 h-8 rounded-md overflow-hidden border border-ui-border bg-ui-surface-inset shrink-0 flex items-center justify-center mb-1">
                              <PixelAvatarSvg
                                config={{ ...config, mouth: opt.id, facialHair: "none", aura: "none" }}
                                size={32}
                              />
                            </div>
                            <span
                              className={`text-[8.5px] truncate w-full leading-tight ${
                                isSelected
                                  ? "text-ui-text font-semibold"
                                  : "text-ui-text-muted group-hover:text-ui-text"
                              }`}
                            >
                              {opt.label}
                            </span>
                            {isSelected && (
                              <div className="absolute top-1 right-1 w-3 h-3 rounded-full bg-ui-bold text-ui-text-inverse flex items-center justify-center text-[7px]">
                                <FaCheck />
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: HAIR & BEARD */}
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
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => updateConfig("hairStyle", opt.id)}
                            className={`group relative flex flex-col items-center justify-center w-[64px] h-[64px] p-1 rounded-lg border text-center transition-all cursor-pointer shrink-0 ${
                              isSelected
                                ? "border-ui-bold bg-ui-hover text-ui-text font-semibold ring-1 ring-ui-bold"
                                : "border-ui-border bg-ui-surface hover:bg-ui-hover hover:border-ui-border-bold"
                            }`}
                          >
                            <div className="w-8 h-8 rounded-md overflow-hidden border border-ui-border bg-ui-surface-inset shrink-0 flex items-center justify-center mb-1">
                              <PixelAvatarSvg
                                config={{ ...config, hairStyle: opt.id, headwear: "none", aura: "none" }}
                                size={32}
                              />
                            </div>
                            <span
                              className={`text-[8.5px] truncate w-full leading-tight ${
                                isSelected
                                  ? "text-ui-text font-semibold"
                                  : "text-ui-text-muted group-hover:text-ui-text"
                              }`}
                            >
                              {opt.label}
                            </span>
                            {isSelected && (
                              <div className="absolute top-1 right-1 w-3 h-3 rounded-full bg-ui-bold text-ui-text-inverse flex items-center justify-center text-[7px]">
                                <FaCheck />
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Hair Color Palette */}
                  <div className="flex flex-col gap-1.5 pt-3 border-t border-ui-border">
                    <div className="flex items-center gap-2">
                      <label className="text-xs font-semibold text-ui-text-heading">
                        Color
                      </label>
                      <span className="text-[11px] text-ui-text-muted">
                        {HAIR_PALETTES[config.hairColor]?.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {(Object.keys(HAIR_PALETTES) as HairColor[]).map(
                        (colorKey) => {
                          const pal = HAIR_PALETTES[colorKey];
                          const isSelected = config.hairColor === colorKey;
                          return (
                            <button
                              key={colorKey}
                              type="button"
                              title={pal.label}
                              onClick={() =>
                                updateConfig("hairColor", colorKey)
                              }
                              style={{ backgroundColor: pal.base }}
                              className={`w-5 h-5 rounded-full transition-all cursor-pointer hover:scale-110 shrink-0 ${
                                isSelected
                                  ? "ring-2 ring-offset-1.5 ring-ui-bold ring-offset-ui-surface scale-105"
                                  : "opacity-85 hover:opacity-100 border border-black/20"
                              }`}
                            />
                          );
                        },
                      )}
                    </div>
                  </div>

                  {/* Facial Hair */}
                  <div className="flex flex-col gap-1.5 pt-3 border-t border-ui-border">
                    <label className="text-xs font-semibold text-ui-text-heading">
                      Facial Hair
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {facialHairOptions.map((opt) => {
                        const isSelected = config.facialHair === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => updateConfig("facialHair", opt.id)}
                            className={`group relative flex flex-col items-center justify-center w-[64px] h-[64px] p-1 rounded-lg border text-center transition-all cursor-pointer shrink-0 ${
                              isSelected
                                ? "border-ui-bold bg-ui-hover text-ui-text font-semibold ring-1 ring-ui-bold"
                                : "border-ui-border bg-ui-surface hover:bg-ui-hover hover:border-ui-border-bold"
                            }`}
                          >
                            <div className="w-8 h-8 rounded-md overflow-hidden border border-ui-border bg-ui-surface-inset shrink-0 flex items-center justify-center mb-1">
                              <PixelAvatarSvg
                                config={{
                                  ...config,
                                  facialHair: opt.id,
                                  headwear: "none",
                                  glasses: "none",
                                  accessory: "none",
                                }}
                                size={32}
                              />
                            </div>
                            <span
                              className={`text-[8.5px] truncate w-full leading-tight ${
                                isSelected
                                  ? "text-ui-text font-semibold"
                                  : "text-ui-text-muted group-hover:text-ui-text"
                              }`}
                            >
                              {opt.label}
                            </span>
                            {isSelected && (
                              <div className="absolute top-1 right-1 w-3 h-3 rounded-full bg-ui-bold text-ui-text-inverse flex items-center justify-center text-[7px]">
                                <FaCheck />
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: HEADWEAR & GLASSES */}
              {activeTab === "headwear" && (
                <div className="flex flex-col gap-3.5">
                  {/* Headwear Style */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-ui-text-heading">
                      Hats & Headgear
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {headwearOptions.map((opt) => {
                        const isSelected = config.headwear === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => updateConfig("headwear", opt.id)}
                            className={`group relative flex flex-col items-center justify-center w-[64px] h-[64px] p-1 rounded-lg border text-center transition-all cursor-pointer shrink-0 ${
                              isSelected
                                ? "border-ui-bold bg-ui-hover text-ui-text font-semibold ring-1 ring-ui-bold"
                                : "border-ui-border bg-ui-surface hover:bg-ui-hover hover:border-ui-border-bold"
                            }`}
                          >
                            <div className="w-8 h-8 rounded-md overflow-hidden border border-ui-border bg-ui-surface-inset shrink-0 flex items-center justify-center mb-1">
                              <PixelAvatarSvg
                                config={{ ...config, headwear: opt.id, aura: "none" }}
                                size={32}
                              />
                            </div>
                            <span
                              className={`text-[8.5px] truncate w-full leading-tight ${
                                isSelected
                                  ? "text-ui-text font-semibold"
                                  : "text-ui-text-muted group-hover:text-ui-text"
                              }`}
                            >
                              {opt.label}
                            </span>
                            {isSelected && (
                              <div className="absolute top-1 right-1 w-3 h-3 rounded-full bg-ui-bold text-ui-text-inverse flex items-center justify-center text-[7px]">
                                <FaCheck />
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Headwear Color Swatches */}
                  {config.headwear !== "none" && (
                    <div className="flex flex-col gap-1.5 pt-3 border-t border-ui-border">
                      <div className="flex items-center gap-2">
                        <label className="text-xs font-semibold text-ui-text-heading">
                          Color
                        </label>
                        <span className="text-[11px] text-ui-text-muted">
                          {HEADWEAR_PALETTES[config.headwearColor]?.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {(Object.keys(HEADWEAR_PALETTES) as HeadwearColor[]).map(
                          (colorKey) => {
                            const pal = HEADWEAR_PALETTES[colorKey];
                            const isSelected = config.headwearColor === colorKey;
                            return (
                              <button
                                key={colorKey}
                                type="button"
                                title={pal.label}
                                onClick={() =>
                                  updateConfig("headwearColor", colorKey)
                                }
                                style={{ backgroundColor: pal.base }}
                                className={`w-5 h-5 rounded-full transition-all cursor-pointer hover:scale-110 shrink-0 ${
                                  isSelected
                                    ? "ring-2 ring-offset-1.5 ring-ui-bold ring-offset-ui-surface scale-105"
                                    : "opacity-85 hover:opacity-100 border border-black/20"
                                }`}
                              />
                            );
                          },
                        )}
                      </div>
                    </div>
                  )}

                  {/* Glasses & Shades */}
                  <div className="flex flex-col gap-1.5 pt-3 border-t border-ui-border">
                    <label className="text-xs font-semibold text-ui-text-heading">
                      Glasses & Shades
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {glassesOptions.map((opt) => {
                        const isSelected = config.glasses === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => updateConfig("glasses", opt.id)}
                            className={`group relative flex flex-col items-center justify-center w-[64px] h-[64px] p-1 rounded-lg border text-center transition-all cursor-pointer shrink-0 ${
                              isSelected
                                ? "border-ui-bold bg-ui-hover text-ui-text font-semibold ring-1 ring-ui-bold"
                                : "border-ui-border bg-ui-surface hover:bg-ui-hover hover:border-ui-border-bold"
                            }`}
                          >
                            <div className="w-8 h-8 rounded-md overflow-hidden border border-ui-border bg-ui-surface-inset shrink-0 flex items-center justify-center mb-1">
                              <PixelAvatarSvg
                                config={{ ...config, glasses: opt.id, aura: "none" }}
                                size={32}
                              />
                            </div>
                            <span
                              className={`text-[8.5px] truncate w-full leading-tight ${
                                isSelected
                                  ? "text-ui-text font-semibold"
                                  : "text-ui-text-muted group-hover:text-ui-text"
                              }`}
                            >
                              {opt.label}
                            </span>
                            {isSelected && (
                              <div className="absolute top-1 right-1 w-3 h-3 rounded-full bg-ui-bold text-ui-text-inverse flex items-center justify-center text-[7px]">
                                <FaCheck />
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Glasses Frame Color */}
                  {config.glasses !== "none" && (
                    <div className="flex flex-col gap-1.5 pt-3 border-t border-ui-border">
                      <div className="flex items-center gap-2">
                        <label className="text-xs font-semibold text-ui-text-heading">
                          Tint
                        </label>
                        <span className="text-[11px] text-ui-text-muted">
                          {GLASSES_PALETTES[config.glassesColor]?.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {(Object.keys(GLASSES_PALETTES) as GlassesColor[]).map(
                          (colorKey) => {
                            const pal = GLASSES_PALETTES[colorKey];
                            const isSelected = config.glassesColor === colorKey;
                            return (
                              <button
                                key={colorKey}
                                type="button"
                                title={pal.label}
                                onClick={() =>
                                  updateConfig("glassesColor", colorKey)
                                }
                                style={{ backgroundColor: pal.lens }}
                                className={`w-5 h-5 rounded-full transition-all cursor-pointer hover:scale-110 shrink-0 ${
                                  isSelected
                                    ? "ring-2 ring-offset-1.5 ring-ui-bold ring-offset-ui-surface scale-105"
                                    : "opacity-85 hover:opacity-100 border border-black/20"
                                }`}
                              />
                            );
                          },
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 5: BACKDROP & FX */}
              {activeTab === "backdrop" && (
                <div className="flex flex-col gap-3.5">
                  {/* Background Color */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-ui-text-heading">
                      Backdrop Color
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {backgroundOptions.map((opt) => {
                        const isSelected = config.background === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => updateConfig("background", opt.id)}
                            className={`group relative flex flex-col items-center justify-center w-[64px] h-[64px] p-1 rounded-lg border text-center transition-all cursor-pointer shrink-0 ${
                              isSelected
                                ? "border-ui-bold bg-ui-hover text-ui-text font-semibold ring-1 ring-ui-bold"
                                : "border-ui-border bg-ui-surface hover:bg-ui-hover hover:border-ui-border-bold"
                            }`}
                          >
                            <div
                              className="w-8 h-8 rounded-md overflow-hidden border border-black/20 shrink-0 mb-1 shadow-2xs"
                              style={{ backgroundColor: opt.color }}
                            />
                            <span
                              className={`text-[8.5px] truncate w-full leading-tight ${
                                isSelected
                                  ? "text-ui-text font-semibold"
                                  : "text-ui-text-muted group-hover:text-ui-text"
                              }`}
                            >
                              {opt.label}
                            </span>
                            {isSelected && (
                              <div className="absolute top-1 right-1 w-3 h-3 rounded-full bg-ui-bold text-ui-text-inverse flex items-center justify-center text-[7px]">
                                <FaCheck />
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Aura / Effects */}
                  <div className="flex flex-col gap-1.5 pt-3 border-t border-ui-border">
                    <label className="text-xs font-semibold text-ui-text-heading">
                      Effects
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {auraOptions.map((opt) => {
                        const isSelected = config.aura === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => updateConfig("aura", opt.id)}
                            className={`group relative flex flex-col items-center justify-center w-[64px] h-[64px] p-1 rounded-lg border text-center transition-all cursor-pointer shrink-0 ${
                              isSelected
                                ? "border-ui-bold bg-ui-hover text-ui-text font-semibold ring-1 ring-ui-bold"
                                : "border-ui-border bg-ui-surface hover:bg-ui-hover hover:border-ui-border-bold"
                            }`}
                          >
                            <div className="w-8 h-8 rounded-md overflow-hidden border border-ui-border bg-ui-surface-inset shrink-0 flex items-center justify-center mb-1">
                              <PixelAvatarSvg
                                config={{ ...config, aura: opt.id }}
                                size={32}
                              />
                            </div>
                            <span
                              className={`text-[8.5px] truncate w-full leading-tight ${
                                isSelected
                                  ? "text-ui-text font-semibold"
                                  : "text-ui-text-muted group-hover:text-ui-text"
                              }`}
                            >
                              {opt.label}
                            </span>
                            {isSelected && (
                              <div className="absolute top-1 right-1 w-3 h-3 rounded-full bg-ui-bold text-ui-text-inverse flex items-center justify-center text-[7px]">
                                <FaCheck />
                              </div>
                            )}
                          </button>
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
            <OutlineButton onClick={onClose}>
              Cancel
            </OutlineButton>
            <DarkButton onClick={handleSave}>
              Save Avatar
            </DarkButton>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default AvatarStudioModal;
