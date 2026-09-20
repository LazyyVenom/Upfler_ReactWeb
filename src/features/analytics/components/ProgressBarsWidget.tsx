import React, { useState } from "react";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import {
  useCustomProgressStore,
  COLOR_THEMES,
  formatProgressDisplay,
  type CustomProgressItem,
} from "@/features/analytics/store/customProgressStore";
import CustomProgressModal from "@/features/analytics/components/CustomProgressModal";
import LogCustomProgressModal from "@/features/analytics/components/LogCustomProgressModal";
import { FaPlus, FaCheck, FaBullseye } from "react-icons/fa";

export function ProgressBarsWidget() {
  const items = useCustomProgressStore((s) => s.items);
  const addProgress = useCustomProgressStore((s) => s.addProgress);
  const resetToDefaults = useCustomProgressStore((s) => s.resetToDefaults);

  const [activeLogItem, setActiveLogItem] = useState<CustomProgressItem | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<CustomProgressItem | null>(null);
  const [justIncrementedId, setJustIncrementedId] = useState<string | null>(null);

  const handleQuickIncrement = (e: React.MouseEvent, item: CustomProgressItem) => {
    e.stopPropagation();
    addProgress(item.id, item.step || 1, `Quick +${item.step || 1}`);
    setJustIncrementedId(item.id);
    setTimeout(() => {
      setJustIncrementedId((curr) => (curr === item.id ? null : curr));
    }, 1200);
  };

  const handleOpenEdit = (item: CustomProgressItem) => {
    setEditingItem(item);
    setIsCreateOpen(true);
  };

  return (
    <>
      <RightSideWrapper
        heading="Progress"
        count={items.length}
        maxHeight="none"
      >
        <div className="flex flex-col gap-2.5 w-full">
          {/* Action Bar Above Items */}
          <div className="flex items-center justify-between px-0.5">
            <span className="text-[11px] font-medium text-ui-text-muted">
              Tap any item to log or view history
            </span>
            <button
              type="button"
              onClick={() => {
                setEditingItem(null);
                setIsCreateOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg text-xs font-semibold bg-ui-surface-raised hover:bg-ui-hover border border-ui-border text-ui-text hover:text-ui-accent transition-colors shadow-2xs cursor-pointer"
            >
              <FaPlus size={8} className="text-ui-accent" />
              <span>New</span>
            </button>
          </div>

          {items.length === 0 ? (
            <div className="w-full flex flex-col items-center justify-center p-5 rounded-xl border border-dashed border-ui-border text-center gap-2 bg-ui-surface">
              <div className="w-7 h-7 rounded-lg bg-ui-accent/10 border border-ui-accent/20 flex items-center justify-center text-ui-accent">
                <FaBullseye size={12} />
              </div>
              <p className="text-xs font-semibold text-ui-text-heading">
                No progress trackers yet
              </p>
              <p className="text-[11px] text-ui-text-muted max-w-xs leading-relaxed">
                Track custom book chapters, savings, milestones, and more.
              </p>
              <div className="flex items-center gap-2 mt-1">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(true)}
                  className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-ui-accent text-ui-accent-contrast shadow-xs hover:brightness-110 cursor-pointer"
                >
                  Create Tracker
                </button>
                <button
                  type="button"
                  onClick={resetToDefaults}
                  className="text-[11px] text-ui-text-muted hover:text-ui-text underline cursor-pointer"
                >
                  Restore Demos
                </button>
              </div>
            </div>
          ) : (
            /* Slim, theme-integrated progress cards */
            <div className="flex flex-col gap-1.5 w-full">
              {items.map((item) => {
                const themeDef =
                  COLOR_THEMES[item.colorTheme] || COLOR_THEMES.emerald;
                const { valueDisplay, percentage, percentageDisplay } =
                  formatProgressDisplay(item);
                const isCompleted = percentage >= 100;
                const isRecentlyUpdated = justIncrementedId === item.id;

                return (
                  <div
                    key={item.id}
                    onClick={() => setActiveLogItem(item)}
                    className="relative w-full rounded-xl border border-ui-border bg-ui-surface hover:border-ui-border-bold p-2.5 sm:px-3 sm:py-2.5 flex flex-col gap-1.5 transition-all cursor-pointer group shadow-2xs overflow-hidden"
                  >
                    {/* Subtle theme-aware progress tint wash */}
                    {percentage > 0 && (
                      <div
                        className={`absolute inset-y-0 left-0 transition-all duration-500 ease-out pointer-events-none ${themeDef.bgTint}`}
                        style={{
                          width: `${Math.min(100, Math.max(0, percentage))}%`,
                        }}
                      />
                    )}

                    {/* Row 1: Title & Color Dot on left, % & Quick Add on right */}
                    <div className="relative z-10 flex items-center justify-between gap-2 min-w-0">
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <span
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${themeDef.dotColor}`}
                        />
                        <span className="text-xs font-semibold text-ui-text group-hover:text-ui-accent transition-colors truncate">
                          {item.title}
                        </span>
                        {isCompleted && (
                          <FaCheck
                            size={9}
                            className="text-ui-accent shrink-0"
                            title="Goal reached!"
                          />
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={`text-xs font-bold tabular-nums ${themeDef.textColor}`}
                        >
                          {percentageDisplay}
                        </span>

                        {/* Quick 1-click increment pill */}
                        <button
                          type="button"
                          onClick={(e) => handleQuickIncrement(e, item)}
                          title={`Quick add +${item.step || 1} ${item.unit || ""}`}
                          aria-label={`Quick add +${item.step || 1} ${item.unit || ""}`}
                          className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold tracking-tight shadow-2xs transition-all flex items-center gap-0.5 cursor-pointer ${
                            isRecentlyUpdated
                              ? "bg-emerald-500 text-white scale-105 ring-1 ring-emerald-400"
                              : "bg-ui-surface-overlay/80 hover:bg-ui-accent hover:text-ui-accent-contrast border border-ui-border text-ui-text-muted hover:border-ui-accent"
                          }`}
                        >
                          <FaPlus size={7} />
                          <span>
                            {isRecentlyUpdated ? "Added!" : (item.step || 1)}
                          </span>
                        </button>
                      </div>
                    </div>

                    {/* Row 2: Slim Progress Capsule Bar + Numbers */}
                    <div className="relative z-10 flex items-center gap-2.5">
                      <div className="flex-1 bg-ui-surface-overlay/80 rounded-full h-1.5 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ease-out ${themeDef.barColor}`}
                          style={{
                            width: `${Math.min(100, Math.max(0, percentage))}%`,
                          }}
                        />
                      </div>
                      <span className="text-[11px] font-medium text-ui-text-muted tabular-nums shrink-0 leading-none">
                        {valueDisplay}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </RightSideWrapper>

      {/* Log Progress Modal */}
      {activeLogItem && (
        <LogCustomProgressModal
          item={activeLogItem}
          onClose={() => setActiveLogItem(null)}
          onEditItem={(item) => handleOpenEdit(item)}
        />
      )}

      {/* Create / Edit Custom Progress Modal */}
      {isCreateOpen && (
        <CustomProgressModal
          isOpen={isCreateOpen}
          onClose={() => {
            setIsCreateOpen(false);
            setEditingItem(null);
          }}
          editItem={editingItem}
        />
      )}
    </>
  );
}

export default ProgressBarsWidget;
