---
title: "Bölge Sistemi"
tags: [concept, active]
created: 2026-05-24
updated: 2026-06-04
sources: [[01_RAW/domains/neon-agricorp/FarmSystem.tsx]], [[01_RAW/domains/neon-agricorp/src/constants/districtsData.ts]]
status: active
---

# Bölge Sistemi

NEON AGRICORP'ta çiftlik ekim alanları **bölge** olarak adlandırılır. Her bölgenin **4 gridi** vardır ve her grid **4 ürün** kapasitesine sahiptir (toplam 16 ekim/bölge).

## Bölgeler

| ID | Bölge Adı | Bonus | Bonus Stat | Bonus Değer | Kilit Açma Maliyeti | Başlangıç |
|----|-----------|-------|------------|-------------|---------------------|----------|
| humid-cave | **Nemli Mağara** | +Su Verimi | `waterEfficiency` | +0.2 | — | ✓ Açık |
| reactor-zone | **Reaktör Bölgesi** | +Enerji Üretimi | `baseEnergyProduction` | +5 | 4.000 kredi | Kapalı |
| abandoned-lab | **Terk Edilmiş Lab** | +Araştırma Hızı | `researchSpeed` | +0.15 | 8.000 kredi | Kapalı |
| toxic-layer | **Toksik Katman** | Nadir Mutasyon | `rareDropChance` | +0.1 | 15.000 kredi | Kapalı |
| megacorp-ruins | **MegaCorp Kalıntıları** | Yüksek Risk/Ödül | `blackMarketAccess` | 1 | 30.000 kredi | Kapalı |

**Toplam:** 5 bölge × 4 grid/bölge = 20 grid, 20 grid × 4 kapasite = **80 ekim alanı**

### Nemli Mağara (Başlangıç)

Başlangıç bölgesi. Yeraltı su kaynaklarına yakınlığı sayesinde su verimliliği bonusu sağlar. Oyuncu burada ilk ekimlerini yapar. **4 grid × 4 kapasite = 16 ekim alanı**.

### Reaktör Bölgesi

Eski reaktör tesisine yakın bölge. Artık enerji üretim bonusu verir. Kilit açma maliyeti 4.000 kredi. Açılınca çiftlikte 4 grid daha görünür.

### Terk Edilmiş Lab

Terk edilmiş araştırma laboratuvarı. Araştırma hızını artırır. Kilit açma maliyeti 8.000 kredi.

### Toksik Katman

Yüksek radyasyon seviyeli tehlikeli bölge. Nadir mutasyon şansı sağlar. Kilit açma maliyeti 15.000 kredi.

### MegaCorp Kalıntıları

Eski mega-şirket tesisinin kalıntıları. Yüksek risk/ödül mekanizması. Kilit açma maliyeti 30.000 kredi.

## Mekanik

- Her bölgenin **4 gridi** vardır
- Her grid **4 ürün** kapasitesine sahiptir (araştırmayla artırılabilir)
- Her bölgeye **tek tip** ürün ekilebilir (karışık ekim yok)
- **Kapalı bölgelerin gridleri** çiftlik ekranında görünür ama kilit görseli (🔒) ile overlay'lenmiş olur
- Kilit açılınca overlay kaybolur ve grid aktif hale gelir
- Bölge bonusu kalıcı olarak aktif olur
- Kapalı bölgelere tıklanmaz (disabled state)

## Teknik Notlar

- DB sütunu `pod_capacity` olarak kaldı (geriye uyumluluk)
- LocalSave key'i `podCapacity` olarak kaldı
- Kod içinde `regionId`, `regionCapacity`, `cropsInRegion`, `regionCropType` kullanılır
- `REGION_NAMES` dizisi `FarmSystem.tsx` içinde tanımlı
- `ALL_DISTRICTS` dizisi `DistrictSystem.tsx` içinde tanımlı
- `unlockedDistricts` state'i `GameLoop.tsx`'de yönetilir, başlangıçta `['humid-cave']`

## İlgili Bağlantılar

- [[02_WIKI/concepts/ciftlik-urunleri|Çiftlik Ürünleri]] — Bölgelerde ekilen ürünler
- [[02_WIKI/concepts/arastirma-sistemi|Araştırma Sistemi]] — Bölge kapasitesini artıran araştırmalar
- [[02_WIKI/concepts/enerji-sistemi|Enerji Sistemi]] — Reaktör Bölgesi bonusu
- [[02_WIKI/concepts/su-sistemi|Su Sistemi]] — Nemli Mağara bonusu

## Kaynak

- [[01_RAW/domains/neon-agricorp/FarmSystem.tsx]]
