import { describe, expect, it } from "vitest";
import { apiPath, isUsername, isUuid, seg } from "@/core/api/path";

describe("apiPath", () => {
  it("joins the base with encoded segments", () => {
    expect(apiPath("/users/profile", "alice")).toBe("/users/profile/alice");
    expect(apiPath("/habits", "users", "bob_1", 42, "stats")).toBe("/habits/users/bob_1/42/stats");
  });

  it("encodes slashes, query and fragment characters in segments", () => {
    expect(apiPath("/users/profile", "../../x")).toBe("/users/profile/..%2F..%2Fx");
    expect(apiPath("/users/profile", "a?admin=1#y")).toBe("/users/profile/a%3Fadmin%3D1%23y");
    expect(apiPath("/users/profile", "..%2F..%2Fx")).toBe("/users/profile/..%252F..%252Fx");
  });

  it("keeps the request inside the base path once resolved", () => {
    const url = new URL(apiPath("/users/profile", "../../admin"), "https://api.example");
    expect(url.pathname).toBe("/users/profile/..%2F..%2Fadmin");
  });

  it("rejects dot and empty segments", () => {
    expect(() => apiPath("/users/profile", "..")).toThrow();
    expect(() => apiPath("/users/profile", ".")).toThrow();
    expect(() => apiPath("/users/profile", "")).toThrow();
    expect(() => seg("..")).toThrow();
  });

  it("drops a trailing slash on the base", () => {
    expect(apiPath("/tasks/", "abc")).toBe("/tasks/abc");
  });
});

describe("route param validators", () => {
  it("accepts only plain usernames", () => {
    expect(isUsername("alice_01")).toBe(true);
    expect(isUsername("Alice")).toBe(true);
    expect(isUsername("")).toBe(false);
    expect(isUsername("..")).toBe(false);
    expect(isUsername("a/b")).toBe(false);
    expect(isUsername("..%2F..%2Fx")).toBe(false);
    expect(isUsername("a b")).toBe(false);
    expect(isUsername(undefined)).toBe(false);
  });

  it("accepts only UUIDs", () => {
    expect(isUuid("3f2b8c4e-1d2a-4b6c-9e8f-0a1b2c3d4e5f")).toBe(true);
    expect(isUuid("3F2B8C4E-1D2A-4B6C-9E8F-0A1B2C3D4E5F")).toBe(true);
    expect(isUuid("3f2b8c4e-1d2a-4b6c-9e8f-0a1b2c3d4e5f/x")).toBe(false);
    expect(isUuid("../stats")).toBe(false);
    expect(isUuid(undefined)).toBe(false);
  });
});
