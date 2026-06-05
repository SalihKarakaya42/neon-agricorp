---
title: "Wiki Index"
created: 2026-05-24
updated: 2026-06-04
tags: [meta, index]
---

# Wiki Index

## Concepts
> [[02_WIKI/concepts/_index|Tüm konseptler]]

Temel oyun mekaniklerinin detaylı açıklamaları:
- **Su ve Enerji**: 4 seviye davranışı, tarım büyüme formülü, radyasyon ve gübre etkisi
- **Çiftlik**: 5 bölge, 4 grid, 8 ürün, bağımsız timer'lar, gübre kullanımı
- **Fabrika**: 10 üretim zinciri, Posa yan ürün sistemi, Posa→Gübre dönüşümü
- **Araştırma**: 11 araştırma, güçlendirmeler, kaynak tüketimi
- **Pazar**: Dinamik borsa, anlık fiyatlar, talep dalgalanmaları, satış modalı
- **Bölge**: Geliştirme sistemi, bonuslar

## Articles
> [[02_WIKI/articles/_index|Tüm makaleler]]

## References
> [[02_WIKI/references/_index|Tüm referanslar]]

## People
> [[02_WIKI/people/_index|İlgili kişiler]]

## Meta
> [[02_WIKI/_meta/tag-index|Etiket indeksi]]
> [[02_WIKI/_meta/backlink-map|Backlink haritası]]

---

## İstatistik

*Toplam konsept: 8*
*Toplam makale: 0*
*Toplam referans: 0*
*Son güncelleme: 2026-06-04*

---

## Son Güncellemeler

**2026-06-04**: Hardcoded Veri Ayrıştırma
- `src/constants/cropsData.ts` oluşturuldu: 5 temel + 3 tier 4 ürünü JSON/Wiki uyumlu sabitler olarak taşındı
- `src/constants/districtsData.ts` oluşturuldu: 5 bölge, 4 grid isimleri ve kilit açma maliyetleri tek kaynaktan yönetiliyor
- `src/constants/researchData.json` oluşturuldu: 11 temel araştırma + grid genişletme şablonu JSON'a taşındı
- `src/FarmSystem.tsx` ve `src/DistrictSystem.tsx` yeni modülleri tüketir hâle getirildi
- Veri envanteri raporu: `[[03_OUTPUTS/reports/game-mechanics-inventory]]`

**2026-05-25**: Posa/Gübre Sistemi
- Fabrika üretim zincirlerine Posa yan ürünü eklendi (her üretim posa çıkarır)
- Posa → Gübre dönüşüm zinciri eklendi (5 Posa → 1 Gübre, 30sn)
- Çiftlik gübre sistemi yenilendi: otomatik ×1.3 → manuel %1/birim
- Fabrika modalına "Çıktılar" bölümü eklendi (ürün + posa gösterimi)
- çeviri anahtarları: `crops.Posa`, `crops.Gübre`, `productionChains.Posa → Gübre`
- Fabrika ve Çiftlik wiki sayfaları güncellendi

**2026-05-24**: Borsa ve Araştırma Güncellemesi
- Pazar Sistemi: NEON-EXCHANGE canlı borsa, analiz tablosu ve talep mekaniği
- Araştırma Sistemi: Envanterden kaynak tüketimi ve UI iyileştirmeleri
- Yerelleştirme: Tüm arayüz Türkçeleştirildi (tr.ts)
- Konsept indeksi ve Wiki Index güncellendi

**2026-05-24**: Su ve Enerji Sistemi — 4 seviye davranışı eklendi
- Enerji Sistemi: Seviye 1-4 mekanikler, tarım büyüme formülü
- Su Sistemi: Seviye 1-4 mekanikler, radyasyon ve gübre etkisi
- Konsept indeksi güncellendi

---

*Bu indeks LLM tarafından otomatik güncellenir.*