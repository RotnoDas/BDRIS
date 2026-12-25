'use client';

import * as React from 'react';
import { cn } from '@/lib/cn';

export interface UniversalAccessIconProps {
  className?: string;
  /**
   * - 'filled': High-visibility Bangladesh emerald (#006A4E) medallion with crisp white inner ring & bold active accessibility emblem
   * - 'inverted': Deep emerald/gold-trimmed medallion for dark headers
   * - 'glyph': Pure crisp currentColor emblem (used inside the vibrant solid green floating FAB)
   */
  variant?: 'filled' | 'inverted' | 'glyph';
}

/**
 * High-Visibility Official Accessibility Emblem (Dynamic Active Mobility / Universal Access).
 * Bold, unmistakable white silhouette on vibrant Bangladesh emerald (#006A4E),
 * immediately recognizable at 20px–48px and WCAG AAA high-contrast adaptive.
 */
export function UniversalAccessIcon({
  className,
  variant = 'filled',
}: UniversalAccessIconProps) {
  const isInverted = variant === 'inverted';
  const isGlyph = variant === 'glyph';

  if (isGlyph) {
    return (
      <svg
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className={cn('shrink-0', className)}
      >
        {/* Head */}
        <circle cx="15.2" cy="6.2" r="2.35" fill="currentColor" />
        {/* Dynamic forward torso, reaching arm & bent knee */}
        <path
          d="M14.2 10.1L12.6 15.1H18.1L20.6 20.5"
          stroke="currentColor"
          strokeWidth="2.45"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Active outstretched forward arm */}
        <path
          d="M13.6 11.4L18.4 10.6"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        {/* Crisp motion wheel arc */}
        <path
          d="M10.1 13.3C7.7 14.3 6.3 16.9 6.9 19.6C7.5 22.4 10.2 24.1 13 23.6C15.1 23.2 16.7 21.7 17.3 19.8"
          stroke="currentColor"
          strokeWidth="2.35"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={cn('shrink-0', className)}
    >
      {/* Vibrant high-visibility Bangladesh emerald circular badge */}
      <circle
        cx="16"
        cy="16"
        r="15"
        className={
          isInverted
            ? 'fill-[#006A4E] stroke-[#E5C77B]'
            : 'fill-[#006A4E] [html[data-contrast=high]_&]:fill-[#7CFFB2]'
        }
        strokeWidth={isInverted ? 1.75 : 0}
      />
      {/* Crisp inner halo ring for instant silhouette separation */}
      <circle
        cx="16"
        cy="16"
        r="12.8"
        stroke="currentColor"
        strokeWidth="1.35"
        className={
          isInverted
            ? 'text-white/85'
            : 'text-white/90 [html[data-contrast=high]_&]:text-[#080D0B]/80'
        }
      />
      {/* Bold Dynamic Accessibility Emblem (high-visibility active wheelchair-in-motion silhouette) */}
      <circle
        cx="17.1"
        cy="8.6"
        r="2.15"
        className={
          isInverted ? 'fill-white' : 'fill-white [html[data-contrast=high]_&]:fill-[#080D0B]'
        }
      />
      <path
        d="M16.2 12.1L14.8 16.6H19.7L22 21.5"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={
          isInverted ? 'text-white' : 'text-white [html[data-contrast=high]_&]:text-[#080D0B]'
        }
      />
      <path
        d="M15.7 13.2L19.9 12.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        className={
          isInverted ? 'text-white' : 'text-white [html[data-contrast=high]_&]:text-[#080D0B]'
        }
      />
      <path
        d="M12.5 14.9C10.3 15.8 9.1 18.2 9.7 20.6C10.3 23.1 12.7 24.6 15.2 24.1C17 23.8 18.4 22.4 19 20.8"
        stroke="currentColor"
        strokeWidth="2.15"
        strokeLinecap="round"
        className={
          isInverted ? 'text-white' : 'text-white [html[data-contrast=high]_&]:text-[#080D0B]'
        }
      />
    </svg>
  );
}
