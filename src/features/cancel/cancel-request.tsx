'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  FilePlus2,
  Hash,
  Phone,
  Printer,
  ShieldAlert,
  Sparkles,
  User,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Alert, ErrorSummary, type ErrorSummaryItem } from '@/components/ui/alert';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { FileUpload, type UploadedDemoFile } from '@/components/ui/file-upload';
import { Input } from '@/components/ui/input';
import { RadioGroup } from '@/components/ui/radio';
import { SegmentedNumberInput } from '@/components/ui/segmented-number-input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/toast';
import type { Locale } from '@/i18n/config';
import { recordDemoApplication } from '@/lib/demo-auth';
import { formatDigits, formatNumber, normalizeAsciiDigits } from '@/lib/format';
import { isBanglaScriptOnly, isValidBdMobile, isValidBrn17, isValidNid } from '@/lib/validation';

export interface CancelRequestFlowProps {
  initialRecordType?: 'birth' | 'death';
}

export function CancelRequestFlow({ initialRecordType = 'birth' }: CancelRequestFlowProps) {
  const locale = useLocale() as Locale;
  const t = useTranslations('cancelPage');
  const tCommon = useTranslations('common');
  const tNav = useTranslations('nav');
  const tVal = useTranslations('wizard.validation');
  const { toast } = useToast();

  const [recordType, setRecordType] = React.useState<'birth' | 'death'>(initialRecordType);
  const [targetNumber, setTargetNumber] = React.useState('');
  const [validNumber, setValidNumber] = React.useState('');
  const [reason, setReason] = React.useState('duplicate');
  const [explanation, setExplanation] = React.useState('');
  const [applicantNameBn, setApplicantNameBn] = React.useState('');
  const [applicantNid, setApplicantNid] = React.useState('');
  const [applicantMobile, setApplicantMobile] = React.useState('');
  const [files, setFiles] = React.useState<UploadedDemoFile[]>([]);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [submittedId, setSubmittedId] = React.useState<string | null>(null);

  const handleFillDemo = () => {
    const isDeath = recordType === 'death';
    setTargetNumber(isDeath ? '20262691088499992' : '20012691043209992');
    setValidNumber(isDeath ? '20262691088412031' : '20012691043201181');
    setReason('duplicate');
    setExplanation(
      isDeath
        ? locale === 'bn'
          ? 'ভুলক্রমে মৃত ব্যক্তির নামে দুইটি ১৭ ডিজিটের মৃত্যু নিবন্ধন রেকর্ড তৈরি হয়েছে; মূল সনদটি বহাল রেখে দ্বৈত সনদটি বাতিলের আবেদন।'
          : 'Two 17-digit death registrations were inadvertently recorded for the same deceased person; requesting cancellation of the duplicate while keeping the original record.'
        : locale === 'bn'
          ? 'ভুলক্রমে একই ব্যক্তির নামে পূর্বে একটি এবং পরে আরেকটি ১৭ ডিজিটের জন্ম নিবন্ধন তৈরি হয়েছে; পুরোনো সনদটি বহাল রেখে নতুনটি বাতিলের আবেদন।'
          : 'Two 17-digit birth registrations were inadvertently created for the same person; requesting cancellation of the duplicate while keeping the original valid record.',
    );
    setApplicantNameBn('মোঃ তানভীর রহমান');
    setApplicantNid('1991269104');
    setApplicantMobile('01712345678');
    setFiles([
      {
        id: 'demo-dup-proof',
        name: 'demo-duplicate-certificates-proof.pdf',
        sizeBytes: 420_000,
        type: 'PDF',
        progress: 100,
      },
    ]);
    setErrors({});
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!isValidBrn17(targetNumber)) next['cancel-target'] = tVal('brnInvalid');
    if (validNumber && !isValidBrn17(validNumber)) next['cancel-valid'] = tVal('brnInvalid');
    if (explanation.trim().length < 10) next['cancel-explanation'] = t('errExplanation');
    if (applicantNameBn.trim().length < 2) {
      next['cancel-name-bn'] = tVal('nameBnRequired');
    } else if (!isBanglaScriptOnly(applicantNameBn)) {
      next['cancel-name-bn'] = tVal('nameBnScript');
    }
    if (!isValidNid(applicantNid)) next['cancel-nid'] = tVal('nidInvalid');
    if (!isValidBdMobile(applicantMobile)) next['cancel-mobile'] = tVal('mobileInvalid');
    if (files.length === 0) next['cancel-files'] = tVal('documentsRequired');

    if (Object.keys(next).length > 0) {
      setErrors(next);
      return;
    }

    setErrors({});
    const refId = 'BDRIS-2026-CN-50112';
    setSubmittedId(refId);
    recordDemoApplication({
      id: refId,
      kind: 'cancel',
      applicantNameBn,
      applicantNameEn: applicantNameBn,
      submittedDateIso: new Date().toISOString().slice(0, 10),
      dobIso: '2001-05-14',
      officeBn: 'ঢাকা উত্তর সিটি কর্পোরেশন, অঞ্চল-২',
      officeEn: 'Dhaka North City Corporation, Zone-2',
      status: 'inReview',
      feeBdt: 0,
      feePaid: true,
    });
    toast({ variant: 'success', title: t('submittedTitle') });
  };

  const errorItems: ErrorSummaryItem[] = Object.entries(errors).map(([fieldId, message]) => ({
    fieldId,
    message,
  }));

  const isDeathInitial = initialRecordType === 'death';

  return (
    <div className="pb-16">
      {/* Breadcrumb Bar */}
      <div className="no-print border-border-subtle bg-surface border-b">
        <div className="bdris-container">
          <Breadcrumb
            items={[
              { label: tCommon('home'), href: '/' },
              {
                label: isDeathInitial ? tNav('deathService') : tNav('birthService'),
                href: isDeathInitial ? '/services/death' : '/services/birth',
              },
              { label: isDeathInitial ? t('deathPageTitle') : t('pageTitle') },
            ]}
          />
        </div>
      </div>

      {/* Sovereign Deep-Emerald Cancellation Header */}
      <section className="no-print nakshi-pattern-dark bg-brand-dark border-b-[3px] border-[#B8892B]/65 text-white [html[data-contrast=high]_&]:border-white">
        <div className="bdris-container pt-7 pb-14 md:pt-9 md:pb-16">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl space-y-2.5">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-white/95">
                <span aria-hidden="true" className="bg-accent-red h-2 w-2 shrink-0 rounded-full" />
                <span>{tCommon('conceptNote')}</span>
              </div>
              <h1 className="heading-display text-white">
                {isDeathInitial ? t('deathPageTitle') : t('pageTitle')}
              </h1>
              <p className="max-w-[62ch] text-sm leading-relaxed text-white/88 sm:text-base">
                {t('pageLead')}
              </p>
            </div>
            {!submittedId ? (
              <button
                type="button"
                onClick={handleFillDemo}
                className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-2 self-start rounded-full border border-[#E5C77B]/50 bg-white/10 px-4 py-1.5 text-xs font-bold text-[#F3DFA2] transition-colors hover:bg-white/20 hover:text-white lg:self-end"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('fillDemoBtn')}</span>
              </button>
            ) : null}
          </div>
        </div>
      </section>

      {/* Overlapping Balanced 12-Col Workspace: Request Form (7 cols) + Statutory Rules (5 cols) */}
      <div className="bdris-container relative z-10 -mt-9 space-y-6">
        {errorItems.length > 0 ? <ErrorSummary items={errorItems} /> : null}

        <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-7">
          {/* Left 7 Cols: Cancellation Application Form */}
          <div className="min-w-0 lg:col-span-7">
            {submittedId ? (
              <div className="print-sheet border-success-border bg-surface rounded-[18px] border-2 p-6 shadow-[0_14px_38px_-10px_rgba(0,88,68,0.16)]">
                <Alert
                  variant="success"
                  title={t('submittedTitle')}
                  description={t('submittedBody', { id: formatDigits(submittedId, locale) })}
                />
                <div className="no-print mt-5 flex flex-wrap gap-3">
                  <Button variant="secondary" onClick={() => window.print()}>
                    <Printer className="h-4 w-4" aria-hidden="true" />
                    <span>{tCommon('save')} / A4</span>
                  </Button>
                  <Button asChild variant="outline">
                    <Link href="/dashboard">{tNav('track')}</Link>
                  </Button>
                </div>
              </div>
            ) : (
              <div className="border-brand-tint-border/90 bg-surface overflow-hidden rounded-[18px] border shadow-[0_12px_36px_-10px_rgba(0,63,50,0.14)] [html[data-contrast=high]_&]:border-white">
                <div
                  aria-hidden="true"
                  className="h-1 w-full bg-gradient-to-r from-[#005844] via-[#B8892B] to-[#C82035]"
                />
                <div className="min-w-0 p-4 sm:p-6">
                  <div className="border-border-subtle mb-4 flex items-center gap-3 border-b pb-3.5 sm:mb-5 sm:pb-4">
                    <span className="bg-warning-bg text-warning flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px]">
                      <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h2 className="text-text-primary min-w-0 font-serif text-lg font-bold break-words sm:text-xl">
                      {t('formTitle')}
                    </h2>
                  </div>

                  <form onSubmit={handleSubmit} noValidate className="min-w-0 space-y-5">
                    <RadioGroup
                      variant="cards"
                      legend={t('recordTypeLabel')}
                      value={recordType}
                      onValueChange={(v) => setRecordType(v as 'birth' | 'death')}
                      options={[
                        { value: 'birth', label: t('typeBirth') },
                        { value: 'death', label: t('typeDeath') },
                      ]}
                    />

                    <SegmentedNumberInput
                      id="cancel-target"
                      mode="ubrn"
                      label={t('numberLabel')}
                      value={targetNumber}
                      error={errors['cancel-target']}
                      required
                      onChange={setTargetNumber}
                    />

                    <SegmentedNumberInput
                      id="cancel-valid"
                      mode="ubrn"
                      label={t('validNumberLabel')}
                      value={validNumber}
                      error={errors['cancel-valid']}
                      onChange={setValidNumber}
                    />

                    <Select
                      id="cancel-reason"
                      label={t('reasonLabel')}
                      value={reason}
                      required
                      options={[
                        { value: 'duplicate', label: t('reasons.duplicate') },
                        { value: 'clerical', label: t('reasons.clerical') },
                        { value: 'court', label: t('reasons.court') },
                        { value: 'wrongRecord', label: t('reasons.wrongRecord') },
                      ]}
                      onValueChange={setReason}
                    />

                    <Textarea
                      id="cancel-explanation"
                      label={t('explanationLabel')}
                      placeholder={t('explanationPh')}
                      value={explanation}
                      error={errors['cancel-explanation']}
                      required
                      maxLength={350}
                      showCount
                      onChange={(e) => setExplanation(e.target.value)}
                    />

                    <div className="grid gap-4 sm:grid-cols-2">
                      <Input
                        id="cancel-name-bn"
                        label={t('applicantNameBn')}
                        startAddon={<User className="h-4 w-4" aria-hidden="true" />}
                        value={applicantNameBn}
                        error={errors['cancel-name-bn']}
                        required
                        containerClassName="sm:col-span-2"
                        onChange={(e) => setApplicantNameBn(e.target.value)}
                      />
                      <Input
                        id="cancel-nid"
                        label={t('applicantNid')}
                        startAddon={<Hash className="h-4 w-4" aria-hidden="true" />}
                        inputMode="numeric"
                        value={formatDigits(applicantNid, locale)}
                        error={errors['cancel-nid']}
                        required
                        className="font-mono tabular-nums"
                        onChange={(e) =>
                          setApplicantNid(
                            normalizeAsciiDigits(e.target.value).replace(/\D/g, '').slice(0, 17),
                          )
                        }
                      />
                      <Input
                        id="cancel-mobile"
                        label={t('applicantMobile')}
                        startAddon={<Phone className="h-4 w-4" aria-hidden="true" />}
                        inputMode="numeric"
                        value={formatDigits(applicantMobile, locale)}
                        error={errors['cancel-mobile']}
                        required
                        className="font-mono tabular-nums"
                        onChange={(e) =>
                          setApplicantMobile(
                            normalizeAsciiDigits(e.target.value).replace(/\D/g, '').slice(0, 11),
                          )
                        }
                      />
                    </div>

                    <div className="space-y-3">
                      <FileUpload
                        id="cancel-files"
                        label={t('proofUploadLabel')}
                        files={files}
                        error={errors['cancel-files']}
                        onFilesChange={setFiles}
                      />
                      <Button
                        size="sm"
                        variant="secondary"
                        className="h-auto min-h-[40px] max-w-full whitespace-normal py-2 text-left"
                        onClick={() =>
                          setFiles((prev) => [
                            ...prev,
                            {
                              id: `dup-${Date.now()}`,
                              name: 'demo-duplicate-certificates-proof.pdf',
                              sizeBytes: 380_000,
                              type: 'PDF',
                              progress: 100,
                            },
                          ])
                        }
                      >
                        <FilePlus2 className="h-4 w-4" aria-hidden="true" />
                        <span>{t('addDemoProofBtn')}</span>
                      </Button>
                    </div>

                    <div className="border-border-subtle border-t pt-4">
                      <Button
                        type="submit"
                        variant="primary"
                        className="min-h-[52px] w-full rounded-[12px] text-base sm:w-auto sm:px-8"
                      >
                        {t('submitBtn')}
                      </Button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>

          {/* Right 5 Cols (Sticky): Statutory Eligibility & Office Advisory Dossier */}
          <aside className="no-print min-w-0 space-y-4 lg:sticky lg:top-20 lg:col-span-5">
            <div className="border-brand-tint-border/90 bg-surface overflow-hidden rounded-[18px] border shadow-[0_12px_36px_-10px_rgba(0,63,50,0.12)] [html[data-contrast=high]_&]:border-white">
              <div className="nakshi-pattern-dark bg-brand-dark px-4 py-3.5 text-white sm:px-5 sm:py-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-[#E5C77B]/45 bg-white/10 text-[#E5C77B]">
                    <ShieldAlert className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h2 className="min-w-0 font-serif text-base font-bold break-words text-white sm:text-lg">
                    {t('whenAllowedTitle')}
                  </h2>
                </div>
              </div>

              <div className="space-y-4 p-4 sm:p-5">
                <ol className="space-y-2.5 text-sm">
                  {(['rule1', 'rule2', 'rule3'] as const).map((rk, idx) => (
                    <li
                      key={rk}
                      className="flex items-start gap-3 rounded-[12px] border border-[#DCEAE4] bg-[#F6FAF8] p-3 text-text-primary [html[data-contrast=high]_&]:border-white/30 [html[data-contrast=high]_&]:bg-[#101916]"
                    >
                      <span className="border-brand-tint-border bg-surface text-brand-primary flex h-6 w-6 shrink-0 items-center justify-center rounded-full border font-mono text-xs font-bold tabular-nums">
                        {formatNumber(idx + 1, locale)}
                      </span>
                      <span className="leading-relaxed">{t(rk)}</span>
                    </li>
                  ))}
                </ol>

                <Alert
                  variant="warning"
                  title={t('officeWarningTitle')}
                  description={t('officeWarningBody')}
                />
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
