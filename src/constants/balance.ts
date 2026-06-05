// Balance — Oyun dengeleme sabitleri (tunlanabilir oranlar)
// Bu dosya formül katsayılarını, EXP eğrilerini ve pazar parametrelerini içerir.
// gameplay/denge değişiklikleri burada yapılır.

/**
 * Deneyim (EXP) ve seviye sistemi
 * - expForLevel(L) = 80 + L*8 + L^0.65 * 12
 * - maxLevel: 500
 */
export const EXP_BASE = 80;
export const EXP_LINEAR_COEFFICIENT = 8;
export const EXP_POWER_COEFFICIENT = 12;
export const EXP_POWER_EXPONENT = 0.65;
export const MAX_LEVEL = 500;

/** Yardımcı: belirli bir seviye için gereken EXP */
export const expForLevel = (level: number): number => {
  return Math.floor(EXP_BASE + level * EXP_LINEAR_COEFFICIENT + Math.pow(level, EXP_POWER_EXPONENT) * EXP_POWER_COEFFICIENT);
};

/**
 * Hasat EXP kazancı
 * - gainExp(10 * count) — toplu hasat
 * - gainExp(25 * level) — research boost
 * - gainExp(price * 0.1) — market satış
 */
export const HARVEST_EXP_PER_CROP = 10;
export const RESEARCH_BOOST_EXP = 25;
export const MARKET_EXP_PER_CREDIT = 0.1;

/**
 * Araştırma zaman/maliyet formülleri
 * - cost: baseCost * level^1.45
 * - time: baseCost / 250 (saniye)
 */
export const RESEARCH_COST_EXPONENT = 1.45;
export const RESEARCH_TIME_DIVISOR = 250;

/** Yardımcı: araştırma maliyeti hesapla */
export const researchCost = (baseCost: number, level: number): number => {
  return Math.round(baseCost * Math.pow(level, RESEARCH_COST_EXPONENT));
};

/** Yardımcı: araştırma süresi (saniye) */
export const researchTime = (baseCost: number): number => {
  return Math.round(baseCost / RESEARCH_TIME_DIVISOR);
};

/**
 * Market (borsa) volatilite parametreleri
 */
export const MARKET_CONFIG = {
  /** Başlangıç talep aralığı (0.8 - 1.2) */
  INITIAL_DEMAND_MIN: 0.8,
  INITIAL_DEMAND_MAX: 1.2,
  /** Drift katsayısı (ortalama 1.0'a doğru çekim) */
  DRIFT_COEFFICIENT: 0.1,
  /** Rastgele volatilite (0.05 her tick) */
  VOLATILITY: 0.05,
  /** Talep alt/üst sınırı */
  DEMAND_MIN: 0.3,
  DEMAND_MAX: 3.0,
  /** Satış sonrası talep düşüşü */
  SELL_DEMAND_PENALTY: 0.05,
  /** Baz kaynak fiyatları (Tier 1 ham, Tier 2 işlenmiş, Tier 3 sentetik) */
  BASE_PRICES: {
    'Raw Lettuce': 8,
    'Raw Starch': 10,
    'Raw Flour Base': 12,
    'Raw Paste': 20,
    'Glow Berry Batch': 80,
    'Flour Pack': 30,
    'Potato Starch': 25,
    'Nutrient Dough': 50,
    'Cyber Pizza': 100,
    'Refined Gel': 60,
    'Quantum Core': 400,
    'Crystalized Nutrient': 200,
    'Lumina Extract': 150,
    'Nano Spores': 200,
    'Void Essence': 300,
    'Quantum Serum': 500,
    'Nano Coating': 600,
    'Void Crystal': 1000,
  } as Record<string, number>,
  /** Kaynak görsel eşlemesi */
  RESOURCE_IMAGES: {
    'Raw Lettuce': '/images/hydro-lettuce.png',
    'Raw Starch': '/images/rad-potato.png',
    'Raw Flour Base': '/images/synthetic-wheat.png',
    'Raw Paste': '/images/neon-tomato.png',
    'Glow Berry Batch': '/images/glow-berry.png',
    'Lumina Extract': '/images/bio-lumina-fruit.svg',
    'Nano Spores': '/images/nano-orchid.svg',
    'Void Essence': '/images/void-melon.svg',
  } as Record<string, string>,
};

/**
 * Gübre tier seviyeleri ve hız çarpanları
 * gameConfig.ts'teki FERTILIZER_TIERS ile aynı mantık
 */
export const FERTILIZER_SPEED_BOOST: Record<number, number> = {
  1: 0.10,
  2: 0.20,
  3: 0.35,
};

/**
 * Radyasyon etki çarpanları
 * gameConfig.ts'teki RADIATION_EFFECTS ile aynı
 */
export const RADIATION_GROWTH_MOD = (radiation: number): number => {
  if (radiation > 70) return 0.5;
  if (radiation > 40) return 0.8;
  return 1.2;
};
