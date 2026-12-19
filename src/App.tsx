import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Download,
  Eye,
  Inbox,
  Package,
  Save,
  Sliders,
  Type,
  Upload,
} from 'lucide-react';
import { CatalogManager } from './components/CatalogManager';
import { HeroBrandEditor } from './components/HeroBrandEditor';
import { LiveLandingPreview } from './components/LiveLandingPreview';
import { OrdersBackendPanel } from './components/OrdersBackendPanel';
import { TraitsManager } from './components/TraitsManager';
import { DEFAULT_BACKEND_CONFIG, DEFAULT_CMS_DATA, DEFAULT_ORDERS } from './data/defaultCmsData';
import {
  createOrder,
  deleteOrder,
  fetchOrders,
  loadBackendConfig,
  loadCmsData,
  resetDefaultCmsData,
  saveBackendConfig,
  saveCmsData,
  updateOrderStatus,
} from './services/cmsBackend.js';
import type { BackendConfig, CmsData, OrderRecord, OrderStatus } from './types/cms';

type CmsModuleTab = 'hero' | 'catalog' | 'traits' | 'orders';

const MODULE_TABS: {
  id: CmsModuleTab;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'hero', label: '01. Hero & Brand Copy', shortLabel: 'Hero & Copy', icon: Type },
  { id: 'catalog', label: '02. Catalog & Coffee Vouchers', shortLabel: 'Catalog', icon: Package },
  { id: 'traits', label: '03. Customizer Traits', shortLabel: 'Traits', icon: Sliders },
  { id: 'orders', label: '04. Orders & Backend', shortLabel: 'Orders & DB', icon: Inbox },
];

export default function App() {
  const [cmsData, setCmsData] = useState<CmsData>(DEFAULT_CMS_DATA);
  const [orders, setOrders] = useState<OrderRecord[]>(DEFAULT_ORDERS);
  const [backendConfig, setBackendConfig] = useState<BackendConfig>(DEFAULT_BACKEND_CONFIG);

  const [activeModule, setActiveModule] = useState<CmsModuleTab>('hero');
  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [fullscreenPreview, setFullscreenPreview] = useState(false);
  const [mobilePane, setMobilePane] = useState<'editor' | 'preview'>('editor');

  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [syncMessage, setSyncMessage] = useState('LIVE SYNC · LocalStorage');
  const [toast, setToast] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  useEffect(() => {
    let mounted = true;
    const init = async () => {
      const cfg = loadBackendConfig() as BackendConfig;
      if (!mounted) return;
      setBackendConfig(cfg);

      const [cmsRes, ordersRes] = await Promise.all([loadCmsData(cfg), fetchOrders(cfg)]);
      if (!mounted) return;

      if (cmsRes?.data) {
        setCmsData(cmsRes.data as CmsData);
      }
      if (ordersRes?.data) {
        setOrders(ordersRes.data as OrderRecord[]);
      }

      const providerLabel =
        cmsRes.providerUsed === 'localStorage'
          ? 'LocalStorage'
          : cmsRes.providerUsed.toUpperCase();
      setSyncMessage(`LIVE SYNC · ${providerLabel}`);
    };
    init();
    return () => {
      mounted = false;
    };
  }, []);

  const handleUpdateCms = (updater: (prev: CmsData) => CmsData) => {
    setCmsData((prev) => updater(prev));
    setDirty(true);
  };

  const handleSaveChanges = async () => {
    setSaving(true);
    try {
      const res = await saveCmsData(cmsData, backendConfig);
      setCmsData(res.data as CmsData);
      setDirty(false);
      const label =
        res.providerUsed === 'localStorage' ? 'LocalStorage' : res.providerUsed.toUpperCase();
      setSyncMessage(`LIVE SYNC · ${label}`);
      showToast(res.message || 'Perubahan tersimpan.');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateOrder = async (orderInput: Omit<OrderRecord, 'id' | 'createdAt' | 'status'>) => {
    const res = await createOrder(orderInput, backendConfig);
    setOrders(res.data as OrderRecord[]);
    showToast(res.message || 'Order baru masuk ke Inbox.');
  };

  const handleUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    const res = await updateOrderStatus(orderId, status, backendConfig);
    setOrders(res.data as OrderRecord[]);
    showToast(res.message || `Status order ${orderId} diperbarui.`);
  };

  const handleDeleteOrder = async (orderId: string) => {
    const res = await deleteOrder(orderId, backendConfig);
    setOrders(res.data as OrderRecord[]);
    showToast(res.message || `Order ${orderId} dihapus.`);
  };

  const handleSaveBackendCfg = (nextCfg: BackendConfig) => {
    setBackendConfig(nextCfg);
    saveBackendConfig(nextCfg);
    const label =
      nextCfg.provider === 'localStorage' ? 'LocalStorage' : nextCfg.provider.toUpperCase();
    setSyncMessage(`LIVE SYNC · ${label}`);
  };

  const handleRefreshOrders = async () => {
    const res = await fetchOrders(backendConfig);
    setOrders(res.data as OrderRecord[]);
    showToast(res.message || 'Orders Inbox diperbarui.');
  };

  const handleResetDefaults = async () => {
    const res = await resetDefaultCmsData(backendConfig);
    setCmsData(res.cms as CmsData);
    setOrders(res.orders as OrderRecord[]);
    setDirty(false);
    showToast('Data dikembalikan ke default Awshopedia.');
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      app: 'AWSHOPEDIA CMS STUDIO',
      cmsData,
      orders,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `awshopedia-cms-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup JSON berhasil diunduh.');
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        if (parsed.cmsData?.hero && parsed.cmsData?.catalog && parsed.cmsData?.traits) {
          setCmsData(parsed.cmsData as CmsData);
          await saveCmsData(parsed.cmsData, backendConfig);
          if (Array.isArray(parsed.orders)) {
            setOrders(parsed.orders as OrderRecord[]);
          }
          setDirty(false);
          showToast('Import JSON berhasil diterapkan.');
        } else {
          showToast('Format JSON tidak valid untuk Awshopedia CMS.');
        }
      } catch {
        showToast('Gagal membaca file JSON.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const newOrdersCount = orders.filter((o) => o.status === 'NEW').length;

  return (
    <div className="flex min-h-screen flex-col bg-[#09090B] text-white">
      {/* TOP ARCHITECTURAL BAR */}
      <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-4 border-b border-white/25 bg-[#09090B] px-4 py-3 lg:px-6">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <img
              src="/src/assets/images/awshopedia_logo_1797702346293.jpg"
              alt="Awshopedia Logo"
              referrerPolicy="no-referrer"
              className="h-7 w-7 border border-[#D4FF33]/70 object-cover"
            />
            <span className="font-archivo text-base tracking-tight text-white uppercase sm:text-lg">
              AWSHOPEDIA CMS
            </span>
            <span className="font-archivo text-xl leading-none text-[#D4FF33]">*</span>
          </div>

          <span className="hidden h-4 w-px bg-white/25 sm:inline-block" aria-hidden="true" />

          <div className="hidden items-center gap-2 text-xs sm:flex">
            <span className="font-medium tracking-wider text-[#D4FF33] uppercase">
              {syncMessage}
            </span>
            {dirty && (
              <>
                <span className="text-zinc-500">·</span>
                <span className="text-amber-300">Belum disimpan</span>
              </>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setFullscreenPreview(true)}
            className="flex items-center gap-1.5 border border-white/25 bg-[#18181B] px-3 py-2 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:border-[#D4FF33] hover:text-[#D4FF33]"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Preview Live</span>
          </button>

          <button
            type="button"
            onClick={handleExportJson}
            className="flex items-center gap-1.5 border border-white/25 bg-[#18181B] px-3 py-2 text-xs font-medium text-zinc-200 whitespace-nowrap hover:border-white hover:text-white"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Export JSON</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 border border-white/25 bg-[#18181B] px-3 py-2 text-xs font-medium text-zinc-200 whitespace-nowrap hover:border-white hover:text-white"
          >
            <Upload className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Import JSON</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportJson}
            className="hidden"
          />

          <button
            type="button"
            onClick={handleSaveChanges}
            disabled={saving}
            className="flex items-center gap-1.5 bg-[#D4FF33] px-4 py-2 font-archivo text-xs tracking-wider text-[#09090B] uppercase whitespace-nowrap transition-colors hover:bg-white disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{saving ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </div>
      </header>

      {/* Mobile Pane Switcher (< lg) */}
      <div className="flex border-b border-white/25 bg-[#18181B] lg:hidden">
        <button
          type="button"
          onClick={() => setMobilePane('editor')}
          className={`flex-1 py-2.5 text-center font-archivo text-xs uppercase ${
            mobilePane === 'editor'
              ? 'bg-[#D4FF33] text-[#09090B]'
              : 'text-zinc-300'
          }`}
        >
          CMS Editor
        </button>
        <button
          type="button"
          onClick={() => setMobilePane('preview')}
          className={`flex-1 border-l border-white/25 py-2.5 text-center font-archivo text-xs uppercase ${
            mobilePane === 'preview'
              ? 'bg-[#D4FF33] text-[#09090B]'
              : 'text-zinc-300'
          }`}
        >
          Live Preview
        </button>
      </div>

      {/* MAIN WORKSPACE: SIDEBAR + EDITOR + LIVE SPLIT PREVIEW */}
      <div className="grid flex-1 lg:grid-cols-12">
        {/* Left CMS Control Deck (Sidebar + Active Module) */}
        <div
          className={`flex flex-col border-white/25 lg:col-span-6 lg:border-r ${
            mobilePane === 'editor' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {/* Module Navigation Tabs */}
          <nav
            aria-label="CMS Modules"
            className="grid grid-cols-2 border-b border-white/25 bg-[#18181B] sm:grid-cols-4"
          >
            {MODULE_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeModule === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveModule(tab.id)}
                  className={`flex items-center justify-center gap-2 border-r border-b border-white/20 px-3 py-3 text-xs font-semibold whitespace-nowrap transition-colors last:border-r-0 sm:border-b-0 ${
                    isActive
                      ? 'bg-[#D4FF33] text-[#09090B]'
                      : 'bg-transparent text-zinc-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{tab.shortLabel}</span>
                  {tab.id === 'orders' && newOrdersCount > 0 && (
                    <span
                      className={`tabular-nums px-1.5 py-0.5 text-[10px] font-bold ${
                        isActive
                          ? 'bg-[#09090B] text-[#D4FF33]'
                          : 'bg-[#D4FF33] text-[#09090B]'
                      }`}
                    >
                      {newOrdersCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Active Editor Form Area */}
          <main className="flex-1 overflow-y-auto p-4 sm:p-6">
            {activeModule === 'hero' && (
              <HeroBrandEditor
                hero={cmsData.hero}
                onChange={(nextHero) => handleUpdateCms((prev) => ({ ...prev, hero: nextHero }))}
              />
            )}

            {activeModule === 'catalog' && (
              <CatalogManager
                items={cmsData.catalog}
                onChange={(nextCatalog) =>
                  handleUpdateCms((prev) => ({ ...prev, catalog: nextCatalog }))
                }
              />
            )}

            {activeModule === 'traits' && (
              <TraitsManager
                traits={cmsData.traits}
                onChange={(nextTraits) =>
                  handleUpdateCms((prev) => ({ ...prev, traits: nextTraits }))
                }
              />
            )}

            {activeModule === 'orders' && (
              <OrdersBackendPanel
                orders={orders}
                catalog={cmsData.catalog}
                backendConfig={backendConfig}
                onCreateOrder={handleCreateOrder}
                onUpdateStatus={handleUpdateOrderStatus}
                onDeleteOrder={handleDeleteOrder}
                onSaveBackendConfig={handleSaveBackendCfg}
                onRefreshOrders={handleRefreshOrders}
                onResetDefaults={handleResetDefaults}
              />
            )}
          </main>
        </div>

        {/* Right Live Split Preview */}
        <aside
          className={`flex flex-col lg:col-span-6 ${
            mobilePane === 'preview' ? 'flex' : 'hidden lg:flex'
          } h-[calc(100vh-58px)] lg:sticky lg:top-[58px]`}
        >
          <LiveLandingPreview
            cmsData={cmsData}
            viewport={previewViewport}
            onViewportChange={setPreviewViewport}
            onSubmitOrder={handleCreateOrder}
          />
        </aside>
      </div>

      {/* Fullscreen Preview Live Overlay */}
      {fullscreenPreview && (
        <div className="fixed inset-0 z-50 bg-[#09090B]">
          <LiveLandingPreview
            cmsData={cmsData}
            viewport={previewViewport}
            onViewportChange={setPreviewViewport}
            onSubmitOrder={handleCreateOrder}
            isFullscreen
            onCloseFullscreen={() => setFullscreenPreview(false)}
          />
        </div>
      )}

      {/* Subtle Action Toast */}
      {toast && (
        <div className="fixed right-5 bottom-5 z-50 flex items-center gap-2 border border-[#D4FF33] bg-[#09090B] px-4 py-2.5 text-xs font-medium text-[#D4FF33] shadow-[4px_4px_0px_#D4FF33]">
          <Check className="h-4 w-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
