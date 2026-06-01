# NEON AGRICORP — LLM Knowledge Base Vault + Oyun

Bu projenin iki yüzü var:
1. **NEON AGRICORP oyunu** — `src/`, `dist/`, `supabase/` altında
2. **LLM Knowledge Base vault** — `valut/vault/` altında

## Ajan Takımı (Team Mode)

Bu proje 6 uzman ajanla çalışır. Her ajan kendi sorumluluğu ve uzmanlık alanı vardır.

### Ajanlar

1. **Backend Mimarı** (`.claude/agents/backend-architect.md`)
   - Supabase veritabanı tasarımı
   - Oyun mekaniklerinin backend mantığı
   - Kaynak üretim algoritmaları
   - RLS ve güvenlik

2. **Frontend Geliştirici** (`.claude/agents/frontend-developer.md`)
   - React/Vite bileşen geliştirme
   - GameLoop, FarmSystem, DistrictSystem UI
   - State yönetimi (Zustand)
   - Mobil optimizasyon

3. **UX-UI Tasarımcı** (`.claude/agents/ux-ui-designer.md`)
   - Mobil UI/UX tasarımı
   - TailwindCSS tema yönetimi
   - Visual hierarchy ve design tokens
   - Micro-interactions

4. **Sistem Mimarı** (`.claude/agents/system-architect.md`)
   - Genel sistem mimarisi
   - Game loop mekaniği
   - Vite build optimization
   - Vault entegrasyonu

5. **Güvenlik ve Denge Analisti** (`.claude/agents/security-balance-analyst.md`)
   - RLS audit ve exploit testi
   - Oyun ekonomisi dengesi
   - Hiperenflasyon kontrolü
   - Balance testing

6. **Vault Yöneticisi** (`.claude/agents/vault-manager.md`)
   - Vault veri akışı yönetimi
   - Oyun mekaniklerinin dokümantasyonu
   - Wiki derlemesi ve indeks yönetimi
   - Sağlık kontrolleri

### Team Mode Kullanımı

Team mode'u başlatmak için:
```
/team
```

Ardından ajanlardan birine emir ver:
```
@backend-architect: Tarım üretim algoritmasını optimize et
@frontend-developer: FarmSystem bileşenini refactor et
@vault-manager: Araştırma sistemi wiki'ye dokümante et
```

Tüm ajanları aynı anda çalıştırmak için:
```
@all: Oyun mekaniklerini gözden geçir ve raporla
```

## Vault ile çalışma prensipleri

Bu vault, LLM'ler tarafından yönetilen bir wiki. Sen (LLM) veriyi yaz ve düzenle, ben nadiren elle dokunurum.

### Veri akışı

```
00_INBOX → 01_RAW → 02_WIKI (derlenmiş bilgi) ↔ 03_OUTPUTS (sorgu sonuçları)
                                        ↕
                                  04_LINTS (sıhhat kontrolleri)
                                        ↕
                                  05_TOOLS (CLI araçları, arama motoru)
```

### Kurallar

1. **00_INBOX** — Ham girdi. Web clippings, makaleler, notlar. LLM burayı işler ve RAW'a taşır.
2. **01_RAW** — İndekslenmiş kaynak dokümanlar. Domain'lere göre klasörlenir. Her kaynağa frontmatter eklenir.
3. **02_WIKI** — LLM tarafından derlenmiş wiki. Buradaki her şeyi LLM yazar ve günceller:
   - `concepts/` — Temel kavram makaleleri (1 kavram = 1 dosya)
   - `articles/` — Uzun form wiki makaleleri
   - `references/` — Referans notları, alıntılar
   - `people/` — Önemli kişiler ve bağlantılar
   - `_meta/` — İndeks dosyaları, backlink haritaları
   - `_index.md` — Ana indeks (tüm dokümanların kısa özetleri)
4. **03_OUTPUTS** — LLM sorgularının çıktıları. Her sorgu bir dosya üretir:
   - `reports/` — Markdown raporlar
   - `slides/` — Marp formatı sunumlar (`---` slide ayırıcılı)
   - `visualizations/` — Matplotlib görselleri
5. **04_LINTS** — Wiki sağlık kontrolleri. Tutarsızlık, eksik veri, bağlantı önerileri.
6. **05_TOOLS** — Vault üzerinde çalışan araçlar ve CLI scriptleri.

### Yazım kuralları

- Her .md dosyası YAML frontmatter ile başlar: `title`, `tags`, `created`, `updated`, `sources`
- `[[wikilink]]` formatı kullan (Obsidian native)
- Görseller için `![alt](path/to/image.png)` formatı kullan
- Kaynaklara backlink ver: `[[01_RAW/domains/...]]`
- Çıktıları üretirken her zaman 03_OUTPUTS altına yaz

### Sık yapılan işlemler

- **Yeni kaynak işle:** INBOX'ı tara → RAW'a taşı → WIKI'de ilgili makaleyi güncelle veya yeni makale oluştur
- **Wiki derle:** RAW'daki yeni veriyi tara → eksik konseptleri bul → makale yaz → _index.md'i güncelle
- **Sorgu çalıştır:** WIKI'yi tara → 03_OUTPUTS/ altına rapor/slayt/görsel üret → varsa WIKI'ye geri besle
- **Sağlık kontrolü:** WIKI'nin tutarlılığını kontrol et → 04_LINTS'e raporla → hataları düzelt
- **İndeks güncelle:** _meta/ altındaki indeks dosyalarını yeniden oluştur

## Oyun Mimarisi

### Dosya Yapısı

```
src/
├── GameLoop.tsx          # Ana oyun loop ve state yönetimi
├── FarmSystem.tsx        # Tarım sistemi (5 bölge × 4 grid × 4 ürün)
├── DistrictSystem.tsx    # Bölge geliştirme ve araştırma
├── types/                # TypeScript tipler
└── store/                # Zustand state management

supabase/
├── migrations/           # Database migration'ları
└── config.ts            # Supabase konfigürasyonu

valut/vault/
├── 01_RAW/domains/neon-agricorp/  # Oyun mekaniklerinin kaynak dokümanları
├── 02_WIKI/concepts/              # Oyun konseptleri (tarım, su, enerji vb.)
└── 03_OUTPUTS/                    # Oyun analiz raporları
```

### Temel Sistemler

1. **Tarım Sistemi**
   - 5 bölge (Region)
   - Her bölgede 4 grid (2×2)
   - Her grid'de 4 ürün türü
   - Bağımsız timer'lar

2. **Su/Enerji Sistemi**
   - Üretim ve tüketim mekaniklerı
   - Kaynak cap'leri
   - Kredi sistemi

3. **Araştırma Sistemi**
   - Teknoloji ağacı
   - Araştırma süresi ve maliyeti
   - Bölge geliştirme bonusları

4. **Bölge Sistemi**
   - Bölge seviyeleri
   - Geliştirme maliyeti
   - Araştırma bonusları

## Geliştirme Kuralları

### Backend
- Tüm kritik hesaplamalar server-side yapılmalı
- Atomic transaction'lar kullan
- RLS politikaları her tablo için aktif olmalı
- Input validation zorunlu

### Frontend
- Mobile-first yaklaşım
- TypeScript strict mode
- 60fps animasyon hedefi
- Touch target minimum 44px
- Backend hesaplamalarına güvenme

### Vault
- Veri akışını takip et (INBOX → RAW → WIKI)
- Her değişiklik wiki'ye yansıt
- Backlink'leri güncel tut
- Sağlık kontrolleri düzenli yap

## Hızlı Başlangıç

### Yeni Feature Eklemek
1. Backend Mimarı ile mekanik tasarımını yap
2. Frontend Geliştirici ile UI tasarımını yap
3. UX-UI Tasarımcı ile visual feedback'i tasarla
4. Sistem Mimarı ile performance'ı analiz et
5. Güvenlik Analisti ile exploit'leri test et
6. Vault Yöneticisi ile dokümantasyonu yaz

### Bug Fix Yapmak
1. Systematic Debugging skill'ini kullan
2. Root cause'u bul
3. Backend/Frontend'de fix yap
4. Güvenlik Analisti ile test et
5. Vault'ta bug report'u yaz

### Oyun Mekaniklerini Dokümante Etmek
1. Vault Yöneticisi ile RAW'a kaynak taşı
2. WIKI'de konsept makalesi yaz
3. Backlink'leri ekle
4. _index.md'i güncelle
