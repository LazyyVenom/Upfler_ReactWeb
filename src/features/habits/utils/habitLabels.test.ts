import { describe, expect, it } from "vitest";
import { habitTypeLabel, unitDisplay } from "./habitLabels";

describe("habitTypeLabel", () => {
  it("maps backend habit types to friendly labels", () => {
    expect(habitTypeLabel("POSITIVE")).toBe("Build");
    expect(habitTypeLabel("NEGATIVE")).toBe("Quit");
    expect(habitTypeLabel("NEUTRAL")).toBe("Track");
    expect(habitTypeLabel("positive")).toBe("Build");
  });

  it("title-cases unknown types and handles missing values", () => {
    expect(habitTypeLabel("SOME_NEW_TYPE")).toBe("Some new type");
    expect(habitTypeLabel("")).toBeNull();
    expect(habitTypeLabel(null)).toBeNull();
  });
});

describe("unitDisplay", () => {
  it("shows the unit once when the abbreviation repeats it", () => {
    expect(unitDisplay("Times", "times")).toBe("Times");
    expect(unitDisplay("Sessions", "sessions")).toBe("Sessions");
    expect(unitDisplay("Pages", "page")).toBe("Pages");
  });

  it("keeps a real abbreviation", () => {
    expect(unitDisplay("Minutes", "min")).toBe("Minutes (min)");
    expect(unitDisplay("Kilometers", "km")).toBe("Kilometers (km)");
  });

  it("falls back to whichever value exists", () => {
    expect(unitDisplay("Glasses", null)).toBe("Glasses");
    expect(unitDisplay(null, "ml")).toBe("ml");
    expect(unitDisplay("", "")).toBe("");
  });
});
