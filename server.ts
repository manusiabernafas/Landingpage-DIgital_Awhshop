import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import dotenv from 'dotenv';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Resolve SQLite database strictly within the workspace directory
const WORKSPACE_ROOT = process.cwd();
const DEFAULT_DB_DIR = path.resolve(WORKSPACE_ROOT, 'data');
const DEFAULT_DB_PATH = path.resolve(DEFAULT_DB_DIR, 'awshopedia.db');
const SCHEMA_PATH = path.resolve(WORKSPACE_ROOT, 'database', 'schema.sql');

function resolveSafeDbPath(): string {
  const configured = process.env.SQLITE_DB_PATH?.trim();
  if (!configured) return DEFAULT_DB_PATH;
  const resolved = path.resolve(WORKSPACE_ROOT, configured);
  if (!resolved.startsWith(WORKSPACE_ROOT + path.sep)) {
    return DEFAULT_DB_PATH;
  }
  return resolved;
}

const DB_PATH = resolveSafeDbPath();
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

const ALLOWED_CATEGORIES = new Set([
  'Digital Product',
  'Advertising',
  'Apps Premium',
  'Coffee Vouchers',
]);
const ALLOWED_STATUSES = new Set(['NEW', 'PROCESSING', 'DONE']);
const ALLOWED_STAGE_COLORS = new Set(['#A3E635', '#D97706', '#E879F9', '#FB7185']);

const SEED_CMS_DATA = {
  hero: {
    brandName: 'AWSHOPEDIA',
    badgeText: 'CYBER DROP 24/7 // INSTANT ACCESS',
    headlineLines: [
      { text: 'DIGITAL', outlined: false },
      { text: 'VOUCHERS', outlined: true },
      { text: 'CREATIVE', outlined: false },
      { text: 'POWERHOUSE', outlined: true },
    ],
    subtitle:
      'One-stop studio for instant coffee vouchers, premium creative apps, digital assets, and high-converting ad campaigns.',
    scriptAccent: 'Freshly brewed & instantly delivered *',
    ctaLabel: 'CLAIM DROP NOW',
    bottomBanner:
      'KOPI KENANGAN 40% OFF  *  TOMORO COFFEE BUNDLE  *  FORE SPECIALTY PASS  *  STARBUCKS E-GIFT  *  META & TIKTOK ADS BOOST  *  APPS PREMIUM LEGAL',
  },
  catalog: [
    {
      id: 'cv-kenangan-01',
      title: 'Kopi Kenangan Mantan — Voucher Reguler',
      category: 'Coffee Vouchers',
      brand: 'Kopi Kenangan',
      price: 16500,
      originalPrice: 28000,
      description:
        'E-voucher outlet nasional untuk Kopi Kenangan Mantan / Thai Tea ukuran Reguler. Berlaku dine-in & pick-up.',
      stock: 48,
      active: true,
      stageColor: '#A3E635',
      codeTag: 'KK-REG',
    },
    {
      id: 'cv-tomoro-01',
      title: 'Tomoro Coffee — Oat Latte & Aren Pass',
      category: 'Coffee Vouchers',
      brand: 'Tomoro Coffee',
      price: 15000,
      originalPrice: 26000,
      description:
        'Kode voucher redeem langsung di aplikasi Tomoro Coffee. Berlaku untuk semua seri Cloud & Aren Latte.',
      stock: 65,
      active: true,
      stageColor: '#D97706',
      codeTag: 'TMR-PASS',
    },
    {
      id: 'cv-fore-01',
      title: 'Fore Coffee — Butterscotch Sea Salt Latte',
      category: 'Coffee Vouchers',
      brand: 'Fore Coffee',
      price: 22000,
      originalPrice: 35000,
      description:
        'Diskon spesial minuman signature Fore Coffee ukuran Regular/Large via kode voucher digital.',
      stock: 34,
      active: true,
      stageColor: '#E879F9',
      codeTag: 'FORE-SIG',
    },
    {
      id: 'cv-sbux-01',
      title: 'Starbucks — Grande Handcrafted E-Voucher',
      category: 'Coffee Vouchers',
      brand: 'Starbucks',
      price: 39000,
      originalPrice: 62000,
      description:
        'E-voucher resmi Starbucks Indonesia untuk minuman Grande pilihan (Cold Brew, Caramel Macchiato, Matcha).',
      stock: 22,
      active: true,
      stageColor: '#FB7185',
      codeTag: 'SBUX-GR',
    },
    {
      id: 'dp-ui-kit-01',
      title: 'Y2K Brutalist Figma & Framer Kit',
      category: 'Digital Product',
      brand: 'Awshopedia Studio',
      price: 149000,
      originalPrice: 299000,
      description:
        '85+ komponen UI Acid-Brutalist, grid wireframe, stiker vektor Y2K, dan template landing page siap publish.',
      stock: 999,
      active: true,
      stageColor: '#A3E635',
      codeTag: 'DP-Y2K',
    },
    {
      id: 'dp-notion-os-01',
      title: 'Creator Commerce Notion OS v3',
      category: 'Digital Product',
      brand: 'Awshopedia Studio',
      price: 89000,
      originalPrice: 175000,
      description:
        'Sistem manajemen konten, pipeline klien, invoice otomatis, dan tracker campaign iklan dalam satu workspace.',
      stock: 999,
      active: true,
      stageColor: '#E879F9',
      codeTag: 'DP-NOS',
    },
    {
      id: 'ad-tiktok-01',
      title: 'TikTok & Reels Viral Spark Sprint',
      category: 'Advertising',
      brand: 'Awshopedia Ads',
      price: 750000,
      originalPrice: 1200000,
      description:
        'Setup pixel, 3 variasi hook video script, riset audiens kompetitor, dan optimasi ROAS selama 14 hari.',
      stock: 10,
      active: true,
      stageColor: '#FB7185',
      codeTag: 'AD-TTK',
    },
    {
      id: 'ad-meta-01',
      title: 'Meta Ads Conversion Funnel Setup',
      category: 'Advertising',
      brand: 'Awshopedia Ads',
      price: 950000,
      originalPrice: 1500000,
      description:
        'Kampanye retargeting IG & FB lengkap dengan copywriting brutalist dan laporan mingguan real-time.',
      stock: 8,
      active: true,
      stageColor: '#D97706',
      codeTag: 'AD-META',
    },
    {
      id: 'ap-canva-01',
      title: 'Canva Pro Team Seat — 12 Months',
      category: 'Apps Premium',
      brand: 'Canva',
      price: 55000,
      originalPrice: 180000,
      description:
        'Akses penuh Brand Kit, Magic Resize, Background Remover, dan jutaan aset premium via invite email resmi.',
      stock: 40,
      active: true,
      stageColor: '#A3E635',
      codeTag: 'APP-CNV',
    },
    {
      id: 'ap-capcut-01',
      title: 'CapCut Pro Creator — Private 1 Month',
      category: 'Apps Premium',
      brand: 'CapCut',
      price: 38000,
      originalPrice: 79000,
      description:
        'Akun private full garansi dengan fitur AI auto-caption, 4K export tanpa watermark, dan efek Y2K Pro.',
      stock: 27,
      active: true,
      stageColor: '#E879F9',
      codeTag: 'APP-CCP',
    },
  ],
  traits: {
    colors: [
      { id: 'col-acid', label: 'ACID LIME', sublabel: '#D4FF33 High-Volt', value: '#D4FF33', swatchHex: '#D4FF33' },
      { id: 'col-purple', label: 'HYPER VIOLET', sublabel: '#7C3AED Stage Glow', value: '#7C3AED', swatchHex: '#7C3AED' },
      { id: 'col-amber', label: 'ESPRESSO AMBER', sublabel: '#D97706 Roast Gold', value: '#D97706', swatchHex: '#D97706' },
      { id: 'col-rose', label: 'CHROME PINK', sublabel: '#FB7185 Cyber Pop', value: '#FB7185', swatchHex: '#FB7185' },
    ],
    outfits: [
      { id: 'out-kenangan', label: 'KENANGAN PACK', sublabel: '2x Kopi Kenangan + Sticker', value: 'Kopi Kenangan Combo' },
      { id: 'out-tomoro', label: 'TOMORO FUEL', sublabel: 'Oat Latte + Canva Pro 1Mo', value: 'Tomoro Creator Fuel' },
      { id: 'out-fore', label: 'FORE STUDIO', sublabel: 'Fore Signature + UI Kit', value: 'Fore Design Pass' },
      { id: 'out-sbux', label: 'SBUX VIP ADS', sublabel: 'Starbucks Grande + Ad Audit', value: 'Starbucks Agency Drop' },
    ],
    attitudes: [
      { id: 'att-instant', label: 'FLASH 3 MIN', sublabel: 'Auto-send kode ke WhatsApp', value: 'Instant Delivery' },
      { id: 'att-gift', label: 'GIFT WRAPPED', sublabel: 'Custom Y2K e-card untuk teman', value: 'Gift Mode' },
      { id: 'att-agency', label: 'PRO SUPPORT', sublabel: 'Konsultasi 1-on-1 & invoice', value: 'Agency Priority' },
    ],
  },
};

const SEED_ORDERS = [
  {
    id: 'ORD-9041',
    customerName: 'Nadia Kusuma',
    contact: '0812-8840-2219',
    itemId: 'cv-kenangan-01',
    itemTitle: 'Kopi Kenangan Mantan — Voucher Reguler',
    category: 'Coffee Vouchers',
    quantity: 3,
    totalAmount: 49500,
    notes: 'Tolong kirim 3 kode terpisah untuk tim desain ya.',
    createdAt: '2026-12-15T07:12:00.000Z',
    status: 'NEW',
    source: 'Turntable Drop',
  },
  {
    id: 'ORD-9040',
    customerName: 'Raka Pratama',
    contact: '@rakapratama.id',
    itemId: 'ad-tiktok-01',
    itemTitle: 'TikTok & Reels Viral Spark Sprint',
    category: 'Advertising',
    quantity: 1,
    totalAmount: 750000,
    notes: 'Brand skincare lokal, target launch minggu depan.',
    createdAt: '2026-12-15T05:45:00.000Z',
    status: 'PROCESSING',
    source: 'Catalog Checkout',
  },
  {
    id: 'ORD-9039',
    customerName: 'Clarissa Tan',
    contact: 'clarissa@studio88.co',
    itemId: 'cv-sbux-01',
    itemTitle: 'Starbucks — Grande Handcrafted E-Voucher',
    category: 'Coffee Vouchers',
    quantity: 2,
    totalAmount: 78000,
    notes: 'Gift Mode dengan pesan: Happy Launch Day!',
    createdAt: '2026-12-14T16:20:00.000Z',
    status: 'DONE',
    source: 'Live Preview',
  },
  {
    id: 'ORD-9038',
    customerName: 'Bagas Wijaya',
    contact: '0856-9120-4402',
    itemId: 'ap-canva-01',
    itemTitle: 'Canva Pro Team Seat — 12 Months',
    category: 'Apps Premium',
    quantity: 1,
    totalAmount: 55000,
    notes: 'Email invite: bagas.wijaya@gmail.com',
    createdAt: '2026-12-14T11:05:00.000Z',
    status: 'DONE',
    source: 'Catalog Checkout',
  },
];

// Initialize SQLite database
const db = new DatabaseSync(DB_PATH);

function initializeSchemaAndSeed(forceReset = false) {
  if (fs.existsSync(SCHEMA_PATH)) {
    const schemaSql = fs.readFileSync(SCHEMA_PATH, 'utf8');
    db.exec(schemaSql);
  } else {
    db.exec(`
      PRAGMA foreign_keys = ON;
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS cms_config (
        id TEXT PRIMARY KEY,
        hero_json TEXT NOT NULL,
        traits_json TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS catalog_items (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        category TEXT NOT NULL,
        brand TEXT NOT NULL,
        price INTEGER NOT NULL,
        original_price INTEGER,
        description TEXT NOT NULL DEFAULT '',
        stock INTEGER NOT NULL DEFAULT 0,
        active INTEGER NOT NULL DEFAULT 1,
        stage_color TEXT NOT NULL DEFAULT '#A3E635',
        code_tag TEXT NOT NULL DEFAULT 'ITEM',
        sort_order INTEGER NOT NULL DEFAULT 0,
        updated_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS orders (
        id TEXT PRIMARY KEY,
        customer_name TEXT NOT NULL,
        contact TEXT NOT NULL,
        item_id TEXT NOT NULL DEFAULT 'custom',
        item_title TEXT NOT NULL,
        category TEXT NOT NULL DEFAULT 'Digital Product',
        quantity INTEGER NOT NULL DEFAULT 1,
        total_amount INTEGER NOT NULL DEFAULT 0,
        notes TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'NEW',
        source TEXT NOT NULL DEFAULT 'Live Preview'
      );
    `);
  }

  const now = new Date().toISOString();
  const existingCfg = db.prepare('SELECT id FROM cms_config WHERE id = ?').get('main');

  if (forceReset || !existingCfg) {
    db.exec('BEGIN');
    try {
      db.prepare('DELETE FROM cms_config').run();
      db.prepare('DELETE FROM catalog_items').run();
      db.prepare('DELETE FROM orders').run();

      db.prepare(
        'INSERT INTO cms_config (id, hero_json, traits_json, updated_at) VALUES (?, ?, ?, ?)',
      ).run('main', JSON.stringify(SEED_CMS_DATA.hero), JSON.stringify(SEED_CMS_DATA.traits), now);

      const insertItem = db.prepare(`
        INSERT INTO catalog_items
          (id, title, category, brand, price, original_price, description, stock, active, stage_color, code_tag, sort_order, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      SEED_CMS_DATA.catalog.forEach((item, idx) => {
        insertItem.run(
          item.id,
          item.title,
          item.category,
          item.brand,
          item.price,
          item.originalPrice ?? null,
          item.description,
          item.stock,
          item.active ? 1 : 0,
          item.stageColor,
          item.codeTag,
          idx,
          now,
        );
      });

      const insertOrder = db.prepare(`
        INSERT INTO orders
          (id, customer_name, contact, item_id, item_title, category, quantity, total_amount, notes, created_at, status, source)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      SEED_ORDERS.forEach((o) => {
        insertOrder.run(
          o.id,
          o.customerName,
          o.contact,
          o.itemId,
          o.itemTitle,
          o.category,
          o.quantity,
          o.totalAmount,
          o.notes,
          o.createdAt,
          o.status,
          o.source,
        );
      });

      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  }
}

initializeSchemaAndSeed(false);

function readCmsFromDb() {
  const cfgRow = db
    .prepare('SELECT hero_json, traits_json, updated_at FROM cms_config WHERE id = ?')
    .get('main') as { hero_json: string; traits_json: string; updated_at: string } | undefined;

  const catalogRows = db
    .prepare(
      'SELECT id, title, category, brand, price, original_price, description, stock, active, stage_color, code_tag FROM catalog_items ORDER BY sort_order ASC, id ASC',
    )
    .all() as Array<Record<string, unknown>>;

  return {
    hero: cfgRow ? JSON.parse(cfgRow.hero_json) : SEED_CMS_DATA.hero,
    traits: cfgRow ? JSON.parse(cfgRow.traits_json) : SEED_CMS_DATA.traits,
    catalog: catalogRows.map((row) => ({
      id: String(row.id),
      title: String(row.title),
      category: String(row.category),
      brand: String(row.brand),
      price: Number(row.price),
      originalPrice: row.original_price !== null && row.original_price !== undefined ? Number(row.original_price) : undefined,
      description: String(row.description || ''),
      stock: Number(row.stock ?? 0),
      active: Number(row.active) === 1,
      stageColor: String(row.stage_color || '#A3E635'),
      codeTag: String(row.code_tag || 'ITEM'),
    })),
    updatedAt: cfgRow?.updated_at || new Date().toISOString(),
  };
}

function readOrdersFromDb() {
  const rows = db
    .prepare(
      'SELECT id, customer_name, contact, item_id, item_title, category, quantity, total_amount, notes, created_at, status, source FROM orders ORDER BY created_at DESC',
    )
    .all() as Array<Record<string, unknown>>;

  return rows.map((r) => ({
    id: String(r.id),
    customerName: String(r.customer_name),
    contact: String(r.contact),
    itemId: String(r.item_id),
    itemTitle: String(r.item_title),
    category: String(r.category),
    quantity: Number(r.quantity || 1),
    totalAmount: Number(r.total_amount || 0),
    notes: String(r.notes || ''),
    createdAt: String(r.created_at),
    status: String(r.status || 'NEW'),
    source: String(r.source || 'SQLite'),
  }));
}

function safeString(val: unknown, maxLen: number, fallback = ''): string {
  if (typeof val !== 'string') return fallback;
  return val.trim().slice(0, maxLen);
}

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '2mb' }));

// Health check & DB telemetry
app.get('/api/health', (_req, res) => {
  try {
    const catalogCount = (db.prepare('SELECT COUNT(*) AS cnt FROM catalog_items').get() as { cnt: number }).cnt;
    const ordersCount = (db.prepare('SELECT COUNT(*) AS cnt FROM orders').get() as { cnt: number }).cnt;
    const stat = fs.existsSync(DB_PATH) ? fs.statSync(DB_PATH) : null;
    res.json({
      ok: true,
      engine: 'SQLite (node:sqlite)',
      databaseFile: path.relative(WORKSPACE_ROOT, DB_PATH),
      sizeBytes: stat?.size ?? 0,
      catalogCount,
      ordersCount,
    });
  } catch {
    res.status(500).json({ ok: false, error: 'Database health check failed' });
  }
});

// Get full CMS data
app.get('/api/cms', (_req, res) => {
  try {
    res.json(readCmsFromDb());
  } catch {
    res.status(500).json({ error: 'Failed to load CMS data from SQLite' });
  }
});

// Save full CMS data atomically
app.put('/api/cms', (req, res) => {
  const body = req.body as Record<string, unknown> | undefined;
  if (!body || typeof body.hero !== 'object' || !Array.isArray(body.catalog) || typeof body.traits !== 'object') {
    res.status(400).json({ error: 'Invalid CMS payload structure' });
    return;
  }

  const updatedAt = new Date().toISOString();
  db.exec('BEGIN');
  try {
    db.prepare(
      `INSERT INTO cms_config (id, hero_json, traits_json, updated_at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         hero_json = excluded.hero_json,
         traits_json = excluded.traits_json,
         updated_at = excluded.updated_at`,
    ).run('main', JSON.stringify(body.hero), JSON.stringify(body.traits), updatedAt);

    db.prepare('DELETE FROM catalog_items').run();
    const insertItem = db.prepare(`
      INSERT INTO catalog_items
        (id, title, category, brand, price, original_price, description, stock, active, stage_color, code_tag, sort_order, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    body.catalog.forEach((raw, idx) => {
      const item = raw as Record<string, unknown>;
      const id = safeString(item.id, 100, `item-${idx}`);
      const title = safeString(item.title, 200, 'Untitled Drop');
      const category = ALLOWED_CATEGORIES.has(String(item.category))
        ? String(item.category)
        : 'Digital Product';
      const brand = safeString(item.brand, 100, 'Awshopedia');
      const price = Math.max(0, Math.round(Number(item.price) || 0));
      const originalPrice =
        item.originalPrice !== undefined && item.originalPrice !== null && item.originalPrice !== ''
          ? Math.max(0, Math.round(Number(item.originalPrice) || 0))
          : null;
      const description = safeString(item.description, 1000, '');
      const stock = Math.max(0, Math.round(Number(item.stock) || 0));
      const active = item.active ? 1 : 0;
      const stageColor = ALLOWED_STAGE_COLORS.has(String(item.stageColor))
        ? String(item.stageColor)
        : '#A3E635';
      const codeTag = safeString(item.codeTag, 30, 'DROP').toUpperCase();

      insertItem.run(
        id,
        title,
        category,
        brand,
        price,
        originalPrice,
        description,
        stock,
        active,
        stageColor,
        codeTag,
        idx,
        updatedAt,
      );
    });

    db.exec('COMMIT');
    res.json(readCmsFromDb());
  } catch {
    db.exec('ROLLBACK');
    res.status(500).json({ error: 'Failed to save CMS data to SQLite' });
  }
});

// Orders list
app.get('/api/orders', (_req, res) => {
  try {
    res.json(readOrdersFromDb());
  } catch {
    res.status(500).json({ error: 'Failed to fetch orders from SQLite' });
  }
});

// Create order
app.post('/api/orders', (req, res) => {
  const body = req.body as Record<string, unknown> | undefined;
  if (!body) {
    res.status(400).json({ error: 'Missing order body' });
    return;
  }

  const customerName = safeString(body.customerName, 140);
  const contact = safeString(body.contact, 160);
  if (!customerName || !contact) {
    res.status(400).json({ error: 'customerName and contact are required' });
    return;
  }

  const id = safeString(body.id, 60, `ORD-${Math.floor(1000 + Math.random() * 9000)}`);
  const itemId = safeString(body.itemId, 100, 'custom');
  const itemTitle = safeString(body.itemTitle, 200, 'Custom Order');
  const category = ALLOWED_CATEGORIES.has(String(body.category))
    ? String(body.category)
    : safeString(body.category, 80, 'Digital Product');
  const quantity = Math.max(1, Math.min(999, Math.round(Number(body.quantity) || 1)));
  const totalAmount = Math.max(0, Math.round(Number(body.totalAmount) || 0));
  const notes = safeString(body.notes, 1000, '');
  const createdAt = safeString(body.createdAt, 60, new Date().toISOString());
  const status = ALLOWED_STATUSES.has(String(body.status)) ? String(body.status) : 'NEW';
  const source = safeString(body.source, 80, 'Live Preview');

  try {
    db.prepare(`
      INSERT INTO orders
        (id, customer_name, contact, item_id, item_title, category, quantity, total_amount, notes, created_at, status, source)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, customerName, contact, itemId, itemTitle, category, quantity, totalAmount, notes, createdAt, status, source);
    res.status(201).json(readOrdersFromDb());
  } catch {
    res.status(500).json({ error: 'Failed to create order in SQLite' });
  }
});

// Update order status
app.patch('/api/orders/:id', (req, res) => {
  const orderId = safeString(req.params.id, 60);
  const status = String((req.body as Record<string, unknown> | undefined)?.status || '');
  if (!orderId || !ALLOWED_STATUSES.has(status)) {
    res.status(400).json({ error: 'Valid order ID and status (NEW | PROCESSING | DONE) required' });
    return;
  }

  try {
    const info = db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, orderId);
    if (info.changes === 0) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }
    res.json(readOrdersFromDb());
  } catch {
    res.status(500).json({ error: 'Failed to update order status in SQLite' });
  }
});

// Delete order
app.delete('/api/orders/:id', (req, res) => {
  const orderId = safeString(req.params.id, 60);
  if (!orderId) {
    res.status(400).json({ error: 'Order ID required' });
    return;
  }
  try {
    db.prepare('DELETE FROM orders WHERE id = ?').run(orderId);
    res.json(readOrdersFromDb());
  } catch {
    res.status(500).json({ error: 'Failed to delete order from SQLite' });
  }
});

// Reset SQLite database to Awshopedia defaults
app.post('/api/reset', (_req, res) => {
  try {
    initializeSchemaAndSeed(true);
    res.json({
      ok: true,
      cms: readCmsFromDb(),
      orders: readOrdersFromDb(),
    });
  } catch {
    res.status(500).json({ error: 'Failed to reset SQLite database' });
  }
});

// Vite dev middleware or static production serving
async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(WORKSPACE_ROOT, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AWSHOPEDIA CMS STUDIO server listening on http://localhost:${PORT}`);
    console.log(`SQLite database ready at ${DB_PATH}`);
  });
}

startServer();
