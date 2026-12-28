import { act, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { expect, it } from "vitest";
import { useSyncedField, type SyncedField } from "./useSyncedField";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function Probe({ saved, report }: { saved: string; report: (field: SyncedField) => void }) {
  const field = useSyncedField(saved);
  useEffect(() => report(field));
  return null;
}

function setup() {
  let field!: SyncedField;
  const root = createRoot(document.createElement("div"));
  const report = (next: SyncedField) => {
    field = next;
  };
  const render = (saved: string) => act(() => root.render(<Probe saved={saved} report={report} />));
  return { render, run: (fn: (f: SyncedField) => void) => act(() => fn(field)), get: () => field };
}

it("follows the saved value until edited", () => {
  const t = setup();
  t.render("");
  t.render("Ada");
  expect(t.get().value).toBe("Ada");
  expect(t.get().dirty).toBe(false);
});

it("takes the saved form of what was submitted", () => {
  const t = setup();
  t.render("Ada");
  t.run((f) => f.set("Grace "));
  t.run((f) => f.submit());
  t.render("Grace");
  expect(t.get().value).toBe("Grace");
  expect(t.get().dirty).toBe(false);
});

it("keeps typing done while saving, even back to the old value", () => {
  const t = setup();
  t.render("Ada");
  t.run((f) => f.set("Grace"));
  t.run((f) => f.submit());
  t.run((f) => f.set("Ada"));
  t.render("Grace");
  expect(t.get().value).toBe("Ada");
  expect(t.get().dirty).toBe(true);
});

it("goes back to the saved value on reset", () => {
  const t = setup();
  t.render("Ada");
  t.run((f) => f.set("Grace"));
  t.run((f) => f.reset());
  expect(t.get().value).toBe("Ada");
});
