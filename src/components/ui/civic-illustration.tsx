'use client';

import * as React from 'react';
import { cn } from '@/lib/cn';

export type CivicIllustrationName =
  'how-apply' | 'how-otp' | 'how-office' | 'how-collect' | 'hero-registry';

export interface CivicIllustrationProps {
  name: CivicIllustrationName;
  className?: string;
}

/**
 * Lightweight, theme-adaptive civic geometric SVG illustrations (<2.5 KB each).
 * Purely decorative (aria-hidden) — paired with plain-language headings and labels.
 */
export function CivicIllustration({ name, className }: CivicIllustrationProps) {
  switch (name) {
    case 'how-apply':
      return (
        <svg
          viewBox="0 0 120 96"
          fill="none"
          aria-hidden="true"
          className={cn('h-24 w-auto', className)}
        >
          <rect
            x="16"
            y="10"
            width="72"
            height="76"
            rx="10"
            fill="var(--color-brand-tint)"
            stroke="var(--color-brand-primary)"
            strokeWidth="2"
          />
          <rect x="28" y="24" width="36" height="6" rx="3" fill="var(--color-brand-primary)" />
          <rect
            x="28"
            y="38"
            width="48"
            height="5"
            rx="2.5"
            fill="var(--color-text-muted)"
            opacity="0.45"
          />
          <rect
            x="28"
            y="49"
            width="42"
            height="5"
            rx="2.5"
            fill="var(--color-text-muted)"
            opacity="0.45"
          />
          <rect
            x="28"
            y="60"
            width="28"
            height="5"
            rx="2.5"
            fill="var(--color-text-muted)"
            opacity="0.45"
          />
          <circle
            cx="88"
            cy="66"
            r="18"
            fill="var(--color-surface)"
            stroke="var(--color-brand-primary)"
            strokeWidth="2"
          />
          <path d="M80 71L93 58L97 62L84 75L79 76L80 71Z" fill="var(--color-brand-primary)" />
          <circle cx="24" cy="18" r="3" fill="var(--color-accent-red)" />
        </svg>
      );

    case 'how-otp':
      return (
        <svg
          viewBox="0 0 120 96"
          fill="none"
          aria-hidden="true"
          className={cn('h-24 w-auto', className)}
        >
          <rect
            x="32"
            y="8"
            width="52"
            height="80"
            rx="10"
            fill="var(--color-surface)"
            stroke="var(--color-brand-primary)"
            strokeWidth="2"
          />
          <rect x="40" y="20" width="36" height="46" rx="4" fill="var(--color-brand-tint)" />
          <rect x="46" y="34" width="6" height="10" rx="2" fill="var(--color-brand-primary)" />
          <rect x="55" y="34" width="6" height="10" rx="2" fill="var(--color-brand-primary)" />
          <rect x="64" y="34" width="6" height="10" rx="2" fill="var(--color-brand-primary)" />
          <circle cx="58" cy="76" r="3.5" fill="var(--color-brand-primary)" opacity="0.6" />
          <circle cx="88" cy="28" r="16" fill="var(--color-brand-primary)" />
          <path
            d="M81 28L86 33L95 23"
            stroke="var(--color-on-brand)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <line
            x1="46"
            y1="52"
            x2="70"
            y2="52"
            stroke="var(--color-accent-gold)"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'how-office':
      return (
        <svg
          viewBox="0 0 120 96"
          fill="none"
          aria-hidden="true"
          className={cn('h-24 w-auto', className)}
        >
          <path
            d="M16 36L60 12L104 36H16Z"
            fill="var(--color-brand-tint)"
            stroke="var(--color-brand-primary)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <rect
            x="24"
            y="36"
            width="72"
            height="44"
            fill="var(--color-surface)"
            stroke="var(--color-brand-primary)"
            strokeWidth="2"
          />
          <line
            x1="38"
            y1="44"
            x2="38"
            y2="72"
            stroke="var(--color-brand-primary)"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <line
            x1="60"
            y1="44"
            x2="60"
            y2="72"
            stroke="var(--color-brand-primary)"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <line
            x1="82"
            y1="44"
            x2="82"
            y2="72"
            stroke="var(--color-brand-primary)"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <rect x="16" y="78" width="88" height="6" rx="3" fill="var(--color-brand-primary)" />
          <circle cx="60" cy="25" r="4" fill="var(--color-accent-gold)" />
        </svg>
      );

    case 'how-collect':
      return (
        <svg
          viewBox="0 0 120 96"
          fill="none"
          aria-hidden="true"
          className={cn('h-24 w-auto', className)}
        >
          <rect
            x="14"
            y="14"
            width="92"
            height="66"
            rx="10"
            fill="var(--color-surface)"
            stroke="var(--color-brand-primary)"
            strokeWidth="2"
          />
          <rect
            x="20"
            y="20"
            width="80"
            height="54"
            rx="6"
            stroke="var(--color-accent-gold)"
            strokeWidth="1.25"
            strokeDasharray="3 2"
          />
          <rect x="30" y="30" width="38" height="6" rx="3" fill="var(--color-brand-primary)" />
          <rect
            x="30"
            y="43"
            width="30"
            height="4.5"
            rx="2"
            fill="var(--color-text-muted)"
            opacity="0.5"
          />
          <rect
            x="30"
            y="53"
            width="24"
            height="4.5"
            rx="2"
            fill="var(--color-text-muted)"
            opacity="0.5"
          />
          <circle
            cx="82"
            cy="52"
            r="14"
            fill="var(--color-brand-tint)"
            stroke="var(--color-brand-primary)"
            strokeWidth="2"
          />
          <path
            d="M76 52L80 56L89 47"
            stroke="var(--color-brand-primary)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="82" cy="30" r="3" fill="var(--color-accent-red)" />
        </svg>
      );

    case 'hero-registry':
      return (
        <svg
          viewBox="0 0 360 260"
          fill="none"
          aria-hidden="true"
          className={cn('h-auto w-full', className)}
        >
          {/* Base Certificate Card */}
          <rect
            x="24"
            y="20"
            width="270"
            height="194"
            rx="14"
            fill="var(--color-surface)"
            stroke="var(--color-brand-primary)"
            strokeWidth="2"
          />
          <rect
            x="34"
            y="30"
            width="250"
            height="174"
            rx="10"
            stroke="var(--color-accent-gold)"
            strokeWidth="1.25"
            strokeDasharray="4 3"
          />
          {/* Top civic bar */}
          <rect x="48" y="44" width="222" height="34" rx="7" fill="var(--color-brand-tint)" />
          <circle cx="66" cy="61" r="10" fill="var(--color-brand-primary)" />
          <circle cx="66" cy="61" r="4" fill="var(--color-accent-red)" />
          <rect x="86" y="54" width="110" height="6" rx="3" fill="var(--color-brand-primary)" />
          <rect
            x="86"
            y="64"
            width="74"
            height="4"
            rx="2"
            fill="var(--color-text-muted)"
            opacity="0.55"
          />
          {/* Segmented 17-digit preview */}
          <rect
            x="48"
            y="94"
            width="48"
            height="24"
            rx="5"
            fill="var(--color-surface-subtle)"
            stroke="var(--color-border-subtle)"
          />
          <rect
            x="104"
            y="94"
            width="48"
            height="24"
            rx="5"
            fill="var(--color-surface-subtle)"
            stroke="var(--color-border-subtle)"
          />
          <rect
            x="160"
            y="94"
            width="48"
            height="24"
            rx="5"
            fill="var(--color-surface-subtle)"
            stroke="var(--color-border-subtle)"
          />
          <rect
            x="216"
            y="94"
            width="54"
            height="24"
            rx="5"
            fill="var(--color-surface-subtle)"
            stroke="var(--color-border-subtle)"
          />
          {/* Record lines */}
          <rect
            x="48"
            y="134"
            width="144"
            height="7"
            rx="3.5"
            fill="var(--color-text-primary)"
            opacity="0.22"
          />
          <rect
            x="48"
            y="150"
            width="116"
            height="6"
            rx="3"
            fill="var(--color-text-muted)"
            opacity="0.28"
          />
          <rect
            x="48"
            y="166"
            width="132"
            height="6"
            rx="3"
            fill="var(--color-text-muted)"
            opacity="0.28"
          />
          {/* Floating Verified Seal */}
          <rect
            x="212"
            y="148"
            width="124"
            height="86"
            rx="12"
            fill="var(--color-surface)"
            stroke="var(--color-brand-primary)"
            strokeWidth="2"
          />
          <circle cx="244" cy="191" r="18" fill="var(--color-brand-primary)" />
          <path
            d="M236 191L242 197L253 185"
            stroke="var(--color-on-brand)"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="272" y="180" width="48" height="7" rx="3.5" fill="var(--color-brand-primary)" />
          <rect
            x="272"
            y="194"
            width="38"
            height="5"
            rx="2.5"
            fill="var(--color-text-muted)"
            opacity="0.45"
          />
        </svg>
      );
  }
}
