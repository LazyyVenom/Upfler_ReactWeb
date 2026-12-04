import type { PetAnim, PetMood, PetSpeciesId } from "@/features/pets/types/pet";
import type { FailureKind } from "./failureKind";

export interface FailureCopy {
  title: string;
  body: string;
  code?: string;
  pet: { species: PetSpeciesId; mood: PetMood; anim: PetAnim };
}

export const FAILURE_COPY: Record<FailureKind, FailureCopy> = {
  notFound: {
    title: "This page wandered off",
    body: "We looked everywhere, even under the couch. It isn't here.",
    code: "404",
    pet: { species: "owl", mood: "content", anim: "idle" },
  },
  server: {
    title: "Couldn't load this",
    body: "Something hiccuped on our side. Give it another go.",
    pet: { species: "fox", mood: "hungry", anim: "idle" },
  },
  offline: {
    title: "You're offline",
    body: "We'll pick this back up as soon as you're connected.",
    pet: { species: "tabby", mood: "sleepy", anim: "sleeping" },
  },
  rateLimited: {
    title: "Slow down a little",
    body: "That was a lot at once. Take a breath, then try again.",
    code: "429",
    pet: { species: "shiba", mood: "sleepy", anim: "idle" },
  },
  crash: {
    title: "Something broke",
    body: "Not your fault. A quick reload usually wakes things up.",
    pet: { species: "dragon", mood: "sleepy", anim: "sleeping" },
  },
  update: {
    title: "A new version is ready",
    body: "Upfler just got an update. Reload to get the latest.",
    pet: { species: "dragon", mood: "ecstatic", anim: "happy" },
  },
};
