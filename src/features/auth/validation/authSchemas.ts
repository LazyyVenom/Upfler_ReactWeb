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
  username: usernameSchema,
  email: v.pipe(
    v.string(),
    v.trim(),
    v.minLength(1, "Email is required"),
    v.regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid email address"),
  ),
  password: v.pipe(
    v.string(),
    v.minLength(1, "Password is required"),
    v.minLength(8, "Password must be at least 8 characters"),
    v.check(
      (value) => new TextEncoder().encode(value).length <= 72,
      "Password is too long",
    ),
    v.regex(/[A-Z]/, "Password must contain at least one uppercase letter"),
    v.regex(/[a-z]/, "Password must contain at least one lowercase letter"),
    v.regex(/[0-9]/, "Password must contain at least one number"),
  ),
};

export type SignupField = keyof typeof signupFieldSchemas | "confirmPassword";

export function validateSignupField(
  field: SignupField,
  value: string,
  extra?: { password?: string },
): string | null {
  if (field === "confirmPassword") {
    if (!value) return "Please confirm your password";
    return value === extra?.password ? null : "Passwords do not match";
  }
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
