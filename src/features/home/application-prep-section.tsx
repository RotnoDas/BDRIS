'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, Check, ClipboardCheck, FileText, Info } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import type { Locale } from '@/i18n/config';
import { cn } from '@/lib/cn';
import { formatFeeBDT } from '@/lib/format';

type PrepBracketKey = 'age0to45' | 'age46dTo5y' | 'ageOver5y' | 'abroad';

interface PrepBracketConfig {
  key: PrepBracketKey;
  feeBdt: number | null;
  docKeys: readonly string[];
}

const PREP_BRACKETS: readonly PrepBracketConfig[] = [
  { key: 'age0to45', feeBdt: 0, docKeys: ['doc1', 'doc2', 'doc3', 'doc4'] },
  { key: 'age46dTo5y', feeBdt: 25, docKeys: ['doc1', 'doc2', 'doc3', 'doc4'] },
  { key: 'ageOver5y', feeBdt: 50, docKeys: ['doc1', 'doc2', 'doc3', 'doc4'] },
  { key: 'abroad', feeBdt: null, docKeys: ['doc1', 'doc2', 'doc3', 'doc4'] },
] as const;

export const ApplicationPrepSection = React.memo(function ApplicationPrepSection() {
  const locale = useLocale() as Locale;
  const tSection = useTranslations('home.feeSection');
  const t = useTranslations('feeFinder');
  const tCommon = useTranslations('common');

  const [activeKey, setActiveKey] = React.useState<PrepBracketKey>('age0to45');
  const [checkedDocs, setCheckedDocs] = React.useState<Record<string, boolean>>({});
  const tabRefs = React.useRef<Record<PrepBracketKey, HTMLButtonElement | null>>({
    age0to45: null,
    age46dTo5y: null,
    ageOver5y: null,
    abroad: null,
  });

  const activeBracket =
    PREP_BRACKETS.find((b) => b.key === activeKey) ?? PREP_BRACKETS[0]!;

  const feeDisplay =
    activeBracket.feeBdt === null
      ? t(`brackets.${activeBracket.key}.sampleFee`)
      : formatFeeBDT(activeBracket.feeBdt, locale, tCommon('free'));

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    const order: PrepBracketKey[] = ['age0to45', 'age46dTo5y', 'ageOver5y', 'abroad'];
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % order.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + order.length) % order.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = order.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      const target = order[nextIdx]!;
      setActiveKey(target);
      tabRefs.current[target]?.focus();
    }
  };

  const toggleDoc = (docId: string) => {
    setCheckedDocs((prev) => ({ ...prev, [docId]: !prev[docId] }));
  };

  return (
    <section
      aria-labelledby="application-prep-heading"
      className="border-border-subtle bg-surface border-y py-8 md:py-10"
    >
      <div className="bdris-container space-y-5">
        {/* Header + Compact 4-Bracket Selector */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-1">
            <span className="text-brand-secondary inline-flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase">
              <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('documentsHeading')}</span>
            </span>
            <h2
              id="application-prep-heading"
              className="text-text-primary font-serif text-[24px] leading-[1.38] font-bold md:text-[30px] md:leading-[1.34]"
            >
              {tSection('title')}
            </h2>
            <p className="text-text-secondary text-sm leading-relaxed sm:text-base">
              {tSection('subtitle')}
            </p>
          </div>

          <div
            role="tablist"
            aria-label={tSection('title')}
            className="border-border-subtle bg-surface-subtle grid grid-cols-2 gap-1 rounded-[10px] border p-1 sm:inline-flex"
          >
            {PREP_BRACKETS.map((b, idx) => {
              const selected = activeKey === b.key;
              return (
                <button
                  key={b.key}
                  ref={(node) => {
                    tabRefs.current[b.key] = node;
                  }}
                  id={`prep-tab-${b.key}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls="prep-panel"
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActiveKey(b.key)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className={cn(
                    'inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-[7px] px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors sm:px-3.5 sm:text-sm',
                    selected
                      ? 'bg-brand-primary text-on-brand shadow-[var(--shadow-xs)]'
                      : 'text-text-secondary hover:bg-surface hover:text-brand-primary',
                  )}
                >
                  {t(`brackets.${b.key}.tab`)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Compact Two-Column Preparation Workspace */}
        <div
          id="prep-panel"
          role="tabpanel"
          aria-labelledby={`prep-tab-${activeKey}`}
          className="grid items-stretch gap-4 lg:grid-cols-12 lg:gap-5"
        >
          {/* Left 8 Cols: Interactive Required Documents Checklist (2x2 on sm+) */}
          <div className="border-border-subtle bg-canvas/60 flex flex-col justify-between gap-3 rounded-[14px] border p-4 sm:p-5 lg:col-span-8">
            <div className="flex items-start gap-2">
              <FileText
                className="text-brand-primary mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <p className="text-text-secondary text-sm leading-relaxed">
                {t(`brackets.${activeKey}.summary`)}
              </p>
            </div>

            <ul className="grid gap-2.5 sm:grid-cols-2">
              {activeBracket.docKeys.map((dk) => {
                const docId = `${activeKey}-${dk}`;
                const checked = Boolean(checkedDocs[docId]);
                return (
                  <li key={dk}>
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={checked}
                      onClick={() => toggleDoc(docId)}
                      className={cn(
                        'flex min-h-[48px] w-full cursor-pointer items-start gap-2.5 rounded-[10px] border px-3 py-2.5 text-left text-xs leading-relaxed transition-colors sm:text-sm',
                        checked
                          ? 'border-brand-primary bg-brand-tint/65 text-text-primary'
                          : 'border-border-subtle bg-surface text-text-primary hover:border-brand-primary/50',
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] border transition-colors',
                          checked
                            ? 'border-brand-primary bg-brand-primary text-on-brand'
                            : 'border-border-strong/60 bg-surface',
                        )}
                      >
                        {checked ? <Check className="h-3.5 w-3.5" /> : null}
                      </span>
                      <span className={cn(checked && 'font-medium')}>
                        {t(`brackets.${activeKey}.${dk}`)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Right 4 Cols: Sample Fee Summary & Primary Action */}
          <div className="border-brand-tint-border bg-brand-tint/65 flex flex-col justify-between gap-3.5 rounded-[14px] border p-4 sm:p-5 lg:col-span-4 [html[data-contrast=high]_&]:border-white [html[data-contrast=high]_&]:bg-[#122920]">
            <div className="space-y-1">
              <span className="text-brand-primary text-xs font-bold tracking-wider uppercase [html[data-contrast=high]_&]:text-white">
                {t('feeHeading')}
              </span>
              <p className="text-brand-primary font-serif text-2xl font-bold tabular-nums sm:text-[28px] [html[data-contrast=high]_&]:text-white">
                {feeDisplay}
              </p>
              <p className="text-text-secondary text-xs leading-relaxed sm:text-sm">
                {t(`brackets.${activeKey}.officeNote`)}
              </p>
            </div>

            <div className="border-brand-tint-border space-y-2.5 border-t pt-3">
              <p className="text-text-secondary flex items-start gap-1.5 text-[11.5px] leading-relaxed">
                <Info className="text-brand-primary mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t('feeDisclaimer')}</span>
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <Button asChild size="sm" className="min-h-[44px] flex-1">
                  <Link href="/services/birth/apply">
                    <span>{t('applyCta')}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="sm" className="min-h-[44px]">
                  <Link href="/guides/fees-documents">{t('allFeesCta')}</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});
