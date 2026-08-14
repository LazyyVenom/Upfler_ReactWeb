import {
  FiCheckCircle,
  FiAward,
  FiZap,
  FiBarChart2,
  FiUsers,
  FiBookOpen,
  FiArrowRight,
  FiTarget,
  FiShield,
} from "react-icons/fi";

export default function FeatureSection() {
  const features = [
    {
      icon: <FiTarget className="w-6 h-6 text-zinc-900 dark:text-zinc-100" />,
      title: "Daily Habit Architecture",
      description:
        "Define repeatable routines, track micro-milestones, and keep daily commitments crystal clear with zero friction.",
      badge: "Discipline",
    },
    {
      icon: <FiZap className="w-6 h-6 text-zinc-900 dark:text-zinc-100" />,
      title: "Momentum & Streaks",
      description:
        "Visual streak trackers that turn small daily actions into unbreakable compounding progress over days, months, and years.",
      badge: "Consistency",
    },
    {
      icon: <FiUsers className="w-6 h-6 text-zinc-900 dark:text-zinc-100" />,
      title: "Accountability Without Brainrot",
      description:
        "A social feed restricted to real achievements, verified proofs, and genuine lessons. No vanity metrics or time-wasting algorithms.",
      badge: "Signal-Only",
    },
    {
      icon: <FiBarChart2 className="w-6 h-6 text-zinc-900 dark:text-zinc-100" />,
      title: "Visual Growth Analytics",
      description:
        "Understand your consistency trends with clean activity charts, completion heatmaps, and habit performance metrics.",
      badge: "Insights",
    },
    {
      icon: <FiAward className="w-6 h-6 text-zinc-900 dark:text-zinc-100" />,
      title: "Peer Leaderboards",
      description:
        "Compete on consistency rather than follower counts. Challenge friends to stay committed through friendly rivalry.",
      badge: "Motivation",
    },
    {
      icon: <FiBookOpen className="w-6 h-6 text-zinc-900 dark:text-zinc-100" />,
      title: "Learnings & Reflection Journal",
      description:
        "Document insights, capture key lessons from books or deep work, and build your personal knowledge repository.",
      badge: "Retention",
    },
  ];

  const steps = [
    {
      number: "01",
      title: "Define Your Target Habits",
      description:
        "Select pre-built templates or customize routines tailored to your career, fitness, and learning goals.",
    },
    {
      number: "02",
      title: "Log Proof & Maintain Streaks",
      description:
        "Check off habits daily, write reflection notes, and build an unbroken streak of disciplined execution.",
    },
    {
      number: "03",
      title: "Compete & Compound Growth",
      description:
        "Share progress with your circle, climb consistency boards, and watch small habits produce outsized results.",
    },
  ];

  return (
    <div className="w-full">
      {/* ─── Core Feature Bento Matrix ─────────────────── */}
      <section id="features" className="py-20 md:py-28 border-t border-zinc-200 dark:border-zinc-850">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-mono uppercase tracking-widest text-zinc-500 dark:text-zinc-400 px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 mb-3">
              Capabilities
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
              Built for people who value output over endless scroll.
            </h2>
            <p className="mt-4 text-base sm:text-lg text-zinc-600 dark:text-zinc-400">
              Every feature in Upfler is purpose-built to help you execute consistently,
              eliminate distractions, and stay accountable.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <div
                key={index}
                className="group relative p-6 sm:p-7 rounded-2xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800/90 hover:border-zinc-400 dark:hover:border-zinc-700 transition-all hover:shadow-lg flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-12 h-12 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center">
                      {feature.icon}
                    </div>
                    <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700/60">
                      {feature.badge}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-zinc-950 dark:text-zinc-100 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {feature.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-zinc-100 dark:border-zinc-800/60 flex items-center gap-1 text-xs font-medium text-zinc-500 dark:text-zinc-400 group-hover:text-zinc-950 dark:group-hover:text-zinc-100 transition-colors">
                  <span>Explore detail</span>
                  <FiArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── How It Works (3-Step Habit Loop) ──────────── */}
      <section
        id="how-it-works"
        className="py-20 md:py-28 bg-zinc-100/50 dark:bg-zinc-900/30 border-y border-zinc-200 dark:border-zinc-800/80"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-mono uppercase tracking-widest text-zinc-500 dark:text-zinc-400 px-3 py-1 rounded-full bg-zinc-200/60 dark:bg-zinc-800 border border-zinc-300/80 dark:border-zinc-700 mb-3">
              Workflow
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
              The Habit Execution Loop
            </h2>
            <p className="mt-3 text-base text-zinc-600 dark:text-zinc-400">
              A simple, frictionless system designed to keep your momentum alive.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {steps.map((step, idx) => (
              <div
                key={idx}
                className="relative p-6 rounded-2xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 flex flex-col"
              >
                <div className="text-3xl font-mono font-bold text-zinc-300 dark:text-zinc-700 mb-4">
                  {step.number}
                </div>
                <h3 className="text-lg font-semibold text-zinc-950 dark:text-zinc-100 mb-2">
                  {step.title}
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Philosophy Section ────────────────────────── */}
      <section
        id="philosophy"
        className="py-20 md:py-28 border-b border-zinc-200 dark:border-zinc-800/80"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="w-12 h-12 rounded-2xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center mx-auto mb-6">
            <FiShield className="w-6 h-6 text-zinc-900 dark:text-zinc-100" />
          </div>
          <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50 max-w-3xl mx-auto leading-snug">
            Social media shouldn’t leave you feeling empty. It should propel you forward.
          </h2>
          <p className="mt-6 text-base sm:text-lg text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto leading-relaxed">
            Most platforms thrive on keeping you scrolling. Upfler is built on the
            opposite premise: get in, track your goals, share authentic progress, get
            inspired, and get back to real life.
          </p>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4 text-left max-w-3xl mx-auto">
            <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center gap-2 font-semibold text-sm text-zinc-900 dark:text-zinc-100">
                <FiCheckCircle className="w-4 h-4 text-zinc-900 dark:text-zinc-100 shrink-0" />
                <span>Zero Rage-Bait</span>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                No algorithms optimized for outrage or clickbait engagement.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center gap-2 font-semibold text-sm text-zinc-900 dark:text-zinc-100">
                <FiCheckCircle className="w-4 h-4 text-zinc-900 dark:text-zinc-100 shrink-0" />
                <span>Signal Over Noise</span>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                Feeds focus on actual habit completions and milestones.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center gap-2 font-semibold text-sm text-zinc-900 dark:text-zinc-100">
                <FiCheckCircle className="w-4 h-4 text-zinc-900 dark:text-zinc-100 shrink-0" />
                <span>Mutual Growth</span>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                A community that genuinely pushes you to achieve your highest potential.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Final CTA Banner ──────────────────────────── */}
      <section className="py-20 md:py-24">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl p-8 sm:p-14 bg-zinc-900 dark:bg-zinc-900 text-zinc-100 border border-zinc-800 text-center relative overflow-hidden shadow-2xl">
            <div className="relative z-10 max-w-2xl mx-auto">
              <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-white">
                Start building your daily momentum today.
              </h2>
              <p className="mt-4 text-base sm:text-lg text-zinc-400">
                Join our community of builders, learners, and high-performers. Free to use.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
                <a
                  href="/signup"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl font-medium text-base bg-white text-zinc-950 hover:bg-zinc-200 transition-all shadow-md active:scale-95"
                >
                  Create Your Free Account
                  <FiArrowRight className="w-4 h-4" />
                </a>
                <a
                  href="/login"
                  className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 rounded-xl font-medium text-base text-zinc-300 hover:text-white border border-zinc-700 hover:border-zinc-500 transition-all"
                >
                  Sign In
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Minimalist Monochrome Footer ─────────────── */}
      <footer className="py-12 border-t border-zinc-200 dark:border-zinc-800 text-xs text-zinc-500 dark:text-zinc-400">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold tracking-tight text-zinc-900 dark:text-zinc-100 text-sm">
              UpFler
            </span>
            <span>• Productive Social Media</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="#features" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">
              How It Works
            </a>
            <a href="#philosophy" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">
              Philosophy
            </a>
            <a href="/login" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">
              Log In
            </a>
            <a href="/signup" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">
              Register
            </a>
          </div>
          <div>
            © {new Date().getFullYear()} UpFler. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
