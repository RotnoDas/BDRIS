'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';

export interface BarcodePlaceholderProps {
  code: string;
  className?: string;
}

/**
 * Geometric SVG Barcode & QR Code placeholder for confirmation & printable A4 sheets.
 * Deterministically derives bar widths from the demo application ID — zero external libs.
 */
export function BarcodePlaceholder({ code, className }: BarcodePlaceholderProps) {
  const t = useTranslations('wizard.confirmation');

  const bars = React.useMemo(() => {
    const out: { x: number; w: number }[] = [];
    let x = 4;
    for (let i = 0; i < 38; i++) {
      const charCode = code.charCodeAt(i % Math.max(code.length, 1)) || 65;
      const w = ((charCode + i * 7) % 3) + 1.5;
      out.push({ x, w });
      x += w + (((charCode + i) % 2) + 1.5);
      if (x > 172) break;
    }
    return out;
  }, [code]);

  const qrCells = React.useMemo(() => {
    const cells: { r: number; c: number }[] = [];
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        // Reserve three 3x3 finder corners
        const inTopLeft = r < 3 && c < 3;
        const inTopRight = r < 3 && c >= 6;
        const inBottomLeft = r >= 6 && c < 3;
        if (inTopLeft || inTopRight || inBottomLeft) continue;
        const seed =
          (code.charCodeAt((r * 9 + c) % Math.max(code.length, 1)) || 73) + r * 13 + c * 5;
        if (seed % 2 === 0) cells.push({ r, c });
      }
    }
    return cells;
  }, [code]);

  return (
    <div
      className={cn(
        'border-border-subtle flex max-w-full min-w-0 flex-wrap items-center gap-4 rounded-[var(--radius-md)] border bg-white p-4 text-[#172B24]',
        className,
      )}
    >
      {/* Placeholder QR Square */}
      <svg
        viewBox="0 0 90 90"
        width={76}
        height={76}
        role="img"
        aria-label={t('qrAlt')}
        className="shrink-0"
      >
        <rect width="90" height="90" rx="6" fill="#FFFFFF" stroke="#DDE7E2" />
        {/* 3 Finder patterns */}
        <rect
          x="6"
          y="6"
          width="22"
          height="22"
          rx="2"
          fill="none"
          stroke="#003E30"
          strokeWidth="3.5"
        />
        <rect x="12" y="12" width="10" height="10" fill="#005844" />
        <rect
          x="62"
          y="6"
          width="22"
          height="22"
          rx="2"
          fill="none"
          stroke="#003E30"
          strokeWidth="3.5"
        />
        <rect x="68" y="12" width="10" height="10" fill="#005844" />
        <rect
          x="6"
          y="62"
          width="22"
          height="22"
          rx="2"
          fill="none"
          stroke="#003E30"
          strokeWidth="3.5"
        />
        <rect x="12" y="68" width="10" height="10" fill="#005844" />
        {qrCells.map((cell) => (
          <rect
            key={`${cell.r}-${cell.c}`}
            x={8 + cell.c * 8}
            y={8 + cell.r * 8}
            width="6"
            height="6"
            rx="1"
            fill="#172B24"
          />
        ))}
      </svg>

      {/* Placeholder Linear Barcode */}
      <div className="min-w-0 flex-1 space-y-1.5">
        <p className="text-[11px] font-bold tracking-wider text-[#52645C] uppercase">
          {t('barcodeLabel')}
        </p>
        <svg
          viewBox="0 0 180 42"
          className="h-10 w-full max-w-[200px]"
          role="img"
          aria-label={t('barcodeAlt')}
        >
          {bars.map((bar, idx) => (
            <rect key={idx} x={bar.x} y="2" width={bar.w} height="38" fill="#172B24" />
          ))}
        </svg>
        <p className="font-mono text-xs font-semibold tracking-wider break-all text-[#172B24] tabular-nums">
          {code}
        </p>
      </div>
    </div>
  );
}
