import React, { useState } from "react";
import { FiCheck, FiMail } from "react-icons/fi";

export const BlogNewsletterBanner: React.FC = () => {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes("@")) return;
    setSubmitted(true);
  };

  return (
    <div className="rounded-2xl border border-ui-border bg-ui-surface p-6 sm:p-7 my-8 transition-colors">
      <div className="flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="max-w-md text-center md:text-left">
          <div className="text-xs font-bold uppercase tracking-wider text-ui-text-muted mb-1.5">
            Weekly Growth Briefing
          </div>
          <h4 className="text-lg sm:text-xl font-bold tracking-tight text-ui-text mb-1.5">
            Level up your habit systems weekly
          </h4>
          <p className="text-xs sm:text-sm text-ui-text-secondary leading-relaxed">
            Get practical breakdowns on habit systems, streak mechanics, and productivity frameworks straight to your inbox.
          </p>
        </div>

        <div className="w-full md:w-auto">
          {submitted ? (
            <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-ui-surface-overlay border border-ui-border text-ui-text text-xs sm:text-sm font-semibold">
              <FiCheck size={14} />
              <span>You're in! Check your inbox soon.</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row items-center gap-2 w-full max-w-md">
              <div className="relative w-full">
                <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ui-text-muted" size={15} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                  className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-ui-border bg-ui-surface-overlay text-xs sm:text-sm text-ui-text placeholder:text-ui-text-faded focus:outline-hidden focus:border-ui-border-bold transition-colors"
                />
              </div>
              <button
                type="submit"
                className="w-full sm:w-auto shrink-0 px-4 py-2 rounded-xl bg-ui-bold text-ui-text-inverse text-xs sm:text-sm font-bold hover:opacity-90 transition-all active:scale-95 cursor-pointer"
              >
                Subscribe
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
