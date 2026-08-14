import * as v from "valibot";

const required = (label: string) =>
  v.pipe(v.string(), v.trim(), v.minLength(1, `${label} is required`));

export const HabitTemplateSchema = v.object({
  name: v.pipe(
    v.string(),
    v.trim(),
    v.minLength(1, "Name is required"),
    v.maxLength(60, "Name must be 60 characters or fewer"),
  ),
  category_id: required("Category"),
  habit_type: required("Habit type"),
  unit_id: required("Unit"),
});

export type HabitTemplateInput = v.InferOutput<typeof HabitTemplateSchema>;

export function validateHabitTemplate(
  input: Record<string, string>,
): string | null {
  const result = v.safeParse(HabitTemplateSchema, input, {
    abortPipeEarly: true,
  });
  return result.success ? null : result.issues[0].message;
}
