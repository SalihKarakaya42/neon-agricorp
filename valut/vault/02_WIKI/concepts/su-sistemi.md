---
title: "Su Sistemi"
tags: [concept, active, resource-management]
created: 2026-05-26
updated: 2026-05-24
sources: [[01_RAW/domains/neon-agricorp/WaterSystem.tsx]], [[01_RAW/domains/neon-agricorp/GameLoop.tsx]]
status: active
---

# Su Sistemi

NEON AGRICORP'ta su, çiftlik ve fabrika üretimi için temel kaynaktır. Su seviyesi `GameLoop.tsx`'te merkezi olarak her saniye güncellenir.

## Mekanik

- **Net üretim**: `(pumpPower × efficiency × waterEfficiency) - leakage - totalConsumption`
  - `pumpPower`: Pompa üretim gücü (başlangıç: 10, araştırmalarla artar)
  - `efficiency`: Baz verimlilik sabiti = 1.0
  - `waterEfficiency`: Araştırma çarpanı
  - `leakage`: Sistem kaçağı = 2/s (sabit)
- **Tick**: Her saniye `setInterval` ile güncellenir, `GameLoop.tsx`'te yönetilir
- **Sınır**: `[0, maxWater]` aralığında kalır

## UI Göstergesi

`WaterSystem.tsx` bileşeni tek bir panel olarak görünür:

```
┌──────────────────────────────╡ 💧 ┆
│ WATER                   +0.5/s │
│ 890 / 2,000                    │
│ ████████░░░░░░░░░░░░░░░░░░░░  │
└────────────────────────────────┘
```

- **Mavi ikon**: Normal durum
- **Kırmızı**: Su 50 birimin altındaysa
- **Net rate**: Pozitifse yeşil, negatifse kırmızı
- **Progress bar**: Mavi-cyan gradient

## 4 Seviye Davranışı

Su seviyesi oyun mekaniklerini doğrudan etkiler. Her seviye farklı çarpanlar uygular.

### Seviye 1: İYİ (75%+) 🟢

- **Durum**: `currentWater / maxWater ≥ 0.75`
- **Tarım büyüme çarpanı**: **×1.0** (normal)
- **Davranış**: Depo dolmaya devam, optimal verimlilik
- **Sızıntı**: 2/s devam
- **Yeni ürün**: Serbestçe ekilebilir

### Seviye 2: ORTA (50-75%) 🟡

- **Durum**: `0.50 ≤ currentWater / maxWater < 0.75`
- **Tarım büyüme çarpanı**: **×1.25** (yavaşlama başlangıcı)
- **Davranış**: Hafif yavaşlama, depo dolma hızı azalır
- **Sızıntı**: 2/s devam
- **Yeni ürün**: Ekilebilir ama verimsiz

### Seviye 3: KÖTÜ (25-50%) 🟠

- **Durum**: `0.25 ≤ currentWater / maxWater < 0.50`
- **Tarım büyüme çarpanı**: **×1.5** (ciddi yavaşlama)
- **Davranış**: Ciddi verimsizlik, depo boşalmaya başlayabilir
- **Sızıntı**: 2/s devam
- **Yeni ürün**: Ekilemez (kaynak yetersiz)

### Seviye 4: KRİTİK (<25%) 🔴

- **Durum**: `currentWater / maxWater < 0.25`
- **Tarım büyüme çarpanı**: **×2.0** (çok ciddi yavaşlama)
- **Davranış**: Acil durum, depo hızla boşalıyor
- **Sızıntı**: 2/s devam
- **Yeni ürün**: Ekilemez
- **UI**: Kırmızı uyarı, progress bar kırmızı
- **Ürünler**: 2× daha yavaş büyür

## Su Tüketen Sistemler

| Sistem | Açıklama |
|--------|----------|
| Çiftlik | Ekili her pod, ürünün su/s değeri kadar tüketir |
| Fabrika | Su girdisi olan zincirler (örn. Besin Hamuru, Kuantum Çekirdek, Kuantum Serumu) |
| Etkinlikler | Etkinlik bazlı su tüketimi |

## Tarım Büyüme Formülü

Su seviyesi tarım büyüme süresini etkiler:

```
Büyüme Süresi = baseGrowthTime / (
  cropGrowthModifier × 
  (1 / waterLevelMultiplier) ×  ← Su seviyesi
  radiationModifier ×            ← Radyasyon etkisi
  fertilizerModifier             ← Gübre etkisi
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
| Derin Kuyu Pompalama I | Pompa üretimi +1/su/sn |
| Hidroponik Su Yönetimi I | Su verimliliği +%10 |

## Radyasyon Etkisi

Radyasyon seviyesi su ve enerji seviyesinden bağımsız olarak tarım büyümesini etkiler:

| Radyasyon | Çarpan | Durum |
|-----------|--------|-------|
| > 70 | ×0.5 | Çok yüksek (kırmızı) |
| 40-70 | ×0.8 | Yüksek (turuncu) |
| < 40 | ×1.2 | Normal/Düşük (yeşil) |

**Kombinasyon Örneği:** Seviye 4 + Radyasyon >70 = `baseGrowthTime / (mod × 2.0 × 0.5)` = **4× yavaş**

## Gübre Etkisi

- **Aktif olduğunda**: Büyüme hızı **×1.3** hızlanır
- **Tüketim**: Her hasat başında 1 gübre tüketilir
- **Seviye 4'te**: Radyasyon ve gübre kombinasyonu kritik

## Optimizasyon İpuçları

1. **Seviye 1'de kalma**: Maksimum verimlilik, depo dolmaya devam
2. **Seviye 2'den kaçın**: Verimsiz geçiş bölgesi
3. **Seviye 3'te**: Yeni ürün ekilemez, mevcut ürünleri hasat et
4. **Seviye 4'ten çık**: Acil olarak tüketimi azalt veya üretimi artır
5. **Radyasyon + Seviye 4**: Çok tehlikeli, gübre kullan
6. **Sızıntı**: 2/s sabit kayıp, net rate'i her zaman pozitif tutmaya çalış

## İlgili Bağlantılar

- [[02_WIKI/concepts/enerji-sistemi|Enerji Sistemi]] — Paralel kaynak yönetimi
- [[02_WIKI/concepts/ciftlik-urunleri|Çiftlik Ürünleri]] — Su tüketen sistem
- [[02_WIKI/concepts/fabrika-uretim-zincirleri|Fabrika Üretim Zincirleri]] — Su tüketen üretimler
- [[02_WIKI/concepts/arastirma-sistemi|Araştırma Sistemi]] — Su güçlendirme kaynağı
- [[02_WIKI/concepts/bolge-sistemi|Bölge Sistemi]] — Radyasyon etkisi

## Kaynak

- [[01_RAW/domains/neon-agricorp/WaterSystem.tsx]]
- [[01_RAW/domains/neon-agricorp/GameLoop.tsx]]