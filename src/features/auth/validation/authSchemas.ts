import * as v from "valibot";

const personName = (label: string) =>
  v.pipe(
    v.string(),
    v.trim(),
    v.minLength(1, `${label} is required`),
    v.regex(/^[A-Za-z]+$/, `${label} can only contain letters`),
    v.minLength(2, `${label} must be at least 2 characters`),
  );

const signupFieldSchemas = {
  firstName: personName("First name"),
  lastName: personName("Last name"),
  username: v.pipe(
    v.string(),
    v.trim(),
    v.minLength(1, "Username is required"),
    v.minLength(3, "Username must be at least 3 characters"),
    v.maxLength(20, "Username must be 20 characters or fewer"),
    v.regex(
      /^[A-Za-z0-9_]+$/,
      "Username can only contain letters, numbers, and underscores",
    ),
  ),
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
    v.maxLength(72, "Password must be 72 characters or fewer"),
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
