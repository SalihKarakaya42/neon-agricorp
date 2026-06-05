import { useEffect, useRef } from 'react';
import { usePlayerStore } from '../store/playerStore';
import { useResourceStore } from '../store/resourceStore';
import { useProductionStore } from '../store/productionStore';
import { useDistrictStore } from '../store/districtStore';
import { useInventoryStore } from '../store/inventoryStore';
import { useResearchStore } from '../store/researchStore';
import { useContractStore } from '../store/contractStore';
import { useEventStore } from '../store/eventStore';
import { useFarmStore } from '../store/farmStore';
import { useFactoryStore } from '../store/factoryStore';
import {
  saveSnapshot,
  loadSnapshot,
  buildSnapshot,
  localToSnapshot,
  GameStateSnapshot,
  LocalSave
} from '../saveService';

const LS_KEY = 'neon_game_state';

export const useGamePersistence = (userId: string) => {
  const isInitialized = useRef(false);
  const playerState = usePlayerStore();
  const resourceState = useResourceStore();
  const productionState = useProductionStore();
  const districtState = useDistrictStore();
  const inventoryState = useInventoryStore();
  const researchState = useResearchStore();
  const contractState = useContractStore();

  const loadGameState = async () => {
    if (isInitialized.current) return;
    isInitialized.current = true;
    try {
      const localRaw = localStorage.getItem(LS_KEY);
      const localSave: LocalSave | null = localRaw ? JSON.parse(localRaw) : null;
      const localSnapshot = localToSnapshot(localSave);

      const { snapshot: finalSnapshot } = await loadSnapshot(userId, localSnapshot);

      if (finalSnapshot) {
        playerState.hydrate({ level: finalSnapshot.level, exp: finalSnapshot.exp, credits: finalSnapshot.credits });
        resourceState.hydrate({
          water: finalSnapshot.water,
          energy: finalSnapshot.energy,
          fertilizer: finalSnapshot.fertilizer,
          radiationLevel: finalSnapshot.radiation_level,
        });
        productionState.hydrate({
          pumpPower: finalSnapshot.pump_power,
          baseEnergyProduction: finalSnapshot.base_energy_production,
          cropGrowthModifier: finalSnapshot.crop_growth_modifier,
          waterEfficiency: finalSnapshot.water_efficiency,
          maxWaterCapacity: finalSnapshot.max_water_capacity,
          maxEnergyCapacity: finalSnapshot.max_energy_capacity,
          unlockedT3Factories: finalSnapshot.unlocked_t3_factories,
          tier4Unlocked: finalSnapshot.tier4_unlocked,
          unlockedPrestige: finalSnapshot.unlocked_prestige,
        });
        districtState.hydrate({
          unlockedDistricts: finalSnapshot.game_state.unlockedDistricts,
          regionGridCapacity: finalSnapshot.game_state.regionGridCapacity,
          regionCapacity: finalSnapshot.pod_capacity,
        });
        inventoryState.hydrate({ inventory: finalSnapshot.inventory });
        researchState.hydrate({ researchState: finalSnapshot.research_state });
        contractState.hydrate({ contractState: finalSnapshot.game_state.contractState as any });
        useFarmStore.getState().setCrops(finalSnapshot.game_state.farmCrops);
        useFactoryStore.getState().setJobs(finalSnapshot.game_state.factoryJobs);

        console.log('Game state loaded successfully.');
      }
    } catch (e) {
      isInitialized.current = false;
      console.error('Failed to load game state.', e);
    }
  };

  const saveGameState = async (snapshot: GameStateSnapshot) => {
    await saveSnapshot(userId, snapshot);
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(snapshot));
    } catch (e) {
      console.error('Failed to save to localStorage.', e);
    }
  };

  useEffect(() => {
    loadGameState();
  }, [userId]);

  useEffect(() => {
    const saveInterval = setInterval(() => {
      const player = usePlayerStore.getState();
      const resource = useResourceStore.getState();
      const production = useProductionStore.getState();
      const district = useDistrictStore.getState();
      const inv = useInventoryStore.getState();
      const research = useResearchStore.getState();
      const contract = useContractStore.getState();
      const farm = useFarmStore.getState();
      const factory = useFactoryStore.getState();

      const snapshot = buildSnapshot({
        water: resource.water,
        energy: resource.energy,
        credits: player.credits,
        exp: player.exp,
        level: player.level,
        fertilizer: resource.fertilizer,
        radiation_level: resource.radiationLevel,
        pump_power: production.pumpPower,
        base_energy_production: production.baseEnergyProduction,
        crop_growth_modifier: production.cropGrowthModifier,
        water_efficiency: production.waterEfficiency,
        max_water_capacity: production.maxWaterCapacity,
        max_energy_capacity: production.maxEnergyCapacity,
        unlocked_t3_factories: production.unlockedT3Factories,
        tier4Unlocked: production.tier4Unlocked,
        unlocked_prestige: production.unlockedPrestige,
        pod_capacity: district.regionCapacity,
        inventory: inv.inventory,
        research_state: research.researchState,
        game_state: {
          unlockedDistricts: district.unlockedDistricts,
          contractState: contract.contractState as any,
          regionGridCapacity: district.regionGridCapacity,
          farmCrops: farm.crops,
          factoryJobs: factory.jobs,
        },
      });
      saveGameState(snapshot);
    }, 60000);
    return () => clearInterval(saveInterval);
  }, []);
};

export const resetAllStores = () => {
  usePlayerStore.getState().resetPlayer();
  useResourceStore.getState().reset();
  useProductionStore.getState().resetFull();
  useDistrictStore.getState().reset();
  useInventoryStore.getState().clear();
  useResearchStore.getState().reset();
  useContractStore.getState().reset();
  useEventStore.getState().reset();
};
