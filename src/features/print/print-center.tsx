'use client';

import * as React from 'react';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, Hash, Printer, Search, Sparkles } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { AccessibleDateInput, parseIsoDate } from '@/components/ui/accessible-date-input';
import { ErrorSummary, type ErrorSummaryItem } from '@/components/ui/alert';
import { BarcodePlaceholder } from '@/components/ui/barcode-placeholder';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { StatusChip } from '@/components/ui/status-chip';
import type { Locale } from '@/i18n/config';
import {
  SEEDED_DEMO_APPLICATIONS,
  useDemoApplications,
  type DemoApplicationItem,
} from '@/lib/demo-auth';
import {
  DEMO_OFFICE_INFO,
  normalizeApplicationId,
  parseCalendarIsoDate,
} from '@/lib/demo-workflow-store';
import { peekPrintHandoff } from '@/lib/ephemeral-handoff';
import { formatDate, formatDigits, formatFeeBDT } from '@/lib/format';

export function PrintCenter() {
  const searchParams = useSearchParams();
  const locale = useLocale() as Locale;
  const t = useTranslations('printCenter');
  const tReg = useTranslations('registrar');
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
    return allApps.find((a) => a.kind === initialType) ?? SEEDED_DEMO_APPLICATIONS[0] ?? null;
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
    const cleanId = normalizeApplicationId(appId);
    const matched = allApps.find((a) => normalizeApplicationId(a.id) === cleanId);
    setManualPreview(
      matched ?? {
        id: cleanId,
        kind: appType,
        applicantNameBn: 'আয়ান রহমান (নমুনা)',
        applicantNameEn: 'Ayan Rahman (Sample)',
        submittedDateIso: new Date().toISOString().slice(0, 10),
        dobIso: dateIso,
        officeBn: DEMO_OFFICE_INFO.nameBn,
        officeEn: DEMO_OFFICE_INFO.nameEn,
        status: 'inReview',
        lifecycleStatus: 'underReview',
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
    const d = parseCalendarIsoDate(iso);
    return d ? formatDate(d, locale) : formatDigits(iso, locale);
  };

  return (
    <div className="pb-16">
      {/* Breadcrumb Bar */}
      <div className="no-print border-border-subtle bg-surface border-b">
        <div className="bdris-container">
          <Breadcrumb
            items={[
              { label: tCommon('home'), href: '/' },
              { label: tNav('services'), href: '/services' },
              { label: t('pageTitle') },
            ]}
          />
        </div>
      </div>

      {/* Sovereign Deep-Emerald Print Center Header */}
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

            {previewApp ? (
              <Button
                variant="secondary"
                onClick={() => window.print()}
                className="min-h-[44px] shrink-0 self-start rounded-full lg:self-end"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                <span>{t('printA4Btn')}</span>
              </Button>
            ) : null}
          </div>
        </div>
      </section>

      {/* Overlapping Print Lookup Console & A4 Printable Dossier */}
      <div className="bdris-container relative z-10 -mt-9 space-y-7">
        {errorItems.length > 0 ? <ErrorSummary items={errorItems} /> : null}

        <div className="no-print border-brand-tint-border/90 bg-surface overflow-hidden rounded-[18px] border shadow-[0_12px_36px_-10px_rgba(0,63,50,0.14)] [html[data-contrast=high]_&]:border-white">
          <div
            aria-hidden="true"
            className="h-1 w-full bg-gradient-to-r from-[#005844] via-[#087A60] to-[#B8892B]"
          />
          <div className="p-5 sm:p-6">
            <h2 className="text-text-primary mb-4 font-serif text-lg font-bold sm:text-xl">
              {t('lookupTitle')}
            </h2>

            <form onSubmit={handleSubmit} noValidate className="grid items-start gap-4 md:grid-cols-12">
              <Select
                id="print-type"
                label={t('typeLabel')}
                value={appType}
                className="md:col-span-3"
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
                startAddon={<Hash className="h-4 w-4" aria-hidden="true" />}
                value={appId}
                error={errors['print-app-id']}
                required
                containerClassName="md:col-span-4"
                className="font-mono"
                onChange={(e) => setAppId(e.target.value)}
              />
              <AccessibleDateInput
                id="print-date"
                label={t('dobLabel')}
                value={dateIso}
                error={errors['print-date']}
                required
                className="md:col-span-3"
                onChange={setDateIso}
              />
              <div className="md:col-span-2">
                <Button
                  type="submit"
                  variant="primary"
                  className="min-h-[60px] w-full rounded-[14px] text-base"
                >
                  <Search className="h-4 w-4" aria-hidden="true" />
                  <span>{t('searchBtn')}</span>
                </Button>
              </div>
            </form>
          </div>

          <div className="border-border-subtle bg-[#F3F8F6] flex flex-wrap items-center gap-2 border-t px-5 py-3.5 text-xs sm:px-6 [html[data-contrast=high]_&]:bg-[#101916]">
            <span className="inline-flex items-center gap-1 font-bold text-brand-primary [html[data-contrast=high]_&]:text-white">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('sampleStripLabel')}</span>
            </span>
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
        </div>

        {previewApp ? (
          <div className="print-sheet border-brand-tint-border bg-surface overflow-hidden rounded-[18px] border-2 shadow-[0_14px_38px_-10px_rgba(0,63,50,0.16)] [html[data-contrast=high]_&]:border-white">
            <div className="nakshi-pattern-dark bg-brand-dark border-b-[3px] border-[#E5BE68]/75 px-5 py-4 text-white sm:px-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#E5C77B]/70 bg-white p-0.5">
                    <Image
                      src="/brand/bdris-logo.png"
                      alt=""
                      aria-hidden="true"
                      width={44}
                      height={44}
                      className="h-full w-full object-contain"
                    />
                  </span>
                  <div>
                    <h2 className="font-serif text-lg font-bold text-white sm:text-xl">
                      {tConfirm('printHeaderTitle')}
                    </h2>
                    <p className="text-xs text-[#F3DFA2]">{tConfirm('printWatermark')}</p>
                  </div>
                </div>
                <StatusChip
                  variant={previewApp.status}
                  label={
                    previewApp.lifecycleStatus
                      ? tReg(`statuses.${previewApp.lifecycleStatus}`)
                      : undefined
                  }
                />
              </div>
            </div>

            <div className="space-y-6 p-5 sm:p-6">
              <div className="grid gap-5 md:grid-cols-12">
                <div className="grid gap-3 text-sm sm:grid-cols-2 md:col-span-7">
                  <div className="border-brand-tint-border bg-[#EDF7F2] rounded-[12px] border px-4 py-3 sm:col-span-2 [html[data-contrast=high]_&]:bg-[#101916]">
                    <p className="text-brand-primary text-xs font-bold uppercase [html[data-contrast=high]_&]:text-white">
                      {t('fieldAppId')}
                    </p>
                    <p className="text-brand-dark mt-0.5 font-mono text-xl font-bold break-all tabular-nums [html[data-contrast=high]_&]:text-white">
                      {formatDigits(previewApp.id, locale)}
                    </p>
                  </div>

                  {[
                    { label: t('fieldService'), val: t(`types.${previewApp.kind}`) },
                    { label: t('fieldSubmitted'), val: formatIso(previewApp.submittedDateIso) },
                    {
                      label: t('fieldApplicant'),
                      val: `${previewApp.applicantNameBn} / ${previewApp.applicantNameEn}`,
                      bold: true,
                    },
                    { label: t('fieldDate'), val: formatIso(previewApp.dobIso) },
                    {
                      label: t('fieldFeeStatus'),
                      val:
                        previewApp.feePaid || previewApp.feeBdt === 0
                          ? t('feePaid')
                          : t('feeUnpaid', {
                              amount: formatFeeBDT(previewApp.feeBdt, locale, tCommon('free')),
                            }),
                    },
                    {
                      label: t('fieldOffice'),
                      val: locale === 'bn' ? previewApp.officeBn : previewApp.officeEn,
                    },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-[10px] border border-[#E2EEE9] bg-[#F7FBF9] px-3 py-2 [html[data-contrast=high]_&]:border-white/25 [html[data-contrast=high]_&]:bg-[#101916]"
                    >
                      <p className="text-text-secondary text-[11.5px] font-semibold">
                        {item.label}
                      </p>
                      <p className={`text-text-primary mt-0.5 ${item.bold ? 'font-bold' : 'font-medium'}`}>
                        {item.val}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="min-w-0 md:col-span-5">
                  <BarcodePlaceholder code={previewApp.id} />
                </div>
              </div>

              <div className="border-brand-tint-border bg-[#F4F9F7] rounded-[14px] border p-4 sm:p-5 [html[data-contrast=high]_&]:bg-[#101916]">
                <h3 className="text-text-primary text-base font-bold">
                  {t('officeChecklistTitle')}
                </h3>
                <ul className="text-text-secondary mt-3 space-y-2 text-sm">
                  {(['check1', 'check2', 'check3'] as const).map((ck) => (
                    <li key={ck} className="flex items-start gap-2.5">
                      <CheckCircle2
                        className="text-success mt-0.5 h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{t(ck)}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="no-print border-border-subtle flex flex-wrap items-center justify-between gap-3 border-t pt-4">
                <Button
                  variant="primary"
                  onClick={() => window.print()}
                  className="min-h-[48px] rounded-[12px] px-6"
                >
                  <Printer className="h-4 w-4" aria-hidden="true" />
                  <span>{t('printA4Btn')}</span>
                </Button>
                <span className="text-text-secondary text-xs font-medium">
                  {tCommon('conceptNote')}
                </span>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
