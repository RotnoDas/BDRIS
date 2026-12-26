'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { CheckCircle2, CreditCard, LayoutDashboard, Printer, Search, Sparkles } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { ACCESSIBLE_CHALLENGES, AccessibleChallenge } from '@/components/ui/accessible-challenge';
import { AccessibleDateInput, parseIsoDate } from '@/components/ui/accessible-date-input';
import { Alert, ErrorSummary, type ErrorSummaryItem } from '@/components/ui/alert';
import { BarcodePlaceholder } from '@/components/ui/barcode-placeholder';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { SegmentedNumberInput } from '@/components/ui/segmented-number-input';
import { Select } from '@/components/ui/select';
import { StatusChip } from '@/components/ui/status-chip';
import { useToast } from '@/components/ui/toast';
import type { Locale } from '@/i18n/config';
import { recordDemoApplication } from '@/lib/demo-auth';
import { setPayHandoff } from '@/lib/ephemeral-handoff';
import { formatDate, formatDigits } from '@/lib/format';
import { isValidBrn17 } from '@/lib/validation';

export interface ReprintFlowProps {
  recordType: 'birth' | 'death';
}

export function ReprintFlow({ recordType }: ReprintFlowProps) {
  const locale = useLocale() as Locale;
  const t = useTranslations('reprint');
  const tCommon = useTranslations('common');
  const tNav = useTranslations('nav');
  const tVerify = useTranslations('verify.result');
  const tChallenge = useTranslations('components.challenge');
  const { toast } = useToast();

  const [challengeIdx, setChallengeIdx] = React.useState(0);
  const [challengeAnswer, setChallengeAnswer] = React.useState('');
  const [regNumber, setRegNumber] = React.useState('');
  const [dateIso, setDateIso] = React.useState('');
  const [reason, setReason] = React.useState('bilingual');
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [resultState, setResultState] = React.useState<'idle' | 'preview' | 'notFound'>('idle');
  const [requestId, setRequestId] = React.useState<string | null>(null);

  const isBirth = recordType === 'birth';
  const pageTitle = isBirth ? t('birthTitle') : t('deathTitle');
  const pageLead = isBirth ? t('birthLead') : t('deathLead');

  const sampleNumber = isBirth ? '20012691043201181' : '19482691043200911';
  const sampleDate = isBirth ? '2001-05-14' : '2026-11-20';

  const handleFillDemo = () => {
    const spec = ACCESSIBLE_CHALLENGES[challengeIdx % ACCESSIBLE_CHALLENGES.length]!;
    setRegNumber(sampleNumber);
    setDateIso(sampleDate);
    setReason('bilingual');
    setChallengeAnswer(String(spec.answer));
    setErrors({});
  };

  const handlePreview = (e: React.FormEvent) => {
    e.preventDefault();
    const spec = ACCESSIBLE_CHALLENGES[challengeIdx % ACCESSIBLE_CHALLENGES.length]!;
    const nextErrors: Record<string, string> = {};
    if (!isValidBrn17(regNumber)) nextErrors['reprint-number'] = t('errorNumber');
    if (!parseIsoDate(dateIso)) nextErrors['reprint-date'] = t('errorDate');
    if (!reason) nextErrors['reprint-reason'] = t('errorReason');
    if (!challengeAnswer.trim()) {
      nextErrors['reprint-challenge'] = tChallenge('errorRequired');
    } else if (Number(challengeAnswer.trim()) !== spec.answer) {
      nextErrors['reprint-challenge'] = tChallenge('errorMismatch');
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setResultState('idle');
      return;
    }

    setErrors({});
    setRequestId(null);
    if (regNumber.endsWith('1')) {
      setResultState('preview');
    } else {
      setResultState('notFound');
    }
  };

  const handleConfirmRequest = () => {
    const generated = isBirth ? 'BDRIS-2026-RP-40191' : 'BDRIS-2026-RP-40291';
    setRequestId(generated);
    recordDemoApplication({
      id: generated,
      kind: 'reprint',
      applicantNameBn: isBirth ? tVerify('sampleBirth.nameBn') : tVerify('sampleDeath.nameBn'),
      applicantNameEn: isBirth ? tVerify('sampleBirth.nameEn') : tVerify('sampleDeath.nameEn'),
      submittedDateIso: new Date().toISOString().slice(0, 10),
      dobIso: dateIso || sampleDate,
      officeBn: isBirth ? tVerify('sampleBirth.office') : tVerify('sampleDeath.office'),
      officeEn: isBirth ? tVerify('sampleBirth.office') : tVerify('sampleDeath.office'),
      status: 'pending',
      feeBdt: 50,
      feePaid: false,
    });
    toast({ variant: 'success', title: t('confirmedTitle') });
  };

  const errorItems: ErrorSummaryItem[] = Object.entries(errors).map(([fieldId, message]) => ({
    fieldId,
    message,
  }));

  const parsedDate = parseIsoDate(dateIso);
  const formattedDate = parsedDate ? formatDate(parsedDate, locale) : formatDigits(dateIso, locale);

  return (
    <div className="pb-16">
      <PageHeader
        breadcrumbs={[
          { label: tCommon('home'), href: '/' },
          {
            label: isBirth ? tNav('birthService') : tNav('deathService'),
            href: isBirth ? '/services/birth' : '/services/death',
          },
          { label: pageTitle },
        ]}
        title={pageTitle}
        lead={pageLead}
      />

      <div className="bdris-container mt-8 max-w-4xl space-y-6">
        {errorItems.length > 0 ? <ErrorSummary items={errorItems} /> : null}

        <Card className="no-print">
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
            <CardTitle as="h2">{t('lookupCardTitle')}</CardTitle>
            <Button size="sm" variant="secondary" onClick={handleFillDemo}>
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>{t('fillDemoBtn')}</span>
            </Button>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePreview} noValidate className="space-y-5">
              <SegmentedNumberInput
                id="reprint-number"
                mode="ubrn"
                label={isBirth ? t('brnLabel') : t('drnLabel')}
                value={regNumber}
                error={errors['reprint-number']}
                required
                onChange={(v) => {
                  setRegNumber(v);
                  setErrors((p) => {
                    const next = { ...p };
                    delete next['reprint-number'];
                    return next;
                  });
                }}
              />

              <div className="grid gap-5 md:grid-cols-2">
                <AccessibleDateInput
                  id="reprint-date"
                  label={isBirth ? t('dobLabel') : t('dodLabel')}
                  value={dateIso}
                  error={errors['reprint-date']}
                  required
                  onChange={(v) => {
                    setDateIso(v);
                    setErrors((p) => {
                      const next = { ...p };
                      delete next['reprint-date'];
                      return next;
                    });
                  }}
                />
                <Select
                  id="reprint-reason"
                  label={t('reasonLabel')}
                  value={reason}
                  error={errors['reprint-reason']}
                  required
                  options={[
                    { value: 'lost', label: t('reasons.lost') },
                    { value: 'damaged', label: t('reasons.damaged') },
                    { value: 'bilingual', label: t('reasons.bilingual') },
                    { value: 'correctionCopy', label: t('reasons.correctionCopy') },
                  ]}
                  onValueChange={setReason}
                />
              </div>

              <AccessibleChallenge
                id="reprint-challenge"
                challengeIndex={challengeIdx}
                onRefresh={() => {
                  setChallengeIdx((c) => (c + 1) % ACCESSIBLE_CHALLENGES.length);
                  setChallengeAnswer('');
                }}
                value={challengeAnswer}
                onChange={(v) => {
                  setChallengeAnswer(v);
                  setErrors((p) => {
                    const next = { ...p };
                    delete next['reprint-challenge'];
                    return next;
                  });
                }}
                error={errors['reprint-challenge']}
              />

              <div className="pt-1">
                <Button type="submit" variant="primary">
                  <Search className="h-4 w-4" aria-hidden="true" />
                  <span>{t('previewBtn')}</span>
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {resultState === 'notFound' ? (
          <Alert variant="warning" title={t('notFoundTitle')} description={t('notFoundBody')} />
        ) : null}

        {resultState === 'preview' ? (
          <div className="space-y-6">
            {requestId ? (
              <Alert
                variant="success"
                title={t('confirmedTitle')}
                description={t('confirmedBody', { id: formatDigits(requestId, locale) })}
              />
            ) : null}

            <Card accentTop className="print-sheet">
              <CardHeader className="border-border-subtle bg-brand-tint/40 border-b">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <StatusChip variant="verified" />
                  <StatusChip variant="demo" label={t('previewBadge')} />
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
                    {t('previewTitle')}
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-6 pt-6">
                <div className="grid gap-5 md:grid-cols-12">
                  <div className="border-border-subtle bg-canvas grid gap-4 rounded-[var(--radius-md)] border p-5 text-sm sm:grid-cols-2 md:col-span-7">
                    <div className="sm:col-span-2">
                      <p className="text-text-secondary text-xs font-semibold">{t('fieldNumber')}</p>
                      <p className="text-brand-primary font-mono text-lg font-bold break-all tabular-nums [html[data-contrast=high]_&]:text-white">
                        {formatDigits(regNumber, locale)}
                      </p>
                    </div>
                    <div>
                      <p className="text-text-muted text-xs font-semibold">{t('fieldNameBn')}</p>
                      <p className="text-text-primary font-bold">
                        {isBirth ? tVerify('sampleBirth.nameBn') : tVerify('sampleDeath.nameBn')}
                      </p>
                    </div>
                    <div>
                      <p className="text-text-muted text-xs font-semibold">{t('fieldNameEn')}</p>
                      <p className="text-text-primary font-bold">
                        {isBirth ? tVerify('sampleBirth.nameEn') : tVerify('sampleDeath.nameEn')}
                      </p>
                    </div>
                    <div>
                      <p className="text-text-muted text-xs font-semibold">{t('fieldDate')}</p>
                      <p className="text-text-primary font-medium">{formattedDate}</p>
                    </div>
                    <div>
                      <p className="text-text-muted text-xs font-semibold">{t('fieldFather')}</p>
                      <p className="text-text-primary font-medium">
                        {isBirth
                          ? locale === 'bn'
                            ? tVerify('sampleBirth.fatherBn')
                            : tVerify('sampleBirth.fatherEn')
                          : locale === 'bn'
                            ? tVerify('sampleDeath.fatherBn')
                            : tVerify('sampleDeath.fatherEn')}
                      </p>
                    </div>
                    <div>
                      <p className="text-text-muted text-xs font-semibold">{t('fieldMother')}</p>
                      <p className="text-text-primary font-medium">
                        {isBirth
                          ? locale === 'bn'
                            ? tVerify('sampleBirth.motherBn')
                            : tVerify('sampleBirth.motherEn')
                          : locale === 'bn'
                            ? tVerify('sampleDeath.motherBn')
                            : tVerify('sampleDeath.motherEn')}
                      </p>
                    </div>
                    <div className="sm:col-span-2">
                      <p className="text-text-muted text-xs font-semibold">{t('fieldOffice')}</p>
                      <p className="text-text-primary font-medium">
                        {isBirth ? tVerify('sampleBirth.office') : tVerify('sampleDeath.office')}
                      </p>
                    </div>
                  </div>
                  <div className="min-w-0 md:col-span-5">
                    <BarcodePlaceholder code={requestId ?? `REPRINT-${regNumber.slice(-6)}`} />
                  </div>
                </div>

                <p className="border-brand-tint-border bg-brand-tint/60 text-text-primary rounded-[var(--radius-sm)] border px-4 py-3 text-sm font-medium">
                  {t('feeNotice')}
                </p>

                <div className="no-print border-border-subtle flex flex-wrap gap-3 border-t pt-4">
                  {!requestId ? (
                    <Button variant="primary" onClick={handleConfirmRequest}>
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      <span>{t('confirmRequestBtn')}</span>
                    </Button>
                  ) : (
                    <>
                      <Button asChild variant="primary">
                        <Link
                          href="/pay"
                          onClick={() =>
                            setPayHandoff({
                              appId: requestId,
                              fee: 50,
                              kind: recordType,
                              mission: false,
                            })
                          }
                        >
                          <CreditCard className="h-4 w-4" aria-hidden="true" />
                          <span>{t('payFeeBtn')}</span>
                        </Link>
                      </Button>
                      <Button asChild variant="outline">
                        <Link href="/dashboard">
                          <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                          <span>{t('dashboardBtn')}</span>
                        </Link>
                      </Button>
                    </>
                  )}
                  <Button variant="secondary" onClick={() => window.print()}>
                    <Printer className="h-4 w-4" aria-hidden="true" />
                    <span>{t('printPreviewBtn')}</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : null}
      </div>
    </div>
  );
}
