-- ============================================================
-- NEON AGRICORP — Transaction Audit Log
-- Ekonomi hareketlerinin izlenebilirliği için log tablosu.
-- ============================================================

CREATE TABLE IF NOT EXISTS public.transaction_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  transaction_type TEXT NOT NULL, -- 'credit_gain', 'credit_spend', 'item_craft', 'item_sell'
  amount NUMERIC NOT NULL,
  resource_id TEXT, -- ilgili item ID veya 'credits'
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Hızlı analiz için index
CREATE INDEX IF NOT EXISTS transaction_logs_user_idx ON public.transaction_logs(user_id);
CREATE INDEX IF NOT EXISTS transaction_logs_type_idx ON public.transaction_logs(transaction_type);

-- RLS
ALTER TABLE public.transaction_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "transaction_logs_select_own"
  ON public.transaction_logs FOR SELECT
  USING (auth.uid() = user_id);

-- Loglar sadece sistemsel olarak eklenmeli (insert only by system/rpc)
CREATE POLICY "transaction_logs_insert_own"
  ON public.transaction_logs FOR INSERT
  WITH CHECK (auth.uid() = user_id);
