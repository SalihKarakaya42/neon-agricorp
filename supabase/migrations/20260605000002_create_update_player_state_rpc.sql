-- ============================================================
-- NEON AGRICORP — Update Player State RPC
-- İstemciden gelen veriyi doğrular, loglar ve günceller.
-- ============================================================

CREATE OR REPLACE FUNCTION public.update_player_state(
  snapshot JSONB
) RETURNS BOOLEAN AS $$
DECLARE
  current_user_id UUID;
  new_version BIGINT;
  server_version BIGINT;
BEGIN
  current_user_id := auth.uid();

  -- 1. Versiyon Kontrolü (Conflict Resolution)
  SELECT state_version INTO server_version FROM public.player_data WHERE id = current_user_id;
  new_version := (snapshot->>'state_version')::BIGINT;

  IF server_version IS NOT NULL AND new_version <= server_version THEN
    RETURN FALSE; -- Eski veya aynı veri, işlem yapma
  END IF;

  -- 2. Temel Doğrulama (Server-Side Validation)
  -- Örnek: Kredi negatif olamaz
  IF (snapshot->>'credits')::NUMERIC < 0 THEN
    RAISE EXCEPTION 'Negative credits not allowed';
  END IF;

  -- 3. Veritabanı Güncelleme
  UPDATE public.player_data
  SET
    water = (snapshot->>'water')::NUMERIC,
    energy = (snapshot->>'energy')::NUMERIC,
    credits = (snapshot->>'credits')::NUMERIC,
    inventory = (snapshot->>'inventory')::JSONB,
    state_version = new_version,
    client_saved_at = (snapshot->>'client_saved_at')::TIMESTAMPTZ,
    game_state = (snapshot->>'game_state')::JSONB
  WHERE id = current_user_id;

  -- 4. Audit Log (Basit bir örnek)
  INSERT INTO public.transaction_logs (user_id, transaction_type, amount, resource_id)
  VALUES (current_user_id, 'state_update', 0, 'all_state');

  RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
