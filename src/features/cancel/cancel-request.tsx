'use client';

import * as React from 'react';
import Link from 'next/link';
import { AlertTriangle, CheckCircle2, FilePlus2, Printer, Sparkles } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Alert, ErrorSummary, type ErrorSummaryItem } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileUpload, type UploadedDemoFile } from '@/components/ui/file-upload';
import { Input } from '@/components/ui/input';
import { PageHeader } from '@/components/ui/page-header';
import { RadioGroup } from '@/components/ui/radio';
import { SegmentedNumberInput } from '@/components/ui/segmented-number-input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/toast';
import type { Locale } from '@/i18n/config';
import { recordDemoApplication } from '@/lib/demo-auth';
import { formatDigits, normalizeAsciiDigits } from '@/lib/format';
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
      <PageHeader
        breadcrumbs={[
          { label: tCommon('home'), href: '/' },
          {
            label: isDeathInitial ? tNav('deathService') : tNav('birthService'),
            href: isDeathInitial ? '/services/death' : '/services/birth',
          },
          { label: isDeathInitial ? t('deathPageTitle') : t('pageTitle') },
        ]}
        title={isDeathInitial ? t('deathPageTitle') : t('pageTitle')}
        lead={t('pageLead')}
      />

      <div className="bdris-container mt-8 max-w-4xl space-y-6">
        <Card accentTop>
          <CardHeader>
            <CardTitle as="h2">{t('whenAllowedTitle')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <ul className="text-text-primary space-y-2.5 text-sm sm:text-base">
              {(['rule1', 'rule2', 'rule3'] as const).map((rk) => (
                <li key={rk} className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="text-brand-primary mt-1 h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{t(rk)}</span>
                </li>
              ))}
            </ul>
            <Alert
              variant="warning"
              title={t('officeWarningTitle')}
              description={t('officeWarningBody')}
            />
          </CardContent>
        </Card>

        {errorItems.length > 0 ? <ErrorSummary items={errorItems} /> : null}

        {submittedId ? (
          <Card accentTop className="print-sheet">
            <CardContent className="space-y-4 p-6">
              <Alert
                variant="success"
                title={t('submittedTitle')}
                description={t('submittedBody', { id: formatDigits(submittedId, locale) })}
              />
              <div className="no-print flex flex-wrap gap-3">
                <Button variant="secondary" onClick={() => window.print()}>
                  <Printer className="h-4 w-4" aria-hidden="true" />
                  <span>{tCommon('save')} / A4</span>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/dashboard">{tNav('track')}</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="text-warning h-5 w-5" aria-hidden="true" />
                <CardTitle as="h2">{t('formTitle')}</CardTitle>
              </div>
              <Button size="sm" variant="secondary" onClick={handleFillDemo}>
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>{t('fillDemoBtn')}</span>
              </Button>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} noValidate className="space-y-6">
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

                <div className="grid gap-5 md:grid-cols-3">
                  <Input
                    id="cancel-name-bn"
                    label={t('applicantNameBn')}
                    value={applicantNameBn}
                    error={errors['cancel-name-bn']}
                    required
                    onChange={(e) => setApplicantNameBn(e.target.value)}
                  />
                  <Input
                    id="cancel-nid"
                    label={t('applicantNid')}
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
                  <Button type="submit" variant="primary">
                    {t('submitBtn')}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
