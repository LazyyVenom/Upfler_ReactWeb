import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { MentionText } from "./MentionText";

function render(text: string, mentions: string[] = []) {
  const host = document.createElement("div");

  host.innerHTML = renderToStaticMarkup(
    <MemoryRouter>
      <MentionText text={text} mentions={mentions} />
    </MemoryRouter>,
  );

  return host;
}

describe("MentionText", () => {
  it("preserves plain text", () => {
    const host = render("Hello everyone");

    expect(host.textContent).toBe("Hello everyone");
    expect(host.querySelectorAll("a")).toHaveLength(0);
  });

  it("renders URLs as clickable links", () => {
    const host = render("Visit https://github.com");
    const link = host.querySelector("a");

    expect(link?.getAttribute("href")).toBe("https://github.com");
    expect(link?.textContent).toBe("https://github.com");
  });

  it("opens external links safely", () => {
    const host = render("https://github.com");
    const link = host.querySelector("a");

    expect(link?.getAttribute("target")).toBe("_blank");
    expect(link?.getAttribute("rel")).toBe("noopener noreferrer");
  });

  it("preserves existing mention links", () => {
    const host = render("Hello @anubhav", ["anubhav"]);

    expect(host.querySelector('a[href="/u/anubhav"]')?.textContent).toBe(
      "@anubhav",
    );
  });

  it("renders mentions and URLs together", () => {
    const host = render("@anubhav check https://github.com", ["anubhav"]);

    expect(host.querySelectorAll("a")).toHaveLength(2);
    expect(host.querySelector('a[href="/u/anubhav"]')).not.toBeNull();
    expect(host.querySelector('a[href="https://github.com"]')).not.toBeNull();
  });

  it("does not split mentions inside URLs", () => {
    const url = "https://example.com/@anubhav";
    const host = render(url, ["anubhav"]);

    expect(host.querySelectorAll("a")).toHaveLength(1);
    expect(host.querySelector("a")?.getAttribute("href")).toBe(url);
  });

  it("does not link unsafe protocols", () => {
    const host = render("javascript:alert(1)");

    expect(host.querySelectorAll("a")).toHaveLength(0);
  });

  it("preserves multiline comments", () => {
    const text = "First line\nhttps://github.com\nLast line";
    const host = render(text);

    expect(host.textContent).toBe(text);
    expect(
      host.querySelector("p")?.classList.contains("whitespace-pre-wrap"),
    ).toBe(true);
  });
});
