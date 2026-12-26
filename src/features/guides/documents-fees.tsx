'use client';

import * as React from 'react';
import { FileSpreadsheet, Receipt } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { FeeDocumentFinder } from '@/components/ui/fee-document-finder';
import { StatusChip } from '@/components/ui/status-chip';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { Locale } from '@/i18n/config';
import { formatFeeBDT, formatNumber } from '@/lib/format';
import { FEE_SCHEDULE_SCENARIOS } from '@/lib/registration-rules';

export function DocumentsFeesView() {
  const locale = useLocale() as Locale;
  const t = useTranslations('guidesHub.feesPage');
  const tHomeFee = useTranslations('home.feeSection');
  const tCommon = useTranslations('common');
  const tNav = useTranslations('nav');

  const rows = FEE_SCHEDULE_SCENARIOS.map((s) => ({
    id: s.id,
    isFree: s.isVerifiedFree,
    scenario: t(`${s.id}Name`),
    docs: t(`${s.id}Docs`),
    domestic: s.isVerifiedFree
      ? tCommon('free')
      : formatFeeBDT(s.domesticFeeBdt, locale, tCommon('free')),
    abroad: s.isVerifiedFree
      ? tCommon('free')
      : locale === 'bn'
        ? `${formatNumber(s.abroadFeeUsd, 'bn')} মার্কিন ডলার`
        : `US $${s.abroadFeeUsd}`,
    auth: t(`${s.id}Auth`),
  }));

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

      {/* Sovereign Deep-Emerald Header with Overlapping Workspace Space */}
      <section className="no-print nakshi-pattern-dark bg-brand-dark border-b-[3px] border-[#B8892B]/65 text-white [html[data-contrast=high]_&]:border-white">
        <div className="bdris-container pt-7 pb-14 md:pt-9 md:pb-16">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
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

            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <a
                href="#fees-schedule-table"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#E5C77B]/45 bg-white/10 px-3.5 py-1.5 text-white transition-colors hover:bg-white/20"
              >
                <FileSpreadsheet className="h-3.5 w-3.5 text-[#E5C77B]" aria-hidden="true" />
                <span>{t('tableTitle')}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Overlapping Elevated Workspace */}
      <div className="bdris-container relative z-10 -mt-9 space-y-8">
        {/* 01. Interactive Fee & Document Finder Dossier */}
        <section
          aria-labelledby="fees-interactive-heading"
          className="border-brand-tint-border/90 bg-surface overflow-hidden rounded-[18px] border shadow-[0_12px_36px_-10px_rgba(0,63,50,0.14)] [html[data-contrast=high]_&]:border-white"
        >
          <div
            aria-hidden="true"
            className="h-1 w-full bg-gradient-to-r from-[#005844] via-[#087A60] to-[#B8892B]"
          />
          <div className="nakshi-pattern border-border-subtle bg-[#EFF7F3] border-b px-5 py-4 sm:px-6 [html[data-contrast=high]_&]:bg-[#101916]">
            <div className="flex items-center gap-3">
              <span className="bg-brand-primary text-on-brand flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] shadow-xs">
                <Receipt className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2
                id="fees-interactive-heading"
                className="text-text-primary font-serif text-xl font-bold sm:text-2xl"
              >
                {tHomeFee('title')}
              </h2>
            </div>
          </div>
          <div className="p-4 sm:p-6">
            <FeeDocumentFinder />
          </div>
        </section>

        {/* 02. Sovereign Structured Government Fee Schedule Table */}
        <section
          id="fees-schedule-table"
          aria-labelledby="fees-table-heading"
          className="border-brand-tint-border/90 bg-surface scroll-mt-24 overflow-hidden rounded-[18px] border shadow-[0_12px_36px_-10px_rgba(0,63,50,0.12)] [html[data-contrast=high]_&]:border-white"
        >
          <div className="nakshi-pattern-dark bg-brand-dark flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-white sm:px-6">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-[#E5C77B]/45 bg-white/10 text-[#E5C77B]">
                <FileSpreadsheet className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 id="fees-table-heading" className="font-serif text-lg font-bold text-white sm:text-xl">
                {t('tableTitle')}
              </h2>
            </div>
            <StatusChip variant="demo" />
          </div>

          <div className="p-3 sm:p-5">
            <Table caption={t('tableCaption')}>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('colScenario')}</TableHead>
                  <TableHead>{t('colDocs')}</TableHead>
                  <TableHead>{t('colDomestic')}</TableHead>
                  <TableHead>{t('colAbroad')}</TableHead>
                  <TableHead>{t('colAuthority')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="text-text-primary font-semibold">{r.scenario}</TableCell>
                    <TableCell className="text-text-secondary text-sm">{r.docs}</TableCell>
                    <TableCell className="tabular-nums">
                      {r.isFree ? (
                        <span className="border-success-border bg-success-bg text-success inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold">
                          {r.domestic}
                        </span>
                      ) : (
                        <span className="text-brand-primary font-bold [html[data-contrast=high]_&]:text-white">
                          {r.domestic}
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="tabular-nums">
                      {r.isFree ? (
                        <span className="border-success-border bg-success-bg text-success inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold">
                          {r.abroad}
                        </span>
                      ) : (
                        <span className="text-text-primary font-semibold">{r.abroad}</span>
                      )}
                    </TableCell>
                    <TableCell className="text-text-secondary text-sm">{r.auth}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </section>
      </div>
    </div>
  );
}
