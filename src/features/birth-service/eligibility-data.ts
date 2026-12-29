'use client';

import * as React from 'react';
import {
  getDevicePrivacyMode,
  subscribeDevicePrivacyMode,
  useDevicePrivacyMode,
} from '@/lib/device-privacy';
import {
  resolveBirthEligibilityPlan,
  type BirthAgeCategory,
  type BirthApplicantRelation,
  type BirthEligibilityInput,
  type BirthPlaceCategory,
  type BirthRegistrationLocation,
  type ResolvedBirthPlan,
} from '@/lib/registration-rules';

export type AgeGroup = BirthAgeCategory;
export type BirthPlace = BirthPlaceCategory;
export type ApplicantRelation = BirthApplicantRelation;
export type RegistrationLocation = BirthRegistrationLocation;
export type EligibilitySelection = BirthEligibilityInput;
export type EligibilityPlan = ResolvedBirthPlan;

export const DEFAULT_ELIGIBILITY: EligibilitySelection = {
  ageGroup: '0to45',
  birthPlace: 'hospital',
  relation: 'parent',
  location: 'birthplace',
};

export function computeEligibilityPlan(sel: EligibilitySelection): EligibilityPlan {
  return resolveBirthEligibilityPlan(sel);
}

// Local browser persistence for checked documents (respects Personal vs Shared Device privacy mode)
const CHECKLIST_KEY = 'bdris.birthChecklist.v1';
const BIRTH_DRAFT_KEY = 'bdris.draft.birth.v1';

const checklistListeners = new Set<() => void>();
let cachedChecklistRaw: string | null = null;
let cachedCheckedIds: readonly string[] = [];
let transientSharedChecklistIds: readonly string[] = [];
const EMPTY_ARRAY: readonly string[] = [];

function getChecklistSnapshot(): readonly string[] {
  if (typeof window === 'undefined') return EMPTY_ARRAY;
  if (getDevicePrivacyMode() === 'shared') return transientSharedChecklistIds;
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
  const unsubPrivacy = subscribeDevicePrivacyMode(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === CHECKLIST_KEY) listener();
  };
  if (typeof window !== 'undefined') window.addEventListener('storage', onStorage);
  return () => {
    checklistListeners.delete(listener);
    unsubPrivacy();
    if (typeof window !== 'undefined') window.removeEventListener('storage', onStorage);
  };
}

function writeChecklist(next: readonly string[]): void {
  if (getDevicePrivacyMode() === 'shared') {
    transientSharedChecklistIds = next;
    for (const l of checklistListeners) l();
    return;
  }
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
  const deviceMode = useDevicePrivacyMode();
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

  return { checkedIds, toggleDoc, resetChecklist, deviceMode };
}

// Detect whether the user already has an unfinished Birth Wizard draft (suppressed in Shared Device mode)
const draftListeners = new Set<() => void>();

function getHasBirthDraft(): boolean {
  if (typeof window === 'undefined') return false;
  if (getDevicePrivacyMode() === 'shared') return false;
  try {
    const raw = window.localStorage.getItem(BIRTH_DRAFT_KEY);
    return Boolean(raw && raw.length > 2);
  } catch {
    return false;
  }
}

function subscribeBirthDraft(listener: () => void): () => void {
  draftListeners.add(listener);
  const unsubPrivacy = subscribeDevicePrivacyMode(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === BIRTH_DRAFT_KEY) listener();
  };
  if (typeof window !== 'undefined') window.addEventListener('storage', onStorage);
  return () => {
    draftListeners.delete(listener);
    unsubPrivacy();
    if (typeof window !== 'undefined') window.removeEventListener('storage', onStorage);
  };
}

export function useHasBirthDraft(): boolean {
  return React.useSyncExternalStore(subscribeBirthDraft, getHasBirthDraft, () => false);
}
