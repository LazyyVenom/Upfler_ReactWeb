import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../services/learningsApi", () => ({
  fetchLearningCategoriesApi: vi.fn().mockResolvedValue(["Mindset", "Health"]),
  fetchLearningsApi: vi.fn(),
  createLearningApi: vi.fn(),
  deleteLearningApi: vi.fn(),
  updateLearningApi: vi.fn(),
}));

import LearningForm from "./LearningForm";
import { useLearningsStore } from "../store/learningsStore";
import { PublishingType } from "@/shared/types/publishing_types";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  useLearningsStore.setState({ categories: [] });
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

function field<T extends HTMLElement>(label: string): T {
  return container.querySelector<T>(`[aria-label="${label}"]`)!;
}

function submitButton(): HTMLButtonElement {
  return [...container.querySelectorAll("button")].find(
    (b) => b.textContent?.trim() === "Save Learning",
  )!;
}

async function fill(el: HTMLInputElement | HTMLTextAreaElement, text: string) {
  await act(async () => {
    const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement : HTMLInputElement;
    Object.getOwnPropertyDescriptor(proto.prototype, "value")!.set!.call(el, text);
    el.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

async function submit() {
  await act(async () => {
    container.querySelector("form")!.requestSubmit();
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
}

describe("LearningForm", () => {
  it("saves with only a title", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    await act(async () => root.render(<LearningForm onSubmit={onSubmit} onCancel={() => {}} />));
    expect(submitButton().disabled).toBe(true);
    expect(field<HTMLInputElement>("Category").value).toBe("");
    expect(field<HTMLTextAreaElement>("Takeaway").placeholder).toContain("(optional)");
    expect(field<HTMLTextAreaElement>("Takeaway").required).toBe(false);
    await fill(field("Title"), "  Ship small  ");
    expect(submitButton().disabled).toBe(false);
    await submit();
    expect(onSubmit).toHaveBeenCalledWith({
      title: "Ship small",
      takeaway: null,
      category: null,
      publishing_type: PublishingType.PRIVATE,
    });
  });

  it("suggests previous categories", async () => {
    await act(async () => root.render(<LearningForm onSubmit={vi.fn()} onCancel={() => {}} />));
    await act(async () => field<HTMLInputElement>("Category").focus());
    const options = [...document.querySelectorAll('[role="option"]')].map((el) => el.textContent);
    expect(options).toEqual(["Mindset", "Health"]);
  });

  it("clears takeaway and category when editing", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    await act(async () =>
      root.render(
        <LearningForm
          initial={{ title: "Old", takeaway: "Body", category: "Mindset" }}
          onSubmit={onSubmit}
          onCancel={() => {}}
        />,
      ),
    );
    await fill(field("Takeaway"), " ");
    await fill(field("Category"), "");
    await submit();
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ title: "Old", takeaway: null, category: null }),
    );
  });
});
