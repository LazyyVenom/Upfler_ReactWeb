import { create } from "zustand";
import {
  addBookmark,
  listBookmarks,
  removeBookmark,
} from "../services/bookmarksApi";
import { getApiError } from "@/core/api/errors";
import { useToastStore } from "@/shared/store/toastStore";
import { registerUserScopedReset } from "@/core/session/userScope";

const PAGE_SIZE = 100;

interface TemplateBookmarksState {
  ids: Set<string>;
  loaded: boolean;
  load: () => Promise<void>;
  toggle: (templateId: string) => Promise<void>;
  clear: () => void;
}

let loadPromise: Promise<void> | null = null;
let epoch = 0;
const pending = new Set<string>();
const touchedDuringLoad = new Map<string, boolean>();

async function fetchAllIds(): Promise<Set<string>> {
  const ids = new Set<string>();
  let page = 1;
  let pages = 1;
  do {
    const res = await listBookmarks({
      type: "HABIT_TEMPLATE",
      page,
      size: PAGE_SIZE,
    });
    res.items.forEach((item) => ids.add(item.target_id));
    pages = res.pages;
    page += 1;
  } while (page <= pages);
  return ids;
}

export const useTemplateBookmarksStore = create<TemplateBookmarksState>(
  (set, get) => ({
    ids: new Set(),
    loaded: false,

    load: async () => {
      if (get().loaded) return;
      if (!loadPromise) {
        const current = epoch;
        touchedDuringLoad.clear();
        pending.forEach((id) => touchedDuringLoad.set(id, get().ids.has(id)));
        loadPromise = fetchAllIds()
          .then((ids) => {
            if (current !== epoch) return;
            touchedDuringLoad.forEach((saved, id) => {
              if (saved) ids.add(id);
              else ids.delete(id);
            });
            touchedDuringLoad.clear();
            set({ ids, loaded: true });
          })
          .catch(() => undefined)
          .finally(() => {
            loadPromise = null;
          });
      }
      await loadPromise;
    },

    toggle: async (templateId) => {
      if (pending.has(templateId)) return;
      pending.add(templateId);
      const wasSaved = get().ids.has(templateId);
      const startEpoch = epoch;
      const apply = (saved: boolean) => {
        if (loadPromise) touchedDuringLoad.set(templateId, saved);
        set((state) => {
          const ids = new Set(state.ids);
          if (saved) ids.add(templateId);
          else ids.delete(templateId);
          return { ids };
        });
      };
      apply(!wasSaved);
      try {
        if (wasSaved) await removeBookmark("HABIT_TEMPLATE", templateId);
        else await addBookmark("HABIT_TEMPLATE", templateId);
      } catch (err: unknown) {
        if (startEpoch !== epoch) return;
        apply(wasSaved);
        useToastStore
          .getState()
          .push({ text: getApiError(err, "Could not update bookmark") });
      } finally {
        if (startEpoch === epoch) pending.delete(templateId);
      }
    },

    clear: () => {
      epoch++;
      loadPromise = null;
      pending.clear();
      touchedDuringLoad.clear();
      set({ ids: new Set(), loaded: false });
    },
  }),
);

registerUserScopedReset(() => useTemplateBookmarksStore.getState().clear());
