import React from 'react';
import { Type } from 'lucide-react';
import type { HeroConfig } from '../types/cms';

interface HeroBrandEditorProps {
  hero: HeroConfig;
  onChange: (nextHero: HeroConfig) => void;
}

export const HeroBrandEditor: React.FC<HeroBrandEditorProps> = ({ hero, onChange }) => {
  const updateField = <K extends keyof HeroConfig>(key: K, value: HeroConfig[K]) => {
    onChange({ ...hero, [key]: value });
  };

  const updateLine = (index: number, patch: Partial<{ text: string; outlined: boolean }>) => {
    const nextLines = [...hero.headlineLines] as HeroConfig['headlineLines'];
    nextLines[index] = { ...nextLines[index], ...patch };
    updateField('headlineLines', nextLines);
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-white/25 pb-4">
        <div className="flex items-center gap-2">
          <Type className="h-4 w-4 text-[#D4FF33]" />
          <h2 className="font-archivo text-base tracking-wide text-white uppercase">
            HERO & BRAND COPY
          </h2>
        </div>
        <p className="mt-1 text-xs text-zinc-400">
          Edit identitas utama landing page Awshopedia. Perubahan langsung tampil di Live Preview.
        </p>
      </div>

      {/* Brand Name & Badge */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-300">Nama Brand</label>
          <input
            type="text"
            value={hero.brandName}
            onChange={(e) => updateField('brandName', e.target.value)}
            placeholder="AWSHOPEDIA"
            className="w-full border border-white/25 bg-[#09090B] px-3 py-2 font-archivo text-sm text-white uppercase focus:border-[#D4FF33] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-300">
            Badge Pil Outline
          </label>
          <input
            type="text"
            value={hero.badgeText}
            onChange={(e) => updateField('badgeText', e.target.value)}
            placeholder="CYBER DROP 24/7 // INSTANT ACCESS"
            className="w-full border border-white/25 bg-[#09090B] px-3 py-2 text-sm text-white focus:border-[#D4FF33] focus:outline-none"
          />
        </div>
      </div>

      {/* 4-Line Archivo Black Headline */}
      <div className="border border-white/25 bg-[#18181B] p-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="font-archivo text-xs tracking-wider text-white uppercase">
            4-LINE DISPLAY HEADLINE
          </span>
          <span className="text-[11px] text-zinc-400">Toggle Outline untuk gaya .text-outline-white</span>
        </div>

        <div className="space-y-2.5">
          {hero.headlineLines.map((line, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <span className="tabular-nums w-6 text-xs font-bold text-zinc-500">0{idx + 1}</span>
              <input
                type="text"
                value={line.text}
                onChange={(e) => updateLine(idx, { text: e.target.value })}
                placeholder={`Baris ${idx + 1}`}
                className="flex-1 border border-white/25 bg-[#09090B] px-3 py-2 font-archivo text-sm text-white uppercase focus:border-[#D4FF33] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => updateLine(idx, { outlined: !line.outlined })}
                className={`border px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                  line.outlined
                    ? 'border-[#D4FF33] bg-[#D4FF33] text-[#09090B]'
                    : 'border-white/25 bg-[#09090B] text-zinc-300 hover:border-white'
                }`}
              >
                {line.outlined ? 'Outline ON' : 'Solid Fill'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Script Accent & CTA */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-300">
            Aksen Skrip #D4FF33 (Caveat)
          </label>
          <input
            type="text"
            value={hero.scriptAccent}
            onChange={(e) => updateField('scriptAccent', e.target.value)}
            className="font-caveat w-full border border-white/25 bg-[#09090B] px-3 py-1.5 text-xl font-bold text-[#D4FF33] focus:border-[#D4FF33] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-300">
            Teks Tombol Kapsul CTA
          </label>
          <input
            type="text"
            value={hero.ctaLabel}
            onChange={(e) => updateField('ctaLabel', e.target.value)}
            className="w-full border border-white/25 bg-[#09090B] px-3 py-2 font-archivo text-sm text-white uppercase focus:border-[#D4FF33] focus:outline-none"
          />
        </div>
      </div>

      {/* Subtitle */}
      <div>
        <label className="mb-1.5 block text-xs font-medium text-zinc-300">Subjudul Hero</label>
        <textarea
          rows={3}
          value={hero.subtitle}
          onChange={(e) => updateField('subtitle', e.target.value)}
          className="w-full border border-white/25 bg-[#09090B] px-3 py-2 text-sm leading-relaxed text-white focus:border-[#D4FF33] focus:outline-none"
        />
      </div>

      {/* Bottom Banner */}
      <div>
        <label className="mb-1.5 block text-xs font-medium text-zinc-300">
          Banner Marquee Bawah
        </label>
        <textarea
          rows={2}
          value={hero.bottomBanner}
          onChange={(e) => updateField('bottomBanner', e.target.value)}
          className="w-full border border-white/25 bg-[#09090B] px-3 py-2 text-xs tracking-wider text-[#D4FF33] uppercase focus:border-[#D4FF33] focus:outline-none"
        />
      </div>
    </div>
  );
};
