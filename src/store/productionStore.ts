import { create } from 'zustand';
import {
  INITIAL_PUMP_POWER,
  INITIAL_PRODUCTION,
  INITIAL_CROP_GROWTH_MODIFIER,
  INITIAL_WATER_EFFICIENCY,
  INITIAL_WATER_CAPACITY,
  INITIAL_CAPACITY,
} from '../constants/gameConfig';

export type StatBoostKey =
  | 'farmCropGrowthSpeed'
  | 'waterEfficiency'
  | 'maxEnergyCapacity'
  | 'unlockedT3Factories'
  | 'unlockedPrestige'
  | 'podCapacity'
  | 'maxWaterCapacity'
  | 'tier4CropUnlock'
  | 'pumpPower'
  | 'baseEnergyProduction'
  | 'tier3CropUnlock'
  | 'researchSpeed'
  | 'rareDropChance'
  | 'blackMarketAccess'
  | 'gridCapacity';

interface ProductionState {
  // Tunable parameters
  pumpPower: number;
  baseEnergyProduction: number;
  cropGrowthModifier: number;
  waterEfficiency: number;
  maxWaterCapacity: number;
  maxEnergyCapacity: number;

  // Tier / unlocks
  unlockedT3Factories: number;
  tier4Unlocked: number;
  tier3Unlocked: number;
  unlockedPrestige: number;

  // Soft stats (kept in state, used for future extensions)
  researchSpeed: number;
  rareDropChance: number;
  blackMarketAccess: number;

  // Direct setters
  setPumpPower: (n: number) => void;
  setBaseEnergyProduction: (n: number) => void;
  setCropGrowthModifier: (n: number) => void;
  setWaterEfficiency: (n: number) => void;
  setMaxWaterCapacity: (n: number) => void;
  setMaxEnergyCapacity: (n: number) => void;
  setUnlockedT3Factories: (n: number) => void;
  setTier4Unlocked: (n: number) => void;
  setTier3Unlocked: (n: number) => void;
  setUnlockedPrestige: (n: number) => void;
  setResearchSpeed: (n: number) => void;
  setRareDropChance: (n: number) => void;
  setBlackMarketAccess: (n: number) => void;

  // Boost (used by research & prestige)
  applyStatBoost: (statName: StatBoostKey, value: number) => void;

  // Hydrate / reset
  hydrate: (s: Partial<Omit<ProductionState, 'applyStatBoost' | 'hydrate' | 'reset' | 'setPumpPower' | 'setBaseEnergyProduction' | 'setCropGrowthModifier' | 'setWaterEfficiency' | 'setMaxWaterCapacity' | 'setMaxEnergyCapacity' | 'setUnlockedT3Factories' | 'setTier4Unlocked' | 'setTier3Unlocked' | 'setUnlockedPrestige' | 'setResearchSpeed' | 'setRareDropChance' | 'setBlackMarketAccess'>>) => void;
  resetProgression: () => void; // keep max capacities & prestige tier
  resetFull: () => void;       // hard reset
}

const INITIAL_RESEARCH_SPEED = 1.0;

export const useProductionStore = create<ProductionState>((set) => ({
  pumpPower: INITIAL_PUMP_POWER,
  baseEnergyProduction: INITIAL_PRODUCTION,
  cropGrowthModifier: INITIAL_CROP_GROWTH_MODIFIER,
  waterEfficiency: INITIAL_WATER_EFFICIENCY,
  maxWaterCapacity: INITIAL_WATER_CAPACITY,
  maxEnergyCapacity: INITIAL_CAPACITY,

  unlockedT3Factories: 0,
  tier4Unlocked: 0,
  tier3Unlocked: 0,
  unlockedPrestige: 0,

  researchSpeed: INITIAL_RESEARCH_SPEED,
  rareDropChance: 0,
  blackMarketAccess: 0,

  setPumpPower: (n) => set({ pumpPower: n }),
  setBaseEnergyProduction: (n) => set({ baseEnergyProduction: n }),
  setCropGrowthModifier: (n) => set({ cropGrowthModifier: n }),
  setWaterEfficiency: (n) => set({ waterEfficiency: n }),
  setMaxWaterCapacity: (n) => set({ maxWaterCapacity: n }),
  setMaxEnergyCapacity: (n) => set({ maxEnergyCapacity: n }),
  setUnlockedT3Factories: (n) => set({ unlockedT3Factories: n }),
  setTier4Unlocked: (n) => set({ tier4Unlocked: n }),
  setTier3Unlocked: (n) => set({ tier3Unlocked: n }),
  setUnlockedPrestige: (n) => set({ unlockedPrestige: n }),
  setResearchSpeed: (n) => set({ researchSpeed: n }),
  setRareDropChance: (n) => set({ rareDropChance: n }),
  setBlackMarketAccess: (n) => set({ blackMarketAccess: n }),

  applyStatBoost: (statName, value) =>
    set((s) => {
      switch (statName) {
        case 'farmCropGrowthSpeed':
          return { cropGrowthModifier: s.cropGrowthModifier + value };
        case 'waterEfficiency':
          return { waterEfficiency: s.waterEfficiency + value };
        case 'maxEnergyCapacity':
          return { maxEnergyCapacity: s.maxEnergyCapacity + value };
        case 'unlockedT3Factories':
          return { unlockedT3Factories: s.unlockedT3Factories + value };
        case 'unlockedPrestige':
          return { unlockedPrestige: s.unlockedPrestige + value };
        case 'podCapacity':
          // podCapacity is owned by district store; we don't mutate here
          return {};
        case 'maxWaterCapacity':
          return { maxWaterCapacity: s.maxWaterCapacity + value };
        case 'tier4CropUnlock':
          return { tier4Unlocked: s.tier4Unlocked + value };
        case 'pumpPower':
          return { pumpPower: s.pumpPower + value };
        case 'baseEnergyProduction':
          return { baseEnergyProduction: s.baseEnergyProduction + value };
        case 'tier3CropUnlock':
          return { tier3Unlocked: s.tier3Unlocked + value };
        case 'researchSpeed':
          return { researchSpeed: s.researchSpeed + value };
        case 'rareDropChance':
          return { rareDropChance: s.rareDropChance + value };
        case 'blackMarketAccess':
          return { blackMarketAccess: s.blackMarketAccess + value };
        case 'gridCapacity':
          // DistrictStore tarafından yönetildiği için burada logluyoruz veya
          // gerekiyorsa DistrictStore'a bir set metodu bağlayabiliriz.
          console.log("Grid capacity updated by research:", value);
          return {};
        default:
          console.warn(`Unknown stat boost: ${statName}`);
          return {};
      }
    }),

  hydrate: (s) =>
    set((prev) => ({
      pumpPower: s.pumpPower ?? prev.pumpPower,
      baseEnergyProduction: s.baseEnergyProduction ?? prev.baseEnergyProduction,
      cropGrowthModifier: s.cropGrowthModifier ?? prev.cropGrowthModifier,
      waterEfficiency: s.waterEfficiency ?? prev.waterEfficiency,
      maxWaterCapacity: s.maxWaterCapacity ?? prev.maxWaterCapacity,
      maxEnergyCapacity: s.maxEnergyCapacity ?? prev.maxEnergyCapacity,
      unlockedT3Factories: s.unlockedT3Factories ?? prev.unlockedT3Factories,
      tier4Unlocked: s.tier4Unlocked ?? prev.tier4Unlocked,
      tier3Unlocked: s.tier3Unlocked ?? prev.tier3Unlocked,
      unlockedPrestige: s.unlockedPrestige ?? prev.unlockedPrestige,
      researchSpeed: s.researchSpeed ?? prev.researchSpeed,
      rareDropChance: s.rareDropChance ?? prev.rareDropChance,
      blackMarketAccess: s.blackMarketAccess ?? prev.blackMarketAccess,
    })),

  resetProgression: () =>
    set({
      unlockedT3Factories: 0,
      tier4Unlocked: 0,
      tier3Unlocked: 0,
      cropGrowthModifier: INITIAL_CROP_GROWTH_MODIFIER,
      waterEfficiency: INITIAL_WATER_EFFICIENCY,
      pumpPower: INITIAL_PUMP_POWER,
      baseEnergyProduction: INITIAL_PRODUCTION,
      maxWaterCapacity: INITIAL_WATER_CAPACITY,
      maxEnergyCapacity: INITIAL_CAPACITY,
      researchSpeed: INITIAL_RESEARCH_SPEED,
      rareDropChance: 0,
      blackMarketAccess: 0,
    }),

  resetFull: () =>
    set({
      pumpPower: INITIAL_PUMP_POWER,
      baseEnergyProduction: INITIAL_PRODUCTION,
      cropGrowthModifier: INITIAL_CROP_GROWTH_MODIFIER,
      waterEfficiency: INITIAL_WATER_EFFICIENCY,
      maxWaterCapacity: INITIAL_WATER_CAPACITY,
      maxEnergyCapacity: INITIAL_CAPACITY,
      unlockedT3Factories: 0,
      tier4Unlocked: 0,
      tier3Unlocked: 0,
      unlockedPrestige: 0,
      researchSpeed: INITIAL_RESEARCH_SPEED,
      rareDropChance: 0,
      blackMarketAccess: 0,
    }),
}));
