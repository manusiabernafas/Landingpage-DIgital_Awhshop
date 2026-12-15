import React from 'react';

/**
 * 16px x 16px Viewfinder crop marks placed 16px from container corners
 */
export const ViewfinderCropMarks: React.FC<{ color?: string }> = ({ color = 'border-white/70' }) => (
  <div className="pointer-events-none absolute inset-0" aria-hidden="true">
    <span className={`absolute top-4 left-4 h-4 w-4 border-t-2 border-l-2 ${color}`} />
    <span className={`absolute top-4 right-4 h-4 w-4 border-t-2 border-r-2 ${color}`} />
    <span className={`absolute bottom-4 left-4 h-4 w-4 border-b-2 border-l-2 ${color}`} />
    <span className={`absolute right-4 bottom-4 h-4 w-4 border-r-2 border-b-2 ${color}`} />
  </div>
);

export const WireframeGlobe: React.FC<{ className?: string }> = ({ className = 'w-10 h-10 text-white/75' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="1.5" />
    <ellipse cx="32" cy="32" rx="14" ry="28" stroke="currentColor" strokeWidth="1.5" />
    <line x1="4" y1="32" x2="60" y2="32" stroke="currentColor" strokeWidth="1.5" />
    <path d="M8 20H56" stroke="currentColor" strokeWidth="1.25" />
    <path d="M8 44H56" stroke="currentColor" strokeWidth="1.25" />
  </svg>
);

export const OrbitRings: React.FC<{ className?: string }> = ({ className = 'w-28 h-16 text-white/40' }) => (
  <svg viewBox="0 0 140 70" fill="none" className={className} aria-hidden="true">
    <ellipse
      cx="70"
      cy="35"
      rx="64"
      ry="18"
      transform="rotate(-12 70 35)"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeDasharray="4 4"
    />
    <ellipse
      cx="70"
      cy="35"
      rx="50"
      ry="12"
      transform="rotate(8 70 35)"
      stroke="currentColor"
      strokeWidth="1"
    />
    <circle cx="122" cy="22" r="3" fill="#D4FF33" />
  </svg>
);

export const Y2KSparkle: React.FC<{ className?: string }> = ({ className = 'w-6 h-6 text-[#D4FF33]' }) => (
  <svg viewBox="0 0 32 32" fill="currentColor" className={className} aria-hidden="true">
    <path d="M16 0L19.4 12.6L32 16L19.4 19.4L16 32L12.6 19.4L0 16L12.6 12.6L16 0Z" />
  </svg>
);

export const SlashStripes: React.FC<{ className?: string }> = ({ className = 'text-xs tracking-[0.25em] text-[#D4FF33]' }) => (
  <span className={`font-archivo select-none ${className}`} aria-hidden="true">
    /////
  </span>
);
