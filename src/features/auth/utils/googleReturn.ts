import { validateUsername } from "@/features/auth/validation/authSchemas";

export function cleanClaimUsername(value: string | null | undefined): string | null {
  const clean = value?.trim().toLowerCase() ?? "";
  return clean && validateUsername(clean) === null ? clean : null;
}
