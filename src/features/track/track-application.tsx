'use client';

import * as React from 'react';
import { Printer, RotateCcw, Search } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { AccessibleDateInput, parseIsoDate } from '@/components/ui/accessible-date-input';
import { Alert, ErrorSummary, type ErrorSummaryItem } from '@/components/ui/alert';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { StatusChip, type StatusChipVariant } from '@/components/ui/status-chip';
import { Timeline, type TimelineEntry } from '@/components/ui/timeline';
import type { Locale } from '@/i18n/config';
import { formatDate, formatDigits, normalizeAsciiDigits } from '@/lib/format';

type TrackOutcome = 'ready' | 'underReview' | 'awaitingFee' | 'notFound';

interface TrackLookupResult {
  outcome: TrackOutcome;
  applicationType: string;
  applicationId: string;
  dobIso: string;
}

export function TrackApplication() {
  const locale = useLocale() as Locale;
  const t = useTranslations('track');
  const tCommon = useTranslations('common');
  const tNav = useTranslations('nav');

  const [applicationType, setApplicationType] = React.useState('birthNew');
  const [applicationId, setApplicationId] = React.useState('');
  const [dobIso, setDobIso] = React.useState('');
  const [fieldErrors, setFieldErrors] = React.useState<{
    type?: string;
    appId?: string;
    dob?: string;
  }>({});
  const [result, setResult] = React.useState<TrackLookupResult | null>(null);
  const resultRef = React.useRef<HTMLDivElement>(null);

  const typeOptions = [
    { value: 'birthNew', label: t('types.birthNew') },
    { value: 'deathNew', label: t('types.deathNew') },
    { value: 'birthCorrection', label: t('types.birthCorrection') },
    { value: 'deathCorrection', label: t('types.deathCorrection') },
    { value: 'reprint', label: t('types.reprint') },
  ];

  const evaluateLookup = (nextType: string, nextId: string, nextDob: string) => {
    const cleanId = normalizeAsciiDigits(nextId.trim());
    const errors: { type?: string; appId?: string; dob?: string } = {};

    if (!nextType) errors.type = t('errors.typeRequired');
    if (cleanId.length < 5) errors.appId = t('errors.appIdRequired');
    if (!parseIsoDate(nextDob)) errors.dob = t('errors.dobInvalid');

    setFieldErrors(errors);
    if (errors.type || errors.appId || errors.dob) {
      setResult(null);
      return;
    }

    const lastChar = cleanId.slice(-1);
    let outcome: TrackOutcome = 'notFound';
    if (lastChar === '1') outcome = 'ready';
    else if (lastChar === '2') outcome = 'underReview';
    else if (lastChar === '3') outcome = 'awaitingFee';

    setResult({
      outcome,
      applicationType: nextType,
      applicationId: cleanId,
      dobIso: nextDob,
    });

    window.setTimeout(() => {
      resultRef.current?.focus();
    }, 30);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    evaluateLookup(applicationType, applicationId, dobIso);
  };

  const fillAndRunDemo = (sampleId: string) => {
    const sampleDob = '2001-05-14';
    setApplicationId(sampleId);
    setDobIso(sampleDob);
    evaluateLookup(applicationType, sampleId, sampleDob);
  };

  const handleReset = () => {
    setApplicationId('');
    setDobIso('');
    setFieldErrors({});
    setResult(null);
  };

  const errorSummaryItems: ErrorSummaryItem[] = [
    ...(fieldErrors.type ? [{ fieldId: 'track-type', message: fieldErrors.type }] : []),
    ...(fieldErrors.appId ? [{ fieldId: 'track-app-id', message: fieldErrors.appId }] : []),
    ...(fieldErrors.dob ? [{ fieldId: 'track-dob', message: fieldErrors.dob }] : []),
  ];

  const timelineItems = React.useMemo<TimelineEntry[]>(() => {
    if (!result || result.outcome === 'notFound') return [];

    const d1 = formatDate(new Date(2026, 11, 10), locale);
    const d2 = formatDate(new Date(2026, 11, 12), locale);
    const d3 = formatDate(new Date(2026, 11, 14), locale);
    const d4 = formatDate(new Date(2026, 11, 16), locale);
    const d5 = formatDate(new Date(2026, 11, 17), locale);

    if (result.outcome === 'ready') {
      return [
        {
          id: 'submitted',
          title: t('result.steps.submitted.title'),
          description: t('result.steps.submitted.desc'),
          timestamp: d1,
          state: 'completed',
        },
        {
          id: 'review',
          title: t('result.steps.underReview.title'),
          description: t('result.steps.underReview.desc'),
          timestamp: d2,
          state: 'completed',
        },
        {
          id: 'fee',
          title: t('result.steps.feePaid.title'),
          description: t('result.steps.feePaid.desc'),
          timestamp: d3,
          state: 'completed',
        },
        {
          id: 'approved',
          title: t('result.steps.approved.title'),
          description: t('result.steps.approved.desc'),
          timestamp: d4,
          state: 'completed',
        },
        {
          id: 'ready',
          title: t('result.steps.ready.title'),
          description: t('result.steps.ready.desc'),
          timestamp: d5,
          state: 'completed',
        },
      ];
    }

    if (result.outcome === 'underReview') {
      return [
        {
          id: 'submitted',
          title: t('result.steps.submitted.title'),
          description: t('result.steps.submitted.desc'),
          timestamp: d1,
          state: 'completed',
        },
        {
          id: 'review',
          title: t('result.steps.underReview.title'),
          description: t('result.steps.underReview.desc'),
          timestamp: d2,
          state: 'current',
        },
        {
          id: 'fee',
          title: t('result.steps.feePaid.title'),
          description: t('result.steps.feePaid.desc'),
          state: 'pending',
        },
        {
          id: 'approved',
          title: t('result.steps.approved.title'),
          description: t('result.steps.approved.desc'),
          state: 'pending',
        },
        {
          id: 'ready',
          title: t('result.steps.ready.title'),
          description: t('result.steps.ready.desc'),
          state: 'pending',
        },
      ];
    }

    // awaitingFee
    return [
      {
        id: 'submitted',
        title: t('result.steps.submitted.title'),
        description: t('result.steps.submitted.desc'),
        timestamp: d1,
        state: 'completed',
      },
      {
        id: 'review',
        title: t('result.steps.underReview.title'),
        description: t('result.steps.underReview.desc'),
        timestamp: d2,
        state: 'completed',
      },
      {
        id: 'fee',
        title: t('result.steps.feePending.title'),
        description: t('result.steps.feePending.desc'),
        timestamp: d3,
        state: 'warning',
      },
      {
        id: 'approved',
        title: t('result.steps.approved.title'),
        description: t('result.steps.approved.desc'),
        state: 'pending',
      },
      {
        id: 'ready',
        title: t('result.steps.ready.title'),
        description: t('result.steps.ready.desc'),
        state: 'pending',
      },
    ];
  }, [result, locale, t]);

  const statusChipVariant: StatusChipVariant =
    result?.outcome === 'ready'
      ? 'approved'
      : result?.outcome === 'underReview'
        ? 'inReview'
        : result?.outcome === 'awaitingFee'
          ? 'pending'
          : 'rejected';

  const selectedTypeLabel =
    typeOptions.find((opt) => opt.value === (result?.applicationType ?? applicationType))?.label ??
    '';

  return (
    <div className="pb-16">
      <section className="nakshi-pattern border-border-subtle bg-surface border-b">
        <div className="bdris-container pt-4 pb-8">
          <Breadcrumb items={[{ label: tCommon('home'), href: '/' }, { label: tNav('track') }]} />
          <div className="mt-2 max-w-3xl space-y-3">
            <StatusChip variant="online" />
            <h1 className="heading-display text-brand-dark [[data-contrast=high]_&]:text-white">
              {t('pageTitle')}
            </h1>
            <p className="text-text-secondary max-w-[65ch] text-base">{t('pageLead')}</p>
          </div>
        </div>
      </section>

      <div className="bdris-container mt-8 space-y-8">
        <div className="grid items-start gap-8 lg:grid-cols-12">
          {/* Left 5 cols: Lookup Form */}
          <div className="space-y-6 lg:col-span-5">
            {errorSummaryItems.length > 0 ? <ErrorSummary items={errorSummaryItems} /> : null}

            <Card accentTop>
              <CardHeader>
                <CardTitle as="h2">{t('formTitle')}</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <Select
                    id="track-type"
                    name="applicationType"
                    label={t('typeLabel')}
                    options={typeOptions}
                    value={applicationType}
                    onValueChange={(val) => {
                      setApplicationType(val);
                      if (fieldErrors.type) setFieldErrors((p) => ({ ...p, type: undefined }));
                    }}
                    error={fieldErrors.type}
                    required
                  />

                  <Input
                    id="track-app-id"
                    name="applicationId"
                    label={t('appIdLabel')}
                    placeholder={t('appIdPlaceholder')}
                    hint={t('appIdHint')}
                    value={formatDigits(applicationId, locale)}
                    onChange={(e) => {
                      setApplicationId(normalizeAsciiDigits(e.target.value));
                      if (fieldErrors.appId) setFieldErrors((p) => ({ ...p, appId: undefined }));
                    }}
                    error={fieldErrors.appId}
                    required
                    className="font-mono tabular-nums"
                  />

                  <AccessibleDateInput
                    id="track-dob"
                    name="dob"
                    label={t('dobLabel')}
                    value={dobIso}
                    onChange={(next) => {
                      setDobIso(next);
                      if (fieldErrors.dob) setFieldErrors((p) => ({ ...p, dob: undefined }));
                    }}
                    error={fieldErrors.dob}
                    required
                  />

                  <div className="flex flex-wrap gap-3 pt-1">
                    <Button type="submit" className="flex-1">
                      <Search className="h-4 w-4" aria-hidden="true" />
                      <span>{t('submitBtn')}</span>
                    </Button>
                    <Button type="button" variant="outline" onClick={handleReset}>
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      <span>{t('resetBtn')}</span>
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            {/* Demo Rule Testing Shortcuts */}
            <Card className="bg-surface-subtle/50">
              <CardHeader className="pb-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle as="h2" className="text-base">
                    {t('demoBoxTitle')}
                  </CardTitle>
                  <StatusChip variant="demo" />
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-text-secondary text-sm">{t('demoBoxHint')}</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => fillAndRunDemo('BDRIS-2026-10421')}
                  >
                    {t('demoBtnReady')}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => fillAndRunDemo('BDRIS-2026-10422')}
                  >
                    {t('demoBtnReview')}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => fillAndRunDemo('BDRIS-2026-10423')}
                  >
                    {t('demoBtnFee')}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => fillAndRunDemo('BDRIS-2026-10429')}
                  >
                    {t('demoBtnNotFound')}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right 7 cols: Status Result & Timeline */}
          <div
            ref={resultRef}
            tabIndex={-1}
            aria-live="polite"
            className="space-y-6 rounded-[var(--radius-lg)] focus:shadow-none focus:outline-none lg:col-span-7"
          >
            {!result ? (
              <Card className="bg-surface border-dashed">
                <CardContent className="space-y-3 p-8">
                  <StatusChip variant="demo" />
                  <h2 className="text-text-primary font-serif text-xl font-bold">
                    {t('result.timelineHeading')}
                  </h2>
                  <p className="text-text-secondary max-w-[60ch] text-sm sm:text-base">
                    {t('demoBoxHint')}
                  </p>
                </CardContent>
              </Card>
            ) : result.outcome === 'notFound' ? (
              <Card className="border-error/60">
                <CardContent className="space-y-5 p-6">
                  <Alert
                    variant="error"
                    title={t('result.notFoundTitle')}
                    description={t('result.notFoundBody')}
                  />
                  <ul className="text-text-secondary list-disc space-y-2 pl-5 text-sm sm:text-base">
                    <li>{t('result.notFoundTip1')}</li>
                    <li>{t('result.notFoundTip2')}</li>
                    <li>{t('result.notFoundTip3')}</li>
                  </ul>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-6">
                {result.outcome === 'ready' ? (
                  <Alert
                    variant="success"
                    title={t('result.readyBannerTitle')}
                    description={t('result.readyBannerBody')}
                  />
                ) : result.outcome === 'underReview' ? (
                  <Alert
                    variant="info"
                    title={t('result.reviewBannerTitle')}
                    description={t('result.reviewBannerBody')}
                  />
                ) : (
                  <Alert
                    variant="warning"
                    title={t('result.feeBannerTitle')}
                    description={t('result.feeBannerBody')}
                  />
                )}

                <Card accentTop>
                  <CardHeader>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <CardTitle as="h2">{t('result.summaryTitle')}</CardTitle>
                      <div className="flex flex-wrap gap-2">
                        <StatusChip variant={statusChipVariant} />
                        <StatusChip variant="demo" />
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="border-border-subtle bg-canvas grid gap-4 rounded-[var(--radius-md)] border p-4 sm:grid-cols-2">
                      <div>
                        <p className="text-text-muted text-xs font-semibold tracking-wider uppercase">
                          {t('result.applicantLabel')}
                        </p>
                        <p className="text-text-primary mt-0.5 font-semibold">
                          {t('result.sampleApplicant')}
                        </p>
                      </div>
                      <div>
                        <p className="text-text-muted text-xs font-semibold tracking-wider uppercase">
                          {t('result.appIdLabel')}
                        </p>
                        <p className="text-brand-dark [[data-contrast=high]_&]:text-brand-primary mt-0.5 font-mono font-bold tabular-nums">
                          {formatDigits(result.applicationId, locale)}
                        </p>
                      </div>
                      <div>
                        <p className="text-text-muted text-xs font-semibold tracking-wider uppercase">
                          {t('result.typeLabel')}
                        </p>
                        <p className="text-text-primary mt-0.5 font-medium">{selectedTypeLabel}</p>
                      </div>
                      <div>
                        <p className="text-text-muted text-xs font-semibold tracking-wider uppercase">
                          {t('result.officeLabel')}
                        </p>
                        <p className="text-text-primary mt-0.5 font-medium">
                          {t('result.sampleOffice')}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h3 className="text-text-primary text-base font-bold">
                        {t('result.timelineHeading')}
                      </h3>
                      <Timeline items={timelineItems} />
                    </div>

                    <div className="no-print border-border-subtle flex flex-wrap gap-3 border-t pt-4">
                      <Button variant="outline" size="sm" onClick={() => window.print()}>
                        <Printer className="h-4 w-4" aria-hidden="true" />
                        <span>{t('result.printBtn')}</span>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
