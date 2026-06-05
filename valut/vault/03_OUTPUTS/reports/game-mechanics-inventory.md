---
title: "Oyun Mekanikleri Veri Envanteri"
tags: [report, output]
created: 2026-06-04
updated: 2026-06-04
---

# Oyun Mekanikleri Veri Envanteri

NEON AGRICORP projesinde hardcoded verilerin (crops, districts, research) `src/constants/` altına taşınması işlemi tamamlandı.

## Yapılan İyileştirmeler

1. **Crop Data Envanteri**: `src/constants/cropsData.ts`
   - Tüm bitki tanımları `BASIC_CROPS` ve `TIER4_CROPS` olarak ayrıldı.
   - `getAvailableCrops` fonksiyonu ile `tier4Unlocked` değişkenine göre dinamik yükleme sağlanır.
   - Tip güvenliği için `CropDefinition` arayüzü eklendi.

2. **District Data Envanteri**: `src/constants/districtsData.ts`
   - Bölge isimleri (`REGION_NAMES`), grid isimleri (`GRID_NAMES`) ve bölge özellikleri (`ALL_DISTRICTS`) tek bir yerden yönetiliyor.
   - `FarmSystem.tsx` içindeki hardcoded `REGION_UNLOCK_COST` gibi tekrar eden yapılar `ALL_DISTRICTS` nesnesinden `Object.fromEntries` ile dinamik türetiliyor.

3. **Research Data Envanteri**: `src/constants/researchData.json`
   - Araştırma tanımları JSON formatına çekildi.
   - `src/constants/researchData.ts` bu JSON'u tüketerek statik tiplere dönüştürüyor.

## Etki Analizi

- **Performans**: Hardcoded verilerin bileşen içerisinde yeniden tanımlanması (Örn: `availableCrops` state initialization) yerine `useMemo` ile constants modüllerinden yüklenmesi sayesinde re-render sırasında veri nesnelerinin yeniden oluşturulması engellendi.
- **Bakım**: Yeni bir ürün veya bölge eklemek için artık `src/FarmSystem.tsx` veya `src/DistrictSystem.tsx` dosyalarına dokunmak gerekmiyor.
- **Güvenlik/Denge**: Verilerin tek bir noktadan yönetilmesi, dengesizliklerin (hiperenflasyon, yanlış maliyetlendirme) daha kolay denetlenmesini sağlar.

## İleriye Dönük Öneriler

- Tüm üretim zinciri verileri (`FactorySystem.tsx` içindeki `PRODUCTION_CHAINS`) de bu formatla `constants/productionData.ts` altına taşınmalı.
- Araştırma süresi formülü `baseCost / 250` gibi sihirli sayılar içeriyor, bunlar da bir konfigürasyon nesnesine taşınmalı.
