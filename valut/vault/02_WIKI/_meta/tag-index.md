---
title: "Tag Index"
created: 2026-05-24
updated: 2026-06-04
tags: [meta, index]
---

# Tag Index

Bu dosya, vault'taki tüm etiketlerin ve ilişkili dokümanların indeksini tutar.

## Mevcut etiketler

| Etiket | Açıklama | Döküman sayısı |
|--------|----------|---------------|
| `meta` | Vault yapısı | — |
| `concept` | Kavram makalesi | 7 |
| `article` | Uzun makale | 0 |
| `reference` | Referans notu | 0 |
| `source` | Ham kaynak | 5 |
| `report` | Sorgu raporu | 1 |
| `output` | 03_OUTPUTS çıktısı | 1 |
| `draft` | Taslak | 0 |
| `active` | Güncel | 7 |
| `archived` | Arşivlenmiş | 0 |
| `resource-management` | Kaynak yönetimi | 2 |

## Etiket Kategorileri

### Sistem Mekanikler
- `resource-management`: Su ve Enerji Sistemi (2 döküman)
- `production`: Çiftlik, Fabrika, Araştırma
- `progression`: Bölge Geliştirme, Araştırma

### Durum Etiketleri
- `active`: Güncel ve oyunda aktif (7 döküman)
- `draft`: Taslak aşamasında (0 döküman)
- `archived`: Eski/kullanılmayan (0 döküman)

### Yapı Etiketleri
- `meta`: Vault indeksleri ve meta dosyaları
- `concept`: Temel kavram makaleleri
- `article`: Uzun form makaleler
- `reference`: Referans notları
- `source`: Ham kaynak dokümanlar
- `report` / `output`: 03_OUTPUTS sorgu çıktıları

---

## Etiket Kullanım Rehberi

**Yeni konsept eklerken:**
1. `concept` etiketini ekle
2. `active` veya `draft` ekle
3. İlgili kategori etiketini ekle (örn. `resource-management`)
4. Varsa `source` etiketini ekle

**Örnek:**
```yaml
tags: [concept, active, resource-management]
```

---

*Bu indeks LLM tarafından otomatik güncellenir. Son güncelleme: 2026-06-04*