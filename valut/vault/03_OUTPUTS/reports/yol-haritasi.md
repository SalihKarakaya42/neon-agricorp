---
title: NEON AGRICORP — Sistem İyileştirme Yol Haritası
tags:
  - roadmap
  - priority
  - bugfix
created: 2026-05-25
updated: 2026-05-25
sources:
  - src/GameLoop.tsx
  - src/EventSystem.tsx
  - src/FarmSystem.tsx
  - src/MarketSystem.tsx
  - src/ContractSystem.tsx
---

# NEON AGRICORP — Sistem İyileştirme Yol Haritası

## Aşama 1 — Kritik (Runtime Crash) 🔴

### 1.1 `handleCreditsChange` Semantic Mismatch
**Dosya:** `src/GameLoop.tsx:303`

**Sorun:** `handleCreditsChange` absolute set yapıyor (`setCredits(newCredits)`), EventSystem ise delta (-100/+500) gönderiyor. Hacker Attack (-100) kredileri -100 yapar, Black Market (500) kredileri 500'e set eder.

**Çözüm:** EventSystem'un kullandığı kanala özel bir **additive** handler ekle:
```typescript
const handleEventCreditsChange = (delta: number) => setCredits(prev => prev + delta);
```

veya `handleCreditsChange`'i additive yap (tüm çağıranları kontrol ederek).

### 1.2 Çift Event Sistemi
**Dosyalar:** `src/GameLoop.tsx:142-234`, `src/EventSystem.tsx`

**Sorun:** EventSystem ve GameLoop aynı `possibleEvents` dizisini tanımlıyor, ayrı timer loop'ları çalıştırıyor. Event'ler çift ateşleniyor.

**Çözüm:** EventSystem'daki event mekaniğini kaldır, sadece UI gösterimi olarak kullan. GameLoop event'lerin sahibi olsun. Veya EventSystem'ı tamamen kaldırıp UI'ı GameLoop'a taşı.

### 1.3 Event Draw Kanal Karışıklığı
**Dosyalar:** `src/EventSystem.tsx:33`, `src/GameLoop.tsx:93-97`

**Sorun:** EventSystem `onEnergyDrawReport`/`onWaterDrawReport` ile `farmEnergyDraw`/`farmWaterDraw` state'lerini güncelliyor. Oysa `eventEnergyDraw`/`eventWaterDraw` state'leri tanımlı ama **hiç yazılmıyor**.

**Çözüm:** EventSystem'a ayrı `onEventEnergyDraw`/`onEventWaterDraw` callback'leri ver veya EventSystem'ın draw'larını doğrudan `setEventEnergyDraw`/`setEventWaterDraw`'a bağla.

---

## Aşama 2 — Major (Sessiz Hata) 🟠

### 2.1 `handleStatBoost` Eksik Case'ler
**Dosya:** `src/GameLoop.tsx:307-320`

**Sorun:** 4 teknoloji statı switch'te ele alınmıyor:
- `pumpPower` → Derin Kuyu Pompası I
- `baseEnergyProduction` → Temel Reaktör Çekirdeği I, Jeotermal Bağlantı
- `tier3CropUnlock` → Laboratuvar Sistemleri

**Çözüm:** Eksik case'leri ekle. `tier3CropUnlock` için state değişkeni yok, önce onu oluştur.

**Kod:**
```typescript
case 'pumpPower': setPumpPower(prev => prev + boostValue); break;
case 'baseEnergyProduction': setBaseEnergyProduction(prev => prev + boostValue); break;
case 'tier3CropUnlock': setTier3Unlocked(prev => prev + boostValue); break;
```

### 2.2 `setPrestigeBonusMultiplier` Kullanılmıyor
**Dosya:** `src/GameLoop.tsx:86`

**Sorun:** State tanımlı ama hiçbir yerde güncellenmiyor veya okunmuyor. Prestige sistemi için kalıntı.

**Çözüm:** Kaldır veya `handlePrestigeReset` içinde güncelle ve oyun hesaplamalarında kullan.

### 2.3 Prestige Reset Eksikleri
**Dosya:** `src/GameLoop.tsx:333-344`

**Sorun:** `handlePrestigeReset` araştırmaları sıfırlamıyor (`researchState` sadece timer'ları temizler), contract'ları sıfırlamıyor, bölgeleri default'a döndürmüyor.

**Çözüm:** Araştırma ağacını tam sıfırla, contract state'ini resetle, unlockedDistricts'i `['humid-cave']`'e döndür.

**Kod:**
```typescript
const handlePrestigeReset = () => {
  setWater(INITIAL_WATER);
  setEnergy(INITIAL_ENERGY);
  setInventory({});
  setFarmEnergyDraw(0);
  setFarmWaterDraw(0);
  setFactoryEnergyDraw(0);
  setEventEnergyDraw(0);
  setEventWaterDraw(0);
  setResearchState({ techs: [], timers: {} });
  setContractState({ active: null, completedCount: 0, expiresAt: null });
  setUnlockedDistricts(['humid-cave']);
  setEnergy(Math.min(INITIAL_ENERGY, maxEnergyCapacity));
};
```

---

## Aşama 3 — Temizlik (Code Cleanup) 🟡

### 3.1 Kullanılmayan Import'lar ve Değişkenler
Aşağıdaki import/değişken tanımları kaldırılmalı:

| Dosya | Satır(lar) | Tanım |
|-------|------------|-------|
| `GameLoop.tsx` | 55 | `username`, `avatarId` (prop) |
| `GameLoop.tsx` | 86 | `setPrestigeBonusMultiplier` |
| `GameLoop.tsx` | 111-115 | `showExpPopup`, `setShowExpPopup`, `expPopupRef`, `lvlBtnRef`, `showDepoPopup`, `setShowDepoPopup`, `depoPopupRef` |
| `GameLoop.tsx` | 143 | `eventTimer` (useRef) |
| `GameLoop.tsx` | 371 | `xpPercent` |
| `GameLoop.tsx` | 377 | `radColor` |
| `FarmSystem.tsx` | 5 | `ResourceStatusDashboard` import |
| `FarmSystem.tsx` | 110 | `cropsInRegion` |
| `FactorySystem.tsx` | 295 | `idx` |
| `MarketSystem.tsx` | 1 | `useRef` import |
| `ResearchSystem.tsx` | 4 | `Sprout`, `Droplet` import |
| `ResourceStatusDashboard.tsx` | 2 | `Package` import |
| `ContractSystem.tsx` | 137 | `result` |
| `DistrictSystem.tsx` | 1 | `useState` import |

### 3.2 FarmSystem Dead Props
**Dosya:** `src/FarmSystem.tsx:65`

**Sorun:** `waterPerSec`, `energyPerSec`, `maxWater` prop olarak alınıyor ama kullanılmıyor.

### 3.3 InventorySidebar Ölü Kod
**Dosya:** `src/InventorySidebar.tsx`

**Sorun:** 104 satırlık bileşen hiçbir yerde import edilmemiş. Kaldırılmalı veya UI'a eklenmeli.

### 3.4 EventSystem.isEnergyCritical Dead Prop
**Dosyalar:** `src/EventSystem.tsx:13`, `src/GameLoop.tsx:553`

**Sorun:** Prop olarak geçiliyor ama `_isEnergyCritical` ile discard ediliyor. Kaldırılmalı veya implement edilmeli.

---

## Aşama 4 — Gelecek İyileştirmeler (Optional) 💡

| # | Öneri | Gerekçe |
|---|-------|---------|
| 1 | Game state Supabase save/load'u `react-query` veya SWR ile yönet | Şu an raw `useEffect` + `setInterval` |
| 2 | Event sistemi tek bir `useReducer`'a taşı | Çift timer ve state dağınıklığını çözer |
| 3 | Tüm oyun hesaplamalarını bir `GameEngine` sınıfında topla | GameLoop.tsx çok büyüdü (578 satır) |
| 4 | Hata sınırı (ErrorBoundary) ekle | Kullanıcıya ham crash göstermez |
| 5 | Test altyapısı kur (Vitest) | Hiç test yok |
