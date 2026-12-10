export const ISO_COUNTRY_CODES = [
  "AD", "AE", "AF", "AG", "AI", "AL", "AM", "AO", "AQ", "AR", "AS", "AT", "AU", "AW", "AX", "AZ",
  "BA", "BB", "BD", "BE", "BF", "BG", "BH", "BI", "BJ", "BL", "BM", "BN", "BO", "BQ", "BR", "BS",
  "BT", "BV", "BW", "BY", "BZ", "CA", "CC", "CD", "CF", "CG", "CH", "CI", "CK", "CL", "CM", "CN",
  "CO", "CR", "CU", "CV", "CW", "CX", "CY", "CZ", "DE", "DJ", "DK", "DM", "DO", "DZ", "EC", "EE",
  "EG", "EH", "ER", "ES", "ET", "FI", "FJ", "FK", "FM", "FO", "FR", "GA", "GB", "GD", "GE", "GF",
  "GG", "GH", "GI", "GL", "GM", "GN", "GP", "GQ", "GR", "GS", "GT", "GU", "GW", "GY", "HK", "HM",
  "HN", "HR", "HT", "HU", "ID", "IE", "IL", "IM", "IN", "IO", "IQ", "IR", "IS", "IT", "JE", "JM",
  "JO", "JP", "KE", "KG", "KH", "KI", "KM", "KN", "KP", "KR", "KW", "KY", "KZ", "LA", "LB", "LC",
  "LI", "LK", "LR", "LS", "LT", "LU", "LV", "LY", "MA", "MC", "MD", "ME", "MF", "MG", "MH", "MK",
  "ML", "MM", "MN", "MO", "MP", "MQ", "MR", "MS", "MT", "MU", "MV", "MW", "MX", "MY", "MZ", "NA",
  "NC", "NE", "NF", "NG", "NI", "NL", "NO", "NP", "NR", "NU", "NZ", "OM", "PA", "PE", "PF", "PG",
  "PH", "PK", "PL", "PM", "PN", "PR", "PS", "PT", "PW", "PY", "QA", "RE", "RO", "RS", "RU", "RW",
  "SA", "SB", "SC", "SD", "SE", "SG", "SH", "SI", "SJ", "SK", "SL", "SM", "SN", "SO", "SR", "SS",
  "ST", "SV", "SX", "SY", "SZ", "TC", "TD", "TF", "TG", "TH", "TJ", "TK", "TL", "TM", "TN", "TO",
  "TR", "TT", "TV", "TW", "TZ", "UA", "UG", "UM", "US", "UY", "UZ", "VA", "VC", "VE", "VG", "VI",
  "VN", "VU", "WF", "WS", "YE", "YT", "ZA", "ZM", "ZW",
] as const;

const ISO_SET: ReadonlySet<string> = new Set(ISO_COUNTRY_CODES);

const LEGACY_CODES: Record<string, string> = {
  UK: "GB",
  DD: "DE",
  SU: "RU",
  YU: "RS",
  CS: "RS",
  FX: "FR",
  TP: "TL",
  ZR: "CD",
  BU: "MM",
  AN: "CW",
  YD: "YE",
  VD: "VN",
  DY: "BJ",
  HV: "BF",
  RH: "ZW",
  NH: "VU",
};

export function canonicalCountryCode(code: string | null | undefined): string | null {
  if (!code) return null;
  const upper = code.trim().toUpperCase();
  const mapped = LEGACY_CODES[upper] ?? upper;
  return ISO_SET.has(mapped) ? mapped : null;
}

let regionNames: Intl.DisplayNames | null | undefined;

function displayNames(): Intl.DisplayNames | null {
  if (regionNames === undefined) {
    try {
      regionNames = new Intl.DisplayNames(undefined, { type: "region" });
    } catch {
      regionNames = null;
    }
  }
  return regionNames;
}

export function countryName(code: string | null | undefined): string | null {
  const canonical = canonicalCountryCode(code);
  if (!canonical) return null;
  try {
    return displayNames()?.of(canonical) ?? canonical;
  } catch {
    return canonical;
  }
}

export interface CountryOption {
  code: string;
  name: string;
}

let cachedOptions: CountryOption[] | null = null;

export function countryOptions(): CountryOption[] {
  if (!cachedOptions) {
    cachedOptions = ISO_COUNTRY_CODES.map((code) => ({
      code,
      name: countryName(code) ?? code,
    })).sort((a, b) => a.name.localeCompare(b.name));
  }
  return cachedOptions;
}
