CREATE TABLE IF NOT EXISTS users (
  id BIGSERIAL PRIMARY KEY,
  telegram_id BIGINT NOT NULL UNIQUE,
  username VARCHAR(128),
  language VARCHAR(4) NOT NULL DEFAULT 'RU' CHECK (language IN ('RU', 'UZ', 'TJ')),
  inn VARCHAR(12),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  inn VARCHAR(12) NOT NULL,
  region_code VARCHAR(16) NOT NULL,
  region_name VARCHAR(128) NOT NULL,
  months INTEGER NOT NULL CHECK (months IN (1, 2, 3, 6, 12)),
  tax_amount_rub INTEGER NOT NULL CHECK (tax_amount_rub > 0),
  service_fee_rub INTEGER NOT NULL DEFAULT 50 CHECK (service_fee_rub = 50),
  total_amount_rub INTEGER NOT NULL CHECK (total_amount_rub > 50),
  status VARCHAR(24) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'paid', 'failed', 'cancelled')),
  provider_payment_id VARCHAR(128),
  gost_qr_payload TEXT NOT NULL,
  receipt_number VARCHAR(64),
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_payments_user_id_created ON payments(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_payments_provider_id ON payments(provider_payment_id);
