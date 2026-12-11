import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import LearningCard from "./LearningCard";
import { PostAttachmentCard } from "@/features/social/components/PostAttachmentCard";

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
});

describe("learning display without optional fields", () => {
  it("renders a card with only a title", async () => {
    await act(async () =>
      root.render(
        <MemoryRouter>
          <LearningCard id="l1" title="Just a title" takeaway={null} category={null} createdAt="2026-12-01T10:00:00Z" />
        </MemoryRouter>,
      ),
    );
    expect(container.textContent).toContain("Just a title");
    expect(container.textContent).not.toContain('"');
    expect(container.textContent).not.toContain("#");
    expect(container.textContent).not.toMatch(/undefined|null/);
    expect(container.querySelector("p")).toBeNull();
  });

  it("renders a post attachment with only a title", async () => {
    await act(async () =>
      root.render(
        <MemoryRouter>
          <PostAttachmentCard
            attachment={{
              id: "a1",
              attachment_type: "LEARNING",
              learning_id: "l1",
              snapshot_data: { title: "Only title", takeaway: null },
            }}
            authorUsername="demo"
            isOwn={false}
          />
        </MemoryRouter>,
      ),
    );
    expect(container.textContent).toBe("Only title");
    expect(container.querySelector("p")).toBeNull();
  });
});
