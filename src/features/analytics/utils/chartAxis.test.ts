import { describe, expect, it } from "vitest";
import { hasOnlyWholeNumbers, yAxisWidth } from "./chartAxis";

describe("hasOnlyWholeNumbers", () => {
  it("is true for counts", () => {
    expect(hasOnlyWholeNumbers([0, 1, 3])).toBe(true);
    expect(hasOnlyWholeNumbers([])).toBe(true);
  });

  it("is false when any value is fractional", () => {
    expect(hasOnlyWholeNumbers([1, 2.5])).toBe(false);
  });
});

describe("yAxisWidth", () => {
  it("has a minimum width for small numbers", () => {
    expect(yAxisWidth([0, 1])).toBe(24);
  });

  it("grows with the longest label", () => {
    expect(yAxisWidth([12500])).toBeGreaterThan(yAxisWidth([125]));
    expect(yAxisWidth([12500])).toBe("12,500".length * 6 + 10);
  });

  it("fits a top tick with more digits than the data", () => {
    expect(yAxisWidth([92])).toBe("100".length * 6 + 10);
  });

  it("accounts for negative values", () => {
    expect(yAxisWidth([-1000, 5])).toBe("-1,000".length * 6 + 10);
  });
});
