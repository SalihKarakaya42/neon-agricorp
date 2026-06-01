---
title: Araçtırma Sistemi Analizi
tags: [research, game-mechanics, analysis]
created: 2026-05-24
updated: 2026-05-24
sources: ["src/ResearchSystem.tsx"]
---

# Araçtırma Sistemi Analizi

Bu rapor, NEON AGRICORP oyununun araştırma sistemini analiz eder. Araştırma tanımlarının kredi maliyeti, gerekli kaynaklar, süre ve ödülleri incelenmiştir.

## Araştırma Tablosu

| ID | İsım | Kategori | Kredi Maliyeti | Gerekli Kaynaklar | Süre (saniye) | Ödül (Stat Etkisi) |
|----|------|----------|----------------|-------------------|---------------|-------------------|
| agri-1 | Hydroponic Efficiency I | Agriculture | 500 | 3x Raw Lettuce | 2s | Büyüme Hızı +%10 |
| water-1 | Deep Well Pumping I | Water | 800 | 3x Raw Starch | 3s | Su Üretimi +2 |
| energy-1 | Basic Reactor Core I | Energy | 1000 | 2x Raw Flour Base | 4s | Enerji Üretimi +5 |
| water-2 | Hydroponic Water Mgmt I | Water | 1500 | 5x Raw Paste | 6s | Su Verimliliği +%10 |
| energy-2 | Capacitor Bank V1 | Energy | 2000 | 3x Glow Berry Batch | 8s | Enerji Deposu +500 |
| district-1 | Geothermal Tapping | Energy | 3500 | 3x Flour Pack, 2x Potato Starch | 14s | Enerji Üretimi +10 |
| agri-2 | Laboratory Systems | Agriculture | 4000 | 5x Flour Pack, 3x Nutrient Dough | 16s | Yeni Nesil Ekinler |
| agri-3 | Genişletilmiş Sektörler I | Agriculture | 6000 | 2x Cyber Pizza, 3x Refined Gel | 24s | Poda Ekim Sınırı +4 |
| agri-4 | Genetic Engineering | Agriculture | 20000 | 3x Quantum Core, 2x Crystalized Nutrient | 80s | Genetik Ekinler |
| district-2 | Excavation Protocol I | District | 5000 | 5x Cyber Pizza, 5x Nutrient Dough | 20s | Gelişmiş Fabrikalar |
| prestige-1 | Civilization Blueprint | District | 15000 | 3x Quantum Core, 5x Refined Gel | 60s | Prestij Sistemi |

## Özet

- **Toplam Araştırma Sayısı**: 11
- **Kategori Dağılımı**:
  - Agriculture: 5 araştırma
  - Water: 2 araştırma
  - Energy: 3 araştırma
  - District: 2 araştırma (Geothermal Tapping Energy kategorisinde olduğu için aslında 3 Energy, 2 District)
- **Kredi Maliyeti Aralığı**: 500 - 20,000 kredi
- **Süre Aralığı**: 2 - 80 saniye
- **En Ucuz Araştırma**: Hydroponic Efficiency I (500 kredi, 2s)
- **En Pahalı Araştırma**: Genetic Engineering (20,000 kredi, 80s)

Not: Süre hesaplaması `baseCost / 250` formülüyle yapılır ve yuvarlanır.