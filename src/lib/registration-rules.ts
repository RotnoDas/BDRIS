import { parseIsoDate } from '@/components/ui/accessible-date-input';
import type { Locale } from '@/i18n/config';
import { formatFeeBDT, formatNumber } from './format';

/**
 * Centralized BDRIS Registration Rules (Concept Prototype Single Source of Truth)
 * -----------------------------------------------------------------------------
 * Shared across Homepage, Documents & Fees guide, Birth Service, Death Service,
 * and Birth/Death registration wizards so fees, age/delay boundaries, applicant
 * eligibility, and document checklists never conflict.
 *
 * Verified condition reflected:
 * - Birth and death registration within 0–45 days is free of charge (Rules 2018),
 *   both domestically and at Bangladesh missions abroad.
 * - All post-45-day fee figures are explicitly marked as sample data for prototype
 *   demonstration and must be confirmed against the official BDRIS fee schedule.
 */

export type RegistrationFeeTier = '0to45' | '46dTo5y' | 'over5y';
export type BirthAgeCategory = '0to45' | '46dTo5y' | '5yTo18y' | '18plus';
export type DeathDelayCategory = '0to45' | '46dTo5y' | 'over5y';
export type RegistrationOfficeScope = 'domestic' | 'mission';
export type BirthPlaceCategory = 'hospital' | 'home' | 'abroad';
export type DeathPlaceCategory = 'hospital' | 'home' | 'abroad';
export type BirthRegistrationLocation = 'birthplace' | 'permanent' | 'mission';
export type BirthApplicantRelation = 'parent' | 'guardian' | 'self';

export interface ResolvedFeeRule {
  tier: RegistrationFeeTier;
  scope: RegistrationOfficeScope;
  amount: number;
  currency: 'BDT' | 'USD';
  isFree: boolean;
  /** True only for the verified 0–45 day free registration condition */
  isVerifiedFreeRule: boolean;
  /** True when the numeric amount is illustrative sample data */
  isSampleFee: boolean;
}

export interface ApplicantRelationAvailability {
  value: BirthApplicantRelation;
  allowed: boolean;
  unavailableReasonKey?: string;
}

export interface DocumentOptionItem {
  id: string;
  titleKey: string;
  descKey: string;
}

export interface SingleDocumentRequirement {
  id: string;
  kind: 'single';
  category: 'required' | 'conditional' | 'supporting' | 'postSubmission';
  titleKey: string;
  descKey: string;
  conditionNoteKey?: string;
}

export interface AlternativeDocumentRequirement {
  id: string;
  kind: 'alternativeGroup';
  category: 'alternativeGroup';
  groupTitleKey: string;
  groupDescKey: string;
  options: readonly DocumentOptionItem[];
}

export type DocumentRequirementNode =
  | SingleDocumentRequirement
  | AlternativeDocumentRequirement;

export interface ChecklistReadinessSummary {
  mandatoryTotal: number;
  mandatoryCompleted: number;
  mandatoryPct: number;
  allMandatoryReady: boolean;
  supportingTotal: number;
  supportingCompleted: number;
}

/** Map the 4 applicant-eligibility age categories onto the 3 fee tiers. */
export function getBirthFeeTierForAge(age: BirthAgeCategory): RegistrationFeeTier {
  if (age === '0to45') return '0to45';
  if (age === '46dTo5y') return '46dTo5y';
  return 'over5y';
}

/** Only adults (18 years and above) may submit as 'self'; minors require a parent or authorized guardian. */
export function isBirthSelfApplicationAllowed(age: BirthAgeCategory): boolean {
  return age === '18plus';
}

export function sanitizeBirthRelation(
  age: BirthAgeCategory,
  relation: BirthApplicantRelation,
): BirthApplicantRelation {
  if (!isBirthSelfApplicationAllowed(age) && relation === 'self') {
    return 'parent';
  }
  return relation;
}

export function getAvailableBirthApplicantRelations(
  age: BirthAgeCategory,
): readonly ApplicantRelationAvailability[] {
  const canApplySelf = isBirthSelfApplicationAllowed(age);
  return [
    { value: 'parent', allowed: true },
    { value: 'guardian', allowed: true },
    {
      value: 'self',
      allowed: canApplySelf,
      unavailableReasonKey: canApplySelf ? undefined : 'selfAdultsOnly',
    },
  ];
}

/**
 * Unambiguous calendar-aware boundary computation:
 * - 0–45 days inclusive -> '0to45'
 * - 46 days through 5th anniversary inclusive -> '46dTo5y'
 * - Strictly after 5th anniversary -> 'over5y'
 */
export function computeFeeTierFromIsoDate(isoDate: string, now = new Date()): RegistrationFeeTier {
  const eventDate = parseIsoDate(isoDate);
  if (!eventDate) return '0to45';

  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startEvent = new Date(eventDate.getFullYear(), eventDate.getMonth(), eventDate.getDate());
  const diffDays = Math.floor((startToday.getTime() - startEvent.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays <= 45) return '0to45';

  const fifthAnniversary = new Date(
    startEvent.getFullYear() + 5,
    startEvent.getMonth(),
    startEvent.getDate(),
  );
  if (startToday.getTime() <= fifthAnniversary.getTime()) {
    return '46dTo5y';
  }
  return 'over5y';
}

/** Compute the 4-tier applicant eligibility category (including minor <18 vs adult 18+) from DOB. */
export function computeBirthAgeCategoryFromIsoDate(
  isoDate: string,
  now = new Date(),
): BirthAgeCategory {
  const tier = computeFeeTierFromIsoDate(isoDate, now);
  if (tier === '0to45') return '0to45';
  if (tier === '46dTo5y') return '46dTo5y';

  const dob = parseIsoDate(isoDate);
  if (!dob) return '5yTo18y';
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const eighteenthBirthday = new Date(dob.getFullYear() + 18, dob.getMonth(), dob.getDate());
  return startToday.getTime() >= eighteenthBirthday.getTime() ? '18plus' : '5yTo18y';
}

/**
 * Single authoritative fee resolver used everywhere across the portal.
 * Age/delay tier and registration location (domestic vs mission) are evaluated independently.
 * Both domestic and overseas registrations within 0–45 days resolve to Free.
 */
export function resolveRegistrationFee(
  tier: RegistrationFeeTier,
  scope: RegistrationOfficeScope,
): ResolvedFeeRule {
  if (tier === '0to45') {
    return {
      tier,
      scope,
      amount: 0,
      currency: scope === 'mission' ? 'USD' : 'BDT',
      isFree: true,
      isVerifiedFreeRule: true,
      isSampleFee: false,
    };
  }

  if (scope === 'mission') {
    return {
      tier,
      scope,
      amount: 1,
      currency: 'USD',
      isFree: false,
      isVerifiedFreeRule: false,
      isSampleFee: true,
    };
  }

  return {
    tier,
    scope,
    amount: tier === '46dTo5y' ? 25 : 50,
    currency: 'BDT',
    isFree: false,
    isVerifiedFreeRule: false,
    isSampleFee: true,
  };
}

export function formatResolvedFee(
  rule: ResolvedFeeRule,
  locale: Locale,
  freeLabel: string,
  sampleTag?: string,
): string {
  if (rule.isFree) {
    return freeLabel;
  }
  const formatted =
    rule.currency === 'USD'
      ? locale === 'bn'
        ? `${formatNumber(rule.amount, 'bn')} মার্কিন ডলার`
        : `US $${rule.amount}`
      : formatFeeBDT(rule.amount, locale, freeLabel);
  return sampleTag ? `${formatted} (${sampleTag})` : formatted;
}

/** Check whether an individual mandatory requirement node is satisfied by checkedIds. */
export function isRequirementSatisfied(
  node: DocumentRequirementNode,
  checkedIds: readonly string[],
): boolean {
  if (node.kind === 'alternativeGroup') {
    return node.options.some((opt) => checkedIds.includes(opt.id));
  }
  return checkedIds.includes(node.id);
}

/**
 * Computes pre-application mandatory readiness strictly from active mandatory requirements
 * (required + applicable conditional + alternative groups counted as 1 unit each).
 * Supporting documents and post-submission items NEVER reduce mandatory readiness %.
 */
export function computeChecklistReadiness(
  mandatoryRequirements: readonly DocumentRequirementNode[],
  supportingDocuments: readonly SingleDocumentRequirement[],
  checkedIds: readonly string[],
): ChecklistReadinessSummary {
  const mandatoryTotal = mandatoryRequirements.length;
  const mandatoryCompleted = mandatoryRequirements.filter((req) =>
    isRequirementSatisfied(req, checkedIds),
  ).length;
  const mandatoryPct =
    mandatoryTotal === 0 ? 100 : Math.round((mandatoryCompleted / mandatoryTotal) * 100);

  const supportingTotal = supportingDocuments.length;
  const supportingCompleted = supportingDocuments.filter((doc) =>
    checkedIds.includes(doc.id),
  ).length;

  return {
    mandatoryTotal,
    mandatoryCompleted,
    mandatoryPct,
    allMandatoryReady: mandatoryTotal > 0 && mandatoryCompleted === mandatoryTotal,
    supportingTotal,
    supportingCompleted,
  };
}

export interface BirthEligibilityInput {
  ageGroup: BirthAgeCategory;
  birthPlace: BirthPlaceCategory;
  relation: BirthApplicantRelation;
  location: BirthRegistrationLocation;
}

export interface ResolvedBirthPlan {
  feeRule: ResolvedFeeRule;
  officeKey: RegistrationOfficeScope;
  processingKey: RegistrationOfficeScope;
  advisoryKeys: string[];
  mandatoryRequirements: DocumentRequirementNode[];
  supportingDocuments: SingleDocumentRequirement[];
  postSubmissionItem: SingleDocumentRequirement;
}

export function resolveBirthEligibilityPlan(sel: BirthEligibilityInput): ResolvedBirthPlan {
  const scope: RegistrationOfficeScope = sel.location === 'mission' ? 'mission' : 'domestic';
  const feeTier = getBirthFeeTierForAge(sel.ageGroup);
  const feeRule = resolveRegistrationFee(feeTier, scope);
  const safeRelation = sanitizeBirthRelation(sel.ageGroup, sel.relation);

  const advisoryKeys: string[] = [];
  if (feeTier === '0to45') {
    advisoryKeys.push(scope === 'mission' ? 'free45DaysMission' : 'free45Days');
  }
  if (scope === 'mission' || sel.birthPlace === 'abroad') {
    advisoryKeys.push('missionRule');
  }
  if (sel.ageGroup === '5yTo18y') {
    advisoryKeys.push('minorUnder18Rule');
  }
  if (sel.ageGroup === '5yTo18y' || sel.ageGroup === '18plus') {
    advisoryKeys.push('post2001Rule');
  } else {
    advisoryKeys.push('parentsUbrnRequired');
  }

  const mandatoryRequirements: DocumentRequirementNode[] = [];
  const supportingDocuments: SingleDocumentRequirement[] = [];

  // 1. Primary birth & age proof (uses Alternative Groups where accepted alternatives exist)
  if (sel.birthPlace === 'abroad') {
    mandatoryRequirements.push({
      id: 'foreign-birth-cert',
      kind: 'single',
      category: 'required',
      titleKey: 'foreignBirthCert.title',
      descKey: 'foreignBirthCert.desc',
    });
  } else if (sel.ageGroup === '5yTo18y' || sel.ageGroup === '18plus') {
    mandatoryRequirements.push({
      id: 'age-proof-group',
      kind: 'alternativeGroup',
      category: 'alternativeGroup',
      groupTitleKey: 'ageProofGroup.title',
      groupDescKey: 'ageProofGroup.desc',
      options: [
        {
          id: 'age-proof-academic',
          titleKey: 'ageProofAcademic.title',
          descKey: 'ageProofAcademic.desc',
        },
        {
          id: 'age-proof-doctor',
          titleKey: 'ageProofDoctor.title',
          descKey: 'ageProofDoctor.desc',
        },
      ],
    });
    if (sel.birthPlace === 'hospital') {
      supportingDocuments.push({
        id: 'hospital-discharge',
        kind: 'single',
        category: 'supporting',
        titleKey: 'hospitalDischarge.title',
        descKey: 'hospitalDischarge.desc',
      });
    }
  } else if (sel.birthPlace === 'hospital') {
    if (sel.ageGroup === '46dTo5y') {
      mandatoryRequirements.push({
        id: 'child-birth-proof-group',
        kind: 'alternativeGroup',
        category: 'alternativeGroup',
        groupTitleKey: 'childBirthProofGroup.title',
        groupDescKey: 'childBirthProofGroup.desc',
        options: [
          {
            id: 'hospital-discharge',
            titleKey: 'hospitalDischarge.title',
            descKey: 'hospitalDischarge.desc',
          },
          {
            id: 'epi-card',
            titleKey: 'epiCard.title',
            descKey: 'epiCard.desc',
          },
        ],
      });
    } else {
      mandatoryRequirements.push({
        id: 'hospital-discharge',
        kind: 'single',
        category: 'required',
        titleKey: 'hospitalDischarge.title',
        descKey: 'hospitalDischarge.desc',
      });
      // For 0–45 day hospital births, EPI card is helpful/supporting and never blocks 100% required readiness
      supportingDocuments.push({
        id: 'epi-card',
        kind: 'single',
        category: 'supporting',
        titleKey: 'epiCard.title',
        descKey: 'epiCard.desc',
      });
    }
  } else {
    // Home birth (0–5 years): local attestation OR EPI card
    mandatoryRequirements.push({
      id: 'home-birth-proof-group',
      kind: 'alternativeGroup',
      category: 'alternativeGroup',
      groupTitleKey: 'homeBirthProofGroup.title',
      groupDescKey: 'homeBirthProofGroup.desc',
      options: [
        {
          id: 'home-birth-attestation',
          titleKey: 'homeBirthAttestation.title',
          descKey: 'homeBirthAttestation.desc',
        },
        {
          id: 'epi-card',
          titleKey: 'epiCard.title',
          descKey: 'epiCard.desc',
        },
      ],
    });
  }

  // 2. Parents' online UBRN & identity
  mandatoryRequirements.push({
    id: 'parents-ubrn',
    kind: 'single',
    category: 'required',
    titleKey: 'parentsUbrn.title',
    descKey: 'parentsUbrn.desc',
  });

  // 3. Conditional applicant relationship / identity proof
  if (safeRelation === 'guardian') {
    mandatoryRequirements.push({
      id: 'guardian-proof',
      kind: 'single',
      category: 'conditional',
      titleKey: 'guardianProof.title',
      descKey: 'guardianProof.desc',
    });
  } else if (safeRelation === 'self' && sel.ageGroup === '18plus') {
    mandatoryRequirements.push({
      id: 'self-id',
      kind: 'single',
      category: 'conditional',
      titleKey: 'selfId.title',
      descKey: 'selfId.desc',
    });
  }

  // 4. Address / office jurisdiction proof
  if (sel.location === 'mission') {
    mandatoryRequirements.push({
      id: 'mission-passport',
      kind: 'single',
      category: 'conditional',
      titleKey: 'missionPassport.title',
      descKey: 'missionPassport.desc',
    });
  } else if (sel.location === 'permanent') {
    mandatoryRequirements.push({
      id: 'permanent-address',
      kind: 'single',
      category: 'required',
      titleKey: 'permanentAddress.title',
      descKey: 'permanentAddress.desc',
    });
  } else {
    mandatoryRequirements.push({
      id: 'birthplace-address',
      kind: 'single',
      category: 'required',
      titleKey: 'birthplaceAddress.title',
      descKey: 'birthplaceAddress.desc',
    });
  }

  // 5. Post-submission step (separate from pre-application readiness)
  const postSubmissionItem: SingleDocumentRequirement = {
    id: 'printed-form',
    kind: 'single',
    category: 'postSubmission',
    titleKey: 'printedForm.title',
    descKey: 'printedForm.desc',
  };

  return {
    feeRule,
    officeKey: scope,
    processingKey: scope,
    advisoryKeys,
    mandatoryRequirements,
    supportingDocuments,
    postSubmissionItem,
  };
}

export interface DeathEligibilityInput {
  delay: DeathDelayCategory;
  place: DeathPlaceCategory;
  scope: RegistrationOfficeScope;
}

export interface ResolvedDeathPlan {
  feeRule: ResolvedFeeRule;
  mandatoryRequirements: DocumentRequirementNode[];
  supportingDocuments: SingleDocumentRequirement[];
  postSubmissionItem: SingleDocumentRequirement;
}

export function resolveDeathEligibilityPlan(sel: DeathEligibilityInput): ResolvedDeathPlan {
  const feeRule = resolveRegistrationFee(sel.delay, sel.scope);

  const mandatoryRequirements: DocumentRequirementNode[] = [
    {
      id: 'ubrn',
      kind: 'single',
      category: 'required',
      titleKey: 'ubrn.title',
      descKey: 'ubrn.desc',
    },
    {
      id: 'informantId',
      kind: 'single',
      category: 'required',
      titleKey: 'informantId.title',
      descKey: 'informantId.desc',
    },
  ];
  const supportingDocuments: SingleDocumentRequirement[] = [];

  if (sel.place === 'hospital') {
    mandatoryRequirements.push({
      id: 'medicalCert',
      kind: 'single',
      category: 'required',
      titleKey: 'medicalCert.title',
      descKey: 'medicalCert.desc',
    });
  } else if (sel.place === 'home') {
    mandatoryRequirements.push({
      id: 'home-death-proof-group',
      kind: 'alternativeGroup',
      category: 'alternativeGroup',
      groupTitleKey: 'homeDeathProofGroup.title',
      groupDescKey: 'homeDeathProofGroup.desc',
      options: [
        {
          id: 'burialReceipt',
          titleKey: 'burialReceipt.title',
          descKey: 'burialReceipt.desc',
        },
        {
          id: 'localAttestation',
          titleKey: 'localAttestation.title',
          descKey: 'localAttestation.desc',
        },
      ],
    });
  } else {
    mandatoryRequirements.push({
      id: 'foreignCert',
      kind: 'single',
      category: 'required',
      titleKey: 'foreignCert.title',
      descKey: 'foreignCert.desc',
    });
  }

  if (sel.scope === 'mission' || sel.place === 'abroad') {
    mandatoryRequirements.push({
      id: 'passportCopy',
      kind: 'single',
      category: 'conditional',
      titleKey: 'passportCopy.title',
      descKey: 'passportCopy.desc',
    });
  }

  if (sel.delay === 'over5y') {
    supportingDocuments.push({
      id: 'lateAffidavit',
      kind: 'single',
      category: 'supporting',
      titleKey: 'lateAffidavit.title',
      descKey: 'lateAffidavit.desc',
    });
  }

  const postSubmissionItem: SingleDocumentRequirement = {
    id: 'printedSheet',
    kind: 'single',
    category: 'postSubmission',
    titleKey: 'printedSheet.title',
    descKey: 'printedSheet.desc',
  };

  return {
    feeRule,
    mandatoryRequirements,
    supportingDocuments,
    postSubmissionItem,
  };
}

/** Shared Fee Schedule table rows (consumed by /guides/fees-documents) — Birth & Death strictly separated */
export type FeeScheduleScenarioId =
  | 'birth0to45'
  | 'birth46dTo5y'
  | 'birthOver5y'
  | 'death0to45'
  | 'death46dTo5y'
  | 'deathOver5y'
  | 'corrDate'
  | 'corrOther'
  | 'reprint';

export interface FeeScheduleScenario {
  id: FeeScheduleScenarioId;
  service: 'birth' | 'death' | 'correction' | 'reprint';
  domesticFeeBdt: number;
  abroadFeeUsd: number;
  isVerifiedFree: boolean;
}

export const FEE_SCHEDULE_SCENARIOS: readonly FeeScheduleScenario[] = [
  { id: 'birth0to45', service: 'birth', domesticFeeBdt: 0, abroadFeeUsd: 0, isVerifiedFree: true },
  {
    id: 'birth46dTo5y',
    service: 'birth',
    domesticFeeBdt: 25,
    abroadFeeUsd: 1,
    isVerifiedFree: false,
  },
  { id: 'birthOver5y', service: 'birth', domesticFeeBdt: 50, abroadFeeUsd: 1, isVerifiedFree: false },
  { id: 'death0to45', service: 'death', domesticFeeBdt: 0, abroadFeeUsd: 0, isVerifiedFree: true },
  {
    id: 'death46dTo5y',
    service: 'death',
    domesticFeeBdt: 25,
    abroadFeeUsd: 1,
    isVerifiedFree: false,
  },
  { id: 'deathOver5y', service: 'death', domesticFeeBdt: 50, abroadFeeUsd: 1, isVerifiedFree: false },
  {
    id: 'corrDate',
    service: 'correction',
    domesticFeeBdt: 100,
    abroadFeeUsd: 2,
    isVerifiedFree: false,
  },
  {
    id: 'corrOther',
    service: 'correction',
    domesticFeeBdt: 50,
    abroadFeeUsd: 1,
    isVerifiedFree: false,
  },
  { id: 'reprint', service: 'reprint', domesticFeeBdt: 50, abroadFeeUsd: 1, isVerifiedFree: false },
] as const;
