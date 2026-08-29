import React from "react";
import Modal from "@/shared/components/Modal/Modal";
import type { CollectibleCard } from "../types/treasure";
import CollectibleCardView from "./CollectibleCardView";
import { Button } from "@/shared/components/Button";
import { useNavigate } from "react-router-dom";
import {
  FaCheck,
  FaLock,
  FaArrowUpRightFromSquare,
  FaWandMagicSparkles,
  FaPaw,
  FaUserTie,
} from "react-icons/fa6";

interface CardInspectModalProps {
  card: CollectibleCard | null;
  currentCount: number;
  isOpen: boolean;
  onClose: () => void;
  onOpenAvatarStudio?: () => void;
  onOpenPetSanctuary?: () => void;
}

export const CardInspectModal: React.FC<CardInspectModalProps> = ({
  card,
  currentCount,
  isOpen,
  onClose,
  onOpenAvatarStudio,
  onOpenPetSanctuary,
}) => {
  const navigate = useNavigate();
  if (!isOpen || !card) return null;

  const isUnlocked = currentCount >= card.requiredCount;
  const cardsNeeded = Math.max(0, card.requiredCount - currentCount);

  const handleAction = () => {
    onClose();
    if (card.category === "pet") {
      if (onOpenPetSanctuary) {
        onOpenPetSanctuary();
      } else {
        navigate("/pets");
      }
    } else {
      if (onOpenAvatarStudio) {
        onOpenAvatarStudio();
      } else {
        navigate("/settings");
      }
    }
  };

  return (
    <Modal
      onClose={onClose}
      label="Card Details"
      className="max-w-xl w-full text-left"
    >
      <div className="flex flex-col md:flex-row items-center md:items-start gap-6 pt-2">
        {/* Left: Big 3D Card Display */}
        <div className="shrink-0 flex flex-col items-center">
          <CollectibleCardView
            card={card}
            currentCount={currentCount}
            isFlipped={true}
            size="lg"
            showProgress={true}
          />
        </div>

        {/* Right: Detailed Card Lore & Unlock Status */}
        <div className="flex-1 flex flex-col justify-between self-stretch gap-4">
          <div className="flex flex-col gap-3">
            {/* Category Banner */}
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-bold border capitalize flex items-center gap-1.5 ${
                  card.category === "pet"
                    ? "bg-amber-500/15 text-amber-400 border-amber-500/30"
                    : "bg-cyan-500/15 text-cyan-400 border-cyan-500/30"
                }`}
              >
                {card.category === "pet" ? (
                  <>
                    <FaPaw size={11} />
                    <span>Pet Companion Card</span>
                  </>
                ) : (
                  <>
                    <FaUserTie size={11} />
                    <span>Skin Card: {card.slot || "Cosmetic"}</span>
                  </>
                )}
              </span>
            </div>

            {/* Title & Lore */}
            <div>
              <h3 className="text-xl font-black text-ui-text-heading">
                {card.name}
              </h3>
              <p className="text-xs text-ui-text-secondary mt-1.5 leading-relaxed">
                {card.description}
              </p>
            </div>

            {/* Perk / Bonus info */}
            {card.perkSummary && (
              <div
                className={`p-3 rounded-xl border flex items-start gap-2.5 ${
                  card.category === "pet"
                    ? "bg-amber-500/10 border-amber-500/25"
                    : "bg-cyan-500/10 border-cyan-500/25"
                }`}
              >
                <FaWandMagicSparkles
                  className={`shrink-0 mt-0.5 ${
                    card.category === "pet" ? "text-amber-400" : "text-cyan-400"
                  }`}
                />
                <div className="flex flex-col">
                  <span
                    className={`text-xs font-bold ${
                      card.category === "pet" ? "text-amber-400" : "text-cyan-400"
                    }`}
                  >
                    Special Ability / Trait
                  </span>
                  <span className="text-xs text-ui-text font-medium">
                    {card.perkSummary}
                  </span>
                </div>
              </div>
            )}

            {/* Card Collection Gauge */}
            <div className="p-3.5 rounded-xl border border-ui-border bg-ui-surface-raised flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-ui-text">
                  Unlock Condition
                </span>
                <span
                  className={`text-xs font-black ${
                    isUnlocked
                      ? "text-emerald-500"
                      : card.category === "pet"
                      ? "text-amber-400"
                      : "text-cyan-400"
                  }`}
                >
                  {currentCount} / {card.requiredCount} Cards
                </span>
              </div>

              {/* Progress visual bar */}
              <div className="w-full bg-ui-surface-inset h-2 rounded-full overflow-hidden border border-ui-border">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    isUnlocked ? "bg-emerald-500" : "bg-amber-500"
                  }`}
                  style={{
                    width: `${Math.min(100, (currentCount / card.requiredCount) * 100)}%`,
                  }}
                />
              </div>

              <span className="text-[11px] text-ui-text-muted">
                {isUnlocked
                  ? "✨ 4 cards collected! This item is fully unlocked and ready to equip."
                  : `🔒 Collect ${cardsNeeded} more card${cardsNeeded > 1 ? "s" : ""} from Wooden, Iron, or Gold chests to unlock.`}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-ui-border">
            <Button variant="ghost" onClick={onClose}>
              Close
            </Button>
            {isUnlocked ? (
              <Button
                variant="primary"
                onClick={handleAction}
                className="flex items-center gap-2"
              >
                <FaCheck />
                <span>
                  {card.category === "pet"
                    ? "Go to Pet Sanctuary"
                    : "Go to Avatar Studio"}
                </span>
                <FaArrowUpRightFromSquare size={11} />
              </Button>
            ) : (
              <Button
                variant="secondary"
                onClick={onClose}
                className="flex items-center gap-2"
              >
                <FaLock />
                <span>Find in Chests</span>
              </Button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default CardInspectModal;
