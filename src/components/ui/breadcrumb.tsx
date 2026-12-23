'use client';

import * as React from 'react';
import Link from 'next/link';
import { ChevronRight, Home } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[];
  ariaLabel?: string;
  className?: string;
}

export function Breadcrumb({ items, ariaLabel, className }: BreadcrumbProps) {
  const t = useTranslations('components.breadcrumb');

  return (
    <nav aria-label={ariaLabel ?? t('ariaLabel')} className={cn('py-2', className)}>
      <ol className="flex flex-wrap items-center gap-1.5 text-sm">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          const isRootHome = idx === 0 && item.href === '/';
          return (
            <li key={`${item.label}-${idx}`} className="inline-flex items-center gap-1.5">
              {idx > 0 ? (
                <ChevronRight className="text-text-muted h-4 w-4 shrink-0" aria-hidden="true" />
              ) : null}
              {isLast || !item.href ? (
                <span
                  aria-current={isLast ? 'page' : undefined}
                  className="text-text-primary font-semibold"
                >
                  {item.label}
                </span>
              ) : (
                <Link
                  href={item.href}
                  className="text-brand-primary hover:text-brand-secondary inline-flex items-center gap-1 rounded px-1 py-0.5 font-medium underline-offset-4 transition-colors hover:underline"
                >
                  {isRootHome ? <Home className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> : null}
                  <span>{item.label}</span>
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
