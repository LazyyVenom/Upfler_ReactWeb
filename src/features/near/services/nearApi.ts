import api, { endpoints } from "@/core/api/client";
import { apiPath } from "@/core/api/path";

export interface City {
  id: number;
  name: string;
  region: string | null;
  country_code: string;
}

export interface NearSettings {
  enabled: boolean;
  adult_confirmed: boolean;
  eligible_on: string | null;
  city: City | null;
}

export interface NearHabit {
  id: string;
  name: string;
}

export interface NearPerson {
  username: string;
  name: string;
  avatar_url: string | null;
  streak: number;
  logged_today: boolean;
  habits: NearHabit[];
  you_follow: boolean;
  follows_you: boolean;
}

export type NearSectionKind = "same_city" | "similar_city" | "same_country";

export interface NearSection {
  kind: NearSectionKind;
  people: NearPerson[];
}

export interface NearPeople {
  city: City;
  habits: NearHabit[];
  sections: NearSection[];
}

export interface NearHabitCount {
  enabled: boolean;
  count: number;
}

export async function fetchNearSettings(): Promise<NearSettings> {
  const res = await api.get<NearSettings>(endpoints.near_me);
  return res.data;
}

export async function saveNearSettings(cityId: number, birthDate?: string): Promise<NearSettings> {
  const res = await api.put<NearSettings>(endpoints.near_me, {
    city_id: cityId,
    ...(birthDate ? { birth_date: birthDate } : {}),
  });
  return res.data;
}

export async function turnOffNear(): Promise<void> {
  await api.delete(endpoints.near_me);
}

export async function searchCities(query: string): Promise<City[]> {
  const res = await api.get<City[]>(endpoints.near_cities, { params: { query } });
  return res.data;
}

export async function fetchNearPeople(habitId?: string): Promise<NearPeople> {
  const res = await api.get<NearPeople>(endpoints.near_people, {
    params: habitId ? { habit_id: habitId } : {},
  });
  return res.data;
}

export async function fetchNearHabitCount(templateId: string): Promise<NearHabitCount> {
  const res = await api.get<NearHabitCount>(apiPath(endpoints.near_habits, templateId));
  return res.data;
}
