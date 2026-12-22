import { describe, expect, it } from "vitest";
import { consistencyBadge, formatConsistency, periodNoun } from "./consistency";

describe("formatConsistency", () => {
  it("rounds normal rates", () => {
    expect(formatConsistency(0.0833)).toBe("8%");
    expect(formatConsistency(0.5)).toBe("50%");
  });

  it("never shows 0% for some progress or 100% for incomplete progress", () => {
    expect(formatConsistency(0.0028)).toBe("<1%");
    expect(formatConsistency(0.998)).toBe("99%");
  });

  it("handles the edges", () => {
    expect(formatConsistency(0)).toBe("0%");
    expect(formatConsistency(1)).toBe("100%");
    expect(formatConsistency(Number.NaN)).toBe("0%");
  });
});

describe("periodNoun", () => {
  it("pluralizes by target type", () => {
    expect(periodNoun("DAILY", 1)).toBe("day");
    expect(periodNoun("DAILY", 2)).toBe("days");
    expect(periodNoun("WEEKLY", 1)).toBe("week");
    expect(periodNoun("MONTHLY", 0)).toBe("months");
    expect(periodNoun(null, 3)).toBe("days");
  });
});

describe("consistencyBadge", () => {
  it("uses the server completion rate and count", () => {
    expect(consistencyBadge({ total_count: 1, completion_rate: 0.0833, target_type: "DAILY" })).toBe(
      "1 day completed (8%)",
    );
    expect(consistencyBadge({ total_count: 3, completion_rate: 0.75, target_type: "WEEKLY" })).toBe(
      "3 weeks completed (75%)",
    );
  });
});
