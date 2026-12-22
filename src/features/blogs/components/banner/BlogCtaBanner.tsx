import React from "react";
import { Link } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";

export const BlogCtaBanner: React.FC = () => {
  return (
    <div className="rounded-2xl border border-ui-border bg-ui-surface p-6 sm:p-8 my-10 text-center sm:text-left transition-colors">
      <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
        <div className="max-w-xl">
          <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-ui-text mb-2">
            Build consistency and track habits with UpFler.
          </h3>

          <p className="text-xs sm:text-sm text-ui-text-secondary leading-relaxed">
            Streaks, XP and friends to keep you going.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-2.5 shrink-0 w-full sm:w-auto">
          <Link
            to="/signup"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-ui-bold text-ui-text-inverse font-semibold text-xs sm:text-sm hover:opacity-90 transition-all active:scale-95"
          >
            <span>Get Started Free</span>
            <FiArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
};
