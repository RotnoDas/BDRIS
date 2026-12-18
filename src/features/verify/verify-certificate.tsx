'use client';

import * as React from 'react';
import { useSearchParams } from 'next/navigation';
import { Printer, RotateCcw, ShieldCheck } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { ACCESSIBLE_CHALLENGES, AccessibleChallenge } from '@/components/ui/accessible-challenge';
import { AccessibleDateInput, parseIsoDate } from '@/components/ui/accessible-date-input';
import { Alert, ErrorSummary, type ErrorSummaryItem } from '@/components/ui/alert';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { SegmentedNumberInput } from '@/components/ui/segmented-number-input';
import { StatusChip } from '@/components/ui/status-chip';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { Locale } from '@/i18n/config';
import { formatDate, formatDigits, normalizeAsciiDigits } from '@/lib/format';

type VerifyTab = 'birth' | 'death';

interface VerificationResult {
  status: 'verified' | 'notFound';
  tab: VerifyTab;
  regNumber: string;
  dateIso: string;
}

export function VerifyCertificate() {
  const searchParams = useSearchParams();
  const locale = useLocale() as Locale;
  const t = useTranslations('verify');
  const tChallenge = useTranslations('components.challenge');
  const tCommon = useTranslations('common');
  const tNav = useTranslations('nav');

  const initialTab: VerifyTab = searchParams.get('tab') === 'death' ? 'death' : 'birth';
  const initialReg = normalizeAsciiDigits(searchParams.get('reg') ?? '')
    .replace(/\D/g, '')
    .slice(0, 17);
  const initialDate = searchParams.get('date') ?? '';

  const [activeTab, setActiveTab] = React.useState<VerifyTab>(initialTab);
  const [regNumber, setRegNumber] = React.useState(initialReg);
  const [dateIso, setDateIso] = React.useState(initialDate);
  const [challengeIndex, setChallengeIndex] = React.useState(0);
  const [challengeAnswer, setChallengeAnswer] = React.useState('');
  const [fieldErrors, setFieldErrors] = React.useState<{
    reg?: string;
    date?: string;
    challenge?: string;
  }>({});
  const [result, setResult] = React.useState<VerificationResult | null>(null);
  const resultRef = React.useRef<HTMLDivElement>(null);

  const activeChallenge =
    ACCESSIBLE_CHALLENGES[challengeIndex % ACCESSIBLE_CHALLENGES.length] ??
    ACCESSIBLE_CHALLENGES[0]!;

  const runVerification = (
    tab: VerifyTab,
    rawReg: string,
    rawDate: string,
    rawAnswer: string,
    expectedAnswer: number,
  ) => {
    const digits = normalizeAsciiDigits(rawReg).replace(/\D/g, '');
    const cleanAnswer = normalizeAsciiDigits(rawAnswer.trim());
    const errors: { reg?: string; date?: string; challenge?: string } = {};

    if (digits.length !== 17) {
      errors.reg = t('errors.regInvalid');
    }
    if (!parseIsoDate(rawDate)) {
      errors.date = t('errors.dateInvalid');
    }
    if (!cleanAnswer) {
      errors.challenge = tChallenge('errorRequired');
    } else if (Number(cleanAnswer) !== expectedAnswer) {
      errors.challenge = tChallenge('errorMismatch');
    }

    setFieldErrors(errors);
    if (errors.reg || errors.date || errors.challenge) {
      setResult(null);
      return;
    }

    const isVerified = digits.endsWith('1');
    setResult({
      status: isVerified ? 'verified' : 'notFound',
      tab,
      regNumber: digits,
      dateIso: rawDate,
    });

    window.setTimeout(() => {
      resultRef.current?.focus();
    }, 30);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runVerification(activeTab, regNumber, dateIso, challengeAnswer, activeChallenge.answer);
  };

  const fillDemo = (verified: boolean) => {
    const sampleReg =
      activeTab === 'birth'
        ? verified
          ? '20012691043201181'
          : '20012691043201185'
        : verified
          ? '20262691088412031'
          : '20262691088412035';
    const sampleDate = activeTab === 'birth' ? '2001-05-14' : '2026-10-08';
    const answerStr = String(activeChallenge.answer);

    setRegNumber(sampleReg);
    setDateIso(sampleDate);
    setChallengeAnswer(answerStr);
    runVerification(activeTab, sampleReg, sampleDate, answerStr, activeChallenge.answer);
  };

  const handleClear = () => {
    setRegNumber('');
    setDateIso('');
    setChallengeAnswer('');
    setFieldErrors({});
    setResult(null);
  };

  const errorSummaryItems: ErrorSummaryItem[] = [
    ...(fieldErrors.reg ? [{ fieldId: 'verify-reg-number', message: fieldErrors.reg }] : []),
    ...(fieldErrors.date ? [{ fieldId: 'verify-date', message: fieldErrors.date }] : []),
    ...(fieldErrors.challenge
      ? [{ fieldId: 'verify-challenge', message: fieldErrors.challenge }]
      : []),
  ];

  const groupedRegNumber = React.useMemo(() => {
    if (!result) return '';
    const r = result.regNumber;
    const grouped = `${r.slice(0, 4)} ${r.slice(4, 8)} ${r.slice(8, 12)} ${r.slice(12, 17)}`;
    return formatDigits(grouped, locale);
  }, [result, locale]);

  const parsedResultDate = React.useMemo(() => {
    if (!result) return '';
    const d = parseIsoDate(result.dateIso);
    return d ? formatDate(d, locale) : formatDigits(result.dateIso, locale);
  }, [result, locale]);

  const sampleKey = result?.tab === 'death' ? 'sampleDeath' : 'sampleBirth';

  return (
    <div className="pb-16">
      <section className="nakshi-pattern border-border-subtle bg-surface border-b">
        <div className="bdris-container pt-4 pb-8">
          <Breadcrumb items={[{ label: tCommon('home'), href: '/' }, { label: tNav('verify') }]} />
          <div className="mt-2 max-w-3xl space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <StatusChip variant="online" />
              <StatusChip variant="demo" />
            </div>
            <h1 className="heading-display text-brand-dark [[data-contrast=high]_&]:text-white">
              {t('pageTitle')}
            </h1>
            <p className="text-text-secondary max-w-[65ch] text-base">{t('pageLead')}</p>
          </div>
        </div>
      </section>

      <div className="bdris-container mt-8 space-y-8">
        <div className="grid items-start gap-8 lg:grid-cols-12">
          {/* Left 6 cols: Verification Form */}
          <div className="space-y-6 lg:col-span-6">
            {errorSummaryItems.length > 0 ? <ErrorSummary items={errorSummaryItems} /> : null}

            <Card accentTop>
              <CardContent className="p-6">
                <Tabs
                  value={activeTab}
                  onValueChange={(val) => {
                    const next = val === 'death' ? 'death' : 'birth';
                    setActiveTab(next);
                    setResult(null);
                    setFieldErrors({});
                  }}
                >
                  <TabsList variant="segmented" className="w-full">
                    <TabsTrigger value="birth" variant="segmented" className="flex-1">
                      {t('tabBirth')}
                    </TabsTrigger>
                    <TabsTrigger value="death" variant="segmented" className="flex-1">
                      {t('tabDeath')}
                    </TabsTrigger>
                  </TabsList>

                  {(['birth', 'death'] as const).map((tabKey) => (
                    <TabsContent key={tabKey} value={tabKey} className="pt-6">
                      <form onSubmit={handleSubmit} noValidate className="space-y-5">
                        <SegmentedNumberInput
                          id="verify-reg-number"
                          mode="ubrn"
                          label={tabKey === 'birth' ? t('brnLabel') : t('drnLabel')}
                          hint={t('regNumberHint')}
                          value={regNumber}
                          onChange={(next) => {
                            setRegNumber(next);
                            if (fieldErrors.reg) {
                              setFieldErrors((p) => ({ ...p, reg: undefined }));
                            }
                          }}
                          error={fieldErrors.reg}
                          required
                        />

                        <AccessibleDateInput
                          id="verify-date"
                          name="verifyDate"
                          label={tabKey === 'birth' ? t('dobLabel') : t('dodLabel')}
                          value={dateIso}
                          onChange={(next) => {
                            setDateIso(next);
                            if (fieldErrors.date) {
                              setFieldErrors((p) => ({ ...p, date: undefined }));
                            }
                          }}
                          error={fieldErrors.date}
                          required
                        />

                        <AccessibleChallenge
                          id="verify-challenge"
                          challengeIndex={challengeIndex}
                          onRefresh={() => {
                            setChallengeIndex((idx) => (idx + 1) % ACCESSIBLE_CHALLENGES.length);
                            setChallengeAnswer('');
                            setFieldErrors((p) => ({ ...p, challenge: undefined }));
                          }}
                          value={challengeAnswer}
                          onChange={(next) => {
                            setChallengeAnswer(next);
                            if (fieldErrors.challenge) {
                              setFieldErrors((p) => ({ ...p, challenge: undefined }));
                            }
                          }}
                          error={fieldErrors.challenge}
                        />

                        <div className="flex flex-wrap gap-3 pt-1">
                          <Button type="submit" className="flex-1">
                            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                            <span>{t('submitBtn')}</span>
                          </Button>
                          <Button type="button" variant="outline" onClick={handleClear}>
                            <RotateCcw className="h-4 w-4" aria-hidden="true" />
                            <span>{t('clearBtn')}</span>
                          </Button>
                        </div>
                      </form>
                    </TabsContent>
                  ))}
                </Tabs>
              </CardContent>
            </Card>

            {/* Demo Sample Helpers */}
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
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="secondary" onClick={() => fillDemo(true)}>
                    {t('demoFillVerified')}
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => fillDemo(false)}>
                    {t('demoFillNotFound')}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right 6 cols: Verification Result Card */}
          <div
            ref={resultRef}
            tabIndex={-1}
            aria-live="polite"
            className="space-y-6 rounded-[var(--radius-lg)] focus:shadow-none focus:outline-none lg:col-span-6"
          >
            {!result ? (
              <Card className="bg-surface border-dashed">
                <CardContent className="space-y-3 p-8">
                  <StatusChip variant="demo" />
                  <h2 className="text-text-primary font-serif text-xl font-bold">
                    {activeTab === 'birth'
                      ? t('result.verifiedHeadingBirth')
                      : t('result.verifiedHeadingDeath')}
                  </h2>
                  <p className="text-text-secondary max-w-[60ch] text-sm sm:text-base">
                    {t('demoBoxHint')}
                  </p>
                </CardContent>
              </Card>
            ) : result.status === 'notFound' ? (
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
              <Card accentTop className="border-success-border">
                <CardHeader className="border-border-subtle bg-success-bg/50 border-b">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <StatusChip variant="verified" />
                    <StatusChip variant="demo" />
                  </div>
                  <CardTitle as="h2" className="mt-2 font-serif text-xl">
                    {result.tab === 'birth'
                      ? t('result.verifiedHeadingBirth')
                      : t('result.verifiedHeadingDeath')}
                  </CardTitle>
                  <p className="text-text-secondary text-sm">{t('result.verifiedSubtitle')}</p>
                </CardHeader>

                <CardContent className="space-y-5 pt-6">
                  {/* Prominent Registration Number Strip */}
                  <div className="border-brand-tint-border bg-brand-tint rounded-[var(--radius-md)] border px-4 py-3">
                    <p className="text-brand-dark [[data-contrast=high]_&]:text-brand-primary text-xs font-bold tracking-wider uppercase">
                      {t('result.fields.regNumber')}
                    </p>
                    <p className="text-brand-dark mt-0.5 font-mono text-xl font-bold tracking-wider tabular-nums [[data-contrast=high]_&]:text-white">
                      {groupedRegNumber}
                    </p>
                  </div>

                  {/* Bilingual Certificate Details Grid */}
                  <div className="grid gap-4 text-sm sm:grid-cols-2">
                    <div>
                      <p className="text-text-muted text-xs font-semibold">
                        {t('result.fields.nameBn')}
                      </p>
                      <p className="text-text-primary mt-0.5 text-base font-bold">
                        {t(`result.${sampleKey}.nameBn`)}
                      </p>
                    </div>
                    <div>
                      <p className="text-text-muted text-xs font-semibold">
                        {t('result.fields.nameEn')}
                      </p>
                      <p className="text-text-primary mt-0.5 text-base font-bold">
                        {t(`result.${sampleKey}.nameEn`)}
                      </p>
                    </div>
                    <div>
                      <p className="text-text-muted text-xs font-semibold">
                        {result.tab === 'birth' ? t('result.fields.dob') : t('result.fields.dod')}
                      </p>
                      <p className="text-text-primary mt-0.5 font-semibold tabular-nums">
                        {parsedResultDate}
                      </p>
                    </div>
                    <div>
                      <p className="text-text-muted text-xs font-semibold">
                        {t('result.fields.gender')}
                      </p>
                      <p className="text-text-primary mt-0.5 font-semibold">
                        {t(`result.${sampleKey}.gender`)}
                      </p>
                    </div>
                    <div>
                      <p className="text-text-muted text-xs font-semibold">
                        {t('result.fields.fatherBn')}
                      </p>
                      <p className="text-text-primary mt-0.5 font-medium">
                        {t(`result.${sampleKey}.fatherBn`)}
                      </p>
                    </div>
                    <div>
                      <p className="text-text-muted text-xs font-semibold">
                        {t('result.fields.fatherEn')}
                      </p>
                      <p className="text-text-primary mt-0.5 font-medium">
                        {t(`result.${sampleKey}.fatherEn`)}
                      </p>
                    </div>
                    <div>
                      <p className="text-text-muted text-xs font-semibold">
                        {t('result.fields.motherBn')}
                      </p>
                      <p className="text-text-primary mt-0.5 font-medium">
                        {t(`result.${sampleKey}.motherBn`)}
                      </p>
                    </div>
                    <div>
                      <p className="text-text-muted text-xs font-semibold">
                        {t('result.fields.motherEn')}
                      </p>
                      <p className="text-text-primary mt-0.5 font-medium">
                        {t(`result.${sampleKey}.motherEn`)}
                      </p>
                    </div>
                    <div>
                      <p className="text-text-muted text-xs font-semibold">
                        {t('result.fields.regDate')}
                      </p>
                      <p className="text-text-primary mt-0.5 font-medium tabular-nums">
                        {formatDate(new Date(2026, 9, 20), locale)}
                      </p>
                    </div>
                    <div>
                      <p className="text-text-muted text-xs font-semibold">
                        {t('result.fields.nationality')}
                      </p>
                      <p className="text-text-primary mt-0.5 font-medium">
                        {t(`result.${sampleKey}.nationality`)}
                      </p>
                    </div>
                    <div className="sm:col-span-2">
                      <p className="text-text-muted text-xs font-semibold">
                        {result.tab === 'birth'
                          ? t('result.fields.placeBirth')
                          : t('result.fields.placeDeath')}
                      </p>
                      <p className="text-text-primary mt-0.5 font-medium">
                        {t(`result.${sampleKey}.place`)}
                      </p>
                    </div>
                    <div className="sm:col-span-2">
                      <p className="text-text-muted text-xs font-semibold">
                        {t('result.fields.office')}
                      </p>
                      <p className="text-brand-dark [[data-contrast=high]_&]:text-brand-primary mt-0.5 font-semibold">
                        {t(`result.${sampleKey}.office`)}
                      </p>
                    </div>
                  </div>

                  <div className="no-print border-border-subtle flex flex-wrap gap-3 border-t pt-4">
                    <Button variant="outline" size="sm" onClick={() => window.print()}>
                      <Printer className="h-4 w-4" aria-hidden="true" />
                      <span>{t('result.printBtn')}</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
