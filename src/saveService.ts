// saveService.ts
//
// Tek bir kaynaktan oyun state'ini Supabase'e yazma/okuma servisi.

import { supabase } from './supabaseClient';

// ----------------------------------------------------------------
// Snapshot şeması
// ----------------------------------------------------------------

export interface FarmCropSnapshot {
  id: string;
  regionId: string;
  gridIndex: number;
  cropId: string;
  plantedAt: number;
  [k: string]: unknown;
}

export interface FactoryJobSnapshot {
  id: string;
  recipeName: string;
  timeStarted: number;
  processingTime: number;
  isReady: boolean;
  [k: string]: unknown;
}

export interface ContractSnapshot {
  active: { id: string; expiresAt: number; requiredItems: Record<string, number> } | null;
  completedCount: number;
  expiresAt: number | null;
}

export interface GameStateSnapshot {
  water: number;
  energy: number;
  credits: number;
  exp: number;
  level: number;
  fertilizer: number;
  radiation_level: number;
  pump_power: number;
  base_energy_production: number;
  crop_growth_modifier: number;
  water_efficiency: number;
  max_water_capacity: number;
  max_energy_capacity: number;
  unlocked_t3_factories: number;
  tier4_unlocked: number;
  unlocked_prestige: number;
  pod_capacity: number;
  inventory: Record<string, number>;
  research_state: { techs: { id: string; level: number; isResearched: boolean }[]; timers: Record<string, number> };
  game_state: {
    unlockedDistricts: string[];
    contractState: ContractSnapshot;
    regionGridCapacity: Record<string, number>;
    farmCrops: FarmCropSnapshot[];
    factoryJobs: FactoryJobSnapshot[];
  };
  state_version: number;
  client_saved_at: string;
}

const PENDING_SAVE_KEY = 'neon_pending_save';
const RETRY_DELAYS_MS = [2_000, 5_000, 15_000];
let retryTimer: ReturnType<typeof setTimeout> | null = null;

/**
 * SaveQueue: Birden fazla save isteğini sıraya koyar ve sırayla işler.
 */
class SaveQueue {
  private queue: { userId: string; snapshot: GameStateSnapshot; resolve: (v: boolean) => void }[] = [];
  private isProcessing = false;

  async enqueue(userId: string, snapshot: GameStateSnapshot): Promise<boolean> {
    return new Promise((resolve) => {
      // Eğer kuyrukta zaten bekleyen bir save varsa ve bu yeni snapshot daha güncelse,
      // eski olanı listeden çıkarabiliriz (opsiyonel optimizasyon).
      // Ancak şimdilik basit bir FIFO kuyruğu kuralım.
      this.queue.push({ userId, snapshot, resolve });
      void this.process();
    });
  }

  private async process() {
    if (this.isProcessing) return;
    this.isProcessing = true;

    while (this.queue.length > 0) {
      const item = this.queue.shift()!;
      try {
        await tryFlushPending(item.userId);
        const ok = await tryWriteWithRetry(item.userId, item.snapshot);

        if (ok) {
          try { localStorage.removeItem(PENDING_SAVE_KEY); } catch {}
          item.resolve(true);
        } else {
          // Başarısız olursa local'e yedekle ve sonra tekrar dene (schedule)
          try { localStorage.setItem(PENDING_SAVE_KEY, JSON.stringify(item.snapshot)); } catch {}
          schedulePendingFlush(item.userId);
          item.resolve(false);
        }
      } catch (err) {
        console.error("SaveQueue process error:", err);
        item.resolve(false);
      }
    }

    this.isProcessing = false;
  }
}

const saveQueueInstance = new SaveQueue();

export async function saveSnapshot(userId: string, snapshot: GameStateSnapshot): Promise<boolean> {
  return saveQueueInstance.enqueue(userId, snapshot);
}

async function tryFlushPending(userId: string): Promise<void> {
  const raw = readPending();
  if (!raw) return;
  const ok = await tryWriteWithRetry(userId, raw);
  if (ok) {
    try { localStorage.removeItem(PENDING_SAVE_KEY); } catch {}
  }
}

function readPending(): GameStateSnapshot | null {
  try {
    const raw = localStorage.getItem(PENDING_SAVE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

async function tryWriteWithRetry(userId: string, snapshot: GameStateSnapshot): Promise<boolean> {
  for (let attempt = 0; attempt <= RETRY_DELAYS_MS.length; attempt++) {
    const ok = await tryWriteOnce(userId, snapshot);
    if (ok) return true;
    if (attempt < RETRY_DELAYS_MS.length) await sleep(RETRY_DELAYS_MS[attempt]);
  }
  return false;
}

async function tryWriteOnce(userId: string, snapshot: GameStateSnapshot): Promise<boolean> {
  // 1. Veritabanından mevcut durumu kontrol et
  const { data: serverData, error: fetchError } = await supabase
    .from('player_data')
    .select('state_version')
    .eq('id', userId)
    .single();

  if (fetchError && fetchError.code !== 'PGRST116') {
    console.error("Save: Failed to fetch server state_version", fetchError);
    return false;
  }

  const serverVersion = serverData ? Number(serverData.state_version) : 0;

  if (snapshot.state_version < serverVersion) {
    console.warn(`Save conflict: Local version (${snapshot.state_version}) is older than server version (${serverVersion}). Aborting write.`);
    return false; // Çakışma var, yazma
  }

  // 2. Yazma işlemi
  const { data, error } = await supabase.rpc('update_player_state', { snapshot });

  if (error) {
    console.error("Save: Failed to update state via RPC", error);
    return false;
  }

  return !!data;
}

function schedulePendingFlush(userId: string): void {
  if (retryTimer) return;
  retryTimer = setTimeout(() => { retryTimer = null; void tryFlushPending(userId); }, 30_000);
}

function sleep(ms: number): Promise<void> { return new Promise(resolve => setTimeout(resolve, ms)); }

export async function loadSnapshot(userId: string, local: GameStateSnapshot | null): Promise<{ snapshot: GameStateSnapshot | null; conflict: string }> {
  let server: GameStateSnapshot | null = null;
  try {
    const { data, error } = await supabase.from('player_data').select('*').eq('id', userId).single();
    if (error && error.code !== 'PGRST116') throw error;
    if (data) server = rowToSnapshot(data);
  } catch (e) {
    return { snapshot: local, conflict: 'none' };
  }
  if (!local || (server && server.state_version > local.state_version)) return { snapshot: server, conflict: 'server-newer' };
  if (server && local.state_version > server.state_version) { void saveSnapshot(userId, local); return { snapshot: local, conflict: 'local-newer' }; }
  return { snapshot: server || local, conflict: 'equal' };
}

function rowToSnapshot(row: Record<string, unknown>): GameStateSnapshot {
  return {
    water: Number(row.water ?? 100),
    energy: Number(row.energy ?? 100),
    credits: Number(row.credits ?? 1000),
    exp: Number(row.exp ?? 0),
    level: Number(row.level ?? 1),
    fertilizer: Number(row.fertilizer_level ?? 0),
    radiation_level: Number(row.radiation_level ?? 20),
    pump_power: Number(row.pump_power ?? 10),
    base_energy_production: Number(row.base_energy_production ?? 15),
    crop_growth_modifier: Number(row.crop_growth_modifier ?? 1),
    water_efficiency: Number(row.water_efficiency ?? 1),
    max_water_capacity: Number(row.max_water_capacity ?? 500),
    max_energy_capacity: Number(row.max_energy_capacity ?? 1000),
    unlocked_t3_factories: Number(row.unlocked_t3_factories ?? 0),
    tier4_unlocked: Number(row.tier4_unlocked ?? 0),
    unlocked_prestige: Number(row.unlocked_prestige ?? 0),
    pod_capacity: Number(row.pod_capacity ?? 16),
    inventory: (row.inventory as Record<string, number>) ?? {},
    research_state: (row.research_state as any) ?? { techs: [], timers: {} },
    game_state: (row.game_state as any) ?? { unlockedDistricts: ['humid-cave'], contractState: { active: null, completedCount: 0, expiresAt: null }, regionGridCapacity: {}, farmCrops: [], factoryJobs: [] },
    state_version: Number(row.state_version ?? 0),
    client_saved_at: (row.client_saved_at as string) ?? new Date(0).toISOString(),
  };
}

export function buildSnapshot(input: Omit<GameStateSnapshot, 'state_version' | 'client_saved_at'> & { state_version?: number }): GameStateSnapshot {
  return { ...input, state_version: (input.state_version ?? 0) + 1, client_saved_at: new Date().toISOString() };
}

export interface LocalSave {
  water: number; energy: number; credits: number; inventory: Record<string, number>;
  pumpPower: number; baseEnergyProduction: number; cropGrowthModifier: number; waterEfficiency: number;
  maxWaterCapacity: number; maxEnergyCapacity: number;
  unlockedT3Factories: number; tier4Unlocked: number; unlockedPrestige: number;
  podCapacity: number; researchState: any; contractState: ContractSnapshot; exp: number; level: number; fertilizer: number; radiationLevel: number;
  unlockedDistricts: string[];
  savedAt: string;
}

export function localToSnapshot(local: LocalSave | null): GameStateSnapshot | null {
  if (!local) return null;
  return {
    water: local.water, energy: local.energy, credits: local.credits, exp: local.exp, level: local.level, fertilizer: local.fertilizer, radiation_level: local.radiationLevel,
    pump_power: local.pumpPower, base_energy_production: local.baseEnergyProduction, crop_growth_modifier: local.cropGrowthModifier, water_efficiency: local.waterEfficiency,
    max_water_capacity: local.maxWaterCapacity, max_energy_capacity: local.maxEnergyCapacity, unlocked_t3_factories: local.unlockedT3Factories, tier4_unlocked: local.tier4Unlocked,
    unlocked_prestige: local.unlockedPrestige, pod_capacity: local.podCapacity, inventory: local.inventory, research_state: local.researchState,
    game_state: { unlockedDistricts: local.unlockedDistricts, contractState: local.contractState, regionGridCapacity: {}, farmCrops: [], factoryJobs: [] },
    state_version: 0, client_saved_at: local.savedAt ?? new Date(0).toISOString(),
  };
}

// ----------------------------------------------------------------
// React state → snapshot
// ----------------------------------------------------------------
//
// GameLoop'taki useState değerleri camelCase tutuluyor (pumpPower vb.).
// Snapshot ise snake_case kolonlar + game_state JSONB istiyor. Bu
// fonksiyon köprü görevi görür. Her save anında çağrılır.

export interface ReactGameState {
  water: number; energy: number; credits: number; inventory: Record<string, number>;
  pumpPower: number; baseEnergyProduction: number; cropGrowthModifier: number; waterEfficiency: number;
  maxWaterCapacity: number; maxEnergyCapacity: number;
  unlockedT3Factories: number; tier4Unlocked: number; unlockedPrestige: number;
  podCapacity: number;
  researchState: any;
  contractState: ContractSnapshot;
  exp: number; level: number; fertilizer: number; radiationLevel: number;
  unlockedDistricts: string[];
  regionGridCapacity: Record<string, number>;
  farmCrops: FarmCropSnapshot[]; // Yeni eklendi
  factoryJobs: FactoryJobSnapshot[]; // Yeni eklendi
}

export function stateToSnapshot(s: ReactGameState): Omit<GameStateSnapshot, 'state_version' | 'client_saved_at'> {
  return {
    water: s.water, energy: s.energy, credits: s.credits, exp: s.exp, level: s.level, fertilizer: s.fertilizer, radiation_level: s.radiationLevel,
    pump_power: s.pumpPower, base_energy_production: s.baseEnergyProduction, crop_growth_modifier: s.cropGrowthModifier, water_efficiency: s.waterEfficiency,
    max_water_capacity: s.maxWaterCapacity, max_energy_capacity: s.maxEnergyCapacity, unlocked_t3_factories: s.unlockedT3Factories, tier4_unlocked: s.tier4Unlocked,
    unlocked_prestige: s.unlockedPrestige, pod_capacity: s.podCapacity, inventory: s.inventory, research_state: s.researchState,
    game_state: {
      unlockedDistricts: s.unlockedDistricts,
      contractState: s.contractState,
      regionGridCapacity: s.regionGridCapacity,
      farmCrops: s.farmCrops, // Doğrudan state'ten al
      factoryJobs: s.factoryJobs, // Doğrudan state'ten al
    },
  };
}
