'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ChevronDown,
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
import { AddressCascade } from '@/components/ui/address-cascade';
import { Alert } from '@/components/ui/alert';
import { BarcodePlaceholder } from '@/components/ui/barcode-placeholder';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { FileUpload } from '@/components/ui/file-upload';
import { PrivacyReassurance } from '@/components/ui/help-tooltip';
import { Input } from '@/components/ui/input';
import { RadioGroup } from '@/components/ui/radio';
import { SegmentedNumberInput } from '@/components/ui/segmented-number-input';
import { Select } from '@/components/ui/select';
import { StatusChip } from '@/components/ui/status-chip';
import { Textarea } from '@/components/ui/textarea';
import { Timeline } from '@/components/ui/timeline';
import { useToast } from '@/components/ui/toast';
import { useWizard, WizardShell, type WizardStepConfig } from '@/components/ui/wizard-engine';
import type { Locale } from '@/i18n/config';
import { recordDemoApplication } from '@/lib/demo-auth';
import { useIsDemoPaid } from '@/lib/demo-submissions';
import { setPayHandoff } from '@/lib/ephemeral-handoff';
import {
  formatDate,
  formatDigits,
  formatNumber,
  normalizeAsciiDigits,
} from '@/lib/format';
import { OVERSEAS_MISSIONS, resolveGeoLabel, type AddressValue } from '@/lib/geo-data';
import {
  computeFeeTierFromIsoDate,
  formatResolvedFee,
  resolveRegistrationFee,
} from '@/lib/registration-rules';
import {
  resolveDeathWizardFeeGuidance,
  type DeathApplyHandoffContext,
} from '@/lib/registration-assistant';
import { isValidBdMobile } from '@/lib/validation';
import { validateAddressObject } from '@/features/birth-wizard/birth-schema';
import {
  deathStep1Schema,
  deathStep2Schema,
  deathStep4Schema,
  deathStep5Schema,
  deathStep6Schema,
  INITIAL_DEATH_DATA,
  SAMPLE_DEATH_DATA,
  type DeathFormData,
} from './death-schema';

const DEATH_DRAFT_KEY = 'bdris.draft.death.v1';
const DEMO_DEATH_APP_ID = 'BDRIS-2026-DR-20841';
const DEMO_OTP = '123456';

export function DeathWizard({
  incomingContext = {},
}: {
  incomingContext?: DeathApplyHandoffContext;
} = {}) {
  const locale = useLocale() as Locale;
  const t = useTranslations('deathWizard');
  const tBirth = useTranslations('birthWizard');
  const tWiz = useTranslations('wizard');
  const tFee = useTranslations('feeFinder');
  const tBirthSvc = useTranslations('birthService.guide');
  const tCommon = useTranslations('common');
  const tNav = useTranslations('nav');
  const { toast } = useToast();

  const [activePreliminaryContext, setActivePreliminaryContext] =
    React.useState<DeathApplyHandoffContext>(() => ({ ...incomingContext }));
  const [otpSent, setOtpSent] = React.useState(false);
  const [otpError, setOtpError] = React.useState<string | undefined>();
  const [mobileSummaryOpen, setMobileSummaryOpen] = React.useState(false);
  const isPaidDemo = useIsDemoPaid(DEMO_DEATH_APP_ID);

  const incomingPatch = React.useMemo<Partial<DeathFormData>>(() => {
    const patch: Partial<DeathFormData> = {};
    if (incomingContext.officeType) {
      patch.officeType = incomingContext.officeType;
    }
    return patch;
  }, [incomingContext]);

  const incomingContextSummary = React.useMemo(() => {
    const parts: string[] = [];
    if (incomingContext.delay) {
      parts.push(tFee(`preview.periods.${incomingContext.delay}`));
    }
    if (incomingContext.officeType) {
      parts.push(tBirthSvc(`location.${incomingContext.officeType}`));
    }
    return parts.join(' · ') || undefined;
  }, [incomingContext, tFee, tBirthSvc]);

  const clearPreliminaryContext = React.useCallback(() => {
    setActivePreliminaryContext({});
  }, []);

  const translateErr = React.useCallback((code: string) => tWiz(`validation.${code}`), [tWiz]);

  const steps = React.useMemo<readonly WizardStepConfig<DeathFormData>[]>(
    () => [
      {
        id: 'deceased',
        shortTitle: t('steps.deceased.short'),
        title: t('steps.deceased.title'),
        description: t('steps.deceased.desc'),
        estimatedMinutes: 2,
        schema: deathStep1Schema,
        pathToFieldId: {
          deceasedBrn: 'death-brn',
          deceasedNameBn: 'death-name-bn',
          deceasedNameEn: 'death-name-en',
          deceasedDob: 'death-dob',
          deceasedGender: 'death-gender',
          deceasedFatherBn: 'death-father-bn',
          deceasedMotherBn: 'death-mother-bn',
        },
        translateError: translateErr,
      },
      {
        id: 'event',
        shortTitle: t('steps.event.short'),
        title: t('steps.event.title'),
        description: t('steps.event.desc'),
        estimatedMinutes: 1,
        schema: deathStep2Schema,
        pathToFieldId: {
          officeType: 'death-office-type',
          missionCountry: 'death-mission-country',
          dateOfDeath: 'death-date',
          placeCategory: 'death-place-cat',
          causeOfDeath: 'death-cause',
        },
        translateError: translateErr,
      },
      {
        id: 'addresses',
        shortTitle: t('steps.addresses.short'),
        title: t('steps.addresses.title'),
        description: t('steps.addresses.desc'),
        estimatedMinutes: 2,
        validate: (d) => {
          const allErrors: Record<string, string> = {
            ...validateAddressObject(d.deathPlaceAddress, 'dp', translateErr),
          };
          if (!d.sameAsDeathPlace) {
            Object.assign(
              allErrors,
              validateAddressObject(d.permanentAddress, 'dperm', translateErr),
            );
          }
          return allErrors;
        },
      },
      {
        id: 'informant',
        shortTitle: t('steps.informant.short'),
        title: t('steps.informant.title'),
        description: t('steps.informant.desc'),
        estimatedMinutes: 1,
        schema: deathStep4Schema,
        pathToFieldId: {
          informantRelation: 'inf-relation',
          informantNameBn: 'inf-name-bn',
          informantNameEn: 'inf-name-en',
          informantNid: 'inf-nid',
        },
        translateError: translateErr,
      },
      {
        id: 'documents',
        shortTitle: t('steps.documents.short'),
        title: t('steps.documents.title'),
        description: t('steps.documents.desc'),
        estimatedMinutes: 1,
        schema: deathStep5Schema,
        pathToFieldId: {
          documents: 'death-documents',
        },
        translateError: translateErr,
      },
      {
        id: 'review',
        shortTitle: t('steps.review.short'),
        title: t('steps.review.title'),
        description: t('steps.review.desc'),
        estimatedMinutes: 1,
        schema: deathStep6Schema,
        pathToFieldId: {
          mobile: 'death-mobile',
          email: 'death-email',
          otpCode: 'death-otp',
        },
        translateError: translateErr,
      },
      {
        id: 'confirmation',
        shortTitle: t('steps.confirmation.short'),
        title: t('steps.confirmation.title'),
        estimatedMinutes: 0,
      },
    ],
    [t, translateErr],
  );

  const wizard = useWizard<DeathFormData>({
    storageKey: DEATH_DRAFT_KEY,
    initialData: INITIAL_DEATH_DATA,
    incomingPatch,
    incomingContextSummary,
    onDiscardIncomingContext: clearPreliminaryContext,
    steps,
    onSubmitFinal: (submittedData) => {
      const mission = OVERSEAS_MISSIONS.find((m) => m.id === submittedData.missionCountry);
      const geoBn = resolveGeoLabel(submittedData.deathPlaceAddress, 'bn');
      const geoEn = resolveGeoLabel(submittedData.deathPlaceAddress, 'en');
      const finalFeeRule = resolveRegistrationFee(
        computeFeeTierFromIsoDate(submittedData.dateOfDeath),
        submittedData.officeType === 'mission' ? 'mission' : 'domestic',
      );
      const fee = finalFeeRule.amount;
      recordDemoApplication({
        id: DEMO_DEATH_APP_ID,
        kind: 'death',
        applicantNameBn: submittedData.deceasedNameBn || 'মরহুম আবেদনকারী (নমুনা)',
        applicantNameEn: submittedData.deceasedNameEn || 'Deceased Applicant (Sample)',
        submittedDateIso: new Date().toISOString().slice(0, 10),
        dobIso: submittedData.deceasedDob || '1948-03-10',
        officeBn:
          submittedData.officeType === 'mission' && mission
            ? mission.missionBn
            : [geoBn.upazila, geoBn.district].filter(Boolean).join(', ') ||
              'স্থানীয় নিবন্ধন কার্যালয় (নমুনা)',
        officeEn:
          submittedData.officeType === 'mission' && mission
            ? mission.missionEn
            : [geoEn.upazila, geoEn.district].filter(Boolean).join(', ') ||
              'Local Registrar Office (Sample)',
        status: 'inReview',
        feeBdt: fee,
        feePaid: fee === 0,
      });
    },
  });

  const { data, errors, updateData, clearFieldError } = wizard;

  const isMission = data.officeType === 'mission';
  const feeGuidance = resolveDeathWizardFeeGuidance({
    dateOfDeath: data.dateOfDeath,
    officeType: data.officeType,
    preliminaryDelay: activePreliminaryContext.delay,
    preliminaryOfficeType: activePreliminaryContext.officeType,
  });
  const feeBdt = feeGuidance.feeRule?.amount ?? 0;
  const feeDisplay = feeGuidance.feeRule
    ? formatResolvedFee(
        feeGuidance.feeRule,
        locale,
        tCommon('free'),
        feeGuidance.feeRule.isSampleFee ? tCommon('demoBadge') : undefined,
      )
    : '';

  const missionOptions = React.useMemo(
    () =>
      OVERSEAS_MISSIONS.map((m) => ({
        value: m.id,
        label: `${m[locale]} — ${locale === 'bn' ? m.missionBn : m.missionEn}`,
      })),
    [locale],
  );

  const placeCategoryOptions = [
    { value: 'home', label: t('fields.placeHome') },
    { value: 'hospital', label: t('fields.placeHospital') },
    { value: 'abroad', label: t('fields.placeAbroad') },
    { value: 'other', label: t('fields.placeOther') },
  ];

  const causeOptions = [
    { value: 'natural', label: t('fields.causeNatural') },
    { value: 'illness', label: t('fields.causeIllness') },
    { value: 'cardiac', label: t('fields.causeCardiac') },
    { value: 'accident', label: t('fields.causeAccident') },
    { value: 'other', label: t('fields.causeOther') },
  ];

  const informantRelationOptions = [
    { value: 'spouse', label: t('fields.relSpouse') },
    { value: 'son', label: t('fields.relSon') },
    { value: 'daughter', label: t('fields.relDaughter') },
    { value: 'parent', label: t('fields.relParent') },
    { value: 'sibling', label: t('fields.relSibling') },
    { value: 'other', label: t('fields.relOther') },
  ];

  const docCategoryOptions = [
    { value: 'medical', label: t('fields.docCategories.medical') },
    { value: 'burial', label: t('fields.docCategories.burial') },
    { value: 'informantNid', label: t('fields.docCategories.informantNid') },
    { value: 'localCert', label: t('fields.docCategories.localCert') },
  ];

  const fillSampleDeceased = () => {
    wizard.setErrors({});
    updateData({
      deceasedBrn: SAMPLE_DEATH_DATA.deceasedBrn,
      deceasedNameBn: SAMPLE_DEATH_DATA.deceasedNameBn,
      deceasedNameEn: SAMPLE_DEATH_DATA.deceasedNameEn,
      deceasedDob: SAMPLE_DEATH_DATA.deceasedDob,
      deceasedGender: SAMPLE_DEATH_DATA.deceasedGender,
      deceasedFatherBn: SAMPLE_DEATH_DATA.deceasedFatherBn,
      deceasedMotherBn: SAMPLE_DEATH_DATA.deceasedMotherBn,
    });
    toast({ variant: 'info', title: t('lookupLoadedMsg') });
  };

  const fillCurrentStepDemo = () => {
    const idx = wizard.stepIndex;
    wizard.setErrors({});
    if (idx === 0) {
      fillSampleDeceased();
    } else if (idx === 1) {
      updateData({
        officeType: 'birthplace',
        missionCountry: '',
        dateOfDeath: SAMPLE_DEATH_DATA.dateOfDeath,
        placeCategory: SAMPLE_DEATH_DATA.placeCategory,
        causeOfDeath: SAMPLE_DEATH_DATA.causeOfDeath,
      });
    } else if (idx === 2) {
      updateData({
        deathPlaceAddress: { ...SAMPLE_DEATH_DATA.deathPlaceAddress },
        sameAsDeathPlace: true,
        permanentAddress: { ...SAMPLE_DEATH_DATA.permanentAddress },
      });
    } else if (idx === 3) {
      updateData({
        informantRelation: SAMPLE_DEATH_DATA.informantRelation,
        informantNameBn: SAMPLE_DEATH_DATA.informantNameBn,
        informantNameEn: SAMPLE_DEATH_DATA.informantNameEn,
        informantNid: SAMPLE_DEATH_DATA.informantNid,
      });
    } else if (idx === 4) {
      updateData({
        documents: [
          {
            id: 'demo-death-med',
            name: 'demo-hospital-death-certificate.pdf',
            sizeBytes: 412_000,
            type: 'PDF',
            category: 'medical',
            categoryLabel: t('fields.docCategories.medical'),
            progress: 100,
          },
        ],
      });
    } else if (idx === 5) {
      updateData({
        mobile: SAMPLE_DEATH_DATA.mobile,
        email: SAMPLE_DEATH_DATA.email,
        otpCode: DEMO_OTP,
        otpVerified: true,
      });
      setOtpSent(true);
      setOtpError(undefined);
    }
  };

  const handleSendOtp = () => {
    if (!isValidBdMobile(data.mobile)) {
      wizard.setErrors({ ...errors, 'death-mobile': tWiz('validation.mobileInvalid') });
      return;
    }
    clearFieldError('death-mobile');
    setOtpSent(true);
    setOtpError(undefined);
    toast({
      variant: 'info',
      title: tWiz('otp.cardTitle'),
      description: tWiz('otp.otpSentBanner'),
    });
  };

  const handleVerifyOtp = () => {
    const clean = normalizeAsciiDigits(data.otpCode).replace(/\D/g, '');
    if (clean !== DEMO_OTP) {
      setOtpError(tWiz('validation.otpWrong'));
      updateData({ otpVerified: false });
      return;
    }
    setOtpError(undefined);
    clearFieldError('death-otp');
    updateData({ otpVerified: true });
    toast({ variant: 'success', title: tWiz('otp.verifiedTitle') });
  };

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(DEMO_DEATH_APP_ID);
    } catch {
      // Ignore
    }
    toast({
      variant: 'success',
      title: tWiz('confirmation.copiedToast'),
      description: formatDigits(DEMO_DEATH_APP_ID, locale),
    });
  };

  const effectivePermanent: AddressValue = data.sameAsDeathPlace
    ? data.deathPlaceAddress
    : data.permanentAddress;

  const formatAddrSummary = (addr: AddressValue) => {
    const geo = resolveGeoLabel(addr, locale);
    const parts =
      addr.country === 'BD'
        ? [
            locale === 'bn' ? addr.villageBn : addr.villageEn,
            locale === 'bn' ? addr.postOfficeBn : addr.postOfficeEn,
            geo.union,
            geo.upazila,
            geo.district,
            geo.division,
            geo.country,
          ]
        : [
            locale === 'bn' ? addr.villageBn : addr.villageEn,
            locale === 'bn' ? addr.postOfficeBn : addr.postOfficeEn,
            addr.division,
            geo.country,
          ];
    return parts.filter(Boolean).join(', ') || tWiz('review.notProvided');
  };

  const dodDisplay = parseIsoDate(data.dateOfDeath)
    ? formatDate(parseIsoDate(data.dateOfDeath)!, locale)
    : formatDigits(data.dateOfDeath, locale);

  const dobDisplay = parseIsoDate(data.deceasedDob)
    ? formatDate(parseIsoDate(data.deceasedDob)!, locale)
    : formatDigits(data.deceasedDob, locale);

  const deathOfficeLabel =
    data.officeType === 'birthplace'
      ? tBirth('fields.officeBirthplace')
      : data.officeType === 'permanent'
        ? tBirth('fields.officePermanent')
        : data.officeType === 'mission'
          ? tBirth('fields.officeMission')
          : tBirth('sidebar.officePending');

  const deathPeriodText = feeGuidance.tier
    ? tFee(`preview.periods.${feeGuidance.tier}`)
    : '';

  const sidebar = (
    <Card accentTop>
      <CardHeader className="pb-3">
        <CardTitle as="h3" className="text-base">
          {tBirth('sidebar.title')}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        <div
          data-fee-guidance-status={feeGuidance.status}
          className="border-brand-tint-border bg-brand-tint rounded-[var(--radius-sm)] border p-3.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <p className="text-brand-primary text-xs font-bold tracking-wider uppercase">
              {tBirth('sidebar.feeTitle')}
            </p>
            {feeGuidance.status === 'preliminary' ? (
              <span className="border-warning-border bg-warning-bg text-warning rounded-full border px-2 py-0.5 text-[10px] font-bold">
                {tBirth('sidebar.feePreliminaryBadge')}
              </span>
            ) : null}
          </div>

          {feeGuidance.status === 'pending' ? (
            <p className="text-text-primary mt-1.5 text-xs leading-relaxed font-medium">
              {tBirth('sidebar.feePendingNote')}
            </p>
          ) : (
            <>
              <p className="text-brand-primary mt-0.5 font-serif text-2xl font-bold tabular-nums [html[data-contrast=high]_&]:text-white">
                {feeDisplay}
              </p>
              <p className="text-text-secondary mt-1 text-xs">
                {feeGuidance.status === 'preliminary' ? (
                  tBirth('sidebar.feePreliminaryDeathNote')
                ) : (
                  <>
                    {tBirth('sidebar.deathPeriodLabel')}: <strong>{deathPeriodText}</strong>
                  </>
                )}
              </p>
            </>
          )}
        </div>

        <div className="border-border-subtle space-y-2 border-t pt-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-text-secondary">{tBirth('sidebar.officeSelected')}</span>
            <span className="text-text-primary text-right font-semibold">{deathOfficeLabel}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-text-secondary">{tBirth('sidebar.docsAttached')}</span>
            <span className="text-text-primary font-semibold tabular-nums">
              {formatNumber(data.documents.length, locale)}
            </span>
          </div>
        </div>

        <p className="border-border-subtle text-text-secondary border-t pt-3 text-xs leading-relaxed">
          {tBirth('sidebar.demoNote')}
        </p>
      </CardContent>
    </Card>
  );

  const mobileSummaryBar = (
    <div className="border-brand-tint-border bg-surface rounded-[var(--radius-md)] border shadow-[var(--shadow-xs)]">
      <button
        type="button"
        aria-expanded={mobileSummaryOpen}
        onClick={() => setMobileSummaryOpen((p) => !p)}
        className="flex min-h-[48px] w-full cursor-pointer items-center justify-between gap-3 px-4 py-2.5 text-left text-sm"
      >
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
          {feeGuidance.status === 'pending' ? (
            <span className="text-brand-primary font-bold">
              {tBirth('sidebar.feeTitle')} · {deathOfficeLabel}
            </span>
          ) : (
            <>
              <span className="text-brand-primary font-bold tabular-nums">
                {tBirth('sidebar.feeTitle')}: {feeDisplay}
              </span>
              <span className="text-text-secondary text-xs">
                ·{' '}
                {feeGuidance.status === 'preliminary'
                  ? tBirth('sidebar.feePreliminaryBadge')
                  : deathPeriodText}
              </span>
            </>
          )}
        </div>
        <ChevronDown
          className={`text-brand-primary h-4 w-4 shrink-0 transition-transform duration-150 ${mobileSummaryOpen ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>
      {mobileSummaryOpen ? (
        <div className="border-border-subtle space-y-2 border-t px-4 py-3 text-xs">
          {feeGuidance.status === 'pending' ? (
            <p className="text-text-primary leading-relaxed font-medium">
              {tBirth('sidebar.feePendingNote')}
            </p>
          ) : feeGuidance.status === 'preliminary' ? (
            <p className="text-text-secondary leading-relaxed">
              {tBirth('sidebar.feePreliminaryDeathNote')}
            </p>
          ) : null}
          <div className="flex justify-between gap-2">
            <span className="text-text-secondary">{tBirth('sidebar.officeSelected')}</span>
            <span className="text-text-primary font-semibold">{deathOfficeLabel}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-text-secondary">{tBirth('sidebar.docsAttached')}</span>
            <span className="text-text-primary font-semibold tabular-nums">
              {formatNumber(data.documents.length, locale)}
            </span>
          </div>
          <p className="text-text-secondary pt-1">{tBirth('sidebar.demoNote')}</p>
        </div>
      ) : null}
    </div>
  );

  return (
    <WizardShell
      breadcrumbs={[
        { label: tCommon('home'), href: '/' },
        { label: tNav('deathService'), href: '/services/death' },
        { label: t('pageTitle') },
      ]}
      pageTitle={t('pageTitle')}
      pageLead={t('pageLead')}
      steps={steps}
      wizard={wizard}
      onFillStepDemo={wizard.stepIndex < 6 ? fillCurrentStepDemo : undefined}
      sidebar={sidebar}
      mobileSummary={mobileSummaryBar}
    >
      {/* STEP 1: Deceased Details & 17-Digit UBRN Prerequisite */}
      {wizard.stepIndex === 0 ? (
        <div className="space-y-3.5 sm:space-y-5">
          <Alert
            variant="info"
            title={t('ubrnPrereqTitle')}
            description={
              <div className="mt-1 space-y-2.5">
                <p>{t('ubrnPrereqBody')}</p>
                <Button size="sm" variant="secondary" onClick={fillSampleDeceased}>
                  <Search className="h-4 w-4" aria-hidden="true" />
                  <span>{t('lookupBtn')}</span>
                </Button>
              </div>
            }
          />

          <PrivacyReassurance title={tWiz('privacy.title')} body={tWiz('privacy.body')} />

          <Card>
            <CardContent className="grid gap-4 p-4 sm:gap-5 sm:p-6 md:grid-cols-2">
              <div className="md:col-span-2">
                <SegmentedNumberInput
                  id="death-brn"
                  mode="ubrn"
                  label={t('fields.deceasedBrn')}
                  value={data.deceasedBrn}
                  error={errors['death-brn']}
                  required
                  onChange={(next) => {
                    updateData({ deceasedBrn: next });
                    clearFieldError('death-brn');
                  }}
                />
              </div>

              <Input
                id="death-name-bn"
                label={t('fields.deceasedNameBn')}
                value={data.deceasedNameBn}
                error={errors['death-name-bn']}
                required
                onChange={(e) => {
                  updateData({ deceasedNameBn: e.target.value });
                  clearFieldError('death-name-bn');
                }}
              />

              <Input
                id="death-name-en"
                label={t('fields.deceasedNameEn')}
                value={data.deceasedNameEn}
                error={errors['death-name-en']}
                required
                onChange={(e) => {
                  updateData({ deceasedNameEn: e.target.value });
                  clearFieldError('death-name-en');
                }}
              />

              <AccessibleDateInput
                id="death-dob"
                label={t('fields.deceasedDob')}
                value={data.deceasedDob}
                error={errors['death-dob']}
                required
                onChange={(next) => {
                  updateData({ deceasedDob: next });
                  clearFieldError('death-dob');
                }}
              />

              <Select
                id="death-gender"
                label={tBirth('fields.gender')}
                value={data.deceasedGender}
                error={errors['death-gender']}
                required
                options={[
                  { value: 'male', label: tBirth('fields.genderMale') },
                  { value: 'female', label: tBirth('fields.genderFemale') },
                  { value: 'third', label: tBirth('fields.genderThird') },
                ]}
                onValueChange={(val) => {
                  updateData({ deceasedGender: val as DeathFormData['deceasedGender'] });
                  clearFieldError('death-gender');
                }}
              />

              <Input
                id="death-father-bn"
                label={t('fields.deceasedFatherBn')}
                value={data.deceasedFatherBn}
                error={errors['death-father-bn']}
                required
                onChange={(e) => {
                  updateData({ deceasedFatherBn: e.target.value });
                  clearFieldError('death-father-bn');
                }}
              />

              <Input
                id="death-mother-bn"
                label={t('fields.deceasedMotherBn')}
                value={data.deceasedMotherBn}
                error={errors['death-mother-bn']}
                required
                onChange={(e) => {
                  updateData({ deceasedMotherBn: e.target.value });
                  clearFieldError('death-mother-bn');
                }}
              />
            </CardContent>
          </Card>
        </div>
      ) : null}

      {/* STEP 2: Date, Place & Cause of Death */}
      {wizard.stepIndex === 1 ? (
        <Card>
          <CardContent className="space-y-6 p-6">
            <RadioGroup
              variant="cards"
              legend={t('fields.officeLegend')}
              value={data.officeType}
              error={errors['death-office-type']}
              required
              onValueChange={(val) => {
                updateData({ officeType: val as DeathFormData['officeType'] });
                clearFieldError('death-office-type');
              }}
              options={[
                {
                  value: 'birthplace',
                  label: t('fields.deathPlaceAddr'),
                  description: t('fields.officeDeathPlaceDesc'),
                },
                {
                  value: 'permanent',
                  label: tBirth('fields.officePermanent'),
                  description: t('fields.officePermanentDesc'),
                },
                {
                  value: 'mission',
                  label: tBirth('fields.officeMission'),
                  description: t('fields.officeMissionDesc'),
                },
              ]}
            />

            {data.officeType === 'mission' ? (
              <Select
                id="death-mission-country"
                label={tBirth('fields.missionCountryLabel')}
                options={missionOptions}
                value={data.missionCountry}
                error={errors['death-mission-country']}
                required
                onValueChange={(val) => {
                  updateData({ missionCountry: val });
                  clearFieldError('death-mission-country');
                }}
              />
            ) : null}

            <div className="grid gap-5 md:grid-cols-2">
              <AccessibleDateInput
                id="death-date"
                label={t('fields.dateOfDeath')}
                value={data.dateOfDeath}
                error={errors['death-date']}
                required
                onChange={(next) => {
                  updateData({ dateOfDeath: next });
                  clearFieldError('death-date');
                }}
              />

              <Select
                id="death-place-cat"
                label={t('fields.placeCategory')}
                options={placeCategoryOptions}
                value={data.placeCategory}
                error={errors['death-place-cat']}
                required
                onValueChange={(val) => {
                  updateData({ placeCategory: val });
                  clearFieldError('death-place-cat');
                }}
              />

              <Select
                id="death-cause"
                label={t('fields.causeOfDeath')}
                options={causeOptions}
                value={data.causeOfDeath}
                error={errors['death-cause']}
                required
                className="md:col-span-2"
                onValueChange={(val) => {
                  updateData({ causeOfDeath: val });
                  clearFieldError('death-cause');
                }}
              />

              <Textarea
                id="death-cause-notes"
                label={t('fields.causeNotes')}
                value={data.causeNotes}
                maxLength={200}
                showCount
                containerClassName="md:col-span-2"
                onChange={(e) => updateData({ causeNotes: e.target.value })}
              />
            </div>
          </CardContent>
        </Card>
      ) : null}

      {/* STEP 3: Addresses */}
      {wizard.stepIndex === 2 ? (
        <div className="space-y-6">
          <Card accentTop>
            <CardHeader>
              <CardTitle as="h3">{t('fields.deathPlaceAddr')}</CardTitle>
            </CardHeader>
            <CardContent>
              <AddressCascade
                idPrefix="dp"
                value={data.deathPlaceAddress}
                onChange={(next) => updateData({ deathPlaceAddress: next })}
                errors={{
                  country: errors['dp-country'],
                  division: errors['dp-division'] ?? errors['dp-foreign-city'],
                  district: errors['dp-district'],
                  upazila: errors['dp-upazila'],
                  union: errors['dp-union'],
                  postOfficeBn: errors['dp-post-bn'],
                  postOfficeEn: errors['dp-post-en'],
                  villageBn: errors['dp-village-bn'],
                  villageEn: errors['dp-village-en'],
                }}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle as="h3">{tBirth('fields.permanentAddrTitle')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <Checkbox
                checked={data.sameAsDeathPlace}
                onCheckedChange={(v) => updateData({ sameAsDeathPlace: v === true })}
                label={t('fields.sameAsDeathPlace')}
              />
              {!data.sameAsDeathPlace ? (
                <AddressCascade
                  idPrefix="dperm"
                  value={data.permanentAddress}
                  onChange={(next) => updateData({ permanentAddress: next })}
                  errors={{
                    country: errors['dperm-country'],
                    division: errors['dperm-division'] ?? errors['dperm-foreign-city'],
                    district: errors['dperm-district'],
                    upazila: errors['dperm-upazila'],
                    union: errors['dperm-union'],
                    postOfficeBn: errors['dperm-post-bn'],
                    postOfficeEn: errors['dperm-post-en'],
                    villageBn: errors['dperm-village-bn'],
                    villageEn: errors['dperm-village-en'],
                  }}
                />
              ) : null}
            </CardContent>
          </Card>
        </div>
      ) : null}

      {/* STEP 4: Informant Details */}
      {wizard.stepIndex === 3 ? (
        <div className="space-y-5">
          <PrivacyReassurance title={tWiz('privacy.title')} body={tWiz('privacy.body')} />
          <Card>
            <CardContent className="grid gap-5 p-6 md:grid-cols-2">
              <Select
                id="inf-relation"
                label={t('fields.informantRelation')}
                options={informantRelationOptions}
                value={data.informantRelation}
                error={errors['inf-relation']}
                required
                onValueChange={(val) => {
                  updateData({ informantRelation: val });
                  clearFieldError('inf-relation');
                }}
              />

              <Input
                id="inf-nid"
                label={t('fields.informantNid')}
                inputMode="numeric"
                value={formatDigits(data.informantNid, locale)}
                error={errors['inf-nid']}
                required
                className="font-mono tabular-nums"
                onChange={(e) => {
                  const clean = normalizeAsciiDigits(e.target.value)
                    .replace(/\D/g, '')
                    .slice(0, 17);
                  updateData({ informantNid: clean });
                  clearFieldError('inf-nid');
                }}
              />

              <Input
                id="inf-name-bn"
                label={t('fields.informantNameBn')}
                value={data.informantNameBn}
                error={errors['inf-name-bn']}
                required
                onChange={(e) => {
                  updateData({ informantNameBn: e.target.value });
                  clearFieldError('inf-name-bn');
                }}
              />

              <Input
                id="inf-name-en"
                label={t('fields.informantNameEn')}
                value={data.informantNameEn}
                error={errors['inf-name-en']}
                required
                onChange={(e) => {
                  updateData({ informantNameEn: e.target.value });
                  clearFieldError('inf-name-en');
                }}
              />
            </CardContent>
          </Card>
        </div>
      ) : null}

      {/* STEP 5: Documents */}
      {wizard.stepIndex === 4 ? (
        <Card>
          <CardContent className="space-y-4 p-6">
            <FileUpload
              id="death-documents"
              label={tBirth('fields.docUploadLabel')}
              hint={tBirth('fields.docUploadHint')}
              categoryLabel={tBirth('fields.docCategoryLabel')}
              categoryOptions={docCategoryOptions}
              files={data.documents}
              error={errors['death-documents']}
              onFilesChange={(nextFiles) => {
                updateData({ documents: nextFiles });
                clearFieldError('death-documents');
              }}
            />

            <div className="border-border-subtle border-t pt-4">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  const demoFile = {
                    id: `demo-death-doc-${Date.now()}`,
                    name: 'demo-hospital-death-certificate.pdf',
                    sizeBytes: 412_000,
                    type: 'PDF',
                    category: 'medical',
                    categoryLabel: t('fields.docCategories.medical'),
                    progress: 100,
                  };
                  updateData({ documents: [...data.documents, demoFile] });
                  clearFieldError('death-documents');
                }}
              >
                <FilePlus2 className="h-4 w-4" aria-hidden="true" />
                <span>{t('fields.addDemoDeathDocBtn')}</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {/* STEP 6: Review & OTP */}
      {wizard.stepIndex === 5 ? (
        <div className="space-y-6">
          <Card>
            <CardContent className="divide-border-subtle divide-y p-6">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4">
                <div className="space-y-1 text-sm">
                  <h3 className="text-text-primary text-base font-bold">
                    {t('steps.deceased.title')}
                  </h3>
                  <p className="text-text-primary font-semibold">
                    {data.deceasedNameBn} / {data.deceasedNameEn}
                  </p>
                  <p className="text-text-secondary">
                    UBRN:{' '}
                    <span className="font-mono">{formatDigits(data.deceasedBrn, locale)}</span> ·{' '}
                    {t('fields.deceasedDob')}: {dobDisplay}
                  </p>
                </div>
                <Button size="sm" variant="outline" onClick={() => wizard.goToStep(0)}>
                  <Edit3 className="h-4 w-4" aria-hidden="true" />
                  <span>{tWiz('review.editSection')}</span>
                </Button>
              </div>

              <div className="flex flex-wrap items-start justify-between gap-3 py-4">
                <div className="space-y-1 text-sm">
                  <h3 className="text-text-primary text-base font-bold">
                    {t('steps.event.title')}
                  </h3>
                  <p className="text-text-secondary">
                    {t('fields.dateOfDeath')}: <strong>{dodDisplay}</strong> ·{' '}
                    {causeOptions.find((c) => c.value === data.causeOfDeath)?.label}
                  </p>
                </div>
                <Button size="sm" variant="outline" onClick={() => wizard.goToStep(1)}>
                  <Edit3 className="h-4 w-4" aria-hidden="true" />
                  <span>{tWiz('review.editSection')}</span>
                </Button>
              </div>

              <div className="flex flex-wrap items-start justify-between gap-3 py-4">
                <div className="space-y-1 text-sm">
                  <h3 className="text-text-primary text-base font-bold">
                    {t('steps.addresses.title')}
                  </h3>
                  <p className="text-text-secondary">
                    <strong>{t('fields.deathPlaceAddr')}:</strong>{' '}
                    {formatAddrSummary(data.deathPlaceAddress)}
                  </p>
                  <p className="text-text-secondary">
                    <strong>{tBirth('fields.permanentAddrTitle')}:</strong>{' '}
                    {formatAddrSummary(effectivePermanent)}
                  </p>
                </div>
                <Button size="sm" variant="outline" onClick={() => wizard.goToStep(2)}>
                  <Edit3 className="h-4 w-4" aria-hidden="true" />
                  <span>{tWiz('review.editSection')}</span>
                </Button>
              </div>

              <div className="flex flex-wrap items-start justify-between gap-3 py-4">
                <div className="space-y-1 text-sm">
                  <h3 className="text-text-primary text-base font-bold">
                    {t('steps.informant.title')}
                  </h3>
                  <p className="text-text-secondary">
                    {data.informantNameBn} ({data.informantNameEn}) · NID:{' '}
                    <span className="font-mono">{formatDigits(data.informantNid, locale)}</span>
                  </p>
                </div>
                <Button size="sm" variant="outline" onClick={() => wizard.goToStep(3)}>
                  <Edit3 className="h-4 w-4" aria-hidden="true" />
                  <span>{tWiz('review.editSection')}</span>
                </Button>
              </div>

              <div className="flex flex-wrap items-start justify-between gap-3 pt-4">
                <div className="space-y-1 text-sm">
                  <h3 className="text-text-primary text-base font-bold">
                    {t('steps.documents.title')}
                  </h3>
                  <p className="text-text-secondary">
                    {data.documents.map((f) => f.name).join(', ') || tWiz('review.notProvided')}
                  </p>
                </div>
                <Button size="sm" variant="outline" onClick={() => wizard.goToStep(4)}>
                  <Edit3 className="h-4 w-4" aria-hidden="true" />
                  <span>{tWiz('review.editSection')}</span>
                </Button>
              </div>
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
                  id="death-mobile"
                  label={tWiz('otp.mobileLabel')}
                  placeholder={tWiz('otp.mobilePlaceholder')}
                  hint={tWiz('otp.mobileHint')}
                  inputMode="numeric"
                  value={formatDigits(data.mobile, locale)}
                  error={errors['death-mobile']}
                  required
                  className="font-mono tabular-nums"
                  onChange={(e) => {
                    const clean = normalizeAsciiDigits(e.target.value)
                      .replace(/\D/g, '')
                      .slice(0, 11);
                    updateData({ mobile: clean, otpVerified: false });
                    clearFieldError('death-mobile');
                  }}
                />
                <Input
                  id="death-email"
                  type="email"
                  label={tWiz('otp.emailLabel')}
                  placeholder={tWiz('otp.emailPlaceholder')}
                  value={data.email}
                  error={errors['death-email']}
                  required={isMission}
                  onChange={(e) => {
                    updateData({ email: e.target.value });
                    clearFieldError('death-email');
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
                        id="death-otp"
                        mode="otp"
                        label={tWiz('otp.otpInputLabel')}
                        value={data.otpCode}
                        error={otpError ?? errors['death-otp']}
                        required
                        onChange={(next) => {
                          updateData({ otpCode: next });
                          setOtpError(undefined);
                          clearFieldError('death-otp');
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
              ) : errors['death-otp'] ? (
                <Alert variant="error" title={errors['death-otp']} />
              ) : null}
            </CardContent>
          </Card>
        </div>
      ) : null}

      {/* STEP 7: Confirmation */}
      {wizard.stepIndex === 6 ? (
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
                  {isPaidDemo || feeBdt === 0 ? (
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
                    {formatDigits(DEMO_DEATH_APP_ID, locale)}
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
                  <BarcodePlaceholder code={DEMO_DEATH_APP_ID} />
                </div>
              </div>

              <div className="border-border-subtle bg-canvas grid gap-4 rounded-[var(--radius-md)] border p-5 text-sm sm:grid-cols-2">
                <div>
                  <p className="text-text-muted text-xs font-semibold">
                    {t('fields.deceasedNameBn')}
                  </p>
                  <p className="text-text-primary font-bold">{data.deceasedNameBn}</p>
                </div>
                <div>
                  <p className="text-text-muted text-xs font-semibold">
                    {t('fields.deceasedNameEn')}
                  </p>
                  <p className="text-text-primary font-bold">{data.deceasedNameEn}</p>
                </div>
                <div>
                  <p className="text-text-secondary text-xs font-semibold">
                    {t('fields.dateOfDeathLabel')}
                  </p>
                  <p className="text-text-primary font-medium">{dodDisplay}</p>
                </div>
                <div>
                  <p className="text-text-muted text-xs font-semibold">
                    {t('fields.informantNameBn')}
                  </p>
                  <p className="text-text-primary font-medium">
                    {data.informantNameBn} ({data.informantNameEn})
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-text-muted text-xs font-semibold">
                    {t('fields.deathPlaceAddr')}
                  </p>
                  <p className="text-text-primary font-medium">
                    {formatAddrSummary(data.deathPlaceAddress)}
                  </p>
                </div>
              </div>

              <div className="no-print border-border-subtle flex flex-wrap gap-3 border-t pt-5">
                <Button asChild variant="primary">
                  <Link
                    href="/pay"
                    onClick={() =>
                      setPayHandoff({
                        appId: DEMO_DEATH_APP_ID,
                        fee: feeBdt,
                        kind: 'death',
                        mission: isMission,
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
                    id: 'dn1',
                    title: tWiz('confirmation.nextStep1Title'),
                    description: tWiz('confirmation.nextStep1Desc'),
                    state: 'completed',
                  },
                  {
                    id: 'dn2',
                    title: tWiz('confirmation.nextStep2Title'),
                    description: tWiz('confirmation.nextStep2Desc'),
                    state: isPaidDemo || feeBdt === 0 ? 'completed' : 'current',
                  },
                  {
                    id: 'dn3',
                    title: tWiz('confirmation.nextStep3Title'),
                    description: tWiz('confirmation.nextStep3Desc'),
                    state: isPaidDemo || feeBdt === 0 ? 'current' : 'pending',
                  },
                  {
                    id: 'dn4',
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
