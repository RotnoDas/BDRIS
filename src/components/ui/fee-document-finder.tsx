'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, FileText, Info } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import type { Locale } from '@/i18n/config';
import { cn } from '@/lib/cn';
import {
  formatResolvedFee,
  resolveRegistrationFee,
  type RegistrationFeeTier,
} from '@/lib/registration-rules';
import { Button } from './button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './tabs';

export type FeeBracketKey = 'age0to45' | 'age46dTo5y' | 'ageOver5y' | 'abroad';

interface BracketConfig {
  key: FeeBracketKey;
  tier: RegistrationFeeTier | null;
  docKeys: readonly string[];
}

const BRACKETS: readonly BracketConfig[] = [
  {
    key: 'age0to45',
    tier: '0to45',
    docKeys: ['doc1', 'doc2', 'doc3', 'doc4'],
  },
  {
    key: 'age46dTo5y',
    tier: '46dTo5y',
    docKeys: ['doc1', 'doc2', 'doc3', 'doc4'],
  },
  {
    key: 'ageOver5y',
    tier: 'over5y',
    docKeys: ['doc1', 'doc2', 'doc3', 'doc4'],
  },
  {
    key: 'abroad',
    tier: null,
    docKeys: ['doc1', 'doc2', 'doc3', 'doc4'],
  },
] as const;

export interface FeeDocumentFinderProps {
  className?: string;
}

export function FeeDocumentFinder({ className }: FeeDocumentFinderProps) {
  const locale = useLocale() as Locale;
  const t = useTranslations('feeFinder');
  const tCommon = useTranslations('common');

  return (
    <div
      className={cn(
        'border-border-subtle bg-surface rounded-[var(--radius-lg)] border p-5 shadow-[var(--shadow-xs)] sm:p-6',
        className,
      )}
    >
      <Tabs defaultValue="age0to45">
        <TabsList variant="segmented" className="grid w-full grid-cols-2 sm:inline-flex sm:w-auto">
          {BRACKETS.map((b) => (
            <TabsTrigger
              key={b.key}
              value={b.key}
              variant="segmented"
              className="px-3 text-sm sm:px-4 sm:text-base"
            >
              {t(`brackets.${b.key}.tab`)}
            </TabsTrigger>
          ))}
        </TabsList>

        {BRACKETS.map((b) => {
          const feeDisplay =
            b.tier === null
              ? t('abroadRangeFee', {
                  free: tCommon('free'),
                  after45: formatResolvedFee(
                    resolveRegistrationFee('46dTo5y', 'mission'),
                    locale,
                    tCommon('free'),
                    tCommon('demoBadge'),
                  ),
                })
              : formatResolvedFee(
                  resolveRegistrationFee(b.tier, 'domestic'),
                  locale,
                  tCommon('free'),
                  b.tier === '0to45' ? undefined : tCommon('demoBadge'),
                );

          return (
            <TabsContent key={b.key} value={b.key} className="pt-6">
              <div className="grid gap-6 lg:grid-cols-12">
                {/* Left 7 cols: Required Documents */}
                <div className="space-y-4 lg:col-span-7">
                  <div className="flex items-start gap-2">
                    <FileText
                      className="text-brand-primary mt-1 h-5 w-5 shrink-0"
                      aria-hidden="true"
                    />
                    <h3 className="text-text-primary text-lg font-semibold">
                      {t('documentsHeading')}
                    </h3>
                  </div>
                  <p className="text-text-secondary text-sm">{t(`brackets.${b.key}.summary`)}</p>
                  <ul className="space-y-2.5">
                    {b.docKeys.map((dk) => (
                      <li
                        key={dk}
                        className="text-text-primary flex items-start gap-2.5 text-sm sm:text-base"
                      >
                        <CheckCircle2
                          className="text-success mt-1 h-4 w-4 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{t(`brackets.${b.key}.${dk}`)}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Right 5 cols: Sample Fee & Action Card */}
                <div className="border-brand-tint-border bg-brand-tint flex flex-col justify-between gap-4 rounded-[var(--radius-md)] border p-5 lg:col-span-5">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-brand-primary text-xs font-bold tracking-wider uppercase">
                        {t('feeHeading')}
                      </span>
                    </div>
                    <p className="text-brand-primary font-serif text-3xl font-bold tabular-nums [html[data-contrast=high]_&]:text-white">
                      {feeDisplay}
                    </p>
                    <p className="text-text-primary text-sm">{t(`brackets.${b.key}.officeNote`)}</p>
                  </div>

                  <div className="border-brand-tint-border space-y-3 border-t pt-4">
                    <p className="text-text-secondary flex items-start gap-2 text-xs leading-relaxed">
                      <Info
                        className="text-brand-primary mt-0.5 h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{t('feeDisclaimer')}</span>
                    </p>
                    <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                      <Button asChild size="sm" className="w-full sm:w-auto">
                        <Link href="/services/birth/apply">
                          <span>{t('applyCta')}</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      </Button>
                      <Button asChild variant="outline" size="sm" className="w-full sm:w-auto">
                        <Link href="/guides/fees-documents">{t('allFeesCta')}</Link>
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
}
