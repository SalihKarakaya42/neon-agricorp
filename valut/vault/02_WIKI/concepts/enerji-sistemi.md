---
title: "Enerji Sistemi"
tags: [concept, active, resource-management]
created: 2026-05-26
updated: 2026-05-24
sources: [[01_RAW/domains/neon-agricorp/EnergySystem.tsx]], [[01_RAW/domains/neon-agricorp/GameLoop.tsx]]
status: active
---

# Enerji Sistemi

NEON AGRICORP'ta enerji, tüm üretim faaliyetleri için kritik kaynaktır. Enerji seviyesi `GameLoop.tsx`'te merkezi olarak her saniye güncellenir.

## Mekanik

- **Net üretim**: `baseEnergyProduction - totalConsumption`
- **Tick**: Her saniye `setInterval` ile güncellenir, `GameLoop.tsx`'te yönetilir
- **Sınır**: `[0, maxEnergyCapacity]` aralığında kalır
- **Kritik seviye**: Enerji maksimumun %10'unun altındaysa (`isEnergyCritical`), fabrika üretimi durur

## UI Göstergesi

`EnergySystem.tsx` bileşeni tek bir panel olarak görünür:

```
┌──────────────────────────────╡ ⚡ ┆
│ ENERGY                  +2.1/s │
│ 1,234 / 5,000                  │
│ ██████████░░░░░░░░░░░░░░░░░░  │
└────────────────────────────────┘
```

- **Sarı ikon**: Normal durum
- **Kırmızı pulse**: %10'un altında (kritik)
- **Net rate**: Pozitifse yeşil, negatifse kırmızı
- **Progress bar**: Sarı-turuncu gradient

## 4 Seviye Davranışı

Enerji seviyesi oyun mekaniklerini doğrudan etkiler. Her seviye farklı çarpanlar uygular.

### Seviye 1: İYİ (75%+) 🟢

- **Durum**: `currentEnergy / maxEnergy ≥ 0.75`
- **Tarım büyüme çarpanı**: **×1.0** (normal)
- **Davranış**: Tüm sistemler optimal kapasitede çalışır
- **Fabrika**: Normal hız
- **Araştırma**: Etkilenmez

### Seviye 2: ORTA (50-75%) 🟡

- **Durum**: `0.50 ≤ currentEnergy / maxEnergy < 0.75`
- **Tarım büyüme çarpanı**: **×1.25** (yavaşlama başlangıcı)
- **Davranış**: Hafif yavaşlama başlar
- **Fabrika**: %25 daha yavaş
- **Araştırma**: Etkilenmez

### Seviye 3: KÖTÜ (25-50%) 🟠

- **Durum**: `0.25 ≤ currentEnergy / maxEnergy < 0.50`
- **Tarım büyüme çarpanı**: **×1.5** (ciddi yavaşlama)
- **Davranış**: Ciddi verimsizlik
- **Fabrika**: %50 daha yavaş
- **Araştırma**: Etkilenmez

### Seviye 4: KRİTİK (<25%) 🔴

- **Durum**: `currentEnergy < maxEnergy × 0.1`
- **Tarım büyüme çarpanı**: **×2.0** (çok ciddi yavaşlama)
- **Davranış**: Acil durum
- **Fabrika**: Durdurulabilir
- **Araştırma**: Etkilenmez
- **UI**: Pulse animasyonu, kırmızı uyarı
- **Flag**: `isEnergyCritical = true`

## Enerji Tüketen Sistemler

| Sistem | Tüketim |
|--------|---------|
| Çiftlik (ekili pod'lar) | `farmEnergyDraw` — her pod ektiği ürünün enerji/s değeri kadar çeker |
| Fabrika (aktif üretim) | `factoryEnergyDraw` — her zincirin `baseEnergyDraw` değeri kadar çeker |
| Etkinlikler | `eventEnergyDraw` — etkinlik bazlı |

## Tarım Büyüme Formülü

Enerji seviyesi tarım büyüme süresini etkiler:

```
Büyüme Süresi = baseGrowthTime / (
  cropGrowthModifier × 
  (1 / energyLevelMultiplier) ×  ← Enerji seviyesi
  radiationModifier ×             ← Radyasyon etkisi
  fertilizerModifier              ← Gübre etkisi
)
```

**Örnek:**
- Base: 60s, Modifier: 1.0, Radyasyon: 1.2, Gübre: 1.0
- Seviye 1: `60 / (1.0 × 1.0 × 1.2 × 1.0)` = 50s
- Seviye 2: `60 / (1.0 × 1.25 × 1.2 × 1.0)` = 40s
- Seviye 3: `60 / (1.0 × 1.5 × 1.2 × 1.0)` = 33s
- Seviye 4: `60 / (1.0 × 2.0 × 1.2 × 1.0)` = 25s

## Güçlendirmeler (Araştırma)

| Araştırma | Etki |
|-----------|------|
| Temel Reaktör Çekirdeği I | Üretim +5 |
| Kondansatör Bankası V1 | Maksimum kapasite +500 |
| Jeotermal Kullanım | Üretim +10 |

## Optimizasyon İpuçları

1. **Seviye 1'de kalma**: Maksimum verimlilik
2. **Seviye 2'den kaçın**: Verimsiz geçiş bölgesi
3. **Seviye 3'te**: Yeni ürün ekilemez, mevcut ürünleri hasat et
4. **Seviye 4'ten çık**: Acil olarak tüketimi azalt veya üretimi artır
5. **Radyasyon + Seviye 4**: Çok tehlikeli kombinasyon, gübre kullan

## İlgili Bağlantılar

- [[02_WIKI/concepts/su-sistemi|Su Sistemi]] — Paralel kaynak yönetimi
- [[02_WIKI/concepts/ciftlik-urunleri|Çiftlik Ürünleri]] — Enerji tüketen sistem
- [[02_WIKI/concepts/fabrika-uretim-zincirleri|Fabrika Üretim Zincirleri]] — Enerji tüketen sistem
- [[02_WIKI/concepts/arastirma-sistemi|Araştırma Sistemi]] — Enerji güçlendirme kaynağı
- [[02_WIKI/concepts/bolge-sistemi|Bölge Sistemi]] — Radyasyon etkisi

## Kaynak

- [[01_RAW/domains/neon-agricorp/EnergySystem.tsx]]
- [[01_RAW/domains/neon-agricorp/GameLoop.tsx]]