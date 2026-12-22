import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { AuthConsent } from "@/features/auth/components/AuthConsent";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe("AuthConsent", () => {
  it("renders the consent line with terms and privacy links", () => {
    act(() => {
      root.render(
        <MemoryRouter>
          <AuthConsent />
        </MemoryRouter>,
      );
    });

    expect(container.textContent).toBe(
      "By continuing, you agree to our Terms of Use and Privacy Policy and confirm you are 13 or older.",
    );
    const links = Array.from(container.querySelectorAll("a"));
    expect(links.map((a) => [a.textContent, a.getAttribute("href")])).toEqual([
      ["Terms of Use", "/terms"],
      ["Privacy Policy", "/privacy"],
    ]);
  });
});
