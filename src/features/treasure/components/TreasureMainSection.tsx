import React, { useState } from "react";
import { useTreasureStore } from "../store/treasureStore";
import { CHEST_CONFIGS } from "../data/treasureCatalog";
import type { ChestTier } from "../types/treasure";
import ChestSvg from "./ChestSvg";
import ChestOpenModal from "./ChestOpenModal";
import CardAlbumView from "./CardAlbumView";
import PageHeader from "@/shared/components/PageHeader/PageHeader";
import { Button } from "@/shared/components/Button";
import { FaPaw, FaUserTie, FaBoxesPacking } from "react-icons/fa6";
import { IoSparkles } from "react-icons/io5";

type ActiveTab = "chests" | "album";

export const TreasureMainSection: React.FC = () => {
  const chestCounts = useTreasureStore((s) => s.chestCounts);
  const refillTestChests = useTreasureStore((s) => s.refillTestChests);
  const claimDailyChest = useTreasureStore((s) => s.claimDailyChest);
  const canClaimDaily = useTreasureStore((s) => s.canClaimDailyChest());

  const [activeTab, setActiveTab] = useState<ActiveTab>("chests");
  const [openingTier, setOpeningTier] = useState<ChestTier | null>(null);
  const [dailyFeedback, setDailyFeedback] = useState<string | null>(null);

  const handleClaimDaily = () => {
    const res = claimDailyChest();
    if (res.success) {
      setDailyFeedback(`Claimed 1 Free ${CHEST_CONFIGS[res.tier].name}! ✨`);
      setTimeout(() => setDailyFeedback(null), 3000);
    }
  };

  return (
    <div className="flex flex-col gap-5 w-full text-left">
      {/* Clean Page Header */}
      <PageHeader
        title="Treasures"
        actions={
          <div className="flex items-center gap-2">
            {canClaimDaily ? (
              <Button
                variant="primary"
                size="sm"
                onClick={handleClaimDaily}
                className="flex items-center gap-1.5 text-xs font-bold"
              >
                <IoSparkles />
                <span>Daily Free Chest</span>
              </Button>
            ) : (
              <span className="px-3 py-1.5 rounded-xl border border-ui-border bg-ui-surface-inset text-xs font-semibold text-ui-text-muted">
                Daily Claimed &check;
              </span>
            )}

            <Button
              variant="secondary"
              size="sm"
              onClick={refillTestChests}
              className="flex items-center gap-1.5 text-xs font-bold"
              title="Add test chests"
            >
              <FaBoxesPacking />
              <span>+ Refill</span>
            </Button>
          </div>
        }
      />

      {dailyFeedback && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold text-center">
          {dailyFeedback}
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-ui-border pb-2">
        <button
          type="button"
          onClick={() => setActiveTab("chests")}
          className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === "chests"
              ? "bg-ui-bold text-ui-text-inverse shadow-xs"
              : "text-ui-text-muted hover:text-ui-text hover:bg-ui-surface-raised"
          }`}
        >
          Open Chests
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("album")}
          className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === "album"
              ? "bg-ui-bold text-ui-text-inverse shadow-xs"
              : "text-ui-text-muted hover:text-ui-text hover:bg-ui-surface-raised"
          }`}
        >
          Card Album
        </button>
      </div>

      {/* ================= TAB 1: CHESTS ================= */}
      {activeTab === "chests" && (
        <div className="flex flex-col gap-5">
          {/* 3 Chests Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(["wooden", "iron", "gold"] as const).map((tier) => {
              const cfg = CHEST_CONFIGS[tier];
              const count = chestCounts[tier] || 0;

              return (
                <div
                  key={tier}
                  className="flex flex-col justify-between p-5 rounded-2xl border border-ui-border bg-ui-surface hover:border-ui-border-bold transition-colors text-left"
                >
                  {/* Top Bar: Title & Available Count */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-extrabold text-ui-text-heading">
                      {cfg.name}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-lg text-[11px] font-bold border ${
                        count > 0
                          ? "bg-ui-surface-raised text-ui-text border-ui-border"
                          : "bg-ui-surface-inset text-ui-text-muted border-dashed border-ui-border"
                      }`}
                    >
                      {count} Available
                    </span>
                  </div>

                  {/* Center Interactive Chest Display */}
                  <div
                    className="flex items-center justify-center py-6 cursor-pointer hover:scale-105 transition-transform"
                    onClick={() => setOpeningTier(tier)}
                  >
                    <ChestSvg tier={tier} state="closed" size={120} />
                  </div>

                  {/* Drops summary */}
                  <div className="flex flex-col gap-3">
                    <div className="p-2.5 rounded-xl border border-ui-border bg-ui-surface-inset flex items-center justify-between text-xs font-bold">
                      <span className="text-cyan-500 flex items-center gap-1.5">
                        <FaUserTie size={11} /> {cfg.skinCardsCount} Skin Card{cfg.skinCardsCount > 1 ? "s" : ""}
                      </span>
                      <span className="text-amber-500 flex items-center gap-1.5">
                        <FaPaw size={11} /> {cfg.petCardsCount} Pet Card{cfg.petCardsCount > 1 ? "s" : ""}
                      </span>
                    </div>

                    <Button
                      variant={count > 0 ? "primary" : "secondary"}
                      onClick={() => setOpeningTier(tier)}
                      className="w-full text-xs font-bold py-2"
                    >
                      {count > 0 ? "Open Chest" : "Inspect Chest"}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick info note */}
          <div className="p-4 rounded-xl border border-ui-border bg-ui-surface-raised flex items-center justify-between text-xs text-ui-text-muted">
            <span>
              💡 <strong>Tip:</strong> Collect <strong>4 cards</strong> of any skin or pet to unlock it permanently.
            </span>
            <button
              type="button"
              onClick={() => setActiveTab("album")}
              className="text-xs font-bold text-ui-accent hover:underline cursor-pointer"
            >
              View Card Album &rarr;
            </button>
          </div>
        </div>
      )}

      {/* ================= TAB 2: CARD ALBUM ================= */}
      {activeTab === "album" && <CardAlbumView />}

      {/* Opening Modal */}
      <ChestOpenModal
        tier={openingTier}
        isOpen={!!openingTier}
        onClose={() => setOpeningTier(null)}
      />
    </div>
  );
};

export default TreasureMainSection;
