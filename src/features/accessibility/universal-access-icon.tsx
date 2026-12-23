'use client';

import * as React from 'react';
import { cn } from '@/lib/cn';

export interface UniversalAccessIconProps {
  className?: string;
  /** 'filled' renders myGov-style emerald circle with crisp white human figure; 'inverted' works on dark green headers */
  variant?: 'filled' | 'inverted';
}

/**
 * Iconic Universal Accessibility Emblem (matching myGov.bd's circular outstretched-human symbol).
 * High-Contrast AAA adaptive, crisp at 18px–44px, zero external icon-font dependencies.
 */
export function UniversalAccessIcon({
  className,
  variant = 'filled',
}: UniversalAccessIconProps) {
  const isInverted = variant === 'inverted';

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn('shrink-0', className)}
    >
      {/* Outer solid medallion circle */}
      <circle
        cx="12"
        cy="12"
        r="11"
        className={
          isInverted
            ? 'fill-white/15 stroke-[#E5C77B]'
            : 'fill-[var(--color-brand-primary)] [html[data-contrast=high]_&]:fill-[#7CFFB2]'
        }
        strokeWidth={isInverted ? 1.4 : 0}
      />
      {/* Crisp white inner ring (signature myGov badge look) */}
      <circle
        cx="12"
        cy="12"
        r="9.25"
        stroke="currentColor"
        strokeWidth="1.2"
        className={
          isInverted
            ? 'text-white/75'
            : 'text-white/90 [html[data-contrast=high]_&]:text-[#080D0B]/75'
        }
      />
      {/* Centered human head */}
      <circle
        cx="12"
        cy="6.7"
        r="1.55"
        className={
          isInverted ? 'fill-white' : 'fill-white [html[data-contrast=high]_&]:fill-[#080D0B]'
        }
      />
      {/* Outstretched arms + torso + standing legs */}
      <path
        d="M6.4 9.75C8.35 10.2 10.1 10.4 12 10.4C13.9 10.4 15.65 10.2 17.6 9.75"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        className={
          isInverted ? 'text-white' : 'text-white [html[data-contrast=high]_&]:text-[#080D0B]'
        }
      />
      <path
        d="M12 10.4V14.1M12 14.1L9.2 18.4M12 14.1L14.8 18.4"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={
          isInverted ? 'text-white' : 'text-white [html[data-contrast=high]_&]:text-[#080D0B]'
        }
      />
    </svg>
  );
}
