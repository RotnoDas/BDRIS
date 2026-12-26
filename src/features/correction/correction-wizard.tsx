'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Copy,
  CreditCard,
  Edit3,
  FilePlus2,
  Printer,
  RotateCcw,
  Search,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { AccessibleDateInput, parseIsoDate } from '@/components/ui/accessible-date-input';
import { Alert } from '@/components/ui/alert';
import { BarcodePlaceholder } from '@/components/ui/barcode-placeholder';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { FileUpload, type UploadedDemoFile } from '@/components/ui/file-upload';
import { PrivacyReassurance } from '@/components/ui/help-tooltip';
import { Input } from '@/components/ui/input';
import { SegmentedNumberInput } from '@/components/ui/segmented-number-input';
import { Select } from '@/components/ui/select';
import { StatusChip } from '@/components/ui/status-chip';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { Timeline } from '@/components/ui/timeline';
import { useToast } from '@/components/ui/toast';
import {
  useWizard,
  WizardShell,
  type WizardFieldErrors,
  type WizardStepConfig,
} from '@/components/ui/wizard-engine';
import { setPayHandoff } from '@/lib/ephemeral-handoff';
import type { Locale } from '@/i18n/config';
import { recordDemoApplication } from '@/lib/demo-auth';
import { useIsDemoPaid } from '@/lib/demo-submissions';
import {
  formatDate,
  formatDigits,
  formatFeeBDT,
  formatNumber,
  normalizeAsciiDigits,
} from '@/lib/format';
import {
  isBanglaScriptOnly,
  isLatinScriptOnly,
  isNotFutureDate,
  isValidBdMobile,
  isValidBrn17,
} from '@/lib/validation';

export type CorrectionFieldKey =
  'nameBn' | 'nameEn' | 'date' | 'fatherBn' | 'motherBn' | 'addressBn';

interface CorrectionFormData {
  recordNumber: string;
  recordDate: string;
  recordLoaded: boolean;
  selectedFields: CorrectionFieldKey[];
  proposed: Record<CorrectionFieldKey, string>;
  reason: string;
  reasonDetail: string;
  documents: UploadedDemoFile[];
  mobile: string;
  email: string;
  otpCode: string;
  otpVerified: boolean;
}

const INITIAL_CORRECTION_DATA: CorrectionFormData = {
  recordNumber: '',
  recordDate: '',
  recordLoaded: false,
  selectedFields: [],
  proposed: {
    nameBn: '',
    nameEn: '',
    date: '',
    fatherBn: '',
    motherBn: '',
    addressBn: '',
  },
  reason: '',
  reasonDetail: '',
  documents: [],
  mobile: '',
  email: '',
  otpCode: '',
  otpVerified: false,
};

const DEMO_OTP = '123456';

export interface CorrectionWizardProps {
  recordType: 'birth' | 'death';
}

export function CorrectionWizard({ recordType }: CorrectionWizardProps) {
  const locale = useLocale() as Locale;
  const t = useTranslations('correction');
  const tWiz = useTranslations('wizard');
  const tVal = useTranslations('wizard.validation');
  const tCommon = useTranslations('common');
  const tNav = useTranslations('nav');
  const tBirth = useTranslations('birthWizard');
  const { toast } = useToast();

  const isBirth = recordType === 'birth';
  const DEMO_CORR_ID = isBirth ? 'BDRIS-2026-CR-30511' : 'BDRIS-2026-DC-30611';
  const isPaidDemo = useIsDemoPaid(DEMO_CORR_ID);
  const [otpSent, setOtpSent] = React.useState(false);
  const [otpError, setOtpError] = React.useState<string | undefined>();

  const currentRecordValues: Record<CorrectionFieldKey, string> = React.useMemo(
    () =>
      isBirth
        ? {
            nameBn: 'তানজিনা আক্তার মিথিলা',
            nameEn: 'Tanjina Akter Mithila',
            date: '2001-05-14',
            fatherBn: 'মোঃ সাইফুল ইসলাম',
            motherBn: 'রেহানা পারভীন',
            addressBn: 'মিরপুর, ঢাকা উত্তর সিটি কর্পোরেশন',
          }
        : {
            nameBn: 'আব্দুল করিম মৃধা',
            nameEn: 'Abdul Karim Mridha',
            date: '2026-11-20',
            fatherBn: 'মরহুম সামসুল হক মৃধা',
            motherBn: 'আমিনা খাতুন',
            addressBn: 'সাভার পৌরসভা, ঢাকা',
          },
    [isBirth],
  );

  const steps: WizardStepConfig<CorrectionFormData>[] = React.useMemo(
    () => [
      {
        id: 'lookup',
        shortTitle: t('steps.lookup.short'),
        title: t('steps.lookup.title'),
        description: t('steps.lookup.desc'),
        estimatedMinutes: 1,
        validate: (d) => {
          const errs: WizardFieldErrors = {};
          if (!isValidBrn17(d.recordNumber)) errs['corr-number'] = tVal('brnInvalid');
          if (!parseIsoDate(d.recordDate)) errs['corr-date'] = tVal('dateInvalid');
          else if (!isNotFutureDate(d.recordDate)) errs['corr-date'] = tVal('dateFuture');
          return errs;
        },
      },
      {
        id: 'changes',
        shortTitle: t('steps.changes.short'),
        title: t('steps.changes.title'),
        description: t('steps.changes.desc'),
        estimatedMinutes: 2,
        validate: (d) => {
          const errs: WizardFieldErrors = {};
          if (d.selectedFields.length === 0) {
            errs['corr-fields-group'] = t('fields.errNoField');
          }
          for (const key of d.selectedFields) {
            const val = d.proposed[key]?.trim() ?? '';
            const fieldId = `corr-proposed-${key}`;
            if (!val) {
              errs[fieldId] = t('fields.errProposedRequired');
              continue;
            }
            if (
              (key === 'nameBn' || key === 'fatherBn' || key === 'motherBn') &&
              !isBanglaScriptOnly(val)
            ) {
              errs[fieldId] = tVal('nameBnScript');
            }
            if (key === 'nameEn' && !isLatinScriptOnly(val)) {
              errs[fieldId] = tVal('nameEnScript');
            }
            if (key === 'date') {
              if (!parseIsoDate(val)) errs[fieldId] = tVal('dateInvalid');
              else if (!isNotFutureDate(val)) errs[fieldId] = tVal('dateFuture');
            }
          }
          if (!d.reason) errs['corr-reason'] = t('fields.errReason');
          return errs;
        },
      },
      {
        id: 'documents',
        shortTitle: t('steps.documents.short'),
        title: t('steps.documents.title'),
        description: t('steps.documents.desc'),
        estimatedMinutes: 1,
        validate: (d) => {
          const errs: WizardFieldErrors = {};
          if (d.documents.length === 0) errs['corr-documents'] = tVal('documentsRequired');
          return errs;
        },
      },
      {
        id: 'review',
        shortTitle: t('steps.review.short'),
        title: t('steps.review.title'),
        description: t('steps.review.desc'),
        estimatedMinutes: 1,
        validate: (d) => {
          const errs: WizardFieldErrors = {};
          if (!isValidBdMobile(d.mobile)) errs['corr-mobile'] = tVal('mobileInvalid');
          if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) {
            errs['corr-email'] = tVal('emailInvalid');
          }
          if (!d.otpVerified) errs['corr-otp'] = tVal('otpNotVerified');
          return errs;
        },
      },
      {
        id: 'confirmation',
        shortTitle: t('steps.confirmation.short'),
        title: t('steps.confirmation.title'),
        estimatedMinutes: 0,
      },
    ],
    [t, tVal],
  );

  const wizard = useWizard<CorrectionFormData>({
    storageKey: isBirth ? 'bdris.wizard.correction.v1' : 'bdris.wizard.deathCorrection.v1',
    initialData: INITIAL_CORRECTION_DATA,
    steps,
    onSubmitFinal: (submitted) => {
      const dobChanged = submitted.selectedFields.includes('date');
      recordDemoApplication({
        id: DEMO_CORR_ID,
        kind: 'correction',
        applicantNameBn: currentRecordValues.nameBn,
        applicantNameEn: currentRecordValues.nameEn,
        submittedDateIso: new Date().toISOString().slice(0, 10),
        dobIso: submitted.recordDate || currentRecordValues.date,
        officeBn: 'ঢাকা উত্তর সিটি কর্পোরেশন, অঞ্চল-২',
        officeEn: 'Dhaka North City Corporation, Zone-2',
        status: dobChanged ? 'escalated' : 'inReview',
        feeBdt: dobChanged ? 100 : 50,
        feePaid: false,
      });
    },
  });

  const { data, errors, updateData, clearFieldError } = wizard;
  const isDateEdited = data.selectedFields.includes('date');
  const feeBdt = isDateEdited ? 100 : 50;
  const feeDisplay = formatFeeBDT(feeBdt, locale, tCommon('free'));

  const fieldDefinitions: readonly { key: CorrectionFieldKey; label: string }[] = [
    { key: 'nameBn', label: t('fields.fieldNameBn') },
    { key: 'nameEn', label: t('fields.fieldNameEn') },
    { key: 'date', label: t('fields.fieldDate') },
    { key: 'fatherBn', label: t('fields.fieldFatherBn') },
    { key: 'motherBn', label: t('fields.fieldMotherBn') },
    { key: 'addressBn', label: t('fields.fieldAddressBn') },
  ];

  const docCategoryOptions = [
    { value: 'academic', label: t('fields.docCategories.academic') },
    { value: 'nid', label: t('fields.docCategories.nid') },
    { value: 'parentUbrn', label: t('fields.docCategories.parentUbrn') },
    { value: 'affidavit', label: t('fields.docCategories.affidavit') },
  ];

  const reasonOptions = [
    { value: 'typo', label: t('fields.reasons.typo') },
    { value: 'academic', label: t('fields.reasons.academic') },
    { value: 'nidPassport', label: t('fields.reasons.nidPassport') },
    { value: 'parentRecord', label: t('fields.reasons.parentRecord') },
  ];

  const loadSampleRecord = () => {
    updateData({
      recordNumber: isBirth ? '20012691043201181' : '19482691043200911',
      recordDate: currentRecordValues.date,
      recordLoaded: true,
    });
    wizard.setErrors({});
  };

  const fillCurrentStepDemo = () => {
    if (wizard.stepIndex === 0) {
      loadSampleRecord();
    } else if (wizard.stepIndex === 1) {
      updateData({
        selectedFields: ['nameEn', 'date'],
        proposed: {
          ...data.proposed,
          nameEn: isBirth ? 'Tanjina Akhter Mithila' : 'Md. Abdul Karim Mridha',
          date: isBirth ? '2001-05-15' : '2026-11-21',
        },
        reason: 'academic',
        reasonDetail:
          locale === 'bn'
            ? 'এসএসসি মূল সনদের বানান ও তারিখের সাথে সামঞ্জস্য করার জন্য।'
            : 'Aligning spelling and date with original SSC certificate.',
      });
      wizard.setErrors({});
    } else if (wizard.stepIndex === 2) {
      updateData({
        documents: [
          {
            id: `demo-corr-ssc-${Date.now()}`,
            name: 'demo-ssc-certificate.pdf',
            sizeBytes: 345_000,
            type: 'PDF',
            category: 'academic',
            categoryLabel: t('fields.docCategories.academic'),
            progress: 100,
          },
        ],
      });
      wizard.setErrors({});
    } else if (wizard.stepIndex === 3) {
      setOtpSent(true);
      setOtpError(undefined);
      updateData({
        mobile: '01712345678',
        email: 'citizen-demo@example.invalid',
        otpCode: DEMO_OTP,
        otpVerified: true,
      });
      wizard.setErrors({});
    }
  };

  const toggleField = (key: CorrectionFieldKey, checked: boolean) => {
    const next = checked
      ? [...data.selectedFields, key]
      : data.selectedFields.filter((k) => k !== key);
    updateData({ selectedFields: next });
    clearFieldError('corr-fields-group');
    if (!checked) clearFieldError(`corr-proposed-${key}`);
  };

  const handleSendOtp = () => {
    if (!isValidBdMobile(data.mobile)) {
      wizard.setErrors({ 'corr-mobile': tVal('mobileInvalid') });
      return;
    }
    setOtpSent(true);
    setOtpError(undefined);
    toast({ variant: 'info', title: tWiz('otp.otpSentBanner') });
  };

  const handleVerifyOtp = () => {
    if (data.otpCode === DEMO_OTP) {
      updateData({ otpVerified: true });
      setOtpError(undefined);
      clearFieldError('corr-otp');
      toast({ variant: 'success', title: tWiz('otp.verifiedTitle') });
    } else {
      setOtpError(tVal('otpWrong'));
    }
  };

  const handleCopyId = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(DEMO_CORR_ID);
    }
    toast({ variant: 'success', title: tWiz('confirmation.copiedToast') });
  };

  const sidebar = (
    <Card accentTop>
      <CardHeader className="pb-3">
        <CardTitle as="h3" className="text-base">
          {t('fields.sidebarFeeTitle')}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        <div className="border-brand-tint-border bg-brand-tint rounded-[var(--radius-sm)] border p-3.5">
          <p className="text-brand-primary text-xs font-bold tracking-wider uppercase">
            {tBirth('sidebar.sampleFee')}
          </p>
          <p className="text-brand-primary mt-0.5 font-serif text-2xl font-bold tabular-nums [html[data-contrast=high]_&]:text-white">
            {feeDisplay}
          </p>
          <p className="text-text-secondary mt-1 text-xs">
            {t('fields.selectedCountLabel')}:{' '}
            <strong>{formatNumber(data.selectedFields.length, locale)}</strong>
          </p>
        </div>

        <div className="border-border-subtle space-y-1 border-t pt-3">
          <p className="text-text-secondary text-xs font-semibold">
            {t('fields.approvalTierLabel')}
          </p>
          <p className="text-text-primary text-xs font-semibold">
            {isDateEdited ? t('fields.tierUno') : t('fields.tierRegistrar')}
          </p>
        </div>

        <p className="border-border-subtle text-text-secondary border-t pt-3 text-xs leading-relaxed">
          {tBirth('sidebar.demoNote')}
        </p>
      </CardContent>
    </Card>
  );

  return (
    <WizardShell
      breadcrumbs={[
        { label: tCommon('home'), href: '/' },
        {
          label: isBirth ? tNav('birthService') : tNav('deathService'),
          href: isBirth ? '/services/birth' : '/services/death',
        },
        { label: isBirth ? t('birthTitle') : t('deathTitle') },
      ]}
      pageTitle={isBirth ? t('birthTitle') : t('deathTitle')}
      pageLead={isBirth ? t('birthLead') : t('deathLead')}
      steps={steps}
      wizard={wizard}
      onFillStepDemo={wizard.stepIndex < 4 ? fillCurrentStepDemo : undefined}
      sidebar={sidebar}
    >
      {/* STEP 1: Lookup */}
      {wizard.stepIndex === 0 ? (
        <div className="space-y-5">
          <Alert
            variant="info"
            title={t('policyTitle')}
            description={
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-sm">
                <li>{t('policyPoint1')}</li>
                <li>{t('policyPoint2')}</li>
              </ul>
            }
          />
          <PrivacyReassurance title={tWiz('privacy.title')} body={tWiz('privacy.body')} />
          <Card>
            <CardContent className="space-y-5 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-text-secondary text-sm font-medium">
                  {t('steps.lookup.desc')}
                </span>
                <Button size="sm" variant="secondary" onClick={loadSampleRecord}>
                  <Search className="h-4 w-4" aria-hidden="true" />
                  <span>{t('fields.loadSampleBtn')}</span>
                </Button>
              </div>
              <SegmentedNumberInput
                id="corr-number"
                mode="ubrn"
                label={t('fields.recordNumber')}
                value={data.recordNumber}
                error={errors['corr-number']}
                required
                onChange={(v) => {
                  updateData({ recordNumber: v });
                  clearFieldError('corr-number');
                }}
              />
              <AccessibleDateInput
                id="corr-date"
                label={t('fields.recordDate')}
                value={data.recordDate}
                error={errors['corr-date']}
                required
                onChange={(v) => {
                  updateData({ recordDate: v });
                  clearFieldError('corr-date');
                }}
              />
              {data.recordLoaded ? (
                <Alert
                  variant="success"
                  title={t('fields.loadedAlert', {
                    name: locale === 'bn' ? currentRecordValues.nameBn : currentRecordValues.nameEn,
                  })}
                />
              ) : null}
            </CardContent>
          </Card>
        </div>
      ) : null}

      {/* STEP 2: Choose Fields & Reason */}
      {wizard.stepIndex === 1 ? (
        <div className="space-y-5">
          <Card>
            <CardContent className="space-y-6 p-6">
              <fieldset id="corr-fields-group" className="space-y-3">
                <legend className="text-text-primary text-base font-bold">
                  {t('fields.selectFieldsLegend')}
                </legend>
                {errors['corr-fields-group'] ? (
                  <p role="alert" className="text-error text-sm font-medium">
                    {errors['corr-fields-group']}
                  </p>
                ) : null}
                <div className="grid gap-3 sm:grid-cols-2">
                  {fieldDefinitions.map(({ key, label }) => {
                    const checked = data.selectedFields.includes(key);
                    return (
                      <div
                        key={key}
                        className="border-border-subtle bg-canvas rounded-[var(--radius-sm)] border p-3.5"
                      >
                        <Checkbox
                          checked={checked}
                          onCheckedChange={(v) => toggleField(key, v === true)}
                          label={label}
                        />
                        <p className="text-text-muted mt-1 pl-8 text-xs">
                          {t('fields.currentValue')}: <strong>{currentRecordValues[key]}</strong>
                        </p>
                      </div>
                    );
                  })}
                </div>
              </fieldset>

              {data.selectedFields.length > 0 ? (
                <div className="border-border-subtle space-y-4 border-t pt-5">
                  {data.selectedFields.map((key) => {
                    const meta = fieldDefinitions.find((f) => f.key === key)!;
                    const inputId = `corr-proposed-${key}`;
                    return (
                      <div
                        key={key}
                        className="border-brand-tint-border bg-brand-tint/30 grid gap-4 rounded-[var(--radius-md)] border p-4 md:grid-cols-2"
                      >
                        <div>
                          <p className="text-text-muted text-xs font-semibold">
                            {meta.label} — {t('fields.currentValue')}
                          </p>
                          <p className="text-text-primary mt-1 font-medium">
                            {currentRecordValues[key]}
                          </p>
                        </div>
                        {key === 'date' ? (
                          <AccessibleDateInput
                            id={inputId}
                            label={`${meta.label} — ${t('fields.proposedValue')}`}
                            value={data.proposed.date}
                            error={errors[inputId]}
                            required
                            onChange={(v) => {
                              updateData({ proposed: { ...data.proposed, date: v } });
                              clearFieldError(inputId);
                            }}
                          />
                        ) : (
                          <Input
                            id={inputId}
                            label={`${meta.label} — ${t('fields.proposedValue')}`}
                            value={data.proposed[key]}
                            error={errors[inputId]}
                            required
                            onChange={(e) => {
                              updateData({
                                proposed: { ...data.proposed, [key]: e.target.value },
                              });
                              clearFieldError(inputId);
                            }}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : null}

              <div className="border-border-subtle grid gap-5 border-t pt-5">
                <Select
                  id="corr-reason"
                  label={t('fields.reasonLabel')}
                  options={reasonOptions}
                  value={data.reason}
                  error={errors['corr-reason']}
                  required
                  onValueChange={(v) => {
                    updateData({ reason: v });
                    clearFieldError('corr-reason');
                  }}
                />
                <Textarea
                  id="corr-reason-detail"
                  label={t('fields.reasonDetailLabel')}
                  placeholder={t('fields.reasonDetailPh')}
                  value={data.reasonDetail}
                  maxLength={250}
                  showCount
                  onChange={(e) => updateData({ reasonDetail: e.target.value })}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      ) : null}

      {/* STEP 3: Supporting Documents */}
      {wizard.stepIndex === 2 ? (
        <Card>
          <CardContent className="space-y-4 p-6">
            <FileUpload
              id="corr-documents"
              label={tBirth('fields.docUploadLabel')}
              hint={tBirth('fields.docUploadHint')}
              categoryLabel={tBirth('fields.docCategoryLabel')}
              categoryOptions={docCategoryOptions}
              files={data.documents}
              error={errors['corr-documents']}
              onFilesChange={(next) => {
                updateData({ documents: next });
                clearFieldError('corr-documents');
              }}
            />
            <div className="border-border-subtle border-t pt-4">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  updateData({
                    documents: [
                      ...data.documents,
                      {
                        id: `demo-corr-${Date.now()}`,
                        name: 'demo-ssc-certificate.pdf',
                        sizeBytes: 345_000,
                        type: 'PDF',
                        category: 'academic',
                        categoryLabel: t('fields.docCategories.academic'),
                        progress: 100,
                      },
                    ],
                  });
                  clearFieldError('corr-documents');
                }}
              >
                <FilePlus2 className="h-4 w-4" aria-hidden="true" />
                <span>{t('fields.addDemoProofBtn')}</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {/* STEP 4: Review Diff & OTP */}
      {wizard.stepIndex === 3 ? (
        <div className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
              <CardTitle as="h3">{t('steps.changes.title')}</CardTitle>
              <Button size="sm" variant="outline" onClick={() => wizard.goToStep(1)}>
                <Edit3 className="h-4 w-4" aria-hidden="true" />
                <span>{tWiz('review.editSection')}</span>
              </Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('fields.diffColField')}</TableHead>
                    <TableHead>{t('fields.diffColCurrent')}</TableHead>
                    <TableHead>{t('fields.diffColProposed')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.selectedFields.map((key) => (
                    <TableRow key={key}>
                      <TableCell className="font-semibold">
                        {fieldDefinitions.find((f) => f.key === key)?.label}
                      </TableCell>
                      <TableCell className="text-text-secondary line-through">
                        {currentRecordValues[key]}
                      </TableCell>
                      <TableCell className="text-brand-dark font-bold [[data-contrast=high]_&]:text-white">
                        {data.proposed[key]}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card accentTop>
            <CardHeader>
              <CardTitle as="h3">{tWiz('otp.cardTitle')}</CardTitle>
              <p className="text-text-secondary text-sm">{tWiz('otp.cardDesc')}</p>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid gap-5 md:grid-cols-2">
                <Input
                  id="corr-mobile"
                  label={tWiz('otp.mobileLabel')}
                  placeholder={tWiz('otp.mobilePlaceholder')}
                  inputMode="numeric"
                  value={formatDigits(data.mobile, locale)}
                  error={errors['corr-mobile']}
                  required
                  className="font-mono tabular-nums"
                  onChange={(e) => {
                    const clean = normalizeAsciiDigits(e.target.value)
                      .replace(/\D/g, '')
                      .slice(0, 11);
                    updateData({ mobile: clean, otpVerified: false });
                    clearFieldError('corr-mobile');
                  }}
                />
                <Input
                  id="corr-email"
                  type="email"
                  label={tWiz('otp.emailLabel')}
                  placeholder={tWiz('otp.emailPlaceholder')}
                  value={data.email}
                  error={errors['corr-email']}
                  onChange={(e) => {
                    updateData({ email: e.target.value });
                    clearFieldError('corr-email');
                  }}
                />
              </div>

              <Button type="button" variant="secondary" onClick={handleSendOtp}>
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>{otpSent ? tWiz('otp.resendOtpBtn') : tWiz('otp.sendOtpBtn')}</span>
              </Button>

              {otpSent || data.otpVerified ? (
                <div className="border-border-subtle bg-canvas space-y-4 rounded-[var(--radius-md)] border p-5">
                  <Alert
                    variant={data.otpVerified ? 'success' : 'info'}
                    title={data.otpVerified ? tWiz('otp.verifiedTitle') : tWiz('otp.otpSentBanner')}
                    description={data.otpVerified ? tWiz('otp.verifiedDesc') : undefined}
                  />
                  {!data.otpVerified ? (
                    <div className="space-y-4">
                      <SegmentedNumberInput
                        id="corr-otp"
                        mode="otp"
                        label={tWiz('otp.otpInputLabel')}
                        value={data.otpCode}
                        error={otpError ?? errors['corr-otp']}
                        required
                        onChange={(next) => {
                          updateData({ otpCode: next });
                          setOtpError(undefined);
                          clearFieldError('corr-otp');
                        }}
                      />
                      <div className="flex flex-wrap gap-2">
                        <Button type="button" onClick={handleVerifyOtp}>
                          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                          <span>{tWiz('otp.verifyOtpBtn')}</span>
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            updateData({ otpCode: DEMO_OTP });
                            setOtpError(undefined);
                          }}
                        >
                          {tWiz('otp.fillDemoOtpBtn')}
                        </Button>
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : errors['corr-otp'] ? (
                <Alert variant="error" title={errors['corr-otp']} />
              ) : null}
            </CardContent>
          </Card>
        </div>
      ) : null}

      {/* STEP 5: Confirmation */}
      {wizard.stepIndex === 4 ? (
        <div className="space-y-8">
          <div className="no-print">
            <Alert
              variant="success"
              title={tWiz('confirmation.title')}
              description={tWiz('confirmation.subtitle')}
            />
          </div>

          <Card accentTop className="print-sheet">
            <CardHeader className="border-border-subtle bg-brand-tint/40 border-b">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <StatusChip variant="verified" />
                <div className="flex flex-wrap gap-2">
                  {isPaidDemo ? (
                    <StatusChip variant="approved" label={tWiz('confirmation.feePaidBadge')} />
                  ) : null}
                  <StatusChip variant="demo" label={tWiz('confirmation.printWatermark')} />
                </div>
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
                  {tWiz('confirmation.printHeaderTitle')}
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-6 pt-6">
              <div className="grid gap-5 md:grid-cols-12">
                <div className="border-brand-tint-border bg-brand-tint min-w-0 space-y-3 rounded-[var(--radius-md)] border p-5 md:col-span-7">
                  <p className="text-brand-primary text-xs font-bold tracking-wider uppercase">
                    {tWiz('confirmation.appIdLabel')}
                  </p>
                  <p className="text-brand-primary font-mono text-xl font-bold tracking-wider break-all tabular-nums sm:text-2xl [html[data-contrast=high]_&]:text-white">
                    {formatDigits(DEMO_CORR_ID, locale)}
                  </p>
                  <div className="no-print flex flex-wrap items-center gap-2 pt-1">
                    <Button size="sm" variant="outline" onClick={handleCopyId}>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      <span>{tWiz('confirmation.copyBtn')}</span>
                    </Button>
                    <span className="text-text-primary text-sm font-semibold">
                      {tWiz('confirmation.feeDueLabel')}: {feeDisplay}
                    </span>
                  </div>
                </div>
                <div className="min-w-0 md:col-span-5">
                  <BarcodePlaceholder code={DEMO_CORR_ID} />
                </div>
              </div>

              <div className="border-border-subtle bg-canvas rounded-[var(--radius-md)] border p-5 text-sm">
                <p className="text-text-muted text-xs font-semibold">
                  {t('fields.approvalTierLabel')}
                </p>
                <p className="text-text-primary mt-1 font-bold">
                  {isDateEdited ? t('fields.tierUno') : t('fields.tierRegistrar')}
                </p>
                <p className="text-text-secondary mt-2">
                  {t('fields.recordNumber')}:{' '}
                  <span className="font-mono font-semibold">
                    {formatDigits(data.recordNumber, locale)}
                  </span>{' '}
                  · {formatDate(new Date(), locale)}
                </p>
              </div>

              <div className="no-print border-border-subtle flex flex-wrap gap-3 border-t pt-5">
                <Button asChild variant="primary">
                  <Link
                    href="/pay"
                    onClick={() =>
                      setPayHandoff({
                        appId: DEMO_CORR_ID,
                        fee: feeBdt,
                        kind: recordType,
                        mission: false,
                      })
                    }
                  >
                    <CreditCard className="h-4 w-4" aria-hidden="true" />
                    <span>{tWiz('confirmation.payOnlineBtn')}</span>
                  </Link>
                </Button>
                <Button variant="secondary" onClick={() => window.print()}>
                  <Printer className="h-4 w-4" aria-hidden="true" />
                  <span>{tWiz('confirmation.printBtn')}</span>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/track">{tWiz('confirmation.trackBtn')}</Link>
                </Button>
                <Button variant="ghost" onClick={wizard.discardDraft}>
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>{tWiz('confirmation.newAppBtn')}</span>
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="no-print">
            <CardHeader>
              <CardTitle as="h3">{tWiz('confirmation.nextStepsTitle')}</CardTitle>
            </CardHeader>
            <CardContent>
              <Timeline
                items={[
                  {
                    id: 'cn1',
                    title: tWiz('confirmation.nextStep1Title'),
                    description: tWiz('confirmation.nextStep1Desc'),
                    state: 'completed',
                  },
                  {
                    id: 'cn2',
                    title: tWiz('confirmation.nextStep2Title'),
                    description: tWiz('confirmation.nextStep2Desc'),
                    state: isPaidDemo ? 'completed' : 'current',
                  },
                  {
                    id: 'cn3',
                    title: tWiz('confirmation.nextStep3Title'),
                    description: tWiz('confirmation.nextStep3Desc'),
                    state: isPaidDemo ? 'current' : 'pending',
                  },
                  {
                    id: 'cn4',
                    title: tWiz('confirmation.nextStep4Title'),
                    description: tWiz('confirmation.nextStep4Desc'),
                    state: 'pending',
                  },
                ]}
              />
            </CardContent>
          </Card>
        </div>
      ) : null}
    </WizardShell>
  );
}
