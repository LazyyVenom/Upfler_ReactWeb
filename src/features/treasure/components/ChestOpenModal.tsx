import React, { useState } from "react";
import Modal from "@/shared/components/Modal/Modal";
import type { ChestTierApi, ChestOpeningResult } from "../types/treasure";
import { CHEST_CONFIGS } from "../data/treasureCatalog";
import { useTreasureStore } from "../store/treasureStore";
import ChestSvg from "./ChestSvg";
import CollectibleCardView from "./CollectibleCardView";
import { Button } from "@/shared/components/Button";
import {
  FaChevronLeft,
  FaChevronRight,
} from "react-icons/fa6";
import { IoSparkles } from "react-icons/io5";

interface ChestOpenModalProps {
  tier: ChestTierApi | null;
  isOpen: boolean;
  onClose: () => void;
}

type ModalStage = "ready" | "opening" | "revealing" | "summary";

export const ChestOpenModal: React.FC<ChestOpenModalProps> = ({
  tier,
  isOpen,
  onClose,
}) => {
  const openChestAction = useTreasureStore((s) => s.openChest);
  const chestCounts = useTreasureStore((s) => s.chestCounts);
  const error = useTreasureStore((s) => s.error);

  const [stage, setStage] = useState<ModalStage>("ready");
  const [openingResult, setOpeningResult] = useState<ChestOpeningResult | null>(
    null
  );
  const [activeCardIndex, setActiveCardIndex] = useState<number>(0);
  const [flippedCardIds, setFlippedCardIds] = useState<Set<number>>(new Set());
  const [chestSvgState, setChestSvgState] = useState<"closed" | "opening" | "open">("closed");

  // Reset state whenever modal opens or tier changes
  const [prevOpenState, setPrevOpenState] = useState({ isOpen, tier });
  if (prevOpenState.isOpen !== isOpen || prevOpenState.tier !== tier) {
    setPrevOpenState({ isOpen, tier });
    if (isOpen && tier) {
      setStage("ready");
      setOpeningResult(null);
      setActiveCardIndex(0);
      setFlippedCardIds(new Set());
      setChestSvgState("closed");
    }
  }

  if (!isOpen || !tier) return null;

  const config = CHEST_CONFIGS[tier];
  const availableChests = chestCounts[tier] || 0;

  const handleStartOpening = () => {
    if (availableChests <= 0 || stage === "opening") return;

    // 1. Trigger lid ajar & unlock feedback
    setStage("opening");
    setChestSvgState("opening");

    // 2. Open lid smoothly after 280ms
    setTimeout(() => {
      setChestSvgState("open");
    }, 280);

    const minDelay = new Promise((resolve) => setTimeout(resolve, 800));
    void Promise.all([openChestAction(tier), minDelay]).then(([result]) => {
      if (result) {
        setOpeningResult(result);
        setActiveCardIndex(0);
        setFlippedCardIds(new Set());
        setStage("revealing");
      } else {
        setChestSvgState("closed");
        setStage("ready");
      }
    });
  };

  const handleFlipCard = (index: number) => {
    setFlippedCardIds((prev) => {
      const next = new Set(prev);
      next.add(index);
      if (openingResult && next.size >= openingResult.allDrawn.length) {
        setTimeout(() => {
          setStage("summary");
        }, 500);
      }
      return next;
    });
  };

  const handleCardClick = () => {
    if (!openingResult) return;
    const isFlipped = flippedCardIds.has(activeCardIndex);
    if (!isFlipped) {
      handleFlipCard(activeCardIndex);
    } else if (activeCardIndex === openingResult.allDrawn.length - 1) {
      onClose();
    } else {
      setActiveCardIndex((i) => i + 1);
    }
  };

  const totalCards = openingResult?.allDrawn.length || 0;
  const isAllFlipped =
    openingResult && flippedCardIds.size >= openingResult.allDrawn.length;
  const isRevealing = stage === "revealing" || stage === "summary";

  return (
    <Modal
      onClose={onClose}
      label={config.name}
      className="max-w-md w-full text-center"
    >
      <div className="flex flex-col items-center justify-between p-2 min-h-[440px] w-full">
        {/* Top Header Bar (Consistent across all stages) */}
        <div className="flex items-center justify-between w-full pb-2.5 border-b border-ui-border">
          <span className="text-sm font-bold text-ui-text-heading">
            {config.name}
          </span>
          <span className="px-2.5 py-0.5 rounded-lg text-xs font-bold bg-ui-surface-raised border border-ui-border text-ui-text">
            x{availableChests}
          </span>
        </div>

        {/* ================= STATE 1: PRE-OPEN & OPENING ================= */}
        {!isRevealing && (
          <div className="flex flex-col items-center justify-center flex-1 w-full gap-4 py-4 animate-in fade-in duration-300">
            {/* Centered Interactive Chest */}
            <div
              className={`relative cursor-pointer transition-transform duration-300 ${
                stage === "opening"
                  ? "scale-105"
                  : "hover:scale-105 active:scale-95"
              }`}
              onClick={stage === "ready" ? handleStartOpening : undefined}
            >
              <ChestSvg
                tier={tier}
                state={chestSvgState}
                size={140}
              />
            </div>

            {error && <p className="text-xs text-ui-danger">{error}</p>}

            {/* Open Button */}
            <div className="w-full max-w-xs pt-2">
              <Button
                variant="primary"
                size="md"
                fullWidth
                disabled={availableChests <= 0 || stage === "opening"}
                onClick={handleStartOpening}
              >
                {stage === "opening"
                  ? "Opening..."
                  : availableChests > 0
                  ? `Open Chest`
                  : "No Chests Left"}
              </Button>
            </div>
          </div>
        )}

        {/* ================= STATE 2: REVEALED CARD DECK ================= */}
        {isRevealing && openingResult && (
          <div className="flex flex-col items-center justify-between flex-1 w-full gap-2 py-2 animate-in fade-in duration-300">
            {/* New Unlock Celebration Alert */}
            {openingResult.newUnlocks.length > 0 && isAllFlipped && (
              <div className="w-full p-2 rounded-xl bg-ui-success/10 border border-ui-success/25 flex items-center justify-center gap-2 text-xs font-semibold text-ui-success">
                <IoSparkles size={12} />
                <span>
                  {openingResult.newUnlocks.length} New Item{openingResult.newUnlocks.length > 1 ? "s" : ""} Unlocked!
                </span>
              </div>
            )}

            {/* Center Stacked Deck Arena */}
            <div className="relative w-[230px] h-[330px] flex items-center justify-center my-auto select-none mx-auto">
              {openingResult.allDrawn.map((drawn, idx) => {
                const isCurrent = idx === activeCardIndex;
                const isFlipped = flippedCardIds.has(idx);
                const offset = idx - activeCardIndex;

                let transformStyle = "";
                let zIndex = 10;
                let opacity = 1;

                if (offset === 0) {
                  // Active Card (Front of stack)
                  transformStyle = "translateY(0px) scale(1)";
                  zIndex = 30;
                  opacity = 1;
                } else if (offset > 0 && offset <= 2) {
                  // Cards stacked behind (waiting to be viewed)
                  const yOffset = offset * 7;
                  const scale = 1 - offset * 0.04;
                  transformStyle = `translateY(${yOffset}px) scale(${scale})`;
                  zIndex = 30 - offset;
                  opacity = 0.85 - offset * 0.2;
                } else if (offset < 0) {
                  // Previous / passed cards (float above and glide smoothly down when returning)
                  const yOffset = offset * 14;
                  const scale = 1 + offset * 0.03;
                  transformStyle = `translateY(${yOffset}px) scale(${Math.max(0.92, scale)})`;
                  zIndex = 35 + offset;
                  opacity = 0;
                } else {
                  // Far background cards
                  transformStyle = "translateY(16px) scale(0.88)";
                  zIndex = 1;
                  opacity = 0;
                }

                return (
                  <div
                    key={idx}
                    className={`absolute inset-0 flex items-center justify-center transition-all duration-320 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform select-none ${
                      isCurrent ? "cursor-pointer" : "pointer-events-none"
                    }`}
                    style={{
                      transform: transformStyle,
                      zIndex,
                      opacity,
                    }}
                    onClick={isCurrent ? handleCardClick : undefined}
                  >
                    <CollectibleCardView
                      card={drawn.card}
                      currentCount={
                        isFlipped ? drawn.newCount : drawn.previousCount
                      }
                      isFlipped={isFlipped}
                      isInteractive={isCurrent}
                      onFlip={() => handleFlipCard(idx)}
                      onClick={isCurrent ? handleCardClick : undefined}
                      size="md"
                      showProgress={true}
                    />
                  </div>
                );
              })}
            </div>

            {/* Deck Navigation & Indicators */}
            <div className="flex items-center justify-between w-full max-w-[260px] gap-2 pt-1">
              <Button
                variant="outline"
                size="xs"
                disabled={activeCardIndex <= 0}
                onClick={() => setActiveCardIndex((i) => Math.max(0, i - 1))}
                icon={<FaChevronLeft size={10} />}
                title="Previous card"
              />

              {/* Dots for each card in the deck */}
              <div className="flex items-center gap-1.5">
                {openingResult.allDrawn.map((_, idx) => {
                  const isFlipped = flippedCardIds.has(idx);
                  const isCurrent = idx === activeCardIndex;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveCardIndex(idx)}
                      className={`transition-all rounded-full cursor-pointer ${
                        isCurrent
                          ? "w-4 h-1.5 bg-ui-text"
                          : isFlipped
                          ? "w-1.5 h-1.5 bg-ui-success/80"
                          : "w-1.5 h-1.5 bg-ui-border"
                      }`}
                      title={`Go to Card ${idx + 1}`}
                    />
                  );
                })}
              </div>

              <Button
                variant="outline"
                size="xs"
                disabled={activeCardIndex >= totalCards - 1}
                onClick={() =>
                  setActiveCardIndex((i) => Math.min(totalCards - 1, i + 1))
                }
                icon={<FaChevronRight size={10} />}
                title="Next card"
              />
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};

export default ChestOpenModal;
