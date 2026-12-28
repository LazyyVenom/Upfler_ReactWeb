import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../../services/commentsApi", () => ({
  COMMENTS_PAGE_SIZE: 20,
  createComment: vi.fn(),
  deleteComment: vi.fn(),
  listComments: vi.fn().mockResolvedValue({ items: [], total: 0 }),
}));

import { useAuthStore } from "@/features/auth/store/authStore";
import { CommentsSection } from "./CommentsSection";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  Element.prototype.scrollIntoView = vi.fn();
  useAuthStore.setState({ accessToken: "token" });
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  useAuthStore.setState({ accessToken: null });
});

const render = (state?: unknown) =>
  act(async () => {
    root.render(
      <MemoryRouter initialEntries={[{ pathname: "/p/1", hash: "#comments", state }]}>
        <CommentsSection postId="1" />
      </MemoryRouter>,
    );
  });

describe("CommentsSection", () => {
  it("starts in the comment box when opened to write a comment", async () => {
    await render({ compose: true });
    expect(document.activeElement?.id).toBe("comment-input");
  });

  it("does not take focus when only viewing comments", async () => {
    await render();
    expect(document.activeElement).toBe(document.body);
  });
});
