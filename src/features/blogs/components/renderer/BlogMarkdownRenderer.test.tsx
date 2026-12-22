import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { BlogMarkdownRenderer } from "./BlogMarkdownRenderer";

function render(content: string) {
  const host = document.createElement("div");
  host.innerHTML = renderToStaticMarkup(<BlogMarkdownRenderer content={content} />);
  return host;
}

describe("BlogMarkdownRenderer callouts", () => {
  it.each([
    ["NOTE", "Note"],
    ["TIP", "Tip"],
    ["IMPORTANT", "Important"],
    ["WARNING", "Warning"],
    ["CAUTION", "Caution"],
  ])("renders a %s callout without the raw marker", (marker, label) => {
    const host = render(`> [!${marker}]\n> Keep going daily.`);
    const callout = host.querySelector('[role="note"]');
    expect(callout?.getAttribute("data-callout")).toBe(marker);
    expect(callout?.getAttribute("aria-label")).toBe(label);
    expect(callout?.textContent?.replace(/\s+/g, " ").trim()).toBe(`${label} Keep going daily.`);
    expect(host.textContent).not.toContain(`[!${marker}]`);
    expect(host.querySelector("blockquote")).toBeNull();
  });

  it("keeps lists and emphasis inside the callout", () => {
    const host = render("> [!TIP]\n> To engineer good habits:\n> - Make the cue **obvious**.\n> - Make it easy.");
    const callout = host.querySelector('[role="note"]');
    expect(callout?.textContent).toContain("To engineer good habits:");
    expect(callout?.querySelectorAll("li")).toHaveLength(2);
    expect(callout?.querySelector("strong")?.textContent).toBe("obvious");
  });

  it("handles a lowercase marker on the same line as the text", () => {
    const callout = render("> [!note] Inline body").querySelector('[role="note"]');
    expect(callout?.textContent?.replace(/\s+/g, " ").trim()).toBe("Note Inline body");
  });

  it("renders a plain quote as a blockquote", () => {
    const host = render("> Just a quote [!TIP] inside");
    expect(host.querySelector("blockquote")?.textContent).toContain("Just a quote [!TIP] inside");
    expect(host.querySelector('[role="note"]')).toBeNull();
  });

  it("ignores unknown markers", () => {
    const host = render("> [!SHOUT]\n> Loud");
    expect(host.querySelector("blockquote")?.textContent).toContain("[!SHOUT]");
  });
});
