import { describe, expect, it } from "vitest";
import {
  ISO_COUNTRY_CODES,
  canonicalCountryCode,
  countryName,
  countryOptions,
} from "./countries";
import { TIMEZONE_COUNTRIES, inferCountryCode } from "./timezoneCountry";

describe("country list", () => {
  it("contains each current ISO 3166-1 alpha-2 code once", () => {
    expect(ISO_COUNTRY_CODES).toHaveLength(249);
    expect(new Set(ISO_COUNTRY_CODES).size).toBe(249);
  });

  it("excludes legacy, grouping and private-use codes", () => {
    const codes = countryOptions().map((o) => o.code);
    for (const code of ["DD", "SU", "CS", "YU", "UK", "EU", "EZ", "QO", "XA", "XB", "ZZ", "UN", "XK"]) {
      expect(codes).not.toContain(code);
    }
  });

  it("has one option per country with unique names, sorted by name", () => {
    const options = countryOptions();
    expect(options).toHaveLength(249);
    const names = options.map((o) => o.name);
    expect(new Set(names).size).toBe(names.length);
    expect([...names].sort((a, b) => a.localeCompare(b))).toEqual(names);
  });
});

describe("canonicalCountryCode", () => {
  it("maps legacy codes to the current country", () => {
    expect(canonicalCountryCode("UK")).toBe("GB");
    expect(canonicalCountryCode("DD")).toBe("DE");
    expect(canonicalCountryCode("SU")).toBe("RU");
    expect(canonicalCountryCode("YU")).toBe("RS");
    expect(canonicalCountryCode("CS")).toBe("RS");
    expect(canonicalCountryCode("ZR")).toBe("CD");
  });

  it("keeps current codes and normalizes case", () => {
    expect(canonicalCountryCode("GB")).toBe("GB");
    expect(canonicalCountryCode("de")).toBe("DE");
  });

  it("rejects non-countries and empty values", () => {
    expect(canonicalCountryCode("EU")).toBeNull();
    expect(canonicalCountryCode("ZZ")).toBeNull();
    expect(canonicalCountryCode("")).toBeNull();
    expect(canonicalCountryCode(null)).toBeNull();
  });

  it("names legacy codes as their canonical country", () => {
    expect(countryName("UK")).toBe(countryName("GB"));
    expect(countryName("EU")).toBeNull();
  });
});

describe("timezone country inference", () => {
  it("only maps timezones to codes in the country list", () => {
    const valid = new Set<string>(ISO_COUNTRY_CODES);
    for (const [zone, entry] of Object.entries(TIMEZONE_COUNTRIES)) {
      for (const code of entry.split(",")) {
        expect(valid.has(code), `${zone} -> ${code}`).toBe(true);
      }
      const inferred = inferCountryCode(zone);
      expect(inferred && valid.has(inferred), zone).toBe(true);
    }
  });

  it("infers well-known zones", () => {
    expect(["GB", "GG", "IM", "JE"]).toContain(inferCountryCode("Europe/London"));
    expect(inferCountryCode("Asia/Kolkata")).toBe("IN");
  });
});
