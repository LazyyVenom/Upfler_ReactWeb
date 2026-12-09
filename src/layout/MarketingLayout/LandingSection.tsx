import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { m, useReducedMotion } from "motion/react";
import { FiArrowRight, FiGlobe, FiSmartphone, FiWatch } from "react-icons/fi";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { useThemeStore } from "@/shared/store/themeStore";
import upflerIconDark from "@/assets/icons/upfler-icon.svg";
import upflerIconLight from "@/assets/icons/upfler-icon-light.svg";
import HeroBackground from "./components/HeroBackground";
import HeroOverlappingGraphs from "./components/HeroOverlappingGraphs";
import HeroAvatarOrbit from "./components/HeroAvatarOrbit";
import HeroMobileVisuals from "./components/HeroMobileVisuals";
import {
  sanitizeUsernameInput,
  validateUsername,
} from "@/features/auth/validation/authSchemas";
import { useUsernameAvailability } from "@/features/auth/hooks/useUsernameAvailability";

const PLATFORMS = [
  { label: "iPhone", Icon: FiSmartphone },
  { label: "Apple Watch", Icon: FiWatch },
  { label: "Web", Icon: FiGlobe },
];

const EASE = [0.22, 1, 0.36, 1] as const;

function useHeroParallax(enabled: boolean) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el) return;
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const px = (e.clientX / window.innerWidth - 0.5) * 2;
        const py = (e.clientY / window.innerHeight - 0.5) * 2;
        el.style.setProperty("--px", px.toFixed(3));
        el.style.setProperty("--py", py.toFixed(3));
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      el.style.removeProperty("--px");
      el.style.removeProperty("--py");
    };
  }, [enabled]);

  return ref;
}

export default function LandingSection() {
  const theme = useThemeStore((s) => s.theme);
  const navigate = useNavigate();
  const isWide = useMediaQuery("(min-width: 1280px)");
  const finePointer = useMediaQuery("(hover: hover) and (pointer: fine)");
  const reduce = useReducedMotion();
  const sectionRef = useHeroParallax(isWide && finePointer && !reduce);
  const inputRef = useRef<HTMLInputElement>(null);
  const [claimUsername, setClaimUsername] = useState("");
  const [submittedError, setSubmittedError] = useState<string | null>(null);

  const clean = sanitizeUsernameInput(claimUsername);
  const validationError = clean ? validateUsername(clean) : null;
  const availability = useUsernameAvailability(
    clean,
    clean.length > 0 && validationError === null,
  );
  const liveError =
    submittedError ??
    (clean.length >= 3 && validationError ? validationError : null) ??
    (availability === "taken" ? `u/${clean} is already taken` : null);

  const handleClaim = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clean) {
      navigate("/signup");
      return;
    }
    if (validationError) {
      setSubmittedError(validationError);
      inputRef.current?.focus();
      return;
    }
    if (availability === "taken") {
      inputRef.current?.focus();
      return;
    }
    navigate(`/signup?username=${encodeURIComponent(clean)}`);
  };

  return (
    <section
      ref={sectionRef}
      className="relative w-full min-h-[min(100svh,72rem)] flex items-center justify-center overflow-hidden pt-28 pb-16 sm:pt-32 sm:pb-24"
    >
      <HeroBackground />

      {isWide && (
        <m.div
          initial={reduce ? false : { opacity: 0, x: -32 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.25, ease: EASE }}
          className="absolute top-1/2 -translate-y-1/2 mt-6 left-[max(1.5rem,calc(50%-50rem))] z-10 scale-[0.84] min-[1400px]:scale-[0.94] 2xl:scale-100 origin-left"
        >
          <HeroOverlappingGraphs />
        </m.div>
      )}

      <div className="relative z-20 flex flex-col items-center text-center px-5 sm:px-6 w-full max-w-[44rem]">
        <div
          aria-hidden="true"
          className="lp-glow absolute left-1/2 top-[34%] -translate-x-1/2 -translate-y-1/2 w-[46rem] h-[30rem] max-w-[200vw] rounded-full pointer-events-none -z-10"
        />

        <div className="w-[4.5rem] h-[4.5rem] sm:w-24 sm:h-24 rounded-[1.4rem] sm:rounded-[1.7rem] border border-ui-border bg-ui-surface p-2 shadow-[0_20px_50px_-18px_rgb(0_0_0/0.45)]">
          <img
            src={theme === "dark" ? upflerIconLight : upflerIconDark}
            alt="UpFler logo"
            className="w-full h-full object-contain"
          />
        </div>

        <h1 className="mt-8 sm:mt-10 text-[clamp(2.6rem,11.6vw,3.6rem)] sm:text-7xl lg:text-8xl xl:text-[5rem] 2xl:text-[6rem] font-extrabold tracking-[-0.05em] leading-[0.92] text-ui-text whitespace-nowrap">
          Only progress.
        </h1>

        <p className="mt-5 sm:mt-6 text-base sm:text-xl text-ui-text-muted max-w-[22rem] sm:max-w-[30rem] leading-relaxed text-balance">
          Build daily habits, keep streaks and grow with friends. No brainrot,
          no doomscrolling.
        </p>

        <form onSubmit={handleClaim} className="w-full max-w-md mt-8 sm:mt-10">
          <div className="flex items-center h-[3.75rem] rounded-2xl bg-ui-surface border border-ui-border-bold/80 p-1.5 pl-4 shadow-[0_20px_50px_-24px_rgb(0_0_0/0.5)] transition-[border-color,box-shadow] duration-200 ease-out focus-within:border-ui-accent/70 focus-within:ring-4 focus-within:ring-ui-accent/15">
            <span className="pr-1 text-base font-semibold text-ui-text-muted select-none font-mono">
              u/
            </span>
            <input
              ref={inputRef}
              type="text"
              value={claimUsername}
              onChange={(e) => {
                setSubmittedError(null);
                setClaimUsername(sanitizeUsernameInput(e.target.value));
              }}
              placeholder="yourname"
              aria-label="Choose your username"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              maxLength={25}
              className="w-full min-w-0 h-full bg-transparent px-1 text-base font-medium text-ui-text placeholder:text-ui-text-muted outline-none"
            />
            <button
              type="submit"
              className="lp-btn inline-flex items-center justify-center gap-2 h-12 rounded-xl bg-ui-accent px-5 text-[15px] font-semibold text-ui-accent-contrast shrink-0 cursor-pointer"
            >
              <span>Join</span>
              <FiArrowRight className="lp-arrow w-4 h-4" />
            </button>
          </div>
          {clean.length > 0 && (liveError || availability === "checking" || availability === "available") && (
            <p
              className={`mt-2 text-xs font-medium ${
                liveError
                  ? "text-ui-danger"
                  : availability === "available"
                    ? "text-ui-success"
                    : "text-ui-text-muted"
              }`}
            >
              {liveError
                ? liveError
                : availability === "available"
                  ? `u/${clean} is available`
                  : "Checking availability..."}
            </p>
          )}
        </form>

        <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[13px] font-medium text-ui-text-muted">
          {PLATFORMS.map(({ label, Icon }) => (
            <li key={label} className="inline-flex items-center gap-1.5">
              <Icon className="w-3.5 h-3.5" />
              {label}
            </li>
          ))}
        </ul>

        {!isWide && (
          <div className="w-full flex justify-center mt-10 sm:mt-12">
            <HeroMobileVisuals />
          </div>
        )}
      </div>

      {isWide && (
        <m.div
          initial={reduce ? false : { opacity: 0, x: 32 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.25, ease: EASE }}
          className="absolute right-4 xl:right-8 2xl:right-14 top-1/2 -translate-y-1/2 mt-6 z-10 scale-[0.8] min-[1400px]:scale-[0.9] 2xl:scale-100 origin-right"
        >
          <HeroAvatarOrbit />
        </m.div>
      )}

      <a
        href="#how-it-works"
        aria-label="Scroll to how it works"
        className="hidden md:flex absolute bottom-6 left-1/2 -translate-x-1/2 z-20 w-11 h-11 items-center justify-center rounded-full text-ui-text-muted hover:text-ui-text transition-colors duration-200"
      >
        <span className="relative w-6 h-9 rounded-full border border-current flex justify-center">
          <span className="lp-cue-dot absolute top-2 w-1 h-1.5 rounded-full bg-current" />
        </span>
      </a>
    </section>
  );
}
