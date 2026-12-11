import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/features/habits/services/habitsApi", () => ({
  updateHabitTemplate: vi.fn(),
  deleteHabitTemplate: vi.fn(),
  takeHabitTemplate: vi.fn(),
}));

import { updateHabitTemplate, deleteHabitTemplate } from "@/features/habits/services/habitsApi";
import { HttpError } from "@/core/api/http";
import { useTemplateDataStore } from "./habitTemplateStore";
import { useUserHabitDataStore } from "./userHabitProgressStore";
import type { TemplateData, UserHabitProgress } from "@/features/habits/types/habits";

const template: TemplateData = {
  id: "t1",
  category_id: "c1",
  category_name: "Health",
  name: "QA Custom Habit",
  habit_type: "POSITIVE",
  unit_id: "u1",
  unit_name: "Times",
  unit_abbreviation: "x",
  is_owner: true,
};

const other: TemplateData = { ...template, id: "t2", name: "Other" };

const adopted: UserHabitProgress = {
  template_id: "t1",
  name: "QA Custom Habit",
  value: 0,
  streak: 0,
  target_value: 1,
  unit_name: "Times",
  unit_abbreviation: "x",
  min_value: 0,
  target_type: "DAILY",
  publishing_type: null,
};

beforeEach(() => {
  vi.mocked(updateHabitTemplate).mockReset();
  vi.mocked(deleteHabitTemplate).mockReset();
  useTemplateDataStore.setState({ templates: [template, other], yourTemplates: [template] });
  useUserHabitDataStore.setState({ user_habits: [] });
});

describe("habit template owner actions", () => {
  it("renames the template in both lists", async () => {
    vi.mocked(updateHabitTemplate).mockResolvedValue({ ...template, name: "Renamed" });
    const updated = await useTemplateDataStore
      .getState()
      .updateTemplate("t1", { name: "Renamed" });
    expect(updated.name).toBe("Renamed");
    expect(updateHabitTemplate).toHaveBeenCalledWith("t1", { name: "Renamed" });
    const state = useTemplateDataStore.getState();
    expect(state.yourTemplates.map((t) => t.name)).toEqual(["Renamed"]);
    expect(state.templates.map((t) => t.name)).toEqual(["Renamed", "Other"]);
  });

  it("removes a deleted template from Your Templates, Start New Habit and my habits", async () => {
    vi.mocked(deleteHabitTemplate).mockResolvedValue();
    useUserHabitDataStore.setState({ user_habits: [adopted] });
    await useTemplateDataStore.getState().deleteTemplate("t1");
    const state = useTemplateDataStore.getState();
    expect(state.yourTemplates).toEqual([]);
    expect(state.templates.map((t) => t.id)).toEqual(["t2"]);
    expect(useUserHabitDataStore.getState().user_habits).toEqual([]);
  });

  it("keeps the template and surfaces the server message when delete is refused", async () => {
    const config = { method: "delete", url: "/habit-templates/t1" };
    const detail = "Other people use this template, so it can't be deleted";
    vi.mocked(deleteHabitTemplate).mockRejectedValue(
      new HttpError("Request failed with status code 409", "ERR_BAD_REQUEST", config, {
        data: { detail },
        status: 409,
        statusText: "Conflict",
        headers: new Headers(),
        config,
      }),
    );
    await expect(useTemplateDataStore.getState().deleteTemplate("t1")).rejects.toThrow(new Error(detail));
    expect(useTemplateDataStore.getState().yourTemplates).toEqual([template]);
  });
});
