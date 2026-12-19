import { DEFAULT_BACKEND_CONFIG, DEFAULT_CMS_DATA, DEFAULT_ORDERS } from '../data/defaultCmsData';

const STORAGE_KEYS = {
  CMS_DATA: 'awshopedia_cms_data_v1',
  ORDERS: 'awshopedia_cms_orders_v1',
  BACKEND_CONFIG: 'awshopedia_backend_config_v1',
};

function cloneData(value) {
  return JSON.parse(JSON.stringify(value));
}

function getLocalCmsData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CMS_DATA);
    if (!raw) {
      const seed = cloneData(DEFAULT_CMS_DATA);
      localStorage.setItem(STORAGE_KEYS.CMS_DATA, JSON.stringify(seed));
      return seed;
    }
    return JSON.parse(raw);
  } catch {
    return cloneData(DEFAULT_CMS_DATA);
  }
}

function setLocalCmsData(data) {
  try {
    localStorage.setItem(STORAGE_KEYS.CMS_DATA, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors safely
  }
}

function getLocalOrders() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ORDERS);
    if (!raw) {
      const seed = cloneData(DEFAULT_ORDERS);
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(seed));
      return seed;
    }
    return JSON.parse(raw);
  } catch {
    return cloneData(DEFAULT_ORDERS);
  }
}

function setLocalOrders(orders) {
  try {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  } catch {
    // Ignore storage quota errors safely
  }
}

export function loadBackendConfig() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.BACKEND_CONFIG);
    if (!raw) return cloneData(DEFAULT_BACKEND_CONFIG);
    const parsed = JSON.parse(raw);
    return {
      ...cloneData(DEFAULT_BACKEND_CONFIG),
      ...parsed,
      sqlite: { ...DEFAULT_BACKEND_CONFIG.sqlite, ...(parsed.sqlite || {}) },
      sheets: { ...DEFAULT_BACKEND_CONFIG.sheets, ...(parsed.sheets || {}) },
      supabase: { ...DEFAULT_BACKEND_CONFIG.supabase, ...(parsed.supabase || {}) },
      firebase: { ...DEFAULT_BACKEND_CONFIG.firebase, ...(parsed.firebase || {}) },
    };
  } catch {
    return cloneData(DEFAULT_BACKEND_CONFIG);
  }
}

export function saveBackendConfig(config) {
  try {
    localStorage.setItem(STORAGE_KEYS.BACKEND_CONFIG, JSON.stringify(config));
  } catch {
    // Ignore storage errors
  }
  return config;
}

// ============================================================================
// 1B. SQLITE DATABASE REST ADAPTER (/api/* backed by Node 22 node:sqlite)
// ============================================================================

function getSqliteBaseUrl(sqliteConfig) {
  const custom = sqliteConfig?.apiBaseUrl?.trim() || '';
  return custom ? custom.replace(/\/$/, '') : '';
}

export async function fetchSqliteHealth(sqliteConfig) {
  try {
    const base = getSqliteBaseUrl(sqliteConfig);
    const res = await fetch(`${base}/api/health`, {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) throw new Error(`SQLite API HTTP ${res.status}`);
    const json = await res.json();
    return { ok: true, data: json };
  } catch (error) {
    return {
      ok: false,
      reason: error instanceof Error ? error.message : 'SQLite API unreachable',
      data: null,
    };
  }
}

async function fetchSqliteCms(sqliteConfig) {
  try {
    const base = getSqliteBaseUrl(sqliteConfig);
    const res = await fetch(`${base}/api/cms`, {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) throw new Error(`SQLite GET /api/cms HTTP ${res.status}`);
    const json = await res.json();
    return { ok: true, data: json };
  } catch (error) {
    return {
      ok: false,
      reason: error instanceof Error ? error.message : 'SQLite CMS load failed',
      data: null,
    };
  }
}

async function saveSqliteCms(sqliteConfig, cmsData) {
  try {
    const base = getSqliteBaseUrl(sqliteConfig);
    const res = await fetch(`${base}/api/cms`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cmsData),
    });
    if (!res.ok) throw new Error(`SQLite PUT /api/cms HTTP ${res.status}`);
    const json = await res.json();
    return { ok: true, data: json };
  } catch (error) {
    return {
      ok: false,
      reason: error instanceof Error ? error.message : 'SQLite CMS save failed',
      data: null,
    };
  }
}

async function fetchSqliteOrders(sqliteConfig) {
  try {
    const base = getSqliteBaseUrl(sqliteConfig);
    const res = await fetch(`${base}/api/orders`, {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) throw new Error(`SQLite GET /api/orders HTTP ${res.status}`);
    const json = await res.json();
    return { ok: true, data: json };
  } catch (error) {
    return {
      ok: false,
      reason: error instanceof Error ? error.message : 'SQLite orders load failed',
      data: null,
    };
  }
}

// ============================================================================
// 2. GOOGLE APPS SCRIPT + GOOGLE SHEETS REST ADAPTER
// ============================================================================

export async function fetchFromSheets(baseUrl, sheetName) {
  if (!baseUrl || !baseUrl.trim()) {
    return {
      ok: false,
      reason: 'Google Apps Script URL is empty. Falling back to LocalStorage.',
      data: null,
    };
  }

  try {
    const separator = baseUrl.includes('?') ? '&' : '?';
    const url = `${baseUrl.trim()}${separator}sheet=${encodeURIComponent(sheetName)}`;
    const res = await fetch(url, {
      method: 'GET',
      mode: 'cors',
      headers: { Accept: 'application/json' },
    });

    if (!res.ok) {
      throw new Error(`Sheets HTTP ${res.status}`);
    }
    const json = await res.json();
    return { ok: true, data: json };
  } catch (error) {
    return {
      ok: false,
      reason: error instanceof Error ? error.message : 'Sheets fetch error',
      data: null,
    };
  }
}

export async function postToSheets(baseUrl, payload) {
  if (!baseUrl || !baseUrl.trim()) {
    return {
      ok: false,
      reason: 'Google Apps Script URL is empty. Saved to LocalStorage.',
      data: null,
    };
  }

  try {
    const res = await fetch(baseUrl.trim(), {
      method: 'POST',
      mode: 'cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      throw new Error(`Sheets POST HTTP ${res.status}`);
    }
    const json = await res.json();
    return { ok: true, data: json };
  } catch (error) {
    return {
      ok: false,
      reason: error instanceof Error ? error.message : 'Sheets post error',
      data: null,
    };
  }
}

// ============================================================================
// 3. SUPABASE REST ADAPTER
// ============================================================================

function getSupabaseHeaders(anonKey) {
  return {
    apikey: anonKey,
    Authorization: `Bearer ${anonKey}`,
    'Content-Type': 'application/json',
    Prefer: 'return=representation',
  };
}

async function fetchSupabaseCms(supabase) {
  if (!supabase?.url?.trim() || !supabase?.anonKey?.trim()) {
    return { ok: false, reason: 'Supabase URL or Anon Key missing.' };
  }

  try {
    const base = supabase.url.trim().replace(/\/$/, '');
    const headers = getSupabaseHeaders(supabase.anonKey.trim());
    const [configRes, catalogRes] = await Promise.all([
      fetch(`${base}/rest/v1/cms_config?id=eq.main&select=*`, { headers }),
      fetch(`${base}/rest/v1/catalog_items?select=*&order=id.asc`, { headers }),
    ]);

    if (!configRes.ok) throw new Error(`Supabase cms_config HTTP ${configRes.status}`);
    const configRows = await configRes.json();
    const catalogRows = catalogRes.ok ? await catalogRes.json() : [];

    if (!Array.isArray(configRows) || configRows.length === 0) {
      return { ok: false, reason: 'No cms_config row found in Supabase.' };
    }

    const row = configRows[0];
    const parsedCms = {
      hero: row.hero || DEFAULT_CMS_DATA.hero,
      traits: row.traits || DEFAULT_CMS_DATA.traits,
      catalog:
        Array.isArray(catalogRows) && catalogRows.length > 0
          ? catalogRows.map((item) => ({
              id: item.id,
              title: item.title,
              category: item.category,
              brand: item.brand,
              price: Number(item.price),
              originalPrice: item.original_price ? Number(item.original_price) : undefined,
              description: item.description || '',
              stock: Number(item.stock ?? 0),
              active: Boolean(item.active),
              stageColor: item.stage_color || '#A3E635',
              codeTag: item.code_tag || 'ITEM',
            }))
          : DEFAULT_CMS_DATA.catalog,
      updatedAt: row.updated_at || new Date().toISOString(),
    };

    return { ok: true, data: parsedCms };
  } catch (error) {
    return {
      ok: false,
      reason: error instanceof Error ? error.message : 'Supabase fetch failed',
    };
  }
}

async function saveSupabaseCms(supabase, cmsData) {
  if (!supabase?.url?.trim() || !supabase?.anonKey?.trim()) {
    return { ok: false, reason: 'Supabase credentials missing.' };
  }

  try {
    const base = supabase.url.trim().replace(/\/$/, '');
    const headers = {
      ...getSupabaseHeaders(supabase.anonKey.trim()),
      Prefer: 'resolution=merge-duplicates,return=representation',
    };

    const configRes = await fetch(`${base}/rest/v1/cms_config`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        id: 'main',
        hero: cmsData.hero,
        traits: cmsData.traits,
        updated_at: cmsData.updatedAt,
      }),
    });

    if (!configRes.ok) throw new Error(`Supabase cms_config save HTTP ${configRes.status}`);

    if (Array.isArray(cmsData.catalog) && cmsData.catalog.length > 0) {
      const catalogPayload = cmsData.catalog.map((item) => ({
        id: item.id,
        title: item.title,
        category: item.category,
        brand: item.brand,
        price: item.price,
        original_price: item.originalPrice ?? null,
        description: item.description,
        stock: item.stock,
        active: item.active,
        stage_color: item.stageColor,
        code_tag: item.codeTag,
      }));
      await fetch(`${base}/rest/v1/catalog_items`, {
        method: 'POST',
        headers,
        body: JSON.stringify(catalogPayload),
      });
    }

    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      reason: error instanceof Error ? error.message : 'Supabase save failed',
    };
  }
}

async function fetchSupabaseOrders(supabase) {
  if (!supabase?.url?.trim() || !supabase?.anonKey?.trim()) {
    return { ok: false, reason: 'Supabase credentials missing.' };
  }
  try {
    const base = supabase.url.trim().replace(/\/$/, '');
    const headers = getSupabaseHeaders(supabase.anonKey.trim());
    const res = await fetch(`${base}/rest/v1/orders?select=*&order=created_at.desc`, { headers });
    if (!res.ok) throw new Error(`Supabase orders HTTP ${res.status}`);
    const rows = await res.json();
    const mapped = (Array.isArray(rows) ? rows : []).map((r) => ({
      id: r.id,
      customerName: r.customer_name,
      contact: r.contact,
      itemId: r.item_id,
      itemTitle: r.item_title,
      category: r.category,
      quantity: Number(r.quantity || 1),
      totalAmount: Number(r.total_amount || 0),
      notes: r.notes || '',
      createdAt: r.created_at,
      status: r.status || 'NEW',
      source: r.source || 'Supabase',
    }));
    return { ok: true, data: mapped };
  } catch (error) {
    return {
      ok: false,
      reason: error instanceof Error ? error.message : 'Supabase orders fetch error',
    };
  }
}

// ============================================================================
// 4. FIREBASE / FIRESTORE REST ADAPTER
// ============================================================================

function toFirestoreValue(val) {
  if (val === null || val === undefined) return { nullValue: null };
  if (typeof val === 'string') return { stringValue: val };
  if (typeof val === 'boolean') return { booleanValue: val };
  if (typeof val === 'number') {
    return Number.isInteger(val) ? { integerValue: String(val) } : { doubleValue: val };
  }
  if (Array.isArray(val)) {
    return { arrayValue: { values: val.map(toFirestoreValue) } };
  }
  if (typeof val === 'object') {
    const fields = {};
    for (const [k, v] of Object.entries(val)) {
      if (v !== undefined) fields[k] = toFirestoreValue(v);
    }
    return { mapValue: { fields } };
  }
  return { stringValue: String(val) };
}

function fromFirestoreValue(val) {
  if (!val || typeof val !== 'object') return null;
  if ('nullValue' in val) return null;
  if ('stringValue' in val) return val.stringValue;
  if ('booleanValue' in val) return val.booleanValue;
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return Number(val.doubleValue);
  if ('arrayValue' in val) {
    return (val.arrayValue.values || []).map(fromFirestoreValue);
  }
  if ('mapValue' in val) {
    const out = {};
    const fields = val.mapValue.fields || {};
    for (const [k, v] of Object.entries(fields)) {
      out[k] = fromFirestoreValue(v);
    }
    return out;
  }
  return null;
}

export async function loadFirestoreDoc(firebaseConfig, collection = 'awshopedia_cms', docId = 'main') {
  if (!firebaseConfig?.projectId?.trim() || !firebaseConfig?.apiKey?.trim()) {
    return {
      ok: false,
      reason: 'Firebase projectId or apiKey not configured. Using LocalStorage fallback.',
      data: null,
    };
  }

  try {
    const projectId = firebaseConfig.projectId.trim();
    const apiKey = firebaseConfig.apiKey.trim();
    const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/${collection}/${docId}?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Firestore GET HTTP ${res.status}`);
    const doc = await res.json();
    const parsed = fromFirestoreValue({ mapValue: { fields: doc.fields || {} } });
    return { ok: true, data: parsed };
  } catch (error) {
    return {
      ok: false,
      reason: error instanceof Error ? error.message : 'Firestore read failed',
      data: null,
    };
  }
}

export async function saveFirestoreDoc(firebaseConfig, collection = 'awshopedia_cms', docId = 'main', data = {}) {
  if (!firebaseConfig?.projectId?.trim() || !firebaseConfig?.apiKey?.trim()) {
    return {
      ok: false,
      reason: 'Firebase projectId or apiKey not configured. Saved locally instead.',
    };
  }

  try {
    const projectId = firebaseConfig.projectId.trim();
    const apiKey = firebaseConfig.apiKey.trim();
    const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/${collection}/${docId}?key=${encodeURIComponent(apiKey)}`;
    const wrapped = toFirestoreValue(data);
    const res = await fetch(url, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields: wrapped.mapValue.fields }),
    });
    if (!res.ok) throw new Error(`Firestore PATCH HTTP ${res.status}`);
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      reason: error instanceof Error ? error.message : 'Firestore write failed',
    };
  }
}

export async function addFirestoreOrder(firebaseConfig, order) {
  return saveFirestoreDoc(firebaseConfig, 'awshopedia_orders', order.id, order);
}

async function fetchFirestoreOrders(firebaseConfig) {
  if (!firebaseConfig?.projectId?.trim() || !firebaseConfig?.apiKey?.trim()) {
    return { ok: false, reason: 'Firebase not configured.' };
  }
  try {
    const projectId = firebaseConfig.projectId.trim();
    const apiKey = firebaseConfig.apiKey.trim();
    const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/awshopedia_orders?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Firestore orders HTTP ${res.status}`);
    const json = await res.json();
    const docs = Array.isArray(json.documents) ? json.documents : [];
    const orders = docs.map((d) => fromFirestoreValue({ mapValue: { fields: d.fields || {} } }));
    return { ok: true, data: orders };
  } catch (error) {
    return {
      ok: false,
      reason: error instanceof Error ? error.message : 'Firestore orders fetch failed',
    };
  }
}

// ============================================================================
// UNIFORM PUBLIC INTERFACE
// ============================================================================

export async function loadCmsData(config = loadBackendConfig()) {
  const provider = config?.provider || 'sqlite';
  const now = new Date().toISOString();

  if (provider === 'sqlite') {
    const res = await fetchSqliteCms(config.sqlite);
    if (res.ok && res.data && res.data.hero) {
      setLocalCmsData(res.data);
      return {
        data: res.data,
        providerUsed: 'sqlite',
        fallbackUsed: false,
        message: 'Loaded CMS state from SQLite (data/awshopedia.db).',
        syncedAt: now,
      };
    }
    return {
      data: getLocalCmsData(),
      providerUsed: 'localStorage',
      fallbackUsed: true,
      message: res.reason || 'SQLite unavailable, using LocalStorage fallback.',
      syncedAt: now,
    };
  }

  if (provider === 'sheets') {
    const res = await fetchFromSheets(config.sheets?.baseUrl, config.sheets?.cmsSheetName || 'cms_config');
    if (res.ok && res.data && res.data.hero) {
      setLocalCmsData(res.data);
      return {
        data: res.data,
        providerUsed: 'sheets',
        fallbackUsed: false,
        message: 'Loaded CMS state from Google Sheets.',
        syncedAt: now,
      };
    }
    return {
      data: getLocalCmsData(),
      providerUsed: 'localStorage',
      fallbackUsed: true,
      message: res.reason || 'Sheets fallback to LocalStorage',
      syncedAt: now,
    };
  }

  if (provider === 'supabase') {
    const res = await fetchSupabaseCms(config.supabase);
    if (res.ok && res.data) {
      setLocalCmsData(res.data);
      return {
        data: res.data,
        providerUsed: 'supabase',
        fallbackUsed: false,
        message: 'Loaded CMS state from Supabase REST.',
        syncedAt: now,
      };
    }
    return {
      data: getLocalCmsData(),
      providerUsed: 'localStorage',
      fallbackUsed: true,
      message: res.reason || 'Supabase fallback to LocalStorage',
      syncedAt: now,
    };
  }

  if (provider === 'firebase') {
    const res = await loadFirestoreDoc(config.firebase, 'awshopedia_cms', 'main');
    if (res.ok && res.data && res.data.hero) {
      setLocalCmsData(res.data);
      return {
        data: res.data,
        providerUsed: 'firebase',
        fallbackUsed: false,
        message: 'Loaded CMS state from Firebase Firestore.',
        syncedAt: now,
      };
    }
    return {
      data: getLocalCmsData(),
      providerUsed: 'localStorage',
      fallbackUsed: true,
      message: res.reason || 'Firestore fallback to LocalStorage',
      syncedAt: now,
    };
  }

  return {
    data: getLocalCmsData(),
    providerUsed: 'localStorage',
    fallbackUsed: false,
    message: 'LocalStorage Engine Active.',
    syncedAt: now,
  };
}

export async function saveCmsData(cmsData, config = loadBackendConfig()) {
  const provider = config?.provider || 'sqlite';
  const payload = {
    ...cmsData,
    updatedAt: new Date().toISOString(),
  };
  setLocalCmsData(payload);

  if (provider === 'sqlite') {
    const res = await saveSqliteCms(config.sqlite, payload);
    return {
      data: res.ok && res.data ? res.data : payload,
      providerUsed: res.ok ? 'sqlite' : 'localStorage',
      fallbackUsed: !res.ok,
      message: res.ok
        ? 'Synced CMS state to SQLite (data/awshopedia.db).'
        : res.reason || 'SQLite save fallback to LocalStorage.',
      syncedAt: payload.updatedAt,
    };
  }

  if (provider === 'sheets') {
    const res = await postToSheets(config.sheets?.baseUrl, {
      action: 'saveCms',
      sheet: config.sheets?.cmsSheetName || 'cms_config',
      data: payload,
    });
    return {
      data: payload,
      providerUsed: res.ok ? 'sheets' : 'localStorage',
      fallbackUsed: !res.ok,
      message: res.ok ? 'Synced CMS state to Google Sheets.' : res.reason,
      syncedAt: payload.updatedAt,
    };
  }

  if (provider === 'supabase') {
    const res = await saveSupabaseCms(config.supabase, payload);
    return {
      data: payload,
      providerUsed: res.ok ? 'supabase' : 'localStorage',
      fallbackUsed: !res.ok,
      message: res.ok ? 'Synced CMS state to Supabase.' : res.reason,
      syncedAt: payload.updatedAt,
    };
  }

  if (provider === 'firebase') {
    const res = await saveFirestoreDoc(config.firebase, 'awshopedia_cms', 'main', payload);
    return {
      data: payload,
      providerUsed: res.ok ? 'firebase' : 'localStorage',
      fallbackUsed: !res.ok,
      message: res.ok ? 'Synced CMS state to Firestore.' : res.reason,
      syncedAt: payload.updatedAt,
    };
  }

  return {
    data: payload,
    providerUsed: 'localStorage',
    fallbackUsed: false,
    message: 'Saved to LocalStorage Engine.',
    syncedAt: payload.updatedAt,
  };
}

export async function fetchOrders(config = loadBackendConfig()) {
  const provider = config?.provider || 'sqlite';
  const now = new Date().toISOString();

  if (provider === 'sqlite') {
    const res = await fetchSqliteOrders(config.sqlite);
    if (res.ok && Array.isArray(res.data)) {
      setLocalOrders(res.data);
      return {
        data: res.data,
        providerUsed: 'sqlite',
        fallbackUsed: false,
        message: 'Fetched orders from SQLite (data/awshopedia.db).',
        syncedAt: now,
      };
    }
    return {
      data: getLocalOrders(),
      providerUsed: 'localStorage',
      fallbackUsed: true,
      message: res.reason || 'SQLite orders fallback to LocalStorage.',
      syncedAt: now,
    };
  }

  if (provider === 'sheets') {
    const res = await fetchFromSheets(config.sheets?.baseUrl, config.sheets?.ordersSheetName || 'orders');
    if (res.ok && Array.isArray(res.data)) {
      setLocalOrders(res.data);
      return {
        data: res.data,
        providerUsed: 'sheets',
        fallbackUsed: false,
        message: 'Fetched orders from Google Sheets.',
        syncedAt: now,
      };
    }
    return {
      data: getLocalOrders(),
      providerUsed: 'localStorage',
      fallbackUsed: true,
      message: res.reason || 'Sheets fallback to LocalStorage',
      syncedAt: now,
    };
  }

  if (provider === 'supabase') {
    const res = await fetchSupabaseOrders(config.supabase);
    if (res.ok && Array.isArray(res.data)) {
      setLocalOrders(res.data);
      return {
        data: res.data,
        providerUsed: 'supabase',
        fallbackUsed: false,
        message: 'Fetched orders from Supabase.',
        syncedAt: now,
      };
    }
    return {
      data: getLocalOrders(),
      providerUsed: 'localStorage',
      fallbackUsed: true,
      message: res.reason || 'Supabase fallback to LocalStorage',
      syncedAt: now,
    };
  }

  if (provider === 'firebase') {
    const res = await fetchFirestoreOrders(config.firebase);
    if (res.ok && Array.isArray(res.data) && res.data.length > 0) {
      const sorted = [...res.data].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      setLocalOrders(sorted);
      return {
        data: sorted,
        providerUsed: 'firebase',
        fallbackUsed: false,
        message: 'Fetched orders from Firestore.',
        syncedAt: now,
      };
    }
    return {
      data: getLocalOrders(),
      providerUsed: 'localStorage',
      fallbackUsed: true,
      message: res.reason || 'Firestore fallback to LocalStorage',
      syncedAt: now,
    };
  }

  return {
    data: getLocalOrders(),
    providerUsed: 'localStorage',
    fallbackUsed: false,
    message: 'Orders loaded from LocalStorage.',
    syncedAt: now,
  };
}

export async function createOrder(orderInput, config = loadBackendConfig()) {
  const existing = getLocalOrders();
  const newOrder = {
    id: orderInput.id || `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
    customerName: orderInput.customerName || 'Guest Buyer',
    contact: orderInput.contact || '-',
    itemId: orderInput.itemId || 'custom',
    itemTitle: orderInput.itemTitle || 'Custom Order',
    category: orderInput.category || 'Digital Product',
    quantity: Number(orderInput.quantity || 1),
    totalAmount: Number(orderInput.totalAmount || 0),
    notes: orderInput.notes || '',
    createdAt: orderInput.createdAt || new Date().toISOString(),
    status: orderInput.status || 'NEW',
    source: orderInput.source || 'Live Preview',
  };

  const nextOrders = [newOrder, ...existing];
  setLocalOrders(nextOrders);

  const provider = config?.provider || 'sqlite';
  if (provider === 'sqlite') {
    try {
      const base = getSqliteBaseUrl(config.sqlite);
      const res = await fetch(`${base}/api/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newOrder),
      });
      if (!res.ok) throw new Error(`SQLite POST /api/orders HTTP ${res.status}`);
      const rows = await res.json();
      setLocalOrders(rows);
      return {
        data: rows,
        providerUsed: 'sqlite',
        fallbackUsed: false,
        message: `Order ${newOrder.id} disimpan ke SQLite.`,
        syncedAt: new Date().toISOString(),
      };
    } catch (err) {
      return {
        data: nextOrders,
        providerUsed: 'localStorage',
        fallbackUsed: true,
        message: err instanceof Error ? err.message : 'SQLite createOrder fallback',
        syncedAt: new Date().toISOString(),
      };
    }
  }

  if (provider === 'sheets') {
    const res = await postToSheets(config.sheets?.baseUrl, {
      action: 'createOrder',
      sheet: config.sheets?.ordersSheetName || 'orders',
      data: newOrder,
    });
    return {
      data: nextOrders,
      providerUsed: res.ok ? 'sheets' : 'localStorage',
      fallbackUsed: !res.ok,
      message: res.ok ? 'Order pushed to Google Sheets.' : res.reason,
      syncedAt: new Date().toISOString(),
    };
  }

  if (provider === 'supabase' && config.supabase?.url?.trim() && config.supabase?.anonKey?.trim()) {
    try {
      const base = config.supabase.url.trim().replace(/\/$/, '');
      const res = await fetch(`${base}/rest/v1/orders`, {
        method: 'POST',
        headers: getSupabaseHeaders(config.supabase.anonKey.trim()),
        body: JSON.stringify({
          id: newOrder.id,
          customer_name: newOrder.customerName,
          contact: newOrder.contact,
          item_id: newOrder.itemId,
          item_title: newOrder.itemTitle,
          category: newOrder.category,
          quantity: newOrder.quantity,
          total_amount: newOrder.totalAmount,
          notes: newOrder.notes,
          created_at: newOrder.createdAt,
          status: newOrder.status,
          source: newOrder.source,
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return {
        data: nextOrders,
        providerUsed: 'supabase',
        fallbackUsed: false,
        message: 'Order created in Supabase.',
        syncedAt: new Date().toISOString(),
      };
    } catch (err) {
      return {
        data: nextOrders,
        providerUsed: 'localStorage',
        fallbackUsed: true,
        message: err instanceof Error ? err.message : 'Supabase createOrder fallback',
        syncedAt: new Date().toISOString(),
      };
    }
  }

  if (provider === 'firebase') {
    const res = await addFirestoreOrder(config.firebase, newOrder);
    return {
      data: nextOrders,
      providerUsed: res.ok ? 'firebase' : 'localStorage',
      fallbackUsed: !res.ok,
      message: res.ok ? 'Order saved to Firestore.' : res.reason,
      syncedAt: new Date().toISOString(),
    };
  }

  return {
    data: nextOrders,
    providerUsed: 'localStorage',
    fallbackUsed: false,
    message: 'Order recorded in LocalStorage.',
    syncedAt: new Date().toISOString(),
  };
}

export async function updateOrderStatus(orderId, status, config = loadBackendConfig()) {
  const existing = getLocalOrders();
  const nextOrders = existing.map((o) => (o.id === orderId ? { ...o, status } : o));
  setLocalOrders(nextOrders);

  const provider = config?.provider || 'sqlite';
  if (provider === 'sqlite') {
    try {
      const base = getSqliteBaseUrl(config.sqlite);
      const res = await fetch(`${base}/api/orders/${encodeURIComponent(orderId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error(`SQLite PATCH HTTP ${res.status}`);
      const rows = await res.json();
      setLocalOrders(rows);
      return {
        data: rows,
        providerUsed: 'sqlite',
        fallbackUsed: false,
        message: `Order ${orderId} diubah ke ${status} di SQLite.`,
        syncedAt: new Date().toISOString(),
      };
    } catch (err) {
      return {
        data: nextOrders,
        providerUsed: 'localStorage',
        fallbackUsed: true,
        message: err instanceof Error ? err.message : 'SQLite update fallback',
        syncedAt: new Date().toISOString(),
      };
    }
  }

  if (provider === 'sheets') {
    const res = await postToSheets(config.sheets?.baseUrl, {
      action: 'updateOrderStatus',
      sheet: config.sheets?.ordersSheetName || 'orders',
      orderId,
      status,
    });
    return {
      data: nextOrders,
      providerUsed: res.ok ? 'sheets' : 'localStorage',
      fallbackUsed: !res.ok,
      message: res.ok ? `Order ${orderId} updated in Sheets.` : res.reason,
      syncedAt: new Date().toISOString(),
    };
  }

  if (provider === 'supabase' && config.supabase?.url?.trim() && config.supabase?.anonKey?.trim()) {
    try {
      const base = config.supabase.url.trim().replace(/\/$/, '');
      const res = await fetch(`${base}/rest/v1/orders?id=eq.${encodeURIComponent(orderId)}`, {
        method: 'PATCH',
        headers: getSupabaseHeaders(config.supabase.anonKey.trim()),
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return {
        data: nextOrders,
        providerUsed: 'supabase',
        fallbackUsed: false,
        message: `Order ${orderId} updated in Supabase.`,
        syncedAt: new Date().toISOString(),
      };
    } catch (err) {
      return {
        data: nextOrders,
        providerUsed: 'localStorage',
        fallbackUsed: true,
        message: err instanceof Error ? err.message : 'Supabase update fallback',
        syncedAt: new Date().toISOString(),
      };
    }
  }

  if (provider === 'firebase') {
    const target = nextOrders.find((o) => o.id === orderId);
    if (target) {
      const res = await addFirestoreOrder(config.firebase, target);
      return {
        data: nextOrders,
        providerUsed: res.ok ? 'firebase' : 'localStorage',
        fallbackUsed: !res.ok,
        message: res.ok ? `Order ${orderId} updated in Firestore.` : res.reason,
        syncedAt: new Date().toISOString(),
      };
    }
  }

  return {
    data: nextOrders,
    providerUsed: 'localStorage',
    fallbackUsed: false,
    message: `Order ${orderId} marked ${status}.`,
    syncedAt: new Date().toISOString(),
  };
}

export async function deleteOrder(orderId, config = loadBackendConfig()) {
  const existing = getLocalOrders();
  const nextOrders = existing.filter((o) => o.id !== orderId);
  setLocalOrders(nextOrders);

  const provider = config?.provider || 'sqlite';
  if (provider === 'sqlite') {
    try {
      const base = getSqliteBaseUrl(config.sqlite);
      const res = await fetch(`${base}/api/orders/${encodeURIComponent(orderId)}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error(`SQLite DELETE HTTP ${res.status}`);
      const rows = await res.json();
      setLocalOrders(rows);
      return {
        data: rows,
        providerUsed: 'sqlite',
        fallbackUsed: false,
        message: `Order ${orderId} dihapus dari SQLite.`,
        syncedAt: new Date().toISOString(),
      };
    } catch (err) {
      return {
        data: nextOrders,
        providerUsed: 'localStorage',
        fallbackUsed: true,
        message: err instanceof Error ? err.message : 'SQLite delete fallback',
        syncedAt: new Date().toISOString(),
      };
    }
  }

  if (provider === 'sheets') {
    await postToSheets(config.sheets?.baseUrl, {
      action: 'deleteOrder',
      sheet: config.sheets?.ordersSheetName || 'orders',
      orderId,
    });
  }

  return {
    data: nextOrders,
    providerUsed: 'localStorage',
    fallbackUsed: false,
    message: `Order ${orderId} deleted.`,
    syncedAt: new Date().toISOString(),
  };
}

export async function resetDefaultCmsData(config = loadBackendConfig()) {
  if ((config?.provider || 'sqlite') === 'sqlite') {
    try {
      const base = getSqliteBaseUrl(config.sqlite);
      const res = await fetch(`${base}/api/reset`, { method: 'POST' });
      if (res.ok) {
        const json = await res.json();
        setLocalCmsData(json.cms);
        setLocalOrders(json.orders);
        return {
          cms: json.cms,
          orders: json.orders,
          data: json.cms,
          providerUsed: 'sqlite',
          fallbackUsed: false,
          message: 'SQLite database di-reset ke data default Awshopedia.',
          syncedAt: new Date().toISOString(),
        };
      }
    } catch {
      // Fallback to localStorage reset below
    }
  }
  const freshCms = cloneData({ ...DEFAULT_CMS_DATA, updatedAt: new Date().toISOString() });
  const freshOrders = cloneData(DEFAULT_ORDERS);
  setLocalCmsData(freshCms);
  setLocalOrders(freshOrders);
  const saveResult = await saveCmsData(freshCms, config);
  return {
    cms: freshCms,
    orders: freshOrders,
    ...saveResult,
  };
}

export async function testBackendConnection(config) {
  const provider = config?.provider || 'sqlite';
  if (provider === 'sqlite') {
    const res = await fetchSqliteHealth(config.sqlite);
    return res.ok
      ? {
          ok: true,
          message: `SQLite OK (${res.data.databaseFile} · ${res.data.catalogCount} items · ${res.data.ordersCount} orders)`,
          health: res.data,
        }
      : { ok: false, message: res.reason || 'SQLite backend tidak terjangkau.' };
  }
  if (provider === 'localStorage') {
    return { ok: true, message: 'LocalStorage Engine ready in browser.' };
  }
  if (provider === 'sheets') {
    const res = await fetchFromSheets(config.sheets?.baseUrl, config.sheets?.cmsSheetName || 'cms_config');
    return res.ok
      ? { ok: true, message: 'Google Apps Script endpoint responded OK.' }
      : { ok: false, message: res.reason || 'Sheets connection failed.' };
  }
  if (provider === 'supabase') {
    const res = await fetchSupabaseCms(config.supabase);
    return res.ok
      ? { ok: true, message: 'Supabase REST tables reachable.' }
      : { ok: false, message: res.reason || 'Supabase connection failed.' };
  }
  if (provider === 'firebase') {
    const res = await loadFirestoreDoc(config.firebase, 'awshopedia_cms', 'main');
    return res.ok
      ? { ok: true, message: 'Firebase Firestore REST endpoint connected.' }
      : { ok: false, message: res.reason || 'Firestore connection failed or document not yet created.' };
  }
  return { ok: false, message: 'Unknown provider.' };
}

// ============================================================================
// DEPLOYMENT TEMPLATES FOR BACKEND SETTINGS TAB
// ============================================================================

export const GOOGLE_APPS_SCRIPT_TEMPLATE = `// Deploy as Web App (Execute as: Me, Who has access: Anyone)
function doGet(e) {
  var sheetName = (e && e.parameter && e.parameter.sheet) || 'cms_config';
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    return ContentService.createTextOutput(JSON.stringify({ error: 'Sheet not found' }))
      .setMimeType(ContentService.MimeType.JSON);
  }
  if (sheetName === 'cms_config') {
    var raw = sheet.getRange('A1').getValue();
    return ContentService.createTextOutput(raw || '{}')
      .setMimeType(ContentService.MimeType.JSON);
  }
  var rows = sheet.getDataRange().getValues();
  var headers = rows[0] || [];
  var items = rows.slice(1).map(function(row) {
    var obj = {};
    headers.forEach(function(h, idx) { obj[h] = row[idx]; });
    return obj;
  });
  return ContentService.createTextOutput(JSON.stringify(items))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var body = JSON.parse(e.postData.contents || '{}');
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheetName = body.sheet || 'cms_config';
  var sheet = ss.getSheetByName(sheetName) || ss.insertSheet(sheetName);

  if (body.action === 'saveCms') {
    sheet.getRange('A1').setValue(JSON.stringify(body.data));
    return ContentService.createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  }
  if (body.action === 'createOrder') {
    var o = body.data;
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(['id','customerName','contact','itemId','itemTitle','category','quantity','totalAmount','notes','createdAt','status','source']);
    }
    sheet.appendRow([o.id, o.customerName, o.contact, o.itemId, o.itemTitle, o.category, o.quantity, o.totalAmount, o.notes, o.createdAt, o.status, o.source]);
    return ContentService.createTextOutput(JSON.stringify({ ok: true, id: o.id }))
      .setMimeType(ContentService.MimeType.JSON);
  }
  if (body.action === 'updateOrderStatus') {
    var data = sheet.getDataRange().getValues();
    for (var i = 1; i < data.length; i++) {
      if (data[i][0] === body.orderId) {
        sheet.getRange(i + 1, 11).setValue(body.status);
        break;
      }
    }
    return ContentService.createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  }
  return ContentService.createTextOutput(JSON.stringify({ ok: false }))
    .setMimeType(ContentService.MimeType.JSON);
}`;

export const SUPABASE_SQL_SCHEMA = `-- Run in Supabase SQL Editor
create table if not exists public.cms_config (
  id text primary key,
  hero jsonb not null,
  traits jsonb not null,
  updated_at timestamptz default now()
);

create table if not exists public.catalog_items (
  id text primary key,
  title text not null,
  category text not null,
  brand text not null,
  price numeric not null,
  original_price numeric,
  description text,
  stock integer default 0,
  active boolean default true,
  stage_color text default '#A3E635',
  code_tag text
);

create table if not exists public.orders (
  id text primary key,
  customer_name text not null,
  contact text not null,
  item_id text,
  item_title text not null,
  category text,
  quantity integer default 1,
  total_amount numeric default 0,
  notes text,
  created_at timestamptz default now(),
  status text default 'NEW',
  source text default 'Live Preview'
);`;

export const SQLITE_SCHEMA_SQL = `-- File: database/schema.sql (SQLite DB otomatis di data/awshopedia.db)
PRAGMA foreign_keys = ON;
PRAGMA journal_mode = WAL;

CREATE TABLE IF NOT EXISTS cms_config (
  id          TEXT PRIMARY KEY,
  hero_json   TEXT NOT NULL,
  traits_json TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS catalog_items (
  id             TEXT PRIMARY KEY,
  title          TEXT NOT NULL,
  category       TEXT NOT NULL,
  brand          TEXT NOT NULL,
  price          INTEGER NOT NULL,
  original_price INTEGER,
  description    TEXT NOT NULL DEFAULT '',
  stock          INTEGER NOT NULL DEFAULT 0,
  active         INTEGER NOT NULL DEFAULT 1,
  stage_color    TEXT NOT NULL DEFAULT '#A3E635',
  code_tag       TEXT NOT NULL DEFAULT 'ITEM',
  sort_order     INTEGER NOT NULL DEFAULT 0,
  updated_at     TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS orders (
  id            TEXT PRIMARY KEY,
  customer_name TEXT NOT NULL,
  contact       TEXT NOT NULL,
  item_id       TEXT NOT NULL DEFAULT 'custom',
  item_title    TEXT NOT NULL,
  category      TEXT NOT NULL DEFAULT 'Digital Product',
  quantity      INTEGER NOT NULL DEFAULT 1,
  total_amount  INTEGER NOT NULL DEFAULT 0,
  notes         TEXT NOT NULL DEFAULT '',
  created_at    TEXT NOT NULL,
  status        TEXT NOT NULL DEFAULT 'NEW',
  source        TEXT NOT NULL DEFAULT 'Live Preview'
);`;
