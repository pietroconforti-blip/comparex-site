import { create } from "zustand";

const KEY = "comparex-shortlist";

type ShortlistState = {
  ids: string[];
  hydrate: () => void;
  add: (id: string) => void;
  remove: (id: string) => void;
  clear: () => void;
};

function read(): string[] {
  if (typeof localStorage === "undefined") return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? "[]") as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === "string").slice(0, 8);
  } catch {
    return [];
  }
}

function write(ids: string[]) {
  localStorage.setItem(KEY, JSON.stringify(ids));
}

export const useShortlist = create<ShortlistState>((set, get) => ({
  ids: [],
  hydrate: () => set({ ids: read() }),
  add: (id) => {
    const ids = get().ids.includes(id) ? get().ids : [...get().ids, id].slice(0, 8);
    write(ids);
    set({ ids });
  },
  remove: (id) => {
    const ids = get().ids.filter((item) => item !== id);
    write(ids);
    set({ ids });
  },
  clear: () => {
    write([]);
    set({ ids: [] });
  },
}));