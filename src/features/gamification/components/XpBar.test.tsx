import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import XpBar from "./XpBar";

const base = { level: 2, tier: "Stray", xp_into_level: 0, xp_for_next_level: 50, is_max_level: false };

function text(markup: string) {
  const host = document.createElement("div");
  host.innerHTML = markup;
  return host.textContent ?? "";
}

describe("XpBar", () => {
  it.each(["compact", "full"] as const)("shows the level name in the %s variant", (variant) => {
    const out = text(renderToStaticMarkup(<XpBar {...base} level_name="Nomad" variant={variant} />));
    expect(out).toContain("Nomad · LVL 2");
    expect(out).not.toContain("Stray");
  });

  it("falls back to the tier when the level name is missing", () => {
    const out = text(renderToStaticMarkup(<XpBar {...base} variant="compact" />));
    expect(out).toContain("Stray · LVL 2");
  });
});
