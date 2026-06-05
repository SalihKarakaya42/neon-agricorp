---
title: Research UI 10x İyileştirme Planı
tags: [design, research-system, 10x]
created: 2026-06-05
updated: 2026-06-05
status: active
---

# Research UI 10x İyileştirme Planı

Mevcut ResearchGraph.tsx yapısı, "10-star product" vizyonuna ulaşmak için aşağıdaki köklü iyileştirmelere ihtiyaç duyar:

## 1. Görsel Mimari (Visual Architecture)
- **Node-Link Tree:** Şu anki grid yapısı yerine, DAG (Directed Acyclic Graph) tabanlı, SVG çizgilerle (React Flow entegrasyonu ile) bağlantıların net göründüğü bir yapı.
- **Kategori Renk Kodlaması:** Şu anki kısıtlı neon kullanımı, tüm UI genelinde Kategori (Agriculture/Water/Energy/District/Grid) spesifik renk gradyanlarına dönüştürülecek.
- **Smooth Transitions:** Node'lar arası bağlantılar için Framer Motion ile "Flow" animasyonları.

## 2. Kullanıcı Deneyimi (UX)
- **Filtreleme & Arama:** Kategorilerin ötesinde "Araştırılabilir", "Kilitli" ve "Tamamlanmış" durumlarına göre akıllı filtreleme.
- **Detay Paneli:** Modal yerine, ekranın sağında sabit duran, seçili node'un tüm detaylarını, gereksinimlerini ve açacağı bonusları canlı gösteren bir "Context Sidebar".
- **Genişletilmiş İstatistik:** Research bonuslarının, ilgili sistemlere (örn: Tarım ekranı) anlık etkisini gösteren "Impact Preview".

## 3. Performans & Teknik Denge
- **Render Optimizasyonu:** Büyük bir araştırma ağacı için virtualization teknikleri.
- **State Management:** Zustand ile merkezi araştırma state'i; hesaplamaların GameLoop'a yük bindirmemesi için memoization (useMemo) stratejisi.
- **Grid Sistemi:** "Bölge Genişletme" zincirlerinin, matris içindeki dikey akıştan koparılıp, ana gövdeye yatay bir şekilde entegre edilmesi.

## 4. Uygulama Adımları (10x Roadmap)
1. **Adım:** SVG tabanlı bağlantı motorunun (React Flow veya özel D3.js implementation) prototip edilmesi.
2. **Adım:** Node durumlarının görsel hiyerarşisinin (Locked/Available/Active/Completed) 10x netlik seviyesine getirilmesi.
3. **Adım:** Tüm UI bileşenlerinin (Card, Sidebar, Filter Bar) atomik bileşenlere (atomic design) bölünmesi.
4. **Adım:** "Bölge" bazlı araştırmaların, genel araştırma ağacı ile görsel uyumunun sağlanması.
