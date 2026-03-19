-- ============================================================
--  Catalog Website MVP – PostgreSQL Schema
--  Run this in Supabase SQL Editor to set up your database
-- ============================================================

-- Admins table
CREATE TABLE IF NOT EXISTS admins (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        VARCHAR(255) NOT NULL,
  email       VARCHAR(255) UNIQUE NOT NULL,
  password    VARCHAR(255) NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Products table
CREATE TABLE IF NOT EXISTS products (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        VARCHAR(255) NOT NULL,
  description TEXT,
  category    VARCHAR(100) NOT NULL,
  price       DECIMAL(10, 2) NOT NULL,
  images      TEXT[] DEFAULT '{}',
  popularity  INTEGER DEFAULT 0,
  badges      TEXT[] DEFAULT '{}',
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Popularity metrics table
CREATE TABLE IF NOT EXISTS popularity_metrics (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id      UUID UNIQUE NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  views           INTEGER DEFAULT 0,
  whatsapp_clicks INTEGER DEFAULT 0,
  admin_rating    INTEGER DEFAULT 0 CHECK (admin_rating BETWEEN 0 AND 10),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- Badge thresholds table (single-row config)
CREATE TABLE IF NOT EXISTS badge_thresholds (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  badge_name   VARCHAR(100) NOT NULL,
  min_score    INTEGER NOT NULL,
  color        VARCHAR(50) DEFAULT 'orange',
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_popularity ON products(popularity DESC);
CREATE INDEX IF NOT EXISTS idx_popularity_product_id ON popularity_metrics(product_id);

-- Function to auto-update products.updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
--  Seed: Default badge thresholds
-- ============================================================
INSERT INTO badge_thresholds (badge_name, min_score, color) VALUES
  ('Hot',       100, 'red'),
  ('Trending',  50,  'orange'),
  ('Popular',   20,  'blue')
ON CONFLICT DO NOTHING;

-- ============================================================
--  Seed: Default admin (password = "admin123" bcrypt hash)
--  CHANGE THIS PASSWORD IMMEDIATELY IN PRODUCTION!
--  To regenerate: node -e "const b=require('bcryptjs');console.log(b.hashSync('admin123',10))"
-- ============================================================
INSERT INTO admins (name, email, password) VALUES
  ('Admin', 'admin@catalog.com', '$2a$10$K3wIi76D.HecqpueYDsX8.gtT8cOGFDeVE.uZY4AS4V7eggqzahIC')
ON CONFLICT (email) DO NOTHING;
