import { SkeletonList } from "@/shared/components/PageSkeleton/Skeleton";
import React, { useEffect } from "react";
import { useTreasureStore } from "../store/treasureStore";
import { CHEST_NAMES } from "../data/treasureCatalog";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import { FaUserTie, FaPaw, FaArrowRight } from "react-icons/fa6";
import { useNavigate } from "react-router-dom";

export const TreasureRightSection: React.FC = () => {
  const navigate = useNavigate();
  const unlockedCardIds = useTreasureStore((s) => s.unlockedCardIds);
  const stats = useTreasureStore((s) => s.stats);
  const loaded = useTreasureStore((s) => s.loaded);
  const cards = useTreasureStore((s) => s.cards);
  const history = useTreasureStore((s) => s.history);
  const fetchHistory = useTreasureStore((s) => s.fetchHistory);
  const catalogLoaded = useTreasureStore((s) => s.catalogLoaded);

  useEffect(() => {
    void fetchHistory();
  }, [fetchHistory, catalogLoaded]);

  const totalCards = cards.length;
  const unlockedCards = cards.filter((c) => unlockedCardIds.includes(c.id));
  const completionPercentage =
    totalCards > 0 ? Math.round((unlockedCards.length / totalCards) * 100) : 0;

  if (!loaded) {
    return <SkeletonList count={2} lines={2} />;
  }

  return (
    <div className="flex flex-col gap-4 w-full text-left">
      <RightSideWrapper heading="Collection Progress">
        <div className="p-3.5 rounded-2xl border border-ui-border bg-ui-surface flex flex-col gap-3">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-ui-text">Unlocked Items</span>
            <span className="text-ui-accent font-black">
              {unlockedCards.length} / {totalCards} ({completionPercentage}%)
            </span>
          </div>

          <div className="w-full bg-ui-surface-inset h-2 rounded-full overflow-hidden border border-ui-border">
            <div
              className="bg-ui-accent h-full rounded-full transition-all duration-300"
              style={{ width: `${completionPercentage}%` }}
            />
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1 border-t border-ui-border text-center text-xs">
            <div className="p-2 rounded-xl bg-ui-surface-inset flex flex-col">
              <span className="font-extrabold text-ui-text">
                {stats.totalChestsOpened}
              </span>
              <span className="text-[10px] text-ui-text-muted">Chests Opened</span>
            </div>
            <div className="p-2 rounded-xl bg-ui-surface-inset flex flex-col">
              <span className="font-extrabold text-ui-text">
                {stats.totalCardsCollected}
              </span>
              <span className="text-[10px] text-ui-text-muted">Cards Drawn</span>
            </div>
          </div>
        </div>
      </RightSideWrapper>

      {history.length > 0 && (
        <RightSideWrapper heading="Recent Openings">
          {history.map((opening) => (
            <div
              key={opening.id}
              className="flex items-center justify-between gap-2 text-xs py-1"
            >
              <span className="flex items-center gap-2 min-w-0">
                <span className="font-medium text-ui-text shrink-0">
                  {CHEST_NAMES[opening.tier] ?? opening.tier}
                </span>
                <span className="text-[11px] text-ui-text-muted truncate">
                  {opening.allDrawn.map((d) => d.card.name).join(", ")}
                </span>
              </span>
              <span className="text-[11px] text-ui-text-faded shrink-0">
                {new Date(opening.openedAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })}
              </span>
            </div>
          ))}
        </RightSideWrapper>
      )}

      <RightSideWrapper heading="Equip & Welcome">
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => navigate("/you?studio=1")}
            className="flex items-center justify-between p-3 rounded-xl border border-ui-border bg-ui-surface hover:bg-ui-surface-raised transition-colors cursor-pointer text-left group"
          >
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-ui-surface-inset text-ui-accent">
                <FaUserTie size={13} />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-ui-text group-hover:text-ui-accent transition-colors">
                  Avatar Studio
                </span>
                <span className="text-[10px] text-ui-text-muted">
                  Equip unlocked skins
                </span>
              </div>
            </div>
            <FaArrowRight size={11} className="text-ui-text-muted group-hover:text-ui-accent group-hover:translate-x-0.5 transition-all" />
          </button>

          <button
            type="button"
            onClick={() => navigate("/pets")}
            className="flex items-center justify-between p-3 rounded-xl border border-ui-border bg-ui-surface hover:bg-ui-surface-raised transition-colors cursor-pointer text-left group"
          >
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-ui-surface-inset text-ui-accent">
                <FaPaw size={13} />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-ui-text group-hover:text-ui-accent transition-colors">
                  Pet Sanctuary
                </span>
                <span className="text-[10px] text-ui-text-muted">
                  Summon pet companions
                </span>
              </div>
            </div>
            <FaArrowRight size={11} className="text-ui-text-muted group-hover:text-ui-accent group-hover:translate-x-0.5 transition-all" />
          </button>
        </div>
      </RightSideWrapper>
    </div>
  );
};

export default TreasureRightSection;
