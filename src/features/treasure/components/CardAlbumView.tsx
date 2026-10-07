import React, { useState, useMemo } from "react";
import type { CollectibleCard } from "../types/treasure";
import { ALL_COLLECTIBLE_CARDS } from "../data/treasureCatalog";
import { useTreasureStore } from "../store/treasureStore";
import CollectibleCardView from "./CollectibleCardView";
import CardInspectModal from "./CardInspectModal";
import { FaMagnifyingGlass, FaFilter, FaPaw, FaUserTie } from "react-icons/fa6";

type MainFilter = "all" | "skin" | "pet" | "unlocked" | "in_progress" | "locked";

export const CardAlbumView: React.FC = () => {
  const cardCounts = useTreasureStore((s) => s.cardCounts);
  const loaded = useTreasureStore((s) => s.loaded);

  const [mainFilter, setMainFilter] = useState<MainFilter>("all");
  const [selectedSlot, setSelectedSlot] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [inspectCard, setInspectCard] = useState<CollectibleCard | null>(null);

  // Filtered Cards
  const filteredCards = useMemo(() => {
    return ALL_COLLECTIBLE_CARDS.filter((card) => {
      const count = cardCounts[card.id] || 0;
      const isUnlocked = count >= card.requiredCount;

      // 1. Main category / status filter
      if (mainFilter === "skin" && card.category !== "skin") return false;
      if (mainFilter === "pet" && card.category !== "pet") return false;
      if (mainFilter === "unlocked" && !isUnlocked) return false;
      if (mainFilter === "in_progress" && (count === 0 || isUnlocked)) return false;
      if (mainFilter === "locked" && count > 0) return false;

      // 2. Slot filter for skins
      if (selectedSlot !== "all" && card.category === "skin" && card.slot !== selectedSlot) {
        return false;
      }

      // 3. Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = card.name.toLowerCase().includes(q);
        const matchesDesc = card.description.toLowerCase().includes(q);
        const matchesSlot = card.slot?.toLowerCase().includes(q);
        return matchesName || matchesDesc || matchesSlot;
      }

      return true;
    });
  }, [cardCounts, mainFilter, selectedSlot, searchQuery]);

  // Total unlock stats
  const totalCards = ALL_COLLECTIBLE_CARDS.length;
  const unlockedCount = ALL_COLLECTIBLE_CARDS.filter(
    (c) => (cardCounts[c.id] || 0) >= c.requiredCount
  ).length;
  const completionPercentage = Math.round((unlockedCount / totalCards) * 100);

  if (!loaded) {
    return <p className="text-xs text-ui-text-muted">Loading...</p>;
  }

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Header & Overall Completion Bar */}
      <div className="p-4 rounded-2xl border border-ui-border bg-ui-surface flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-2xs">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-black text-ui-text-heading">
              Card Album & Vault
            </h3>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-ui-accent/15 text-ui-accent border border-ui-accent/30">
              {unlockedCount} / {totalCards} Unlocked ({completionPercentage}%)
            </span>
          </div>
          <p className="text-xs text-ui-text-muted">
            Collect 4 cards of any skin or pet to unlock them permanently for your avatar and sanctuary.
          </p>
        </div>

        {/* Mini progress gauge */}
        <div className="w-full md:w-56 flex flex-col gap-1.5 shrink-0">
          <div className="flex items-center justify-between text-[11px] font-bold text-ui-text">
            <span>Album Completion</span>
            <span className="text-ui-accent">{completionPercentage}%</span>
          </div>
          <div className="w-full bg-ui-surface-inset h-2.5 rounded-full overflow-hidden border border-ui-border">
            <div
              className="bg-ui-accent h-full rounded-full transition-all duration-500 shadow-xs"
              style={{ width: `${completionPercentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Filter Controls Bar */}
      <div className="flex flex-col gap-3 p-3.5 rounded-2xl border border-ui-border bg-ui-surface shadow-2xs">
        {/* Top Row: Main Status Tabs & Search */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          {/* Main Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
            {[
              { id: "all", label: "All Cards", count: totalCards, icon: null },
              {
                id: "skin",
                label: "User Skins",
                count: ALL_COLLECTIBLE_CARDS.filter((c) => c.category === "skin").length,
                icon: <FaUserTie size={10} className="text-ui-accent" />,
              },
              {
                id: "pet",
                label: "Pet Cards",
                count: ALL_COLLECTIBLE_CARDS.filter((c) => c.category === "pet").length,
                icon: <FaPaw size={10} className="text-ui-accent" />,
              },
              { id: "unlocked", label: "Unlocked", count: unlockedCount, icon: null },
              {
                id: "in_progress",
                label: "In Progress",
                count: ALL_COLLECTIBLE_CARDS.filter((c) => {
                  const cnt = cardCounts[c.id] || 0;
                  return cnt > 0 && cnt < c.requiredCount;
                }).length,
                icon: null,
              },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMainFilter(tab.id as MainFilter)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                  mainFilter === tab.id
                    ? "bg-ui-bold text-ui-text-inverse shadow-xs"
                    : "bg-ui-surface-inset text-ui-text-muted hover:text-ui-text border border-ui-border"
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                <span className="text-[10px] opacity-70">({tab.count})</span>
              </button>
            ))}
          </div>

          {/* Search Bar */}
          <div className="relative w-full lg:w-64">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-ui-text-muted">
              <FaMagnifyingGlass size={12} />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search cards, skins, pets..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-ui-border bg-ui-surface-inset text-xs placeholder:text-ui-text-muted focus:border-ui-accent focus:outline-hidden"
            />
          </div>
        </div>

        {/* Bottom Row: Slot Sub-Filter for Skins */}
        {mainFilter !== "pet" && (
          <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-ui-border text-xs">
            <span className="text-[11px] font-bold text-ui-text-muted uppercase tracking-wider flex items-center gap-1">
              <FaFilter size={10} /> Filter by Slot:
            </span>
            <select
              value={selectedSlot}
              onChange={(e) => setSelectedSlot(e.target.value)}
              className="px-2.5 py-1 rounded-lg text-[11px] font-bold border border-ui-border bg-ui-surface-inset text-ui-text cursor-pointer focus:border-ui-accent focus:outline-hidden"
            >
              <option value="all">All Slots</option>
              <option value="hairStyle">Hair Styles</option>
              <option value="hairColor">Hair Dyes</option>
              <option value="eyes">Eyes & Expressions</option>
              <option value="eyeColor">Eye Colors</option>
              <option value="headwear">Headwear</option>
              <option value="glasses">Glasses & Visors</option>
              <option value="accessory">Accessories</option>
              <option value="facialHair">Facial Hair</option>
              <option value="aura">Astral Auras</option>
              <option value="skinTone">Skin Tones</option>
              <option value="background">Backdrops</option>
            </select>
          </div>
        )}
      </div>

      {/* Cards Grid */}
      {filteredCards.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-4 gap-3 sm:gap-4 w-full">
          {filteredCards.map((card) => {
            const count = cardCounts[card.id] || 0;
            return (
              <div key={card.id} className="flex justify-center w-full min-w-0">
                <CollectibleCardView
                  card={card}
                  currentCount={count}
                  isFlipped={true}
                  isInteractive={true}
                  onClick={() => setInspectCard(card)}
                  size="sm"
                  showProgress={true}
                />
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center p-12 rounded-2xl border border-dashed border-ui-border bg-ui-surface text-center gap-3">
          <div className="p-3 rounded-full bg-ui-surface-inset text-ui-text-muted">
            <FaMagnifyingGlass size={24} />
          </div>
          <div className="flex flex-col gap-1">
            <h4 className="text-sm font-bold text-ui-text-heading">
              No matching cards found
            </h4>
            <p className="text-xs text-ui-text-muted">
              Try adjusting your search keywords or filter settings.
            </p>
          </div>
        </div>
      )}

      {/* Deep Card Inspect Modal */}
      <CardInspectModal
        card={inspectCard}
        currentCount={inspectCard ? cardCounts[inspectCard.id] || 0 : 0}
        isOpen={!!inspectCard}
        onClose={() => setInspectCard(null)}
      />
    </div>
  );
};

export default CardAlbumView;
