'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  Baby,
  BarChart3,
  BookOpen,
  ClipboardList,
  Compass,
  CreditCard,
  FileSearch,
  FileX2,
  HeartHandshake,
  LayoutDashboard,
  Printer,
  Receipt,
  Scale,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import type { Locale } from '@/i18n/config';
import { cn } from '@/lib/cn';
import { formatDigits } from '@/lib/format';

type ServiceCategoryKey = 'birth' | 'death' | 'certificate' | 'management';

interface ServiceRowConfig {
  key: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface ServiceCategoryTabConfig {
  key: ServiceCategoryKey;
  icon: React.ComponentType<{ className?: string }>;
  links: readonly ServiceRowConfig[];
}

// Emphasizes additional, specialized, guide, search & management services
// rather than duplicating the 6 primary quick-service tiles immediately above.
const SERVICE_CATEGORY_TABS: readonly ServiceCategoryTabConfig[] = [
  {
    key: 'birth',
    icon: Baby,
    links: [
      { key: 'overview', href: '/services/birth', icon: Compass },
      { key: 'fees', href: '/guides/fees-documents', icon: Receipt },
      { key: 'search', href: '/services/birth/search', icon: FileSearch },
      { key: 'cancel', href: '/services/birth/cancel', icon: FileX2 },
    ],
  },
  {
    key: 'death',
    icon: HeartHandshake,
    links: [
      { key: 'overview', href: '/services/death', icon: ClipboardList },
      { key: 'search', href: '/services/death/search', icon: FileSearch },
      { key: 'cancel', href: '/services/death/cancel', icon: FileX2 },
      { key: 'process', href: '/guides/process', icon: BookOpen },
    ],
  },
  {
    key: 'certificate',
    icon: Award,
    links: [
      { key: 'search', href: '/services/birth/search', icon: FileSearch },
      { key: 'cancel', href: '/services/birth/cancel', icon: FileX2 },
      { key: 'print', href: '/print', icon: Printer },
      { key: 'laws', href: '/laws', icon: Scale },
    ],
  },
  {
    key: 'management',
    icon: ClipboardList,
    links: [
      { key: 'print', href: '/print', icon: Printer },
      { key: 'pay', href: '/pay', icon: CreditCard },
      { key: 'dashboard', href: '/dashboard', icon: LayoutDashboard },
      { key: 'stats', href: '/laws/statistics', icon: BarChart3 },
    ],
  },
] as const;

type ProcessStepKey = 'select' | 'apply' | 'collect';

const PROCESS_STEPS: readonly { key: ProcessStepKey; number: string }[] = [
  { key: 'select', number: '01' },
  { key: 'apply', number: '02' },
  { key: 'collect', number: '03' },
] as const;

/**
 * Lightweight, formal Bangladesh civic SVG illustrations for the 3-step registration process.
 * Zero stock/cartoon styling; theme-adaptive emerald and muted gold accents.
 */
function ProcessStepIllustration({ step }: { step: ProcessStepKey }) {
  if (step === 'select') {
    return (
      <svg viewBox="0 0 96 64" fill="none" aria-hidden="true" className="h-14 w-auto shrink-0">
        <rect
          x="8"
          y="8"
          width="80"
          height="48"
          rx="8"
          fill="var(--color-brand-tint)"
          stroke="var(--color-brand-tint-border)"
          strokeWidth="1.5"
        />
        <rect x="18" y="18" width="26" height="12" rx="3" fill="var(--color-brand-primary)" />
        <rect
          x="50"
          y="18"
          width="28"
          height="12"
          rx="3"
          fill="var(--color-surface)"
          stroke="var(--color-border-subtle)"
          strokeWidth="1.2"
        />
        <rect
          x="18"
          y="36"
          width="26"
          height="12"
          rx="3"
          fill="var(--color-surface)"
          stroke="var(--color-border-subtle)"
          strokeWidth="1.2"
        />
        <rect
          x="50"
          y="36"
          width="28"
          height="12"
          rx="3"
          fill="var(--color-surface)"
          stroke="var(--color-accent-gold)"
          strokeWidth="1.2"
        />
        <path
          d="M27 24L30 27L36 21"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (step === 'apply') {
    return (
      <svg viewBox="0 0 96 64" fill="none" aria-hidden="true" className="h-14 w-auto shrink-0">
        <rect
          x="16"
          y="6"
          width="52"
          height="52"
          rx="7"
          fill="var(--color-surface)"
          stroke="var(--color-brand-primary)"
          strokeWidth="1.6"
        />
        <rect x="25" y="16" width="24" height="5" rx="2.5" fill="var(--color-brand-primary)" />
        <rect x="25" y="27" width="34" height="4" rx="2" fill="var(--color-border-subtle)" />
        <rect x="25" y="36" width="28" height="4" rx="2" fill="var(--color-border-subtle)" />
        <rect x="25" y="45" width="20" height="4" rx="2" fill="var(--color-accent-gold)" />
        <circle
          cx="70"
          cy="44"
          r="13"
          fill="var(--color-brand-tint)"
          stroke="var(--color-brand-primary)"
          strokeWidth="1.6"
        />
        <path
          d="M65 47.5L73.5 39L76.5 42L68 50.5L64.5 51L65 47.5Z"
          fill="var(--color-brand-primary)"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 96 64" fill="none" aria-hidden="true" className="h-14 w-auto shrink-0">
      <rect
        x="10"
        y="10"
        width="64"
        height="44"
        rx="7"
        fill="var(--color-surface)"
        stroke="var(--color-brand-primary)"
        strokeWidth="1.6"
      />
      <rect
        x="15"
        y="15"
        width="54"
        height="34"
        rx="4"
        stroke="var(--color-accent-gold)"
        strokeWidth="1"
        strokeDasharray="3 2"
      />
      <rect x="22" y="23" width="28" height="4.5" rx="2.2" fill="var(--color-brand-primary)" />
      <rect x="22" y="33" width="36" height="3.5" rx="1.75" fill="var(--color-border-subtle)" />
      <rect x="22" y="40" width="22" height="3.5" rx="1.75" fill="var(--color-border-subtle)" />
      <circle
        cx="74"
        cy="38"
        r="14"
        fill="var(--color-brand-primary)"
        stroke="var(--color-accent-gold-soft)"
        strokeWidth="2"
      />
      <path
        d="M68 38L72 42L80 34"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function AllServicesSection() {
  const t = useTranslations('home.allServices');
  const [activeCat, setActiveCat] = React.useState<ServiceCategoryKey>('birth');
  const tabRefs = React.useRef<Record<ServiceCategoryKey, HTMLButtonElement | null>>({
    birth: null,
    death: null,
    certificate: null,
    management: null,
  });

  const activeConfig =
    SERVICE_CATEGORY_TABS.find((c) => c.key === activeCat) ?? SERVICE_CATEGORY_TABS[0]!;

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    const order: ServiceCategoryKey[] = ['birth', 'death', 'certificate', 'management'];
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % order.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + order.length) % order.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = order.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      const target = order[nextIdx]!;
      setActiveCat(target);
      tabRefs.current[target]?.focus();
    }
  };

  return (
    <section
      aria-labelledby="all-services-heading"
      className="border-border-subtle bg-surface border-y py-4 md:py-6"
    >
      <div className="bdris-container space-y-3">
        {/* Section Heading + Directory CTA */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="max-w-2xl space-y-0.5">
            <h2
              id="all-services-heading"
              className="text-text-primary font-serif text-[22px] leading-[1.35] font-bold md:text-[28px] md:leading-[1.32]"
            >
              {t('title')}
            </h2>
            <p className="text-text-secondary text-sm leading-relaxed sm:text-[15.5px]">
              {t('subtitle')}
            </p>
          </div>

          <Button asChild variant="outline" size="sm">
            <Link href="/services">
              <span>{t('viewAllBtn')}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>

        {/* Four Accessible Category Tabs (2×2 on mobile, inline on sm+) */}
        <div
          role="tablist"
          aria-label={t('tabsAria')}
          className="border-border-subtle bg-surface-subtle grid w-full grid-cols-1 gap-1.5 rounded-[12px] border p-1.5 min-[340px]:grid-cols-2 [html[data-large-text=true]_&]:grid-cols-1 sm:inline-flex sm:w-auto sm:flex-wrap"
        >
          {SERVICE_CATEGORY_TABS.map(({ key, icon: TabIcon }, idx) => {
            const selected = activeCat === key;
            return (
              <button
                key={key}
                ref={(node) => {
                  tabRefs.current[key] = node;
                }}
                id={`all-services-tab-${key}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls="all-services-panel"
                tabIndex={selected ? 0 : -1}
                onClick={() => setActiveCat(key)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className={cn(
                  'inline-flex min-h-[44px] min-w-0 cursor-pointer items-center justify-center gap-2 rounded-[9px] px-3 py-2 text-center text-sm leading-snug font-semibold whitespace-normal break-words transition-colors sm:px-4',
                  selected
                    ? 'bg-brand-primary text-on-brand shadow-[var(--shadow-xs)]'
                    : 'text-text-secondary hover:bg-surface hover:text-brand-primary',
                )}
              >
                <TabIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t(`categories.${key}.title`)}</span>
              </button>
            );
          })}
        </div>

        {/* Two-Column Compact Service List (Desktop) / Single-Column Touch List (Mobile) */}
        <div
          id="all-services-panel"
          role="tabpanel"
          aria-labelledby={`all-services-tab-${activeCat}`}
          className="grid grid-cols-1 gap-2 md:grid-cols-2 [html[data-large-text=true]_&]:grid-cols-1 md:gap-2.5"
        >
          {activeConfig.links.map(({ key, href, icon: ItemIcon }) => (
            <Link
              key={key}
              href={href}
              className="group border-border-subtle bg-surface hover:border-brand-primary hover:bg-brand-tint/35 flex min-h-[50px] min-w-0 items-center gap-3 rounded-[12px] border px-3 py-2 shadow-[var(--shadow-xs)] transition-all duration-150 hover:shadow-[var(--shadow-sm)] sm:px-3.5"
            >
              <span className="border-brand-tint-border bg-brand-tint/70 text-brand-primary group-hover:border-brand-primary group-hover:bg-brand-primary group-hover:text-on-brand flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border transition-colors duration-150">
                <ItemIcon className="h-5 w-5" aria-hidden="true" />
              </span>

              <div className="min-w-0 flex-1 space-y-0.5">
                <h3 className="text-text-primary group-hover:text-brand-primary text-[15.5px] leading-snug font-bold break-words transition-colors sm:text-[17px]">
                  {t(`categories.${activeCat}.items.${key}`)}
                </h3>
                <p className="text-text-secondary line-clamp-1 text-xs leading-relaxed break-words sm:text-[13.5px] [html[data-large-text=true]_&]:line-clamp-none">
                  {t(`categories.${activeCat}.itemDescs.${key}`)}
                </p>
              </div>

              <ArrowRight
                className="text-brand-primary h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function HowItWorksSection() {
  const locale = useLocale() as Locale;
  const t = useTranslations('home.howItWorks');

  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="border-brand-tint-border/80 bg-brand-tint/60 border-b py-3.5 md:py-5 [html[data-contrast=high]_&]:border-white [html[data-contrast=high]_&]:bg-[#0E1E18]"
    >
      <div className="bdris-container space-y-3">
        {/* Header + Guidance Link */}
        <div className="flex flex-wrap items-end justify-between gap-2.5">
          <div className="max-w-2xl space-y-0.5">
            <h2
              id="how-it-works-heading"
              className="text-text-primary font-serif text-[22px] leading-[1.35] font-bold md:text-[28px] md:leading-[1.32]"
            >
              {t('title')}
            </h2>
            <p className="text-text-secondary text-sm leading-relaxed sm:text-[15.5px]">
              {t('subtitle')}
            </p>
          </div>

          <Link
            href="/guides/process"
            className="text-brand-primary hover:text-brand-secondary inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold underline-offset-4 hover:underline [html[data-contrast=high]_&]:text-white"
          >
            <span>{t('guideLink')}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Desktop: 3 Horizontal Connected Steps | Mobile: Compact Vertical Dashed Timeline */}
        <ol className="relative grid grid-cols-1 gap-2 md:grid-cols-3 md:gap-4">
          {/* Desktop Horizontal Connecting Dashed Line */}
          <span
            aria-hidden="true"
            className="border-brand-primary/35 pointer-events-none absolute top-[22px] right-[16%] left-[16%] hidden border-t-2 border-dashed md:block"
          />

          {PROCESS_STEPS.map(({ key, number }, idx) => (
            <li
              key={key}
              className="relative flex items-start gap-3 md:flex-col md:items-stretch md:gap-3"
            >
              {/* Mobile Vertical Connecting Dashed Line */}
              {idx < PROCESS_STEPS.length - 1 ? (
                <span
                  aria-hidden="true"
                  className="border-brand-primary/35 pointer-events-none absolute top-9 bottom-[-14px] left-[17px] border-l-2 border-dashed md:hidden"
                />
              ) : null}

              {/* Numbered Indicator Node */}
              <div className="relative z-10 flex shrink-0 items-center md:justify-center">
                <span className="bg-brand-primary text-on-brand ring-accent-gold-soft/75 flex h-9 w-9 items-center justify-center rounded-full font-serif text-sm font-bold tabular-nums shadow-[var(--shadow-xs)] ring-2 md:h-11 md:w-11 [html[data-contrast=high]_&]:ring-white">
                  {formatDigits(number, locale)}
                </span>
              </div>

              {/* Clean White Formal Step Card */}
              <div className="border-border-subtle bg-surface flex min-w-0 flex-1 flex-col gap-1.5 rounded-[12px] border p-2.5 shadow-[var(--shadow-xs)] sm:p-3.5 md:items-center md:text-center">
                <div className="hidden md:flex">
                  <ProcessStepIllustration step={key} />
                </div>

                <div className="space-y-1">
                  <h3 className="text-text-primary text-[17px] leading-snug font-bold sm:text-[19px]">
                    {t(`steps.${key}.title`)}
                  </h3>
                  <p className="text-text-secondary text-sm leading-relaxed">
                    {t(`steps.${key}.desc`)}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
