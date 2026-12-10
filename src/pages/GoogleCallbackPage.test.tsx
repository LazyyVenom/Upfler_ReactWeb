import { StrictMode, act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const exchangeGoogleCode = vi.fn();
const track = vi.fn();
const primeSession = vi.fn();

vi.mock("@/features/auth/services/sessionApi", () => ({
  exchangeGoogleCode: (...args: unknown[]) => exchangeGoogleCode(...args),
  revokeSession: vi.fn(),
}));

vi.mock("@/core/session/primeSession", () => ({
  primeSession: (...args: unknown[]) => primeSession(...args),
}));

vi.mock("@/lib/analytics", () => ({
  track: (...args: unknown[]) => track(...args),
}));

const TOKENS = { access_token: "access-token", refresh_token: "refresh-token", token_type: "bearer" };

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;

async function renderCallback(query: string) {
  vi.resetModules();
  const { default: GoogleCallbackPage } = await import("@/pages/GoogleCallbackPage");
  const pkce = await import("@/features/auth/utils/googlePkce");
  const { useAuthStore } = await import("@/features/auth/store/authStore");

  const mount = async (override?: string) => {
    window.history.replaceState(null, "", `/google-callback?${override ?? query}`);
    await act(async () => {
      root.render(
        <StrictMode>
          <MemoryRouter initialEntries={["/google-callback"]}>
            <Routes>
              <Route path="/google-callback" element={<GoogleCallbackPage />} />
              <Route path="/home" element={<p>home page</p>} />
              <Route path="/tasks" element={<p>tasks page</p>} />
              <Route path="/login" element={<p>login page</p>} />
            </Routes>
          </MemoryRouter>
        </StrictMode>,
      );
    });
  };

  return { pkce, useAuthStore, mount };
}

async function settle() {
  for (let i = 0; i < 5; i++) {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
  }
}

beforeEach(() => {
  localStorage.clear();
  exchangeGoogleCode.mockReset();
  track.mockReset();
  primeSession.mockReset();
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe("GoogleCallbackPage", () => {
  it("shows the signing-in state, exchanges once under StrictMode and goes to the return path", async () => {
    let resolve: (value: typeof TOKENS) => void = () => undefined;
    exchangeGoogleCode.mockReturnValue(new Promise((r) => (resolve = r)));
    const { pkce, useAuthStore, mount } = await renderCallback("");
    const handle = await pkce.createGoogleChallenge({ username: "sam", returnPath: "/tasks" });
    await mount(`code=one&flow=${handle}`);

    expect(container.textContent).toContain("Signing you in");
    resolve(TOKENS);
    await settle();

    expect(exchangeGoogleCode).toHaveBeenCalledTimes(1);
    expect(container.textContent).toContain("tasks page");
    expect(primeSession).toHaveBeenCalledWith("/tasks");
    expect(useAuthStore.getState().accessToken).toBe("access-token");
    expect(track).toHaveBeenCalledTimes(1);
    expect(track).toHaveBeenCalledWith("user_logged_in", { method: "google" });
  });

  it("goes to /login with an expired failure and tracks sign_in_failed once", async () => {
    const { useAuthStore, mount } = await renderCallback(`code=one&flow=${"A".repeat(43)}`);
    await mount();
    await settle();

    expect(exchangeGoogleCode).not.toHaveBeenCalled();
    expect(container.textContent).toContain("login page");
    expect(useAuthStore.getState().signInFailure).toEqual({ kind: "expired", detail: undefined });
    expect(track).toHaveBeenCalledTimes(1);
    expect(track).toHaveBeenCalledWith("sign_in_failed", {
      method: "google",
      kind: "expired",
      reason: "missing_verifier",
    });
  });

  it("reports a cancelled sign-in", async () => {
    const { useAuthStore, mount } = await renderCallback("error=access_denied");
    await mount();
    await settle();

    expect(container.textContent).toContain("login page");
    expect(useAuthStore.getState().signInFailure?.kind).toBe("cancelled");
    expect(track).toHaveBeenCalledWith("sign_in_failed", {
      method: "google",
      kind: "cancelled",
      reason: "access_denied",
    });
  });
});
