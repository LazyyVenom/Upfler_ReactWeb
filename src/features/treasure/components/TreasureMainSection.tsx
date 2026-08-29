import React, { useState } from "react";
import { useTreasureStore } from "../store/treasureStore";
import { CHEST_CONFIGS } from "../data/treasureCatalog";
import type { ChestTier } from "../types/treasure";
import ChestSvg from "./ChestSvg";
import ChestOpenModal from "./ChestOpenModal";
import CardAlbumView from "./CardAlbumView";
import PageHeader from "@/shared/components/PageHeader/PageHeader";
import { Button } from "@/shared/components/Button";
import { FaBoxesPacking, FaLightbulb } from "react-icons/fa6";

type ActiveTab = "chests" | "album";

export const TreasureMainSection: React.FC = () => {
  const chestCounts = useTreasureStore((s) => s.chestCounts);
  const refillTestChests = useTreasureStore((s) => s.refillTestChests);

  const [activeTab, setActiveTab] = useState<ActiveTab>("chests");
  const [openingTier, setOpeningTier] = useState<ChestTier | null>(null);

  return (
    <div className="flex flex-col gap-5 w-full text-left">
      {/* Clean Page Header */}
      <PageHeader
        title="Treasures"
        actions={
          <Button
            variant="outline"
            size="sm"
            icon={<FaBoxesPacking size={13} />}
            onClick={refillTestChests}
            title="Add test chests"
          >
            + Refill
          </Button>
        }
      />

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
                  onClick={() => setOpeningTier(tier)}
                  className="flex flex-col justify-between p-5 rounded-2xl border border-ui-border bg-ui-surface hover:border-ui-border-bold hover:bg-ui-surface-raised transition-all text-left cursor-pointer group select-none shadow-2xs"
                >
                  {/* Top Bar: Title & Count Badge */}
                  <div className="flex items-center justify-between gap-2 min-w-0">
                    <h3 className="text-sm font-bold text-ui-text-heading whitespace-nowrap group-hover:text-ui-accent transition-colors">
                      {cfg.name}
                    </h3>
                    <span
                      className={`px-2.5 py-0.5 rounded-lg text-xs font-bold shrink-0 whitespace-nowrap border transition-colors ${
                        count > 0
                          ? "bg-ui-surface-raised text-ui-text border-ui-border group-hover:border-ui-border-bold"
                          : "bg-ui-surface-inset text-ui-text-muted border-ui-border"
                      }`}
                    >
                      {count > 0 ? `x${count}` : "x0"}
                    </span>
                  </div>

                  {/* Center Interactive Chest Display */}
                  <div className="flex items-center justify-center py-8 group-hover:scale-105 transition-transform duration-300">
                    <ChestSvg tier={tier} state="closed" size={128} />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick info note */}
          <div className="p-4 rounded-xl border border-ui-border bg-ui-surface-raised flex items-center justify-between text-xs text-ui-text-muted">
            <span className="flex items-center gap-1.5">
              <FaLightbulb size={12} className="text-amber-400 shrink-0" />
              <span>
                <strong>Tip:</strong> Collect <strong>4 cards</strong> of any skin or pet to unlock it permanently.
              </span>
            </span>
            <button
              type="button"
              onClick={() => setActiveTab("album")}
              className="text-xs font-bold text-ui-accent hover:underline cursor-pointer shrink-0"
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
