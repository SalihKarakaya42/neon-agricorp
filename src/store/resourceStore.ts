import { create } from 'zustand';
import {
  INITIAL_WATER,
  INITIAL_ENERGY,
  INITIAL_RADIATION_LEVEL,
} from '../constants/gameConfig';

interface ResourceState {
  // Current stock
  water: number;
  energy: number;
  fertilizer: number;
  radiationLevel: number;

  // Direct setters
  setWater: (w: number) => void;
  setEnergy: (e: number) => void;
  setFertilizer: (f: number) => void;
  setRadiationLevel: (r: number) => void;

  // Adjustments
  addWater: (delta: number, max?: number) => void;
  addEnergy: (delta: number, max?: number) => void;
  addFertilizer: (delta: number) => void;

  // Caps (caller passes them in for clamp)
  clampWater: (max: number) => void;
  clampEnergy: (max: number) => void;

  // Bulk hydrate
  hydrate: (s: Partial<Pick<ResourceState, 'water' | 'energy' | 'fertilizer' | 'radiationLevel'>>) => void;
  reset: () => void;
}

const INITIAL_FERTILIZER = 0;

export const useResourceStore = create<ResourceState>((set) => ({
  water: INITIAL_WATER,
  energy: INITIAL_ENERGY,
  fertilizer: INITIAL_FERTILIZER,
  radiationLevel: INITIAL_RADIATION_LEVEL,

  setWater: (w) => set({ water: Math.max(0, w) }),
  setEnergy: (e) => set({ energy: Math.max(0, e) }),
  setFertilizer: (f) => set({ fertilizer: Math.max(0, f) }),
  setRadiationLevel: (r) =>
    set({ radiationLevel: Math.max(0, Math.min(100, r)) }),

  addWater: (delta, max) =>
    set((s) => {
      const next = s.water + delta;
      const upper = max ?? Infinity;
      return { water: Math.max(0, Math.min(upper, next)) };
    }),

  addEnergy: (delta, max) =>
    set((s) => {
      const next = s.energy + delta;
      const upper = max ?? Infinity;
      return { energy: Math.max(0, Math.min(upper, next)) };
    }),

  addFertilizer: (delta) =>
    set((s) => ({ fertilizer: Math.max(0, s.fertilizer + delta) })),

  clampWater: (max) =>
    set((s) => ({ water: Math.max(0, Math.min(max, s.water)) })),

  clampEnergy: (max) =>
    set((s) => ({ energy: Math.max(0, Math.min(max, s.energy)) })),

  hydrate: (s) =>
    set((prev) => ({
      water: s.water ?? prev.water,
      energy: s.energy ?? prev.energy,
      fertilizer: s.fertilizer ?? prev.fertilizer,
      radiationLevel: s.radiationLevel ?? prev.radiationLevel,
    })),

  reset: () =>
    set({
      water: INITIAL_WATER,
      energy: INITIAL_ENERGY,
      fertilizer: INITIAL_FERTILIZER,
      radiationLevel: INITIAL_RADIATION_LEVEL,
    }),
}));
