// Game Configuration — Oyun başlangıç değerleri, temel sabitler
// Bu dosya tüm hardcoded oyun sabitlerini merkezileştirir.
// Dengeleme (balancing) yapılacağı zaman sadece bu dosyayı düzenleyin.
// Kaynak: GameLoop.tsx, FarmSystem.tsx, WaterSystem.tsx, EnergySystem.tsx

/**
 * Oyun başlangıç değerleri
 */
export const INITIAL_WATER = 100;
export const INITIAL_ENERGY = 100;
export const INITIAL_CREDITS = 1000;
export const INITIAL_CAPACITY = 1000;
export const INITIAL_WATER_CAPACITY = 500;
export const INITIAL_PRODUCTION = 15;
export const INITIAL_PUMP_POWER = 10;
export const INITIAL_CROP_GROWTH_MODIFIER = 1.0;
export const INITIAL_WATER_EFFICIENCY = 1.0;
export const INITIAL_RADIATION_LEVEL = 20;

/**
 * Zamanlayıcı sabitleri (milisaniye)
 * Delta-time hesaplaması için temel aralıklar
 */
export const TICK_INTERVAL_MS = 1000;          // Ana oyun tick aralığı
export const SAVE_INTERVAL_MS = 60000;         // Supabase kayıt aralığı
export const EVENT_CHECK_INTERVAL_MS = 1000;   // Event kontrol aralığı
export const RADIATION_DRIFT_INTERVAL_MS = 30000;
export const MARKET_REFRESH_INTERVAL_MS = 5000;

/**
 * Kontrat sistem sabitleri
 */
export const CONTRACT_COOLDOWN_MS = 15 * 60 * 1000; // 15 dakika


/**
 * Su ve enerji seviye eşikleri (yüzde)
 * getLevelInfo() fonksiyonunda kullanılır
 */
export const LEVEL_THRESHOLDS = {
  GOOD: 0.75,
  MEDIUM: 0.50,
  BAD: 0.25,
  CRITICAL: 0.10, // energy < %10 → isEnergyCritical
};

/**
 * Su/enerji dengesi
 */
export const WATER_LEAKAGE_PER_SEC = 2; // pasif su kaybı

/**
 * Radyasyon seviyeleri ve etkileri
 * - Düşük (< 40):  büyüme hızı x1.2 (hafif bonus)
 * - Orta  (40-70): büyüme hızı x0.8
 * - Yüksek (> 70): büyüme hızı x0.5
 */
export const RADIATION_EFFECTS = {
  LOW_THRESHOLD: 40,
  HIGH_THRESHOLD: 70,
  LOW_MULTIPLIER: 1.2,
  MID_MULTIPLIER: 0.8,
  HIGH_MULTIPLIER: 0.5,
  DRIFT_RANGE: 4, // ±2 her 30 saniyede
};

/**
 * Gübre tier sistemi
 * - Tier 1: %10 hızlanma
 * - Tier 2: %20 hızlanma
 * - Tier 3: %35 hızlanma
 * Eski sistem: tek tip 1.01 (%1) → yeni: tier bazlı
 */
export const FERTILIZER_TIERS = {
  1: { speedBoost: 0.10, name: 'Standart Gübre' },
  2: { speedBoost: 0.20, name: 'Gelişmiş Gübre' },
  3: { speedBoost: 0.35, name: 'Sentetik Gübre' },
} as const;
export type FertilizerTier = 1 | 2 | 3;

/**
 * Varsayılan gübre tier'ı (geriye uyumluluk)
 * Eski sistemde tüm gübreler Tier 1 (0.10) gibi davranır
 */
export const DEFAULT_FERTILIZER_TIER: FertilizerTier = 1;

/**
 * Event sistemi — random event aralığı (ms)
 */
export const EVENT_INTERVAL_MIN_MS = 120000;  // 2 dakika
export const EVENT_INTERVAL_MAX_MS = 600000;  // 10 dakika

/**
 * Event tanımları
 * name: olay adı
 * desc: i18n anahtarı (event.desc.XXX)
 * minDuration/maxDuration: saniye cinsinden
 * startCreditPct/startEnergyPct/startWaterPct: anlık etki (negatif kayıp, pozitif kazanç)
 * inventoryPct: envanter kaybı
 * tickEnergyPct/tickWaterPct: saniye başına etki
 *
 * Yeniden dengelenmiş (2026-06-04):
 * - Yararlı eventler hafifçe zayıflatıldı
 * - Zararlı eventler hafifçe güçlendirildi
 * - Süreler geniş tutuldu
 */
export interface EventDef {
  name: string;
  desc: string;
  minDuration: number;
  maxDuration: number;
  startCreditPct: number;
  startEnergyPct: number;
  startWaterPct: number;
  inventoryPct: number;
  tickEnergyPct: number;
  tickWaterPct: number;
  /** beneficial=true ise oyuncuya olumlu etki (yeşil bildirim) */
  beneficial: boolean;
}

export const POSSIBLE_EVENTS: EventDef[] = [
  {
    name: 'Radiation Leak',
    desc: 'event.desc.radiation',
    minDuration: 12, maxDuration: 25,
    startCreditPct: 0, startEnergyPct: 0, startWaterPct: 0,
    inventoryPct: 0, tickEnergyPct: -0.03, tickWaterPct: -0.03,
    beneficial: false,
  },
  {
    name: 'Pipe Burst',
    desc: 'event.desc.pipeburst',
    minDuration: 5, maxDuration: 10,
    startCreditPct: 0, startEnergyPct: 0, startWaterPct: -0.25,
    inventoryPct: 0, tickEnergyPct: 0, tickWaterPct: 0,
    beneficial: false,
  },
  {
    name: 'Hacker Attack',
    desc: 'event.desc.hacker',
    minDuration: 15, maxDuration: 30,
    startCreditPct: -0.15, startEnergyPct: 0, startWaterPct: 0,
    inventoryPct: 0, tickEnergyPct: 0, tickWaterPct: 0,
    beneficial: false,
  },
  {
    name: 'Warehouse Fire',
    desc: 'event.desc.fire',
    minDuration: 8, maxDuration: 15,
    startCreditPct: 0, startEnergyPct: 0, startWaterPct: 0,
    inventoryPct: -0.25, tickEnergyPct: 0, tickWaterPct: 0,
    beneficial: false,
  },
  {
    name: 'Factory Overload',
    desc: 'event.desc.overload',
    minDuration: 10, maxDuration: 20,
    startCreditPct: 0, startEnergyPct: 0, startWaterPct: 0,
    inventoryPct: 0, tickEnergyPct: -0.10, tickWaterPct: 0,
    beneficial: false,
  },
  {
    name: 'Workers Strike',
    desc: 'event.desc.strike',
    minDuration: 15, maxDuration: 30,
    startCreditPct: 0, startEnergyPct: 0, startWaterPct: 0,
    inventoryPct: 0, tickEnergyPct: 0, tickWaterPct: -0.06,
    beneficial: false,
  },
  {
    name: 'Black Market Deal',
    desc: 'event.desc.blackmarket',
    minDuration: 5, maxDuration: 10,
    startCreditPct: 0.10, startEnergyPct: 0, startWaterPct: 0,
    inventoryPct: 0, tickEnergyPct: 0, tickWaterPct: 0,
    beneficial: true,
  },
  {
    name: 'Condensation Surge',
    desc: 'event.desc.condensation',
    minDuration: 10, maxDuration: 20,
    startCreditPct: 0, startEnergyPct: 0, startWaterPct: 0,
    inventoryPct: 0, tickEnergyPct: 0, tickWaterPct: 0.06,
    beneficial: true,
  },
  {
    name: 'Power Surge',
    desc: 'event.desc.powersurge',
    minDuration: 10, maxDuration: 20,
    startCreditPct: 0, startEnergyPct: 0, startWaterPct: 0,
    inventoryPct: 0, tickEnergyPct: 0.06, tickWaterPct: 0,
    beneficial: true,
  },
  {
    name: 'Supply Drop',
    desc: 'event.desc.supplydrop',
    minDuration: 5, maxDuration: 10,
    startCreditPct: 0.08, startEnergyPct: 0, startWaterPct: 0,
    inventoryPct: 0, tickEnergyPct: 0, tickWaterPct: 0,
    beneficial: true,
  },
];

/**
 * Bölge kilit açma maliyetleri
 */
export const REGION_UNLOCK_COST: Record<string, number> = {
  'humid-cave': 2000,
  'reactor-zone': 4000,
  'abandoned-lab': 8000,
  'toxic-layer': 15000,
  'megacorp-ruins': 30000,
};

/**
 * Bölge başlangıç grid kapasitesi
 */
export const DEFAULT_GRID_CAPACITY = 4;
export const INITIAL_REGION_GRID_CAPACITY: Record<string, number> = {
  'humid-cave': 4,
  'reactor-zone': 4,
  'abandoned-lab': 4,
  'toxic-layer': 4,
  'megacorp-ruins': 4,
};

/**
 * LocalStorage anahtarları
 */
export const LS_KEY_GAME_STATE = 'neon_game_state';
export const LS_KEY_FARM_CROPS = 'neon_farm_crops';

/**
 * Bölge tanımları — sıralama ve etiketler için
 */
export interface RegionDefinition {
  id: string;
  label: string;
}

export const REGION_NAMES: RegionDefinition[] = [
  { id: 'humid-cave', label: 'Nemli Mağara' },
  { id: 'reactor-zone', label: 'Reaktör Bölgesi' },
  { id: 'abandoned-lab', label: 'Terk Edilmiş Lab' },
  { id: 'toxic-layer', label: 'Toksik Katman' },
  { id: 'megacorp-ruins', label: 'MegaCorp Kalıntıları' },
];

/**
 * Grid isimleri (her bölge için 4 grid)
 */
export const GRID_NAMES: Record<string, string[]> = {
  'humid-cave': ['Batı Mağarası', 'Doğu Mağarası', 'Kuzey Mağarası', 'Güney Mağarası'],
  'reactor-zone': ['Batı Alanı', 'Doğu Alanı', 'Kuzey Alanı', 'Güney Alanı'],
  'abandoned-lab': ['Batı Alanı', 'Doğu Alanı', 'Kuzey Alanı', 'Güney Alanı'],
  'toxic-layer': ['Batı Alanı', 'Doğu Alanı', 'Kuzey Alanı', 'Güney Alanı'],
  'megacorp-ruins': ['Batı Alanı', 'Doğu Alanı', 'Kuzey Alanı', 'Güney Alanı'],
};
