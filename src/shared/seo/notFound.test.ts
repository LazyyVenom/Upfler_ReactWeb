import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { renderNotFound } from "../../../seo/prerender";
import { NOT_FOUND_DESCRIPTION, NOT_FOUND_TITLE } from "./site";
import { useNotFoundHead } from "./useNotFoundHead";

const shell = fs.readFileSync(path.resolve(__dirname, "../../../index.html"), "utf8");

describe("renderNotFound", () => {
  const html = renderNotFound(shell);

  it("marks the page noindex with a not found title", () => {
    expect(html).toContain(`<title>${NOT_FOUND_TITLE}</title>`);
    expect(html).toContain('<meta name="robots" content="noindex" />');
    expect(html).toContain(`<meta property="og:title" content="${NOT_FOUND_TITLE}" />`);
  });

  it("drops the homepage canonical, url and description", () => {
    expect(html).not.toContain('rel="canonical"');
    expect(html).not.toContain('property="og:url"');
    expect(html).not.toContain("free habit tracker and progress-sharing app");
    expect(html).toContain(`<meta name="description" content="${NOT_FOUND_DESCRIPTION}" />`);
  });
});

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

function Probe({ active }: { active: boolean }) {
  useNotFoundHead(active);
  return null;
}

function mount(active: boolean) {
  const root = createRoot(document.createElement("div"));
  act(() => root.render(createElement(Probe, { active })));
  return () => act(() => root.unmount());
}

describe("useNotFoundHead", () => {
  afterEach(() => {
    document.head.innerHTML = "";
  });

  it("removes the canonical and restores it on unmount", () => {
    document.head.innerHTML =
      '<link rel="canonical" href="https://upfler.com/"><meta name="description" content="Home">';
    const unmount = mount(true);
    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull();
    expect(document.head.querySelector('meta[name="description"]')?.getAttribute("content")).toBe(
      NOT_FOUND_DESCRIPTION,
    );
    unmount();
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(
      "https://upfler.com/",
    );
    expect(document.head.querySelector('meta[name="description"]')?.getAttribute("content")).toBe("Home");
  });

  it("does nothing when inactive", () => {
    document.head.innerHTML = '<link rel="canonical" href="https://upfler.com/">';
    mount(false)();
    expect(document.head.querySelector('link[rel="canonical"]')).not.toBeNull();
  });
});
