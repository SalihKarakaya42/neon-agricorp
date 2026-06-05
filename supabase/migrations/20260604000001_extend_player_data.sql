-- ============================================================
-- NEON AGRICORP — Player Data Schema Extension
-- Persistans drift düzeltmesi:
--   1. Düzeltme: Daha önce sadece localStorage'da kalan alanlar
--      (exp, level, fertilizer, radiation_level) kolon olarak eklendi.
--   2. Düzeltme: state_version + client_saved_at ile last-write-wins
--      stratejisi kuruldu. saveService.ts bu iki kolonu kullanır.
--   3. Düzeltme: game_state JSONB blob'u, FarmSystem/FactorySystem
--      gibi modüllerin lokal state'lerini (unlockedDistricts,
--      contractState, regionGridCapacity, farmCrops, factoryJobs)
--      gelecekte taşıyabilmesi için hazır.
-- ============================================================

ALTER TABLE public.player_data
  ADD COLUMN IF NOT EXISTS exp             NUMERIC NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS level           NUMERIC NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS fertilizer      NUMERIC NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS radiation_level NUMERIC NOT NULL DEFAULT 20,
  ADD COLUMN IF NOT EXISTS state_version   BIGINT  NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS client_saved_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS game_state      JSONB   NOT NULL '{}'::jsonb;

-- game_state JSONB GIN index — gelecekte unlockedDistricts
-- veya regionGridCapacity içinden sorgu yazılırsa hızlı olsun.
CREATE INDEX IF NOT EXISTS player_data_game_state_gin
  ON public.player_data
  USING GIN (game_state);

-- state_version monoton artar (write-side'da saveService kontrol eder).
-- last_saved (server time) audit amaçlı, client_saved_at LWW için
-- kaynak. Sunucu tarafı herhangi birinde değişiklik olmaz — sadece
-- client yazar.
COMMENT ON COLUMN public.player_data.state_version IS
  'Monotonically increasing version, incremented by client on each save. Used for last-write-wins conflict resolution.';

COMMENT ON COLUMN public.player_data.client_saved_at IS
  'Wall-clock time the client produced the save payload. Compared against local copy to decide which is newer.';

COMMENT ON COLUMN public.player_data.game_state IS
  'Opaque JSON blob for module-owned state: unlockedDistricts, contractState, regionGridCapacity, farmCrops, factoryJobs, etc. Schema-free to avoid migrations on new fields.';

-- Mevcut RLS politikaları yeni kolonları da kapsar (tüm satır
-- politikası). Ek policy gerekmiyor.
