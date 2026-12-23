'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Breadcrumb, type BreadcrumbItem } from './breadcrumb';
import { cn } from '@/lib/cn';
import { GSAP_EASE, gsap, isFormalMotionReduced, useGSAP } from '@/lib/gsap';

export interface PageHeaderProps {
  breadcrumbs: BreadcrumbItem[];
  title: string;
  lead?: string;
  /** Optional custom pill text inside the Sovereign hero (defaults to common.conceptNote) */
  eyebrow?: string;
  /** Optional secondary pill (e.g. "WCAG 2.2 AA" or role chip) */
  secondaryTag?: string;
  /** Optional right-side CTA / action controls */
  actions?: React.ReactNode;
  /** Optional extra bottom content inside the hero band */
  children?: React.ReactNode;
  className?: string;
}

/**
 * Unified Phase 02–06 Sovereign Civic Page Header:
 * 1) Crisp Breadcrumb Strip (surface white, border-b)
 * 2) Sovereign Deep Bottle-Green (#003E30) Jamdani Hero Banner with subtle gold lower accent
 *
 * Ensures unmistakable Bangladeshi civic authority and visual consistency across all portal pages.
 */
export function PageHeader({
  breadcrumbs,
  title,
  lead,
  eyebrow,
  secondaryTag,
  actions,
  children,
  className,
}: PageHeaderProps) {
  const tCommon = useTranslations('common');
  const headerRef = React.useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = headerRef.current;
      if (!el || isFormalMotionReduced()) return;
      const targets = el.querySelectorAll('[data-page-header-item="true"]');
      if (targets.length === 0) return;
      gsap.fromTo(
        targets,
        { opacity: 0.92, y: 8 },
        {
          opacity: 1,
          y: 0,
          duration: 0.34,
          stagger: 0.05,
          ease: GSAP_EASE,
          clearProps: 'transform,opacity',
        },
      );
    },
    { scope: headerRef, dependencies: [title] },
  );

  return (
    <>
      <div className="no-print border-border-subtle bg-surface border-b">
        <div className="bdris-container">
          <Breadcrumb items={breadcrumbs} />
        </div>
      </div>

      <section
        className={cn(
          'no-print nakshi-pattern-dark bg-brand-dark border-b-4 border-[#B8892B]/55 text-white [html[data-contrast=high]_&]:border-white',
          className,
        )}
      >
        <div ref={headerRef} className="bdris-container py-8 md:py-10">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl space-y-3">
              <div data-page-header-item="true" className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-[6px] border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-white/95">
                  <span
                    aria-hidden="true"
                    className="bg-accent-red h-2 w-2 shrink-0 rounded-full"
                  />
                  <span>{eyebrow ?? tCommon('conceptNote')}</span>
                </span>
                {secondaryTag ? (
                  <span className="inline-flex items-center rounded-[6px] border border-[#E5C77B]/45 bg-[#E5C77B]/15 px-3 py-1 text-xs font-semibold text-white">
                    {secondaryTag}
                  </span>
                ) : null}
              </div>

              <h1 data-page-header-item="true" className="heading-display text-white">
                {title}
              </h1>

              {lead ? (
                <p
                  data-page-header-item="true"
                  className="max-w-[65ch] text-base leading-relaxed text-white/90"
                >
                  {lead}
                </p>
              ) : null}
            </div>

            {actions ? (
              <div data-page-header-item="true" className="flex flex-wrap items-center gap-2.5">
                {actions}
              </div>
            ) : null}
          </div>

          {children ? (
            <div data-page-header-item="true" className="mt-6">
              {children}
            </div>
          ) : null}
        </div>
      </section>
    </>
  );
}
