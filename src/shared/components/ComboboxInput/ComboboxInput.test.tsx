import { act, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import ComboboxInput from "./ComboboxInput";
import { filterSuggestions } from "./filterSuggestions";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;
let latest = "";

function Harness({ initial = "" }: { initial?: string }) {
  const [value, setValue] = useState(initial);
  return (
    <ComboboxInput
      aria-label="Category"
      value={value}
      onChange={(next) => {
        latest = next;
        setValue(next);
      }}
      suggestions={["Focus", "Fitness", "Health", "Self Focus"]}
    />
  );
}

beforeEach(() => {
  latest = "";
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

function input() {
  return container.querySelector<HTMLInputElement>('input[role="combobox"]')!;
}

function options() {
  return [...document.querySelectorAll('[role="option"]')].map((el) => el.textContent);
}

async function type(text: string) {
  await act(async () => {
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
    setter.call(input(), text);
    input().dispatchEvent(new Event("input", { bubbles: true }));
  });
}

async function key(name: string) {
  await act(async () => {
    input().dispatchEvent(new KeyboardEvent("keydown", { key: name, bubbles: true }));
  });
}

describe("filterSuggestions", () => {
  it("puts prefix matches first, then substring matches", () => {
    expect(filterSuggestions(["Self Focus", "Focus", "Health"], "fo")).toEqual([
      "Focus",
      "Self Focus",
    ]);
  });

  it("hides an exact match and duplicate casings", () => {
    expect(filterSuggestions(["Focus", "focus", "Fitness"], "focus")).toEqual([]);
    expect(filterSuggestions(["Focus", "focus", "Fitness"], "")).toEqual(["Focus", "Fitness"]);
  });
});

describe("ComboboxInput", () => {
  it("shows every suggestion on focus and filters while typing", async () => {
    await act(async () => root.render(<Harness />));
    expect(input().getAttribute("aria-expanded")).toBe("false");
    expect(input().getAttribute("autocomplete")).toBe("off");
    await act(async () => input().focus());
    expect(options()).toEqual(["Focus", "Fitness", "Health", "Self Focus"]);
    expect(input().getAttribute("aria-expanded")).toBe("true");
    await type("he");
    expect(options()).toEqual(["Health"]);
    await type("Brand new");
    expect(options()).toEqual([]);
    expect(latest).toBe("Brand new");
  });

  it("selects with arrow keys and Enter", async () => {
    await act(async () => root.render(<Harness />));
    await act(async () => input().focus());
    await type("f");
    await key("ArrowDown");
    await key("ArrowDown");
    const active = input().getAttribute("aria-activedescendant");
    expect(document.getElementById(active!)?.textContent).toBe("Fitness");
    await key("Enter");
    expect(latest).toBe("Fitness");
    expect(document.querySelector('[role="listbox"]')).toBeNull();
  });

  it("closes on Escape and keeps the typed value", async () => {
    await act(async () => root.render(<Harness initial="He" />));
    await act(async () => input().focus());
    expect(options()).toEqual(["Health"]);
    await key("Escape");
    expect(document.querySelector('[role="listbox"]')).toBeNull();
    expect(input().value).toBe("He");
    await key("ArrowDown");
    expect(options()).toEqual(["Health"]);
  });

  it("picks a suggestion with the pointer", async () => {
    await act(async () => root.render(<Harness />));
    await act(async () => input().focus());
    const option = [...document.querySelectorAll('[role="option"]')].find(
      (el) => el.textContent === "Health",
    )!;
    await act(async () => {
      option.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true }));
    });
    expect(latest).toBe("Health");
  });
});
