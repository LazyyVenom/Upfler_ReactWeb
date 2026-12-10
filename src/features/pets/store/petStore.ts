import { track } from "@/lib/analytics";
import { create } from "zustand";
import type { UserPet, PetSpeciesId, PetQuote, PetAnim } from "../types/pet";
import { PET_ANIM_DURATION_MS } from "../data/petAnimTiming";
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
import { registerUserScopedReset } from "@/core/session/userScope";
import { expectArray, persistStore } from "@/core/cache/dataCache";
import { createFreshness } from "@/core/api/freshness";
import {
  failureKindFromError,
  type FailureKind,
} from "@/shared/components/Failure/failureKind";

interface PetState {
  userPets: UserPet[];
  species: PetSpeciesResponse[];
  treatsCount: number;
  visitedToday: boolean;
  quote: PetQuote | null;
  anim: { petId: string; kind: PetAnim } | null;
  loading: boolean;
  error: string | null;
  loadFailure: FailureKind | null;

  playAnim: (petId: string, kind: keyof typeof PET_ANIM_DURATION_MS) => void;
  clearPets: () => void;
  fetchPets: () => Promise<void>;
  fetchSpecies: () => Promise<void>;
  ensurePets: () => Promise<void>;
  ensureSpecies: () => Promise<void>;
  setPrimaryPet: (petId: string) => Promise<boolean>;
  renamePet: (petId: string, nickname: string) => Promise<boolean>;
  adoptPet: (
    speciesId: PetSpeciesId,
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
let animTimer: ReturnType<typeof setTimeout> | undefined;
let epoch = 0;
let fetchSeq = 0;
let pendingFetches = 0;
const petsFreshness = createFreshness(60_000);
const speciesFreshness = createFreshness(Number.POSITIVE_INFINITY);

export const usePetStore = create<PetState>((set, get) => {
  const applyAction = (res: PetActionResponse) => {
    fetchSeq += 1;
    set((s) => ({
      userPets: upsertPet(s.userPets, res.pet),
      treatsCount: res.treats,
      error: null,
    }));
  };

  const upsert = (pet: PetResponse) => {
    fetchSeq += 1;
    set((s) => ({ userPets: upsertPet(s.userPets, pet), error: null }));
  };

  const fail = (startEpoch: number, err: unknown, fallback: string) => {
    if (startEpoch === epoch) set({ error: getApiError(err, fallback) });
  };

  return {
    userPets: [],
    species: [],
    treatsCount: 0,
    visitedToday: false,
    quote: null,
    anim: null,
    loading: false,
    error: null,
    loadFailure: null,

    playAnim: (petId, kind) => {
      clearTimeout(animTimer);
      set({ anim: { petId, kind } });
      animTimer = setTimeout(() => set({ anim: null }), PET_ANIM_DURATION_MS[kind]);
    },

    clearPets: () => {
      epoch += 1;
      petsFreshness.invalidate();
      speciesFreshness.invalidate();
      clearTimeout(animTimer);
      fetchSeq += 1;
      visitInFlight = false;
      pendingFetches = 0;
      set({
        userPets: [],
        species: [],
        treatsCount: 0,
        visitedToday: false,
        quote: null,
        anim: null,
        loading: false,
        error: null,
        loadFailure: null,
      });
    },

    ensurePets: () => petsFreshness.ensure(() => get().fetchPets()),

    ensureSpecies: () => speciesFreshness.ensure(() => get().fetchSpecies()),

    fetchPets: async () => {
      const seq = ++fetchSeq;
      const startEpoch = epoch;
      pendingFetches += 1;
      set({ loading: true });
      try {
        const data = await getPetsMe();
        if (startEpoch !== epoch) return;
        pendingFetches -= 1;
        if (seq !== fetchSeq) {
          set({ loading: pendingFetches > 0 });
          return;
        }
        set({
          userPets: data.pets.map(mapPet),
          treatsCount: data.treats,
          visitedToday: data.visited_today,
          quote: data.quote ?? null,
          loading: pendingFetches > 0,
          error: null,
          loadFailure: null,
        });
        petsFreshness.markFresh();
      } catch (err) {
        if (startEpoch !== epoch) return;
        pendingFetches -= 1;
        set({
          loading: pendingFetches > 0,
          ...(seq === fetchSeq
            ? {
                error: getApiError(err, "Failed to load companions"),
                loadFailure: failureKindFromError(err),
              }
            : {}),
        });
      }
    },

    fetchSpecies: async () => {
      const startEpoch = epoch;
      try {
        const species = await getPetSpecies();
        if (startEpoch !== epoch) return;
        set({ species });
        speciesFreshness.markFresh();
      } catch (err) {
        fail(startEpoch, err, "Failed to load species");
      }
    },

    setPrimaryPet: async (petId) => {
      const startEpoch = epoch;
      try {
        const pet = await postPetPrimary(petId);
        if (startEpoch !== epoch) return false;
        upsert(pet);
        return true;
      } catch (err) {
        fail(startEpoch, err, "Failed to switch companion");
        return false;
      }
    },

    renamePet: async (petId, nickname) => {
      const startEpoch = epoch;
      try {
        const pet = await patchPetNickname(petId, nickname);
        if (startEpoch !== epoch) return false;
        upsert(pet);
        return true;
      } catch (err) {
        fail(startEpoch, err, "Failed to rename companion");
        return false;
      }
    },

    adoptPet: async (speciesId, nickname) => {
      const startEpoch = epoch;
      try {
        const pet = await postAdoptPet({
          species_id: speciesId,
          nickname,
        });
        track("pet_adopted", { species_id: speciesId });
        if (startEpoch !== epoch) return null;
        upsert(pet);
        await get().fetchPets();
        return mapPet(pet);
      } catch (err) {
        fail(startEpoch, err, "Failed to adopt companion");
        return null;
      }
    },

    feedPet: async (petId) => {
      const startEpoch = epoch;
      try {
        const res = await postFeedPet(petId);
        if (startEpoch !== epoch) return null;
        applyAction(res);
        return res;
      } catch (err) {
        fail(startEpoch, err, "Failed to feed companion");
        return null;
      }
    },

    interactWithPet: async (petId) => {
      const startEpoch = epoch;
      try {
        const res = await postInteractPet(petId);
        if (startEpoch !== epoch) return null;
        applyAction(res);
        return res;
      } catch (err) {
        fail(startEpoch, err, "Failed to bond with companion");
        return null;
      }
    },

    recordDailyVisit: async () => {
      if (get().visitedToday || visitInFlight) return null;
      visitInFlight = true;
      const startEpoch = epoch;
      try {
        const res = await postDailyVisit();
        if (startEpoch !== epoch) return null;
        applyAction(res);
        set({ visitedToday: true });
        return res;
      } catch (err) {
        fail(startEpoch, err, "Failed to record visit");
        return null;
      } finally {
        if (startEpoch === epoch) visitInFlight = false;
      }
    },
  };
});

subscribeRewards((r) => {
  if (r.pet_xp || r.treats) void usePetStore.getState().fetchPets();
});

registerUserScopedReset(() => usePetStore.getState().clearPets());

persistStore(usePetStore, {
  name: "pets-me",
  deps: (s) => [s.userPets, s.treatsCount, s.quote],
  pick: (s) => ({ userPets: s.userPets, treatsCount: s.treatsCount, quote: s.quote }),
  apply: (data: Pick<PetState, "userPets" | "treatsCount" | "quote">) => ({
    userPets: expectArray(data.userPets),
    treatsCount: data.treatsCount,
    quote: data.quote,
  }),
});

persistStore(usePetStore, {
  name: "pets-species",
  deps: (s) => [s.species],
  pick: (s) => (s.species.length ? s.species : undefined),
  apply: (species: PetSpeciesResponse[]) => ({ species: expectArray(species) }),
});
