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
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold border border-ui-border bg-ui-surface-inset text-ui-text-secondary capitalize flex items-center gap-1.5">
                {card.category === "pet" ? (
                  <>
                    <FaPaw size={11} className="text-amber-300/70" />
                    <span>Pets</span>
                  </>
                ) : (
                  <>
                    <FaUserTie size={11} className="text-cyan-300/70" />
                    <span>Skin: {card.slot || "Cosmetic"}</span>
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
              <div className="p-3 rounded-xl border border-ui-border bg-ui-surface-raised flex items-start gap-2.5">
                <FaWandMagicSparkles className="shrink-0 mt-0.5 text-ui-text-muted" />
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-ui-text">
                    Special Trait
                  </span>
                  <span className="text-xs text-ui-text-secondary font-normal">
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
                <span className="text-xs font-bold text-ui-text">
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

              <span className="text-[11px] text-ui-text-muted flex items-center gap-1.5">
                {isUnlocked ? (
                  <>
                    <FaCheck size={11} className="text-emerald-400 shrink-0" />
                    <span>4 cards collected! This item is fully unlocked and ready to equip.</span>
                  </>
                ) : (
                  <>
                    <FaLock size={11} className="text-ui-text-muted shrink-0" />
                    <span>Collect {cardsNeeded} more card{cardsNeeded > 1 ? "s" : ""} from Wooden, Iron, or Gold chests to unlock.</span>
                  </>
                )}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-ui-border">
            <Button variant="ghost" size="sm" onClick={onClose}>
              Close
            </Button>
            {isUnlocked ? (
              <Button
                variant="primary"
                size="sm"
                onClick={handleAction}
                leftIcon={<FaCheck size={12} />}
                rightIcon={<FaArrowUpRightFromSquare size={11} />}
              >
                {card.category === "pet"
                  ? "Go to Pet Sanctuary"
                  : "Go to Avatar Studio"}
              </Button>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={onClose}
                icon={<FaLock size={12} />}
              >
                Find in Chests
              </Button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default CardInspectModal;
