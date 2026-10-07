import React, { useEffect, useState } from "react";
import { useTreasureStore } from "../store/treasureStore";
import { CHEST_NAMES } from "../data/treasureCatalog";
import type { ChestTierApi } from "../types/treasure";
import ChestSvg from "./ChestSvg";
import ChestOpenModal from "./ChestOpenModal";
import CardAlbumView from "./CardAlbumView";
import PageHeader from "@/shared/components/PageHeader/PageHeader";
import { Button } from "@/shared/components/Button";
import { SegmentedToggle } from "@/shared/components/Tabs";
import { useToastStore } from "@/shared/store/toastStore";
import { FaGift, FaLightbulb } from "react-icons/fa6";

type ActiveTab = "chests" | "album";

export const TreasureMainSection: React.FC = () => {
  const chestCounts = useTreasureStore((s) => s.chestCounts);
  const canClaimDaily = useTreasureStore((s) => s.canClaimDaily);
  const claimDailyChest = useTreasureStore((s) => s.claimDailyChest);
  const fetchTreasure = useTreasureStore((s) => s.fetchTreasure);
  const error = useTreasureStore((s) => s.error);
  const loading = useTreasureStore((s) => s.loading);
  const claiming = useTreasureStore((s) => s.claiming);
  const cards = useTreasureStore((s) => s.cards);
  const chestCardCounts = useTreasureStore((s) => s.chestCardCounts);
  const fetchCatalog = useTreasureStore((s) => s.fetchCatalog);

  const [activeTab, setActiveTab] = useState<ActiveTab>("chests");
  const [openingTier, setOpeningTier] = useState<ChestTierApi | null>(null);

  useEffect(() => {
    void fetchTreasure();
    void fetchCatalog();
  }, [fetchTreasure, fetchCatalog]);

  const requiredCount =
    cards.length > 0 && cards.every((c) => c.requiredCount === cards[0].requiredCount)
      ? cards[0].requiredCount
      : null;

  const handleClaimDaily = async () => {
    const tier = await claimDailyChest();
    if (tier) {
      useToastStore.getState().push({
        icon: <FaGift size={12} />,
        text: `${CHEST_NAMES[tier]} claimed`,
      });
    }
  };

  return (
    <div className="flex flex-col gap-5 w-full text-left">
      <PageHeader
        title="Treasures"
        actions={
          <Button
            variant="outline"
            size="sm"
            icon={<FaGift size={13} />}
            onClick={() => void handleClaimDaily()}
            disabled={!canClaimDaily || loading || claiming}
          >
            Daily Chest
          </Button>
        }
      />

      {error && !openingTier && (
        <div className="flex items-center gap-3">
          <p className="text-xs text-ui-danger">{error}</p>
          <button
            type="button"
            onClick={() => {
              void fetchTreasure();
              void fetchCatalog();
            }}
            disabled={loading}
            className="text-xs font-semibold text-ui-text-muted hover:text-ui-text cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      <SegmentedToggle
        options={[
          { key: "chests", label: "Open Chests" },
          { key: "album", label: "Card Album" },
        ]}
        activeKey={activeTab}
        onChange={(k) => setActiveTab(k as ActiveTab)}
        size="sm"
      />

      {activeTab === "chests" && (
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(["WOODEN", "IRON", "GOLD"] as const).map((tier) => {
              const count = chestCounts[tier] || 0;
              const cardCount = chestCardCounts[tier];

              return (
                <div
                  key={tier}
                  onClick={() => setOpeningTier(tier)}
                  className="flex flex-col justify-between p-5 rounded-2xl border border-ui-border bg-ui-surface hover:border-ui-border-bold hover:bg-ui-surface-raised transition-all text-left cursor-pointer group select-none shadow-2xs"
                >
                  <div className="flex items-center justify-between gap-2 min-w-0">
                    <div className="flex flex-col min-w-0">
                      <h3 className="text-sm font-bold text-ui-text-heading whitespace-nowrap group-hover:text-ui-accent transition-colors">
                        {CHEST_NAMES[tier]}
                      </h3>
                      {cardCount !== undefined && (
                        <span className="text-[11px] text-ui-text-muted">
                          {cardCount} cards
                        </span>
                      )}
                    </div>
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

                  <div className="flex items-center justify-center py-8 group-hover:scale-105 transition-transform duration-300">
                    <ChestSvg tier={tier} state="closed" size={128} />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-4 rounded-xl border border-ui-border bg-ui-surface-raised flex items-center justify-between text-xs text-ui-text-muted">
            {requiredCount !== null ? (
              <span className="flex items-center gap-1.5">
                <FaLightbulb size={12} className="text-ui-accent shrink-0" />
                <span>
                  <strong>Tip:</strong> Collect <strong>{requiredCount} cards</strong> of any skin or pet to unlock it permanently.
                </span>
              </span>
            ) : (
              <span />
            )}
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

      {activeTab === "album" && <CardAlbumView />}

      <ChestOpenModal
        tier={openingTier}
        isOpen={!!openingTier}
        onClose={() => setOpeningTier(null)}
      />
    </div>
  );
};

export default TreasureMainSection;
