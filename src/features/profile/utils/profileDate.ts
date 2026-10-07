import { useUserDataStore } from "@/features/profile/store/userDataStore";
import { dateKeyInTimeZone, resolveTimeZone } from "@/shared/utils/date";

export function profileTimeZone(): string {
  return resolveTimeZone(useUserDataStore.getState().timezone);
}

export function useProfileTimeZone(): string {
  return resolveTimeZone(useUserDataStore((s) => s.timezone));
}

export function profileDateKey(date: Date = new Date(), timeZone: string = profileTimeZone()): string {
  return dateKeyInTimeZone(date, timeZone);
}
