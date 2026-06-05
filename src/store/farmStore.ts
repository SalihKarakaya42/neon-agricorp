import { create } from 'zustand';
import { FarmCropSnapshot, FactoryJobSnapshot } from '../saveService';

interface FarmState {
  crops: FarmCropSnapshot[];
  setCrops: (crops: FarmCropSnapshot[]) => void;
  addCrops: (crops: FarmCropSnapshot[]) => void;
  removeCrops: (ids: string[]) => void;
}

export const useFarmStore = create<FarmState>((set) => ({
  crops: [],
  setCrops: (crops) => set((state) => ({
    crops: typeof crops === 'function' ? (crops as any)(state.crops) : (crops || [])
  })),
  addCrops: (newCrops) => {
    console.log("DEBUG STORE: addCrops called with:", newCrops);
    set((s) => ({ crops: [...(s.crops || []), ...newCrops] }));
  },
  removeCrops: (ids) => {
    console.log("DEBUG STORE: removeCrops called for:", ids);
    set((s) => ({ crops: (s.crops || []).filter(c => !ids.includes(c.uniqueId)) }));
  },
}));
