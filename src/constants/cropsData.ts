// Crops Data — Çiftlik ürünleri ve Tier 4 tier tanımları
// Bu dosya, FarmSystem.tsx içindeki hardcoded "availableCrops" dizisini taşır.
// Yeni bir ürün eklemek için: BASIC_CROPS dizisine ekle veya TIER4_CROPS'i genişlet.
// Kaynak: [[01_RAW/domains/neon-agricorp/FarmSystem.tsx]] (useState initializer)
// Wiki: [[02_WIKI/concepts/ciftlik-urunleri]]

export interface CropDefinition {
  id: string;
  name: string;
  waterRequired: number;
  energyRequired: number;
  baseGrowthTime: number;
  baseEnergyDraw: number;
  waterPerSecond: number;
  outputResource: string;
  image: string;
  /** Tier 1-3 için 'basic', Tier 4 ürünler için 'tier4' */
  tier?: 'basic' | 'tier4';
}

export const BASIC_CROPS: CropDefinition[] = [
  {
    id: 'hydro-lettuce',
    name: 'Hydro Lettuce',
    waterRequired: 10,
    energyRequired: 5,
    baseGrowthTime: 30,
    baseEnergyDraw: 1,
    waterPerSecond: 0.5,
    outputResource: 'Raw Lettuce',
    image: '/images/hydro-lettuce.png',
    tier: 'basic',
  },
  {
    id: 'rad-potato',
    name: 'Rad Potato',
    waterRequired: 15,
    energyRequired: 7,
    baseGrowthTime: 45,
    baseEnergyDraw: 1.5,
    waterPerSecond: 0.6,
    outputResource: 'Raw Starch',
    image: '/images/rad-potato.png',
    tier: 'basic',
  },
  {
    id: 'synthetic-wheat',
    name: 'Synthetic Wheat',
    waterRequired: 12,
    energyRequired: 6,
    baseGrowthTime: 40,
    baseEnergyDraw: 1.2,
    waterPerSecond: 0.55,
    outputResource: 'Raw Flour Base',
    image: '/images/synthetic-wheat.png',
    tier: 'basic',
  },
  {
    id: 'neon-tomato',
    name: 'Neon Tomato',
    waterRequired: 20,
    energyRequired: 10,
    baseGrowthTime: 60,
    baseEnergyDraw: 2.5,
    waterPerSecond: 0.8,
    outputResource: 'Raw Paste',
    image: '/images/neon-tomato.png',
    tier: 'basic',
  },
  {
    id: 'glow-berry',
    name: 'Glow Berry',
    waterRequired: 30,
    energyRequired: 18,
    baseGrowthTime: 120,
    baseEnergyDraw: 4,
    waterPerSecond: 1.1,
    outputResource: 'Glow Berry Batch',
    image: '/images/glow-berry.png',
    tier: 'basic',
  },
];

export const TIER4_CROPS: CropDefinition[] = [
  {
    id: 'bio-lumina-fruit',
    name: 'Bio Lumina Fruit',
    waterRequired: 40,
    energyRequired: 25,
    baseGrowthTime: 200,
    baseEnergyDraw: 6,
    waterPerSecond: 1.5,
    outputResource: 'Lumina Extract',
    image: '/images/bio-lumina-fruit.svg',
    tier: 'tier4',
  },
  {
    id: 'nano-orchid',
    name: 'Nano Orchid',
    waterRequired: 50,
    energyRequired: 30,
    baseGrowthTime: 250,
    baseEnergyDraw: 7,
    waterPerSecond: 1.8,
    outputResource: 'Nano Spores',
    image: '/images/nano-orchid.svg',
    tier: 'tier4',
  },
  {
    id: 'void-melon',
    name: 'Void Melon',
    waterRequired: 60,
    energyRequired: 35,
    baseGrowthTime: 300,
    baseEnergyDraw: 8,
    waterPerSecond: 2.0,
    outputResource: 'Void Essence',
    image: '/images/void-melon.svg',
    tier: 'tier4',
  },
];

/**
 * Tier 4 araştırması açıksa tier4 ürünlerini de dahil eder.
 * FarmSystem.tsx'in orijinal davranışı: tier4Unlocked > 0 ise TIER4_CROPS eklenir.
 */
export function getAvailableCrops(tier4Unlocked: number): CropDefinition[] {
  return tier4Unlocked > 0 ? [...BASIC_CROPS, ...TIER4_CROPS] : BASIC_CROPS;
}
