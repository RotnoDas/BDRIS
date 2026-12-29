'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  CheckCircle2,
  ChevronDown,
  Copy,
  CreditCard,
  Edit3,
  FilePlus2,
  Keyboard,
  Printer,
  RotateCcw,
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
import { HelpTooltip, PrivacyReassurance } from '@/components/ui/help-tooltip';
import { Input } from '@/components/ui/input';
import { RadioGroup } from '@/components/ui/radio';
import { SegmentedNumberInput } from '@/components/ui/segmented-number-input';
import { Select } from '@/components/ui/select';
import { StatusChip } from '@/components/ui/status-chip';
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
  computeBirthAgeCategoryFromIsoDate,
  computeFeeTierFromIsoDate,
  formatResolvedFee,
  isBirthSelfApplicationAllowed,
  resolveBirthEligibilityPlan,
  resolveRegistrationFee,
} from '@/lib/registration-rules';
import {
  mapAssistantRelationToBirthWizard,
  resolveBirthWizardFeeGuidance,
  type BirthApplyHandoffContext,
} from '@/lib/registration-assistant';
import { isValidBdMobile } from '@/lib/validation';
import {
  birthStep1Schema,
  birthStep2Schema,
  birthStep3Schema,
  birthStep5Schema,
  birthStep6Schema,
  birthStep7Schema,
  INITIAL_BIRTH_DATA,
  SAMPLE_BIRTH_DATA,
  validateAddressObject,
  type BirthFormData,
} from './birth-schema';
import { LiveCertificatePreview } from './live-certificate-preview';

const BIRTH_DRAFT_KEY = 'bdris.draft.birth.v1';
const DEMO_APP_ID = 'BDRIS-2026-BR-10421';
const DEMO_OTP = '123456';

export function BirthWizard({
  incomingContext = {},
}: {
  incomingContext?: BirthApplyHandoffContext;
} = {}) {
  const locale = useLocale() as Locale;
  const t = useTranslations('birthWizard');
  const tWiz = useTranslations('wizard');
  const tFee = useTranslations('feeFinder');
  const tBirthSvc = useTranslations('birthService.guide');
  const tCommon = useTranslations('common');
  const tNav = useTranslations('nav');
  const { toast } = useToast();

  const [activePreliminaryContext, setActivePreliminaryContext] =
    React.useState<BirthApplyHandoffContext>(() => ({ ...incomingContext }));
  const [otpSent, setOtpSent] = React.useState(false);
  const [otpError, setOtpError] = React.useState<string | undefined>();
  const [mobileSummaryOpen, setMobileSummaryOpen] = React.useState(false);
  const isPaidDemo = useIsDemoPaid(DEMO_APP_ID);

  const incomingPatch = React.useMemo<Partial<BirthFormData>>(() => {
    const patch: Partial<BirthFormData> = {};
    if (incomingContext.officeType) {
      patch.officeType = incomingContext.officeType;
    }
    const mappedApplicant = mapAssistantRelationToBirthWizard(
      incomingContext.applicantRelationship,
      incomingContext.ageGroup,
    );
    if (mappedApplicant.applicantType) {
      patch.applicantType = mappedApplicant.applicantType;
    }
    if (mappedApplicant.applicantRelation) {
      patch.applicantRelation = mappedApplicant.applicantRelation;
    }
    return patch;
  }, [incomingContext]);

  const incomingContextSummary = React.useMemo(() => {
    const parts: string[] = [];
    if (incomingContext.ageGroup) {
      parts.push(tBirthSvc(`age.${incomingContext.ageGroup}`));
    }
    if (incomingContext.officeType) {
      parts.push(tBirthSvc(`location.${incomingContext.officeType}`));
    }
    if (incomingContext.applicantRelationship) {
      parts.push(tBirthSvc(`relation.${incomingContext.applicantRelationship}`));
    }
    return parts.join(' · ') || undefined;
  }, [incomingContext, tBirthSvc]);

  const clearPreliminaryContext = React.useCallback(() => {
    setActivePreliminaryContext({});
  }, []);

  const translateErr = React.useCallback((code: string) => tWiz(`validation.${code}`), [tWiz]);

  const steps = React.useMemo<readonly WizardStepConfig<BirthFormData>[]>(
    () => [
      {
        id: 'office',
        shortTitle: t('steps.office.short'),
        title: t('steps.office.title'),
        description: t('steps.office.desc'),
        estimatedMinutes: 1,
        schema: birthStep1Schema,
        pathToFieldId: {
          officeType: 'birth-office-type',
          missionCountry: 'birth-mission-country',
        },
        translateError: translateErr,
      },
      {
        id: 'person',
        shortTitle: t('steps.person.short'),
        title: t('steps.person.title'),
        description: t('steps.person.desc'),
        estimatedMinutes: 2,
        schema: birthStep2Schema,
        pathToFieldId: {
          firstNameBn: 'birth-first-bn',
          lastNameBn: 'birth-last-bn',
          firstNameEn: 'birth-first-en',
          lastNameEn: 'birth-last-en',
          dob: 'birth-dob',
          gender: 'birth-gender',
          childOrder: 'birth-child-order',
        },
        translateError: translateErr,
      },
      {
        id: 'parents',
        shortTitle: t('steps.parents.short'),
        title: t('steps.parents.title'),
        description: t('steps.parents.desc'),
        estimatedMinutes: 2,
        schema: birthStep3Schema,
        pathToFieldId: {
          'father.brn': 'father-brn',
          'father.dob': 'father-dob',
          'father.nameBn': 'father-name-bn',
          'father.nameEn': 'father-name-en',
          'father.nationality': 'father-nationality',
          'father.nid': 'father-nid',
          'mother.brn': 'mother-brn',
          'mother.dob': 'mother-dob',
          'mother.nameBn': 'mother-name-bn',
          'mother.nameEn': 'mother-name-en',
          'mother.nationality': 'mother-nationality',
          'mother.nid': 'mother-nid',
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
            ...validateAddressObject(d.birthplaceAddress, 'bp', translateErr),
          };
          if (!d.sameAsBirthplace) {
            Object.assign(
              allErrors,
              validateAddressObject(d.permanentAddress, 'perm', translateErr),
            );
          }
          if (!d.sameAsPermanent) {
            Object.assign(allErrors, validateAddressObject(d.presentAddress, 'pres', translateErr));
          }
          return allErrors;
        },
      },
      {
        id: 'applicant',
        shortTitle: t('steps.applicant.short'),
        title: t('steps.applicant.title'),
        description: t('steps.applicant.desc'),
        estimatedMinutes: 1,
        schema: birthStep5Schema,
        pathToFieldId: {
          applicantType: 'birth-applicant-type',
          applicantRelation: 'birth-applicant-relation',
          applicantNameBn: 'birth-applicant-name-bn',
          applicantNameEn: 'birth-applicant-name-en',
          applicantNid: 'birth-applicant-nid',
        },
        translateError: translateErr,
      },
      {
        id: 'documents',
        shortTitle: t('steps.documents.short'),
        title: t('steps.documents.title'),
        description: t('steps.documents.desc'),
        estimatedMinutes: 1,
        schema: birthStep6Schema,
        pathToFieldId: {
          documents: 'birth-documents',
        },
        translateError: translateErr,
      },
      {
        id: 'review',
        shortTitle: t('steps.review.short'),
        title: t('steps.review.title'),
        description: t('steps.review.desc'),
        estimatedMinutes: 1,
        schema: birthStep7Schema,
        pathToFieldId: {
          mobile: 'birth-mobile',
          email: 'birth-email',
          otpCode: 'birth-otp',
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

  const wizard = useWizard<BirthFormData>({
    storageKey: BIRTH_DRAFT_KEY,
    initialData: INITIAL_BIRTH_DATA,
    incomingPatch,
    incomingContextSummary,
    onDiscardIncomingContext: clearPreliminaryContext,
    steps,
    onSubmitFinal: (finalData) => {
      const mission = OVERSEAS_MISSIONS.find((m) => m.id === finalData.missionCountry);
      const finalFeeRule = resolveRegistrationFee(
        computeFeeTierFromIsoDate(finalData.dob),
        finalData.officeType === 'mission' ? 'mission' : 'domestic',
      );
      const finalFee = finalFeeRule.amount;
      const geoBn = resolveGeoLabel(finalData.birthplaceAddress, 'bn');
      const geoEn = resolveGeoLabel(finalData.birthplaceAddress, 'en');
      recordDemoApplication({
        id: DEMO_APP_ID,
        kind: 'birth',
        applicantNameBn: `${finalData.firstNameBn} ${finalData.lastNameBn}`.trim(),
        applicantNameEn: `${finalData.firstNameEn} ${finalData.lastNameEn}`.trim(),
        submittedDateIso: new Date().toISOString().slice(0, 10),
        dobIso: finalData.dob || '2026-11-15',
        officeBn:
          finalData.officeType === 'mission' && mission
            ? mission.missionBn
            : [geoBn.union, geoBn.upazila, geoBn.district].filter(Boolean).join(', ') ||
              'ঢাকা উত্তর সিটি কর্পোরেশন (নমুনা)',
        officeEn:
          finalData.officeType === 'mission' && mission
            ? mission.missionEn
            : [geoEn.union, geoEn.upazila, geoEn.district].filter(Boolean).join(', ') ||
              'Dhaka North City Corporation (Sample)',
        status: finalFee === 0 ? 'inReview' : 'pending',
        feeBdt: finalFee,
        feePaid: finalFee === 0,
      });
    },
  });

  const { data, errors, updateData, clearFieldError } = wizard;

  const isMission = data.officeType === 'mission';
  const hasValidDob = parseIsoDate(data.dob) !== null;
  const effectiveAgeCategory = hasValidDob
    ? computeBirthAgeCategoryFromIsoDate(data.dob)
    : activePreliminaryContext.ageGroup ?? null;
  const canApplySelf =
    effectiveAgeCategory === null ? true : isBirthSelfApplicationAllowed(effectiveAgeCategory);

  const feeGuidance = resolveBirthWizardFeeGuidance({
    dob: data.dob,
    officeType: data.officeType,
    preliminaryAgeGroup: activePreliminaryContext.ageGroup,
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

  const childOrderOptions = React.useMemo(
    () =>
      Array.from({ length: 11 }, (_, idx) => ({
        value: String(idx + 1),
        label: formatNumber(idx + 1, locale),
      })),
    [locale],
  );

  const nationalityOptions = [
    { value: 'BD', label: t('fields.natBangladeshi') },
    { value: 'OTHER', label: t('fields.natOther') },
  ];

  const missionOptions = React.useMemo(
    () =>
      OVERSEAS_MISSIONS.map((m) => ({
        value: m.id,
        label: `${m[locale]} — ${locale === 'bn' ? m.missionBn : m.missionEn}`,
      })),
    [locale],
  );

  const selectedMission = OVERSEAS_MISSIONS.find((m) => m.id === data.missionCountry);

  const docCategoryOptions = [
    { value: 'epi', label: t('fields.docCategories.epi') },
    { value: 'hospital', label: t('fields.docCategories.hospital') },
    { value: 'parentId', label: t('fields.docCategories.parentId') },
    { value: 'academic', label: t('fields.docCategories.academic') },
    { value: 'address', label: t('fields.docCategories.address') },
  ];

  const relationOptions = [
    { value: 'grandfather', label: t('fields.relGrandfather') },
    { value: 'grandmother', label: t('fields.relGrandmother') },
    { value: 'maternalGrandfather', label: t('fields.relMaternalGrandfather') },
    { value: 'maternalGrandmother', label: t('fields.relMaternalGrandmother') },
    { value: 'guardian', label: t('fields.relGuardian') },
    { value: 'other', label: t('fields.relOther') },
  ];

  const fillCurrentStepDemo = () => {
    const idx = wizard.stepIndex;
    wizard.setErrors({});
    if (idx === 0) {
      updateData({ officeType: SAMPLE_BIRTH_DATA.officeType, missionCountry: '' });
    } else if (idx === 1) {
      updateData({
        firstNameBn: SAMPLE_BIRTH_DATA.firstNameBn,
        lastNameBn: SAMPLE_BIRTH_DATA.lastNameBn,
        firstNameEn: SAMPLE_BIRTH_DATA.firstNameEn,
        lastNameEn: SAMPLE_BIRTH_DATA.lastNameEn,
        dob: SAMPLE_BIRTH_DATA.dob,
        gender: SAMPLE_BIRTH_DATA.gender,
        childOrder: SAMPLE_BIRTH_DATA.childOrder,
      });
    } else if (idx === 2) {
      updateData({
        father: { ...SAMPLE_BIRTH_DATA.father },
        mother: { ...SAMPLE_BIRTH_DATA.mother },
      });
    } else if (idx === 3) {
      updateData({
        birthplaceAddress: { ...SAMPLE_BIRTH_DATA.birthplaceAddress },
        sameAsBirthplace: true,
        permanentAddress: { ...SAMPLE_BIRTH_DATA.permanentAddress },
        sameAsPermanent: true,
        presentAddress: { ...SAMPLE_BIRTH_DATA.presentAddress },
      });
    } else if (idx === 4) {
      updateData({ applicantType: 'father' });
    } else if (idx === 5) {
      updateData({
        documents: [
          {
            id: 'demo-epi-card',
            name: 'demo-epi-vaccination-card.pdf',
            sizeBytes: 384_000,
            type: 'PDF',
            category: 'epi',
            categoryLabel: t('fields.docCategories.epi'),
            progress: 100,
          },
        ],
      });
    } else if (idx === 6) {
      updateData({
        mobile: SAMPLE_BIRTH_DATA.mobile,
        email: SAMPLE_BIRTH_DATA.email,
        otpCode: DEMO_OTP,
        otpVerified: true,
      });
      setOtpSent(true);
      setOtpError(undefined);
    }
  };

  const handleSendOtp = () => {
    if (!isValidBdMobile(data.mobile)) {
      wizard.setErrors({ ...errors, 'birth-mobile': tWiz('validation.mobileInvalid') });
      return;
    }
    clearFieldError('birth-mobile');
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
    clearFieldError('birth-otp');
    updateData({ otpVerified: true });
    toast({
      variant: 'success',
      title: tWiz('otp.verifiedTitle'),
    });
  };

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(DEMO_APP_ID);
    } catch {
      // Ignore clipboard permission errors in non-secure contexts
    }
    toast({
      variant: 'success',
      title: tWiz('confirmation.copiedToast'),
      description: formatDigits(DEMO_APP_ID, locale),
    });
  };

  const effectivePermanent: AddressValue = data.sameAsBirthplace
    ? data.birthplaceAddress
    : data.permanentAddress;
  const effectivePresent: AddressValue = data.sameAsPermanent
    ? effectivePermanent
    : data.presentAddress;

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

  const officeTypeLabel =
    data.officeType === 'birthplace'
      ? t('fields.officeBirthplace')
      : data.officeType === 'permanent'
        ? t('fields.officePermanent')
        : data.officeType === 'mission'
          ? t('fields.officeMission')
          : t('sidebar.officePending');

  const genderLabel =
    data.gender === 'male'
      ? t('fields.genderMale')
      : data.gender === 'female'
        ? t('fields.genderFemale')
        : data.gender === 'third'
          ? t('fields.genderThird')
          : tWiz('review.notProvided');

  const ageBracketKey =
    feeGuidance.scope === 'mission'
      ? 'abroad'
      : feeGuidance.tier === '46dTo5y'
        ? 'age46dTo5y'
        : feeGuidance.tier === 'over5y'
          ? 'ageOver5y'
          : 'age0to45';

  const isPost2001Birth = React.useMemo(() => {
    const parsed = parseIsoDate(data.dob);
    return !parsed || parsed >= new Date(2001, 0, 1);
  }, [data.dob]);

  const contextualSidebar = (
    <>
      <LiveCertificatePreview
        data={data}
        genderLabel={genderLabel}
        officeTypeLabel={officeTypeLabel}
      />

      <Card accentTop>
        <CardHeader className="pb-3">
          <CardTitle as="h3" className="text-base">
            {t('sidebar.title')}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <div
            data-fee-guidance-status={feeGuidance.status}
            className="border-brand-tint-border bg-brand-tint rounded-[var(--radius-sm)] border p-3.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <p className="text-brand-primary text-xs font-bold tracking-wider uppercase">
                {t('sidebar.feeTitle')}
              </p>
              {feeGuidance.status === 'preliminary' ? (
                <span className="border-warning-border bg-warning-bg text-warning rounded-full border px-2 py-0.5 text-[10px] font-bold">
                  {t('sidebar.feePreliminaryBadge')}
                </span>
              ) : null}
            </div>

            {feeGuidance.status === 'pending' ? (
              <p className="text-text-primary mt-1.5 text-xs leading-relaxed font-medium">
                {t('sidebar.feePendingNote')}
              </p>
            ) : (
              <>
                <p className="text-brand-primary mt-0.5 font-serif text-2xl font-bold tabular-nums [html[data-contrast=high]_&]:text-white">
                  {feeDisplay}
                </p>
                <p className="text-text-secondary mt-1 text-xs">
                  {feeGuidance.status === 'preliminary' ? (
                    t('sidebar.feePreliminaryNote')
                  ) : (
                    <>
                      {t('sidebar.ageBracket')}:{' '}
                      <strong>{tFee(`brackets.${ageBracketKey}.tab`)}</strong>
                    </>
                  )}
                </p>
              </>
            )}
          </div>

          <div className="border-border-subtle space-y-2 border-t pt-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-text-secondary">{t('sidebar.officeSelected')}</span>
              <span className="text-text-primary text-right font-semibold">{officeTypeLabel}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-text-secondary">{t('sidebar.docsAttached')}</span>
              <span className="text-text-primary font-semibold tabular-nums">
                {formatNumber(data.documents.length, locale)}
              </span>
            </div>
          </div>

          <p className="border-border-subtle text-text-secondary border-t pt-3 text-xs leading-relaxed">
            {t('sidebar.demoNote')}
          </p>
        </CardContent>
      </Card>
    </>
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
              {t('sidebar.feeTitle')} · {officeTypeLabel}
            </span>
          ) : (
            <>
              <span className="text-brand-primary font-bold tabular-nums">
                {t('sidebar.feeTitle')}: {feeDisplay}
              </span>
              <span className="text-text-secondary text-xs">
                ·{' '}
                {feeGuidance.status === 'preliminary'
                  ? t('sidebar.feePreliminaryBadge')
                  : tFee(`brackets.${ageBracketKey}.tab`)}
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
              {t('sidebar.feePendingNote')}
            </p>
          ) : feeGuidance.status === 'preliminary' ? (
            <p className="text-text-secondary leading-relaxed">
              {t('sidebar.feePreliminaryNote')}
            </p>
          ) : null}
          <div className="flex justify-between gap-2">
            <span className="text-text-secondary">{t('sidebar.officeSelected')}</span>
            <span className="text-text-primary font-semibold">{officeTypeLabel}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-text-secondary">{t('sidebar.docsAttached')}</span>
            <span className="text-text-primary font-semibold tabular-nums">
              {formatNumber(data.documents.length, locale)}
            </span>
          </div>
          <p className="text-text-secondary pt-1">{t('sidebar.demoNote')}</p>
        </div>
      ) : null}
    </div>
  );

  const step6DocPlan = React.useMemo(
    () =>
      resolveBirthEligibilityPlan({
        ageGroup: effectiveAgeCategory ?? '0to45',
        birthPlace:
          activePreliminaryContext.birthLocation ??
          (data.birthplaceAddress.country !== 'BD' ? 'abroad' : 'hospital'),
        relation:
          data.applicantType === 'self'
            ? 'self'
            : data.applicantType === 'other'
              ? 'guardian'
              : 'parent',
        location: data.officeType || 'birthplace',
      }),
    [
      effectiveAgeCategory,
      activePreliminaryContext.birthLocation,
      data.birthplaceAddress.country,
      data.applicantType,
      data.officeType,
    ],
  );

  const dobDisplay = parseIsoDate(data.dob)
    ? formatDate(parseIsoDate(data.dob)!, locale)
    : formatDigits(data.dob, locale);

  return (
    <WizardShell
      breadcrumbs={[
        { label: tCommon('home'), href: '/' },
        { label: tNav('birthService'), href: '/services/birth' },
        { label: t('pageTitle') },
      ]}
      pageTitle={t('pageTitle')}
      pageLead={t('pageLead')}
      steps={steps}
      wizard={wizard}
      onFillStepDemo={wizard.stepIndex < 7 ? fillCurrentStepDemo : undefined}
      sidebar={contextualSidebar}
      mobileSummary={mobileSummaryBar}
    >
      {/* STEP 1: Office Type */}
      {wizard.stepIndex === 0 ? (
        <Card>
          <CardContent className="space-y-5 p-4 sm:p-6">
            <RadioGroup
              variant="cards"
              legend={t('fields.officeLegend')}
              value={data.officeType}
              error={errors['birth-office-type']}
              required
              onValueChange={(val) => {
                updateData({ officeType: val as BirthFormData['officeType'] });
                clearFieldError('birth-office-type');
              }}
              options={[
                {
                  value: 'birthplace',
                  label: t('fields.officeBirthplace'),
                  description: t('fields.officeBirthplaceDesc'),
                },
                {
                  value: 'permanent',
                  label: t('fields.officePermanent'),
                  description: t('fields.officePermanentDesc'),
                },
                {
                  value: 'mission',
                  label: t('fields.officeMission'),
                  description: t('fields.officeMissionDesc'),
                },
              ]}
            />

            {data.officeType === 'mission' ? (
              <div className="border-border-subtle bg-canvas grid gap-4 rounded-[var(--radius-md)] border p-4 md:grid-cols-2">
                <Select
                  id="birth-mission-country"
                  label={t('fields.missionCountryLabel')}
                  options={missionOptions}
                  value={data.missionCountry}
                  error={errors['birth-mission-country']}
                  required
                  onValueChange={(val) => {
                    updateData({ missionCountry: val });
                    clearFieldError('birth-mission-country');
                  }}
                />
                <Input
                  id="birth-mission-office"
                  label={t('fields.missionOfficeAuto')}
                  value={
                    selectedMission
                      ? locale === 'bn'
                        ? selectedMission.missionBn
                        : selectedMission.missionEn
                      : ''
                  }
                  disabled
                />
              </div>
            ) : null}
          </CardContent>
        </Card>
      ) : null}

      {/* STEP 2: Person's Details */}
      {wizard.stepIndex === 1 ? (
        <div className="space-y-3 sm:space-y-4">
          <PrivacyReassurance title={tWiz('privacy.title')} body={tWiz('privacy.body')} />

          <Card>
            <CardContent className="grid gap-4 p-4 sm:gap-5 sm:p-6 md:grid-cols-2">
              <div className="border-brand-tint-border bg-brand-tint/55 flex items-center gap-2 rounded-[var(--radius-sm)] border px-3 py-1.5 text-xs font-medium text-text-primary md:col-span-2">
                <Keyboard className="text-brand-primary h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t('fields.banglaTypingHint')}</span>
              </div>
              <Input
                id="birth-first-bn"
                label={t('fields.firstNameBn')}
                placeholder={t('fields.firstNameBnPh')}
                value={data.firstNameBn}
                error={errors['birth-first-bn']}
                required
                onChange={(e) => {
                  updateData({ firstNameBn: e.target.value });
                  clearFieldError('birth-first-bn');
                }}
              />
              <Input
                id="birth-last-bn"
                label={t('fields.lastNameBn')}
                placeholder={t('fields.lastNameBnPh')}
                value={data.lastNameBn}
                error={errors['birth-last-bn']}
                required
                onChange={(e) => {
                  updateData({ lastNameBn: e.target.value });
                  clearFieldError('birth-last-bn');
                }}
              />
              <Input
                id="birth-first-en"
                label={t('fields.firstNameEn')}
                placeholder={t('fields.firstNameEnPh')}
                value={data.firstNameEn}
                error={errors['birth-first-en']}
                required
                onChange={(e) => {
                  updateData({ firstNameEn: e.target.value });
                  clearFieldError('birth-first-en');
                }}
              />
              <Input
                id="birth-last-en"
                label={t('fields.lastNameEn')}
                placeholder={t('fields.lastNameEnPh')}
                value={data.lastNameEn}
                error={errors['birth-last-en']}
                required
                onChange={(e) => {
                  updateData({ lastNameEn: e.target.value });
                  clearFieldError('birth-last-en');
                }}
              />

              <AccessibleDateInput
                id="birth-dob"
                label={t('fields.dob')}
                value={data.dob}
                error={errors['birth-dob']}
                required
                onChange={(next) => {
                  const nextParsed = parseIsoDate(next);
                  const nextAge = nextParsed ? computeBirthAgeCategoryFromIsoDate(next) : null;
                  const resetSelf =
                    nextAge !== null &&
                    !isBirthSelfApplicationAllowed(nextAge) &&
                    data.applicantType === 'self';
                  updateData(resetSelf ? { dob: next, applicantType: '' } : { dob: next });
                  clearFieldError('birth-dob');
                }}
              />

              <Select
                id="birth-gender"
                label={t('fields.gender')}
                value={data.gender}
                error={errors['birth-gender']}
                required
                options={[
                  { value: 'male', label: t('fields.genderMale') },
                  { value: 'female', label: t('fields.genderFemale') },
                  { value: 'third', label: t('fields.genderThird') },
                ]}
                onValueChange={(val) => {
                  updateData({ gender: val as BirthFormData['gender'] });
                  clearFieldError('birth-gender');
                }}
              />

              <div className="md:col-span-2">
                <div className="mb-1 flex items-center gap-1">
                  <label
                    htmlFor="birth-child-order"
                    className="text-text-primary text-base font-semibold"
                  >
                    {t('fields.childOrder')}{' '}
                    <span className="text-error text-sm" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <HelpTooltip
                    label={t('fields.childOrderTooltipLabel')}
                    content={t('fields.childOrderTooltip')}
                  />
                </div>
                <Select
                  id="birth-child-order"
                  options={childOrderOptions}
                  value={data.childOrder}
                  error={errors['birth-child-order']}
                  required
                  className="max-w-xs"
                  onValueChange={(val) => {
                    updateData({ childOrder: val });
                    clearFieldError('birth-child-order');
                  }}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      ) : null}

      {/* STEP 3: Parents' Details */}
      {wizard.stepIndex === 2 ? (
        <div className="space-y-6">
          <PrivacyReassurance title={tWiz('privacy.title')} body={tWiz('privacy.body')} />

          <Alert
            variant={isPost2001Birth ? 'info' : 'success'}
            title={
              isPost2001Birth ? t('fields.rule2001PostTitle') : t('fields.rule2001PreTitle')
            }
            description={
              isPost2001Birth ? t('fields.rule2001PostBody') : t('fields.rule2001PreBody')
            }
          />

          {(['father', 'mother'] as const).map((role) => {
            const p = data[role];
            const sectionTitle =
              role === 'father' ? t('fields.fatherSection') : t('fields.motherSection');
            return (
              <Card key={role} accentTop>
                <CardHeader>
                  <CardTitle as="h3">{sectionTitle}</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-5 md:grid-cols-2">
                  <div className="md:col-span-2">
                    <SegmentedNumberInput
                      id={`${role}-brn`}
                      mode="ubrn"
                      label={t('fields.parentBrn')}
                      hint={t('fields.parentBrnHint')}
                      value={p.brn}
                      error={errors[`${role}-brn`]}
                      required
                      onChange={(next) => {
                        updateData({ [role]: { ...p, brn: next } });
                        clearFieldError(`${role}-brn`);
                      }}
                    />
                  </div>

                  <AccessibleDateInput
                    id={`${role}-dob`}
                    label={t('fields.parentDob')}
                    value={p.dob}
                    error={errors[`${role}-dob`]}
                    required
                    onChange={(next) => {
                      updateData({ [role]: { ...p, dob: next } });
                      clearFieldError(`${role}-dob`);
                    }}
                  />

                  <Select
                    id={`${role}-nationality`}
                    label={t('fields.nationality')}
                    options={nationalityOptions}
                    value={p.nationality}
                    error={errors[`${role}-nationality`]}
                    required
                    onValueChange={(val) => {
                      updateData({ [role]: { ...p, nationality: val } });
                      clearFieldError(`${role}-nationality`);
                    }}
                  />

                  <Input
                    id={`${role}-name-bn`}
                    label={t('fields.parentNameBn')}
                    value={p.nameBn}
                    error={errors[`${role}-name-bn`]}
                    required
                    onChange={(e) => {
                      updateData({ [role]: { ...p, nameBn: e.target.value } });
                      clearFieldError(`${role}-name-bn`);
                    }}
                  />

                  <Input
                    id={`${role}-name-en`}
                    label={t('fields.parentNameEn')}
                    value={p.nameEn}
                    error={errors[`${role}-name-en`]}
                    required
                    onChange={(e) => {
                      updateData({ [role]: { ...p, nameEn: e.target.value } });
                      clearFieldError(`${role}-name-en`);
                    }}
                  />

                  <Input
                    id={`${role}-nid`}
                    label={t('fields.parentNid')}
                    inputMode="numeric"
                    value={formatDigits(p.nid, locale)}
                    error={errors[`${role}-nid`]}
                    className="font-mono tabular-nums"
                    containerClassName="md:col-span-2"
                    onChange={(e) => {
                      const clean = normalizeAsciiDigits(e.target.value)
                        .replace(/\D/g, '')
                        .slice(0, 17);
                      updateData({ [role]: { ...p, nid: clean } });
                      clearFieldError(`${role}-nid`);
                    }}
                  />
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : null}

      {/* STEP 4: Addresses */}
      {wizard.stepIndex === 3 ? (
        <div className="space-y-6">
          <Card accentTop>
            <CardHeader>
              <CardTitle as="h3">{t('fields.birthplaceAddrTitle')}</CardTitle>
            </CardHeader>
            <CardContent>
              <AddressCascade
                idPrefix="bp"
                value={data.birthplaceAddress}
                onChange={(next) => updateData({ birthplaceAddress: next })}
                errors={{
                  country: errors['bp-country'],
                  division: errors['bp-division'] ?? errors['bp-foreign-city'],
                  district: errors['bp-district'],
                  upazila: errors['bp-upazila'],
                  union: errors['bp-union'],
                  postOfficeBn: errors['bp-post-bn'],
                  postOfficeEn: errors['bp-post-en'],
                  villageBn: errors['bp-village-bn'],
                  villageEn: errors['bp-village-en'],
                }}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle as="h3">{t('fields.permanentAddrTitle')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <Checkbox
                checked={data.sameAsBirthplace}
                onCheckedChange={(v) => updateData({ sameAsBirthplace: v === true })}
                label={t('fields.sameAsBirthplace')}
              />
              {!data.sameAsBirthplace ? (
                <AddressCascade
                  idPrefix="perm"
                  value={data.permanentAddress}
                  onChange={(next) => updateData({ permanentAddress: next })}
                  errors={{
                    country: errors['perm-country'],
                    division: errors['perm-division'] ?? errors['perm-foreign-city'],
                    district: errors['perm-district'],
                    upazila: errors['perm-upazila'],
                    union: errors['perm-union'],
                    postOfficeBn: errors['perm-post-bn'],
                    postOfficeEn: errors['perm-post-en'],
                    villageBn: errors['perm-village-bn'],
                    villageEn: errors['perm-village-en'],
                  }}
                />
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle as="h3">{t('fields.presentAddrTitle')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <Checkbox
                checked={data.sameAsPermanent}
                onCheckedChange={(v) => updateData({ sameAsPermanent: v === true })}
                label={t('fields.sameAsPermanent')}
              />
              {!data.sameAsPermanent ? (
                <AddressCascade
                  idPrefix="pres"
                  value={data.presentAddress}
                  onChange={(next) => updateData({ presentAddress: next })}
                  errors={{
                    country: errors['pres-country'],
                    division: errors['pres-division'] ?? errors['pres-foreign-city'],
                    district: errors['pres-district'],
                    upazila: errors['pres-upazila'],
                    union: errors['pres-union'],
                    postOfficeBn: errors['pres-post-bn'],
                    postOfficeEn: errors['pres-post-en'],
                    villageBn: errors['pres-village-bn'],
                    villageEn: errors['pres-village-en'],
                  }}
                />
              ) : null}
            </CardContent>
          </Card>
        </div>
      ) : null}

      {/* STEP 5: Applicant Details */}
      {wizard.stepIndex === 4 ? (
        <div className="space-y-5">
          <PrivacyReassurance title={tWiz('privacy.title')} body={tWiz('privacy.body')} />

          <Card>
            <CardContent className="space-y-6 p-6">
              <RadioGroup
                variant="cards"
                legend={t('fields.applicantLegend')}
                value={data.applicantType}
                error={errors['birth-applicant-type']}
                required
                onValueChange={(val) => {
                  const nextType = val as BirthFormData['applicantType'];
                  updateData({ applicantType: nextType });
                  clearFieldError('birth-applicant-type');
                  if (nextType !== 'other') {
                    clearFieldError('birth-applicant-relation');
                    clearFieldError('birth-applicant-name-bn');
                    clearFieldError('birth-applicant-name-en');
                    clearFieldError('birth-applicant-nid');
                  }
                }}
                options={[
                  {
                    value: 'self',
                    label: t('fields.appSelf'),
                    disabled: !canApplySelf,
                    description: !canApplySelf ? t('fields.appSelfAdultsOnly') : undefined,
                  },
                  { value: 'father', label: t('fields.appFather') },
                  { value: 'mother', label: t('fields.appMother') },
                  { value: 'other', label: t('fields.appOther') },
                ]}
              />

              {data.applicantType === 'other' ? (
                <div className="border-border-subtle bg-canvas grid gap-5 rounded-[var(--radius-md)] border p-5 md:grid-cols-2">
                  <Select
                    id="birth-applicant-relation"
                    label={t('fields.relationLabel')}
                    options={relationOptions}
                    value={data.applicantRelation}
                    error={errors['birth-applicant-relation']}
                    required
                    onValueChange={(val) => {
                      updateData({ applicantRelation: val });
                      clearFieldError('birth-applicant-relation');
                    }}
                  />

                  <Input
                    id="birth-applicant-nid"
                    label={t('fields.otherNid')}
                    inputMode="numeric"
                    value={formatDigits(data.applicantNid, locale)}
                    error={errors['birth-applicant-nid']}
                    required
                    className="font-mono tabular-nums"
                    onChange={(e) => {
                      const clean = normalizeAsciiDigits(e.target.value)
                        .replace(/\D/g, '')
                        .slice(0, 17);
                      updateData({ applicantNid: clean });
                      clearFieldError('birth-applicant-nid');
                    }}
                  />

                  <Input
                    id="birth-applicant-name-bn"
                    label={t('fields.otherNameBn')}
                    value={data.applicantNameBn}
                    error={errors['birth-applicant-name-bn']}
                    required
                    onChange={(e) => {
                      updateData({ applicantNameBn: e.target.value });
                      clearFieldError('birth-applicant-name-bn');
                    }}
                  />

                  <Input
                    id="birth-applicant-name-en"
                    label={t('fields.otherNameEn')}
                    value={data.applicantNameEn}
                    error={errors['birth-applicant-name-en']}
                    required
                    onChange={(e) => {
                      updateData({ applicantNameEn: e.target.value });
                      clearFieldError('birth-applicant-name-en');
                    }}
                  />
                </div>
              ) : null}
            </CardContent>
          </Card>
        </div>
      ) : null}

      {/* STEP 6: Age-Based Checklist + Documents (Consistent with Centralized Registration Rules) */}
      {wizard.stepIndex === 5 ? (
        <div className="space-y-6">
          <Card accentTop>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle as="h3">{t('fields.docChecklistTitle')}</CardTitle>
                <StatusChip variant="online" label={tFee(`brackets.${ageBracketKey}.tab`)} />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <p className="text-brand-primary text-xs font-bold tracking-wider uppercase">
                  {tBirthSvc('mandatorySectionTitle')}
                </p>
                <ul className="text-text-primary space-y-2 text-sm sm:text-base">
                  {step6DocPlan.mandatoryRequirements.map((req) =>
                    req.kind === 'alternativeGroup' ? (
                      <li
                        key={req.id}
                        className="border-border-subtle bg-canvas rounded-[10px] border p-3 text-sm"
                      >
                        <p className="font-bold">{tBirthSvc(`docs.${req.groupTitleKey}`)}</p>
                        <ul className="mt-1 space-y-1">
                          {req.options.map((opt) => (
                            <li key={opt.id} className="text-text-secondary flex items-start gap-2 text-xs sm:text-sm">
                              <CheckCircle2
                                className="text-success mt-0.5 h-3.5 w-3.5 shrink-0"
                                aria-hidden="true"
                              />
                              <span>{tBirthSvc(`docs.${opt.titleKey}`)}</span>
                            </li>
                          ))}
                        </ul>
                      </li>
                    ) : (
                      <li key={req.id} className="flex items-start gap-2.5">
                        <CheckCircle2
                          className="text-success mt-1 h-4 w-4 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{tBirthSvc(`docs.${req.titleKey}`)}</span>
                      </li>
                    ),
                  )}
                </ul>
              </div>

              {step6DocPlan.supportingDocuments.length > 0 ? (
                <div className="border-info-border bg-info-bg/45 space-y-1.5 rounded-[10px] border p-3 text-sm">
                  <p className="text-info text-xs font-bold tracking-wider uppercase">
                    {tBirthSvc('categories.supporting')} ({tBirthSvc('statusHelpful')})
                  </p>
                  <ul className="space-y-1">
                    {step6DocPlan.supportingDocuments.map((doc) => (
                      <li key={doc.id} className="text-text-primary">
                        • {tBirthSvc(`docs.${doc.titleKey}`)}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-4 p-6">
              <FileUpload
                id="birth-documents"
                label={t('fields.docUploadLabel')}
                hint={t('fields.docUploadHint')}
                categoryLabel={t('fields.docCategoryLabel')}
                categoryOptions={docCategoryOptions}
                files={data.documents}
                error={errors['birth-documents']}
                onFilesChange={(nextFiles) => {
                  updateData({ documents: nextFiles });
                  clearFieldError('birth-documents');
                }}
              />

              <div className="border-border-subtle border-t pt-4">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    const demoFile = {
                      id: `demo-epi-${Date.now()}`,
                      name: 'demo-epi-vaccination-card.pdf',
                      sizeBytes: 384_000,
                      type: 'PDF',
                      category: 'epi',
                      categoryLabel: t('fields.docCategories.epi'),
                      progress: 100,
                    };
                    updateData({ documents: [...data.documents, demoFile] });
                    clearFieldError('birth-documents');
                  }}
                >
                  <FilePlus2 className="h-4 w-4" aria-hidden="true" />
                  <span>{t('fields.addDemoFileBtn')}</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : null}

      {/* STEP 7: Review & OTP Verification */}
      {wizard.stepIndex === 6 ? (
        <div className="space-y-6">
          {/* Editable Section Summaries */}
          <Card>
            <CardContent className="divide-border-subtle divide-y p-6">
              {/* Section 1 */}
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4">
                <div className="space-y-1">
                  <h3 className="text-text-primary text-base font-bold">
                    {t('steps.office.title')}
                  </h3>
                  <p className="text-text-secondary text-sm">
                    {officeTypeLabel}
                    {selectedMission
                      ? ` · ${locale === 'bn' ? selectedMission.missionBn : selectedMission.missionEn}`
                      : ''}
                  </p>
                </div>
                <Button size="sm" variant="outline" onClick={() => wizard.goToStep(0)}>
                  <Edit3 className="h-4 w-4" aria-hidden="true" />
                  <span>{tWiz('review.editSection')}</span>
                </Button>
              </div>

              {/* Section 2 */}
              <div className="flex flex-wrap items-start justify-between gap-3 py-4">
                <div className="space-y-1 text-sm">
                  <h3 className="text-text-primary text-base font-bold">
                    {t('steps.person.title')}
                  </h3>
                  <p className="text-text-primary font-semibold">
                    {data.firstNameBn} {data.lastNameBn} / {data.firstNameEn} {data.lastNameEn}
                  </p>
                  <p className="text-text-secondary">
                    {t('fields.dob')}: {dobDisplay} · {genderLabel} · {t('fields.childOrder')}:{' '}
                    {data.childOrder ? formatNumber(Number(data.childOrder), locale) : '-'}
                  </p>
                </div>
                <Button size="sm" variant="outline" onClick={() => wizard.goToStep(1)}>
                  <Edit3 className="h-4 w-4" aria-hidden="true" />
                  <span>{tWiz('review.editSection')}</span>
                </Button>
              </div>

              {/* Section 3 */}
              <div className="flex flex-wrap items-start justify-between gap-3 py-4">
                <div className="space-y-1 text-sm">
                  <h3 className="text-text-primary text-base font-bold">
                    {t('steps.parents.title')}
                  </h3>
                  <p className="text-text-primary">
                    <strong>{t('fields.fatherSection')}:</strong> {data.father.nameBn} (
                    {data.father.nameEn}) —{' '}
                    <span className="font-mono">{formatDigits(data.father.brn, locale)}</span>
                  </p>
                  <p className="text-text-primary">
                    <strong>{t('fields.motherSection')}:</strong> {data.mother.nameBn} (
                    {data.mother.nameEn}) —{' '}
                    <span className="font-mono">{formatDigits(data.mother.brn, locale)}</span>
                  </p>
                </div>
                <Button size="sm" variant="outline" onClick={() => wizard.goToStep(2)}>
                  <Edit3 className="h-4 w-4" aria-hidden="true" />
                  <span>{tWiz('review.editSection')}</span>
                </Button>
              </div>

              {/* Section 4 */}
              <div className="flex flex-wrap items-start justify-between gap-3 py-4">
                <div className="space-y-1 text-sm">
                  <h3 className="text-text-primary text-base font-bold">
                    {t('steps.addresses.title')}
                  </h3>
                  <p className="text-text-secondary">
                    <strong>{t('fields.birthplaceAddrTitle')}:</strong>{' '}
                    {formatAddrSummary(data.birthplaceAddress)}
                  </p>
                  <p className="text-text-secondary">
                    <strong>{t('fields.permanentAddrTitle')}:</strong>{' '}
                    {formatAddrSummary(effectivePermanent)}
                  </p>
                  <p className="text-text-secondary">
                    <strong>{t('fields.presentAddrTitle')}:</strong>{' '}
                    {formatAddrSummary(effectivePresent)}
                  </p>
                </div>
                <Button size="sm" variant="outline" onClick={() => wizard.goToStep(3)}>
                  <Edit3 className="h-4 w-4" aria-hidden="true" />
                  <span>{tWiz('review.editSection')}</span>
                </Button>
              </div>

              {/* Section 5 */}
              <div className="flex flex-wrap items-start justify-between gap-3 py-4">
                <div className="space-y-1 text-sm">
                  <h3 className="text-text-primary text-base font-bold">
                    {t('steps.applicant.title')}
                  </h3>
                  <p className="text-text-secondary">
                    {data.applicantType === 'other'
                      ? `${data.applicantNameBn} (${data.applicantNameEn}) · NID: ${formatDigits(data.applicantNid, locale)}`
                      : data.applicantType === 'father'
                        ? t('fields.appFather')
                        : data.applicantType === 'mother'
                          ? t('fields.appMother')
                          : t('fields.appSelf')}
                  </p>
                </div>
                <Button size="sm" variant="outline" onClick={() => wizard.goToStep(4)}>
                  <Edit3 className="h-4 w-4" aria-hidden="true" />
                  <span>{tWiz('review.editSection')}</span>
                </Button>
              </div>

              {/* Section 6 */}
              <div className="flex flex-wrap items-start justify-between gap-3 pt-4">
                <div className="space-y-1 text-sm">
                  <h3 className="text-text-primary text-base font-bold">
                    {t('steps.documents.title')}
                  </h3>
                  <p className="text-text-secondary">
                    {data.documents.map((f) => f.name).join(', ') || tWiz('review.notProvided')}
                  </p>
                </div>
                <Button size="sm" variant="outline" onClick={() => wizard.goToStep(5)}>
                  <Edit3 className="h-4 w-4" aria-hidden="true" />
                  <span>{tWiz('review.editSection')}</span>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Contact & 6-Digit Demo OTP Card */}
          <Card accentTop>
            <CardHeader>
              <CardTitle as="h3">{tWiz('otp.cardTitle')}</CardTitle>
              <p className="text-text-secondary text-sm">{tWiz('otp.cardDesc')}</p>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid gap-5 md:grid-cols-2">
                <Input
                  id="birth-mobile"
                  label={tWiz('otp.mobileLabel')}
                  placeholder={tWiz('otp.mobilePlaceholder')}
                  hint={tWiz('otp.mobileHint')}
                  inputMode="numeric"
                  value={formatDigits(data.mobile, locale)}
                  error={errors['birth-mobile']}
                  required
                  className="font-mono tabular-nums"
                  onChange={(e) => {
                    const clean = normalizeAsciiDigits(e.target.value)
                      .replace(/\D/g, '')
                      .slice(0, 11);
                    updateData({ mobile: clean, otpVerified: false });
                    clearFieldError('birth-mobile');
                  }}
                />
                <Input
                  id="birth-email"
                  type="email"
                  label={tWiz('otp.emailLabel')}
                  placeholder={tWiz('otp.emailPlaceholder')}
                  value={data.email}
                  error={errors['birth-email']}
                  required={isMission}
                  onChange={(e) => {
                    updateData({ email: e.target.value });
                    clearFieldError('birth-email');
                  }}
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button type="button" variant="secondary" onClick={handleSendOtp}>
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>{otpSent ? tWiz('otp.resendOtpBtn') : tWiz('otp.sendOtpBtn')}</span>
                </Button>
              </div>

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
                        id="birth-otp"
                        mode="otp"
                        label={tWiz('otp.otpInputLabel')}
                        value={data.otpCode}
                        error={otpError ?? errors['birth-otp']}
                        required
                        onChange={(next) => {
                          updateData({ otpCode: next });
                          setOtpError(undefined);
                          clearFieldError('birth-otp');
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
              ) : errors['birth-otp'] ? (
                <Alert variant="error" title={errors['birth-otp']} />
              ) : null}
            </CardContent>
          </Card>
        </div>
      ) : null}

      {/* STEP 8: Confirmation + Printable A4 Sheet */}
      {wizard.stepIndex === 7 ? (
        <div className="space-y-8">
          <div className="no-print">
            <Alert
              variant="success"
              title={tWiz('confirmation.title')}
              description={tWiz('confirmation.subtitle')}
            />
          </div>

          {/* Official-Concept Printable A4 Application Summary Sheet */}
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
                    {formatDigits(DEMO_APP_ID, locale)}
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
                  <BarcodePlaceholder code={DEMO_APP_ID} />
                </div>
              </div>

              {/* Structured Summary for A4 Print */}
              <div className="border-border-subtle bg-canvas grid gap-4 rounded-[var(--radius-md)] border p-5 text-sm sm:grid-cols-2">
                <div className="min-w-0">
                  <p className="text-text-muted text-xs font-semibold">{t('fields.fullNameBn')}</p>
                  <p className="text-text-primary font-bold break-words">
                    {data.firstNameBn} {data.lastNameBn}
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="text-text-muted text-xs font-semibold">{t('fields.fullNameEn')}</p>
                  <p className="text-text-primary font-bold break-words">
                    {data.firstNameEn} {data.lastNameEn}
                  </p>
                </div>
                <div>
                  <p className="text-text-secondary text-xs font-semibold">
                    {t('livePreview.dob')}
                  </p>
                  <p className="text-text-primary font-medium">{dobDisplay}</p>
                </div>
                <div>
                  <p className="text-text-muted text-xs font-semibold">{t('fields.gender')}</p>
                  <p className="text-text-primary font-medium">{genderLabel}</p>
                </div>
                <div>
                  <p className="text-text-muted text-xs font-semibold">
                    {t('fields.fatherSection')}
                  </p>
                  <p className="text-text-primary font-medium">
                    {data.father.nameBn} ({data.father.nameEn})
                  </p>
                </div>
                <div>
                  <p className="text-text-muted text-xs font-semibold">
                    {t('fields.motherSection')}
                  </p>
                  <p className="text-text-primary font-medium">
                    {data.mother.nameBn} ({data.mother.nameEn})
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-text-muted text-xs font-semibold">
                    {t('fields.birthplaceAddrTitle')}
                  </p>
                  <p className="text-text-primary font-medium">
                    {formatAddrSummary(data.birthplaceAddress)}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="no-print border-border-subtle flex flex-wrap gap-3 border-t pt-5">
                <Button asChild variant="primary">
                  <Link
                    href="/pay"
                    onClick={() =>
                      setPayHandoff({
                        appId: DEMO_APP_ID,
                        fee: feeBdt,
                        kind: 'birth',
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

          {/* What Happens Next Timeline */}
          <Card className="no-print">
            <CardHeader>
              <CardTitle as="h3">{tWiz('confirmation.nextStepsTitle')}</CardTitle>
            </CardHeader>
            <CardContent>
              <Timeline
                items={[
                  {
                    id: 'ns1',
                    title: tWiz('confirmation.nextStep1Title'),
                    description: tWiz('confirmation.nextStep1Desc'),
                    state: 'completed',
                  },
                  {
                    id: 'ns2',
                    title: tWiz('confirmation.nextStep2Title'),
                    description: tWiz('confirmation.nextStep2Desc'),
                    state: isPaidDemo || feeBdt === 0 ? 'completed' : 'current',
                  },
                  {
                    id: 'ns3',
                    title: tWiz('confirmation.nextStep3Title'),
                    description: tWiz('confirmation.nextStep3Desc'),
                    state: isPaidDemo || feeBdt === 0 ? 'current' : 'pending',
                  },
                  {
                    id: 'ns4',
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
