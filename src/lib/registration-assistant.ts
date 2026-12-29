import { parseIsoDate } from '@/components/ui/accessible-date-input';
import {
  computeFeeTierFromIsoDate,
  getBirthFeeTierForAge,
  isBirthSelfApplicationAllowed,
  resolveBirthEligibilityPlan,
  resolveRegistrationFee,
  type BirthAgeCategory,
  type BirthApplicantRelation,
  type BirthEligibilityInput,
  type BirthPlaceCategory,
  type BirthRegistrationLocation,
  type DeathDelayCategory,
  type DocumentRequirementNode,
  type RegistrationFeeTier,
  type RegistrationOfficeScope,
  type ResolvedBirthPlan,
  type ResolvedFeeRule,
  type SingleDocumentRequirement,
} from './registration-rules';

/**
 * Shared Registration Assistant State Model, Allowlist Handoff & Wizard Fee Guidance
 * ----------------------------------------------------------------------------------
 * Keeps displayed example values, valid incoming parameters, explicit user selections,
 * and derived guidance strictly separated so unconfirmed defaults are never promoted
 * into personalized results or premature newborn fee claims.
 */

export interface BirthAssistantValues {
  ageGroup: BirthAgeCategory;
  birthLocation: BirthPlaceCategory;
  applicantRelationship: BirthApplicantRelation;
  registrationOffice: BirthRegistrationLocation;
}

export type BirthAssistantField = keyof BirthAssistantValues;

export type BirthAssistantConfirmedMap = Partial<BirthAssistantValues>;

export type BirthAssistantMode = 'initial' | 'partial' | 'complete';

export type BirthAssistantInvalidationReason =
  | 'selfInvalidatedForMinor'
  | 'birthplaceOfficeInvalidForAbroad';

export interface BirthAssistantState {
  /** Sample scenario displayed ONLY as a labelled example in initial state or when explicitly accepted */
  exampleValues: BirthAssistantValues;
  /** Validated non-sensitive selections passed via homepage deep link / URL parameters */
  incomingSelections: BirthAssistantConfirmedMap;
  /** Explicitly answered or confirmed applicable fields — NEVER inferred from example values */
  confirmed: BirthAssistantConfirmedMap;
  /** True when user explicitly accepted all example values via "এই তথ্য নিশ্চিত করুন" */
  acceptedExample: boolean;
  /** Most recent dependency invalidations triggered when an earlier answer changed */
  lastInvalidations: readonly BirthAssistantInvalidationReason[];
}

export interface DerivedBirthAssistantView {
  mode: BirthAssistantMode;
  applicableFields: readonly BirthAssistantField[];
  confirmedFields: readonly BirthAssistantField[];
  missingFields: readonly BirthAssistantField[];
  confirmedCount: number;
  totalCount: number;
  remainingCount: number;
  /** True when user arrived with confirmed age + office from homepage and still needs the remaining answers */
  isIncomingAgeAndOfficePartial: boolean;
  /** Derived fee rule supported strictly by confirmed answers (or example in initial state) */
  feeRule: ResolvedFeeRule | null;
  /** Derived office scope supported strictly by confirmed office (or example in initial state) */
  officeKey: RegistrationOfficeScope | null;
  /** Checklist & advisory plan derived strictly from confirmed fields (or example in initial state) */
  plan: ResolvedBirthPlan;
}

export interface BirthApplyHandoffContext {
  ageGroup?: BirthAgeCategory;
  officeType?: BirthRegistrationLocation;
  applicantRelationship?: BirthApplicantRelation;
  birthLocation?: BirthPlaceCategory;
}

export interface DeathApplyHandoffContext {
  delay?: DeathDelayCategory;
  officeType?: BirthRegistrationLocation;
}

export interface WizardFeeGuidance {
  status: 'pending' | 'preliminary' | 'calculated';
  source: 'none' | 'preliminaryContext' | 'actualDate';
  feeRule: ResolvedFeeRule | null;
  tier: RegistrationFeeTier | null;
  scope: RegistrationOfficeScope | null;
}

export const BIRTH_ASSISTANT_EXAMPLE: BirthAssistantValues = {
  ageGroup: '0to45',
  birthLocation: 'hospital',
  applicantRelationship: 'parent',
  registrationOffice: 'birthplace',
};

export const BIRTH_ASSISTANT_FIELDS: readonly BirthAssistantField[] = [
  'ageGroup',
  'birthLocation',
  'applicantRelationship',
  'registrationOffice',
] as const;

const VALID_BIRTH_AGES = new Set<string>(['0to45', '46dTo5y', '5yTo18y', '18plus']);
const VALID_BIRTH_PLACES = new Set<string>(['hospital', 'home', 'abroad']);
const VALID_BIRTH_RELATIONS = new Set<string>(['parent', 'guardian', 'self']);
const VALID_OFFICES = new Set<string>(['birthplace', 'permanent', 'mission']);
const VALID_DEATH_DELAYS = new Set<string>(['0to45', '46dTo5y', 'over5y']);

type RawSearchParams = Record<string, string | string[] | undefined>;

function firstString(value: string | string[] | undefined): string | undefined {
  if (typeof value === 'string') return value;
  if (Array.isArray(value) && typeof value[0] === 'string') return value[0];
  return undefined;
}

function sanitizeConfirmedMap(raw: BirthAssistantConfirmedMap): BirthAssistantConfirmedMap {
  const clean: BirthAssistantConfirmedMap = {};
  if (raw.ageGroup && VALID_BIRTH_AGES.has(raw.ageGroup)) {
    clean.ageGroup = raw.ageGroup;
  }
  if (raw.birthLocation && VALID_BIRTH_PLACES.has(raw.birthLocation)) {
    clean.birthLocation = raw.birthLocation;
  }
  if (raw.applicantRelationship && VALID_BIRTH_RELATIONS.has(raw.applicantRelationship)) {
    const allowed =
      raw.applicantRelationship !== 'self' ||
      !clean.ageGroup ||
      isBirthSelfApplicationAllowed(clean.ageGroup);
    if (allowed) {
      clean.applicantRelationship = raw.applicantRelationship;
    }
  }
  if (raw.registrationOffice && VALID_OFFICES.has(raw.registrationOffice)) {
    const compatible = !(
      clean.birthLocation === 'abroad' && raw.registrationOffice === 'birthplace'
    );
    if (compatible) {
      clean.registrationOffice = raw.registrationOffice;
    }
  }
  return clean;
}

/** Validate incoming URL params for `/services/birth` strictly via allowlist & dependency rules. */
export function parseBirthAssistantParams(params: RawSearchParams): BirthAssistantConfirmedMap {
  const rawAge = firstString(params.age);
  const rawPlace = firstString(params.place);
  const rawRel = firstString(params.rel);
  const rawLoc = firstString(params.loc) ?? firstString(params.office);

  return sanitizeConfirmedMap({
    ageGroup: rawAge && VALID_BIRTH_AGES.has(rawAge) ? (rawAge as BirthAgeCategory) : undefined,
    birthLocation:
      rawPlace && VALID_BIRTH_PLACES.has(rawPlace) ? (rawPlace as BirthPlaceCategory) : undefined,
    applicantRelationship:
      rawRel && VALID_BIRTH_RELATIONS.has(rawRel) ? (rawRel as BirthApplicantRelation) : undefined,
    registrationOffice:
      rawLoc && VALID_OFFICES.has(rawLoc) ? (rawLoc as BirthRegistrationLocation) : undefined,
  });
}

/** Validate incoming non-sensitive URL params for `/services/birth/apply`. */
export function parseBirthApplyHandoffParams(params: RawSearchParams): BirthApplyHandoffContext {
  const parsed = parseBirthAssistantParams(params);
  const ctx: BirthApplyHandoffContext = {};
  if (parsed.ageGroup) ctx.ageGroup = parsed.ageGroup;
  if (parsed.registrationOffice) ctx.officeType = parsed.registrationOffice;
  if (parsed.applicantRelationship) ctx.applicantRelationship = parsed.applicantRelationship;
  if (parsed.birthLocation) ctx.birthLocation = parsed.birthLocation;
  return ctx;
}

/** Validate incoming non-sensitive URL params for `/services/death/apply`. */
export function parseDeathApplyHandoffParams(params: RawSearchParams): DeathApplyHandoffContext {
  const rawDelay = firstString(params.delay) ?? firstString(params.period);
  const rawOffice = firstString(params.office) ?? firstString(params.loc);
  const ctx: DeathApplyHandoffContext = {};
  if (rawDelay && VALID_DEATH_DELAYS.has(rawDelay)) {
    ctx.delay = rawDelay as DeathDelayCategory;
  }
  if (rawOffice && VALID_OFFICES.has(rawOffice)) {
    ctx.officeType = rawOffice as BirthRegistrationLocation;
  }
  return ctx;
}

/** Build validated non-sensitive handoff URL from confirmed selections to `/services/birth/apply`. */
export function buildBirthApplyHref(confirmed: BirthAssistantConfirmedMap): string {
  const clean = sanitizeConfirmedMap(confirmed);
  const sp = new URLSearchParams();
  if (clean.ageGroup) sp.set('age', clean.ageGroup);
  if (clean.registrationOffice) sp.set('office', clean.registrationOffice);
  if (clean.applicantRelationship) sp.set('rel', clean.applicantRelationship);
  if (clean.birthLocation) sp.set('place', clean.birthLocation);
  const qs = sp.toString();
  return qs ? `/services/birth/apply?${qs}` : '/services/birth/apply';
}

/** Build validated non-sensitive handoff URL to `/services/death/apply`. */
export function buildDeathApplyHref(ctx: DeathApplyHandoffContext): string {
  const sp = new URLSearchParams();
  if (ctx.delay && VALID_DEATH_DELAYS.has(ctx.delay)) sp.set('delay', ctx.delay);
  if (ctx.officeType && VALID_OFFICES.has(ctx.officeType)) sp.set('office', ctx.officeType);
  const qs = sp.toString();
  return qs ? `/services/death/apply?${qs}` : '/services/death/apply';
}

export function createBirthAssistantState(
  incoming: BirthAssistantConfirmedMap = {},
): BirthAssistantState {
  const validIncoming = sanitizeConfirmedMap(incoming);
  return {
    exampleValues: BIRTH_ASSISTANT_EXAMPLE,
    incomingSelections: validIncoming,
    confirmed: { ...validIncoming },
    acceptedExample: false,
    lastInvalidations: [],
  };
}

/**
 * Explicitly record ONE user selection and invalidate incompatible dependent answers
 * without ever silently confirming or guessing unrelated fields.
 */
export function selectBirthAssistantField<K extends BirthAssistantField>(
  state: BirthAssistantState,
  field: K,
  value: BirthAssistantValues[K],
): BirthAssistantState {
  const nextConfirmed: BirthAssistantConfirmedMap = { ...state.confirmed };
  const invalidations: BirthAssistantInvalidationReason[] = [];

  if (field === 'applicantRelationship' && value === 'self') {
    if (nextConfirmed.ageGroup && !isBirthSelfApplicationAllowed(nextConfirmed.ageGroup)) {
      return state;
    }
  }

  if (field === 'registrationOffice' && value === 'birthplace') {
    if (nextConfirmed.birthLocation === 'abroad') {
      return state;
    }
  }

  nextConfirmed[field] = value;

  // Dependent validation 1: Changing adult -> minor invalidates incompatible 'self' applicant
  if (field === 'ageGroup') {
    const nextAge = value as BirthAgeCategory;
    if (
      nextConfirmed.applicantRelationship === 'self' &&
      !isBirthSelfApplicationAllowed(nextAge)
    ) {
      delete nextConfirmed.applicantRelationship;
      invalidations.push('selfInvalidatedForMinor');
    }
  }

  // Dependent validation 2: Changing birthLocation -> abroad invalidates incompatible 'birthplace' office
  // (Does NOT automatically assume 'mission' or 'permanent' — user explicitly chooses office)
  if (field === 'birthLocation') {
    const nextPlace = value as BirthPlaceCategory;
    if (nextPlace === 'abroad' && nextConfirmed.registrationOffice === 'birthplace') {
      delete nextConfirmed.registrationOffice;
      invalidations.push('birthplaceOfficeInvalidForAbroad');
    }
  }

  return {
    ...state,
    confirmed: nextConfirmed,
    acceptedExample: false,
    lastInvalidations: invalidations,
  };
}

/** Explicitly accept all displayed example selections via "এই তথ্য নিশ্চিত করুন". */
export function acceptExampleSelections(state: BirthAssistantState): BirthAssistantState {
  return {
    ...state,
    confirmed: { ...state.exampleValues },
    acceptedExample: true,
    lastInvalidations: [],
  };
}

export function resetBirthAssistantState(): BirthAssistantState {
  return createBirthAssistantState({});
}

/** Build a partial birth plan strictly from confirmed fields (never assumes unconfirmed fields). */
function resolvePartialBirthPlan(confirmed: BirthAssistantConfirmedMap): ResolvedBirthPlan {
  const scope: RegistrationOfficeScope =
    confirmed.registrationOffice === 'mission' ? 'mission' : 'domestic';
  const feeTier: RegistrationFeeTier = confirmed.ageGroup
    ? getBirthFeeTierForAge(confirmed.ageGroup)
    : '0to45';
  const feeRule = resolveRegistrationFee(feeTier, scope);

  const advisoryKeys: string[] = [];
  if (confirmed.ageGroup === '0to45') {
    advisoryKeys.push(confirmed.registrationOffice === 'mission' ? 'free45DaysMission' : 'free45Days');
  }
  if (confirmed.registrationOffice === 'mission' || confirmed.birthLocation === 'abroad') {
    advisoryKeys.push('missionRule');
  }
  if (confirmed.ageGroup === '5yTo18y') {
    advisoryKeys.push('minorUnder18Rule');
  }
  if (confirmed.ageGroup === '5yTo18y' || confirmed.ageGroup === '18plus') {
    advisoryKeys.push('post2001Rule');
  } else if (confirmed.ageGroup) {
    advisoryKeys.push('parentsUbrnRequired');
  }

  const mandatoryRequirements: DocumentRequirementNode[] = [];
  const supportingDocuments: SingleDocumentRequirement[] = [];

  // 1. Birth/age proof ONLY when supported by confirmed fields
  if (confirmed.birthLocation === 'abroad') {
    mandatoryRequirements.push({
      id: 'foreign-birth-cert',
      kind: 'single',
      category: 'required',
      titleKey: 'foreignBirthCert.title',
      descKey: 'foreignBirthCert.desc',
    });
  } else if (confirmed.ageGroup === '5yTo18y' || confirmed.ageGroup === '18plus') {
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
    if (confirmed.birthLocation === 'hospital') {
      supportingDocuments.push({
        id: 'hospital-discharge',
        kind: 'single',
        category: 'supporting',
        titleKey: 'hospitalDischarge.title',
        descKey: 'hospitalDischarge.desc',
      });
    }
  } else if (confirmed.birthLocation === 'hospital' && confirmed.ageGroup === '46dTo5y') {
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
  } else if (confirmed.birthLocation === 'hospital' && confirmed.ageGroup === '0to45') {
    mandatoryRequirements.push({
      id: 'hospital-discharge',
      kind: 'single',
      category: 'required',
      titleKey: 'hospitalDischarge.title',
      descKey: 'hospitalDischarge.desc',
    });
    supportingDocuments.push({
      id: 'epi-card',
      kind: 'single',
      category: 'supporting',
      titleKey: 'epiCard.title',
      descKey: 'epiCard.desc',
    });
  } else if (
    confirmed.birthLocation === 'home' &&
    (confirmed.ageGroup === '0to45' || confirmed.ageGroup === '46dTo5y')
  ) {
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

  // 2. Parents' UBRN (common requirement across birth registration)
  mandatoryRequirements.push({
    id: 'parents-ubrn',
    kind: 'single',
    category: 'required',
    titleKey: 'parentsUbrn.title',
    descKey: 'parentsUbrn.desc',
  });

  // 3. Applicant proof ONLY when applicantRelationship is explicitly confirmed
  if (confirmed.applicantRelationship === 'guardian') {
    mandatoryRequirements.push({
      id: 'guardian-proof',
      kind: 'single',
      category: 'conditional',
      titleKey: 'guardianProof.title',
      descKey: 'guardianProof.desc',
    });
  } else if (
    confirmed.applicantRelationship === 'self' &&
    confirmed.ageGroup === '18plus'
  ) {
    mandatoryRequirements.push({
      id: 'self-id',
      kind: 'single',
      category: 'conditional',
      titleKey: 'selfId.title',
      descKey: 'selfId.desc',
    });
  }

  // 4. Office jurisdiction proof ONLY when registrationOffice is explicitly confirmed
  if (confirmed.registrationOffice === 'mission') {
    mandatoryRequirements.push({
      id: 'mission-passport',
      kind: 'single',
      category: 'conditional',
      titleKey: 'missionPassport.title',
      descKey: 'missionPassport.desc',
    });
  } else if (confirmed.registrationOffice === 'permanent') {
    mandatoryRequirements.push({
      id: 'permanent-address',
      kind: 'single',
      category: 'required',
      titleKey: 'permanentAddress.title',
      descKey: 'permanentAddress.desc',
    });
  } else if (confirmed.registrationOffice === 'birthplace') {
    mandatoryRequirements.push({
      id: 'birthplace-address',
      kind: 'single',
      category: 'required',
      titleKey: 'birthplaceAddress.title',
      descKey: 'birthplaceAddress.desc',
    });
  }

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

export function deriveBirthAssistantView(state: BirthAssistantState): DerivedBirthAssistantView {
  const confirmedFields = BIRTH_ASSISTANT_FIELDS.filter((f) => Boolean(state.confirmed[f]));
  const missingFields = BIRTH_ASSISTANT_FIELDS.filter((f) => !state.confirmed[f]);
  const confirmedCount = confirmedFields.length;
  const totalCount = BIRTH_ASSISTANT_FIELDS.length;
  const remainingCount = totalCount - confirmedCount;

  const mode: BirthAssistantMode =
    confirmedCount === 0 ? 'initial' : remainingCount === 0 ? 'complete' : 'partial';

  const isIncomingAgeAndOfficePartial =
    mode === 'partial' &&
    Boolean(state.incomingSelections.ageGroup && state.incomingSelections.registrationOffice) &&
    Boolean(state.confirmed.ageGroup && state.confirmed.registrationOffice) &&
    !state.confirmed.birthLocation &&
    !state.confirmed.applicantRelationship;

  if (mode === 'initial') {
    const exampleInput: BirthEligibilityInput = {
      ageGroup: state.exampleValues.ageGroup,
      birthPlace: state.exampleValues.birthLocation,
      relation: state.exampleValues.applicantRelationship,
      location: state.exampleValues.registrationOffice,
    };
    const examplePlan = resolveBirthEligibilityPlan(exampleInput);
    return {
      mode,
      applicableFields: BIRTH_ASSISTANT_FIELDS,
      confirmedFields,
      missingFields,
      confirmedCount,
      totalCount,
      remainingCount,
      isIncomingAgeAndOfficePartial: false,
      feeRule: examplePlan.feeRule,
      officeKey: examplePlan.officeKey,
      plan: examplePlan,
    };
  }

  if (mode === 'complete') {
    const completeInput: BirthEligibilityInput = {
      ageGroup: state.confirmed.ageGroup!,
      birthPlace: state.confirmed.birthLocation!,
      relation: state.confirmed.applicantRelationship!,
      location: state.confirmed.registrationOffice!,
    };
    const completePlan = resolveBirthEligibilityPlan(completeInput);
    return {
      mode,
      applicableFields: BIRTH_ASSISTANT_FIELDS,
      confirmedFields,
      missingFields,
      confirmedCount,
      totalCount,
      remainingCount,
      isIncomingAgeAndOfficePartial: false,
      feeRule: completePlan.feeRule,
      officeKey: completePlan.officeKey,
      plan: completePlan,
    };
  }

  // PARTIAL STATE: Derive ONLY what is strictly supported by confirmed answers
  const officeKey: RegistrationOfficeScope | null = state.confirmed.registrationOffice
    ? state.confirmed.registrationOffice === 'mission'
      ? 'mission'
      : 'domestic'
    : null;

  let feeRule: ResolvedFeeRule | null = null;
  if (state.confirmed.ageGroup && officeKey) {
    feeRule = resolveRegistrationFee(getBirthFeeTierForAge(state.confirmed.ageGroup), officeKey);
  } else if (state.confirmed.ageGroup === '0to45') {
    // Verified Rules 2018: 0–45 days is free both domestically and at Bangladesh missions abroad
    feeRule = resolveRegistrationFee('0to45', 'domestic');
  }

  return {
    mode,
    applicableFields: BIRTH_ASSISTANT_FIELDS,
    confirmedFields,
    missingFields,
    confirmedCount,
    totalCount,
    remainingCount,
    isIncomingAgeAndOfficePartial,
    feeRule,
    officeKey,
    plan: resolvePartialBirthPlan(state.confirmed),
  };
}

/**
 * Accurate, non-premature fee guidance for the Birth Registration Wizard.
 * - Actual DOB + office always takes precedence over preliminary context.
 * - Never claims a newborn free fee on direct entry before DOB/context exists.
 */
export function resolveBirthWizardFeeGuidance(args: {
  dob: string;
  officeType: BirthRegistrationLocation | '';
  preliminaryAgeGroup?: BirthAgeCategory;
  preliminaryOfficeType?: BirthRegistrationLocation;
  now?: Date;
}): WizardFeeGuidance {
  const parsedDob = parseIsoDate(args.dob);
  const scope: RegistrationOfficeScope | null = args.officeType
    ? args.officeType === 'mission'
      ? 'mission'
      : 'domestic'
    : null;

  if (parsedDob) {
    const tier = computeFeeTierFromIsoDate(args.dob, args.now);
    if (scope) {
      return {
        status: 'calculated',
        source: 'actualDate',
        feeRule: resolveRegistrationFee(tier, scope),
        tier,
        scope,
      };
    }
    if (tier === '0to45') {
      return {
        status: 'calculated',
        source: 'actualDate',
        feeRule: resolveRegistrationFee('0to45', 'domestic'),
        tier: '0to45',
        scope: null,
      };
    }
    return {
      status: 'pending',
      source: 'none',
      feeRule: null,
      tier,
      scope: null,
    };
  }

  // No actual DOB yet — check confirmed preliminary context
  if (args.preliminaryAgeGroup) {
    const tier = getBirthFeeTierForAge(args.preliminaryAgeGroup);
    const prelimScope: RegistrationOfficeScope | null =
      scope ??
      (args.preliminaryOfficeType
        ? args.preliminaryOfficeType === 'mission'
          ? 'mission'
          : 'domestic'
        : null);

    if (prelimScope || tier === '0to45') {
      return {
        status: 'preliminary',
        source: 'preliminaryContext',
        feeRule: resolveRegistrationFee(tier, prelimScope ?? 'domestic'),
        tier,
        scope: prelimScope,
      };
    }
  }

  return {
    status: 'pending',
    source: 'none',
    feeRule: null,
    tier: null,
    scope,
  };
}

/**
 * Accurate, non-premature fee guidance for the Death Registration Wizard.
 * Uses death registration timing rules (dateOfDeath -> delay tier), NEVER birth age.
 */
export function resolveDeathWizardFeeGuidance(args: {
  dateOfDeath: string;
  officeType: BirthRegistrationLocation | '';
  preliminaryDelay?: DeathDelayCategory;
  preliminaryOfficeType?: BirthRegistrationLocation;
  now?: Date;
}): WizardFeeGuidance {
  const parsedDod = parseIsoDate(args.dateOfDeath);
  const scope: RegistrationOfficeScope | null = args.officeType
    ? args.officeType === 'mission'
      ? 'mission'
      : 'domestic'
    : null;

  if (parsedDod) {
    const tier = computeFeeTierFromIsoDate(args.dateOfDeath, args.now);
    if (scope) {
      return {
        status: 'calculated',
        source: 'actualDate',
        feeRule: resolveRegistrationFee(tier, scope),
        tier,
        scope,
      };
    }
    if (tier === '0to45') {
      return {
        status: 'calculated',
        source: 'actualDate',
        feeRule: resolveRegistrationFee('0to45', 'domestic'),
        tier: '0to45',
        scope: null,
      };
    }
    return {
      status: 'pending',
      source: 'none',
      feeRule: null,
      tier,
      scope: null,
    };
  }

  if (args.preliminaryDelay) {
    const prelimScope: RegistrationOfficeScope | null =
      scope ??
      (args.preliminaryOfficeType
        ? args.preliminaryOfficeType === 'mission'
          ? 'mission'
          : 'domestic'
        : null);
    if (prelimScope || args.preliminaryDelay === '0to45') {
      return {
        status: 'preliminary',
        source: 'preliminaryContext',
        feeRule: resolveRegistrationFee(args.preliminaryDelay, prelimScope ?? 'domestic'),
        tier: args.preliminaryDelay,
        scope: prelimScope,
      };
    }
  }

  return {
    status: 'pending',
    source: 'none',
    feeRule: null,
    tier: null,
    scope,
  };
}

/** Map confirmed assistant applicant relationship into Birth Wizard Step 5 fields (non-sensitive only). */
export function mapAssistantRelationToBirthWizard(
  rel?: BirthApplicantRelation,
  ageGroup?: BirthAgeCategory,
): { applicantType?: 'self' | 'father' | 'mother' | 'other'; applicantRelation?: string } {
  if (!rel) return {};
  if (rel === 'self') {
    if (!ageGroup || isBirthSelfApplicationAllowed(ageGroup)) {
      return { applicantType: 'self', applicantRelation: '' };
    }
    return {};
  }
  if (rel === 'guardian') {
    return { applicantType: 'other', applicantRelation: 'guardian' };
  }
  // 'parent' could be father or mother — leave applicantType unset so citizen chooses Father or Mother explicitly
  return {};
}
