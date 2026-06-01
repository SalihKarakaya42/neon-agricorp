---
title: "Pazar Sistemi"
tags: [concept, economy]
created: 2026-05-24
updated: 2026-05-24
sources: [[01_RAW/domains/neon-agricorp/MarketSystem.tsx]]
status: active
---

# Pazar Sistemi (Neon Exchange)

NEON-EXCHANGE, oyuncunun ürettiği ham ve işlenmiş ürünleri kredi karşılığında sattığı dinamik bir borsa sistemidir. Fiyatlar arz-talep dengesine göre her 5 saniyede bir güncellenir.

## UI Yapısı

### Exchange Dashboard (Canlı Borsa)
Ekranın en üstünde yer alan ve sürekli akan şerit:
- **Neon-Exchange Live**: Anlık veri akışını gösterir.
- **Marquee (Kayan Yazı)**: Tüm ürünlerin anlık fiyatlarını ve değişim yönlerini (yukarı/aşağı ok) gösterir.
- **Detay Paneli**: Tıklandığında tüm piyasanın tablo halindeki analizini açar.

### Market Grid (Satış Kartları)
Satılabilir ürünler 2-kolonlu gridde gösterilir:
- **Talep Rozeti**: %30 ile %300 arasında değişen talep miktarını ve trendini (yukarı/aşağı ok) gösterir.
- **Ürün Görseli**: `RESOURCE_IMAGES` haritasından alınan ikon.
- **Fiyat ve Stok**: Mevcut satış fiyatı ve oyuncunun envanterindeki miktar.

### Piyasa Analiz Raporu (Tablo)
Tüm ürünlerin detaylı verilerini içeren modal:
- **Ürün**: İkon ve isim.
- **Baz Fiyat**: Ürünün standart fiyatı.
- **Anlık Fiyat**: Değişim okuyla birlikte mevcut fiyat.
- **Talep**: Renk kodlu talep yüzdesi (Yüksek: yeşil, Düşük: kırmızı).

## Ekonomik Mantık

### Fiyat Hesaplaması
`Anlık Fiyat = round(Baz Fiyat × Talep)`

### Talep Dalgalanması
- **Otomatik Değişim**: Her 5 saniyede bir talep miktarı rastgele (±%5) dalgalanır.
- **Dengeleme**: Talep her zaman 1.0 (baz) seviyesine doğru yavaşça çekilir.
- **Satış Etkisi**: Oyuncu bir ürünü sattığında, o ürünün talebi anında düşer (saturation etkisi).

## Satış Modalı
Bir ürüne tıklandığında açılır:
- **Miktar Seçici**: Slider ile satılacak adet seçilir (1 ile stok adedi arası).
- **Toplam Kazanç**: Seçilen miktarın anlık fiyatla çarpımı.
- **Onay**: "X ADET SAT" butonu ile işlem gerçekleştirilir.

## İlgili Bağlantılar
- [[02_WIKI/concepts/ciftlik-urunleri|Çiftlik Ürünleri]] - Pazarda satılan temel ürünler.
- [[02_WIKI/concepts/fabrika-uretim-zincirleri|Fabrika Üretim Zincirleri]] - Katma değerli ürünlerin kaynağı.
- [[02_WIKI/concepts/arastirma-sistemi|Araştırma Sistemi]] - Kredi kazanımının ana harcama noktası.

## Kaynak
- [[01_RAW/domains/neon-agricorp/MarketSystem.tsx]]
