import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import FeedPostMarkdown from "./FeedPostMarkdown";

function render(content: string, mentions: string[] = []) {
  const host = document.createElement("div");

  host.innerHTML = renderToStaticMarkup(
    <MemoryRouter>
      <FeedPostMarkdown content={content} mentions={mentions} />
    </MemoryRouter>,
  );

  return host;
}

describe("FeedPostMarkdown", () => {
  it("preserves single line breaks", () => {
    const host = render("First line\nSecond line\nThird line");

    expect(host.querySelectorAll("br")).toHaveLength(2);
  });

  it("preserves separate paragraphs", () => {
    const host = render("First paragraph\n\nSecond paragraph");

    expect(host.querySelectorAll("p")).toHaveLength(2);
    expect(host.querySelectorAll("br")).toHaveLength(0);
  });

  it("preserves emphasis across line breaks", () => {
    const host = render("**Bold text**\n*Italic text*");

    expect(host.querySelector("strong")?.textContent).toBe("Bold text");
    expect(host.querySelector("em")?.textContent).toBe("Italic text");
    expect(host.querySelectorAll("br")).toHaveLength(1);
  });

  it("preserves links across line breaks", () => {
    const host = render("Visit GitHub\n[GitHub](https://github.com)");

    expect(host.querySelector("a")?.getAttribute("href")).toBe(
      "https://github.com",
    );

    expect(host.querySelectorAll("br")).toHaveLength(1);
  });

  it("preserves mentions across line breaks", () => {
    const host = render("Hello everyone\n@anubhav", ["anubhav"]);

    expect(host.querySelector('a[href="/u/anubhav"]')?.textContent).toBe(
      "@anubhav",
    );

    expect(host.querySelectorAll("br")).toHaveLength(1);
  });

  it("preserves fenced code blocks", () => {
    const host = render("```js\nconst a = 1;\nconst b = 2;\n```");

    const code = host.querySelector("pre code");

    expect(code?.textContent).toBe("const a = 1;\nconst b = 2;\n");
    expect(code?.querySelector("br")).toBeNull();
  });
});
