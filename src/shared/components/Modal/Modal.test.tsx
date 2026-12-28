import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Modal from "./Modal";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  window.matchMedia = vi.fn().mockReturnValue({ matches: false }) as never;
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

const render = (children: React.ReactNode, focusField?: boolean) =>
  act(async () => {
    root.render(
      <Modal title="Edit" onClose={() => undefined} focusField={focusField}>
        {children}
      </Modal>,
    );
  });

describe("Modal focus", () => {
  it("starts in the first text field", async () => {
    await render(
      <>
        <input type="checkbox" />
        <input id="name" />
        <textarea />
      </>,
    );
    expect(document.activeElement?.id).toBe("name");
  });

  it("keeps focus on a field that asked for it", async () => {
    await render(
      <>
        <input id="name" />
        <input id="amount" autoFocus />
      </>,
    );
    expect(document.activeElement?.id).toBe("amount");
  });

  it("focuses the dialog when there is no field or it is turned off", async () => {
    await render(<button type="button">Go</button>);
    expect(document.activeElement?.getAttribute("role")).toBe("dialog");
  });

  it("can leave the field unfocused", async () => {
    await render(<input id="name" />, false);
    expect(document.activeElement?.getAttribute("role")).toBe("dialog");
  });
});
