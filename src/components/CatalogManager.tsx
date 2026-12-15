import React, { useMemo, useState } from 'react';
import { Coffee, Copy, Edit3, Package, Plus, Search, Trash2, X } from 'lucide-react';
import type { CatalogCategory, CatalogItem, StageColor } from '../types/cms';

interface CatalogManagerProps {
  items: CatalogItem[];
  onChange: (nextItems: CatalogItem[]) => void;
}

const CATEGORIES: ('All' | CatalogCategory)[] = [
  'All',
  'Coffee Vouchers',
  'Digital Product',
  'Advertising',
  'Apps Premium',
];

const COFFEE_BRANDS = ['All Brands', 'Kopi Kenangan', 'Tomoro Coffee', 'Fore Coffee', 'Starbucks'];

const STAGE_COLORS: { hex: StageColor; name: string }[] = [
  { hex: '#A3E635', name: 'Acid Lime' },
  { hex: '#D97706', name: 'Roast Amber' },
  { hex: '#E879F9', name: 'Cyber Orchid' },
  { hex: '#FB7185', name: 'Neon Rose' },
];

function formatIDR(val: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(val);
}

const EMPTY_FORM: Omit<CatalogItem, 'id'> = {
  title: '',
  category: 'Coffee Vouchers',
  brand: 'Kopi Kenangan',
  price: 18000,
  originalPrice: 28000,
  description: '',
  stock: 25,
  active: true,
  stageColor: '#A3E635',
  codeTag: 'NEW-DROP',
};

export const CatalogManager: React.FC<CatalogManagerProps> = ({ items, onChange }) => {
  const [categoryFilter, setCategoryFilter] = useState<'All' | CatalogCategory>('All');
  const [brandFilter, setBrandFilter] = useState<string>('All Brands');
  const [query, setQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formState, setFormState] = useState<Omit<CatalogItem, 'id'>>(EMPTY_FORM);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      if (brandFilter !== 'All Brands' && item.brand.toLowerCase() !== brandFilter.toLowerCase()) {
        return false;
      }
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          item.title.toLowerCase().includes(q) ||
          item.brand.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.codeTag.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [items, categoryFilter, brandFilter, query]);

  const openAddModal = () => {
    setEditingId(null);
    setFormState({
      ...EMPTY_FORM,
      category: categoryFilter === 'All' ? 'Coffee Vouchers' : categoryFilter,
      brand: brandFilter !== 'All Brands' ? brandFilter : 'Kopi Kenangan',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (item: CatalogItem) => {
    setEditingId(item.id);
    setFormState({
      title: item.title,
      category: item.category,
      brand: item.brand,
      price: item.price,
      originalPrice: item.originalPrice,
      description: item.description,
      stock: item.stock,
      active: item.active,
      stageColor: item.stageColor,
      codeTag: item.codeTag,
    });
    setIsModalOpen(true);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.title.trim()) return;

    if (editingId) {
      onChange(
        items.map((it) =>
          it.id === editingId
            ? {
                ...it,
                ...formState,
                title: formState.title.trim(),
                brand: formState.brand.trim() || 'Awshopedia',
                codeTag: formState.codeTag.trim().toUpperCase() || 'ITEM',
              }
            : it,
        ),
      );
    } else {
      const newItem: CatalogItem = {
        ...formState,
        id: `item-${Date.now().toString(36)}`,
        title: formState.title.trim(),
        brand: formState.brand.trim() || 'Awshopedia',
        codeTag: formState.codeTag.trim().toUpperCase() || 'DROP',
      };
      onChange([newItem, ...items]);
    }
    setIsModalOpen(false);
  };

  const handleDuplicate = (item: CatalogItem) => {
    const clone: CatalogItem = {
      ...item,
      id: `item-${Date.now().toString(36)}`,
      title: `${item.title} (Copy)`,
      codeTag: `${item.codeTag}-2`,
    };
    const idx = items.findIndex((x) => x.id === item.id);
    const next = [...items];
    next.splice(idx + 1, 0, clone);
    onChange(next);
  };

  const handleDelete = (id: string) => {
    onChange(items.filter((it) => it.id !== id));
  };

  const toggleActive = (id: string) => {
    onChange(items.map((it) => (it.id === id ? { ...it, active: !it.active } : it)));
  };

  const cycleStageColor = (id: string, color: StageColor) => {
    onChange(items.map((it) => (it.id === id ? { ...it, stageColor: color } : it)));
  };

  return (
    <div className="space-y-5">
      {/* Header + Add CTA */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/25 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 text-[#D4FF33]" />
            <h2 className="font-archivo text-base tracking-wide text-white uppercase">
              CATALOG & COFFEE VOUCHERS
            </h2>
          </div>
          <p className="mt-1 text-xs text-zinc-400">
            Kelola Digital Product, Advertising, Apps Premium & Coffee Vouchers (Kopi Kenangan, Tomoro, Fore, Starbucks).
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="flex items-center gap-1.5 bg-[#D4FF33] px-4 py-2 font-archivo text-xs tracking-wider text-[#09090B] uppercase hover:bg-white"
        >
          <Plus className="h-4 w-4" />
          <span>Tambah Item</span>
        </button>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {CATEGORIES.map((cat) => {
          const count =
            cat === 'All' ? items.length : items.filter((it) => it.category === cat).length;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                categoryFilter === cat
                  ? 'border-[#D4FF33] bg-[#D4FF33] text-[#09090B]'
                  : 'border-white/25 bg-[#18181B] text-zinc-300 hover:border-white'
              }`}
            >
              <span>{cat}</span>
              <span className="tabular-nums ml-1.5 opacity-75">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Coffee Brand Quick Filter + Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 flex items-center gap-1 text-xs text-zinc-400">
            <Coffee className="h-3.5 w-3.5 text-[#D4FF33]" />
            Brand Kopi:
          </span>
          {COFFEE_BRANDS.map((brand) => (
            <button
              key={brand}
              type="button"
              onClick={() => setBrandFilter(brand)}
              className={`border px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
                brandFilter === brand
                  ? 'border-white bg-white text-[#09090B]'
                  : 'border-white/25 bg-[#09090B] text-zinc-300 hover:border-white/60'
              }`}
            >
              {brand}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-56">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5 text-zinc-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari judul, merek, kode..."
            className="w-full border border-white/25 bg-[#09090B] py-1.5 pr-3 pl-8 text-xs text-white placeholder-zinc-500 focus:border-[#D4FF33] focus:outline-none"
          />
        </div>
      </div>

      {/* Items List */}
      {filteredItems.length === 0 ? (
        <div className="border border-white/25 bg-[#18181B] p-8 text-center">
          <p className="text-sm text-zinc-300">Tidak ada item yang cocok dengan filter saat ini.</p>
          <button
            type="button"
            onClick={() => {
              setCategoryFilter('All');
              setBrandFilter('All Brands');
              setQuery('');
            }}
            className="mt-3 border border-white/25 px-3 py-1.5 text-xs text-[#D4FF33] hover:border-[#D4FF33]"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className={`border border-white/25 bg-[#18181B] transition-opacity ${
                item.active ? 'opacity-100' : 'opacity-65'
              }`}
            >
              {/* Stage Color Header Strip */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/20 px-4 py-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-3.5 w-3.5 shrink-0 border border-white/40"
                    style={{ backgroundColor: item.stageColor }}
                  />
                  <span className="font-archivo text-xs text-white uppercase">{item.brand}</span>
                  <span className="text-xs text-zinc-500">·</span>
                  <span className="text-xs text-zinc-300">{item.category}</span>
                  <span className="text-xs text-zinc-500">·</span>
                  <span className="text-xs font-mono text-zinc-400">{item.codeTag}</span>
                </div>

                {/* Quick Stage Color Picker */}
                <div className="flex items-center gap-1.5">
                  <span className="mr-1 text-[11px] text-zinc-400">Stage:</span>
                  {STAGE_COLORS.map((sc) => (
                    <button
                      key={sc.hex}
                      type="button"
                      title={sc.name}
                      onClick={() => cycleStageColor(item.id, sc.hex)}
                      aria-label={`Set stage color ${sc.name}`}
                      className={`h-4 w-4 border transition-transform ${
                        item.stageColor === sc.hex
                          ? 'scale-110 border-white ring-1 ring-white'
                          : 'border-white/30 opacity-75 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: sc.hex }}
                    />
                  ))}
                </div>
              </div>

              {/* Body */}
              <div className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-bold text-white">{item.title}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-zinc-400">{item.description}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
                    <span className="tabular-nums font-archivo text-[#D4FF33]">
                      {formatIDR(item.price)}
                    </span>
                    {item.originalPrice && item.originalPrice > item.price && (
                      <span className="tabular-nums text-zinc-500 line-through">
                        {formatIDR(item.originalPrice)}
                      </span>
                    )}
                    <span className="text-zinc-500">·</span>
                    <span className="tabular-nums text-zinc-300">Stok: {item.stock}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleActive(item.id)}
                    className={`border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                      item.active
                        ? 'border-[#A3E635] bg-[#A3E635]/15 text-[#A3E635]'
                        : 'border-white/25 bg-[#09090B] text-zinc-400'
                    }`}
                  >
                    {item.active ? 'Aktif' : 'Nonaktif'}
                  </button>

                  <button
                    type="button"
                    onClick={() => openEditModal(item)}
                    className="flex items-center gap-1 border border-white/25 bg-[#09090B] px-2.5 py-1.5 text-xs text-white hover:border-[#D4FF33] hover:text-[#D4FF33]"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDuplicate(item)}
                    title="Duplikasi item"
                    className="flex items-center gap-1 border border-white/25 bg-[#09090B] px-2.5 py-1.5 text-xs text-zinc-300 hover:border-white hover:text-white"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>Duplikat</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    title="Hapus item"
                    aria-label={`Delete ${item.title}`}
                    className="border border-white/25 bg-[#09090B] p-1.5 text-zinc-400 hover:border-[#FB7185] hover:text-[#FB7185]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Item Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto border border-white/30 bg-[#18181B]">
            <div className="flex items-center justify-between border-b border-white/25 bg-[#09090B] px-5 py-3.5">
              <h3 className="font-archivo text-sm tracking-wide text-white uppercase">
                {editingId ? 'EDIT ITEM KATALOG' : 'TAMBAH ITEM KATALOG BARU'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-zinc-400 hover:text-white"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveForm} className="space-y-4 p-5">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">Judul Item</label>
                <input
                  type="text"
                  required
                  value={formState.title}
                  onChange={(e) => setFormState({ ...formState, title: e.target.value })}
                  placeholder="Contoh: Kopi Kenangan Mantan — Voucher Reguler"
                  className="w-full border border-white/25 bg-[#09090B] px-3 py-2 text-sm text-white focus:border-[#D4FF33] focus:outline-none"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">Kategori</label>
                  <select
                    value={formState.category}
                    onChange={(e) =>
                      setFormState({ ...formState, category: e.target.value as CatalogCategory })
                    }
                    className="w-full border border-white/25 bg-[#09090B] px-3 py-2 text-sm text-white focus:border-[#D4FF33] focus:outline-none"
                  >
                    <option value="Coffee Vouchers">Coffee Vouchers</option>
                    <option value="Digital Product">Digital Product</option>
                    <option value="Advertising">Advertising</option>
                    <option value="Apps Premium">Apps Premium</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                    Merek / Partner
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.brand}
                    onChange={(e) => setFormState({ ...formState, brand: e.target.value })}
                    placeholder="Kopi Kenangan / Tomoro Coffee / Fore Coffee / Starbucks"
                    className="w-full border border-white/25 bg-[#09090B] px-3 py-2 text-sm text-white focus:border-[#D4FF33] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                    Harga Jual (Rp)
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={formState.price}
                    onChange={(e) => setFormState({ ...formState, price: Number(e.target.value) })}
                    className="tabular-nums w-full border border-white/25 bg-[#09090B] px-3 py-2 text-sm text-white focus:border-[#D4FF33] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                    Harga Coret (Rp)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={formState.originalPrice || ''}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        originalPrice: e.target.value ? Number(e.target.value) : undefined,
                      })
                    }
                    className="tabular-nums w-full border border-white/25 bg-[#09090B] px-3 py-2 text-sm text-white focus:border-[#D4FF33] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">Stok</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={formState.stock}
                    onChange={(e) => setFormState({ ...formState, stock: Number(e.target.value) })}
                    className="tabular-nums w-full border border-white/25 bg-[#09090B] px-3 py-2 text-sm text-white focus:border-[#D4FF33] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                    Kode Tag Singkat
                  </label>
                  <input
                    type="text"
                    value={formState.codeTag}
                    onChange={(e) => setFormState({ ...formState, codeTag: e.target.value })}
                    placeholder="KK-REG"
                    className="w-full border border-white/25 bg-[#09090B] px-3 py-2 text-sm uppercase text-white focus:border-[#D4FF33] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                    Warna Panggung Kartu
                  </label>
                  <div className="flex items-center gap-2 pt-1">
                    {STAGE_COLORS.map((sc) => (
                      <button
                        key={sc.hex}
                        type="button"
                        onClick={() => setFormState({ ...formState, stageColor: sc.hex })}
                        className={`h-8 flex-1 border text-[11px] font-bold text-[#09090B] ${
                          formState.stageColor === sc.hex
                            ? 'border-white ring-2 ring-white'
                            : 'border-white/25 opacity-80'
                        }`}
                        style={{ backgroundColor: sc.hex }}
                      >
                        {sc.hex}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">Deskripsi</label>
                <textarea
                  rows={3}
                  value={formState.description}
                  onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                  placeholder="Detail masa berlaku, cara redeem, atau deliverable..."
                  className="w-full border border-white/25 bg-[#09090B] px-3 py-2 text-sm text-white focus:border-[#D4FF33] focus:outline-none"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-xs text-zinc-300">
                <input
                  type="checkbox"
                  checked={formState.active}
                  onChange={(e) => setFormState({ ...formState, active: e.target.checked })}
                  className="h-4 w-4 accent-[#D4FF33]"
                />
                <span>Tampilkan di Landing Page (Status Aktif)</span>
              </label>

              <div className="flex items-center justify-end gap-2 border-t border-white/20 pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="border border-white/25 px-4 py-2 text-xs font-medium text-zinc-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#D4FF33] px-5 py-2 font-archivo text-xs tracking-wider text-[#09090B] uppercase hover:bg-white"
                >
                  {editingId ? 'Simpan Perubahan' : 'Tambah ke Katalog'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
