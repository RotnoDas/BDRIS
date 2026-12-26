'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  CheckCircle2,
  CreditCard,
  LayoutDashboard,
  Printer,
  Search,
  Sparkles,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { ACCESSIBLE_CHALLENGES, AccessibleChallenge } from '@/components/ui/accessible-challenge';
import { AccessibleDateInput, parseIsoDate } from '@/components/ui/accessible-date-input';
import { Alert, ErrorSummary, type ErrorSummaryItem } from '@/components/ui/alert';
import { BarcodePlaceholder } from '@/components/ui/barcode-placeholder';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { SegmentedNumberInput } from '@/components/ui/segmented-number-input';
import { Select } from '@/components/ui/select';
import { FormalMount } from '@/components/ui/sovereign-motion';
import { StatusChip } from '@/components/ui/status-chip';
import { useToast } from '@/components/ui/toast';
import type { Locale } from '@/i18n/config';
import { cn } from '@/lib/cn';
import { recordDemoApplication } from '@/lib/demo-auth';
import { setPayHandoff } from '@/lib/ephemeral-handoff';
import { formatDate, formatDigits, normalizeAsciiDigits } from '@/lib/format';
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
  const activeChallenge = ACCESSIBLE_CHALLENGES[challengeIdx % ACCESSIBLE_CHALLENGES.length]!;

  const handleFillDemo = () => {
    setRegNumber(sampleNumber);
    setDateIso(sampleDate);
    setReason('bilingual');
    setChallengeAnswer(String(activeChallenge.answer));
    setErrors({});
  };

  const handlePreview = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!isValidBrn17(regNumber)) nextErrors['reprint-number'] = t('errorNumber');
    if (!parseIsoDate(dateIso)) nextErrors['reprint-date'] = t('errorDate');
    if (!reason) nextErrors['reprint-reason'] = t('errorReason');
    if (!challengeAnswer.trim()) {
      nextErrors['reprint-challenge'] = tChallenge('errorRequired');
    } else if (Number(normalizeAsciiDigits(challengeAnswer.trim())) !== activeChallenge.answer) {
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

  const isNumReady = isValidBrn17(regNumber);
  const isDateReady = Boolean(parsedDate);
  const isChallengeReady =
    challengeAnswer.trim().length > 0 &&
    Number(normalizeAsciiDigits(challengeAnswer.trim())) === activeChallenge.answer;

  return (
    <div className="pb-16">
      {/* Breadcrumb Bar */}
      <div className="no-print border-border-subtle bg-surface border-b">
        <div className="bdris-container">
          <Breadcrumb
            items={[
              { label: tCommon('home'), href: '/' },
              {
                label: isBirth ? tNav('birthService') : tNav('deathService'),
                href: isBirth ? '/services/birth' : '/services/death',
              },
              { label: pageTitle },
            ]}
          />
        </div>
      </div>

      {/* Sovereign Deep-Emerald Reprint Header */}
      <section className="no-print nakshi-pattern-dark bg-brand-dark border-b-[3px] border-[#B8892B]/65 text-white [html[data-contrast=high]_&]:border-white">
        <div className="bdris-container pt-7 pb-14 md:pt-9 md:pb-16">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl space-y-2.5">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-white/95">
                <span aria-hidden="true" className="bg-accent-red h-2 w-2 shrink-0 rounded-full" />
                <span>{tCommon('conceptNote')}</span>
              </div>
              <h1 className="heading-display text-white">{pageTitle}</h1>
              <p className="max-w-[62ch] text-sm leading-relaxed text-white/88 sm:text-base">
                {pageLead}
              </p>
            </div>
            <button
              type="button"
              onClick={handleFillDemo}
              className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-2 self-start rounded-full border border-[#E5C77B]/50 bg-white/10 px-4 py-1.5 text-xs font-bold text-[#F3DFA2] transition-colors hover:bg-white/20 hover:text-white lg:self-end"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('fillDemoBtn')}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Overlapping Balanced 12-Col Reprint Workspace */}
      <div className="bdris-container relative z-10 -mt-9 space-y-6">
        {errorItems.length > 0 ? <ErrorSummary items={errorItems} /> : null}

        <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-7">
          {/* Left 6 Cols: Reprint Lookup Form */}
          <div className="no-print lg:col-span-6">
            <div className="border-brand-tint-border/90 bg-surface overflow-hidden rounded-[18px] border shadow-[0_12px_36px_-10px_rgba(0,63,50,0.14)] [html[data-contrast=high]_&]:border-white">
              <div
                aria-hidden="true"
                className="h-1 w-full bg-gradient-to-r from-[#005844] via-[#087A60] to-[#B8892B]"
              />
              <div className="p-5 sm:p-6">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="bg-brand-tint text-brand-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px]">
                      <Printer className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h2 className="text-text-primary font-serif text-lg font-bold sm:text-xl">
                      {t('lookupCardTitle')}
                    </h2>
                  </div>
                </div>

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

                  <div className="grid gap-4 sm:grid-cols-2">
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

                  <Button
                    type="submit"
                    variant="primary"
                    className="min-h-[52px] w-full rounded-[12px] text-base"
                  >
                    <Search className="h-4.5 w-4.5" aria-hidden="true" />
                    <span>{t('previewBtn')}</span>
                  </Button>
                </form>
              </div>
            </div>
          </div>

          {/* Right 6 Cols: Live Reprint Blueprint / Sovereign Preview Dossier */}
          <div aria-live="polite" className="space-y-5 lg:col-span-6">
            {resultState === 'notFound' ? (
              <FormalMount variant="fade-up" triggerKey="reprint-nf">
                <div className="border-error/60 bg-surface rounded-[18px] border p-6 shadow-[0_12px_36px_-10px_rgba(180,35,24,0.1)]">
                  <Alert
                    variant="warning"
                    title={t('notFoundTitle')}
                    description={t('notFoundBody')}
                  />
                </div>
              </FormalMount>
            ) : resultState === 'preview' ? (
              <FormalMount variant="fade-up" triggerKey="reprint-preview" className="space-y-5">
                {requestId ? (
                  <Alert
                    variant="success"
                    title={t('confirmedTitle')}
                    description={t('confirmedBody', { id: formatDigits(requestId, locale) })}
                  />
                ) : null}

                <div className="print-sheet border-brand-tint-border bg-surface overflow-hidden rounded-[18px] border-2 shadow-[0_14px_38px_-10px_rgba(0,88,68,0.18)] [html[data-contrast=high]_&]:border-white">
                  <div className="nakshi-pattern-dark bg-brand-dark border-b-[3px] border-[#E5BE68]/75 px-5 py-4 text-white sm:px-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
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
                        <h2 className="font-serif text-lg font-bold text-white sm:text-xl">
                          {t('previewTitle')}
                        </h2>
                      </div>
                      <StatusChip variant="verified" />
                    </div>
                  </div>

                  <div className="space-y-5 p-5 sm:p-6">
                    <div className="border-brand-tint-border bg-[#EDF7F2] rounded-[12px] border px-4 py-3 [html[data-contrast=high]_&]:bg-[#101916]">
                      <p className="text-brand-primary text-xs font-bold tracking-wider uppercase [html[data-contrast=high]_&]:text-white">
                        {t('fieldNumber')}
                      </p>
                      <p className="text-brand-dark mt-0.5 font-mono text-lg font-bold break-all tabular-nums [html[data-contrast=high]_&]:text-white">
                        {formatDigits(regNumber, locale)}
                      </p>
                    </div>

                    <div className="grid gap-3 text-sm sm:grid-cols-2">
                      {[
                        {
                          label: t('fieldNameBn'),
                          val: isBirth
                            ? tVerify('sampleBirth.nameBn')
                            : tVerify('sampleDeath.nameBn'),
                          bold: true,
                        },
                        {
                          label: t('fieldNameEn'),
                          val: isBirth
                            ? tVerify('sampleBirth.nameEn')
                            : tVerify('sampleDeath.nameEn'),
                          bold: true,
                        },
                        { label: t('fieldDate'), val: formattedDate },
                        {
                          label: t('fieldFather'),
                          val: isBirth
                            ? locale === 'bn'
                              ? tVerify('sampleBirth.fatherBn')
                              : tVerify('sampleBirth.fatherEn')
                            : locale === 'bn'
                              ? tVerify('sampleDeath.fatherBn')
                              : tVerify('sampleDeath.fatherEn'),
                        },
                        {
                          label: t('fieldMother'),
                          val: isBirth
                            ? locale === 'bn'
                              ? tVerify('sampleBirth.motherBn')
                              : tVerify('sampleBirth.motherEn')
                            : locale === 'bn'
                              ? tVerify('sampleDeath.motherBn')
                              : tVerify('sampleDeath.motherEn'),
                        },
                        {
                          label: t('fieldOffice'),
                          val: isBirth
                            ? tVerify('sampleBirth.office')
                            : tVerify('sampleDeath.office'),
                        },
                      ].map((row) => (
                        <div
                          key={row.label}
                          className="rounded-[10px] border border-[#E2EEE9] bg-[#F7FBF9] px-3 py-2 [html[data-contrast=high]_&]:border-white/25 [html[data-contrast=high]_&]:bg-[#101916]"
                        >
                          <p className="text-text-secondary text-[11.5px] font-semibold">
                            {row.label}
                          </p>
                          <p
                            className={cn(
                              'text-text-primary mt-0.5',
                              row.bold ? 'font-bold' : 'font-medium',
                            )}
                          >
                            {row.val}
                          </p>
                        </div>
                      ))}
                    </div>

                    <BarcodePlaceholder code={requestId ?? `REPRINT-${regNumber.slice(-6)}`} />

                    <p className="border-brand-tint-border bg-brand-tint/60 text-text-primary rounded-[10px] border px-4 py-3 text-sm font-medium">
                      {t('feeNotice')}
                    </p>

                    <div className="no-print border-border-subtle flex flex-wrap gap-2.5 border-t pt-4">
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
                  </div>
                </div>
              </FormalMount>
            ) : (
              <FormalMount variant="fade-up" triggerKey="reprint-blueprint">
                <div className="border-brand-tint-border/90 bg-surface overflow-hidden rounded-[18px] border shadow-[0_12px_36px_-10px_rgba(0,63,50,0.12)] [html[data-contrast=high]_&]:border-white">
                  <div className="nakshi-pattern-dark bg-brand-dark px-5 py-5 text-white sm:px-6">
                    <div className="flex items-center gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#E5C77B]/60 bg-white p-0.5">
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
                          {t('previewTitle')}
                        </h2>
                        <p className="text-xs text-white/80">{t('previewBadge')}</p>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-4 p-5 sm:p-6">
                    <div className="space-y-2.5">
                      {[
                        { label: isBirth ? t('brnLabel') : t('drnLabel'), done: isNumReady },
                        { label: isBirth ? t('dobLabel') : t('dodLabel'), done: isDateReady },
                        { label: tChallenge('label'), done: isChallengeReady },
                      ].map((row) => (
                        <div
                          key={row.label}
                          className={cn(
                            'flex items-center gap-2.5 rounded-[12px] border px-3.5 py-3 text-sm font-semibold transition-colors',
                            row.done
                              ? 'border-success-border bg-success-bg/45 text-brand-dark [html[data-contrast=high]_&]:text-white'
                              : 'border-[#DCEAE4] bg-[#F6FAF8] text-text-secondary [html[data-contrast=high]_&]:border-white/30 [html[data-contrast=high]_&]:bg-[#101916]',
                          )}
                        >
                          <CheckCircle2
                            className={cn(
                              'h-4.5 w-4.5 shrink-0',
                              row.done ? 'text-success' : 'text-text-muted/55',
                            )}
                            aria-hidden="true"
                          />
                          <span>{row.label}</span>
                        </div>
                      ))}
                    </div>
                    <p className="border-brand-tint-border bg-brand-tint/45 text-text-primary rounded-[10px] border px-3.5 py-2.5 text-xs leading-relaxed font-medium sm:text-sm">
                      {t('feeNotice')}
                    </p>
                  </div>
                </div>
              </FormalMount>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
