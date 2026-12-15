import React from 'react';
import { Plus, Sliders, Trash2 } from 'lucide-react';
import type { CustomizerTraits, TraitOption } from '../types/cms';

interface TraitsManagerProps {
  traits: CustomizerTraits;
  onChange: (nextTraits: CustomizerTraits) => void;
}

type TraitGroupKey = keyof CustomizerTraits;

const GROUP_META: { key: TraitGroupKey; title: string; subtitle: string; hasColor: boolean }[] = [
  {
    key: 'colors',
    title: '01 COLOR',
    subtitle: 'Tema panggung & aksen warna pada 360° Turntable',
    hasColor: true,
  },
  {
    key: 'outfits',
    title: '02 OUTFIT',
    subtitle: 'Preset voucher kopi (Kopi Kenangan, Tomoro, Fore, Starbucks) & paket layanan',
    hasColor: false,
  },
  {
    key: 'attitudes',
    title: '03 ATTITUDE',
    subtitle: 'Mode pengiriman, gift wrap, & prioritas support',
    hasColor: false,
  },
];

export const TraitsManager: React.FC<TraitsManagerProps> = ({ traits, onChange }) => {
  const updateOption = (group: TraitGroupKey, index: number, patch: Partial<TraitOption>) => {
    const nextList = [...traits[group]];
    nextList[index] = { ...nextList[index], ...patch };
    onChange({ ...traits, [group]: nextList });
  };

  const addOption = (group: TraitGroupKey, hasColor: boolean) => {
    const newOpt: TraitOption = {
      id: `${group}-${Date.now().toString(36)}`,
      label: hasColor ? 'NEW TONE' : 'NEW PRESET',
      sublabel: 'Deskripsi singkat preset',
      value: hasColor ? '#D4FF33' : 'Custom Preset',
      ...(hasColor ? { swatchHex: '#D4FF33' } : {}),
    };
    onChange({ ...traits, [group]: [...traits[group], newOpt] });
  };

  const removeOption = (group: TraitGroupKey, index: number) => {
    if (traits[group].length <= 1) return;
    onChange({
      ...traits,
      [group]: traits[group].filter((_, idx) => idx !== index),
    });
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-white/25 pb-4">
        <div className="flex items-center gap-2">
          <Sliders className="h-4 w-4 text-[#D4FF33]" />
          <h2 className="font-archivo text-base tracking-wide text-white uppercase">
            CUSTOMIZER TRAITS MATRIX
          </h2>
        </div>
        <p className="mt-1 text-xs text-zinc-400">
          Atur opsi matriks 01 COLOR, 02 OUTFIT, dan 03 ATTITUDE. Perubahan langsung tersinkron ke 360° Turntable di Live Preview.
        </p>
      </div>

      <div className="space-y-6">
        {GROUP_META.map(({ key, title, subtitle, hasColor }) => (
          <section key={key} className="border border-white/25 bg-[#18181B]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/25 bg-[#09090B] px-4 py-3">
              <div>
                <h3 className="font-archivo text-sm tracking-wide text-[#D4FF33] uppercase">
                  {title}
                </h3>
                <p className="text-xs text-zinc-400">{subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => addOption(key, hasColor)}
                className="flex items-center gap-1 border border-white/25 bg-[#18181B] px-3 py-1.5 text-xs font-medium text-white hover:border-[#D4FF33] hover:text-[#D4FF33]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Tambah Opsi</span>
              </button>
            </div>

            <div className="divide-y divide-white/15">
              {traits[key].map((opt, idx) => (
                <div key={opt.id} className="grid gap-3 p-4 sm:grid-cols-12 sm:items-center">
                  {hasColor && (
                    <div className="sm:col-span-2 flex items-center gap-2">
                      <input
                        type="color"
                        value={opt.swatchHex || '#D4FF33'}
                        onChange={(e) =>
                          updateOption(key, idx, { swatchHex: e.target.value, value: e.target.value })
                        }
                        aria-label={`Color picker for ${opt.label}`}
                        className="h-9 w-11 cursor-pointer border border-white/25 bg-[#09090B] p-0.5"
                      />
                      <span className="font-mono text-[11px] text-zinc-400">
                        {opt.swatchHex || '#D4FF33'}
                      </span>
                    </div>
                  )}

                  <div className={hasColor ? 'sm:col-span-4' : 'sm:col-span-4'}>
                    <label className="mb-1 block text-[11px] text-zinc-400">Label</label>
                    <input
                      type="text"
                      value={opt.label}
                      onChange={(e) => updateOption(key, idx, { label: e.target.value })}
                      className="w-full border border-white/25 bg-[#09090B] px-2.5 py-1.5 font-archivo text-xs text-white uppercase focus:border-[#D4FF33] focus:outline-none"
                    />
                  </div>

                  <div className={hasColor ? 'sm:col-span-5' : 'sm:col-span-4'}>
                    <label className="mb-1 block text-[11px] text-zinc-400">Sublabel</label>
                    <input
                      type="text"
                      value={opt.sublabel}
                      onChange={(e) => updateOption(key, idx, { sublabel: e.target.value })}
                      className="w-full border border-white/25 bg-[#09090B] px-2.5 py-1.5 text-xs text-white focus:border-[#D4FF33] focus:outline-none"
                    />
                  </div>

                  {!hasColor && (
                    <div className="sm:col-span-3">
                      <label className="mb-1 block text-[11px] text-zinc-400">Value Tag</label>
                      <input
                        type="text"
                        value={opt.value}
                        onChange={(e) => updateOption(key, idx, { value: e.target.value })}
                        className="w-full border border-white/25 bg-[#09090B] px-2.5 py-1.5 text-xs text-zinc-200 focus:border-[#D4FF33] focus:outline-none"
                      />
                    </div>
                  )}

                  <div className="flex justify-end sm:col-span-1 sm:pt-4">
                    <button
                      type="button"
                      disabled={traits[key].length <= 1}
                      onClick={() => removeOption(key, idx)}
                      aria-label={`Remove ${opt.label}`}
                      className="border border-white/25 bg-[#09090B] p-1.5 text-zinc-400 hover:border-[#FB7185] hover:text-[#FB7185] disabled:opacity-30"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};
