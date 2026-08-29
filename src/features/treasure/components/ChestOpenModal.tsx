import React, { useState, useEffect } from "react";
import Modal from "@/shared/components/Modal/Modal";
import type { ChestTier, ChestOpeningResult } from "../types/treasure";
import { CHEST_CONFIGS } from "../data/treasureCatalog";
import { useTreasureStore } from "../store/treasureStore";
import ChestSvg from "./ChestSvg";
import CollectibleCardView from "./CollectibleCardView";
import { Button } from "@/shared/components/Button";
import {
  FaGift,
  FaRotate,
  FaCheck,
  FaChevronLeft,
  FaChevronRight,
} from "react-icons/fa6";
import { IoSparkles } from "react-icons/io5";

interface ChestOpenModalProps {
  tier: ChestTier | null;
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

  const [stage, setStage] = useState<ModalStage>("ready");
  const [openingResult, setOpeningResult] = useState<ChestOpeningResult | null>(
    null
  );
  const [activeCardIndex, setActiveCardIndex] = useState<number>(0);
  const [flippedCardIds, setFlippedCardIds] = useState<Set<number>>(new Set());
  const [chestSvgState, setChestSvgState] = useState<"closed" | "opening" | "open">("closed");

  // Reset state whenever modal opens or tier changes
  useEffect(() => {
    if (isOpen && tier) {
      setStage("ready");
      setOpeningResult(null);
      setActiveCardIndex(0);
      setFlippedCardIds(new Set());
      setChestSvgState("closed");
    }
  }, [isOpen, tier]);

  if (!isOpen || !tier) return null;

  const config = CHEST_CONFIGS[tier];
  const availableChests = chestCounts[tier] || 0;

  const handleStartOpening = () => {
    if (availableChests <= 0) return;

    // 1. Trigger opening animation stage
    setStage("opening");
    setChestSvgState("opening");

    // Pop lid after 600ms
    setTimeout(() => {
      setChestSvgState("open");
    }, 600);

    // Call store action and transition to cards stage after 1200ms
    setTimeout(() => {
      const result = openChestAction(tier);
      if (result) {
        setOpeningResult(result);
        setActiveCardIndex(0);
        setFlippedCardIds(new Set());
        setStage("revealing");
      } else {
        setStage("ready");
      }
    }, 1300);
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
    } else if (activeCardIndex < openingResult.allDrawn.length - 1) {
      setActiveCardIndex((i) => i + 1);
    }
  };

  const handleRevealAll = () => {
    if (!openingResult) return;
    const allIndices = new Set<number>();
    openingResult.allDrawn.forEach((_, idx) => allIndices.add(idx));
    setFlippedCardIds(allIndices);
    setTimeout(() => {
      setStage("summary");
    }, 500);
  };

  const handleOpenAnother = () => {
    setStage("ready");
    setOpeningResult(null);
    setActiveCardIndex(0);
    setFlippedCardIds(new Set());
    setChestSvgState("closed");
    if (chestCounts[tier] > 0) {
      handleStartOpening();
    }
  };

  const isAllFlipped =
    openingResult && flippedCardIds.size >= openingResult.allDrawn.length;

  const totalCards = openingResult?.allDrawn.length || 0;

  return (
    <Modal
      onClose={onClose}
      label={config.name}
      className="max-w-xl w-full text-center"
    >
      <div className="flex flex-col items-center justify-center p-2 min-h-[420px]">
        {/* ================= STAGE 1: READY / PRE-OPEN ================= */}
        {stage === "ready" && (
          <div className="flex flex-col items-center gap-5 max-w-md my-auto animate-in fade-in zoom-in duration-300">
            {/* Chest Preview */}
            <div className="relative group cursor-pointer" onClick={handleStartOpening}>
              <ChestSvg
                tier={tier}
                state="closed"
                size={160}
                className="transform group-hover:scale-105 transition-transform duration-300"
              />
            </div>

            {/* Chest Info */}
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-black uppercase tracking-widest text-ui-accent">
                {config.subtitle}
              </span>
              <h3 className="text-2xl font-black text-ui-text-heading">
                {config.name}
              </h3>
              <p className="text-xs text-ui-text-secondary leading-relaxed px-4">
                {config.description}
              </p>
            </div>

            {/* Drops Breakdown Tag */}
            <div className="flex items-center gap-2 p-2.5 rounded-xl border border-ui-border bg-ui-surface-raised text-xs font-bold text-ui-text">
              <span className="flex items-center gap-1.5 text-cyan-500">
                🎴 {config.skinCardsCount} User Skin Card{config.skinCardsCount > 1 ? "s" : ""}
              </span>
              <span className="text-ui-text-muted">&bull;</span>
              <span className="flex items-center gap-1.5 text-amber-500">
                🐾 {config.petCardsCount} Pet Card{config.petCardsCount > 1 ? "s" : ""}
              </span>
              <span className="text-ui-text-muted">({config.totalCards} total)</span>
            </div>

            {/* Open Action Button */}
            <div className="flex flex-col items-center gap-2 w-full pt-2">
              <Button
                variant="primary"
                size="lg"
                disabled={availableChests <= 0}
                onClick={handleStartOpening}
                className="w-full max-w-xs shadow-lg flex items-center justify-center gap-2 text-sm font-extrabold"
              >
                <FaGift size={16} />
                <span>
                  {availableChests > 0
                    ? `Open Chest (${availableChests} Available)`
                    : "No Chests Available"}
                </span>
              </Button>

              {availableChests <= 0 && (
                <span className="text-[11px] text-ui-text-muted">
                  Use the Free Daily Chest or Refill Chests button in the vault!
                </span>
              )}
            </div>
          </div>
        )}

        {/* ================= STAGE 2: OPENING ANIMATION ================= */}
        {stage === "opening" && (
          <div className="flex flex-col items-center justify-center gap-6 my-auto py-8">
            <div className="relative animate-bounce duration-500">
              <ChestSvg
                tier={tier}
                state={chestSvgState}
                size={180}
                className="animate-pulse"
              />
            </div>

            <div className="flex flex-col items-center gap-1">
              <h3 className="text-lg font-black text-ui-text-heading flex items-center gap-2">
                <IoSparkles className="text-ui-accent animate-spin" />
                <span>Unlocking Treasure...</span>
              </h3>
              <p className="text-xs text-ui-text-muted">
                Drawing skin & companion cards...
              </p>
            </div>
          </div>
        )}

        {/* ================= STAGE 3 & 4: STACKED CARD DECK REVEAL ================= */}
        {(stage === "revealing" || stage === "summary") && openingResult && (
          <div className="flex flex-col items-center gap-4 w-full animate-in fade-in duration-300">
            {/* Header Status Bar */}
            <div className="flex items-center justify-between w-full pb-2 border-b border-ui-border">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-ui-accent/10 text-ui-accent">
                  <IoSparkles size={14} />
                </div>
                <div className="text-left">
                  <h4 className="text-sm font-extrabold text-ui-text-heading">
                    {stage === "summary"
                      ? "Deck Unlocked!"
                      : "Tap Card to Flip"}
                  </h4>
                  <span className="text-[11px] text-ui-text-muted">
                    Card {activeCardIndex + 1} of {totalCards} &bull; {flippedCardIds.size}/{totalCards} flipped
                  </span>
                </div>
              </div>

              {!isAllFlipped && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleRevealAll}
                  className="text-xs font-bold"
                >
                  Reveal All
                </Button>
              )}
            </div>

            {/* New Unlock Celebration Alert */}
            {openingResult.newUnlocks.length > 0 && isAllFlipped && (
              <div className="w-full p-2.5 rounded-xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center gap-2 text-xs font-black text-amber-500 animate-pulse">
                <IoSparkles />
                <span>
                  🎉 {openingResult.newUnlocks.length} ITEM{openingResult.newUnlocks.length > 1 ? "S" : ""} UNLOCKED! (4/4 Cards Reached)
                </span>
              </div>
            )}

            {/* ================= CENTER STACKED DECK ARENA ================= */}
            <div className="relative w-[230px] h-[330px] flex items-center justify-center my-2 select-none mx-auto">
              {/* Cards in the Stack */}
              {openingResult.allDrawn.map((drawn, idx) => {
                const isCurrent = idx === activeCardIndex;
                const isFlipped = flippedCardIds.has(idx);
                const offset = idx - activeCardIndex;

                // Stack 3D layering effect
                let transformStyle = "";
                let zIndex = 10;
                let opacity = 1;

                if (offset === 0) {
                  // Active Top Card
                  transformStyle = "translateY(0) scale(1) rotate(0deg)";
                  zIndex = 30;
                  opacity = 1;
                } else if (offset > 0 && offset <= 3) {
                  // Cards underneath (behind active)
                  const yOffset = offset * 6;
                  const scaleOffset = 1 - offset * 0.04;
                  const rot = offset % 2 === 1 ? offset * 1.5 : offset * -1.5;
                  transformStyle = `translateY(${yOffset}px) scale(${scaleOffset}) rotate(${rot}deg)`;
                  zIndex = 30 - offset;
                  opacity = 0.9 - offset * 0.15;
                } else if (offset < 0) {
                  // Cards already passed
                  transformStyle = "translateY(-12px) scale(0.9) rotate(-3deg)";
                  zIndex = 5;
                  opacity = 0;
                } else {
                  // Further cards
                  transformStyle = "translateY(18px) scale(0.85)";
                  zIndex = 1;
                  opacity = 0;
                }

                return (
                  <div
                    key={idx}
                    className={`absolute inset-0 flex items-center justify-center transition-all duration-300 ease-out select-none ${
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
                      isInteractive={isCurrent && !isFlipped}
                      isNewUnlock={isFlipped && drawn.isNewUnlock}
                      onFlip={() => handleFlipCard(idx)}
                      size="md"
                      showProgress={true}
                    />
                  </div>
                );
              })}
            </div>

            {/* Deck Navigation & Indicators */}
            <div className="flex items-center justify-between w-full max-w-[280px] gap-2 pt-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={activeCardIndex <= 0}
                onClick={() => setActiveCardIndex((i) => Math.max(0, i - 1))}
                className="px-2.5 py-1 text-xs"
                title="Previous card"
              >
                <FaChevronLeft size={10} />
              </Button>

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
                          ? "w-5 h-2 bg-ui-accent"
                          : isFlipped
                          ? "w-2 h-2 bg-emerald-500"
                          : "w-2 h-2 bg-ui-border-bold"
                      }`}
                      title={`Go to Card ${idx + 1}`}
                    />
                  );
                })}
              </div>

              <Button
                variant="secondary"
                size="sm"
                disabled={activeCardIndex >= totalCards - 1}
                onClick={() =>
                  setActiveCardIndex((i) => Math.min(totalCards - 1, i + 1))
                }
                className="px-2.5 py-1 text-xs"
                title="Next card"
              >
                <FaChevronRight size={10} />
              </Button>
            </div>

            {/* Bottom Actions Bar */}
            <div className="flex items-center justify-between w-full pt-3 border-t border-ui-border flex-wrap gap-2">
              <div className="text-left text-xs text-ui-text-muted">
                Chests remaining:{" "}
                <span className="font-extrabold text-ui-text">
                  {chestCounts[tier]} {config.name}s
                </span>
              </div>

              <div className="flex items-center gap-2">
                {chestCounts[tier] > 0 && isAllFlipped && (
                  <Button
                    variant="secondary"
                    onClick={handleOpenAnother}
                    className="flex items-center gap-1.5 text-xs font-bold"
                  >
                    <FaRotate size={12} />
                    <span>Open Another</span>
                  </Button>
                )}
                <Button
                  variant="primary"
                  onClick={onClose}
                  className="flex items-center gap-1.5 text-xs font-bold px-4"
                >
                  <FaCheck size={12} />
                  <span>Collect &amp; Finish</span>
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};

export default ChestOpenModal;
