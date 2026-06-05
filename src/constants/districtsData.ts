// Districts Data — Bölge tanımları, kilit açma maliyetleri ve bonusları
// Bu dosya, DistrictSystem.tsx ve FarmSystem.tsx içindeki hardcoded bölge verilerini taşır.
// Kaynak: [[01_RAW/domains/neon-agricorp/DistrictSystem.tsx]], [[01_RAW/domains/neon-agricorp/FarmSystem.tsx]]
// Wiki: [[02_WIKI/concepts/bolge-sistemi]]

export interface District {
  id: string;
  name: string;
  label: string;          // Türkçe görünen isim (REGION_NAMES'ten)
  bonus: string;          // Bonus açıklaması (Türkçe)
  bonusStat: string;      // Stat anahtarı
  bonusValue: number;
  cost: number;           // Kilit açma kredi maliyeti
}

export const ALL_DISTRICTS: District[] = [
  {
    id: 'humid-cave',
    name: 'Humid Cave',
    label: 'Nemli Mağara',
    bonus: '+Su Verimi',
    bonusStat: 'waterEfficiency',
    bonusValue: 0.2,
    cost: 0, // Başlangıçta açık
  },
  {
    id: 'reactor-zone',
    name: 'Reactor Zone',
    label: 'Reaktör Bölgesi',
    bonus: '+Enerji Üretimi',
    bonusStat: 'baseEnergyProduction',
    bonusValue: 5,
    cost: 4000,
  },
  {
    id: 'abandoned-lab',
    name: 'Abandoned Lab',
    label: 'Terk Edilmiş Lab',
    bonus: '+Araştırma Hızı',
    bonusStat: 'researchSpeed',
    bonusValue: 0.15,
    cost: 8000,
  },
  {
    id: 'toxic-layer',
    name: 'Toxic Layer',
    label: 'Toksik Katman',
    bonus: 'Nadir Mutasyon',
    bonusStat: 'rareDropChance',
    bonusValue: 0.1,
    cost: 15000,
  },
  {
    id: 'megacorp-ruins',
    name: 'MegaCorp Ruins',
    label: 'MegaCorp Kalıntıları',
    bonus: 'Yüksek Risk/Ödül',
    bonusStat: 'blackMarketAccess',
    bonusValue: 1,
    cost: 30000,
  },
];

/**
 * FarmSystem.tsx'te kullanılan bölge adları (Türkçe).
 * Aynı ID'ye sahip District.label ile eşleşir.
 */
export const REGION_NAMES: { id: string; label: string }[] = ALL_DISTRICTS.map(d => ({
  id: d.id,
  label: d.label,
}));

/**
 * Her bölge için 4 grid'in (2×2) yerelleştirilmiş isimleri.
 * Sıralama: 0=sol-üst, 1=sağ-üst, 2=sol-alt, 3=sağ-alt
 */
export const GRID_NAMES: Record<string, string[]> = {
  'humid-cave': ['Batı Mağarası', 'Doğu Mağarası', 'Kuzey Mağarası', 'Güney Mağarası'],
  'reactor-zone': ['Batı Alanı', 'Doğu Alanı', 'Kuzey Alanı', 'Güney Alanı'],
  'abandoned-lab': ['Batı Alanı', 'Doğu Alanı', 'Kuzey Alanı', 'Güney Alanı'],
  'toxic-layer': ['Batı Alanı', 'Doğu Alanı', 'Kuzey Alanı', 'Güney Alanı'],
  'megacorp-ruins': ['Batı Alanı', 'Doğu Alanı', 'Kuzey Alanı', 'Güney Alanı'],
};

export const DEFAULT_GRID_CAPACITY = 4;
export const MAX_GRID_PER_REGION = 4;
