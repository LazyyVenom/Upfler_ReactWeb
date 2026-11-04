import * as v from "valibot";

const RESERVED_USERNAMES = new Set(["me", "suggested", "profile", "interests"]);

const usernameSchema = v.pipe(
  v.string(),
  v.trim(),
  v.toLowerCase(),
  v.minLength(1, "Username is required"),
  v.minLength(3, "Username must be at least 3 characters"),
  v.maxLength(25, "Username must be 25 characters or fewer"),
  v.regex(
    /^[a-z0-9_]+$/,
    "Username can only contain letters, numbers, and underscores",
  ),
  v.check(
    (value) => !RESERVED_USERNAMES.has(value) && !value.startsWith("deleted_"),
    "Username is reserved",
  ),
);

export function validateUsername(value: string): string | null {
  const result = v.safeParse(usernameSchema, value, { abortPipeEarly: true });
  return result.success ? null : result.issues[0].message;
}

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

const loginFieldSchemas = {
  identifier: v.pipe(
    v.string(),
    v.trim(),
    v.minLength(1, "Username or email is required"),
  ),
  password: v.pipe(v.string(), v.minLength(1, "Password is required")),
};

type LoginField = keyof typeof loginFieldSchemas;

export function validateLoginField(
  field: LoginField,
  value: string,
): string | null {
  const result = v.safeParse(loginFieldSchemas[field], value, {
    abortPipeEarly: true,
  });
  return result.success ? null : result.issues[0].message;
}
