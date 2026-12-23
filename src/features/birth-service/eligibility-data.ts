'use client';

import * as React from 'react';

export type AgeGroup = '0to45' | '46dTo5y' | 'over5y';
export type BirthPlace = 'hospital' | 'home' | 'abroad';
export type ApplicantRelation = 'parent' | 'self' | 'guardian';
export type RegistrationLocation = 'birthplace' | 'permanent' | 'mission';

export interface EligibilitySelection {
  ageGroup: AgeGroup;
  birthPlace: BirthPlace;
  relation: ApplicantRelation;
  location: RegistrationLocation;
}

export type DocumentRequirementKind = 'essential' | 'helpful' | 'afterOnline';

export interface TailoredDocumentItem {
  id: string;
  titleKey: string;
  descKey: string;
  requirement: DocumentRequirementKind;
}

export interface EligibilityPlan {
  feeBdt: number | null;
  officeKey: 'domestic' | 'mission';
  processingKey: 'domestic' | 'mission';
  advisoryKeys: string[];
  /** Pre-application documents checkable before starting the online form */
  documents: TailoredDocumentItem[];
  /** Post-online submission reminder (excluded from pre-application 100% progress denominator) */
  postOnlineDoc: TailoredDocumentItem;
}

export const DEFAULT_ELIGIBILITY: EligibilitySelection = {
  ageGroup: '0to45',
  birthPlace: 'hospital',
  relation: 'parent',
  location: 'birthplace',
};

export function computeEligibilityPlan(sel: EligibilitySelection): EligibilityPlan {
  const isMission = sel.location === 'mission';
  const feeBdt = isMission
    ? null
    : sel.ageGroup === '0to45'
      ? 0
      : sel.ageGroup === '46dTo5y'
        ? 25
        : 50;

  const advisoryKeys: string[] = [];
  if (sel.ageGroup === '0to45' && !isMission) {
    advisoryKeys.push('free45Days');
  }
  if (isMission || sel.birthPlace === 'abroad') {
    advisoryKeys.push('missionRule');
  }
  if (sel.relation === 'self' && sel.ageGroup !== 'over5y') {
    advisoryKeys.push('minorSelfHint');
  }
  if (sel.ageGroup === 'over5y') {
    advisoryKeys.push('post2001Rule');
  } else {
    advisoryKeys.push('parentsUbrnRequired');
  }

  const documents: TailoredDocumentItem[] = [];

  // 1. Primary birth proof by place of birth
  if (sel.birthPlace === 'hospital') {
    documents.push({
      id: 'hospital-discharge',
      titleKey: 'hospitalDischarge.title',
      descKey: 'hospitalDischarge.desc',
      requirement: 'essential',
    });
  } else if (sel.birthPlace === 'home') {
    documents.push({
      id: 'home-birth-attestation',
      titleKey: 'homeBirthAttestation.title',
      descKey: 'homeBirthAttestation.desc',
      requirement: 'essential',
    });
  } else {
    documents.push({
      id: 'foreign-birth-cert',
      titleKey: 'foreignBirthCert.title',
      descKey: 'foreignBirthCert.desc',
      requirement: 'essential',
    });
  }

  // 2. Age-specific supporting proof
  if (sel.ageGroup === 'over5y') {
    documents.push({
      id: 'age-proof-over5',
      titleKey: 'ageProofOver5.title',
      descKey: 'ageProofOver5.desc',
      requirement: 'essential',
    });
  } else if (sel.birthPlace !== 'abroad') {
    documents.push({
      id: 'epi-card',
      titleKey: 'epiCard.title',
      descKey: 'epiCard.desc',
      requirement: sel.birthPlace === 'home' || sel.ageGroup === '46dTo5y' ? 'essential' : 'helpful',
    });
  }

  // 3. Parents' UBRN & identity
  documents.push({
    id: 'parents-ubrn',
    titleKey: 'parentsUbrn.title',
    descKey: 'parentsUbrn.desc',
    requirement: 'essential',
  });

  // 4. Applicant relationship proof
  if (sel.relation === 'guardian') {
    documents.push({
      id: 'guardian-proof',
      titleKey: 'guardianProof.title',
      descKey: 'guardianProof.desc',
      requirement: 'essential',
    });
  } else if (sel.relation === 'self' && sel.ageGroup === 'over5y') {
    documents.push({
      id: 'self-id',
      titleKey: 'selfId.title',
      descKey: 'selfId.desc',
      requirement: 'essential',
    });
  }

  // 5. Address / Office jurisdiction proof
  if (sel.location === 'mission') {
    documents.push({
      id: 'mission-passport',
      titleKey: 'missionPassport.title',
      descKey: 'missionPassport.desc',
      requirement: 'essential',
    });
  } else if (sel.location === 'permanent') {
    documents.push({
      id: 'permanent-address',
      titleKey: 'permanentAddress.title',
      descKey: 'permanentAddress.desc',
      requirement: 'essential',
    });
  } else {
    documents.push({
      id: 'birthplace-address',
      titleKey: 'birthplaceAddress.title',
      descKey: 'birthplaceAddress.desc',
      requirement: 'essential',
    });
  }

  // 6. Online printout reminder (kept separate from pre-application checkable progress so 100% readiness is genuinely reachable)
  const postOnlineDoc: TailoredDocumentItem = {
    id: 'printed-form',
    titleKey: 'printedForm.title',
    descKey: 'printedForm.desc',
    requirement: 'afterOnline',
  };

  return {
    feeBdt,
    officeKey: isMission ? 'mission' : 'domestic',
    processingKey: isMission ? 'mission' : 'domestic',
    advisoryKeys,
    documents,
    postOnlineDoc,
  };
}

// Local browser persistence for checked documents (SSR-safe useSyncExternalStore)
const CHECKLIST_KEY = 'bdris.birthChecklist.v1';
const BIRTH_DRAFT_KEY = 'bdris.draft.birth.v1';

const checklistListeners = new Set<() => void>();
let cachedChecklistRaw: string | null = null;
let cachedCheckedIds: readonly string[] = [];
const EMPTY_ARRAY: readonly string[] = [];

function getChecklistSnapshot(): readonly string[] {
  if (typeof window === 'undefined') return EMPTY_ARRAY;
  try {
    const raw = window.localStorage.getItem(CHECKLIST_KEY);
    if (raw === cachedChecklistRaw) return cachedCheckedIds;
    cachedChecklistRaw = raw;
    if (!raw) {
      cachedCheckedIds = EMPTY_ARRAY;
      return cachedCheckedIds;
    }
    const parsed = JSON.parse(raw);
    cachedCheckedIds = Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === 'string')
      : EMPTY_ARRAY;
    return cachedCheckedIds;
  } catch {
    return EMPTY_ARRAY;
  }
}

function subscribeChecklist(listener: () => void): () => void {
  checklistListeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === CHECKLIST_KEY) listener();
  };
  if (typeof window !== 'undefined') window.addEventListener('storage', onStorage);
  return () => {
    checklistListeners.delete(listener);
    if (typeof window !== 'undefined') window.removeEventListener('storage', onStorage);
  };
}

function writeChecklist(next: readonly string[]): void {
  const raw = JSON.stringify(next);
  cachedChecklistRaw = raw;
  cachedCheckedIds = next;
  try {
    window.localStorage.setItem(CHECKLIST_KEY, raw);
  } catch {
    // Ignore storage errors in restricted browsing modes
  }
  for (const l of checklistListeners) l();
}

export function useBirthDocumentChecklist() {
  const checkedIds = React.useSyncExternalStore(
    subscribeChecklist,
    getChecklistSnapshot,
    () => EMPTY_ARRAY,
  );

  const toggleDoc = React.useCallback((id: string) => {
    const current = getChecklistSnapshot();
    const exists = current.includes(id);
    const next = exists ? current.filter((item) => item !== id) : [...current, id];
    writeChecklist(next);
  }, []);

  const resetChecklist = React.useCallback(() => {
    writeChecklist([]);
  }, []);

  return { checkedIds, toggleDoc, resetChecklist };
}

// Detect whether the user already has an unfinished Birth Wizard draft in localStorage
const draftListeners = new Set<() => void>();

function getHasBirthDraft(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = window.localStorage.getItem(BIRTH_DRAFT_KEY);
    return Boolean(raw && raw.length > 2);
  } catch {
    return false;
  }
}

function subscribeBirthDraft(listener: () => void): () => void {
  draftListeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === BIRTH_DRAFT_KEY) listener();
  };
  if (typeof window !== 'undefined') window.addEventListener('storage', onStorage);
  return () => {
    draftListeners.delete(listener);
    if (typeof window !== 'undefined') window.removeEventListener('storage', onStorage);
  };
}

export function useHasBirthDraft(): boolean {
  return React.useSyncExternalStore(subscribeBirthDraft, getHasBirthDraft, () => false);
}
