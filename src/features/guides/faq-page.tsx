'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, HelpCircle, Search } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Input } from '@/components/ui/input';
import type { Locale } from '@/i18n/config';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';

const FAQ_KEYS = [
  'q1',
  'q2',
  'q3',
  'q4',
  'q5',
  'q6',
  'q7',
  'q8',
  'q9',
  'q10',
  'q11',
  'q12',
] as const;

const ANCHOR_MAP: Partial<Record<(typeof FAQ_KEYS)[number], string>> = {
  q2: 'rule-2001',
  q3: 'phone-limit',
  q4: 'twins-rule',
};

export function FaqPageView() {
  const locale = useLocale() as Locale;
  const t = useTranslations('guidesHub.faqPage');
  const tCommon = useTranslations('common');
  const tNav = useTranslations('nav');

  const [query, setQuery] = React.useState('');
  const [category, setCategory] = React.useState('all');

  const allItems = FAQ_KEYS.map((key) => ({
    key,
    anchor: ANCHOR_MAP[key],
    cat: t(`items.${key}.cat`),
    q: t(`items.${key}.q`),
    a: t(`items.${key}.a`),
  }));

  const filtered = allItems.filter((item) => {
    if (category !== 'all' && item.cat !== category) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q);
  });

  const categories = [
    { value: 'all', label: t('catAll') },
    { value: 'birth', label: t('catBirth') },
    { value: 'death', label: t('catDeath') },
    { value: 'correction', label: t('catCorrection') },
    { value: 'abroad', label: t('catAbroad') },
  ];

  return (
    <div className="pb-16">
      {/* Breadcrumb Bar */}
      <div className="no-print border-border-subtle bg-surface border-b">
        <div className="bdris-container">
          <Breadcrumb
            items={[
              { label: tCommon('home'), href: '/' },
              { label: tNav('guides'), href: '/guides' },
              { label: t('pageTitle') },
            ]}
          />
        </div>
      </div>

      {/* Sovereign Deep-Emerald FAQ Hero */}
      <section className="no-print nakshi-pattern-dark bg-brand-dark border-b-[3px] border-[#B8892B]/65 text-white [html[data-contrast=high]_&]:border-white">
        <div className="bdris-container pt-7 pb-14 md:pt-9 md:pb-16">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl space-y-2.5">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-white/95">
                <span aria-hidden="true" className="bg-accent-red h-2 w-2 shrink-0 rounded-full" />
                <span>{tCommon('conceptNote')}</span>
              </div>
              <h1 className="heading-display text-white">{t('pageTitle')}</h1>
              <p className="max-w-[62ch] text-sm leading-relaxed text-white/88 sm:text-base">
                {t('pageLead')}
              </p>
            </div>

            <Link
              href="/help"
              className="inline-flex min-h-[42px] shrink-0 items-center gap-2 self-start rounded-full border border-[#E5C77B]/45 bg-white/10 px-4 py-1.5 text-xs font-bold text-white transition-colors hover:bg-white/20 lg:self-end"
            >
              <HelpCircle className="h-4 w-4 text-[#E5C77B]" aria-hidden="true" />
              <span>{tNav('help')}</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#E5C77B]" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Overlapping Searchable FAQ Console */}
      <div className="bdris-container relative z-10 -mt-9 max-w-4xl space-y-6">
        <div className="border-brand-tint-border/90 bg-surface overflow-hidden rounded-[18px] border shadow-[0_12px_36px_-10px_rgba(0,63,50,0.14)] [html[data-contrast=high]_&]:border-white">
          <div
            aria-hidden="true"
            className="h-1 w-full bg-gradient-to-r from-[#005844] via-[#087A60] to-[#B8892B]"
          />
          <div className="space-y-4 p-5 sm:p-6">
            <Input
              id="faq-search"
              type="search"
              label={t('searchLabel')}
              placeholder={t('searchPh')}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => {
                  const active = category === cat.value;
                  return (
                    <button
                      key={cat.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setCategory(cat.value)}
                      className={cn(
                        'min-h-[40px] cursor-pointer rounded-full border-[1.5px] px-3.5 py-1 text-xs font-bold transition-all duration-150 sm:text-sm',
                        active
                          ? 'border-brand-primary bg-brand-primary text-on-brand shadow-xs'
                          : 'border-[#CBE0D8] bg-[#F2F7F5] text-text-primary hover:border-brand-primary hover:bg-surface [html[data-contrast=high]_&]:border-white [html[data-contrast=high]_&]:bg-[#101916]',
                      )}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>

              <span
                aria-live="polite"
                className="border-brand-tint-border bg-brand-tint/60 text-brand-primary rounded-full border px-3 py-1 text-xs font-bold tabular-nums [html[data-contrast=high]_&]:text-white"
              >
                {t('resultCount', { count: formatNumber(filtered.length, locale) })}
              </span>
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={Search}
            title={t('emptyTitle')}
            description={t('emptyDesc')}
            actions={
              <>
                <Button
                  variant="outline"
                  onClick={() => {
                    setQuery('');
                    setCategory('all');
                  }}
                >
                  {t('resetSearch')}
                </Button>
                <Button asChild variant="primary">
                  <Link href="/help">{tNav('help')}</Link>
                </Button>
              </>
            }
          />
        ) : (
          <section
            aria-labelledby="faq-list-heading"
            className="border-brand-tint-border/90 bg-surface overflow-hidden rounded-[18px] border shadow-[0_12px_34px_-10px_rgba(0,63,50,0.1)] [html[data-contrast=high]_&]:border-white"
          >
            <h2 id="faq-list-heading" className="sr-only">
              {t('pageTitle')}
            </h2>
            <div className="px-5 py-2 sm:px-6 sm:py-3">
              <Accordion type="multiple" defaultValue={['q1', 'q2']}>
                {filtered.map((item) => (
                  <AccordionItem
                    key={item.key}
                    value={item.key}
                    id={item.anchor}
                    className="scroll-mt-32"
                  >
                    <AccordionTrigger className="py-3.5 text-left font-bold">
                      {item.q}
                    </AccordionTrigger>
                    <AccordionContent className="pb-4 leading-relaxed">{item.a}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
