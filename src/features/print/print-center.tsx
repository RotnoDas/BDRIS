'use client';

import * as React from 'react';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, Printer, Search } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { AccessibleDateInput, parseIsoDate } from '@/components/ui/accessible-date-input';
import { ErrorSummary, type ErrorSummaryItem } from '@/components/ui/alert';
import { BarcodePlaceholder } from '@/components/ui/barcode-placeholder';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { PageHeader } from '@/components/ui/page-header';
import { Select } from '@/components/ui/select';
import { StatusChip } from '@/components/ui/status-chip';
import type { Locale } from '@/i18n/config';
import {
  SEEDED_DEMO_APPLICATIONS,
  useDemoApplications,
  type DemoApplicationItem,
} from '@/lib/demo-auth';
import { peekPrintHandoff } from '@/lib/ephemeral-handoff';
import { formatDate, formatDigits, formatFeeBDT } from '@/lib/format';

export function PrintCenter() {
  const searchParams = useSearchParams();
  const locale = useLocale() as Locale;
  const t = useTranslations('printCenter');
  const tCommon = useTranslations('common');
  const tNav = useTranslations('nav');
  const tConfirm = useTranslations('wizard.confirmation');
  const allApps = useDemoApplications();

  const handoff = React.useMemo(() => peekPrintHandoff(), []);
  const paramType = handoff?.type ?? searchParams.get('type');
  const initialType: 'birth' | 'death' | 'correction' | 'reprint' =
    paramType === 'death' || paramType === 'correction' || paramType === 'reprint'
      ? paramType
      : 'birth';
  const paramAppId = handoff?.appId ?? '';

  const [appType, setAppType] = React.useState<'birth' | 'death' | 'correction' | 'reprint'>(
    initialType,
  );
  const [appId, setAppId] = React.useState(paramAppId);
  const [dateIso, setDateIso] = React.useState(() => {
    if (!paramAppId) return '';
    return (
      SEEDED_DEMO_APPLICATIONS.find((a) => a.id.toUpperCase() === paramAppId.toUpperCase())
        ?.dobIso ?? ''
    );
  });
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [manualPreview, setManualPreview] = React.useState<DemoApplicationItem | null>(null);

  const previewApp = React.useMemo<DemoApplicationItem | null>(() => {
    if (manualPreview) return manualPreview;
    if (paramAppId) {
      const byId = allApps.find((a) => a.id.toUpperCase() === paramAppId.toUpperCase());
      if (byId) return byId;
    }
    return (
      allApps.find((a) => a.kind === initialType) ??
      SEEDED_DEMO_APPLICATIONS[0] ??
      null
    );
  }, [allApps, initialType, manualPreview, paramAppId]);

  const loadSample = (kind: 'birth' | 'death' | 'correction') => {
    const match = allApps.find((a) => a.kind === kind) ?? SEEDED_DEMO_APPLICATIONS[0]!;
    setAppType(kind);
    setAppId(match.id);
    setDateIso(match.dobIso);
    setErrors({});
    setManualPreview(match);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (appId.trim().length < 5) next['print-app-id'] = t('errAppId');
    if (!parseIsoDate(dateIso)) next['print-date'] = t('errDate');
    if (Object.keys(next).length > 0) {
      setErrors(next);
      return;
    }
    setErrors({});
    const cleanId = appId.trim().toUpperCase();
    const matched = allApps.find((a) => a.id.toUpperCase() === cleanId);
    setManualPreview(
      matched ?? {
        id: cleanId,
        kind: appType,
        applicantNameBn: 'আয়ান রহমান (নমুনা)',
        applicantNameEn: 'Ayan Rahman (Sample)',
        submittedDateIso: new Date().toISOString().slice(0, 10),
        dobIso: dateIso,
        officeBn: 'ঢাকা উত্তর সিটি কর্পোরেশন, অঞ্চল-২',
        officeEn: 'Dhaka North City Corporation, Zone-2',
        status: 'inReview',
        feeBdt: appType === 'correction' ? 100 : appType === 'reprint' ? 50 : 25,
        feePaid: true,
      },
    );
  };

  const errorItems: ErrorSummaryItem[] = Object.entries(errors).map(([fieldId, message]) => ({
    fieldId,
    message,
  }));

  const formatIso = (iso: string) => {
    const d = parseIsoDate(iso);
    return d ? formatDate(d, locale) : formatDigits(iso, locale);
  };

  return (
    <div className="pb-16">
      <PageHeader
        breadcrumbs={[
          { label: tCommon('home'), href: '/' },
          { label: tNav('services'), href: '/services' },
          { label: t('pageTitle') },
        ]}
        title={t('pageTitle')}
        lead={t('pageLead')}
      />

      <div className="bdris-container mt-8 max-w-4xl space-y-6">
        {errorItems.length > 0 ? <ErrorSummary items={errorItems} /> : null}

        <Card className="no-print">
          <CardHeader>
            <CardTitle as="h2">{t('lookupTitle')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <form onSubmit={handleSubmit} noValidate className="grid gap-5 md:grid-cols-3">
              <Select
                id="print-type"
                label={t('typeLabel')}
                value={appType}
                options={[
                  { value: 'birth', label: t('types.birth') },
                  { value: 'death', label: t('types.death') },
                  { value: 'correction', label: t('types.correction') },
                  { value: 'reprint', label: t('types.reprint') },
                ]}
                onValueChange={(v) => setAppType(v as 'birth' | 'death' | 'correction' | 'reprint')}
              />
              <Input
                id="print-app-id"
                label={t('appIdLabel')}
                placeholder={t('appIdPh')}
                value={appId}
                error={errors['print-app-id']}
                required
                className="font-mono"
                onChange={(e) => setAppId(e.target.value)}
              />
              <AccessibleDateInput
                id="print-date"
                label={t('dobLabel')}
                value={dateIso}
                error={errors['print-date']}
                required
                onChange={setDateIso}
              />
              <div className="flex flex-wrap items-center gap-3 md:col-span-3">
                <Button type="submit" variant="primary">
                  <Search className="h-4 w-4" aria-hidden="true" />
                  <span>{t('searchBtn')}</span>
                </Button>
              </div>
            </form>

            <div className="border-border-subtle flex flex-wrap items-center gap-2 border-t pt-4 text-sm">
              <span className="text-text-secondary font-medium">{t('sampleStripLabel')}</span>
              <Button size="sm" variant="secondary" onClick={() => loadSample('birth')}>
                {t('sampleBirthBtn')}
              </Button>
              <Button size="sm" variant="secondary" onClick={() => loadSample('death')}>
                {t('sampleDeathBtn')}
              </Button>
              <Button size="sm" variant="secondary" onClick={() => loadSample('correction')}>
                {t('sampleCorrectionBtn')}
              </Button>
            </div>
          </CardContent>
        </Card>

        {previewApp ? (
          <Card accentTop className="print-sheet">
            <CardHeader className="border-border-subtle bg-brand-tint/40 border-b">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <StatusChip variant={previewApp.status} />
                <StatusChip variant="demo" label={tConfirm('printWatermark')} />
              </div>
              <div className="mt-3 flex items-center gap-3">
                <span className="border-border-subtle flex h-11 w-11 shrink-0 items-center justify-center rounded-full border bg-white p-0.5">
                  <Image
                    src="/brand/bdris-logo.png"
                    alt=""
                    aria-hidden="true"
                    width={44}
                    height={44}
                    className="h-full w-full object-contain"
                  />
                </span>
                <CardTitle as="h2" className="font-serif text-xl">
                  {tConfirm('printHeaderTitle')}
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-6 pt-6">
              <div className="grid gap-5 md:grid-cols-12">
                <div className="border-border-subtle bg-canvas grid gap-4 rounded-[var(--radius-md)] border p-5 text-sm sm:grid-cols-2 md:col-span-7">
                  <div className="sm:col-span-2">
                    <p className="text-text-secondary text-xs font-semibold">{t('fieldAppId')}</p>
                    <p className="text-brand-primary font-mono text-xl font-bold break-all tabular-nums [html[data-contrast=high]_&]:text-white">
                      {formatDigits(previewApp.id, locale)}
                    </p>
                  </div>
                  <div>
                    <p className="text-text-muted text-xs font-semibold">{t('fieldService')}</p>
                    <p className="text-text-primary font-semibold">
                      {t(`types.${previewApp.kind}`)}
                    </p>
                  </div>
                  <div>
                    <p className="text-text-muted text-xs font-semibold">{t('fieldSubmitted')}</p>
                    <p className="text-text-primary font-medium">
                      {formatIso(previewApp.submittedDateIso)}
                    </p>
                  </div>
                  <div>
                    <p className="text-text-muted text-xs font-semibold">{t('fieldApplicant')}</p>
                    <p className="text-text-primary font-bold">
                      {previewApp.applicantNameBn} / {previewApp.applicantNameEn}
                    </p>
                  </div>
                  <div>
                    <p className="text-text-muted text-xs font-semibold">{t('fieldDate')}</p>
                    <p className="text-text-primary font-medium">{formatIso(previewApp.dobIso)}</p>
                  </div>
                  <div>
                    <p className="text-text-muted text-xs font-semibold">{t('fieldFeeStatus')}</p>
                    <p className="text-text-primary font-semibold">
                      {previewApp.feePaid || previewApp.feeBdt === 0
                        ? t('feePaid')
                        : t('feeUnpaid', {
                            amount: formatFeeBDT(previewApp.feeBdt, locale, tCommon('free')),
                          })}
                    </p>
                  </div>
                  <div className="sm:col-span-2">
                    <p className="text-text-muted text-xs font-semibold">{t('fieldOffice')}</p>
                    <p className="text-text-primary font-medium">
                      {locale === 'bn' ? previewApp.officeBn : previewApp.officeEn}
                    </p>
                  </div>
                </div>
                <div className="min-w-0 md:col-span-5">
                  <BarcodePlaceholder code={previewApp.id} />
                </div>
              </div>

              <div className="border-border-subtle rounded-[var(--radius-md)] border p-5">
                <h3 className="text-text-primary text-base font-bold">
                  {t('officeChecklistTitle')}
                </h3>
                <ul className="text-text-secondary mt-3 space-y-2 text-sm">
                  {(['check1', 'check2', 'check3'] as const).map((ck) => (
                    <li key={ck} className="flex items-start gap-2">
                      <CheckCircle2
                        className="text-success mt-0.5 h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{t(ck)}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="no-print border-border-subtle flex flex-wrap gap-3 border-t pt-4">
                <Button variant="primary" onClick={() => window.print()}>
                  <Printer className="h-4 w-4" aria-hidden="true" />
                  <span>{t('printA4Btn')}</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : null}
      </div>
    </div>
  );
}
