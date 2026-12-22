import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/features/habits/services/habitsApi", () => ({
  updateHabitTemplate: vi.fn(),
  deleteHabitTemplate: vi.fn(),
  takeHabitTemplate: vi.fn(),
}));

vi.mock("@/features/profile/services/categoriesApi", () => ({
  fetchCategories: vi.fn().mockResolvedValue([
    { id: "c1", name: "Health" },
    { id: "c2", name: "Finance" },
  ]),
}));

import { deleteHabitTemplate, updateHabitTemplate } from "@/features/habits/services/habitsApi";
import HabitTemplateOwnerActions from "./HabitTemplateOwnerActions";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const template = {
  id: "t1",
  name: "QA Custom Habit",
  category_id: "c1",
  category_name: "Health",
  habit_type: "POSITIVE",
  unit_id: "u1",
  unit_name: "Times",
  unit_abbreviation: "x",
  is_owner: true,
};

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.mocked(deleteHabitTemplate).mockReset();
  vi.mocked(updateHabitTemplate).mockReset();
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

function button(label: string, scope: ParentNode = document): HTMLButtonElement {
  const match = [...scope.querySelectorAll("button")].find(
    (b) => b.getAttribute("aria-label") === label || b.textContent?.trim() === label,
  );
  if (!match) throw new Error(`button ${label} not found`);
  return match as HTMLButtonElement;
}

async function click(el: HTMLElement) {
  await act(async () => {
    el.click();
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
}

describe("HabitTemplateOwnerActions", () => {
  it("asks for confirmation before deleting and cancel keeps the template", async () => {
    const onDeleted = vi.fn();
    await act(async () => {
      root.render(<HabitTemplateOwnerActions template={template} onDeleted={onDeleted} />);
    });
    await click(button("Template options"));
    await click(button("Delete template"));
    expect(document.body.textContent).toContain('Delete template "QA Custom Habit"?');
    await click(button("Cancel"));
    expect(deleteHabitTemplate).not.toHaveBeenCalled();
    expect(onDeleted).not.toHaveBeenCalled();
  });

  it("deletes after confirming", async () => {
    vi.mocked(deleteHabitTemplate).mockResolvedValue();
    const onDeleted = vi.fn();
    await act(async () => {
      root.render(<HabitTemplateOwnerActions template={template} onDeleted={onDeleted} />);
    });
    await click(button("Template options"));
    await click(button("Delete template"));
    await click(button("Delete Template", document.querySelector('[role="dialog"]')!));
    expect(deleteHabitTemplate).toHaveBeenCalledWith("t1");
    expect(onDeleted).toHaveBeenCalled();
  });

  it("places extra items between edit and delete", async () => {
    const onSelect = vi.fn();
    await act(async () => {
      root.render(
        <HabitTemplateOwnerActions
          template={template}
          extraItems={[{ key: "remove", label: "Remove from my habits", danger: true, onSelect }]}
        />,
      );
    });
    await click(button("Template options"));
    const items = [...document.querySelectorAll('[role="menuitem"]')].map((el) => el.textContent?.trim());
    expect(items).toEqual(["Edit template", "Remove from my habits", "Delete template"]);
    await click(button("Remove from my habits"));
    expect(onSelect).toHaveBeenCalled();
  });

  it("opens the edit dialog from the options menu", async () => {
    await act(async () => {
      root.render(<HabitTemplateOwnerActions template={template} />);
    });
    expect(document.querySelectorAll("button")).toHaveLength(1);
    await click(button("Template options"));
    const items = [...document.querySelectorAll('[role="menuitem"]')].map((el) => el.textContent?.trim());
    expect(items).toEqual(["Edit template", "Delete template"]);
    await click(button("Edit template"));
    expect(document.querySelector("#template-name-t1")).not.toBeNull();
  });

  it("renames through the edit dialog", async () => {
    vi.mocked(updateHabitTemplate).mockResolvedValue({ ...template, name: "Budget Check" });
    const onUpdated = vi.fn();
    await act(async () => {
      root.render(<HabitTemplateOwnerActions template={template} onUpdated={onUpdated} />);
    });
    await click(button("Template options"));
    await click(button("Edit template"));
    const input = document.querySelector<HTMLInputElement>("#template-name-t1")!;
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
      setter.call(input, "  Budget Check ");
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await click(button("Save Template"));
    expect(updateHabitTemplate).toHaveBeenCalledWith("t1", {
      name: "Budget Check",
      category_id: "c1",
      habit_type: "POSITIVE",
    });
    expect(onUpdated).toHaveBeenCalledWith(expect.objectContaining({ name: "Budget Check" }));
  });
});
