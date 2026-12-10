import { createElement, useCallback, useEffect } from "react";
import { FaCoins, FaHeart, FaTrophy } from "react-icons/fa6";
import { useToastStore } from "@/shared/store/toastStore";
import { usePetStore } from "../store/petStore";
import type { PetActionResponse } from "../services/petsApi";

function notify(text: string, icon: typeof FaHeart) {
  useToastStore.getState().push({ icon: createElement(icon, { size: 12 }), text });
}

function notifyError() {
  const message = usePetStore.getState().error;
  if (message) useToastStore.getState().push({ text: message });
}

function notifyLevel(res: PetActionResponse) {
  if (res.leveled_up) notify(`Level ${res.pet.level}`, FaTrophy);
}

export function usePetActions() {
  const feedPet = usePetStore((s) => s.feedPet);
  const interactWithPet = usePetStore((s) => s.interactWithPet);

  const feed = useCallback(
    async (petId: string) => {
      const res = await feedPet(petId);
      if (!res) {
        notifyError();
        return;
      }
      usePetStore.getState().playAnim(petId, "eating");
      notify("+50 Pet XP", FaHeart);
      notifyLevel(res);
    },
    [feedPet],
  );

  const interact = useCallback(
    async (petId: string) => {
      const before = usePetStore.getState().treatsCount;
      const res = await interactWithPet(petId);
      if (!res) {
        notifyError();
        return;
      }
      if (!res.rewarded) {
        useToastStore.getState().push({ text: "Resting, try again later" });
        return;
      }
      usePetStore.getState().playAnim(petId, "happy");
      notify("+5 Bond", FaHeart);
      if (res.treats > before) notify("+1 treat", FaCoins);
      notifyLevel(res);
    },
    [interactWithPet],
  );

  return { feed, interact };
}

export function useDailyPetVisit() {
  const ensurePets = usePetStore((s) => s.ensurePets);
  const ensureSpecies = usePetStore((s) => s.ensureSpecies);
  const recordDailyVisit = usePetStore((s) => s.recordDailyVisit);

  useEffect(() => {
    void ensureSpecies();
  }, [ensureSpecies]);

  useEffect(() => {
    void (async () => {
      await ensurePets();
      const res = await recordDailyVisit();
      if (res?.rewarded) {
        usePetStore.getState().playAnim(res.pet.id, "happy");
        notify("+5 Bond", FaHeart);
        notifyLevel(res);
      }
    })();
  }, [ensurePets, recordDailyVisit]);
}
