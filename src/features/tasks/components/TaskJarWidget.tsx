import React, { useState, useEffect, useRef } from "react";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import Modal from "@/shared/components/Modal/Modal";
import { useTasksStore } from "../store/tasksStore";
import { FaLayerGroup } from "react-icons/fa6";
import { FaArchive } from "react-icons/fa";

const JAR_CAPACITY = 50;

const TaskJarWidget: React.FC = () => {
  const tasks = useTasksStore((s) => s.tasks);
  const [showCollectionModal, setShowCollectionModal] = useState(false);
  const [testOffset, setTestOffset] = useState<number>(0);

  // Drop animation states
  const [isDropping, setIsDropping] = useState(false);
  const [isJiggling, setIsJiggling] = useState(false);

  // Subtle Collection color change (no movement)
  const [isCollectionHighlighted, setIsCollectionHighlighted] = useState(false);

  const completedTasks = tasks.filter((t) => t.completed);
  const totalCompleted = completedTasks.length + testOffset;

  // Visual state to display 50/50 full jar before the reset
  const [displayTotal, setDisplayTotal] = useState<number>(totalCompleted);
  const [isSealingPause, setIsSealingPause] = useState(false);

  const prevTotalRef = useRef(totalCompleted);

  useEffect(() => {
    const prev = prevTotalRef.current;
    if (totalCompleted > prev) {
      setIsDropping(true);
      setIsJiggling(true);

      const tDrop = setTimeout(() => setIsDropping(false), 700);
      const tJiggle = setTimeout(() => setIsJiggling(false), 450);

      const oldJars = Math.floor(prev / JAR_CAPACITY);
      const newJars = Math.floor(totalCompleted / JAR_CAPACITY);

      if (newJars > oldJars) {
        // Step 1: Temporarily show the active jar filled to 50/50
        setDisplayTotal(oldJars * JAR_CAPACITY + JAR_CAPACITY);
        setIsSealingPause(true);

        // Step 2: Once drop finishes and user sees full jar, reset to new jar & smoothly highlight collection color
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
          clearTimeout(tDrop);
          clearTimeout(tJiggle);
          clearTimeout(tReset);
          clearTimeout(tHighlightEnd);
        };
      } else {
        setDisplayTotal(totalCompleted);
      }

      prevTotalRef.current = totalCompleted;
      return () => {
        clearTimeout(tDrop);
        clearTimeout(tJiggle);
      };
    } else if (totalCompleted < prev) {
      // Reset or decreased
      setDisplayTotal(totalCompleted);
      setIsSealingPause(false);
      setIsCollectionHighlighted(false);
      prevTotalRef.current = totalCompleted;
    }
  }, [totalCompleted]);

  // Compute completed 50-task jars and active jar state from displayTotal
  const completedJarsCount = Math.floor(displayTotal / JAR_CAPACITY);
  const currentJarNumber = isSealingPause ? completedJarsCount : completedJarsCount + 1;
  const tasksInCurrentJar = isSealingPause ? JAR_CAPACITY : displayTotal % JAR_CAPACITY;
  const jarFillPercent = Math.round((tasksInCurrentJar / JAR_CAPACITY) * 100);

  return (
    <>
      {/* Jar Collection Showcase Modal */}
      {showCollectionModal && (
        <Modal
          onClose={() => setShowCollectionModal(false)}
          label="Jar Collection"
          className="max-w-lg w-full text-left"
        >
          <div className="flex flex-col gap-5 text-left">
            {/* Modal Header */}
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-ui-accent/10 border border-ui-accent/20 text-ui-accent shrink-0">
                <FaLayerGroup size={18} />
              </div>
              <div>
                <h3 className="text-base font-bold text-ui-text-heading">
                  Jar Collection
                </h3>
                <p className="text-xs text-ui-text-muted">
                  Every 50 completed tasks seals a new jar into your collection.
                </p>
              </div>
            </div>

            {/* Total Stats Banner */}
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

            {/* Collection Grid */}
            <div className="flex flex-col gap-2.5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-ui-text-muted">
                Collected Jars
              </h4>

              {completedJarsCount === 0 ? (
                <div className="p-8 rounded-2xl border border-dashed border-ui-border bg-ui-surface-inset text-center flex flex-col items-center gap-2">
                  <FaArchive className="text-ui-text-muted text-2xl" />
                  <p className="text-xs text-ui-text-muted max-w-xs">
                    Your collection is waiting for its first sealed jar! Complete 50 tasks to seal Jar #1.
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
                        {/* Miniature Wide-Neck Glass Jar (100% Sealed) */}
                        <div className="relative w-16 h-18 flex flex-col items-center justify-end">
                          {/* Wide Open Top Glass Rim */}
                          <div className="w-14 h-1 border border-ui-border rounded-full bg-ui-surface z-20" />

                          {/* Wide Glass Jar Neck */}
                          <div className="w-11 h-1.5 border-x border-ui-border bg-ui-surface z-20 -mt-0.5" />

                          {/* Minimal Wide Glass Jar Body with Full Liquid Fill */}
                          <div className="relative w-full h-15 rounded-b-xl rounded-t-sm border border-ui-border bg-ui-surface overflow-hidden flex flex-col justify-end p-1 z-10 -mt-0.5 shadow-2xs">
                            {/* Full Solid Liquid Fill */}
                            <div className="absolute inset-0 bg-ui-accent/20 border-t border-ui-accent/40 pointer-events-none" />

                            {/* Centered Score */}
                            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-10">
                              <span className="text-xs font-bold text-ui-text">
                                50
                              </span>
                              <span className="text-[8px] font-semibold text-ui-text-muted">
                                /50
                              </span>
                            </div>
                          </div>

                          {/* Mini Base Border */}
                          <div className="w-12 h-0.5 bg-ui-border rounded-full -mt-0.5" />
                        </div>

                        {/* Jar Title */}
                        <span className="text-xs font-bold text-ui-text-heading">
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

      {/* Main Task Jar Widget */}
      <RightSideWrapper heading="Task Jar">
        <div className="flex flex-col items-center gap-3 w-full text-center">
          {/* Active Jar Badge & Shelf Link */}
          <div className="flex items-center justify-between w-full px-1">
            <span className="text-xs font-bold text-ui-accent px-2.5 py-0.5 rounded-lg bg-ui-accent/10 border border-ui-accent/20">
              Jar #{currentJarNumber} Active
            </span>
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

          {/* Minimal Wide-Neck Glass Jar Container */}
          <div
            className={`relative w-28 h-30 flex flex-col items-center justify-end transition-transform my-0.5 ${
              isJiggling ? "animate-jar-jiggle" : ""
            }`}
          >
            {/* Animated dropping token when a task is completed */}
            {isDropping && (
              <div className="absolute -top-3 z-30 animate-jar-drop pointer-events-none">
                <div className="w-3.5 h-3.5 rounded-full bg-ui-accent shadow-xs border border-ui-surface" />
              </div>
            )}

            {/* Wide Open Top Glass Rim */}
            <div className="w-24 h-1.5 border-2 border-ui-border rounded-full bg-ui-surface z-20" />

            {/* Wide Glass Jar Neck */}
            <div className="w-20 h-2 border-x-2 border-ui-border bg-ui-surface z-20 -mt-0.5" />

            {/* Flat Minimal Wide Glass Jar Body */}
            <div className="relative w-full h-26 rounded-b-2xl rounded-t-md border-2 border-ui-border bg-ui-surface overflow-hidden flex flex-col justify-end p-2 z-10 -mt-0.5">
              {/* Flat Solid Fill Level */}
              <div
                className="absolute bottom-0 inset-x-0 bg-ui-accent/20 border-t border-ui-accent/40 transition-all duration-500 rounded-b-xl pointer-events-none"
                style={{ height: `${Math.max(jarFillPercent, 6)}%` }}
              />

              {/* Centered Score Display */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-10 select-none">
                <div className="flex items-baseline gap-0.5">
                  <span className="text-base font-bold text-ui-text-heading">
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

            {/* Jar Base Border */}
            <div className="w-22 h-0.5 bg-ui-border rounded-full -mt-0.5" />
          </div>

          {/* Testing Simulator Controls */}
          <div className="flex flex-col gap-1.5 w-full pt-2 border-t border-ui-border">
            <div className="flex items-center justify-between text-[10px] text-ui-text-muted px-0.5">
              <span className="font-semibold uppercase tracking-wider text-[9px]">Test Jar Fill</span>
              {testOffset > 0 && (
                <button
                  type="button"
                  onClick={() => setTestOffset(0)}
                  className="text-ui-danger hover:underline font-semibold cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>
            <div className="grid grid-cols-4 gap-1">
              <button
                type="button"
                onClick={() => setTestOffset((prev) => prev + 1)}
                className="py-1 px-1.5 text-[10px] font-semibold rounded-lg bg-ui-surface border border-ui-border hover:border-ui-accent hover:bg-ui-hover text-ui-text transition-all cursor-pointer shadow-2xs"
                title="Add 1 completed task"
              >
                +1
              </button>
              <button
                type="button"
                onClick={() => setTestOffset((prev) => prev + 10)}
                className="py-1 px-1.5 text-[10px] font-semibold rounded-lg bg-ui-surface border border-ui-border hover:border-ui-accent hover:bg-ui-hover text-ui-text transition-all cursor-pointer shadow-2xs"
                title="Add 10 completed tasks"
              >
                +10
              </button>
              <button
                type="button"
                onClick={() => setTestOffset((prev) => prev + 25)}
                className="py-1 px-1.5 text-[10px] font-semibold rounded-lg bg-ui-surface border border-ui-border hover:border-ui-accent hover:bg-ui-hover text-ui-text transition-all cursor-pointer shadow-2xs"
                title="Add 25 completed tasks"
              >
                +25
              </button>
              <button
                type="button"
                onClick={() => setTestOffset((prev) => prev + 50)}
                className="py-1 px-1.5 text-[10px] font-semibold rounded-lg bg-ui-accent/15 border border-ui-accent/30 hover:bg-ui-accent hover:text-white text-ui-accent transition-all cursor-pointer shadow-2xs"
                title="Add 50 completed tasks (Seal full jar)"
              >
                +50
              </button>
            </div>
          </div>
        </div>
      </RightSideWrapper>
    </>
  );
};

export default TaskJarWidget;
