import { create } from "zustand";
import type { UserPet, PetSpeciesId } from "../types/pet";
import {
  getPetSpecies,
  getPetsMe,
  mapPet,
  patchPetNickname,
  postAdoptPet,
  postDailyVisit,
  postFeedPet,
  postInteractPet,
  postPetPrimary,
} from "../services/petsApi";
import type {
  PetActionResponse,
  PetResponse,
  PetSpeciesResponse,
} from "../services/petsApi";
import { getApiError } from "@/core/api/errors";
import { subscribeRewards } from "@/features/gamification/store/rewardStore";

interface PetState {
  userPets: UserPet[];
  species: PetSpeciesResponse[];
  treatsCount: number;
  visitedToday: boolean;
  loading: boolean;
  error: string | null;

  clearPets: () => void;
  fetchPets: () => Promise<void>;
  fetchSpecies: () => Promise<void>;
  setPrimaryPet: (petId: string) => Promise<boolean>;
  renamePet: (petId: string, nickname: string) => Promise<boolean>;
  adoptPet: (
    speciesId: PetSpeciesId,
    method: "TREATS" | "CARDS",
    nickname?: string,
  ) => Promise<UserPet | null>;
  feedPet: (petId: string) => Promise<PetActionResponse | null>;
  interactWithPet: (petId: string) => Promise<PetActionResponse | null>;
  recordDailyVisit: () => Promise<PetActionResponse | null>;
}

function upsertPet(pets: UserPet[], pet: PetResponse): UserPet[] {
  const mapped = mapPet(pet);
  const exists = pets.some((p) => p.id === mapped.id);
  const next = exists
    ? pets.map((p) => (p.id === mapped.id ? mapped : p))
    : [...pets, mapped];
  return mapped.isPrimary
    ? next.map((p) => (p.id === mapped.id ? p : { ...p, isPrimary: false }))
    : next;
}

let visitInFlight = false;

export const usePetStore = create<PetState>((set, get) => {
  const applyAction = (res: PetActionResponse) =>
    set((s) => ({
      userPets: upsertPet(s.userPets, res.pet),
      treatsCount: res.treats,
      error: null,
    }));

  return {
    userPets: [],
    species: [],
    treatsCount: 0,
    visitedToday: false,
    loading: false,
    error: null,

    clearPets: () =>
      set({
        userPets: [],
        species: [],
        treatsCount: 0,
        visitedToday: false,
        loading: false,
        error: null,
      }),

    fetchPets: async () => {
      set({ loading: true });
      try {
        const data = await getPetsMe();
        set({
          userPets: data.pets.map(mapPet),
          treatsCount: data.treats,
          visitedToday: data.visited_today,
          loading: false,
          error: null,
        });
      } catch (err) {
        set({
          loading: false,
          error: getApiError(err, "Failed to load companions"),
        });
      }
    },

    fetchSpecies: async () => {
      try {
        const species = await getPetSpecies();
        set({ species });
      } catch (err) {
        set({ error: getApiError(err, "Failed to load species") });
      }
    },

    setPrimaryPet: async (petId) => {
      try {
        const pet = await postPetPrimary(petId);
        set((s) => ({ userPets: upsertPet(s.userPets, pet), error: null }));
        return true;
      } catch (err) {
        set({ error: getApiError(err, "Failed to switch companion") });
        return false;
      }
    },

    renamePet: async (petId, nickname) => {
      try {
        const pet = await patchPetNickname(petId, nickname);
        set((s) => ({ userPets: upsertPet(s.userPets, pet), error: null }));
        return true;
      } catch (err) {
        set({ error: getApiError(err, "Failed to rename companion") });
        return false;
      }
    },

    adoptPet: async (speciesId, method, nickname) => {
      try {
        const pet = await postAdoptPet({
          species_id: speciesId,
          nickname,
          method,
        });
        set((s) => ({ userPets: upsertPet(s.userPets, pet), error: null }));
        await Promise.all([get().fetchPets(), get().fetchSpecies()]);
        return mapPet(pet);
      } catch (err) {
        set({ error: getApiError(err, "Failed to adopt companion") });
        return null;
      }
    },

    feedPet: async (petId) => {
      try {
        const res = await postFeedPet(petId);
        applyAction(res);
        return res;
      } catch (err) {
        set({ error: getApiError(err, "Failed to feed companion") });
        return null;
      }
    },

    interactWithPet: async (petId) => {
      try {
        const res = await postInteractPet(petId);
        applyAction(res);
        return res;
      } catch (err) {
        set({ error: getApiError(err, "Failed to bond with companion") });
        return null;
      }
    },

    recordDailyVisit: async () => {
      if (get().visitedToday || visitInFlight) return null;
      visitInFlight = true;
      try {
        const res = await postDailyVisit();
        applyAction(res);
        set({ visitedToday: true });
        return res;
      } catch (err) {
        set({ error: getApiError(err, "Failed to record visit") });
        return null;
      } finally {
        visitInFlight = false;
      }
    },
  };
});

subscribeRewards((r) => {
  if (r.pet_xp || r.treats) void usePetStore.getState().fetchPets();
});
