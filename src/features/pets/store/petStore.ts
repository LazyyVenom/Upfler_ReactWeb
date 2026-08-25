import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { UserPet, PetSpeciesId } from "../types/pet";
import {
  getRequiredXpForLevel,
  PET_SPECIES_CATALOG,
} from "../data/petSpecies";

const INITIAL_STARTER_PET: UserPet = {
  id: "pet_starter_fox_01",
  speciesId: "fox",
  nickname: "Kitsune",
  isPrimary: true,
  level: 1,
  xp: 0,
  vitality: 70,
  bondPoints: 10,
  wisdomPoints: 0,
  spiritPoints: 0,
  lastFedAt: null,
  lastInteractedAt: new Date().toISOString(),
  unlockedAt: new Date().toISOString(),
};

interface PetState {
  userPets: UserPet[];
  treatsCount: number;
  lastDailyVisitDate: string | null;

  // Selectors
  getPrimaryPet: () => UserPet | null;
  getPetById: (id: string) => UserPet | undefined;

  // Actions
  setPrimaryPet: (petId: string) => void;
  addPetXp: (petId: string, amount: number) => { leveledUp: boolean; newLevel: number };
  feedPet: (petId: string) => boolean;
  interactWithPet: (petId: string) => { bondGained: number; xpGained: number; luckyTreatFound: boolean };
  recordDailyVisit: () => void;
  addTreats: (amount: number) => void;
  hatchNewPet: (speciesId: PetSpeciesId, nickname?: string) => UserPet;
  updatePetAttributes: (
    petId: string,
    deltas: { wisdom?: number; spirit?: number }
  ) => void;
}

export const usePetStore = create<PetState>()(
  persist(
    (set, get) => ({
      userPets: [INITIAL_STARTER_PET],
      treatsCount: 5,
      lastDailyVisitDate: null,

      getPrimaryPet: () => {
        const pets = get().userPets;
        return pets.find((p) => p.isPrimary) || pets[0] || null;
      },

      getPetById: (id: string) => {
        return get().userPets.find((p) => p.id === id);
      },

      setPrimaryPet: (petId: string) => {
        set((state) => ({
          userPets: state.userPets.map((p) => ({
            ...p,
            isPrimary: p.id === petId,
          })),
        }));
      },

      addPetXp: (petId: string, amount: number) => {
        let leveledUp = false;
        let finalLevel = 1;

        set((state) => ({
          userPets: state.userPets.map((pet) => {
            if (pet.id !== petId) return pet;

            let curXp = pet.xp + amount;
            let curLevel = pet.level;

            while (curXp >= getRequiredXpForLevel(curLevel)) {
              curXp -= getRequiredXpForLevel(curLevel);
              curLevel += 1;
              leveledUp = true;
            }

            finalLevel = curLevel;
            return {
              ...pet,
              level: curLevel,
              xp: curXp,
            };
          }),
        }));

        return { leveledUp, newLevel: finalLevel };
      },

      feedPet: (petId: string) => {
        const state = get();
        if (state.treatsCount <= 0) return false;

        const targetPet = state.userPets.find((p) => p.id === petId);
        if (!targetPet) return false;

        const xpToAdd = 50;
        let curXp = targetPet.xp + xpToAdd;
        let curLevel = targetPet.level;

        while (curXp >= getRequiredXpForLevel(curLevel)) {
          curXp -= getRequiredXpForLevel(curLevel);
          curLevel += 1;
        }

        const now = new Date().toISOString();
        const updatedVitality = Math.min(100, targetPet.vitality + 35);

        set((s) => ({
          treatsCount: Math.max(0, s.treatsCount - 1),
          userPets: s.userPets.map((p) =>
            p.id === petId
              ? {
                  ...p,
                  level: curLevel,
                  xp: curXp,
                  vitality: updatedVitality,
                  lastFedAt: now,
                  lastInteractedAt: now,
                  bondPoints: p.bondPoints + 2,
                }
              : p
          ),
        }));

        return true;
      },

      interactWithPet: (petId: string) => {
        const now = new Date().toISOString();
        const luckyTreatFound = Math.random() < 0.25; // 25% chance to sniff out a treat

        const bondGained = 5;
        const xpGained = 15;

        set((state) => {
          const updatedPets = state.userPets.map((pet) => {
            if (pet.id !== petId) return pet;

            let curXp = pet.xp + xpGained;
            let curLevel = pet.level;

            while (curXp >= getRequiredXpForLevel(curLevel)) {
              curXp -= getRequiredXpForLevel(curLevel);
              curLevel += 1;
            }

            return {
              ...pet,
              level: curLevel,
              xp: curXp,
              bondPoints: pet.bondPoints + bondGained,
              lastInteractedAt: now,
            };
          });

          return {
            userPets: updatedPets,
            treatsCount: luckyTreatFound
              ? state.treatsCount + 1
              : state.treatsCount,
          };
        });

        return { bondGained, xpGained, luckyTreatFound };
      },

      recordDailyVisit: () => {
        const today = new Date().toISOString().slice(0, 10);
        const lastVisit = get().lastDailyVisitDate;

        if (lastVisit !== today) {
          const primaryPet = get().getPrimaryPet();
          if (primaryPet) {
            get().interactWithPet(primaryPet.id);
          }
          set({ lastDailyVisitDate: today });
        }
      },

      addTreats: (amount: number) => {
        set((state) => ({
          treatsCount: state.treatsCount + amount,
        }));
      },

      hatchNewPet: (speciesId: PetSpeciesId, nickname?: string) => {
        const config = PET_SPECIES_CATALOG[speciesId];
        const newPet: UserPet = {
          id: `pet_${speciesId}_${Date.now()}`,
          speciesId,
          nickname: nickname?.trim() || config.name,
          isPrimary: false,
          level: 1,
          xp: 0,
          vitality: 100,
          bondPoints: 5,
          wisdomPoints: 0,
          spiritPoints: 0,
          lastFedAt: new Date().toISOString(),
          lastInteractedAt: new Date().toISOString(),
          unlockedAt: new Date().toISOString(),
        };

        set((state) => ({
          userPets: [...state.userPets, newPet],
        }));

        return newPet;
      },

      updatePetAttributes: (
        petId: string,
        deltas: { wisdom?: number; spirit?: number }
      ) => {
        set((state) => ({
          userPets: state.userPets.map((p) =>
            p.id === petId
              ? {
                  ...p,
                  wisdomPoints: p.wisdomPoints + (deltas.wisdom || 0),
                  spiritPoints: p.spiritPoints + (deltas.spirit || 0),
                }
              : p
          ),
        }));
      },
    }),
    {
      name: "upfler_pet_storage",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
