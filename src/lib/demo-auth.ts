import * as React from 'react';
import type { StatusChipVariant } from '@/components/ui/status-chip';
import { getDevicePrivacyMode, subscribeDevicePrivacyMode } from './device-privacy';
import {
  mapLifecycleToStatusChip,
  SEEDED_WORKFLOW_RECORDS,
  upsertSanitizedWorkflowRecord,
  useWorkflowRecords,
  type DemoLifecycleStatus,
} from './demo-workflow-store';

export interface DemoUserSession {
  role: 'citizen' | 'registrar';
  nameBn: string;
  nameEn: string;
  mobile: string;
  email: string;
  officeBn?: string;
  officeEn?: string;
  signedInAt: string;
}

export interface DemoApplicationItem {
  id: string;
  kind: 'birth' | 'death' | 'correction' | 'reprint' | 'cancel';
  applicantNameBn: string;
  applicantNameEn: string;
  submittedDateIso: string;
  dobIso: string;
  officeBn: string;
  officeEn: string;
  status: Extract<StatusChipVariant, 'approved' | 'inReview' | 'pending' | 'escalated' | 'rejected'>;
  lifecycleStatus?: DemoLifecycleStatus;
  returnReason?: string;
  feeBdt: number;
  feePaid: boolean;
}

export interface ActiveDraftSummary {
  key: string;
  kind: 'birth' | 'death' | 'correction';
  href: string;
  stepIndex: number;
  totalSteps: number;
  savedAt: string;
}

const AUTH_KEY = 'bdris.demoAuth.v1';

const authListeners = new Set<() => void>();

let cachedAuthRaw: string | null | undefined;
let cachedAuthVal: DemoUserSession | null = null;

export const DEFAULT_DEMO_CITIZEN: DemoUserSession = {
  role: 'citizen',
  nameBn: 'মোঃ তানভীর রহমান (নমুনা)',
  nameEn: 'Md. Tanvir Rahman (Sample)',
  mobile: '01712345678',
  email: 'tanvir-demo@example.invalid',
  signedInAt: '2026-12-18T10:00:00.000Z',
};

export const DEFAULT_DEMO_REGISTRAR: DemoUserSession = {
  role: 'registrar',
  nameBn: 'ডা. ফারহানা ইসলাম (নিবন্ধক — নমুনা)',
  nameEn: 'Dr. Farhana Islam (Registrar — Sample)',
  mobile: '01819000111',
  email: 'registrar-demo@example.invalid',
  officeBn: 'ঢাকা উত্তর সিটি কর্পোরেশন, অঞ্চল-২ (মিরপুর)',
  officeEn: 'Dhaka North City Corporation, Zone-2 (Mirpur)',
  signedInAt: '2026-12-18T09:00:00.000Z',
};

export const SEEDED_DEMO_APPLICATIONS: readonly DemoApplicationItem[] = [
  {
    id: 'BDRIS-2026-BR-10421',
    kind: 'birth',
    applicantNameBn: 'আয়ান রহমান (নমুনা)',
    applicantNameEn: 'Ayan Rahman (Sample)',
    submittedDateIso: '2026-12-10',
    dobIso: '2026-11-28',
    officeBn: 'ঢাকা উত্তর সিটি কর্পোরেশন, অঞ্চল-২',
    officeEn: 'Dhaka North City Corporation, Zone-2',
    status: 'approved',
    feeBdt: 0,
    feePaid: true,
  },
  {
    id: 'BDRIS-2026-CR-30512',
    kind: 'correction',
    applicantNameBn: 'তানজিনা আক্তার মিথিলা (নমুনা)',
    applicantNameEn: 'Tanjina Akter Mithila (Sample)',
    submittedDateIso: '2026-12-14',
    dobIso: '2001-05-14',
    officeBn: 'সাভার পৌরসভা, ঢাকা',
    officeEn: 'Savar Pourashava, Dhaka',
    status: 'inReview',
    feeBdt: 100,
    feePaid: true,
  },
  {
    id: 'BDRIS-2026-DR-20843',
    kind: 'death',
    applicantNameBn: 'মরহুম আব্দুল করিম মৃধা (নমুনা)',
    applicantNameEn: 'Late Abdul Karim Mridha (Sample)',
    submittedDateIso: '2026-12-16',
    dobIso: '1948-03-10',
    officeBn: 'সাভার পৌরসভা, ঢাকা',
    officeEn: 'Savar Pourashava, Dhaka',
    status: 'pending',
    feeBdt: 25,
    feePaid: false,
  },
  {
    id: 'BDRIS-2026-RP-40191',
    kind: 'reprint',
    applicantNameBn: 'মোঃ তানভীর রহমান (নমুনা)',
    applicantNameEn: 'Md. Tanvir Rahman (Sample)',
    submittedDateIso: '2026-12-08',
    dobIso: '1991-06-15',
    officeBn: 'চট্টগ্রাম সিটি কর্পোরেশন, ওয়ার্ড ১৪',
    officeEn: 'Chattogram City Corporation, Ward 14',
    status: 'approved',
    feeBdt: 50,
    feePaid: true,
  },
] as const;

function getAuthSnapshot(): DemoUserSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(AUTH_KEY);
    if (raw === cachedAuthRaw) return cachedAuthVal;
    cachedAuthRaw = raw;
    cachedAuthVal = raw ? (JSON.parse(raw) as DemoUserSession) : null;
    return cachedAuthVal;
  } catch {
    return null;
  }
}

function subscribeAuth(listener: () => void): () => void {
  authListeners.add(listener);
  return () => authListeners.delete(listener);
}

export function signInDemoUser(session: DemoUserSession): void {
  if (typeof window === 'undefined') return;
  const serialized = JSON.stringify(session);
  cachedAuthRaw = serialized;
  cachedAuthVal = session;
  try {
    window.localStorage.setItem(AUTH_KEY, serialized);
  } catch {
    // Ignore storage errors
  }
  for (const listener of authListeners) listener();
}

export function signOutDemoUser(): void {
  if (typeof window === 'undefined') return;
  cachedAuthRaw = null;
  cachedAuthVal = null;
  try {
    window.localStorage.removeItem(AUTH_KEY);
  } catch {
    // Ignore storage errors
  }
  for (const listener of authListeners) listener();
}

export function useDemoSession(): DemoUserSession | null {
  return React.useSyncExternalStore(subscribeAuth, getAuthSnapshot, () => null);
}

export function recordDemoApplication(item: DemoApplicationItem): void {
  if (typeof window === 'undefined') return;
  // Synchronize into the single connected fictional workflow store (respects Shared Device mode)
  upsertSanitizedWorkflowRecord({
    id: item.id,
    kind: item.kind,
    applicantNameBn: item.applicantNameBn,
    applicantNameEn: item.applicantNameEn,
    submittedDateIso: item.submittedDateIso,
    dobIso: item.dobIso,
    officeBn: item.officeBn,
    officeEn: item.officeEn,
    feeBdt: item.feeBdt,
    feePaid: item.feePaid,
  });
}

export function useDemoApplications(): DemoApplicationItem[] {
  const workflowRecords = useWorkflowRecords();
  return React.useMemo<DemoApplicationItem[]>(() => {
    const source = workflowRecords.length > 0 ? workflowRecords : SEEDED_WORKFLOW_RECORDS;
    return source.map((rec) => {
      const mapped = mapLifecycleToStatusChip(rec.status);
      const chipStatus: DemoApplicationItem['status'] =
        mapped === 'approved' ||
        mapped === 'inReview' ||
        mapped === 'pending' ||
        mapped === 'escalated' ||
        mapped === 'rejected'
          ? mapped
          : 'inReview';
      return {
        id: rec.id,
        kind: rec.kind,
        applicantNameBn: rec.applicantNameBn,
        applicantNameEn: rec.applicantNameEn,
        submittedDateIso: rec.submittedDateIso,
        dobIso: rec.dobIso,
        officeBn: rec.officeBn,
        officeEn: rec.officeEn,
        status: chipStatus,
        lifecycleStatus: rec.status,
        returnReason: rec.returnReason,
        feeBdt: rec.feeBdt,
        feePaid: rec.feePaid,
      };
    });
  }, [workflowRecords]);
}

const DRAFT_KEYS: readonly {
  key: string;
  kind: 'birth' | 'death' | 'correction';
  href: string;
  totalSteps: number;
}[] = [
  { key: 'bdris.draft.birth.v1', kind: 'birth', href: '/services/birth/apply', totalSteps: 8 },
  { key: 'bdris.draft.death.v1', kind: 'death', href: '/services/death/apply', totalSteps: 7 },
  {
    key: 'bdris.wizard.correction.v1',
    kind: 'correction',
    href: '/services/birth/correction',
    totalSteps: 5,
  },
  {
    key: 'bdris.wizard.deathCorrection.v1',
    kind: 'correction',
    href: '/services/death/correction',
    totalSteps: 5,
  },
];

let cachedDraftSig = '';
let cachedDraftList: ActiveDraftSummary[] = [];
const EMPTY_DRAFTS: ActiveDraftSummary[] = [];

function getDraftsSnapshot(): ActiveDraftSummary[] {
  if (typeof window === 'undefined') return EMPTY_DRAFTS;
  // Never expose personal local drafts when Shared Device mode is active
  if (getDevicePrivacyMode() === 'shared') return EMPTY_DRAFTS;
  try {
    const parts: string[] = [];
    const found: ActiveDraftSummary[] = [];
    for (const cfg of DRAFT_KEYS) {
      const raw = window.localStorage.getItem(cfg.key);
      parts.push(raw ?? '');
      if (raw) {
        const parsed = JSON.parse(raw) as { stepIndex?: number; savedAt?: string };
        if (typeof parsed.stepIndex === 'number') {
          found.push({
            key: cfg.key,
            kind: cfg.kind,
            href: cfg.href,
            stepIndex: parsed.stepIndex,
            totalSteps: cfg.totalSteps,
            savedAt: parsed.savedAt ?? new Date().toISOString(),
          });
        }
      }
    }
    const sig = parts.join('||');
    if (sig === cachedDraftSig) return cachedDraftList;
    cachedDraftSig = sig;
    cachedDraftList = found;
    return cachedDraftList;
  } catch {
    return EMPTY_DRAFTS;
  }
}

const draftLocalListeners = new Set<() => void>();

export function clearDraftByKey(key: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage errors
  }
  cachedDraftSig = '';
  for (const l of draftLocalListeners) l();
}

function subscribeDraftStorage(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  draftLocalListeners.add(listener);
  const handler = () => listener();
  const unsubPrivacy = subscribeDevicePrivacyMode(listener);
  window.addEventListener('storage', handler);
  window.addEventListener('focus', handler);
  return () => {
    draftLocalListeners.delete(listener);
    unsubPrivacy();
    window.removeEventListener('storage', handler);
    window.removeEventListener('focus', handler);
  };
}

export function useActiveWizardDrafts(): ActiveDraftSummary[] {
  return React.useSyncExternalStore(subscribeDraftStorage, getDraftsSnapshot, () => EMPTY_DRAFTS);
}
