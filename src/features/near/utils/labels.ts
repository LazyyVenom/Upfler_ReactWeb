import type { City, NearSectionKind } from "../services/nearApi";

export function countryName(code: string): string {
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
}

export function cityLabel(city: City): string {
  const region = city.region && city.region !== city.name ? city.region : null;
  return [city.name, region, countryName(city.country_code)].filter(Boolean).join(", ");
}

export function sectionTitle(kind: NearSectionKind, city: City): string {
  if (kind === "same_city") return `Same habits in ${city.name}`;
  if (kind === "similar_city") return `Similar habits in ${city.name}`;
  return `Same habits in ${countryName(city.country_code)}`;
}
