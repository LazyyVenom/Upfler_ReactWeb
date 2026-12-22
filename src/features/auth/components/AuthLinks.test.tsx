import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { AuthLinks } from "@/features/auth/components/AuthLinks";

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

function render(element: React.ReactElement) {
  act(() => {
    root.render(<MemoryRouter initialEntries={["/habits"]}>{element}</MemoryRouter>);
  });
  return Array.from(container.querySelectorAll("a"));
}

describe("AuthLinks", () => {
  it("uses the landing nav wording and links", () => {
    const links = render(<AuthLinks />);
    expect(links.map((a) => [a.textContent, a.getAttribute("href")])).toEqual([
      ["Log In", "/login"],
      ["Join", "/signup"],
    ]);
  });

  it("gives every link a 44px target and the landing button styles", () => {
    const [login, join] = render(<AuthLinks />);
    expect(login.className).toContain("h-11");
    expect(login.className).toContain("text-sm");
    expect(login.className).toContain("lp-link");
    expect(join.className).toContain("h-11");
    expect(join.className).toContain("rounded-xl");
    expect(join.className).toContain("lp-btn");
  });

  it("hides Join on phones only when asked to", () => {
    expect(render(<AuthLinks />)[1].className).not.toContain("max-sm:hidden");
    expect(render(<AuthLinks joinOnPhone={false} />)[1].className).toContain("max-sm:hidden");
  });
});
