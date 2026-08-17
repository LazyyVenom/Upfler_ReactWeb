import React from "react";
import { Link } from "react-router-dom";
import { FiArrowRight, FiCheck } from "react-icons/fi";

export const BlogCtaBanner: React.FC = () => {
  return (
    <div className="rounded-2xl border border-ui-border bg-ui-surface p-6 sm:p-8 my-10 text-center sm:text-left transition-colors">
      <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
        <div className="max-w-xl">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg text-xs font-semibold bg-ui-surface-overlay text-ui-text border border-ui-border-subtle mb-3">
            <span>Turn Knowledge Into Action</span>
          </div>

          <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-ui-text mb-2">
            Build consistency and track habits with UpFler.
          </h3>

          <p className="text-xs sm:text-sm text-ui-text-secondary leading-relaxed mb-4">
            Track daily habits, earn XP, maintain streaks, and share verified progress with friends. No brainrot, no distractions.
          </p>

          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-ui-text-muted">
            <div className="flex items-center gap-1.5">
              <FiCheck className="text-ui-text font-bold" />
              <span>100% Free Forever</span>
            </div>
            <div className="flex items-center gap-1.5">
              <FiCheck className="text-ui-text font-bold" />
              <span>Gamified XP & Streaks</span>
            </div>
            <div className="flex items-center gap-1.5">
              <FiCheck className="text-ui-text font-bold" />
              <span>Social Accountability</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-2.5 shrink-0 w-full sm:w-auto">
          <Link
            to="/signup"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-ui-bold text-ui-text-inverse font-semibold text-xs sm:text-sm hover:opacity-90 transition-all active:scale-95"
          >
            <span>Get Started Free</span>
            <FiArrowRight size={14} />
          </Link>
          <Link
            to="/login"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-ui-border bg-ui-surface text-ui-text font-semibold text-xs sm:text-sm hover:bg-ui-hover transition-all active:scale-95"
          >
            <span>Log In</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
