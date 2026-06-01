---
title: "Araştırma Sistemi"
tags: [concept, active]
created: 2026-05-24
updated: 2026-05-24
sources: [[01_RAW/domains/neon-agricorp/ResearchSystem.tsx]]
status: active
---

# Araştırma Sistemi

NEON AGRICORP'ta araştırma sayfası, kredi ve ham madde yatırımı yaparak kalıcı güçlendirmeler (stat boost) açılmasını sağlar. Her araştırma seviyelidir, maliyet `baseCost × (level ^ 1.45)` formülü ile artar. Araştırmalar için kredi yanı sıra envanterden belirli girdi kaynakları da tüketilir.

## UI Yapısı

### Aktif Araştırma Paneli (Yeni)

Devam eden araştırmalar listenin en üstünde ayrı bir bölümde (`Aktif Araştırma`) gösterilir:
- **İsim**: `researchNames` anahtarından çevrilir.
- **Kalan Süre**: Sağda saniye cinsinden canlı geri sayım.
- **Progress Bar**: Cyan-mavi degrade, shadow (glow) efektli doluluk çubuğu.

### Teknoloji Ağacı (Grid Kartı)

Teknolojiler 2-kolonlu gridde (`grid grid-cols-2 gap-3`) kart olarak görünür:

```
┌──────────────────────────┐
│ [Marquee] Teknoloji Adı  │
│ ┌────┐ ● Kategori        │
│ │    │ 💰 500            │
│ │icon│ 3× 🥬 2× 📦       │
│ └────┘            ⏱️ 12s │
└──────────────────────────┘
```

**Title (Marquee)** — Kartın üst kısmında sağa doğru kayan (marquee) isim metni. `font-mono text-[11px]`, `researchNames` anahtarından çevrilir.
**Görsel** — Sol: 64×64px ikon (`image` path'inden). Tamamlanınca yeşil check ikonu overlay olarak biner.
**Kategori** — Renkli nokta + isim (Agriculture=cyan, Water=mavi, Energy=sarı, District=eflatun).
**Maliyetler**:
- **Kredi**: `💰 {cost}` (mavi, yeterli değilse kırmızı).
- **Kaynaklar**: Mini kutucuklar içinde `{miktar} {ikon}`. Yeterli stok yoksa miktar kırmızı.
**Süre Rozeti** — Sağ altta sarı ikon + `{süre}s`.

### Modal (Teknoloji Seçildiğinde)

Karta tıklanınca açılan modal:
- **Gereksinimler (Sol)**: Kredi (mevcut miktar ile) ve girdi kaynakları (ikon + ad + ihtiyaç/mevcut).
- **Etki & Süre (Sağ)**: Stat adı + değer (açıklama metni) ve araştırma süresi.
- **Buton**: Yeterli kaynak varsa cyan "ARAŞTIRMAYI BAŞLAT", yoksa gri "KAYNAK YETERSİZ".

## Araştırma Tanımları

| ID | İsim | Kategori | Taban Maliyet | Süre | Girdiler |
|----|------|----------|:------------:|:----:|----------|
| agri-1 | Hidroponik Verimlilik I | Agriculture | 500 | 2s | 3 Ham Marul |
| water-1 | Derin Kuyu Pompası I | Water | 800 | 3s | 3 Ham Nişasta |
| energy-1 | Temel Reaktör Çekirdeği I | Energy | 1000 | 4s | 2 Ham Un Bazı |
| water-2 | Hidroponik Su Yönetimi I | Water | 1500 | 6s | 5 Ham Macun |
| energy-2 | Kapasitör Bankası V1 | Energy | 2000 | 8s | 3 Parlak Meyve Partisi |
| district-1 | Jeotermal Bağlantı | Energy | 3500 | 14s | 3 Un Paketi + 2 Patates Nişastası |
| agri-2 | Laboratuvar Sistemleri | Agriculture | 4000 | 16s | 5 Un Paketi + 3 Besin Hamuru |
| agri-3 | Genişletilmiş Sektörler I | Agriculture | 6000 | 24s | 2 Siber Pizza + 3 Rafine Jel |
| agri-4 | Genetik Mühendisliği | Agriculture | 20000 | 80s | 3 Kuantum Çekirdek + 2 Kristalize Besin |
| district-2 | Kazı Protokolü I | District | 5000 | 20s | 5 Siber Pizza + 5 Besin Hamuru |
| prestige-1 | Medeniyet Taslağı | District | 15000 | 60s | 3 Kuantum Çekirdek + 5 Rafine Jel |

**Süre hesaplaması**: `round(baseCost / 250)` saniye

## Güçlendirmeler (Stat Boost)

| Stat | Etki |
|------|------|
| `farmCropGrowthSpeed` | Büyüme Hızı +%10 |
| `pumpPower` | Su Üretimi +2/su/sn |
| `baseEnergyProduction` | Enerji Üretimi +5 / +10 |
| `waterEfficiency` | Su Verimliliği +%10 |
| `maxEnergyCapacity` | Enerji Deposu +500 |
| `tier3CropUnlock` | Yeni Nesil Ekinleri açar |
| `podCapacity` | Poda Ekim Sınırı +4 |
| `tier4CropUnlock` | Genetik Ekinleri açar |
| `unlockedT3Factories` | Gelişmiş Fabrikaları açar |
| `unlockedPrestige` | Prestij Sistemini açar |

## Teknik Notlar

- Araştırma isimleri `researchNames` anahtarından çevrilir.
- Kaynak isimleri `crops.{resource}` anahtarından çevrilir.
- Kategori isimleri `categories` anahtarından çevrilir.
- Tüm stat açıklamaları `statDescription` fonksiyonu ile dinamik üretilir.

## İlgili Bağlantılar

- [[02_WIKI/concepts/fabrika-uretim-zincirleri|Fabrika Üretim Zincirleri]] — Araştırma girdilerinin işlendiği yer.
- [[02_WIKI/concepts/ciftlik-urunleri|Çiftlik Ürünleri]] — Temel araştırma girdileri.
- [[02_WIKI/concepts/bolge-sistemi|Bölge Sistemi]] — Araştırmalarla kilitleri açılan ve kapasitesi artan alanlar.

## Kaynak

- [[01_RAW/domains/neon-agricorp/ResearchSystem.tsx]]