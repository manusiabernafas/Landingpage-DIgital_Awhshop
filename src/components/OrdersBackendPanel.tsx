import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Database,
  Inbox,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type {
  BackendConfig,
  BackendProvider,
  CatalogItem,
  OrderRecord,
  OrderStatus,
} from '../types/cms';
import {
  GOOGLE_APPS_SCRIPT_TEMPLATE,
  SQLITE_SCHEMA_SQL,
  SUPABASE_SQL_SCHEMA,
  testBackendConnection,
} from '../services/cmsBackend.js';

interface OrdersBackendPanelProps {
  orders: OrderRecord[];
  catalog: CatalogItem[];
  backendConfig: BackendConfig;
  onCreateOrder: (order: Omit<OrderRecord, 'id' | 'createdAt' | 'status'>) => Promise<void>;
  onUpdateStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  onDeleteOrder: (orderId: string) => Promise<void>;
  onSaveBackendConfig: (config: BackendConfig) => void;
  onRefreshOrders: () => Promise<void>;
  onResetDefaults: () => Promise<void>;
}

function formatIDR(val: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(val);
}

function formatTimestamp(iso: string): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

const STATUS_BADGES: Record<OrderStatus, string> = {
  NEW: 'border-[#D4FF33] bg-[#D4FF33]/15 text-[#D4FF33]',
  PROCESSING: 'border-[#E879F9] bg-[#E879F9]/15 text-[#E879F9]',
  DONE: 'border-[#A3E635] bg-[#A3E635]/15 text-[#A3E635]',
};

export const OrdersBackendPanel: React.FC<OrdersBackendPanelProps> = ({
  orders,
  catalog,
  backendConfig,
  onCreateOrder,
  onUpdateStatus,
  onDeleteOrder,
  onSaveBackendConfig,
  onRefreshOrders,
  onResetDefaults,
}) => {
  const [subTab, setSubTab] = useState<'inbox' | 'backend'>('inbox');
  const [statusFilter, setStatusFilter] = useState<'ALL' | OrderStatus>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSimModal, setShowSimModal] = useState(false);

  // Simulated order form state
  const [simName, setSimName] = useState('');
  const [simContact, setSimContact] = useState('');
  const [simItemId, setSimItemId] = useState(catalog[0]?.id || '');
  const [simQty, setSimQty] = useState(1);
  const [simNotes, setSimNotes] = useState('');

  // Backend test status
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [testing, setTesting] = useState(false);
  const [copiedSnippet, setCopiedSnippet] = useState<string | null>(null);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      if (statusFilter !== 'ALL' && order.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          order.customerName.toLowerCase().includes(q) ||
          order.itemTitle.toLowerCase().includes(q) ||
          order.id.toLowerCase().includes(q) ||
          order.notes.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [orders, statusFilter, searchQuery]);

  const handleAddSimulatedOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const chosen = catalog.find((c) => c.id === simItemId) || catalog[0];
    if (!simName.trim()) return;
    await onCreateOrder({
      customerName: simName.trim(),
      contact: simContact.trim() || '0812-0000-0000',
      itemId: chosen?.id || 'custom',
      itemTitle: chosen?.title || 'Paket Custom Awshopedia',
      category: chosen?.category || 'Coffee Vouchers',
      quantity: simQty,
      totalAmount: (chosen?.price || 25000) * simQty,
      notes: simNotes.trim() || 'Simulasi order dari CMS Inbox',
      source: 'CMS Simulator',
    });
    setSimName('');
    setSimContact('');
    setSimNotes('');
    setSimQty(1);
    setShowSimModal(false);
  };

  const handleTestBackend = async () => {
    setTesting(true);
    try {
      const res = await testBackendConnection(backendConfig);
      setTestResult(res);
    } finally {
      setTesting(false);
    }
  };

  const copyText = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSnippet(key);
    window.setTimeout(() => setCopiedSnippet(null), 2000);
  };

  const switchProvider = (provider: BackendProvider) => {
    onSaveBackendConfig({ ...backendConfig, provider });
    setTestResult(null);
  };

  return (
    <div className="space-y-5">
      {/* Sub-navigation Switch */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/25 pb-4">
        <div className="flex border border-white/25 bg-[#09090B] p-0.5">
          <button
            type="button"
            onClick={() => setSubTab('inbox')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
              subTab === 'inbox'
                ? 'bg-[#D4FF33] text-[#09090B]'
                : 'text-zinc-300 hover:text-white'
            }`}
          >
            <Inbox className="h-3.5 w-3.5" />
            <span>Orders Inbox ({orders.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('backend')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
              subTab === 'backend'
                ? 'bg-[#D4FF33] text-[#09090B]'
                : 'text-zinc-300 hover:text-white'
            }`}
          >
            <Database className="h-3.5 w-3.5" />
            <span>Backend Settings ({backendConfig.provider})</span>
          </button>
        </div>

        {subTab === 'inbox' && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onRefreshOrders}
              className="flex items-center gap-1.5 border border-white/25 bg-[#18181B] px-3 py-2 text-xs text-white hover:border-white"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={() => setShowSimModal(true)}
              className="flex items-center gap-1.5 bg-[#D4FF33] px-3.5 py-2 font-archivo text-xs tracking-wider text-[#09090B] uppercase hover:bg-white"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Order Simulasi</span>
            </button>
          </div>
        )}
      </div>

      {/* TAB A: ORDERS / INQUIRIES INBOX */}
      {subTab === 'inbox' && (
        <div className="space-y-4">
          {/* Filters */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-1.5">
              {(['ALL', 'NEW', 'PROCESSING', 'DONE'] as const).map((st) => {
                const count =
                  st === 'ALL' ? orders.length : orders.filter((o) => o.status === st).length;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                      statusFilter === st
                        ? 'border-white bg-white text-[#09090B]'
                        : 'border-white/25 bg-[#18181B] text-zinc-300 hover:border-white/60'
                    }`}
                  >
                    {st} <span className="tabular-nums opacity-75">({count})</span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:w-60">
              <Search className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5 text-zinc-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari pembeli, voucher, ID..."
                className="w-full border border-white/25 bg-[#09090B] py-1.5 pr-3 pl-8 text-xs text-white placeholder-zinc-500 focus:border-[#D4FF33] focus:outline-none"
              />
            </div>
          </div>

          {/* Orders List */}
          {filteredOrders.length === 0 ? (
            <div className="border border-white/25 bg-[#18181B] p-8 text-center">
              <p className="text-sm text-zinc-300">Belum ada pesanan atau inquiry pada filter ini.</p>
              <button
                type="button"
                onClick={() => setShowSimModal(true)}
                className="mt-3 bg-[#D4FF33] px-4 py-2 font-archivo text-xs text-[#09090B] uppercase"
              >
                Buat Order Simulasi
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredOrders.map((order) => (
                <article
                  key={order.id}
                  className="border border-white/25 bg-[#18181B] p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-mono font-bold text-white">{order.id}</span>
                        <span className="text-zinc-500">·</span>
                        <span className="font-semibold text-white">{order.customerName}</span>
                        <span className="text-zinc-500">·</span>
                        <span className="text-zinc-400">{order.contact}</span>
                      </div>
                      <p className="mt-1.5 text-sm font-bold text-[#D4FF33]">
                        {order.itemTitle} <span className="tabular-nums text-white">×{order.quantity}</span>
                      </p>
                      {order.notes && (
                        <p className="mt-1 text-xs text-zinc-300">Catatan: {order.notes}</p>
                      )}
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-zinc-400">
                        <span>{order.category}</span>
                        <span>·</span>
                        <span className="tabular-nums">{formatIDR(order.totalAmount)}</span>
                        <span>·</span>
                        <span className="tabular-nums">{formatTimestamp(order.createdAt)}</span>
                        {order.source && (
                          <>
                            <span>·</span>
                            <span>{order.source}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={order.status}
                        onChange={(e) => onUpdateStatus(order.id, e.target.value as OrderStatus)}
                        aria-label={`Status for order ${order.id}`}
                        className={`border px-2.5 py-1.5 text-xs font-bold focus:outline-none ${
                          STATUS_BADGES[order.status]
                        }`}
                      >
                        <option value="NEW" className="bg-[#09090B] text-[#D4FF33]">
                          NEW
                        </option>
                        <option value="PROCESSING" className="bg-[#09090B] text-[#E879F9]">
                          PROCESSING
                        </option>
                        <option value="DONE" className="bg-[#09090B] text-[#A3E635]">
                          DONE
                        </option>
                      </select>

                      <button
                        type="button"
                        onClick={() => onDeleteOrder(order.id)}
                        aria-label={`Delete order ${order.id}`}
                        className="border border-white/25 bg-[#09090B] p-1.5 text-zinc-400 hover:border-[#FB7185] hover:text-[#FB7185]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB B: BACKEND PERSISTENCE SETTINGS */}
      {subTab === 'backend' && (
        <div className="space-y-6">
          {/* Provider Selector */}
          <div>
            <h3 className="mb-2.5 font-archivo text-xs tracking-wider text-white uppercase">
              PILIH PROVIDER PERSISTENCE AKTIF
            </h3>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
              {(
                [
                  { id: 'sqlite', label: 'SQLite Database', desc: 'File data/awshopedia.db' },
                  { id: 'localStorage', label: 'LocalStorage', desc: 'Browser Offline Engine' },
                  { id: 'sheets', label: 'Google Sheets', desc: 'Apps Script Web App' },
                  { id: 'supabase', label: 'Supabase REST', desc: 'Postgres via /rest/v1' },
                  { id: 'firebase', label: 'Firebase', desc: 'Firestore REST Adapter' },
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => switchProvider(p.id)}
                  className={`border p-3 text-left transition-colors ${
                    backendConfig.provider === p.id
                      ? 'border-[#D4FF33] bg-[#D4FF33]/10 text-white'
                      : 'border-white/25 bg-[#18181B] text-zinc-300 hover:border-white'
                  }`}
                >
                  <div className="font-archivo text-xs uppercase text-[#D4FF33]">{p.label}</div>
                  <div className="mt-1 text-[11px] text-zinc-400">{p.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* SQLite Panel */}
          {backendConfig.provider === 'sqlite' && (
            <div className="space-y-4 border border-white/25 bg-[#18181B] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-archivo text-xs text-white uppercase">
                  SQLITE DATABASE ENGINE (NODE:SQLITE)
                </h4>
                <span className="font-mono text-[11px] text-[#D4FF33]">data/awshopedia.db</span>
              </div>
              <p className="text-xs leading-relaxed text-zinc-300">
                Terhubung langsung ke backend Express + SQLite bawaan Node.js 22+ (<code className="text-zinc-100">server.ts</code>). Seluruh perubahan hero, katalog voucher kopi, traits, dan pesanan tersimpan permanen di file database lokal <code className="text-[#D4FF33]">data/awshopedia.db</code>. Bila server SQLite tidak aktif, aplikasi otomatis fallback ke LocalStorage.
              </p>

              <div>
                <label className="mb-1 block text-xs text-zinc-300">
                  API Base URL (kosongkan untuk same-origin <code className="text-zinc-400">/api/*</code>)
                </label>
                <input
                  type="text"
                  value={backendConfig.sqlite?.apiBaseUrl || ''}
                  onChange={(e) =>
                    onSaveBackendConfig({
                      ...backendConfig,
                      sqlite: { apiBaseUrl: e.target.value },
                    })
                  }
                  placeholder="Kosong = otomatis pakai /api/* di port 3000"
                  className="w-full border border-white/25 bg-[#09090B] px-3 py-2 text-xs text-white focus:border-[#D4FF33] focus:outline-none"
                />
              </div>

              <div className="border border-white/20 bg-[#09090B] p-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#D4FF33]">
                    Skema SQLite (database/schema.sql)
                  </span>
                  <button
                    type="button"
                    onClick={() => copyText('sqlite', SQLITE_SCHEMA_SQL)}
                    className="flex items-center gap-1 border border-white/25 px-2 py-1 text-[11px] text-white hover:border-[#D4FF33]"
                  >
                    {copiedSnippet === 'sqlite' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    <span>{copiedSnippet === 'sqlite' ? 'Copied' : 'Copy SQL'}</span>
                  </button>
                </div>
                <pre className="max-h-44 overflow-auto font-mono text-[11px] text-zinc-300">
                  {SQLITE_SCHEMA_SQL}
                </pre>
              </div>

              <button
                type="button"
                onClick={onResetDefaults}
                className="flex items-center gap-2 border border-[#FB7185] bg-[#09090B] px-4 py-2 text-xs font-semibold text-[#FB7185] hover:bg-[#FB7185] hover:text-[#09090B]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Seed / Reset SQLite Default</span>
              </button>
            </div>
          )}

          {/* LocalStorage Panel */}
          {backendConfig.provider === 'localStorage' && (
            <div className="border border-white/25 bg-[#18181B] p-4 space-y-3">
              <h4 className="font-archivo text-xs text-white uppercase">
                LOCALSTORAGE ENGINE (OFFLINE FALLBACK)
              </h4>
              <p className="text-xs leading-relaxed text-zinc-300">
                Seluruh konten hero, katalog voucher kopi, traits turntable, dan orders tersimpan otomatis di browser Anda. Gunakan Export/Import JSON di top bar untuk backup lintas perangkat, atau reset ke data awal Awshopedia di bawah ini.
              </p>
              <button
                type="button"
                onClick={onResetDefaults}
                className="flex items-center gap-2 border border-[#FB7185] bg-[#09090B] px-4 py-2 text-xs font-semibold text-[#FB7185] hover:bg-[#FB7185] hover:text-[#09090B]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Default Awshopedia</span>
              </button>
            </div>
          )}

          {/* Google Sheets Panel */}
          {backendConfig.provider === 'sheets' && (
            <div className="space-y-4 border border-white/25 bg-[#18181B] p-4">
              <h4 className="font-archivo text-xs text-white uppercase">
                GOOGLE APPS SCRIPT + GOOGLE SHEETS REST
              </h4>
              <div>
                <label className="mb-1 block text-xs text-zinc-300">Apps Script Web App URL</label>
                <input
                  type="url"
                  value={backendConfig.sheets.baseUrl}
                  onChange={(e) =>
                    onSaveBackendConfig({
                      ...backendConfig,
                      sheets: { ...backendConfig.sheets, baseUrl: e.target.value },
                    })
                  }
                  placeholder="https://script.google.com/macros/s/.../exec"
                  className="w-full border border-white/25 bg-[#09090B] px-3 py-2 text-xs text-white focus:border-[#D4FF33] focus:outline-none"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-zinc-300">Sheet CMS Config</label>
                  <input
                    type="text"
                    value={backendConfig.sheets.cmsSheetName}
                    onChange={(e) =>
                      onSaveBackendConfig({
                        ...backendConfig,
                        sheets: { ...backendConfig.sheets, cmsSheetName: e.target.value },
                      })
                    }
                    className="w-full border border-white/25 bg-[#09090B] px-3 py-2 text-xs text-white focus:border-[#D4FF33] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-zinc-300">Sheet Orders</label>
                  <input
                    type="text"
                    value={backendConfig.sheets.ordersSheetName}
                    onChange={(e) =>
                      onSaveBackendConfig({
                        ...backendConfig,
                        sheets: { ...backendConfig.sheets, ordersSheetName: e.target.value },
                      })
                    }
                    className="w-full border border-white/25 bg-[#09090B] px-3 py-2 text-xs text-white focus:border-[#D4FF33] focus:outline-none"
                  />
                </div>
              </div>

              <div className="border border-white/20 bg-[#09090B] p-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#D4FF33]">
                    Template Google Apps Script (doGet & doPost)
                  </span>
                  <button
                    type="button"
                    onClick={() => copyText('gas', GOOGLE_APPS_SCRIPT_TEMPLATE)}
                    className="flex items-center gap-1 border border-white/25 px-2 py-1 text-[11px] text-white hover:border-[#D4FF33]"
                  >
                    {copiedSnippet === 'gas' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    <span>{copiedSnippet === 'gas' ? 'Copied' : 'Copy Code'}</span>
                  </button>
                </div>
                <pre className="max-h-44 overflow-auto font-mono text-[11px] text-zinc-300">
                  {GOOGLE_APPS_SCRIPT_TEMPLATE}
                </pre>
              </div>
            </div>
          )}

          {/* Supabase Panel */}
          {backendConfig.provider === 'supabase' && (
            <div className="space-y-4 border border-white/25 bg-[#18181B] p-4">
              <h4 className="font-archivo text-xs text-white uppercase">SUPABASE REST ADAPTER</h4>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-zinc-300">Supabase Project URL</label>
                  <input
                    type="url"
                    value={backendConfig.supabase.url}
                    onChange={(e) =>
                      onSaveBackendConfig({
                        ...backendConfig,
                        supabase: { ...backendConfig.supabase, url: e.target.value },
                      })
                    }
                    placeholder="https://xyzcompany.supabase.co"
                    className="w-full border border-white/25 bg-[#09090B] px-3 py-2 text-xs text-white focus:border-[#D4FF33] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-zinc-300">Supabase Anon Key</label>
                  <input
                    type="password"
                    value={backendConfig.supabase.anonKey}
                    onChange={(e) =>
                      onSaveBackendConfig({
                        ...backendConfig,
                        supabase: { ...backendConfig.supabase, anonKey: e.target.value },
                      })
                    }
                    placeholder="eyJhbGciOi..."
                    className="w-full border border-white/25 bg-[#09090B] px-3 py-2 text-xs text-white focus:border-[#D4FF33] focus:outline-none"
                  />
                </div>
              </div>

              <div className="border border-white/20 bg-[#09090B] p-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#D4FF33]">
                    SQL Skema Tabel Supabase (cms_config, catalog_items, orders)
                  </span>
                  <button
                    type="button"
                    onClick={() => copyText('sql', SUPABASE_SQL_SCHEMA)}
                    className="flex items-center gap-1 border border-white/25 px-2 py-1 text-[11px] text-white hover:border-[#D4FF33]"
                  >
                    {copiedSnippet === 'sql' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    <span>{copiedSnippet === 'sql' ? 'Copied' : 'Copy SQL'}</span>
                  </button>
                </div>
                <pre className="max-h-44 overflow-auto font-mono text-[11px] text-zinc-300">
                  {SUPABASE_SQL_SCHEMA}
                </pre>
              </div>
            </div>
          )}

          {/* Firebase Panel */}
          {backendConfig.provider === 'firebase' && (
            <div className="space-y-4 border border-white/25 bg-[#18181B] p-4">
              <h4 className="font-archivo text-xs text-white uppercase">
                FIREBASE / FIRESTORE ADAPTER
              </h4>
              <p className="text-xs text-zinc-400">
                Masukkan firebaseConfig Anda untuk sinkronisasi dokumen Firestore (`awshopedia_cms/main` & `awshopedia_orders`). Bila masih kosong, aplikasi otomatis memakai LocalStorage.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-zinc-300">projectId</label>
                  <input
                    type="text"
                    value={backendConfig.firebase.projectId}
                    onChange={(e) =>
                      onSaveBackendConfig({
                        ...backendConfig,
                        firebase: { ...backendConfig.firebase, projectId: e.target.value },
                      })
                    }
                    placeholder="awshopedia-prod"
                    className="w-full border border-white/25 bg-[#09090B] px-3 py-2 text-xs text-white focus:border-[#D4FF33] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-zinc-300">apiKey</label>
                  <input
                    type="password"
                    value={backendConfig.firebase.apiKey}
                    onChange={(e) =>
                      onSaveBackendConfig({
                        ...backendConfig,
                        firebase: { ...backendConfig.firebase, apiKey: e.target.value },
                      })
                    }
                    placeholder="AIzaSy..."
                    className="w-full border border-white/25 bg-[#09090B] px-3 py-2 text-xs text-white focus:border-[#D4FF33] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-zinc-300">authDomain</label>
                  <input
                    type="text"
                    value={backendConfig.firebase.authDomain}
                    onChange={(e) =>
                      onSaveBackendConfig({
                        ...backendConfig,
                        firebase: { ...backendConfig.firebase, authDomain: e.target.value },
                      })
                    }
                    placeholder="awshopedia-prod.firebaseapp.com"
                    className="w-full border border-white/25 bg-[#09090B] px-3 py-2 text-xs text-white focus:border-[#D4FF33] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-zinc-300">appId</label>
                  <input
                    type="text"
                    value={backendConfig.firebase.appId}
                    onChange={(e) =>
                      onSaveBackendConfig({
                        ...backendConfig,
                        firebase: { ...backendConfig.firebase, appId: e.target.value },
                      })
                    }
                    placeholder="1:123456:web:abcdef"
                    className="w-full border border-white/25 bg-[#09090B] px-3 py-2 text-xs text-white focus:border-[#D4FF33] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Connection Test Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border border-white/25 bg-[#09090B] px-4 py-3">
            <div className="text-xs">
              {testResult ? (
                <span className={testResult.ok ? 'text-[#A3E635]' : 'text-[#FB7185]'}>
                  {testResult.message}
                </span>
              ) : (
                <span className="text-zinc-400">
                  Provider aktif: <strong className="text-white">{backendConfig.provider}</strong> (fallback aman ke LocalStorage selalu aktif)
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={handleTestBackend}
              disabled={testing}
              className="border border-[#D4FF33] bg-[#18181B] px-3.5 py-1.5 text-xs font-semibold text-[#D4FF33] hover:bg-[#D4FF33] hover:text-[#09090B]"
            >
              {testing ? 'Testing...' : 'Test Koneksi'}
            </button>
          </div>
        </div>
      )}

      {/* Simulated Order Modal */}
      {showSimModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-md border border-white/30 bg-[#18181B]">
            <div className="flex items-center justify-between border-b border-white/25 bg-[#09090B] px-5 py-3.5">
              <h3 className="font-archivo text-sm text-white uppercase">TAMBAH ORDER SIMULASI</h3>
              <button
                type="button"
                onClick={() => setShowSimModal(false)}
                className="text-zinc-400 hover:text-white"
                aria-label="Close simulated order modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleAddSimulatedOrder} className="space-y-4 p-5">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">Nama Klien</label>
                <input
                  type="text"
                  required
                  value={simName}
                  onChange={(e) => setSimName(e.target.value)}
                  placeholder="Contoh: Kevin Pratama"
                  className="w-full border border-white/25 bg-[#09090B] px-3 py-2 text-sm text-white focus:border-[#D4FF33] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                    Kontak (WA/IG/Email)
                  </label>
                  <input
                    type="text"
                    value={simContact}
                    onChange={(e) => setSimContact(e.target.value)}
                    placeholder="0813-xxxx"
                    className="w-full border border-white/25 bg-[#09090B] px-3 py-2 text-sm text-white focus:border-[#D4FF33] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">Qty</label>
                  <input
                    type="number"
                    min={1}
                    value={simQty}
                    onChange={(e) => setSimQty(Math.max(1, Number(e.target.value)))}
                    className="tabular-nums w-full border border-white/25 bg-[#09090B] px-3 py-2 text-sm text-white focus:border-[#D4FF33] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Pilih Produk / Voucher Kopi
                </label>
                <select
                  value={simItemId}
                  onChange={(e) => setSimItemId(e.target.value)}
                  className="w-full border border-white/25 bg-[#09090B] px-3 py-2 text-sm text-white focus:border-[#D4FF33] focus:outline-none"
                >
                  {catalog.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.brand} — {c.title} ({formatIDR(c.price)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">Catatan</label>
                <textarea
                  rows={2}
                  value={simNotes}
                  onChange={(e) => setSimNotes(e.target.value)}
                  placeholder="Catatan tambahan..."
                  className="w-full border border-white/25 bg-[#09090B] px-3 py-2 text-sm text-white focus:border-[#D4FF33] focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSimModal(false)}
                  className="border border-white/25 px-4 py-2 text-xs text-zinc-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#D4FF33] px-5 py-2 font-archivo text-xs text-[#09090B] uppercase hover:bg-white"
                >
                  Simpan Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
