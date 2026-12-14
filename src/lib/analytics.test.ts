import { describe, expect, it } from "vitest";
import { REPLAY_MASKING, maskReplayAttribute, resolveEnvironment } from "@/lib/analytics";

describe("resolveEnvironment", () => {
  it("uses the build-time value when it is a known environment", () => {
    expect(resolveEnvironment("test", "upfler.com")).toBe("test");
    expect(resolveEnvironment("production", "localhost")).toBe("production");
    expect(resolveEnvironment(" Development ", "upfler.com")).toBe("development");
  });

  it("falls back to the hostname when unset or unknown", () => {
    expect(resolveEnvironment(undefined, "upfler.com")).toBe("production");
    expect(resolveEnvironment(undefined, "www.upfler.com")).toBe("production");
    expect(resolveEnvironment("", "UPFLER.COM")).toBe("production");
    expect(resolveEnvironment("staging", "upfler.com")).toBe("production");
    expect(resolveEnvironment(undefined, "localhost")).toBe("development");
    expect(resolveEnvironment(undefined, "127.0.0.1")).toBe("development");
    expect(resolveEnvironment(undefined, "upfler.com.example.net")).toBe("development");
    expect(resolveEnvironment(undefined, "notupfler.com")).toBe("development");
  });
});

describe("session replay masking", () => {
  it("masks all text, inputs and avatar blocks", () => {
    expect(REPLAY_MASKING.maskTextSelector).toBe("*");
    expect(REPLAY_MASKING.maskAllInputs).toBe(true);
    expect(REPLAY_MASKING.blockSelector).toBe("[data-replay-block]");
  });

  it("masks attributes that can carry user content", () => {
    expect(maskReplayAttribute("alt", "alice")).toBe("*");
    expect(maskReplayAttribute("title", "My private goal")).toBe("*");
    expect(maskReplayAttribute("aria-label", "Reply to bob")).toBe("*");
    expect(maskReplayAttribute("placeholder", "Write")).toBe("*");
    expect(maskReplayAttribute("data-username", "alice")).toBe("*");
    expect(maskReplayAttribute("alt", "")).toBe("");
  });

  it("drops remote and inline image sources but keeps bundled assets", () => {
    expect(maskReplayAttribute("src", "data:image/svg+xml;utf8,%3Csvg")).toBe("");
    expect(maskReplayAttribute("src", "https://cdn.example/avatar.png")).toBe("");
    expect(maskReplayAttribute("src", "//cdn.example/avatar.png")).toBe("");
    expect(maskReplayAttribute("srcset", "https://cdn.example/a.png 2x")).toBe("");
    expect(maskReplayAttribute("src", "/logo.svg?v=2")).toBe("/logo.svg");
  });

  it("replaces usernames and ids in links with route patterns", () => {
    expect(maskReplayAttribute("href", "/u/alice")).toBe("/u/:username");
    expect(maskReplayAttribute("href", "/u/alice/h/3f2b8c4e-1d2a-4b6c-9e8f-0a1b2c3d4e5f")).toBe("/u/:username/h/:id");
    expect(maskReplayAttribute("href", "/habits?q=secret")).toBe("/habits");
    expect(maskReplayAttribute("href", "https://example.com/me")).toBe("");
    expect(maskReplayAttribute("href", "#section")).toBe("#");
  });

  it("leaves layout attributes untouched", () => {
    expect(maskReplayAttribute("class", "flex gap-2")).toBe("flex gap-2");
    expect(maskReplayAttribute("style", "width: 40px")).toBe("width: 40px");
  });
});
