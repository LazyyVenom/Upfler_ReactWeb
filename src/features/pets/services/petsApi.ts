import api, { endpoints } from "@/core/api/client";
import { getWithPrefetch } from "@/core/api/prefetch";
import type { PetQuote, PetSpeciesId, UserPet } from "../types/pet";
import { apiPath } from "@/core/api/path";

export interface PetResponse {
  id: string;
  species_id: PetSpeciesId;
  nickname: string;
  is_primary: boolean;
  level: number;
  xp: number;
  vitality: number;
  bond_points: number;
  wisdom_points: number;
  spirit_points: number;
  last_fed_at: string | null;
  last_interacted_at: string | null;
  unlocked_at: string;
}

export interface PetSpeciesResponse {
  id: PetSpeciesId;
  name: string;
  title: string | null;
  description: string | null;
  perk: string | null;
  adopt_cost: number;
}

interface PetsMeResponse {
  pets: PetResponse[];
  treats: number;
  visited_today: boolean;
  quote: PetQuote | null;
}

interface AdoptPetRequest {
  species_id: PetSpeciesId;
  nickname?: string;
}

export interface PetActionResponse {
  pet: PetResponse;
  treats: number;
  rewarded: boolean;
  leveled_up: boolean;
}

export function mapPet(p: PetResponse): UserPet {
  return {
    id: p.id,
    speciesId: p.species_id,
    nickname: p.nickname,
    isPrimary: p.is_primary,
    level: p.level,
    xp: p.xp,
    vitality: p.vitality,
    bondPoints: p.bond_points,
    wisdomPoints: p.wisdom_points,
    spiritPoints: p.spirit_points,
    lastFedAt: p.last_fed_at,
    lastInteractedAt: p.last_interacted_at,
    unlockedAt: p.unlocked_at,
  };
}

export async function getPetsMe(): Promise<PetsMeResponse> {
  const res = await getWithPrefetch<PetsMeResponse>(endpoints.pets_me);
  return res.data;
}

export async function getPetSpecies(): Promise<PetSpeciesResponse[]> {
  const res = await getWithPrefetch<PetSpeciesResponse[]>(endpoints.pets_species);
  return res.data;
}

export async function postAdoptPet(body: AdoptPetRequest): Promise<PetResponse> {
  const res = await api.post<PetResponse>(endpoints.pets, body);
  return res.data;
}

export async function patchPetNickname(
  id: string,
  nickname: string,
): Promise<PetResponse> {
  const res = await api.patch<PetResponse>(apiPath(endpoints.pets, id), {
    nickname,
  });
  return res.data;
}

export async function postPetPrimary(id: string): Promise<PetResponse> {
  const res = await api.post<PetResponse>(apiPath(endpoints.pets, id, "primary"));
  return res.data;
}

export async function postFeedPet(id: string): Promise<PetActionResponse> {
  const res = await api.post<PetActionResponse>(
    apiPath(endpoints.pets, id, "feed"),
  );
  return res.data;
}

export async function postInteractPet(id: string): Promise<PetActionResponse> {
  const res = await api.post<PetActionResponse>(
    apiPath(endpoints.pets, id, "interact"),
  );
  return res.data;
}

export async function postDailyVisit(): Promise<PetActionResponse> {
  const res = await api.post<PetActionResponse>(endpoints.pets_daily_visit);
  return res.data;
}
