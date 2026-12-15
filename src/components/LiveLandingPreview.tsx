import React, { useEffect, useMemo, useState } from 'react';
import { Check, Coffee, Monitor, RotateCw, ShoppingBag, Smartphone, Sparkles, X } from 'lucide-react';
import type { CatalogCategory, CatalogItem, CmsData, OrderRecord } from '../types/cms';
import { OrbitRings, SlashStripes, ViewfinderCropMarks, WireframeGlobe, Y2KSparkle } from './Y2KOrnaments';

interface LiveLandingPreviewProps {
  cmsData: CmsData;
  viewport: 'desktop' | 'mobile';
  onViewportChange: (vp: 'desktop' | 'mobile') => void;
  onSubmitOrder: (order: Omit<OrderRecord, 'id' | 'createdAt' | 'status'>) => Promise<void>;
  isFullscreen?: boolean;
  onCloseFullscreen?: () => void;
}

const CATEGORIES: ('All' | CatalogCategory)[] = [
  'All',
  'Coffee Vouchers',
  'Digital Product',
  'Advertising',
  'Apps Premium',
];

function formatIDR(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export const LiveLandingPreview: React.FC<LiveLandingPreviewProps> = ({
  cmsData,
  viewport,
  onViewportChange,
  onSubmitOrder,
  isFullscreen = false,
  onCloseFullscreen,
}) => {
  const [activeCategory, setActiveCategory] = useState<'All' | CatalogCategory>('All');
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [selectedOutfitIdx, setSelectedOutfitIdx] = useState(0);
  const [selectedAttitudeIdx, setSelectedAttitudeIdx] = useState(0);
  const [rotationDeg, setRotationDeg] = useState(14);
  const [autoSpin, setAutoSpin] = useState(false);

  const [checkoutItem, setCheckoutItem] = useState<{
    itemId: string;
    itemTitle: string;
    category: string;
    price: number;
    source: string;
  } | null>(null);
  const [buyerName, setBuyerName] = useState('');
  const [buyerContact, setBuyerContact] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!autoSpin) return;
    const timer = window.setInterval(() => {
      setRotationDeg((prev) => (prev + 4) % 360);
    }, 50);
    return () => window.clearInterval(timer);
  }, [autoSpin]);

  const activeColor = cmsData.traits.colors[selectedColorIdx] || cmsData.traits.colors[0];
  const activeOutfit = cmsData.traits.outfits[selectedOutfitIdx] || cmsData.traits.outfits[0];
  const activeAttitude = cmsData.traits.attitudes[selectedAttitudeIdx] || cmsData.traits.attitudes[0];

  const activeCatalog = useMemo(() => {
    return cmsData.catalog.filter((item) => {
      if (!item.active) return false;
      if (activeCategory === 'All') return true;
      return item.category === activeCategory;
    });
  }, [cmsData.catalog, activeCategory]);

  const openTurntableOrder = () => {
    setCheckoutItem({
      itemId: activeOutfit?.id || 'turntable-drop',
      itemTitle: `${activeOutfit?.label || 'CUSTOM DROP'} (${activeAttitude?.label || 'STANDARD'})`,
      category: 'Coffee Vouchers',
      price: 49000,
      source: '360° Turntable',
    });
    setQuantity(1);
    setNotes(`Color: ${activeColor?.label || '-'} | Mode: ${activeAttitude?.value || '-'}`);
  };

  const openItemOrder = (item: CatalogItem) => {
    setCheckoutItem({
      itemId: item.id,
      itemTitle: item.title,
      category: item.category,
      price: item.price,
      source: 'Live Catalog',
    });
    setQuantity(1);
    setNotes('');
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutItem || !buyerName.trim() || !buyerContact.trim()) return;
    setSubmitting(true);
    try {
      await onSubmitOrder({
        customerName: buyerName.trim(),
        contact: buyerContact.trim(),
        itemId: checkoutItem.itemId,
        itemTitle: checkoutItem.itemTitle,
        category: checkoutItem.category,
        quantity,
        totalAmount: checkoutItem.price * quantity,
        notes: notes.trim(),
        source: checkoutItem.source,
      });
      setSubmittedNotice(`Pesanan "${checkoutItem.itemTitle}" masuk ke Orders Inbox.`);
      setCheckoutItem(null);
      setBuyerName('');
      setBuyerContact('');
      setNotes('');
      window.setTimeout(() => setSubmittedNotice(null), 4000);
    } finally {
      setSubmitting(false);
    }
  };

  const isMobile = viewport === 'mobile';

  return (
    <div className="flex h-full flex-col bg-[#09090B]">
      {/* Preview Frame Toolbar */}
      <div className="flex shrink-0 items-center justify-between border-b border-white/25 bg-[#18181B] px-4 py-2.5">
        <div className="flex items-center gap-3">
          <span className="font-archivo text-xs tracking-wider text-white uppercase">LIVE PREVIEW</span>
          <span className="text-xs text-zinc-400">·</span>
          <span className="text-xs text-[#D4FF33] font-medium">Instant Render</span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex border border-white/25 bg-[#09090B] p-0.5">
            <button
              type="button"
              onClick={() => onViewportChange('desktop')}
              className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                viewport === 'desktop' ? 'bg-[#D4FF33] text-[#09090B]' : 'text-zinc-300 hover:text-white'
              }`}
            >
              <Monitor className="h-3.5 w-3.5" />
              <span>DESKTOP</span>
            </button>
            <button
              type="button"
              onClick={() => onViewportChange('mobile')}
              className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                viewport === 'mobile' ? 'bg-[#D4FF33] text-[#09090B]' : 'text-zinc-300 hover:text-white'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
              <span>MOBILE</span>
            </button>
          </div>

          {isFullscreen && onCloseFullscreen && (
            <button
              type="button"
              onClick={onCloseFullscreen}
              className="flex items-center gap-1 border border-white/25 bg-[#09090B] px-3 py-1.5 text-xs font-medium text-white hover:border-[#D4FF33] hover:text-[#D4FF33]"
            >
              <X className="h-3.5 w-3.5" />
              <span>Close Preview</span>
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Simulated Browser Viewport */}
      <div className="flex-1 overflow-y-auto bg-[#050507] p-3 md:p-5">
        {submittedNotice && (
          <div className="mb-3 flex items-center justify-between border border-[#D4FF33] bg-[#D4FF33]/15 px-4 py-2.5 text-xs text-[#D4FF33]">
            <div className="flex items-center gap-2 font-medium">
              <Check className="h-4 w-4 shrink-0" />
              <span>{submittedNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setSubmittedNotice(null)}
              className="text-white/80 hover:text-white"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <div
          className={`mx-auto border border-white/25 bg-[#09090B] transition-all duration-200 ${
            isMobile ? 'max-w-[390px]' : 'w-full'
          }`}
        >
          {/* 1. HERO BANNER WITH VIEWFINDER CROP MARKS */}
          <section className="relative overflow-hidden border-b border-white/25 px-6 py-10 md:px-10 md:py-12">
            <ViewfinderCropMarks />

            <div className="relative z-10">
              {/* Top Row: Brand + Outline Pill Badge + Y2K Ornaments */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="font-archivo text-lg tracking-tight text-white md:text-xl">
                    {cmsData.hero.brandName || 'AWSHOPEDIA'}
                  </span>
                  <span className="font-archivo text-xl text-[#D4FF33]">*</span>
                </div>

                <div className="flex items-center gap-3">
                  <SlashStripes />
                  <span className="rounded-full border border-white/50 px-3 py-1 text-[11px] font-medium tracking-wider text-white uppercase">
                    {cmsData.hero.badgeText}
                  </span>
                </div>
              </div>

              {/* 4-Line Archivo Black Headline + Y2K Wireframe Globe */}
              <div className={`mt-8 grid gap-6 ${isMobile ? 'grid-cols-1' : 'md:grid-cols-[1fr_auto] md:items-end'}`}>
                <div>
                  <h1
                    className={`font-archivo leading-[0.94] tracking-tight uppercase ${
                      isMobile ? 'text-3xl' : 'text-4xl lg:text-5xl'
                    }`}
                  >
                    {cmsData.hero.headlineLines.map((line, index) => (
                      <span
                        key={index}
                        className={`block ${line.outlined ? 'text-outline-white' : 'text-white'}`}
                      >
                        {line.text || '\u00A0'}
                      </span>
                    ))}
                  </h1>

                  <p className="font-caveat mt-4 text-2xl font-bold text-[#D4FF33] md:text-3xl">
                    {cmsData.hero.scriptAccent}
                  </p>

                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-zinc-300">
                    {cmsData.hero.subtitle}
                  </p>

                  <div className="mt-6 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={openTurntableOrder}
                      className="rounded-full bg-[#D4FF33] px-6 py-3 font-archivo text-xs tracking-wider text-[#09090B] uppercase transition-transform hover:scale-[1.02] active:scale-[0.99]"
                    >
                      {cmsData.hero.ctaLabel || 'CLAIM DROP NOW'}
                    </button>
                    <span className="text-xs text-zinc-400">
                      {activeCatalog.length} active drops ready
                    </span>
                  </div>
                </div>

                {!isMobile && (
                  <div className="relative flex flex-col items-end justify-end gap-3">
                    <WireframeGlobe className="h-14 w-14 text-white/75" />
                    <OrbitRings className="h-14 w-28 text-white/45" />
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* 2. 360° TURNTABLE CUSTOMIZER STAGE */}
          <section className="border-b border-white/25">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/25 bg-[#18181B] px-6 py-3">
              <div className="flex items-center gap-2">
                <Y2KSparkle className="h-4 w-4 text-[#D4FF33]" />
                <span className="font-archivo text-xs tracking-wider text-white uppercase">
                  360° DROP TURNTABLE
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="tabular-nums text-xs text-zinc-400">{rotationDeg}°</span>
                <button
                  type="button"
                  onClick={() => setAutoSpin((s) => !s)}
                  className={`flex items-center gap-1 border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    autoSpin
                      ? 'border-[#D4FF33] bg-[#D4FF33] text-[#09090B]'
                      : 'border-white/25 bg-[#09090B] text-white hover:border-white'
                  }`}
                >
                  <RotateCw className={`h-3 w-3 ${autoSpin ? 'animate-spin' : ''}`} />
                  <span>{autoSpin ? 'Spinning' : 'Auto Spin'}</span>
                </button>
              </div>
            </div>

            <div className={`grid ${isMobile ? 'grid-cols-1' : 'lg:grid-cols-12'}`}>
              {/* Purple Stage Turntable Display */}
              <div
                className={`bg-purple-stage relative flex flex-col items-center justify-between p-6 ${
                  isMobile ? 'border-b border-white/25' : 'lg:col-span-5 lg:border-r lg:border-white/25'
                }`}
              >
                <div className="flex w-full items-center justify-between text-xs font-medium text-white/90">
                  <span>STAGE // {activeColor?.label || 'DEFAULT'}</span>
                  <span className="font-archivo text-[#D4FF33]">*</span>
                </div>

                {/* 3D Interactive Y2K Totem Card */}
                <div className="my-6 flex flex-col items-center">
                  <div
                    className="relative flex h-44 w-44 flex-col items-center justify-center border-2 border-white/80 bg-[#09090B]/90 p-4 text-center shadow-[6px_6px_0px_#09090B] transition-transform duration-150"
                    style={{
                      transform: `perspective(600px) rotateY(${rotationDeg}deg)`,
                      borderColor: activeColor?.swatchHex || '#D4FF33',
                    }}
                  >
                    <OrbitRings className="pointer-events-none absolute -top-5 -right-5 h-10 w-20 text-[#D4FF33]" />
                    <div
                      className="mb-2 flex h-11 w-11 items-center justify-center border border-white/40"
                      style={{ backgroundColor: activeColor?.swatchHex || '#D4FF33', color: '#09090B' }}
                    >
                      <Coffee className="h-5 w-5" />
                    </div>
                    <p className="font-archivo text-xs tracking-wide text-white uppercase">
                      {activeOutfit?.label || 'SELECT PACK'}
                    </p>
                    <p className="mt-1 text-[11px] text-zinc-300">{activeOutfit?.sublabel}</p>
                    <p className="font-caveat mt-2 text-lg font-bold text-[#D4FF33]">
                      {activeAttitude?.label}
                    </p>
                  </div>

                  {/* Manual 360 Rotation Slider */}
                  <div className="mt-5 flex w-full max-w-[220px] items-center gap-2">
                    <span className="text-[11px] text-white/80">0°</span>
                    <input
                      type="range"
                      min={0}
                      max={360}
                      value={rotationDeg}
                      onChange={(e) => {
                        setAutoSpin(false);
                        setRotationDeg(Number(e.target.value));
                      }}
                      aria-label="Rotate 360 turntable"
                      className="h-1.5 w-full cursor-pointer accent-[#D4FF33]"
                    />
                    <span className="text-[11px] text-white/80">360°</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={openTurntableOrder}
                  className="w-full bg-[#D4FF33] px-4 py-2.5 font-archivo text-xs tracking-wider text-[#09090B] uppercase hover:bg-white"
                >
                  ORDER CUSTOM COMBO
                </button>
              </div>

              {/* Traits Selector Matrix: 01 COLOR, 02 OUTFIT, 03 ATTITUDE */}
              <div className={`divide-y divide-white/25 bg-[#09090B] ${isMobile ? '' : 'lg:col-span-7'}`}>
                {/* 01 COLOR */}
                <div className="p-4">
                  <div className="mb-2.5 flex items-center justify-between">
                    <span className="font-archivo text-xs tracking-wider text-white">01 COLOR</span>
                    <span className="text-[11px] text-zinc-400">{activeColor?.sublabel}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {cmsData.traits.colors.map((trait, idx) => {
                      const selected = idx === selectedColorIdx;
                      return (
                        <button
                          key={trait.id}
                          type="button"
                          onClick={() => setSelectedColorIdx(idx)}
                          className={`flex items-center gap-2 border px-3 py-2 text-left text-xs transition-colors ${
                            selected
                              ? 'border-[#D4FF33] bg-[#18181B] text-white'
                              : 'border-white/25 bg-transparent text-zinc-300 hover:border-white/60'
                          }`}
                        >
                          <span
                            className="h-3.5 w-3.5 shrink-0 border border-white/40"
                            style={{ backgroundColor: trait.swatchHex || '#D4FF33' }}
                          />
                          <span className="truncate font-medium">{trait.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 02 OUTFIT */}
                <div className="p-4">
                  <div className="mb-2.5 flex items-center justify-between">
                    <span className="font-archivo text-xs tracking-wider text-white">02 OUTFIT</span>
                    <span className="text-[11px] text-zinc-400">Coffee & Package Preset</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {cmsData.traits.outfits.map((trait, idx) => {
                      const selected = idx === selectedOutfitIdx;
                      return (
                        <button
                          key={trait.id}
                          type="button"
                          onClick={() => setSelectedOutfitIdx(idx)}
                          className={`border px-3 py-2 text-left transition-colors ${
                            selected
                              ? 'border-[#D4FF33] bg-[#D4FF33] text-[#09090B]'
                              : 'border-white/25 bg-[#18181B] text-white hover:border-white/60'
                          }`}
                        >
                          <div className="truncate font-archivo text-[11px] uppercase">{trait.label}</div>
                          <div
                            className={`truncate text-[11px] ${
                              selected ? 'text-[#09090B]/80' : 'text-zinc-400'
                            }`}
                          >
                            {trait.sublabel}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 03 ATTITUDE */}
                <div className="p-4">
                  <div className="mb-2.5 flex items-center justify-between">
                    <span className="font-archivo text-xs tracking-wider text-white">03 ATTITUDE</span>
                    <span className="text-[11px] text-zinc-400">Delivery & Vibe</span>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {cmsData.traits.attitudes.map((trait, idx) => {
                      const selected = idx === selectedAttitudeIdx;
                      return (
                        <button
                          key={trait.id}
                          type="button"
                          onClick={() => setSelectedAttitudeIdx(idx)}
                          className={`border px-3 py-2 text-left transition-colors ${
                            selected
                              ? 'border-[#D4FF33] bg-[#18181B] text-[#D4FF33]'
                              : 'border-white/25 bg-transparent text-zinc-300 hover:border-white/60'
                          }`}
                        >
                          <div className="truncate font-archivo text-[11px] uppercase">{trait.label}</div>
                          <div className="truncate text-[11px] text-zinc-400">{trait.sublabel}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 3. CATALOG & COFFEE VOUCHERS GRID */}
          <section className="border-b border-white/25 p-6">
            <div className="flex flex-col justify-between gap-4 border-b border-white/25 pb-4 md:flex-row md:items-center">
              <div>
                <h2 className="font-archivo text-xl tracking-tight text-white uppercase">
                  CURATED DROPS & VOUCHERS
                </h2>
                <p className="mt-1 text-xs text-zinc-400">
                  Kopi Kenangan · Tomoro Coffee · Fore Coffee · Starbucks · Creative Kits & Ads
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`border px-2.5 py-1.5 text-[11px] font-medium whitespace-nowrap transition-colors ${
                      activeCategory === cat
                        ? 'border-[#D4FF33] bg-[#D4FF33] text-[#09090B]'
                        : 'border-white/25 bg-[#18181B] text-zinc-300 hover:border-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {activeCatalog.length === 0 ? (
              <div className="py-12 text-center text-sm text-zinc-400">
                Belum ada item aktif pada kategori {activeCategory}.
              </div>
            ) : (
              <div
                className={`mt-5 grid gap-4 ${
                  isMobile ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
                }`}
              >
                {activeCatalog.map((item) => (
                  <article
                    key={item.id}
                    className="flex flex-col justify-between border border-white/25 bg-[#18181B]"
                  >
                    {/* Colored Stage Band */}
                    <div>
                      <div
                        className="flex items-center justify-between border-b border-white/25 px-4 py-2.5 text-[#09090B]"
                        style={{ backgroundColor: item.stageColor }}
                      >
                        <span className="font-archivo text-xs tracking-wider uppercase">
                          {item.brand}
                        </span>
                        <span className="text-[11px] font-bold uppercase">
                          {item.codeTag} · {item.category}
                        </span>
                      </div>

                      <div className="p-4">
                        <h3 className="text-sm font-bold text-white">{item.title}</h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-white/20 px-4 py-3">
                      <div>
                        <div className="tabular-nums font-archivo text-sm text-[#D4FF33]">
                          {formatIDR(item.price)}
                        </div>
                        {item.originalPrice && item.originalPrice > item.price && (
                          <div className="tabular-nums text-[11px] text-zinc-500 line-through">
                            {formatIDR(item.originalPrice)}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2.5">
                        <span className="tabular-nums text-[11px] text-zinc-400">
                          Stok {item.stock}
                        </span>
                        <button
                          type="button"
                          onClick={() => openItemOrder(item)}
                          className="flex items-center gap-1.5 border border-[#D4FF33] bg-[#09090B] px-3 py-1.5 text-xs font-semibold text-[#D4FF33] transition-colors hover:bg-[#D4FF33] hover:text-[#09090B]"
                        >
                          <ShoppingBag className="h-3.5 w-3.5" />
                          <span>Order</span>
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* 4. BOTTOM MARQUEE BANNER */}
          <footer className="overflow-hidden bg-[#D4FF33] py-2.5 text-[#09090B]">
            <div className="animate-marquee font-archivo text-xs tracking-widest uppercase">
              <span className="px-4">{cmsData.hero.bottomBanner}</span>
              <span className="px-4" aria-hidden="true">
                {cmsData.hero.bottomBanner}
              </span>
            </div>
          </footer>
        </div>
      </div>

      {/* Live Preview Order Checkout Modal */}
      {checkoutItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-md border border-white/30 bg-[#18181B]">
            <div className="flex items-center justify-between border-b border-white/25 bg-[#09090B] px-5 py-3.5">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#D4FF33]" />
                <h3 className="font-archivo text-sm tracking-wide text-white uppercase">
                  EXPRESS CHECKOUT
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutItem(null)}
                className="text-zinc-400 hover:text-white"
                aria-label="Close checkout"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCheckoutSubmit} className="space-y-4 p-5">
              <div className="border border-white/20 bg-[#09090B] p-3">
                <div className="text-xs text-zinc-400">{checkoutItem.category}</div>
                <div className="mt-0.5 text-sm font-bold text-white">{checkoutItem.itemTitle}</div>
                <div className="tabular-nums mt-1 font-archivo text-sm text-[#D4FF33]">
                  {formatIDR(checkoutItem.price * quantity)}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Nama Pembeli / Brand
                </label>
                <input
                  type="text"
                  required
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="Contoh: Dita Larasati"
                  className="w-full border border-white/25 bg-[#09090B] px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-[#D4FF33] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                    WhatsApp / Email
                  </label>
                  <input
                    type="text"
                    required
                    value={buyerContact}
                    onChange={(e) => setBuyerContact(e.target.value)}
                    placeholder="0812-xxxx / email"
                    className="w-full border border-white/25 bg-[#09090B] px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-[#D4FF33] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">Qty</label>
                  <input
                    type="number"
                    min={1}
                    max={99}
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                    className="tabular-nums w-full border border-white/25 bg-[#09090B] px-3 py-2 text-sm text-white focus:border-[#D4FF33] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Catatan Pesanan
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Varian kopi / brief iklan / email akun..."
                  className="w-full border border-white/25 bg-[#09090B] px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-[#D4FF33] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCheckoutItem(null)}
                  className="border border-white/25 px-4 py-2 text-xs font-medium text-zinc-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-[#D4FF33] px-5 py-2 font-archivo text-xs tracking-wider text-[#09090B] uppercase hover:bg-white disabled:opacity-60"
                >
                  {submitting ? 'Sending...' : 'Kirim ke Inbox'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
