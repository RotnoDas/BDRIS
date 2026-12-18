'use client';

import * as React from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Input } from '@/components/ui/input';
import { StatusChip } from '@/components/ui/status-chip';
import type { Locale } from '@/i18n/config';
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
      <section className="nakshi-pattern border-border-subtle bg-surface border-b">
        <div className="bdris-container pt-4 pb-8">
          <Breadcrumb
            items={[
              { label: tCommon('home'), href: '/' },
              { label: tNav('guides'), href: '/guides' },
              { label: t('pageTitle') },
            ]}
          />
          <div className="mt-2 max-w-3xl space-y-2">
            <StatusChip variant="demo" />
            <h1 className="heading-display text-brand-dark [[data-contrast=high]_&]:text-white">
              {t('pageTitle')}
            </h1>
            <p className="text-text-secondary max-w-[65ch] text-base">{t('pageLead')}</p>
          </div>
        </div>
      </section>

      <div className="bdris-container mt-8 max-w-4xl space-y-6">
        <Card>
          <CardContent className="space-y-4 p-5">
            <Input
              id="faq-search"
              label={t('searchLabel')}
              placeholder={t('searchPh')}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <Button
                    key={cat.value}
                    size="sm"
                    variant={category === cat.value ? 'primary' : 'outline'}
                    onClick={() => setCategory(cat.value)}
                  >
                    {cat.label}
                  </Button>
                ))}
              </div>
              <span aria-live="polite" className="text-text-muted text-sm font-medium tabular-nums">
                {t('resultCount', { count: formatNumber(filtered.length, locale) })}
              </span>
            </div>
          </CardContent>
        </Card>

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
          <section aria-labelledby="faq-list-heading">
            <h2 id="faq-list-heading" className="sr-only">
              {t('pageTitle')}
            </h2>
            <Card>
              <CardContent className="p-6">
                <Accordion type="multiple" defaultValue={['q1', 'q2']}>
                  {filtered.map((item) => (
                    <AccordionItem
                      key={item.key}
                      value={item.key}
                      id={item.anchor}
                      className="scroll-mt-32"
                    >
                      <AccordionTrigger>{item.q}</AccordionTrigger>
                      <AccordionContent>{item.a}</AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>
          </section>
        )}
      </div>
    </div>
  );
}
