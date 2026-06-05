---
title: "NEON AGRICORP — 5 Header Tasarımı"
tags: [game-design, ui, header, concepts]
created: 2026-05-25
updated: 2026-05-25
---

# 5 Game Header Tasarımı

> Mevcut header: `GameLoop.tsx:434-448` — sabit üst bar, sol: "NEON Agricorp v0.1", sağ: 💧 ⚡ 💲 inline.

---

## 1. CyberPulse

**Vibe**: Neon canlı, hareketli, enerjik.

```
┌────────────────────────────────────┐
│  █▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀█  │
│  █  NEON AGRICORP      💧 84%  █  │
│  █  v0.1               ⚡ 62%  █  │
│  █                     💲 1,240  █  │
│  ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀  │
│       ◄── animasyonlu neon çizgisi ──►  │
└────────────────────────────────────┘
```

- **Arkaplan**: Koyu gradient (`#0e0e0f` → `#1a0a2e`), alt kenarda cyan/pembe gradient border
- **Animasyon**: Yatay akan neon çizgi (CSS `@keyframes pulse-slide`), header boyunca sağdan sola geçer
- **Yazı**: `Orbitron` font (700 weight) — oyun adı için, JetBrains Mono resource değerleri
- **Resource'lar**: Sağa hizalanmış, her biri kendi rengiyle:
  - 💧 cyan (`#00f3ff`)
  - ⚡ amber (`#ffb800`)
  - 💲 yeşil (`#36fd0f`)
- **Hover**: Resource'lar hover'da hafif scale + glow artar
- **Mobil avantaj**: Tek satır, dikey alan minimum
- **Duygu**: "Oyun çalışıyor, sistem canlı"

---

## 2. HoloGlass

**Vibe**: Şeffaf, holografik, premium, minimal.

```
┌────────────────────────────────────┐
│                                     │
│  ┌──────────────────────────────┐  │
│  │  NEON AGRICORP       v0.1    │  │
│  └──────────────────────────────┘  │
│                                     │
│  ┌──────┐ ┌──────┐ ┌──────────┐   │
│  │ 💧 84│ │ ⚡ 62│ │ 💲 1,240 │   │
│  └──────┘ └──────┘ └──────────┘   │
│                                     │
│  ════════════════════════════════  │
│   (holographic shimmer overlay)    │
└────────────────────────────────────┘
```

- **Arkaplan**: Tam cam efekti — `bg-black/30 backdrop-blur-2xl`, border `rgba(0,243,255,0.15)`
- **Kartlar**: Herbir resource kendi mini glass-card'ında, arkaplanları `rgba(255,255,255,0.03)` + hover'da `0.08`
- **Yazı**: Geist (mevcut font), ince font-weight (300-400)
- **Resource kartları**: Küçük, yuvarlak köşeli, aralarında `gap-1`. Sayılar mono.
- **Hologram efekti**: CSS `@keyframes shimmer` — hafif bir parıltı dalgası header boyunca geçer (çok subtle)
- **Mobil avantaj**: Görsel olarak hafif, içerik nefes alır
- **Duygu**: "Gelecek, temiz, kurumsal"

---

## 3. Compact Terminal

**Vibe**: Askeri/HUD, monospace, yoğun bilgi, minimal footprint.

```
┌────────────────────────────────────┐
│  > NEON-AGRICORP [v0.1]           │
│  > RES: 💧84% ⚡62% 💲1,240 ☢️12 │
│  >───────────────────────────────  │
└────────────────────────────────────┘
```

- **Arkaplan**: Koyu (`#0A0A0B`), ince bir üst border `rgba(0,243,255,0.3)`
- **Yazı**: `JetBrains Mono` tamamen — terminal HUD hissi
- **Yapı**: 2 satır
  1. `> NEON-AGRICORP [v0.1]`
  2. `> RES:` + tüm resource'lar tek satırda
- **`>` prompt**: Cyan renkte yanıp sönen cursor efekti (blink animation)
- **Alt çizgi**: ASCII-style `─` tekrarlayan karakterler, hafif scroll animasyonu
- **Resource'lar**: Kısaltma ön ekleri (`WTR`, `ENR`, `CRD`, `RAD`)
- **Mobil avantaj**: En kompakt seçenek — sadece ~40px yükseklik
- **Duygu**: "Kontrol merkezi, sistem monitörü"

---

## 4. Radial Dashboard

**Vibe**: Gösterge paneli, zengin görsel, oyunsu.

```
┌────────────────────────────────────┐
│  ┌─────┐ ┌─────┐ ┌────────────┐  │
│  │ ⬡  │ │ ⬡  │ │  NEON     │  │
│  │ 84% │ │ 62% │ │  AGRICORP │  │
│  │ 💧  │ │ ⚡  │ │  v0.1     │  │
│  └─────┘ └─────┘ └────────────┘  │
│          ┌─────┐                   │
│          │ 💲  │                   │
│          │1,240│                   │
│          └─────┘                   │
│  ───────────────────────────────  │
└────────────────────────────────────┘
```

- **Arkaplan**: Siyah (`#0e0e0f`), altında SVG grid pattern
- **⬡ hexagon** gösterge: Herbir resource dairesel/hex progress ring içinde
  - SVG circle `stroke-dasharray` ile su/enerji yüzdesi görsel
  - Renkler: Su=cyan, Enerji=amber (`#ffb800`)
  - Sayı ring'in ortasında, emoji ring'in altında
- **Orta**: Oyun adı ortalanmış, belki mini bir logo ASCII
- **Credits**: Ayrı bir kart, düz sayı
- **Mobil avantaj**: Görsel zenginlik, az yer kaplar
- **Duygu**: "Gösterge paneli, stratejik derinlik"

---

## 5. Split Bar (Genişletilebilir)

**Vibe**: İşlevsel, katmanlı, özelleştirilebilir.

```
┌────────────────────────────────────┐   ─►  her zaman görünür
│  ◉ NEON AGRICORP     💧 ⚡ 💲   │         (~32px)
├────────────────────────────────────┤   ─►  toggle ile açılır
│  💧 [████████░░] 84%  +2/s       │
│  ⚡ [██████░░░░] 62%  +1/s       │
│  💲 1,240 credits                │
│  ☢️ RAD: 12 — ⚠️ STABLE          │
└────────────────────────────────────┘
```

- **İki katman**:
  1. **Her zaman görünen** compact bar: Sadece ikon + sayı (logo sol, resource ikonları sağ)
  2. **Genişletilebilir panel**: Aşağı kayar (CSS `max-height` transition) — progress bar'lar, net üretim hızları, radyasyon durumu
- **Toggle**: Resource ikonlarına tıklayınca veya aşağı ok butonuyla açılır/kapanır
- **Progress bar'lar**: Mevcut ResourceStatusDashboard'daki bar stilinin minyatürü
- **Animasyon**: `max-height: 0 → 150px` smooth ease-out
- **Mobil avantaj**: Normalde çok az yer kaplar (tek satır), ihtiyaç halinde detay
- **Duygu**: "Kullanıcı kontrolünde, fonksiyonel"

---

## Karşılaştırma Tablosu

| # | Tasarım | Yükseklik | Görsel Ağırlık | Implementasyon Zorluğu | Öne Çıkan Duygu |
|---|---------|-----------|----------------|----------------------|-----------------|
| 1 | CyberPulse | ~48px | Orta | Orta | Canlı, enerjik |
| 2 | HoloGlass | ~80px | Hafif | Kolay | Premium, temiz |
| 3 | Compact Terminal | ~40px | Çok Hafif | Kolay | HUD, kontrollü |
| 4 | Radial Dashboard | ~72px | Ağır | Zor | Zengin, oyunsu |
| 5 | Split Bar | 32px+ | Hafif/Orta | Orta | Fonksiyonel, esnek |

---

## Öneri

Eğer **oyunun mevcut havasına** en uygun olanı sorarsan: **CyberPulse** (#1) — çünkü oyunun neon temalı yapısıyla en tutarlı olanı ve çok az kod değişikliğiyle mevcut yapıdan dönüştürülebilir (mevcut header'a bir animasyon border + gradient eklemek yeterli).

En **pragmatik** seçenek: **Compact Terminal** (#3) — neredeyse hiç yer kaplamaz, mevcut içeriğin aynısını korur, sadece font ve stil değişir.

En **kullanıcı dostu**: **Split Bar** (#5) — yeni oyuncular için sade, ileri seviye oyuncular için detaylı.
