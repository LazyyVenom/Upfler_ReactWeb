import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/layout/DashboardLayout/ProfileElement", () => ({ default: () => null }));
vi.mock("@/features/social/components/PeopleWithYourInterests", () => ({
  PeopleFinder: () => <input aria-label="Search people" />,
}));

import MobileMoreSheet from "./MobileMoreSheet";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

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
  vi.restoreAllMocks();
});

async function render(node: React.ReactNode) {
  await act(async () => {
    root.render(<MemoryRouter>{node}</MemoryRouter>);
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
}

describe("MobileMoreSheet", () => {
  it("opens people search in a sheet from the People entry", async () => {
    const onClose = vi.fn();
    await render(<MobileMoreSheet onClose={onClose} />);
    const people = [...document.querySelectorAll<HTMLButtonElement>('[role="dialog"] button')].find(
      (b) => b.textContent === "People",
    )!;
    await act(async () => {
      people.click();
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    const dialogs = document.querySelectorAll('[role="dialog"]');
    expect(dialogs).toHaveLength(1);
    expect(dialogs[0].querySelector("h2")?.textContent).toBe("People");
    expect(dialogs[0].querySelector('[aria-label="Search people"]')).not.toBeNull();
    expect(onClose).not.toHaveBeenCalled();
    await act(async () => {
      document.querySelector<HTMLButtonElement>('[aria-label="Close dialog"]')!.click();
      await new Promise((resolve) => setTimeout(resolve, 250));
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
