import { create } from 'zustand';

export type Inventory = Record<string, number>;

interface InventoryState {
  inventory: Inventory;

  // Setters
  setInventory: (inv: Inventory) => void;

  // Operations
  addItem: (resource: string, amount: number) => void;
  removeItem: (resource: string, amount: number) => void;
  addItems: (resources: string[], amountEach?: number) => void; // harvest
  sellItem: (resource: string, amount: number) => number; // returns removed quantity (drops to 0)
  applyInventoryMultiplier: (multiplier: number) => void; // event damage
  clear: () => void;

  // Queries
  getCount: (resource: string) => number;
  hasAtLeast: (resource: string, amount: number) => boolean;
  removeIfAvailable: (resource: string, amount: number) => boolean;

  // Hydrate
  hydrate: (s: { inventory?: Inventory }) => void;
}

export const useInventoryStore = create<InventoryState>((set, get) => ({
  inventory: {},

  setInventory: (inv) => set({ inventory: { ...inv } }),

  addItem: (resource, amount) =>
    set((s) => {
      const next = { ...s.inventory };
      next[resource] = (next[resource] ?? 0) + amount;
      if (next[resource] <= 0) delete next[resource];
      return { inventory: next };
    }),

  removeItem: (resource, amount) =>
    set((s) => {
      const current = s.inventory[resource] ?? 0;
      const next = { ...s.inventory };
      next[resource] = Math.max(0, current - amount);
      if (next[resource] <= 0) delete next[resource];
      return { inventory: next };
    }),

  addItems: (resources, amountEach = 1) =>
    set((s) => {
      const next = { ...s.inventory };
      for (const r of resources) {
        next[r] = (next[r] ?? 0) + amountEach;
      }
      return { inventory: next };
    }),

  sellItem: (resource, amount) => {
    const inv = get().inventory;
    const current = inv[resource] ?? 0;
    const removed = Math.min(current, amount);
    if (removed <= 0) return 0;
    set((s) => {
      const next = { ...s.inventory };
      next[resource] = Math.max(0, current - removed);
      if (next[resource] <= 0) delete next[resource];
      return { inventory: next };
    });
    return removed;
  },

  applyInventoryMultiplier: (multiplier) =>
    set((s) => {
      const next: Inventory = {};
      for (const [key, value] of Object.entries(s.inventory)) {
        const updated = Math.max(0, Math.round(value * (1 + multiplier)));
        if (updated > 0) next[key] = updated;
      }
      return { inventory: next };
    }),

  clear: () => set({ inventory: {} }),

  getCount: (resource) => get().inventory[resource] ?? 0,
  hasAtLeast: (resource, amount) => (get().inventory[resource] ?? 0) >= amount,

  removeIfAvailable: (resource, amount) => {
    if (!get().hasAtLeast(resource, amount)) return false;
    get().removeItem(resource, amount);
    return true;
  },

  hydrate: (s) =>
    set((prev) => ({ inventory: s.inventory ?? prev.inventory })),
}));
