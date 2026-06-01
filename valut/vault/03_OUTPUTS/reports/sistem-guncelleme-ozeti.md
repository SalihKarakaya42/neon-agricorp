---
title: "Sistem Güncelleme Özeti"
tags: [report, update]
created: 2026-05-24
updated: 2026-05-24
status: active
---

# Sistem Güncelleme Özeti (2026-05-24)

Bu rapor, ResearchSystem, MarketSystem ve Türkçeleştirme çalışmalarının kapsamını ve yapısını özetler.

## Araştırma Sistemi (ResearchSystem.tsx)

### Mekanik Güncellemeleri
- Araştırmalar için artık kredi yanı sıra envanterden belirli girdi kaynakları da tüketiliyor.
- Her araştırma seviyelidir ve maliyet `baseCost × (level ^ 1.45)` formülü ile artıyor.
- Araştırma tamamlandığında kalıcı stat boost (güçlendirme) uygulanıyor.

### UI İyileştirmeleri
- **Aktif Araştırma Paneli**: Devam eden araştırmalar liste üstünde ayrı bir bölümde gösteriliyor (isim, kalan süre, progress bar).
- **Teknoloji Ağacı Grid Kartı**:
  - Marquee (kayan) teknoloji adı
  - Görsel + kategori noktası + maliyetler (kredi ve kaynaklar mini kutucuklarda)
  - Süre rozeti (sarı ikon + süre)
- **Modal Tasarımı**:
  - Gereksinimler (kredi ve kaynaklar) sol kolon
  - Etki ve süre sağ kolon
  - "ARAŞTIRMAYI BAŞLAT" / "KAYNAK YETERSİZ" butonu
- Kaynak isimleri artık `crops.{resource}` anahtarından Türkçe çevrili olarak gösteriliyor.
- Kategori isimleri `categories` anahtarından çevrili.
- Tüm stat açıklamaları `statDescription` fonksiyonu ile dinamik üretiliyor.

### Araştırma Tanımları ve Güçlendirmeleri
| ID | İsim | Kategori | Taban Maliyet | Süre | Girdiler | Stat Boost |
|----|------|----------|:------------:|:----:|----------|------------|
| agri-1 | Hidroponik Verimlilik I | Agriculture | 500 | 2s | 3 Ham Marul | farmCropGrowthSpeed +%10 |
| water-1 | Derin Kuyu Pompası I | Water | 800 | 3s | 3 Ham Nişasta | pumpPower +2/su/sn |
| energy-1 | Temel Reaktör Çekirdeği I | Energy | 1000 | 4s | 2 Ham Un Bazı | baseEnergyProduction +5 |
| water-2 | Hidroponik Su Yönetimi I | Water | 1500 | 6s | 5 Ham Macun | waterEfficiency +%10 |
| energy-2 | Kapasitör Bankası V1 | Energy | 2000 | 8s | 3 Parlak Meyve Partisi | maxEnergyCapacity +500 |
| district-1 | Jeotermal Bağlantı | Energy | 3500 | 14s | 3 Un Paketi + 2 Patates Nişastası | baseEnergyProduction +10 |
| agri-2 | Laboratuvar Sistemleri | Agriculture | 4000 | 16s | 5 Un Paketi + 3 Besin Hamuru | tier3CropUnlock +1 |
| agri-3 | Genişletilmiş Sektörler I | Agriculture | 6000 | 24s | 2 Siber Pizza + 3 Rafine Jel | podCapacity +4 |
| agri-4 | Genetik Mühendisliği | Agriculture | 20000 | 80s | 3 Kuantum Çekirdek + 2 Kristalize Besin | tier4CropUnlock +1 |
| district-2 | Kazı Protokolü I | District | 5000 | 20s | 5 Siber Pizza + 5 Besin Hamuru | unlockedT3Factories +1 |
| prestige-1 | Medeniyet Taslağı | District | 15000 | 60s | 3 Kuantum Çekirdek + 5 Rafine Jel | unlockedPrestige +1 |

## Pazar Sistemi (MarketSystem.tsx)

### Neon Exchange Canlı Borsa
- **Exchange Dashboard (Canlı Borsa)**: Ekranın en üstünde sürekli akan şerit
  - "NEON-EXCHANGE LIVE" başlığı
  - Marquee (kayan yazı): Tüm ürünlerin anlık fiyatları ve değişim yönleri (yukarı/aşağı ok)
  - Detay Paneli: Tıklandığında tüm piyasanın tablo halindeki analizini açar
- **Fiyat Güncelleme**: Talep her 5 saniyede bir güncellenir (hızlı takip için 5s)
- **Talep Mekanikleri**:
  - Otomatik Dalgalanma: Her 5 saniyede bir talep miktarı rastgele (±%5) dalgalanır
  - Dengelenme: Talep her zaman 1.0 (baz) seviyesine doğru yavaşça çekilir
  - Satış Etkisi: Oyuncu bir ürünü sattığında, o ürünün talebi anında düşer (saturation etkisi)

### Piyasa Analiz Raporu (Tablo Modalı)
- Tüm ürünlerin detaylı verilerini içeren modal
- Sütunlar: Ürün (ikon ve isim), Baz Fiyat, Anlık Fiyat, Talep (%)
- Renk kodlu talep: Yüksek (>110%): yeşil, Düşük (<90%): kırmızı, Orta: sarı
- Ürün görselleri RESOURCE_IMAGES haritasından
- Kapatma butonu ve sistem güncelleme bilgisi

### Satış Modalı
- Bir ürüne tıklandığında açılır
- Miktar Seçici: Slider ile satılacak adet seçilir (1 ile stok adedi arası)
- Toplam Kazanç: Seçilen miktarın anlık fiyatla çarpımı
- Onay: "X ADET SAT" butonu ile işlem gerçekleştirilir

## Türkçeleştirme (i18n/tr.ts)
- Tüm arayüz metinleri Türkçe'ye çevrildi
- `crops` sözlüğü: ürün isimleri Türkçe karşılıklarıyla (Ham Marul, Rad Patates, vb.)
- `factoryTypes`, `productionChains`, `researchNames`, `categories`, `events`, `district`, `market`, `tabs`, `resourceLabels` gibi tüm anahtarlar çevrildi
- Özel durumlar ve UI bileşenleri için ayrı çevrimler (AuthScreen, FarmSystem, FactorySystem vb.)

## Genel Güncellemeler
- Vault içi konsept makaleleri güncellendi:
  - Araştırma Sistemi konsepti UI ve mekanik değişikliklerini yansıtacak şekilde yeniden yazıldı
  - Pazar Sistemi konsepti eklendi (Neon Exchange canlı borsa ve analiz tablosu)
  - Concepts indeksi (`_index.md`) yeni Pazar Sistemi konseptini içermek üzere güncellendi
  - Wiki Index (`02_WIKI/_index.md`) toplam konsept sayısı 7'den 8'e çıkarıldı
- Tüm .md dosyalarının frontmatter'ındaki `updated` tarihi 2026-05-24 yapıldı

## Kaynaklar
- [[01_RAW/domains/neon-agricorp/ResearchSystem.tsx]]
- [[01_RAW/domains/neon-agricorp/MarketSystem.tsx]]
- [[01_RAW/domains/neon-agricorp/i18n/tr.ts]]
- [[02_WIKI/concepts/arastirma-sistemi.md]]
- [[02_WIKI/concepts/market-sistemi.md]]
- [[02_WIKI/concepts/_index.md]]
- [[02_WIKI/_index.md]]

---
*Rapor Vault Yöneticisi tarafından otomatik oluşturulmuştur.*
