'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, BarChart3, CheckCircle2, FileText, Scale } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Alert } from '@/components/ui/alert';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { StatusChip } from '@/components/ui/status-chip';

type LawDocKey = 'act2004' | 'rules2018' | 'guidelines2021';

const LAW_DOCS: readonly LawDocKey[] = ['act2004', 'rules2018', 'guidelines2021'];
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
  const t = useTranslations('lawsPage');
  const tCommon = useTranslations('common');
  const [activeDoc, setActiveDoc] = React.useState<LawDocKey | null>(null);

  return (
    <div className="pb-16">
      <section className="nakshi-pattern border-border-subtle bg-surface border-b">
        <div className="bdris-container pt-4 pb-8">
          <Breadcrumb items={[{ label: tCommon('home'), href: '/' }, { label: t('pageTitle') }]} />
          <div className="mt-2 max-w-3xl space-y-2">
            <StatusChip variant="demo" />
            <h1 className="heading-display text-brand-dark [[data-contrast=high]_&]:text-white">
              {t('pageTitle')}
            </h1>
            <p className="text-text-secondary max-w-[65ch] text-base">{t('pageLead')}</p>
          </div>
        </div>
      </section>

      <div className="bdris-container mt-10 space-y-10">
        <div className="grid gap-6 lg:grid-cols-3">
          {LAW_DOCS.map((docKey) => (
            <Card key={docKey} accentTop className="flex flex-col justify-between">
              <CardHeader className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="border-brand-tint-border bg-brand-tint text-brand-dark [[data-contrast=high]_&]:text-brand-primary rounded-full border px-3 py-1 text-xs font-bold">
                    {t(`${docKey}.badge`)}
                  </span>
                  <Scale className="text-brand-primary h-5 w-5" aria-hidden="true" />
                </div>
                <CardTitle as="h2">{t(`${docKey}.title`)}</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col justify-between gap-5">
                <div className="space-y-4">
                  <p className="text-text-secondary text-sm leading-relaxed">
                    {t(`${docKey}.summary`)}
                  </p>
                  <ul className="text-text-primary space-y-2 text-sm">
                    {(['h1', 'h2', 'h3'] as const).map((hk) => (
                      <li key={hk} className="flex items-start gap-2">
                        <CheckCircle2
                          className="text-brand-primary mt-0.5 h-4 w-4 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{t(`${docKey}.${hk}`)}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Button variant="secondary" size="sm" onClick={() => setActiveDoc(docKey)}>
                  <FileText className="h-4 w-4" aria-hidden="true" />
                  <span>{t('pdfPlaceholderBtn')}</span>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Section 18 Mandatory Services */}
        <Card>
          <CardHeader>
            <CardTitle as="h2">{t('section18Title')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {SEC18_KEYS.map((sk) => (
                <li
                  key={sk}
                  className="border-border-subtle bg-canvas text-text-primary flex items-center gap-2.5 rounded-[var(--radius-sm)] border px-3.5 py-2.5 text-sm font-medium"
                >
                  <CheckCircle2 className="text-success h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t(`section18Items.${sk}`)}</span>
                </li>
              ))}
            </ul>

            <div className="border-border-subtle flex flex-wrap justify-between gap-4 border-t pt-5">
              <Button asChild variant="primary">
                <Link href="/laws/statistics">
                  <BarChart3 className="h-4 w-4" aria-hidden="true" />
                  <span>{t('viewStatsCta')}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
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
