import React, { useState, useEffect, useRef } from "react";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import Modal from "@/shared/components/Modal/Modal";
import { Badge } from "@/shared/components/Badge";
import { useTasksStore } from "../store/tasksStore";
import { FaLayerGroup } from "react-icons/fa6";
import { FaArchive } from "react-icons/fa";

const JAR_CAPACITY = 50;

const TaskJarWidget: React.FC = () => {
  const completedTotal = useTasksStore((s) => s.completedTotal);
  const fetchTaskStats = useTasksStore((s) => s.fetchTaskStats);
  const [showCollectionModal, setShowCollectionModal] = useState(false);

  const [isDropping, setIsDropping] = useState(false);
  const [isJiggling, setIsJiggling] = useState(false);

  const [isCollectionHighlighted, setIsCollectionHighlighted] = useState(false);

  const totalCompleted = completedTotal ?? 0;

  const [displayTotal, setDisplayTotal] = useState<number>(totalCompleted);
  const [isSealingPause, setIsSealingPause] = useState(false);

  const prevTotalRef = useRef<number | null>(completedTotal);

  useEffect(() => {
    void fetchTaskStats();
  }, [fetchTaskStats]);

  useEffect(() => {
    const prev = prevTotalRef.current;
    if (prev === null) {
      prevTotalRef.current = completedTotal;
      const tInit = setTimeout(() => setDisplayTotal(totalCompleted), 0);
      return () => clearTimeout(tInit);
    }
    if (totalCompleted > prev) {
      const oldJars = Math.floor(prev / JAR_CAPACITY);
      const newJars = Math.floor(totalCompleted / JAR_CAPACITY);

      const tTrigger = setTimeout(() => {
        setIsDropping(true);
        setIsJiggling(true);
        if (newJars > oldJars) {
          setDisplayTotal(oldJars * JAR_CAPACITY + JAR_CAPACITY);
          setIsSealingPause(true);
        } else {
          setIsSealingPause(false);
          setDisplayTotal(totalCompleted);
        }
      }, 0);

      const tDrop = setTimeout(() => setIsDropping(false), 700);
      const tJiggle = setTimeout(() => setIsJiggling(false), 450);

      if (newJars > oldJars) {
        const tReset = setTimeout(() => {
          setDisplayTotal(totalCompleted);
          setIsSealingPause(false);
          setIsCollectionHighlighted(true);
        }, 750);

        const tHighlightEnd = setTimeout(() => {
          setIsCollectionHighlighted(false);
        }, 2200);

        prevTotalRef.current = totalCompleted;
        return () => {
          clearTimeout(tTrigger);
          clearTimeout(tDrop);
          clearTimeout(tJiggle);
          clearTimeout(tReset);
          clearTimeout(tHighlightEnd);
        };
      }

      prevTotalRef.current = totalCompleted;
      return () => {
        clearTimeout(tTrigger);
        clearTimeout(tDrop);
        clearTimeout(tJiggle);
      };
    } else if (totalCompleted < prev) {
      const tResetDec = setTimeout(() => {
        setIsSealingPause(false);
        setDisplayTotal(totalCompleted);
      }, 0);
      prevTotalRef.current = totalCompleted;
      return () => clearTimeout(tResetDec);
    }
  }, [completedTotal, totalCompleted]);

  const completedJarsCount = Math.floor(displayTotal / JAR_CAPACITY);
  const currentJarNumber = isSealingPause ? completedJarsCount : completedJarsCount + 1;
  const tasksInCurrentJar = isSealingPause ? JAR_CAPACITY : displayTotal % JAR_CAPACITY;
  const jarFillPercent = Math.round((tasksInCurrentJar / JAR_CAPACITY) * 100);

  return (
    <>
      {showCollectionModal && (
        <Modal
          onClose={() => setShowCollectionModal(false)}
          label="Jar Collection"
          className="max-w-lg w-full text-left"
        >
          <div className="flex flex-col gap-5 text-left">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-ui-accent/10 border border-ui-accent/20 text-ui-accent shrink-0">
                <FaLayerGroup size={18} />
              </div>
              <div>
                <h3 className="text-base font-bold text-ui-text">
                  Jar Collection
                </h3>
                <p className="text-xs text-ui-text-muted">
                  Every {JAR_CAPACITY} completed tasks seals a new jar into your collection.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl border border-ui-border bg-ui-surface flex flex-col gap-0.5">
                <span className="text-[11px] font-medium text-ui-text-muted">Sealed Jars</span>
                <span className="text-xl font-bold text-ui-accent">
                  {completedJarsCount} {completedJarsCount === 1 ? "Jar" : "Jars"}
                </span>
              </div>
              <div className="p-3 rounded-xl border border-ui-border bg-ui-surface flex flex-col gap-0.5">
                <span className="text-[11px] font-medium text-ui-text-muted">Total Tasks</span>
                <span className="text-xl font-bold text-ui-text">
                  {totalCompleted.toLocaleString()} Tasks
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-ui-text-muted">
                Collected Jars
              </h4>

              {completedJarsCount === 0 ? (
                <div className="p-8 rounded-2xl border border-dashed border-ui-border bg-ui-surface-inset text-center flex flex-col items-center gap-2">
                  <FaArchive className="text-ui-text-muted text-2xl" />
                  <p className="text-xs text-ui-text-muted max-w-xs">
                    Your collection is waiting for its first sealed jar! Complete {JAR_CAPACITY} tasks to seal Jar #1.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-72 overflow-y-auto pr-1">
                  {Array.from({ length: completedJarsCount }).map((_, idx) => {
                    const jarNum = idx + 1;

                    return (
                      <div
                        key={jarNum}
                        className="p-3.5 rounded-2xl border border-ui-border bg-ui-surface hover:border-ui-accent/40 transition-colors flex flex-col items-center gap-2 text-center shadow-2xs"
                      >
                        <div className="relative w-16 h-18 flex flex-col items-center justify-end">
                          <div className="w-14 h-1 border border-ui-border rounded-full bg-ui-surface z-20" />

                          <div className="w-11 h-1.5 border-x border-ui-border bg-ui-surface z-20 -mt-0.5" />

                          <div className="relative w-full h-15 rounded-b-xl rounded-t-sm border border-ui-border bg-ui-surface overflow-hidden flex flex-col justify-end p-1 z-10 -mt-0.5 shadow-2xs">
                            <div className="absolute inset-0 bg-ui-accent/20 border-t border-ui-accent/40 pointer-events-none" />

                            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-10">
                              <span className="text-xs font-bold text-ui-text">
                                {JAR_CAPACITY}
                              </span>
                              <span className="text-[8px] font-semibold text-ui-text-muted">
                                /{JAR_CAPACITY}
                              </span>
                            </div>
                          </div>

                          <div className="w-12 h-0.5 bg-ui-border rounded-full -mt-0.5" />
                        </div>

                        <span className="text-xs font-bold text-ui-text">
                          Jar #{jarNum}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex justify-end pt-2 border-t border-ui-border">
              <button
                type="button"
                onClick={() => setShowCollectionModal(false)}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-ui-surface border border-ui-border hover:bg-ui-hover text-ui-text transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </Modal>
      )}

      <RightSideWrapper heading="Task Jar">
        <div className="flex flex-col items-center gap-3 w-full text-center">
          <div className="flex items-center justify-between w-full px-1">
            <Badge variant="accent-subtle" size="md">
              Jar #{currentJarNumber} Active
            </Badge>
            <button
              type="button"
              onClick={() => setShowCollectionModal(true)}
              className={`flex items-center gap-1.5 text-[11px] font-semibold transition-colors duration-500 cursor-pointer ${
                isCollectionHighlighted
                  ? "text-ui-accent"
                  : "text-ui-text-muted hover:text-ui-accent"
              }`}
            >
              <FaLayerGroup size={11} className={isCollectionHighlighted ? "text-ui-accent" : ""} />
              <span>
                Collection ({isSealingPause ? completedJarsCount - 1 : completedJarsCount})
              </span>
            </button>
          </div>

          <div
            className={`relative w-28 h-30 flex flex-col items-center justify-end transition-transform my-0.5 ${
              isJiggling ? "animate-jar-jiggle" : ""
            }`}
          >
            {isDropping && (
              <div className="absolute -top-3 z-30 animate-jar-drop pointer-events-none">
                <div className="w-3.5 h-3.5 rounded-full bg-ui-accent shadow-xs border border-ui-surface" />
              </div>
            )}

            <div className="w-24 h-1.5 border-2 border-ui-border rounded-full bg-ui-surface z-20" />

            <div className="w-20 h-2 border-x-2 border-ui-border bg-ui-surface z-20 -mt-0.5" />

            <div className="relative w-full h-26 rounded-b-2xl rounded-t-md border-2 border-ui-border bg-ui-surface overflow-hidden flex flex-col justify-end p-2 z-10 -mt-0.5">
              <div
                className="absolute bottom-0 inset-x-0 bg-ui-accent/20 border-t border-ui-accent/40 transition-all duration-500 rounded-b-xl pointer-events-none"
                style={{ height: `${Math.max(jarFillPercent, 6)}%` }}
              />

              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-10 select-none">
                <div className="flex items-baseline gap-0.5">
                  <span className="text-base font-bold text-ui-text">
                    {tasksInCurrentJar}
                  </span>
                  <span className="text-[11px] font-semibold text-ui-text-muted">
                    /{JAR_CAPACITY}
                  </span>
                </div>
                <span className="text-[9px] font-semibold text-ui-text-muted mt-0.5">
                  {jarFillPercent}%
                </span>
              </div>
            </div>

            <div className="w-22 h-0.5 bg-ui-border rounded-full -mt-0.5" />
          </div>
        </div>
      </RightSideWrapper>
    </>
  );
};

export default TaskJarWidget;
