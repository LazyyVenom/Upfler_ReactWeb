import { useState } from "react";
import DashboardBase from "@/layout/DashboardLayout/DashboardBase";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import { DarkButton, OutlineButton } from "@/shared/components/Button/Buttons";
import PageHeader from "@/shared/components/PageHeader/PageHeader";
import {
  FaStar,
  FaCheck,
  FaShieldAlt,
  FaBolt,
  FaCrown,
  FaChevronDown,
  FaChevronUp,
  FaInfinity,
  FaBrain,
  FaChartLine,
} from "react-icons/fa";
import { IoFlame } from "react-icons/io5";

type BillingCycle = "monthly" | "annual";

interface PricingPlan {
  id: string;
  name: string;
  badge?: string;
  description: string;
  monthlyPrice: number;
  annualPrice: number;
  isPopular?: boolean;
  features: string[];
  ctaText: string;
  isCurrent?: boolean;
}

const PLANS: PricingPlan[] = [
  {
    id: "free",
    name: "Free Explorer",
    description: "Essential habit tracking and community sharing for getting started.",
    monthlyPrice: 0,
    annualPrice: 0,
    isCurrent: true,
    features: [
      "Up to 5 active daily habits",
      "Basic task checklist",
      "Public community feed & cheering",
      "Weekly division leaderboards",
      "Standard pixel avatar generator",
    ],
    ctaText: "Current Plan",
  },
  {
    id: "pro",
    name: "Pro Adventurer",
    badge: "Most Popular",
    description: "Advanced analytics, AI breakdown, and streak protection for serious builders.",
    monthlyPrice: 9,
    annualPrice: 6,
    isPopular: true,
    features: [
      "Unlimited habits & task management",
      "AI Habit Breakdown & Smart Milestones",
      "Deep streak analytics & heatmap calendars",
      "3 Monthly Streak Freeze Shields",
      "Custom pixel avatar frames & badges",
      "Priority multi-device cloud synchronization",
      "Custom audio reminder themes & quiet hours",
    ],
    ctaText: "Upgrade to Pro",
  },
  {
    id: "lifetime",
    name: "Legend Lifetime",
    badge: "Best Long-Term Value",
    description: "One-time investment for lifelong consistency and exclusive perks.",
    monthlyPrice: 19,
    annualPrice: 149, // One-time price representation
    features: [
      "Everything in Pro with lifetime access",
      "Private accountability circles & squads",
      "1-on-1 habit architecture review session",
      "Exclusive Legend avatar aura & VIP badge",
      "Direct roadmap voting & beta access",
      "Webhook & API data export integrations",
    ],
    ctaText: "Get Lifetime Club",
  },
];

const FAQS = [
  {
    q: "Can I cancel or switch plans at any time?",
    a: "Yes, you can cancel or change your subscription at any time with a single click from your settings. If you cancel, your Pro perks remain active until the end of your current billing period.",
  },
  {
    q: "How do Streak Freeze Shields work?",
    a: "Life happens! Pro members receive 3 Streak Freeze Shields each month. If you miss a day due to illness or travel, your shield automatically prevents your streak counter from resetting to zero.",
  },
  {
    q: "What happens to my data if I downgrade to Free?",
    a: "Your habit data, historical logs, and XP are never deleted. If you have more than 5 habits, they will become read-only until you choose which 5 you'd like to actively track.",
  },
  {
    q: "Do you offer student or non-profit discounts?",
    a: "Yes! We offer a 50% discount on all annual Pro subscriptions for students, educators, and open-source contributors. Contact support to claim your pass.",
  },
];

function UpgradeMainSection() {
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("annual");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [upgradingPlan, setUpgradingPlan] = useState<string | null>(null);

  const toggleFaq = (index: number) => {
    setOpenFaq((prev) => (prev === index ? null : index));
  };

  const handlePlanClick = (planId: string) => {
    if (planId === "free") return;
    setUpgradingPlan(planId);
    setTimeout(() => {
      alert(`Thank you for your interest! UpFler Pro upgrade checkout initialized for ${planId.toUpperCase()} tier.`);
      setUpgradingPlan(null);
    }, 600);
  };

  return (
    <div className="w-full flex flex-col gap-6">
      {/* Page Header */}
      <PageHeader
        title="Upgrade"
        actions={
          <div className="flex items-center gap-1.5 bg-ui-surface border border-ui-border p-1 rounded-xl shadow-2xs">
            <button
              type="button"
              onClick={() => setBillingCycle("monthly")}
              className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                billingCycle === "monthly"
                  ? "bg-ui-bold text-ui-text-inverse shadow-2xs"
                  : "text-ui-text-muted hover:text-ui-text"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle("annual")}
              className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
                billingCycle === "annual"
                  ? "bg-ui-bold text-ui-text-inverse shadow-2xs"
                  : "text-ui-text-muted hover:text-ui-text"
              }`}
            >
              <span>Annual</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-black bg-emerald-500 text-white shadow-2xs">
                -33%
              </span>
            </button>
          </div>
        }
      />

      {/* Pricing Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
        {PLANS.map((plan) => {
          const isLifetime = plan.id === "lifetime";
          const displayPrice = isLifetime
            ? billingCycle === "annual"
              ? "$149"
              : "$19"
            : plan.monthlyPrice === 0
            ? "$0"
            : billingCycle === "annual"
            ? `$${plan.annualPrice}`
            : `$${plan.monthlyPrice}`;

          const priceSubtext = isLifetime
            ? billingCycle === "annual"
              ? "one-time payment"
              : "/ month"
            : plan.monthlyPrice === 0
            ? "forever free"
            : `/ month ${billingCycle === "annual" ? "(billed annually)" : ""}`;

          return (
            <div
              key={plan.id}
              className={`rounded-3xl p-6 flex flex-col justify-between transition-all relative ${
                plan.isPopular
                  ? "border-2 border-ui-accent bg-ui-surface-raised shadow-md ring-4 ring-ui-accent/15"
                  : "border border-ui-border bg-ui-surface-raised shadow-2xs hover:border-ui-border-bold"
              }`}
            >
              {/* Popular / Value Badge */}
              {plan.badge && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 px-3 py-0.5 rounded-full text-[11px] font-black bg-ui-accent text-ui-accent-contrast shadow-sm whitespace-nowrap">
                  {plan.badge}
                </div>
              )}

              {/* Plan Top */}
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-black text-ui-text-heading">
                      {plan.name}
                    </h3>
                    {plan.isPopular ? (
                      <FaCrown className="text-amber-500 text-base" />
                    ) : isLifetime ? (
                      <FaInfinity className="text-indigo-400 text-base" />
                    ) : (
                      <FaBolt className="text-ui-text-muted text-base" />
                    )}
                  </div>
                  <p className="text-xs text-ui-text-muted leading-relaxed min-h-[36px]">
                    {plan.description}
                  </p>
                </div>

                {/* Price */}
                <div className="flex items-baseline gap-1.5 pb-2 border-b border-ui-border">
                  <span className="text-3xl sm:text-4xl font-black text-ui-text tracking-tight">
                    {displayPrice}
                  </span>
                  <span className="text-xs text-ui-text-muted font-medium">
                    {priceSubtext}
                  </span>
                </div>

                {/* Features List */}
                <div className="flex flex-col gap-2.5 pt-1">
                  <span className="text-xs font-bold text-ui-text-heading tracking-wide uppercase">
                    What's included:
                  </span>
                  {plan.features.map((feature, i) => (
                    <div key={i} className="flex items-start gap-2.5 text-xs text-ui-text-secondary leading-snug">
                      <FaCheck className="text-emerald-500 shrink-0 mt-0.5" size={12} />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Plan Action CTA */}
              <div className="pt-6 mt-6 border-t border-ui-border">
                {plan.isCurrent ? (
                  <button
                    type="button"
                    disabled
                    className="w-full py-2.5 text-xs font-bold rounded-xl bg-ui-surface border border-ui-border text-ui-text-muted cursor-not-allowed text-center"
                  >
                    Current Plan
                  </button>
                ) : plan.isPopular ? (
                  <DarkButton
                    onClick={() => handlePlanClick(plan.id)}
                    className="w-full py-3 text-xs font-bold shadow-md cursor-pointer justify-center text-center"
                  >
                    {upgradingPlan === plan.id ? "Processing..." : plan.ctaText}
                  </DarkButton>
                ) : (
                  <OutlineButton
                    onClick={() => handlePlanClick(plan.id)}
                    className="w-full py-2.5 text-xs font-bold hover:border-ui-accent hover:text-ui-accent transition-colors cursor-pointer justify-center text-center"
                  >
                    {upgradingPlan === plan.id ? "Processing..." : plan.ctaText}
                  </OutlineButton>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Feature Highlights Grid */}
      <div className="p-6 sm:p-8 rounded-3xl border border-ui-border bg-ui-surface-raised flex flex-col gap-6 shadow-2xs">
        <div className="text-center max-w-md mx-auto flex flex-col gap-1">
          <h2 className="text-xl font-bold text-ui-text-heading">
            Why Builders Choose UpFler Pro
          </h2>
          <p className="text-xs text-ui-text-muted">
            Features engineered based on behavioral psychology to keep you on track.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-ui-surface border border-ui-border flex flex-col gap-2 shadow-2xs">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center text-lg">
              <IoFlame />
            </div>
            <h3 className="text-sm font-bold text-ui-text">Streak Freeze Shields</h3>
            <p className="text-xs text-ui-text-muted leading-relaxed">
              Never lose months of streak progress from a single sick day. Protect your momentum stress-free.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-ui-surface border border-ui-border flex flex-col gap-2 shadow-2xs">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center text-base">
              <FaBrain />
            </div>
            <h3 className="text-sm font-bold text-ui-text">AI Habit Breakdown</h3>
            <p className="text-xs text-ui-text-muted leading-relaxed">
              Transform daunting goals into atomic, friction-free daily routines automatically generated for you.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-ui-surface border border-ui-border flex flex-col gap-2 shadow-2xs">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center text-base">
              <FaChartLine />
            </div>
            <h3 className="text-sm font-bold text-ui-text">Consistency Heatmaps</h3>
            <p className="text-xs text-ui-text-muted leading-relaxed">
              Visualize your habit adherence with GitHub-style matrix calendars and insightful completion trends.
            </p>
          </div>
        </div>
      </div>

      {/* FAQ Accordion */}
      <div className="p-6 sm:p-8 rounded-3xl border border-ui-border bg-ui-surface-raised flex flex-col gap-4 shadow-2xs">
        <h2 className="text-lg font-bold text-ui-text-heading pb-2 border-b border-ui-border">
          Frequently Asked Questions
        </h2>
        <div className="flex flex-col divide-y divide-ui-border">
          {FAQS.map((faq, i) => {
            const isOpen = openFaq === i;
            return (
              <div key={i} className="py-4 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => toggleFaq(i)}
                  className="flex items-center justify-between gap-4 text-left font-bold text-sm text-ui-text hover:text-ui-accent transition-colors cursor-pointer w-full"
                >
                  <span>{faq.q}</span>
                  <span className="text-ui-text-muted shrink-0">
                    {isOpen ? <FaChevronUp size={12} /> : <FaChevronDown size={12} />}
                  </span>
                </button>
                {isOpen && (
                  <p className="text-xs sm:text-sm text-ui-text-secondary leading-relaxed pt-1">
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function UpgradeRightSection() {
  return (
    <div className="flex flex-col gap-4 w-full">
      {/* Current Plan Status */}
      <RightSideWrapper heading="Your Membership" maxHeight="none">
        <div className="flex flex-col gap-3.5 text-xs w-full">
          <div className="p-3.5 rounded-xl border border-ui-border bg-ui-surface-raised flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-[10px] text-ui-text-muted font-semibold uppercase">Active Plan</span>
              <span className="font-bold text-sm text-ui-text">Free Explorer</span>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-ui-surface border border-ui-border text-ui-text-muted">
              Active
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between text-[11px] font-semibold">
              <span className="text-ui-text-muted">Habits Used</span>
              <span className="text-ui-text">4 / 5 Habits</span>
            </div>
            <div className="w-full bg-ui-surface border border-ui-border rounded-full h-2 overflow-hidden">
              <div className="bg-amber-500 h-full rounded-full transition-all" style={{ width: "80%" }} />
            </div>
            <span className="text-[10px] text-ui-text-faded">
              Upgrade to Pro for unlimited habits & streak protection.
            </span>
          </div>
        </div>
      </RightSideWrapper>

      {/* Pro Guarantee Banner */}
      <div className="p-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 flex flex-col gap-2.5 shadow-2xs">
        <div className="flex items-center gap-2">
          <FaShieldAlt className="text-emerald-500 text-sm" />
          <span className="text-xs font-bold text-ui-text-heading">
            14-Day Money-Back Guarantee
          </span>
        </div>
        <p className="text-[11px] text-ui-text-secondary leading-relaxed">
          Try UpFler Pro completely risk-free. If you don't feel more consistent and productive within 14 days, get a full refund instantly.
        </p>
      </div>

      {/* Testimonial Quote */}
      <div className="p-4 rounded-2xl border border-ui-border bg-ui-surface-raised flex flex-col gap-2 shadow-2xs">
        <div className="flex items-center gap-1 text-amber-400 text-xs">
          <FaStar /><FaStar /><FaStar /><FaStar /><FaStar />
        </div>
        <p className="text-xs text-ui-text-secondary leading-relaxed italic">
          "UpFler Pro transformed my morning routine. The streak shields and AI breakdown kept me on track for 180+ straight days."
        </p>
        <span className="text-[11px] font-bold text-ui-text pt-1">
          — Alex Chen, Software Engineer
        </span>
      </div>
    </div>
  );
}

function UpgradePage() {
  return (
    <>
      <title>Upgrade &middot; UpFler</title>
      <DashboardBase
        main={<UpgradeMainSection />}
        right={<UpgradeRightSection />}
      />
    </>
  );
}

export default UpgradePage;
