"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { AppData } from "./types";
import { DATA_VERSION, initialData } from "./sample-data";

interface AppStore {
  data: AppData;
  /** Ephemeral UI state, not persisted. */
  ui: { copilot: boolean; menu: boolean; toast: string | null };
  /** Mutate a deep copy of the data and commit it. */
  update: (fn: (d: AppData) => void) => void;
  setUI: (patch: Partial<AppStore["ui"]>) => void;
  toast: (msg: string) => void;
  reset: () => void;
}

let toastTimer: ReturnType<typeof setTimeout> | undefined;

export const useApp = create<AppStore>()(
  persist(
    (set, get) => ({
      data: initialData(),
      ui: { copilot: false, menu: false, toast: null },
      update: (fn) =>
        set((s) => {
          const d = structuredClone(s.data);
          fn(d);
          return { data: d };
        }),
      setUI: (patch) => set((s) => ({ ui: { ...s.ui, ...patch } })),
      toast: (msg) => {
        get().setUI({ toast: msg });
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => get().setUI({ toast: null }), 3200);
      },
      reset: () => set({ data: initialData() }),
    }),
    {
      name: "gutenberg-ai-v2",
      version: DATA_VERSION,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ data: s.data }),
      migrate: () => ({ data: initialData() }) as never,
    },
  ),
);

/** Read the app data. */
export const useData = () => useApp((s) => s.data);
