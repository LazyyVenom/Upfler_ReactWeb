import * as v from "valibot";

export { sanitizeUsernameInput, validateUsername } from "./username";

const signupFieldSchemas = {
  firstName: v.pipe(
    v.string(),
    v.trim(),
    v.minLength(1, "First name is required"),
    v.maxLength(50, "First name must be 50 characters or fewer"),
  ),
  lastName: v.pipe(
    v.string(),
    v.trim(),
    v.maxLength(50, "Last name must be 50 characters or fewer"),
  ),
  email: v.pipe(
    v.string(),
    v.trim(),
    v.minLength(1, "Email is required"),
    v.regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid email address"),
  ),
};

export function validateSignupField(
  field: keyof typeof signupFieldSchemas,
  value: string,
): string | null {
  const result = v.safeParse(signupFieldSchemas[field], value, {
    abortPipeEarly: true,
  });
  return result.success ? null : result.issues[0].message;
}
