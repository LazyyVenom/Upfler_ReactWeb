import { describe, expect, it } from "vitest";
import { countLabel, pluralize, unitLabel } from "./plural";

describe("pluralize", () => {
  it("uses the singular only for exactly one", () => {
    expect(pluralize(1, "session")).toBe("session");
    expect(pluralize(-1, "day")).toBe("day");
    expect(pluralize(0, "session")).toBe("sessions");
    expect(pluralize(2, "session")).toBe("sessions");
    expect(pluralize(1.5, "hour")).toBe("hours");
  });

  it("accepts an irregular plural", () => {
    expect(pluralize(3, "reply", "replies")).toBe("replies");
    expect(pluralize(1, "reply", "replies")).toBe("reply");
  });

  it("formats counts", () => {
    expect(countLabel(1, "treat")).toBe("1 treat");
    expect(countLabel(4, "treat")).toBe("4 treats");
  });
});

describe("unitLabel", () => {
  it("singularizes plural unit labels for one", () => {
    expect(unitLabel(1, "sessions")).toBe("session");
    expect(unitLabel(1, "mins")).toBe("min");
    expect(unitLabel(1, "hrs")).toBe("hr");
    expect(unitLabel(1, "pgs")).toBe("pg");
    expect(unitLabel(1, "times")).toBe("time");
    expect(unitLabel(1, "glasses")).toBe("glass");
    expect(unitLabel(1, "inches")).toBe("inch");
  });

  it("keeps units that are not plural", () => {
    expect(unitLabel(1, "km")).toBe("km");
    expect(unitLabel(1, "L")).toBe("L");
    expect(unitLabel(1, "glass")).toBe("glass");
    expect(unitLabel(1, "kcal")).toBe("kcal");
  });

  it("keeps plural labels for other amounts", () => {
    expect(unitLabel(2, "sessions")).toBe("sessions");
    expect(unitLabel(0, "sessions")).toBe("sessions");
    expect(unitLabel(0.5, "hrs")).toBe("hrs");
  });

  it("handles a missing unit", () => {
    expect(unitLabel(1, null)).toBe("");
    expect(unitLabel(1, undefined)).toBe("");
  });
});
