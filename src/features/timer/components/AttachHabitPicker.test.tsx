import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import { AttachHabitPicker } from "./AttachHabitPicker";
import FocusSettingsPopover from "./FocusSettingsPopover";
import { useFocusSessionsStore } from "../store/focusSessionsStore";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const habit = {
  template_id: "h1",
  name: "Deep Work",
  value: 25,
  streak: 2,
  target_value: 60,
  unit_name: "minutes",
  unit_abbreviation: "min",
  min_value: 0,
  target_type: "DAILY" as const,
  publishing_type: null,
};

let container: HTMLDivElement;
let root: Root;
const originalMatchMedia = window.matchMedia;

function setPhone(phone: boolean) {
  window.matchMedia = ((query: string) => ({
    matches: phone,
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  })) as unknown as typeof window.matchMedia;
}

function button(label: string): HTMLButtonElement {
  const match = [...document.querySelectorAll("button")].find(
    (b) => b.getAttribute("aria-label") === label || b.textContent?.trim().startsWith(label),
  );
  if (!match) throw new Error(`button ${label} not found`);
  return match as HTMLButtonElement;
}

async function press(el: HTMLElement) {
  await act(async () => {
    el.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
    el.click();
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
}

beforeEach(() => {
  useUserHabitDataStore.setState({ user_habits: [habit] });
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  window.matchMedia = originalMatchMedia;
});

describe("AttachHabitPicker", () => {
  it("opens as an inline popover on wider screens", async () => {
    setPhone(false);
    const onSelect = vi.fn();
    await act(async () => {
      root.render(<AttachHabitPicker selectedHabitId={null} onSelect={onSelect} unitOf={(h) => h.unit_abbreviation} />);
    });
    await press(button("Attach habit"));
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    expect(button("Deep Work")).toBeTruthy();
    await press(button("Deep Work"));
    expect(onSelect).toHaveBeenCalledWith("h1");
    expect(() => button("Deep Work")).toThrow();
  });

  it("opens as a bottom sheet on phones and selects from it", async () => {
    setPhone(true);
    const onSelect = vi.fn();
    await act(async () => {
      root.render(<AttachHabitPicker selectedHabitId={null} onSelect={onSelect} unitOf={(h) => h.unit_abbreviation} />);
    });
    await press(button("Attach habit"));
    const dialog = document.querySelector('[role="dialog"]');
    expect(dialog?.textContent).toContain("Attach habit");
    await press(button("Deep Work"));
    expect(onSelect).toHaveBeenCalledWith("h1");
    expect(document.querySelector('[role="dialog"]')).toBeNull();
  });
});

describe("AttachHabitPicker with an attached habit", () => {
  it.each([
    ["the selected habit again", async () => {
      await press(document.querySelector<HTMLButtonElement>('[title="Attached: Deep Work"]')!);
      await press([...document.querySelectorAll("button")].find((b) => b.textContent?.includes("Attached"))!);
    }],
    ["the chip's X", () => press(button("Detach habit"))],
  ])("detaches from %s", async (_, detach) => {
    setPhone(false);
    const onSelect = vi.fn();
    await act(async () => {
      root.render(<AttachHabitPicker selectedHabitId="h1" onSelect={onSelect} unitOf={(h) => h.unit_abbreviation} />);
    });
    await detach();
    expect(onSelect).toHaveBeenCalledWith(null);
  });
});

describe("FocusSettingsPopover", () => {
  it("opens as a bottom sheet on phones and saves", async () => {
    setPhone(true);
    const saveSettings = vi.fn().mockResolvedValue(undefined);
    useFocusSessionsStore.setState({ settings: null, saveSettings });
    await act(async () => {
      root.render(<FocusSettingsPopover />);
    });
    await press(button("Timer settings"));
    const dialog = document.querySelector('[role="dialog"]');
    expect(dialog?.textContent).toContain("Timer settings");
    await press(button("Save"));
    expect(saveSettings).toHaveBeenCalledTimes(1);
    expect(document.querySelector('[role="dialog"]')).toBeNull();
  });

  it("keeps the popover on wider screens", async () => {
    setPhone(false);
    await act(async () => {
      root.render(<FocusSettingsPopover />);
    });
    await press(button("Timer settings"));
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    expect(container.querySelector("form")).not.toBeNull();
  });
});
