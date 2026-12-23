'use client';

import * as React from 'react';
import { useLocale } from 'next-intl';
import type { Locale } from '@/i18n/config';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';

export interface CountUpStatProps {
  value: number;
  suffix?: string;
  label: string;
  sublabel?: string;
  maximumFractionDigits?: number;
  className?: string;
}

export function CountUpStat({
  value,
  suffix = '',
  label,
  sublabel,
  maximumFractionDigits = 1,
  className,
}: CountUpStatProps) {
  const locale = useLocale() as Locale;
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [progress, setProgress] = React.useState<number>(1);
  const hasAnimatedRef = React.useRef(false);

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el || hasAnimatedRef.current) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      hasAnimatedRef.current = true;
      return undefined;
    }

    let rafId = 0;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry?.isIntersecting || hasAnimatedRef.current) return;
        hasAnimatedRef.current = true;
        observer.disconnect();

        const duration = 650;
        const start = performance.now();

        const tick = (now: number) => {
          const elapsed = now - start;
          const tNorm = Math.min(1, elapsed / duration);
          const eased = 1 - Math.pow(1 - tNorm, 3);
          setProgress(eased);
          if (tNorm < 1) {
            rafId = window.requestAnimationFrame(tick);
          } else {
            setProgress(1);
          }
        };

        rafId = window.requestAnimationFrame(tick);
      },
      { threshold: 0.25 },
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const currentVal = value * progress;
  const formatted = formatNumber(currentVal, locale, {
    maximumFractionDigits: Number.isInteger(value) ? 0 : maximumFractionDigits,
    minimumFractionDigits: Number.isInteger(value) ? 0 : 1,
  });

  return (
      <div
        ref={containerRef}
        className={cn(
          'border-border-subtle bg-surface flex flex-col gap-1 rounded-[var(--radius-lg)] border p-3.5 shadow-[var(--shadow-xs)] sm:p-5',
          className,
        )}
      >
        <p className="text-brand-primary font-serif text-xl leading-tight font-bold tabular-nums sm:text-3xl lg:text-4xl">
          {formatted}
          {suffix}
        </p>
        <p className="text-text-primary text-sm leading-snug font-semibold sm:text-base">{label}</p>
        {sublabel ? (
          <p className="text-text-muted text-xs leading-snug sm:text-sm">{sublabel}</p>
        ) : null}
      </div>
  );
}
