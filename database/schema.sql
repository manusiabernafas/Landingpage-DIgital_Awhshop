-- ============================================================================
-- AWSHOPEDIA CMS STUDIO — SQLite Database Schema
-- File database default : ./data/awshopedia.db
-- Kompatibel dengan     : Node.js 22+ built-in node:sqlite, sqlite3 CLI,
--                         DB Browser for SQLite, DBeaver, TablePlus
-- ============================================================================

PRAGMA foreign_keys = ON;
PRAGMA journal_mode = WAL;

-- 1. Konfigurasi Utama Landing Page (Hero & Customizer Traits JSON)
CREATE TABLE IF NOT EXISTS cms_config (
  id         TEXT PRIMARY KEY,
  hero_json  TEXT NOT NULL,
  traits_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- 2. Katalog Produk, Layanan Iklan, Apps Premium & Coffee Vouchers
CREATE TABLE IF NOT EXISTS catalog_items (
  id             TEXT PRIMARY KEY,
  title          TEXT NOT NULL,
  category       TEXT NOT NULL CHECK (category IN ('Digital Product', 'Advertising', 'Apps Premium', 'Coffee Vouchers')),
  brand          TEXT NOT NULL,
  price          INTEGER NOT NULL CHECK (price >= 0),
  original_price INTEGER,
  description    TEXT NOT NULL DEFAULT '',
  stock          INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  active         INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
  stage_color    TEXT NOT NULL DEFAULT '#A3E635',
  code_tag       TEXT NOT NULL DEFAULT 'ITEM',
  sort_order     INTEGER NOT NULL DEFAULT 0,
  updated_at     TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_catalog_category ON catalog_items(category);
CREATE INDEX IF NOT EXISTS idx_catalog_brand    ON catalog_items(brand);
CREATE INDEX IF NOT EXISTS idx_catalog_active   ON catalog_items(active);

-- 3. Daftar Pesanan & Inquiries Masuk
CREATE TABLE IF NOT EXISTS orders (
  id            TEXT PRIMARY KEY,
  customer_name TEXT NOT NULL,
  contact       TEXT NOT NULL,
  item_id       TEXT NOT NULL DEFAULT 'custom',
  item_title    TEXT NOT NULL,
  category      TEXT NOT NULL DEFAULT 'Digital Product',
  quantity      INTEGER NOT NULL DEFAULT 1 CHECK (quantity >= 1),
  total_amount  INTEGER NOT NULL DEFAULT 0 CHECK (total_amount >= 0),
  notes         TEXT NOT NULL DEFAULT '',
  created_at    TEXT NOT NULL,
  status        TEXT NOT NULL DEFAULT 'NEW' CHECK (status IN ('NEW', 'PROCESSING', 'DONE')),
  source        TEXT NOT NULL DEFAULT 'Live Preview'
);

CREATE INDEX IF NOT EXISTS idx_orders_status     ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
