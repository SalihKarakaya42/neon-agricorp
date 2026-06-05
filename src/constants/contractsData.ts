export interface Contract {
  id: string;
  name: string;
  description: string;
  requiredItems: Record<string, number>;
  rewardCredits: number;
  rewardExp: number;
  /** Saniye cinsinden limit. expiresAt hesaplamasında kullanılır. */
  timeLimit: number;
  tier: number;
}

export const TIER_CONTRACTS: Record<number, Contract[]> = {
  1: [
    { id: 'contract-t1-1', name: 'Sektör-7 İaşesi', description: 'İşçi blokları için temel kalori paketi.', requiredItems: { 'Raw Lettuce': 15 }, rewardCredits: 800, rewardExp: 80, timeLimit: 300, tier: 1 },
    { id: 'contract-t1-2', name: 'Nişasta Sevkiyatı', description: 'Sentetik et laboratuvarları için ham madde.', requiredItems: { 'Raw Starch': 12 }, rewardCredits: 950, rewardExp: 100, timeLimit: 300, tier: 1 },
    { id: 'contract-t1-3', name: 'Un Rezervi', description: 'Alt katman fırınları için acil un takviyesi.', requiredItems: { 'Raw Flour Base': 20 }, rewardCredits: 1200, rewardExp: 120, timeLimit: 400, tier: 1 },
    { id: 'contract-t1-4', name: 'Biyo-Lümen Hasadı', description: 'Gece vardiyası işçileri için doğal aydınlatma meyvesi.', requiredItems: { 'Glow Berry Batch': 2 }, rewardCredits: 1500, rewardExp: 150, timeLimit: 300, tier: 1 },
    { id: 'contract-t1-5', name: 'Domates Konsantresi', description: 'Sıvı besin üretim hattı desteği.', requiredItems: { 'Raw Paste': 10 }, rewardCredits: 1100, rewardExp: 110, timeLimit: 300, tier: 1 },
  ],
  2: [
    { id: 'contract-t2-1', name: 'Mega-Pizza Zinciri', description: 'Üst katman restoranları için lüks pizza malzemesi.', requiredItems: { 'Cyber Pizza': 5, 'Raw Lettuce': 20 }, rewardCredits: 5500, rewardExp: 400, timeLimit: 600, tier: 2 },
    { id: 'contract-t2-2', name: 'Hamur Enjeksiyonu', description: 'Besin tüpleri için yüksek yoğunluklu hamur.', requiredItems: { 'Nutrient Dough': 10, 'Flour Pack': 5 }, rewardCredits: 4800, rewardExp: 350, timeLimit: 600, tier: 2 },
    { id: 'contract-t2-3', name: 'Kristalize Besin', description: 'Derin uzay madencileri için kompakt rasyon.', requiredItems: { 'Crystalized Nutrient': 8 }, rewardCredits: 6200, rewardExp: 450, timeLimit: 700, tier: 2 },
    { id: 'contract-t2-4', name: 'Rafine Jel Lojistiği', description: 'Sibernetik soğutma ve besleme jeli.', requiredItems: { 'Refined Gel': 12, 'Potato Starch': 10 }, rewardCredits: 7500, rewardExp: 500, timeLimit: 800, tier: 2 },
    { id: 'contract-t2-5', name: 'Biyo-Lümina Ekstraktı', description: 'İlaç sanayii için konsantre özüt.', requiredItems: { 'Lumina Extract': 5 }, rewardCredits: 5800, rewardExp: 400, timeLimit: 600, tier: 2 },
  ],
  3: [
    { id: 'contract-t3-1', name: 'Kuantum Çekirdek Ağı', description: 'Şehir ana bilgisayarı için işlemci yakıtı.', requiredItems: { 'Quantum Core': 5, 'Nano Coating': 2 }, rewardCredits: 25000, rewardExp: 1500, timeLimit: 1200, tier: 3 },
    { id: 'contract-t3-2', name: 'Void Kristal İletimi', description: 'Sıfır-noktası enerji araştırmaları.', requiredItems: { 'Void Crystal': 3, 'Void Essence': 10 }, rewardCredits: 35000, rewardExp: 2000, timeLimit: 1500, tier: 3 },
    { id: 'contract-t3-3', name: 'Nano-Kaplama İhalesi', description: 'Dış çeper kalkanları için zırh bileşeni.', requiredItems: { 'Nano Coating': 8, 'Nano Spores': 15 }, rewardCredits: 28000, rewardExp: 1800, timeLimit: 1200, tier: 3 },
    { id: 'contract-t3-4', name: 'Kuantum Serum Arzı', description: 'Elit koruma birlikleri için genetik stabilizatör.', requiredItems: { 'Quantum Serum': 5, 'Refined Gel': 20 }, rewardCredits: 42000, rewardExp: 2500, timeLimit: 1800, tier: 3 },
    { id: 'contract-t3-5', name: 'Tam Sistem Restorasyonu', description: 'Şehrin tüm gıda ve teknoloji ihtiyacı.', requiredItems: { 'Cyber Pizza': 10, 'Quantum Core': 2, 'Void Crystal': 1, 'Nano Coating': 3 }, rewardCredits: 60000, rewardExp: 5000, timeLimit: 3600, tier: 3 },
  ],
};
