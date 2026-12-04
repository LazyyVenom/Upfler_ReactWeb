import { FailurePet } from "@/shared/components/Failure/FailurePet";
import { FAILURE_COPY, type FailureCopy } from "@/shared/components/Failure/failureCopy";
import type { SignInFailure, SignInFailureKind } from "@/features/auth/store/authStore";

const COPY: Record<SignInFailureKind, { title: string; body: string; pet: FailureCopy["pet"] }> = {
  cancelled: {
    title: "Sign-in cancelled",
    body: "No worries. Continue whenever you're ready.",
    pet: { species: "kitty", mood: "content", anim: "idle" },
  },
  expired: {
    title: "That sign-in timed out",
    body: "Google sign-in only stays open for a few minutes. Start again below.",
    pet: { species: "owl", mood: "sleepy", anim: "idle" },
  },
  exists: {
    title: "This email already has an account",
    body: "Sign in the same way you did before.",
    pet: { species: "owl", mood: "content", anim: "idle" },
  },
  rateLimited: {
    title: FAILURE_COPY.rateLimited.title,
    body: FAILURE_COPY.rateLimited.body,
    pet: FAILURE_COPY.rateLimited.pet,
  },
  offline: {
    title: FAILURE_COPY.offline.title,
    body: "Reconnect, then continue with Google.",
    pet: FAILURE_COPY.offline.pet,
  },
  failed: {
    title: "Google sign-in didn't go through",
    body: "Something hiccuped along the way. Give it another try.",
    pet: { species: "fox", mood: "hungry", anim: "idle" },
  },
};

export function SignInFailureCard({ failure }: { failure: SignInFailure }) {
  const copy = COPY[failure.kind];
  return (
    <div
      role="alert"
      className="flex items-center gap-3 rounded-xl border border-ui-border bg-ui-surface-inset px-3 py-2.5 text-left"
    >
      <FailurePet
        kind="server"
        pet={copy.pet}
        confused={failure.kind === "exists" || failure.kind === "expired"}
        size={48}
      />
      <div className="flex-1 min-w-0 flex flex-col gap-0.5">
        <span className="text-xs sm:text-sm font-semibold text-ui-text-heading">{copy.title}</span>
        <span className="text-[11px] sm:text-xs text-ui-text-muted leading-relaxed">
          {failure.detail ?? copy.body}
        </span>
      </div>
    </div>
  );
}

export default SignInFailureCard;
