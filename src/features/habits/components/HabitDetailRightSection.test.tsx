import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const fetchCategoryTemplates = vi.fn();

vi.mock("@/features/profile/services/categoriesApi", () => ({
  fetchCategories: vi.fn().mockResolvedValue([{ id: "c1", name: "Career & Professional" }]),
}));

vi.mock("../services/habitsApi", () => ({
  fetchCategoryTemplates: (...args: unknown[]) => fetchCategoryTemplates(...args),
}));

import HabitDetailRightSection from "./HabitDetailRightSection";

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
  fetchCategoryTemplates.mockReset();
});

async function renderSection() {
  await act(async () => {
    root.render(
      <MemoryRouter>
        <HabitDetailRightSection currentTemplateId="t1" categoryName="Career & Professional" />
      </MemoryRouter>,
    );
  });
  await act(async () => {
    await Promise.resolve();
  });
}

const tpl = (id: string, name: string) => ({ id, name, category_name: "Career & Professional" });

describe("HabitDetailRightSection", () => {
  it("keeps its place with placeholders while related templates load", async () => {
    fetchCategoryTemplates.mockReturnValue(new Promise(() => {}));
    await act(async () => {
      root.render(
        <MemoryRouter>
          <HabitDetailRightSection currentTemplateId="t1" categoryName="Career & Professional" />
        </MemoryRouter>,
      );
    });
    expect(container.textContent).toContain("Related habits");
    expect(container.querySelectorAll('[data-testid="related-skeleton"]').length).toBe(3);
  });

  it("renders nothing when the only template is the current one", async () => {
    fetchCategoryTemplates.mockResolvedValue([tpl("t1", "Network With Peers")]);
    await renderSection();
    expect(container.innerHTML).toBe("");
  });

  it("lists other templates in the category", async () => {
    fetchCategoryTemplates.mockResolvedValue([tpl("t1", "Network With Peers"), tpl("t2", "Update Resume")]);
    await renderSection();
    expect(container.textContent).toContain("Related habits");
    expect(container.textContent).toContain("Update Resume");
    expect(container.textContent).not.toContain("Network With Peers");
  });
});
