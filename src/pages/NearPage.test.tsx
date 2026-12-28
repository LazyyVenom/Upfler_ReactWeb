import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/features/near/services/nearApi", () => ({
  fetchNearSettings: vi.fn(),
  saveNearSettings: vi.fn(),
  turnOffNear: vi.fn(),
  searchCities: vi.fn(),
  fetchNearPeople: vi.fn(),
  fetchNearHabitCount: vi.fn(),
}));
vi.mock("@/features/social/services/socialApi", async (original) => ({
  ...(await original<typeof import("@/features/social/services/socialApi")>()),
  followUser: vi.fn(),
  unfollowUser: vi.fn(),
}));

import NearHabitLink from "@/features/near/components/NearHabitLink";
import * as nearApi from "@/features/near/services/nearApi";
import { sectionTitle } from "@/features/near/utils/labels";
import { followUser } from "@/features/social/services/socialApi";
import NearPage from "./NearPage";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const api = vi.mocked(nearApi);
const pune = { id: 1, name: "Pune", region: "Maharashtra", country_code: "IN" };
const off = { enabled: false, adult_confirmed: false, eligible_on: null, city: null };
const on = { enabled: true, adult_confirmed: true, eligible_on: null, city: pune };
const run = { id: "h1", name: "Morning Run" };
const read = { id: "h2", name: "Reading" };
const asha = {
  username: "asha",
  name: "Asha",
  avatar_url: null,
  streak: 12,
  logged_today: true,
  habits: [run, read],
  you_follow: false,
  follows_you: false,
};

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  vi.clearAllMocks();
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.useRealTimers();
});

const render = (node = <NearPage />, path = "/near") =>
  act(async () => {
    root.render(<MemoryRouter initialEntries={[path]}>{node}</MemoryRouter>);
  });

async function type(input: HTMLInputElement, value: string) {
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

const button = (text: string) =>
  [...document.querySelectorAll("button")].find((el) => el.textContent?.trim() === text)!;

const click = (el: Element) =>
  act(async () => {
    el.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  });

describe("NearPage", () => {
  it("turns on with a birth date and a picked city", async () => {
    api.fetchNearSettings.mockResolvedValue(off);
    api.searchCities.mockResolvedValue([pune]);
    api.saveNearSettings.mockResolvedValue(on);
    api.fetchNearPeople.mockResolvedValue({ city: pune, habits: [run], sections: [] });
    await render();

    await type(document.querySelector('input[type="date"]')!, "1998-04-12");
    await type(document.querySelector('input[role="combobox"]')!, "Pun");
    await click(button("Turn on"));
    expect(document.querySelector('[role="alert"]')?.textContent).toBe("Pick your city from the list");
    await act(async () => vi.advanceTimersByTimeAsync(300));
    await click(document.querySelector('[role="option"]')!);
    await click(button("Turn on"));

    expect(api.saveNearSettings).toHaveBeenCalledWith(1, "1998-04-12");
    expect(document.querySelector("h1")?.textContent).toBe("Near you · Pune");
    expect(container.textContent).toContain("You're the first here");
  });

  it("does not offer the form to someone under 18", async () => {
    api.fetchNearSettings.mockResolvedValue({ ...off, eligible_on: "2999-01-01" });
    await render();
    expect(container.querySelector("form")).toBeNull();
    expect(container.textContent).toContain("only for people 18 and over");
  });

  it("lists people and follows them", async () => {
    api.fetchNearSettings.mockResolvedValue(on);
    api.fetchNearPeople.mockResolvedValue({
      city: pune,
      habits: [run, read],
      sections: [{ kind: "same_city", people: [asha] }],
    });
    await render();
    expect(container.textContent).toContain("Same habits in Pune");
    expect(container.textContent).toContain("Morning Run, Reading");
    expect(container.textContent).toContain("Done today");
    await click(button("Follow"));
    expect(followUser).toHaveBeenCalledWith("asha", "near");
    expect(button("Following")).toBeTruthy();
  });

  it("filters by habit and ignores a habit that is not mine", async () => {
    api.fetchNearSettings.mockResolvedValue(on);
    api.fetchNearPeople.mockResolvedValue({ city: pune, habits: [run, read], sections: [] });
    await render(<NearPage />, "/near?habit=other");
    expect(button("All").getAttribute("aria-pressed")).toBe("true");
    await click(button("Reading"));
    expect(api.fetchNearPeople).toHaveBeenLastCalledWith("h2");
    expect(button("Reading").getAttribute("aria-pressed")).toBe("true");
  });

  it("asks for a public habit when there is none", async () => {
    api.fetchNearSettings.mockResolvedValue(on);
    api.fetchNearPeople.mockResolvedValue({ city: pune, habits: [], sections: [] });
    await render();
    expect(container.textContent).toContain("Add a public habit to find people");
  });

  it("turns off from settings", async () => {
    api.fetchNearSettings.mockResolvedValue(on);
    api.fetchNearPeople.mockResolvedValue({ city: pune, habits: [run], sections: [] });
    await render();
    await click(document.querySelector('[aria-label="Near you settings"]')!);
    await click(button("Turn off"));
    expect(api.turnOffNear).toHaveBeenCalled();
    expect(button("Turn on")).toBeTruthy();
  });
});

describe("NearHabitLink", () => {
  it.each([
    [{ enabled: true, count: 1 }, "1 person near you does this"],
    [{ enabled: true, count: 3 }, "3 people near you do this"],
    [{ enabled: false, count: 0 }, "Find people near you"],
    [{ enabled: true, count: 0 }, ""],
  ])("shows %o as %s", async (result, text) => {
    api.fetchNearHabitCount.mockResolvedValue(result);
    await render(<NearHabitLink templateId="h1" />);
    expect(container.textContent).toBe(text);
  });
});

it("names the country in the last section", () => {
  expect(sectionTitle("same_country", pune)).toBe("Same habits in India");
});
