-- ============================================================
-- NEON AGRICORP — RLS Sıkılaştırma
-- ============================================================

-- Mevcut RLS politikalarını güncelleyerek daha spesifik kontroller ekliyoruz.
-- Artık SADECE RPC fonksiyonu üzerinden veri güncellenebilir olmalı (isteğe bağlı).

-- 1. SELECT: Mevcut politika geçerli, kendi verisini görebilir.
DROP POLICY IF EXISTS "player_data_select_own" ON public.player_data;
CREATE POLICY "player_data_select_own"
  ON public.player_data FOR SELECT
  USING (auth.uid() = id);

-- 2. INSERT: handle_new_user fonksiyonu tarafından tetikleniyor,
-- sadece yeni kullanıcı satırı için güvenli.
DROP POLICY IF EXISTS "player_data_insert_own" ON public.player_data;
CREATE POLICY "player_data_insert_own"
  ON public.player_data FOR INSERT
  WITH CHECK (auth.uid() = id);

-- 3. UPDATE: Artık sadece kendi ID'si ve sadece kendi satırı güncellenebilir.
-- RPC fonksiyonu SECURITY DEFINER olduğu için bu kısıtlamayı bypass edebilir
-- ama veritabanı seviyesinde güvenliği sağlama aldık.
DROP POLICY IF EXISTS "player_data_update_own" ON public.player_data;
CREATE POLICY "player_data_update_own"
  ON public.player_data FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);
