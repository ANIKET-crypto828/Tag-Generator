CREATE TABLE IF NOT EXISTS categories (
  id   SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS sustainability_filters (
  id   SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS products (
  id                  SERIAL PRIMARY KEY,
  name                TEXT NOT NULL,
  description         TEXT NOT NULL DEFAULT '',
  primary_category_id INTEGER NOT NULL REFERENCES categories(id),
  sub_category        TEXT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tags (
  id   SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS product_tags (
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  tag_id     INTEGER NOT NULL REFERENCES tags(id)     ON DELETE CASCADE,
  PRIMARY KEY (product_id, tag_id)
);

CREATE TABLE IF NOT EXISTS product_filters (
  product_id INTEGER NOT NULL REFERENCES products(id)               ON DELETE CASCADE,
  filter_id  INTEGER NOT NULL REFERENCES sustainability_filters(id)  ON DELETE CASCADE,
  PRIMARY KEY (product_id, filter_id)
);

-- Seed categories
INSERT INTO categories (name) VALUES
  ('Personal Care & Beauty'), ('Home & Kitchen'), ('Food & Beverages'),
  ('Clothing & Apparel'), ('Garden & Outdoors'), ('Baby & Kids'),
  ('Health & Wellness'), ('Office & Stationery'), ('Pets'), ('Travel & Adventure')
ON CONFLICT DO NOTHING;

-- Seed sustainability filters
INSERT INTO sustainability_filters (name) VALUES
  ('plastic-free'), ('compostable'), ('vegan'), ('recycled-materials'),
  ('biodegradable'), ('organic'), ('fair-trade'), ('carbon-neutral'),
  ('zero-waste'), ('cruelty-free'), ('upcycled'), ('natural-ingredients')
ON CONFLICT DO NOTHING;