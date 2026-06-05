---
title: "NEON AGRICORP — HexShell Header Tasarımı"
tags: [game-design, ui, header, concept, hexshell]
created: 2026-05-25
updated: 2026-05-25
---

# HexShell — Radial + Terminal Füzyonu

> Tasarım #3 (Compact Terminal) ve #4 (Radial Dashboard) birleşimi.
> Profil, level, kaynaklar, kapasiteler ve üretim hızları tek bir kompakt header'da.

## Genel Yapı (2 satır, ~52px)

```
┌────────────────────────────────────────────┐
│ ┌──┐  SALIH          LVL 5  💲 1,240      │  ← Profil + level + credits
│ │  │  ⬡ 💧 84%  400/500  +2/s             │  ← Su detay
│ │🖼│  ⬡ ⚡ 62%  620/1000  +1/s             │  ← Enerji detay
│ └──┘                                       │
└────────────────────────────────────────────┘
```

Aslında bu 3 satır — biraz fazla. Mobilde daha sıkı olmalı.

Aşağıdaki **final layout** en ideali:

```
┌────────────────────────────────────────────┐
│ → [🖼] SALIH  LV5  💲1,240                  │
│ → ⬡💧 84%  [400/500]  +2/s  │  ⬡⚡ 62%  [620/1000]  +1/s │
└────────────────────────────────────────────┘
```

**Yükseklik:** ~48px (2 satır × 24px)
**Genişlik:** 100%, mobile uyumlu

---

## Bileşen Detayları

### Satır 1 — Profil Künyesi

```
→ [🖼]  SALIH  LVL 5                        💲 1,240
```

Soldan sağa:

| Bileşen | Stil | Açıklama |
|---------|------|----------|
| `→` | `text-[#00f3ff] font-mono text-xs` | Terminal prompt, blink animasyonlu cursor |
| `[🖼]` | 20×20px, circular, border-cyan | Avatar — mevcut SVG avatarlardan (`avatar-1.svg`). Kenarlık `rgba(0,243,255,0.5)` |
| `SALIH` | `font-sans text-sm font-semibold text-white` | Kullanıcı adı (profile.name veya i18n) |
| `LVL 5` | `font-mono text-[10px] text-cyan-400 bg-cyan-400/10 px-1.5 py-0.5 rounded` | Level badge — terminal yeşili yerine cyan, mini chip |
| `💲 1,240` | `font-mono text-xs text-emerald-400 ml-auto` | Credits — sağa yaslı, yeşil renk |

### Satır 2 — Resource Terminal

```
→ ⬡💧 84%  [400/500]  +2/s    │  ⬡⚡ 62%  [620/1000]  +1/s
```

İki radial gauge yan yana, aralarında ince bir ayırıcı (`|`).

#### Sol: Su Gauge

```
⬡ 💧 84%  [400/500]  +2/s
```

- **⬡**: Hex sembolü (Unicode `⬡` veya inline SVG hex). İçi progress'e göre dolu.
  - %0-25: kırmızı (`#ef4444`)
  - %25-50: turuncu (`#f97316`)
  - %50-75: sarı (`#eab308`)
  - %75-100: cyan (`#00f3ff`)
  - Renk geçişleri canlı, terminal HUD'ına uygun
- **💧**: Emoji ikonu
- **84%**: Mono font, kalın, ana değer
- **[400/500]**: Köşeli parantez içinde kapasite, terminal stili. Gri renk (`text-gray-500`)
- **+2/s**: Üretim hızı, yeşil (`text-emerald-400`) — eğer negatifse kırmızı

#### Sağ: Enerji Gauge

```
⬡ ⚡ 62%  [620/1000]  +1/s
```

- **⬡**: Aynı hex, bu sefer amber/sarı tonları
- **⚡**: Emoji
- Aynı format, sadece renkler farklı:
  - %0-25: kırmızı
  - %25-50: turuncu
  - %50-75: sarı (`#eab308`)
  - %75-100: amber (`#ffb800`)

#### Ayraç

```
│
```

İnce, `text-gray-700`, iki gauge arasında 8px boşluk.

---

## Renk Haritası

| Öğe | Normal | İyi (≥75%) | Orta (≥50%) | Düşük (≥25%) | Kritik (<25%) |
|-----|--------|-----------|------------|-------------|--------------|
| Su hex | cyan `#00f3ff` | cyan | sarı | turuncu | kırmızı |
| Enerji hex | amber `#ffb800` | amber | sarı | turuncu | kırmızı |
| Üretim hızı | `#36fd0f` | - | - | - | `#ef4444` (negatifse) |

Arkaplan: `bg-[#0e0e0f]/90 backdrop-blur-xl`
Alt border: `border-b border-[#00f3ff]/10`

---

## Animasyonlar

1. **Terminal prompt (`→`)**: Blink — 1sn aralıklarla opacity 1 ↔ 0.4
2. **Hex ⬡**: Hafif rotate animasyonu (2sn, 0° → 5°, yavaşça) — terminal soğukkanlılığını kırmak için
3. **Üretim hızı**: Değiştiğinde kısa bir scale bounce (örn. +2/s → +3/s çıkınca)
4. **Level badge**: Level atlayınca kısa bir glow flash

---

## Responsive Davranış

### Normal mobil (320-430px genişlik):
İki satır görünür, yukarıdaki gibi.

### Çok dar (< 340px):
Satır 2'de kapasite bilgisi gizlenir, sadece yüzde + üretim hızı kalır:

```
→ ⬡💧84% +2/s  │  ⬡⚡62% +1/s
```

Kapasite, gauge'e hover/focus ile tooltip'te gösterilir (veya kısaltma: `400/500` → `80%` olarak hex içine).

### Tablet/yatay (> 500px):
Üçüncü bir satır eklenebilir — radyasyon seviyesi ve gübre miktarı:

```
→ ⬡💧 84%  [400/500]  +2/s  │  ⬡⚡ 62%  [620/1000]  +1/s
→ ☢️ RAD 12  ⚠️ STABLE       │  🌱 FERT 48
```

---

## Mobil Uyumluluk

| Kriter | Değer |
|--------|-------|
| Touch target | Sadece avatar (tıklanabilir → profil), level badge (tıklanabilir → level screen), credits (tıklanabilir → market). En az 36×36px |
| Yazı boyutları | Satır 1: 13-14px, Satır 2: 11px |
| Yükseklik | ~48px (mevcut header ~52px) — daha kompakt |
| Dokunmatik kaydırma | Header fixed, içerik altında rahatça kayar |

---

## Mevcut Kodla Karşılaştırma

Mevcut header (`GameLoop.tsx:434-448`):
```tsx
<header>
  <div className="flex items-center justify-between p-2">
    <h1>NEON Agricorp <span>v0.1</span></h1>
    <div className="flex items-center gap-2">
      <span>💧 {water}%</span>
      <span>⚡ {energy}%</span>
      <span>💲 {credits}</span>
    </div>
  </div>
</header>
```

Yeni header'ın ihtiyacı olan ek veriler:
- `profileName`, `profileAvatar`, `level`
- `water`, `maxWaterCapacity`, `waterRate`
- `energy`, `maxEnergyCapacity`, `energyRate`
- `credits`

Bunların tamamı `GameLoop`'ta zaten mevcut (`useGameLoop` dönüş değerleri içinde). Sadece `waterRate` ve `energyRate` hesaplanıp state'e eklenmeli.

---

## Özet

| Özellik | Değer |
|---------|-------|
| **Konsept adı** | HexShell |
| **İlham aldığı** | Terminal HUD (#3) + Radial gauges (#4) |
| **Yükseklik** | ~48px (2 satır) |
| **Görsel ağırlık** | Hafif-Orta |
| **Zorluk** | Orta (CSS hex + animasyonlar) |
| **Mobil uyum** | Yüksek (dar ekranda kapasite gizlenir) |
| **İçerik** | Avatar, isim, level, 💧 miktar+kapasite+hız, ⚡ miktar+kapasite+hız, 💲 kredi |
