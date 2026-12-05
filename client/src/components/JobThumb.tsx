import type { ReactNode } from 'react';

const thumbs: Record<string, ReactNode> = {
  WEB_DEV: (
    <>
      <rect x="8" y="10" width="164" height="92" rx="10" fill="var(--card)" stroke="var(--border)" />
      <rect x="8" y="10" width="164" height="16" rx="10" fill="var(--primary-light)" />
      <circle cx="20" cy="18" r="2.5" fill="#F87171" />
      <circle cx="29" cy="18" r="2.5" fill="#FBBF24" />
      <circle cx="38" cy="18" r="2.5" fill="#34D399" />
      <rect x="20" y="36" width="70" height="8" rx="4" fill="var(--primary)" />
      <rect x="20" y="50" width="100" height="5" rx="2.5" fill="var(--border)" />
      <rect x="20" y="60" width="84" height="5" rx="2.5" fill="var(--border)" />
      <rect x="20" y="74" width="40" height="14" rx="7" fill="var(--primary)" />
      <rect x="122" y="36" width="40" height="52" rx="6" fill="var(--secondary)" opacity="0.5" />
    </>
  ),
  APP_DEV: (
    <>
      <rect x="62" y="6" width="56" height="98" rx="12" fill="var(--card)" stroke="var(--border)" strokeWidth="2" />
      <rect x="80" y="11" width="20" height="4" rx="2" fill="var(--border)" />
      <rect x="70" y="24" width="40" height="22" rx="6" fill="var(--primary)" />
      <rect x="70" y="52" width="40" height="8" rx="4" fill="var(--primary-light)" />
      <rect x="70" y="64" width="40" height="8" rx="4" fill="var(--primary-light)" />
      <rect x="70" y="82" width="40" height="12" rx="6" fill="var(--secondary)" />
    </>
  ),
  UI_UX: (
    <>
      <rect x="12" y="16" width="100" height="70" rx="8" fill="var(--primary-light)" stroke="var(--border)" />
      <rect x="58" y="34" width="108" height="70" rx="8" fill="var(--card)" stroke="var(--primary)" strokeWidth="1.5" />
      <circle cx="80" cy="56" r="10" fill="var(--secondary)" />
      <rect x="98" y="48" width="56" height="6" rx="3" fill="var(--primary)" />
      <rect x="98" y="60" width="40" height="5" rx="2.5" fill="var(--border)" />
      <rect x="70" y="78" width="84" height="14" rx="7" fill="var(--primary)" opacity="0.85" />
      <path d="M140 70 L140 92 L146 87 L151 96 L155 94 L150 85 L158 85 Z" fill="var(--text-primary)" />
    </>
  ),
  GRAPHIC_DESIGN: (
    <>
      <rect x="40" y="6" width="100" height="98" rx="8" fill="var(--primary)" />
      <circle cx="90" cy="42" r="20" fill="#fff" opacity="0.92" />
      <path d="M62 86 L90 56 L118 86 Z" fill="var(--secondary)" opacity="0.9" />
      <rect x="54" y="92" width="72" height="5" rx="2.5" fill="#fff" opacity="0.7" />
    </>
  ),
  DATA_SCIENCE: (
    <>
      <rect x="10" y="10" width="160" height="92" rx="10" fill="var(--card)" stroke="var(--border)" />
      <rect x="28" y="60" width="16" height="30" rx="3" fill="var(--secondary)" />
      <rect x="52" y="44" width="16" height="46" rx="3" fill="var(--primary)" />
      <rect x="76" y="52" width="16" height="38" rx="3" fill="var(--secondary)" />
      <rect x="100" y="30" width="16" height="60" rx="3" fill="var(--primary)" />
      <rect x="124" y="40" width="16" height="50" rx="3" fill="var(--secondary)" />
      <rect x="22" y="20" width="50" height="6" rx="3" fill="var(--border)" />
    </>
  ),
  VIDEO_EDITING: (
    <>
      <rect x="10" y="8" width="160" height="62" rx="10" fill="var(--card)" stroke="var(--border)" />
      <circle cx="90" cy="39" r="15" fill="var(--primary)" />
      <path d="M85 32 L98 39 L85 46 Z" fill="#fff" />
      <rect x="10" y="78" width="160" height="26" rx="8" fill="var(--primary-light)" />
      <rect x="18" y="85" width="50" height="12" rx="4" fill="var(--primary)" />
      <rect x="72" y="85" width="34" height="12" rx="4" fill="var(--secondary)" />
      <rect x="110" y="85" width="52" height="12" rx="4" fill="var(--primary)" opacity="0.6" />
    </>
  ),
  WRITING: (
    <>
      <rect x="34" y="6" width="96" height="98" rx="8" fill="var(--card)" stroke="var(--border)" />
      <rect x="46" y="20" width="50" height="7" rx="3.5" fill="var(--primary)" />
      <rect x="46" y="36" width="72" height="5" rx="2.5" fill="var(--border)" />
      <rect x="46" y="48" width="64" height="5" rx="2.5" fill="var(--border)" />
      <rect x="46" y="60" width="72" height="5" rx="2.5" fill="var(--border)" />
      <rect x="46" y="72" width="44" height="5" rx="2.5" fill="var(--border)" />
      <path d="M124 70 L152 42 L160 50 L132 78 L122 80 Z" fill="var(--secondary)" />
    </>
  ),
  MARKETING: (
    <>
      <rect x="10" y="10" width="160" height="92" rx="10" fill="var(--card)" stroke="var(--border)" />
      <polyline points="24,84 56,62 84,70 114,40 154,24" stroke="var(--primary)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <circle cx="154" cy="24" r="6" fill="var(--secondary)" />
      <rect x="24" y="20" width="44" height="6" rx="3" fill="var(--border)" />
    </>
  ),
  TRANSLATION: (
    <>
      <rect x="12" y="14" width="90" height="46" rx="14" fill="var(--primary)" />
      <path d="M30 60 L24 78 L46 60 Z" fill="var(--primary)" />
      <rect x="26" y="28" width="54" height="6" rx="3" fill="#fff" opacity="0.9" />
      <rect x="26" y="40" width="38" height="6" rx="3" fill="#fff" opacity="0.7" />
      <rect x="78" y="52" width="90" height="46" rx="14" fill="var(--card)" stroke="var(--secondary)" strokeWidth="2" />
      <rect x="92" y="66" width="54" height="6" rx="3" fill="var(--secondary)" />
      <rect x="92" y="78" width="38" height="6" rx="3" fill="var(--border)" />
    </>
  ),
  OTHER: (
    <>
      <rect x="22" y="14" width="64" height="38" rx="10" fill="var(--primary)" />
      <rect x="94" y="14" width="64" height="38" rx="10" fill="var(--secondary)" opacity="0.7" />
      <rect x="22" y="58" width="64" height="38" rx="10" fill="var(--primary-light)" stroke="var(--border)" />
      <rect x="94" y="58" width="64" height="38" rx="10" fill="var(--card)" stroke="var(--primary)" />
    </>
  ),
};

export default function JobThumb({ category }: { category: string }) {
  return (
    <svg viewBox="0 0 180 110" fill="none" role="presentation">
      {thumbs[category] ?? thumbs.OTHER}
    </svg>
  );
}