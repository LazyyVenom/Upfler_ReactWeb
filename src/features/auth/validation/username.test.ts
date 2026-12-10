import * as v from "valibot";
import { describe, expect, it } from "vitest";
import { sanitizeUsernameInput, validateUsername } from "./username";

const RESERVED = new Set(["me", "suggested", "profile", "interests"]);

const reference = v.pipe(
  v.string(),
  v.trim(),
  v.toLowerCase(),
  v.minLength(1, "Username is required"),
  v.minLength(3, "Username must be at least 3 characters"),
  v.maxLength(25, "Username must be 25 characters or fewer"),
  v.regex(/^[a-z0-9_]+$/, "Username can only contain letters, numbers, and underscores"),
  v.check((value) => !RESERVED.has(value) && !value.startsWith("deleted_"), "Username is reserved"),
);

function referenceMessage(value: string): string | null {
  const result = v.safeParse(reference, value, { abortPipeEarly: true });
  return result.success ? null : result.issues[0].message;
}

const SAMPLES = [
  "",
  "   ",
  "a",
  "ab",
  "abc",
  " Abc ",
  "ME",
  "me",
  "profile",
  "deleted_bob",
  "Deleted_x",
  "has space",
  "has-dash",
  "émile",
  "a".repeat(25),
  "a".repeat(26),
  "user_name_1",
  "UPPER_lower_9",
];

describe("validateUsername", () => {
  it.each(SAMPLES)("matches the schema rules for %j", (sample) => {
    expect(validateUsername(sample)).toBe(referenceMessage(sample));
  });
});

describe("sanitizeUsernameInput", () => {
  it("strips prefixes and invalid characters", () => {
    expect(sanitizeUsernameInput(" u/Some-Name! ")).toBe("somename");
    expect(sanitizeUsernameInput("@demo")).toBe("demo");
    expect(sanitizeUsernameInput("x".repeat(40))).toHaveLength(25);
  });
});
