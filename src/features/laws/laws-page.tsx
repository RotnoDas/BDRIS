'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  FileText,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Alert } from '@/components/ui/alert';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { StatusChip } from '@/components/ui/status-chip';
import type { Locale } from '@/i18n/config';
import { formatNumber } from '@/lib/format';

type LawDocKey = 'act2004' | 'rules2018' | 'guidelines2021';

const LAW_DOCS: readonly { key: LawDocKey; anchor: string; icon: typeof Scale }[] = [
  { key: 'act2004', anchor: 'act-2004', icon: Scale },
  { key: 'rules2018', anchor: 'rules-2018', icon: BookOpen },
  { key: 'guidelines2021', anchor: 'guidelines-2021', icon: ShieldCheck },
];

const SEC18_KEYS = [
  'i1',
  'i2',
  'i3',
  'i4',
  'i5',
  'i6',
  'i7',
  'i8',
  'i9',
  'i10',
  'i11',
  'i12',
] as const;

export function LawsPageView() {
  const locale = useLocale() as Locale;
  const t = useTranslations('lawsPage');
  const tCommon = useTranslations('common');
  const [activeDoc, setActiveDoc] = React.useState<LawDocKey | null>(null);

  return (
    <div className="pb-16">
      {/* Breadcrumb Bar */}
      <div className="no-print border-border-subtle bg-surface border-b">
        <div className="bdris-container">
          <Breadcrumb items={[{ label: tCommon('home'), href: '/' }, { label: t('pageTitle') }]} />
        </div>
      </div>

      {/* Sovereign Deep-Emerald Statutory Header with Quick Jump Anchor Pills */}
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

            {/* Interactive Statutory Anchor Pills */}
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              {LAW_DOCS.map(({ key, anchor, icon: PillIcon }) => (
                <a
                  key={key}
                  href={`#${anchor}`}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#E5C77B]/40 bg-white/10 px-3 py-1.5 text-white transition-colors hover:bg-white/20"
                >
                  <PillIcon className="h-3.5 w-3.5 text-[#E5C77B]" aria-hidden="true" />
                  <span>{t(`${key}.badge`)}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Overlapping Elevated Statutory Gazette Workspace */}
      <div className="bdris-container relative z-10 -mt-9 space-y-8">
        {/* 01. Three Official Statutory Pillar Cards */}
        <div className="grid gap-5 lg:grid-cols-3 lg:gap-6">
          {LAW_DOCS.map(({ key: docKey, anchor, icon: DocIcon }) => (
            <article
              key={docKey}
              id={anchor}
              className="border-brand-tint-border/90 bg-surface hover:border-brand-primary flex scroll-mt-32 flex-col justify-between overflow-hidden rounded-[18px] border shadow-[0_12px_36px_-10px_rgba(0,63,50,0.14)] transition-[border-color,box-shadow,transform] duration-150 hover:-translate-y-0.5 hover:shadow-[0_16px_38px_-10px_rgba(0,88,68,0.18)] [html[data-contrast=high]_&]:border-white"
            >
              <div
                aria-hidden="true"
                className="h-1 w-full bg-gradient-to-r from-[#005844] via-[#087A60] to-[#B8892B]"
              />

              <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="border-brand-tint-border bg-brand-tint text-brand-primary inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold [html[data-contrast=high]_&]:text-white">
                      {t(`${docKey}.badge`)}
                    </span>
                    <span className="bg-brand-tint/70 text-brand-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px]">
                      <DocIcon className="h-5 w-5" aria-hidden="true" />
                    </span>
                  </div>

                  <h2 className="text-text-primary font-serif text-xl leading-snug font-bold">
                    {t(`${docKey}.title`)}
                  </h2>

                  <p className="text-text-secondary text-sm leading-relaxed">
                    {t(`${docKey}.summary`)}
                  </p>

                  {/* Statutory Key Provisions Dossier */}
                  <ul className="space-y-2 rounded-[12px] border border-[#DCEAE4] bg-[#F4F9F7] p-3.5 text-sm [html[data-contrast=high]_&]:border-white/30 [html[data-contrast=high]_&]:bg-[#101916]">
                    {(['h1', 'h2', 'h3'] as const).map((hk) => (
                      <li key={hk} className="text-text-primary flex items-start gap-2.5 leading-snug">
                        <CheckCircle2
                          className="text-brand-primary mt-0.5 h-4 w-4 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{t(`${docKey}.${hk}`)}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-border-subtle mt-5 border-t pt-4">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setActiveDoc(docKey)}
                    className="min-h-[44px] w-full rounded-[10px]"
                  >
                    <FileText className="h-4 w-4" aria-hidden="true" />
                    <span>{t('pdfPlaceholderBtn')}</span>
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* 02. Sovereign Section 18 Mandatory Citizen Services Panel */}
        <section
          aria-labelledby="section-18-heading"
          className="border-brand-tint-border/90 bg-surface overflow-hidden rounded-[18px] border shadow-[0_12px_36px_-10px_rgba(0,63,50,0.12)] [html[data-contrast=high]_&]:border-white"
        >
          <div className="nakshi-pattern-dark bg-brand-dark border-b-[3px] border-[#E5BE68]/70 px-5 py-4 text-white sm:px-6 sm:py-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[11px] border border-[#E5C77B]/45 bg-white/10 text-[#E5C77B]">
                  <Scale className="h-5 w-5" aria-hidden="true" />
                </span>
                <h2 id="section-18-heading" className="font-serif text-xl font-bold text-white sm:text-2xl">
                  {t('section18Title')}
                </h2>
              </div>
              <Button asChild variant="secondary" size="sm">
                <Link href="/laws/statistics">
                  <BarChart3 className="h-4 w-4" aria-hidden="true" />
                  <span>{t('viewStatsCta')}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>

          <div className="p-5 sm:p-6">
            <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {SEC18_KEYS.map((sk, idx) => (
                <li
                  key={sk}
                  className="hover:border-brand-primary flex items-center gap-3 rounded-[12px] border border-[#DCEAE4] bg-[#F6FAF8] px-3.5 py-3 text-sm font-semibold text-text-primary transition-colors duration-150 [html[data-contrast=high]_&]:border-white/30 [html[data-contrast=high]_&]:bg-[#101916]"
                >
                  <span className="border-brand-tint-border bg-surface text-brand-primary flex h-7 w-7 shrink-0 items-center justify-center rounded-full border font-mono text-xs font-bold tabular-nums shadow-xs">
                    {formatNumber(idx + 1, locale)}
                  </span>
                  <span className="leading-snug">{t(`section18Items.${sk}`)}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </div>

      {/* PDF Placeholder Summary Dialog */}
      <Dialog open={activeDoc !== null} onOpenChange={(o) => !o && setActiveDoc(null)}>
        <DialogContent>
          {activeDoc ? (
            <>
              <DialogHeader>
                <div className="mb-2">
                  <StatusChip variant="demo" label={t('pdfDialogBadge')} />
                </div>
                <DialogTitle>{t(`${activeDoc}.title`)}</DialogTitle>
                <DialogDescription>{t(`${activeDoc}.badge`)}</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 text-sm">
                <Alert
                  variant="info"
                  title={t('pdfDialogBadge')}
                  description={t('pdfDialogNote')}
                />
                <p className="text-text-primary leading-relaxed">{t(`${activeDoc}.summary`)}</p>
                <ul className="text-text-secondary list-disc space-y-1.5 pl-5">
                  <li>{t(`${activeDoc}.h1`)}</li>
                  <li>{t(`${activeDoc}.h2`)}</li>
                  <li>{t(`${activeDoc}.h3`)}</li>
                </ul>
              </div>
              <DialogFooter>
                <Button variant="primary" onClick={() => setActiveDoc(null)}>
                  {tCommon('close')}
                </Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
