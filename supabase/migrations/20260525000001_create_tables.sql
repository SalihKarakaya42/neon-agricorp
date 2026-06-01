-- ============================================================
-- NEON AGRICORP — Database Tables
-- Mevcut player_data yapısına göre düzenlenmiştir
-- ============================================================

-- player_data — Oyun durumu (Edge Function'lar + GameLoop tarafından kullanılır)
CREATE TABLE IF NOT EXISTS public.player_data (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  water NUMERIC NOT NULL DEFAULT 500,
  energy NUMERIC NOT NULL DEFAULT 1000,
  credits NUMERIC NOT NULL DEFAULT 1000,
  inventory JSONB NOT NULL DEFAULT '{}'::jsonb,
  pump_power NUMERIC NOT NULL DEFAULT 10,
  base_energy_production NUMERIC NOT NULL DEFAULT 15,
  crop_growth_modifier NUMERIC NOT NULL DEFAULT 1,
  water_efficiency NUMERIC NOT NULL DEFAULT 1,
  max_water_capacity NUMERIC NOT NULL DEFAULT 500,
  max_energy_capacity NUMERIC NOT NULL DEFAULT 1000,
  unlocked_t3_factories NUMERIC NOT NULL DEFAULT 0,
  tier4_unlocked NUMERIC NOT NULL DEFAULT 0,
  unlocked_prestige NUMERIC NOT NULL DEFAULT 0,
  pod_capacity NUMERIC NOT NULL DEFAULT 4,
  research_state JSONB NOT NULL DEFAULT '{"techs":[],"timers":{}}'::jsonb,
  factory_jobs JSONB NOT NULL DEFAULT '[]'::jsonb,
  last_saved TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.player_data ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "player_data_select_own" ON public.player_data;
CREATE POLICY "player_data_select_own"
  ON public.player_data FOR SELECT
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "player_data_insert_own" ON public.player_data;
CREATE POLICY "player_data_insert_own"
  ON public.player_data FOR INSERT
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "player_data_update_own" ON public.player_data;
CREATE POLICY "player_data_update_own"
  ON public.player_data FOR UPDATE
  USING (auth.uid() = id);

-- factory_jobs sütunu yoksa ekle (mevcut tablolar için)
ALTER TABLE public.player_data ADD COLUMN IF NOT EXISTS factory_jobs JSONB NOT NULL DEFAULT '[]'::jsonb;

-- Yeni kullanıcı kaydolunca otomatik player_data satırı oluştur
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.player_data (id)
  VALUES (NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
