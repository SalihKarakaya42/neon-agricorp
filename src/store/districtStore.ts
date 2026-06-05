import { create } from 'zustand';

export const REGION_IDS = [
  'humid-cave',
  'reactor-zone',
  'abandoned-lab',
  'toxic-layer',
  'megacorp-ruins',
] as const;

export type RegionId = (typeof REGION_IDS)[number];

export const REQUIRED_RESEARCHES: Record<string, string[]> = {
  'humid-cave': [
    'grid-expansion-humid-cave-1',
    'grid-expansion-humid-cave-2',
    'grid-expansion-humid-cave-3',
    'grid-expansion-humid-cave-4',
    'grid-expansion-humid-cave-5',
  ],
  'reactor-zone': [
    'grid-expansion-reactor-zone-1',
    'grid-expansion-reactor-zone-2',
    'grid-expansion-reactor-zone-3',
    'grid-expansion-reactor-zone-4',
    'grid-expansion-reactor-zone-5',
  ],
  'abandoned-lab': [
    'grid-expansion-abandoned-lab-1',
    'grid-expansion-abandoned-lab-2',
    'grid-expansion-abandoned-lab-3',
    'grid-expansion-abandoned-lab-4',
    'grid-expansion-abandoned-lab-5',
  ],
  'toxic-layer': [
    'grid-expansion-toxic-layer-1',
    'grid-expansion-toxic-layer-2',
    'grid-expansion-toxic-layer-3',
    'grid-expansion-toxic-layer-4',
    'grid-expansion-toxic-layer-5',
  ],
  'megacorp-ruins': [
    'grid-expansion-megacorp-ruins-1',
    'grid-expansion-megacorp-ruins-2',
    'grid-expansion-megacorp-ruins-3',
    'grid-expansion-megacorp-ruins-4',
    'grid-expansion-megacorp-ruins-5',
  ],
};

const DEFAULT_GRID_CAPACITY: Record<string, number> = REGION_IDS.reduce(
  (acc, id) => {
    acc[id] = 4;
    return acc;
  },
  {} as Record<string, number>,
);

interface DistrictState {
  unlockedDistricts: string[];
  regionGridCapacity: Record<string, number>;
  regionCapacity: number; // aka podCapacity

  // Mutations
  unlockDistrict: (districtId: string) => void;
  setRegionGridCapacity: (regionId: string, capacity: number) => void;
  setRegionCapacity: (cap: number) => void;

  // Derived
  isUnlocked: (districtId: string) => boolean;
  getRegionGridCapacity: (regionId: string) => number;

  // Hydrate / reset
  hydrate: (s: {
    unlockedDistricts?: string[];
    regionGridCapacity?: Record<string, number>;
    regionCapacity?: number;
  }) => void;
  reset: () => void;
}

export const useDistrictStore = create<DistrictState>((set, get) => ({
  unlockedDistricts: ['humid-cave'],
  regionGridCapacity: { ...DEFAULT_GRID_CAPACITY },
  regionCapacity: 16,

  unlockDistrict: (districtId) =>
    set((s) =>
      s.unlockedDistricts.includes(districtId)
        ? s
        : { unlockedDistricts: [...s.unlockedDistricts, districtId] },
    ),

  setRegionGridCapacity: (regionId, capacity) =>
    set((s) => ({
      regionGridCapacity: { ...s.regionGridCapacity, [regionId]: capacity },
    })),

  setRegionCapacity: (cap) => set({ regionCapacity: cap }),

  isUnlocked: (districtId) => get().unlockedDistricts.includes(districtId),

  getRegionGridCapacity: (regionId) =>
    get().regionGridCapacity[regionId] ?? 4,

  hydrate: (s) =>
    set((prev) => ({
      unlockedDistricts: [
        'humid-cave',
        ...(s.unlockedDistricts ?? prev.unlockedDistricts).filter((id) => id !== 'humid-cave'),
      ],
      regionGridCapacity: {
        ...DEFAULT_GRID_CAPACITY,
        ...(s.regionGridCapacity ?? {}),
        ...prev.regionGridCapacity,
      },
      regionCapacity: s.regionCapacity ?? prev.regionCapacity,
    })),

  reset: () =>
    set({
      unlockedDistricts: ['humid-cave'],
      regionGridCapacity: { ...DEFAULT_GRID_CAPACITY },
      regionCapacity: 16,
    }),
}));
