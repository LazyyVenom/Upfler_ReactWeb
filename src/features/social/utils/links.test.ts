import { describe, expect, it } from "vitest";
import { splitLinks } from "./links";

describe("splitLinks", () => {
  it("preserves plain text", () => {
    expect(splitLinks("Hello everyone")).toEqual(["Hello everyone"]);
  });

  it("detects HTTPS URLs", () => {
    expect(splitLinks("https://github.com")).toEqual([
      {
        text: "https://github.com",
        href: "https://github.com",
      },
    ]);
  });

  it("detects HTTP URLs", () => {
    expect(splitLinks("http://example.com")).toEqual([
      {
        text: "http://example.com",
        href: "http://example.com",
      },
    ]);
  });

  it("preserves text around URLs", () => {
    expect(splitLinks("Visit https://github.com today")).toEqual([
      "Visit ",
      {
        text: "https://github.com",
        href: "https://github.com",
      },
      " today",
    ]);
  });

  it("detects multiple URLs", () => {
    const segments = splitLinks("https://github.com and https://example.com");

    expect(
      segments.filter((segment) => typeof segment !== "string"),
    ).toHaveLength(2);
  });

  it("preserves trailing punctuation", () => {
    expect(splitLinks("Visit https://github.com.")).toEqual([
      "Visit ",
      {
        text: "https://github.com",
        href: "https://github.com",
      },
      ".",
    ]);
  });

  it("preserves mentions inside URLs", () => {
    const url = "https://example.com/@anubhav";

    expect(splitLinks(url)).toEqual([{ text: url, href: url }]);
  });

  it("does not link unsupported protocols", () => {
    const text = "javascript:alert(1) data:text/plain,hello";

    expect(splitLinks(text)).toEqual([text]);
  });

  it("does not link invalid URLs", () => {
    expect(splitLinks("https://?")).toEqual(["https://?"]);
  });

  it("handles empty text", () => {
    expect(splitLinks("")).toEqual([]);
  });

  it("excludes unmatched closing parentheses", () => {
    expect(splitLinks("(https://github.com)")).toEqual([
      "(",
      {
        text: "https://github.com",
        href: "https://github.com",
      },
      ")",
    ]);
  });

  it("preserves balanced parentheses inside URLs", () => {
    const url = "https://example.com/wiki/Java_(language)";

    expect(splitLinks(url)).toEqual([{ text: url, href: url }]);
  });

  it("excludes unmatched square brackets", () => {
    expect(splitLinks("[https://github.com]")).toEqual([
      "[",
      {
        text: "https://github.com",
        href: "https://github.com",
      },
      "]",
    ]);
  });

  it("handles multiple trailing punctuation characters", () => {
    expect(splitLinks("Visit (https://github.com).")).toEqual([
      "Visit (",
      {
        text: "https://github.com",
        href: "https://github.com",
      },
      ").",
    ]);
  });

  it("preserves query parameters and fragments", () => {
    const url = "https://example.com?q=hello&page=2#section";

    expect(splitLinks(url)).toEqual([{ text: url, href: url }]);
  });
});
