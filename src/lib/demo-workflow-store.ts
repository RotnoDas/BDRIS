'use client';

import * as React from 'react';
import type { StatusChipVariant } from '@/components/ui/status-chip';
import { getDevicePrivacyMode, subscribeDevicePrivacyMode } from './device-privacy';
import { normalizeAsciiDigits } from './format';

/**
 * Connected Fictional Workflow Store (Frontend-Only Prototype State)
 * ------------------------------------------------------------------
 * Single source of truth synchronizing fictional demo applications across:
 * - Citizen Dashboard (/dashboard)
 * - Registrar Workspace (/registrar and registrar role on /dashboard)
 * - Application Tracking (/track)
 * - Print Center (/print) & Payment Demo (/pay)
 * - Chronological Activity History
 *
 * Privacy & safety guarantees:
 * - Uses fictional, sanitized demonstration records only (no NIDs, OTPs, passwords, or real files).
 * - Demo reset affects ONLY fictional workflow records & history — NEVER deletes personal drafts.
 * - In Shared Device mode, mutations stay strictly in-memory and never touch localStorage.
 */

export type DemoLifecycleStatus =
  | 'submitted'
  | 'underReview'
  | 'infoRequired'
  | 'resubmitted'
  | 'approved'
  | 'certificateReady'
  | 'collected'
  | 'rejected';

export type WorkflowActionType =
  | 'startReview'
  | 'requestInfo'
  | 'returnForFix'
  | 'approve'
  | 'reject'
  | 'markReady'
  | 'markCollected'
  | 'citizenResubmit'
  | 'citizenSubmit'
  | 'payFee';

export interface SampleDocCheckItem {
  id: string;
  labelBn: string;
  labelEn: string;
  verified: boolean;
}

export interface RequestedCorrectionDiff {
  fieldBn: string;
  fieldEn: string;
  currentVal: string;
  proposedVal: string;
}

export interface DemoWorkflowRecord {
  id: string;
  kind: 'birth' | 'death' | 'correction' | 'reprint' | 'cancel';
  officeCode: string;
  officeBn: string;
  officeEn: string;
  applicantNameBn: string;
  applicantNameEn: string;
  submittedDateIso: string;
  dobIso: string;
  status: DemoLifecycleStatus;
  feeBdt: number;
  feePaid: boolean;
  feePaidDateIso?: string;
  summaryBn: string;
  summaryEn: string;
  registrationMetaBn: string;
  registrationMetaEn: string;
  sampleDocuments: readonly SampleDocCheckItem[];
  requestedCorrections?: readonly RequestedCorrectionDiff[];
  returnReason?: string;
  citizenNote?: string;
}

export interface DemoActivityEntry {
  id: string;
  applicationId: string;
  action: WorkflowActionType;
  actorRole: 'registrar' | 'citizen';
  timestampIso: string;
  fromStatus: DemoLifecycleStatus | 'draft';
  toStatus: DemoLifecycleStatus;
  reason?: string;
}

export const DEMO_OFFICE_INFO = {
  code: 'DNCC-Z2',
  nameBn: 'ঢাকা উত্তর সিটি কর্পোরেশন, অঞ্চল-২ (মিরপুর)',
  nameEn: 'Dhaka North City Corporation, Zone-2 (Mirpur)',
  divisionBn: 'ঢাকা বিভাগ',
  divisionEn: 'Dhaka Division',
  registrarBn: 'ডা. ফারহানা ইসলাম (নিবন্ধক — নমুনা)',
  registrarEn: 'Dr. Farhana Islam (Registrar — Sample)',
  jurisdictionBn: 'ওয়ার্ড নং ২, ৩, ৪ ও ৫ (মিরপুর অঞ্চল — নমুনা অধিক্ষেত্র)',
  jurisdictionEn: 'Wards 2, 3, 4 & 5 (Mirpur Zone — Fictional Jurisdiction)',
} as const;

export const SEEDED_WORKFLOW_RECORDS: readonly DemoWorkflowRecord[] = [
  {
    id: 'BDRIS-2026-BR-10421',
    kind: 'birth',
    officeCode: 'DNCC-Z2',
    officeBn: DEMO_OFFICE_INFO.nameBn,
    officeEn: DEMO_OFFICE_INFO.nameEn,
    applicantNameBn: 'আয়ান রহমান (নমুনা)',
    applicantNameEn: 'Ayan Rahman (Sample)',
    submittedDateIso: '2026-12-10',
    dobIso: '2026-11-28',
    status: 'certificateReady',
    feeBdt: 0,
    feePaid: true,
    summaryBn: '০–৪৫ দিনের মধ্যে নতুন জন্ম নিবন্ধন আবেদন (হাসপাতালে জন্ম — বিনা ফিতে)।',
    summaryEn: 'New birth registration within 0–45 days (hospital birth — free of charge).',
    registrationMetaBn: 'জন্মস্থানের ঠিকানা · পিতা/মাতার ইউবিআরএন যাচাইকৃত (নমুনা)',
    registrationMetaEn: 'Birthplace address · Parents UBRNs verified (Sample)',
    sampleDocuments: [
      { id: 'd1', labelBn: 'হাসপাতালের জন্ম ছাড়পত্র (নমুনা)', labelEn: 'Hospital discharge certificate (Sample)', verified: true },
      { id: 'd2', labelBn: 'পিতা-মাতার ১৭ ডিজিটের ইউবিআরএন (নমুনা)', labelEn: 'Parents 17-digit UBRNs (Sample)', verified: true },
      { id: 'd3', labelBn: 'ঠিকানার প্রমাণপত্র (হোল্ডিং ট্যাক্স — নমুনা)', labelEn: 'Address proof (Holding tax — Sample)', verified: true },
    ],
  },
  {
    id: 'BDRIS-2026-CR-30512',
    kind: 'correction',
    officeCode: 'DNCC-Z2',
    officeBn: DEMO_OFFICE_INFO.nameBn,
    officeEn: DEMO_OFFICE_INFO.nameEn,
    applicantNameBn: 'তানজিনা আক্তার মিথিলা (নমুনা)',
    applicantNameEn: 'Tanjina Akter Mithila (Sample)',
    submittedDateIso: '2026-12-14',
    dobIso: '2001-05-14',
    status: 'underReview',
    feeBdt: 50,
    feePaid: true,
    feePaidDateIso: '2026-12-14',
    summaryBn: 'ইংরেজি নামের বানান ও মাতার নামের বানান সংশোধনের নমুনা আবেদন।',
    summaryEn: 'Sample request to correct English spelling and mother name spelling.',
    registrationMetaBn: 'জন্ম নিবন্ধন সংশোধন · শিক্ষাগত সনদভিত্তিক যাচাই (নমুনা)',
    registrationMetaEn: 'Birth record correction · Academic certificate review (Sample)',
    sampleDocuments: [
      { id: 'c1', labelBn: 'এসএসসি সনদের কপি (নমুনা)', labelEn: 'SSC certificate copy (Sample)', verified: true },
      { id: 'c2', labelBn: 'মাতার হালনাগাদ ইউবিআরএন (নমুনা)', labelEn: 'Mother updated UBRN (Sample)', verified: true },
    ],
    requestedCorrections: [
      {
        fieldBn: 'পূর্ণ নাম (ইংরেজিতে)',
        fieldEn: 'Full Name (English)',
        currentVal: 'Tanjina Aktar Mithila',
        proposedVal: 'Tanjina Akter Mithila',
      },
      {
        fieldBn: 'মাতার নাম (বাংলায়)',
        fieldEn: 'Mother Name (Bangla)',
        currentVal: 'রেহানা পারভিন',
        proposedVal: 'রেহানা পারভীন',
      },
    ],
  },
  {
    id: 'BDRIS-2026-DR-20843',
    kind: 'death',
    officeCode: 'DNCC-Z2',
    officeBn: DEMO_OFFICE_INFO.nameBn,
    officeEn: DEMO_OFFICE_INFO.nameEn,
    applicantNameBn: 'মরহুম আব্দুল করিম মৃধা (নমুনা)',
    applicantNameEn: 'Late Abdul Karim Mridha (Sample)',
    submittedDateIso: '2026-12-16',
    dobIso: '1948-03-10',
    status: 'submitted',
    feeBdt: 25,
    feePaid: false,
    summaryBn: 'মৃত্যুর ৪৬ দিন–৫ বছর সময়সীমায় মৃত্যু নিবন্ধনের নমুনা আবেদন।',
    summaryEn: 'Sample death registration submitted within 46 days–5 years window.',
    registrationMetaBn: 'মৃত ব্যক্তির ১৭ ডিজিটের ইউবিআরএন সংযুক্ত · সংবাদদাতা: পুত্র (নমুনা)',
    registrationMetaEn: 'Deceased 17-digit UBRN linked · Informant: Son (Sample)',
    sampleDocuments: [
      { id: 'dr1', labelBn: 'মৃত ব্যক্তির ১৭ ডিজিটের ইউবিআরএন (নমুনা)', labelEn: 'Deceased 17-digit UBRN (Sample)', verified: true },
      { id: 'dr2', labelBn: 'হাসপাতালের মৃত্যু প্রত্যয়নপত্র (নমুনা)', labelEn: 'Hospital death certificate (Sample)', verified: false },
      { id: 'dr3', labelBn: 'সংবাদদাতার পরিচয়পত্র (নমুনা)', labelEn: 'Informant identity document (Sample)', verified: true },
    ],
  },
  {
    id: 'BDRIS-2026-RP-40191',
    kind: 'reprint',
    officeCode: 'DNCC-Z2',
    officeBn: DEMO_OFFICE_INFO.nameBn,
    officeEn: DEMO_OFFICE_INFO.nameEn,
    applicantNameBn: 'মোঃ তানভীর রহমান (নমুনা)',
    applicantNameEn: 'Md. Tanvir Rahman (Sample)',
    submittedDateIso: '2026-12-08',
    dobIso: '1992-04-12',
    status: 'approved',
    feeBdt: 50,
    feePaid: true,
    feePaidDateIso: '2026-12-08',
    summaryBn: 'হালনাগাদ বাংলা ও ইংরেজি দ্বিভাষিক সনদ পুনর্মুদ্রণের নমুনা আবেদন।',
    summaryEn: 'Sample request for updated bilingual Bangla-English certificate reprint.',
    registrationMetaBn: 'জন্ম সনদ পুনর্মুদ্রণ · ফি পরিশোধিত (নমুনা)',
    registrationMetaEn: 'Birth certificate reprint · Sample fee paid',
    sampleDocuments: [
      { id: 'r1', labelBn: 'বিদ্যমান ১৭ ডিজিটের সনদ তথ্য (নমুনা)', labelEn: 'Existing 17-digit record details (Sample)', verified: true },
      { id: 'r2', labelBn: 'আবেদনকারীর পরিচয়পত্র (নমুনা)', labelEn: 'Applicant identity copy (Sample)', verified: true },
    ],
  },
  {
    id: 'BDRIS-2026-BR-10485',
    kind: 'birth',
    officeCode: 'DNCC-Z2',
    officeBn: DEMO_OFFICE_INFO.nameBn,
    officeEn: DEMO_OFFICE_INFO.nameEn,
    applicantNameBn: 'সাদিয়া আফরিন নূর (নমুনা)',
    applicantNameEn: 'Sadia Afrin Noor (Sample)',
    submittedDateIso: '2026-12-12',
    dobIso: '2022-07-04',
    status: 'infoRequired',
    feeBdt: 25,
    feePaid: true,
    feePaidDateIso: '2026-12-12',
    summaryBn: '৪৬ দিন–৫ বছর বয়সী শিশুর বাড়িতে জন্ম নিবন্ধনের নমুনা আবেদন।',
    summaryEn: 'Sample home-birth registration for child aged 46 days–5 years.',
    registrationMetaBn: 'স্থায়ী ঠিকানা · অতিরিক্ত ঠিকানার প্রমাণপত্র চেয়ে ফেরত পাঠানো হয়েছে (নমুনা)',
    registrationMetaEn: 'Permanent address · Returned requesting clearer address proof (Sample)',
    returnReason: 'স্থায়ী ঠিকানার হোল্ডিং ট্যাক্স রশিদ অস্পষ্ট থাকায় স্পষ্ট কপি সংযুক্ত করে পুনরায় দাখিল করুন (নমুনা)।',
    sampleDocuments: [
      { id: 'b5a', labelBn: 'ইপিআই টিকা কার্ড (নমুনা)', labelEn: 'EPI vaccination card (Sample)', verified: true },
      { id: 'b5b', labelBn: 'পিতা-মাতার ইউবিআরএন (নমুনা)', labelEn: 'Parents UBRNs (Sample)', verified: true },
      { id: 'b5c', labelBn: 'হালনাগাদ হোল্ডিং ট্যাক্স রশিদ (স্পষ্ট কপি প্রয়োজন)', labelEn: 'Updated holding tax receipt (Clearer copy required)', verified: false },
    ],
  },
  {
    id: 'BDRIS-2026-CR-30548',
    kind: 'correction',
    officeCode: 'DNCC-Z2',
    officeBn: DEMO_OFFICE_INFO.nameBn,
    officeEn: DEMO_OFFICE_INFO.nameEn,
    applicantNameBn: 'রাফিউজ্জামান হাসান (নমুনা)',
    applicantNameEn: 'Rafiuzzaman Hasan (Sample)',
    submittedDateIso: '2026-12-18',
    dobIso: '2004-09-22',
    status: 'submitted',
    feeBdt: 100,
    feePaid: true,
    feePaidDateIso: '2026-12-18',
    summaryBn: 'বোর্ড পরীক্ষার সনদ অনুযায়ী জন্ম তারিখ সংশোধনের নমুনা আবেদন।',
    summaryEn: 'Sample date of birth correction request supported by board certificate.',
    registrationMetaBn: 'জন্ম তারিখ সংশোধন · প্রাথমিক কার্যালয় যাচাই অপেক্ষমাণ (নমুনা)',
    registrationMetaEn: 'Date of birth correction · Awaiting initial office review (Sample)',
    sampleDocuments: [
      { id: 'c2a', labelBn: 'এইচএসসি বোর্ড সনদ (নমুনা)', labelEn: 'HSC board certificate (Sample)', verified: false },
      { id: 'c2b', labelBn: 'পিতা-মাতার ১৭ ডিজিটের ইউবিআরএন (নমুনা)', labelEn: 'Parents 17-digit UBRNs (Sample)', verified: true },
    ],
    requestedCorrections: [
      {
        fieldBn: 'জন্ম তারিখ',
        fieldEn: 'Date of Birth',
        currentVal: '2004-09-25',
        proposedVal: '2004-09-22',
      },
    ],
  },
  {
    id: 'BDRIS-2026-DR-20876',
    kind: 'death',
    officeCode: 'DNCC-Z2',
    officeBn: DEMO_OFFICE_INFO.nameBn,
    officeEn: DEMO_OFFICE_INFO.nameEn,
    applicantNameBn: 'মরহুমা রাবেয়া খাতুন (নমুনা)',
    applicantNameEn: 'Late Rabeya Khatun (Sample)',
    submittedDateIso: '2026-12-19',
    dobIso: '1952-01-18',
    status: 'underReview',
    feeBdt: 0,
    feePaid: true,
    summaryBn: 'মৃত্যুর ০–৪৫ দিনের মধ্যে মৃত্যু নিবন্ধন আবেদন (বিনা ফিতে)।',
    summaryEn: 'Death registration filed within 0–45 days of passing (free of charge).',
    registrationMetaBn: 'বাসভবনে মৃত্যু · দাফন রশিদ ও সংবাদদাতার পরিচয় যাচাইাধীন (নমুনা)',
    registrationMetaEn: 'Home passing · Burial receipt & informant verification underway (Sample)',
    sampleDocuments: [
      { id: 'd7a', labelBn: 'মৃত ব্যক্তির ১৭ ডিজিটের ইউবিআরএন (নমুনা)', labelEn: 'Deceased 17-digit UBRN (Sample)', verified: true },
      { id: 'd7b', labelBn: 'কবরস্থান দাফন রশিদ (নমুনা)', labelEn: 'Burial receipt (Sample)', verified: true },
      { id: 'd7c', labelBn: 'সংবাদদাতার এনআইডি কপি (নমুনা)', labelEn: 'Informant NID copy (Sample)', verified: true },
    ],
  },
  {
    id: 'BDRIS-2026-BR-10519',
    kind: 'birth',
    officeCode: 'DNCC-Z2',
    officeBn: DEMO_OFFICE_INFO.nameBn,
    officeEn: DEMO_OFFICE_INFO.nameEn,
    applicantNameBn: 'মাহিন ইসলাম জারিফ (নমুনা)',
    applicantNameEn: 'Mahin Islam Zarif (Sample)',
    submittedDateIso: '2026-12-15',
    dobIso: '2017-03-11',
    status: 'resubmitted',
    feeBdt: 50,
    feePaid: true,
    feePaidDateIso: '2026-12-15',
    summaryBn: '৫ বছরের বেশি বয়সী শিশুর জন্ম নিবন্ধন — বিদ্যালয়ের প্রত্যয়ন সংযুক্ত করে পুনরায় দাখিলকৃত।',
    summaryEn: 'Over-5 birth registration resubmitted with school age attestation.',
    registrationMetaBn: 'স্থায়ী ঠিকানা · আবেদনকারীর সংশোধিত প্রমাণপত্র পুনরায় দাখিল (নমুনা)',
    registrationMetaEn: 'Permanent address · Resubmitted with requested age proof (Sample)',
    citizenNote: 'প্রাথমিক বিদ্যালয়ের প্রধান শিক্ষকের প্রত্যয়নপত্র সংযুক্ত করে পুনরায় জমা দেওয়া হলো (নমুনা)।',
    sampleDocuments: [
      { id: 'b9a', labelBn: 'প্রাথমিক বিদ্যালয়ের প্রত্যয়নপত্র (নমুনা)', labelEn: 'Primary school age attestation (Sample)', verified: false },
      { id: 'b9b', labelBn: 'পিতা-মাতার ১৭ ডিজিটের ইউবিআরএন (নমুনা)', labelEn: 'Parents 17-digit UBRNs (Sample)', verified: true },
      { id: 'b9c', labelBn: 'হোল্ডিং ট্যাক্স রশিদ (নমুনা)', labelEn: 'Holding tax receipt (Sample)', verified: true },
    ],
  },
];

export const SEEDED_WORKFLOW_HISTORY: readonly DemoActivityEntry[] = [
  {
    id: 'act-101',
    applicationId: 'BDRIS-2026-BR-10421',
    action: 'markReady',
    actorRole: 'registrar',
    timestampIso: '2026-12-17T10:25:00.000Z',
    fromStatus: 'approved',
    toStatus: 'certificateReady',
  },
  {
    id: 'act-102',
    applicationId: 'BDRIS-2026-BR-10519',
    action: 'citizenResubmit',
    actorRole: 'citizen',
    timestampIso: '2026-12-18T14:10:00.000Z',
    fromStatus: 'infoRequired',
    toStatus: 'resubmitted',
    reason: 'প্রাথমিক বিদ্যালয়ের প্রত্যয়ন সংযুক্ত করে পুনরায় দাখিল (নমুনা)।',
  },
  {
    id: 'act-103',
    applicationId: 'BDRIS-2026-BR-10485',
    action: 'requestInfo',
    actorRole: 'registrar',
    timestampIso: '2026-12-15T09:40:00.000Z',
    fromStatus: 'underReview',
    toStatus: 'infoRequired',
    reason: 'স্থায়ী ঠিকানার হোল্ডিং ট্যাক্স রশিদ অস্পষ্ট থাকায় স্পষ্ট কপি সংযুক্ত করে পুনরায় দাখিল করুন (নমুনা)।',
  },
  {
    id: 'act-104',
    applicationId: 'BDRIS-2026-CR-30512',
    action: 'startReview',
    actorRole: 'registrar',
    timestampIso: '2026-12-15T11:15:00.000Z',
    fromStatus: 'submitted',
    toStatus: 'underReview',
  },
  {
    id: 'act-105',
    applicationId: 'BDRIS-2026-RP-40191',
    action: 'approve',
    actorRole: 'registrar',
    timestampIso: '2026-12-11T15:05:00.000Z',
    fromStatus: 'underReview',
    toStatus: 'approved',
  },
  {
    id: 'act-106',
    applicationId: 'BDRIS-2026-BR-10421',
    action: 'startReview',
    actorRole: 'registrar',
    timestampIso: '2026-12-12T09:30:00.000Z',
    fromStatus: 'submitted',
    toStatus: 'underReview',
  },
  {
    id: 'act-107',
    applicationId: 'BDRIS-2026-BR-10421',
    action: 'approve',
    actorRole: 'registrar',
    timestampIso: '2026-12-16T14:00:00.000Z',
    fromStatus: 'underReview',
    toStatus: 'approved',
  },
  {
    id: 'act-108',
    applicationId: 'BDRIS-2026-RP-40191',
    action: 'startReview',
    actorRole: 'registrar',
    timestampIso: '2026-12-09T10:15:00.000Z',
    fromStatus: 'submitted',
    toStatus: 'underReview',
  },
  {
    id: 'act-109',
    applicationId: 'BDRIS-2026-BR-10485',
    action: 'startReview',
    actorRole: 'registrar',
    timestampIso: '2026-12-13T11:00:00.000Z',
    fromStatus: 'submitted',
    toStatus: 'underReview',
  },
  {
    id: 'act-110',
    applicationId: 'BDRIS-2026-BR-10519',
    action: 'startReview',
    actorRole: 'registrar',
    timestampIso: '2026-12-16T10:00:00.000Z',
    fromStatus: 'submitted',
    toStatus: 'underReview',
  },
  {
    id: 'act-111',
    applicationId: 'BDRIS-2026-BR-10519',
    action: 'requestInfo',
    actorRole: 'registrar',
    timestampIso: '2026-12-16T15:30:00.000Z',
    fromStatus: 'underReview',
    toStatus: 'infoRequired',
    reason: 'প্রাথমিক বিদ্যালয়ের বয়স প্রত্যয়নপত্র সংযুক্ত করে পুনরায় দাখিল করুন (নমুনা)।',
  },
  {
    id: 'act-112',
    applicationId: 'BDRIS-2026-DR-20876',
    action: 'startReview',
    actorRole: 'registrar',
    timestampIso: '2026-12-20T09:15:00.000Z',
    fromStatus: 'submitted',
    toStatus: 'underReview',
  },
];

/** Strict transition rules preventing invalid, repeated, or conflicting workflow jumps. */
export const VALID_TRANSITIONS: Record<DemoLifecycleStatus, readonly DemoLifecycleStatus[]> = {
  submitted: ['underReview'],
  resubmitted: ['underReview'],
  underReview: ['infoRequired', 'approved', 'rejected'],
  infoRequired: ['resubmitted'],
  approved: ['certificateReady'],
  certificateReady: ['collected'],
  collected: [],
  rejected: [],
};

export function canTransitionStatus(
  from: DemoLifecycleStatus,
  to: DemoLifecycleStatus,
): boolean {
  return VALID_TRANSITIONS[from].includes(to);
}

export function getTargetStatusForAction(action: WorkflowActionType): DemoLifecycleStatus {
  switch (action) {
    case 'startReview':
      return 'underReview';
    case 'requestInfo':
    case 'returnForFix':
      return 'infoRequired';
    case 'approve':
      return 'approved';
    case 'reject':
      return 'rejected';
    case 'markReady':
      return 'certificateReady';
    case 'markCollected':
      return 'collected';
    case 'citizenResubmit':
      return 'resubmitted';
    case 'citizenSubmit':
    case 'payFee':
      return 'submitted';
  }
}

export function isActionAllowedForRecord(
  status: DemoLifecycleStatus,
  action: WorkflowActionType,
): boolean {
  return canTransitionStatus(status, getTargetStatusForAction(action));
}

export function mapLifecycleToStatusChip(status: DemoLifecycleStatus): StatusChipVariant {
  switch (status) {
    case 'approved':
    case 'certificateReady':
    case 'collected':
      return 'approved';
    case 'underReview':
    case 'resubmitted':
      return 'inReview';
    case 'infoRequired':
      return 'escalated';
    case 'rejected':
      return 'rejected';
    case 'submitted':
    default:
      return 'pending';
  }
}

const RECORDS_STORAGE_KEY = 'bdris.workflowRecords.v2';
const HISTORY_STORAGE_KEY = 'bdris.workflowHistory.v2';

const workflowListeners = new Set<() => void>();
let cachedRecordsSig: string | null | undefined;
let cachedRecordsVal: DemoWorkflowRecord[] = [...SEEDED_WORKFLOW_RECORDS];
let cachedHistorySig: string | null | undefined;
let cachedHistoryVal: DemoActivityEntry[] = [...SEEDED_WORKFLOW_HISTORY];

// Transient in-memory state used whenever Shared Device mode is active
let sharedRecordsMem: DemoWorkflowRecord[] | null = null;
let sharedHistoryMem: DemoActivityEntry[] | null = null;

function notifyWorkflow(): void {
  cachedRecordsSig = undefined;
  cachedHistorySig = undefined;
  for (const listener of workflowListeners) listener();
}

function readWorkflowRecords(): DemoWorkflowRecord[] {
  if (typeof window === 'undefined') return cachedRecordsVal;
  if (getDevicePrivacyMode() === 'shared') {
    if (!sharedRecordsMem) sharedRecordsMem = [...SEEDED_WORKFLOW_RECORDS];
    return sharedRecordsMem;
  }
  try {
    const raw = window.localStorage.getItem(RECORDS_STORAGE_KEY);
    if (raw === cachedRecordsSig) return cachedRecordsVal;
    cachedRecordsSig = raw;
    if (!raw) {
      cachedRecordsVal = [...SEEDED_WORKFLOW_RECORDS];
      return cachedRecordsVal;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      cachedRecordsVal = parsed as DemoWorkflowRecord[];
      return cachedRecordsVal;
    }
  } catch {
    // Fall back to seeded fictional dataset
  }
  cachedRecordsVal = [...SEEDED_WORKFLOW_RECORDS];
  return cachedRecordsVal;
}

function readWorkflowHistory(): DemoActivityEntry[] {
  if (typeof window === 'undefined') return cachedHistoryVal;
  if (getDevicePrivacyMode() === 'shared') {
    if (!sharedHistoryMem) sharedHistoryMem = [...SEEDED_WORKFLOW_HISTORY];
    return sharedHistoryMem;
  }
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (raw === cachedHistorySig) return cachedHistoryVal;
    cachedHistorySig = raw;
    if (!raw) {
      cachedHistoryVal = [...SEEDED_WORKFLOW_HISTORY];
      return cachedHistoryVal;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      cachedHistoryVal = parsed as DemoActivityEntry[];
      return cachedHistoryVal;
    }
  } catch {
    // Fall back to seeded history
  }
  cachedHistoryVal = [...SEEDED_WORKFLOW_HISTORY];
  return cachedHistoryVal;
}

function writeWorkflowState(
  nextRecords: DemoWorkflowRecord[],
  nextHistory: DemoActivityEntry[],
): void {
  if (typeof window === 'undefined') return;
  if (getDevicePrivacyMode() === 'shared') {
    sharedRecordsMem = nextRecords;
    sharedHistoryMem = nextHistory;
    notifyWorkflow();
    return;
  }
  try {
    window.localStorage.setItem(RECORDS_STORAGE_KEY, JSON.stringify(nextRecords));
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(nextHistory));
  } catch {
    // Ignore storage quota errors
  }
  notifyWorkflow();
}

function subscribeWorkflow(listener: () => void): () => void {
  workflowListeners.add(listener);
  const unsubPrivacy = subscribeDevicePrivacyMode(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === RECORDS_STORAGE_KEY || e.key === HISTORY_STORAGE_KEY) {
      cachedRecordsSig = undefined;
      cachedHistorySig = undefined;
      listener();
    }
  };
  if (typeof window !== 'undefined') window.addEventListener('storage', onStorage);
  return () => {
    workflowListeners.delete(listener);
    unsubPrivacy();
    if (typeof window !== 'undefined') window.removeEventListener('storage', onStorage);
  };
}

const SERVER_RECORDS: DemoWorkflowRecord[] = [...SEEDED_WORKFLOW_RECORDS];
const SERVER_HISTORY: DemoActivityEntry[] = [...SEEDED_WORKFLOW_HISTORY];

export function useWorkflowRecords(): DemoWorkflowRecord[] {
  return React.useSyncExternalStore(subscribeWorkflow, readWorkflowRecords, () => SERVER_RECORDS);
}

export function useWorkflowHistory(): DemoActivityEntry[] {
  return React.useSyncExternalStore(subscribeWorkflow, readWorkflowHistory, () => SERVER_HISTORY);
}

export type TrackApplicationType =
  | 'birthNew'
  | 'deathNew'
  | 'birthCorrection'
  | 'deathCorrection'
  | 'reprint';

const ISO_DATE_ONLY_RE = /^(\d{4})-(\d{1,2})-(\d{1,2})$/;

/**
 * Normalize a calendar date string (supporting Bangla/ASCII digits) into strict
 * canonical YYYY-MM-DD without timezone-dependent Date shifts.
 */
export function normalizeIsoDateOnly(input: string): string | null {
  const clean = normalizeAsciiDigits(input).trim();
  const match = ISO_DATE_ONLY_RE.exec(clean);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null;
  }
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function normalizeApplicationId(input: string): string {
  return normalizeAsciiDigits(input).trim().replace(/\s+/g, '').toUpperCase();
}

/**
 * Parse a YYYY-MM-DD calendar date (or full ISO timestamp) into a timezone-safe
 * local Date object so calendar dates never shift by +/-1 day across UTC offsets.
 */
export function parseCalendarIsoDate(iso: string): Date | null {
  const dateOnly = normalizeIsoDateOnly(iso);
  if (dateOnly) {
    const [y, m, d] = dateOnly.split('-').map(Number);
    return new Date(y!, m! - 1, d!);
  }
  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function toLocalCalendarDateIso(d: Date): string {
  const y = String(d.getFullYear()).padStart(4, '0');
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export type WorkflowMilestoneKey =
  | 'submitted'
  | 'feePaid'
  | 'feeExempt'
  | 'feePending'
  | 'review'
  | 'infoRequired'
  | 'resubmitted'
  | 'rejected'
  | 'approved'
  | 'ready'
  | 'collected';

export interface WorkflowTimelineMilestone {
  id: string;
  key: WorkflowMilestoneKey;
  state: 'completed' | 'current' | 'warning' | 'pending';
  /** Present ONLY for genuinely occurred/active events; always undefined for pending/future steps */
  dateIso?: string;
  note?: string;
}

const SEEDED_REFERENCE_CEILING_MS = Date.parse('2026-12-29T23:59:59.999Z');

function extractCalendarDateIso(rawIso: string): string | null {
  const direct = normalizeIsoDateOnly(rawIso);
  if (direct) return direct;
  const parsed = new Date(rawIso);
  if (Number.isNaN(parsed.getTime())) return null;
  return toLocalCalendarDateIso(parsed);
}

/**
 * Build a strictly chronological, non-fabricated application timeline directly from
 * a DemoWorkflowRecord and its actual workflow history entries.
 *
 * Guaranteed invariants:
 * - No event date precedes record.submittedDateIso.
 * - No completed event carries a future timestamp beyond current time.
 * - Pending/future steps never display fabricated completion dates.
 * - Approval never completes before verification; certificate-ready never completes before approval.
 * - Genuine infoRequired / resubmitted / rejected branches are preserved in order.
 */
export function buildWorkflowTimelineMilestones(
  record: DemoWorkflowRecord,
  allHistory: readonly DemoActivityEntry[],
  nowMs: number = Date.now(),
): WorkflowTimelineMilestone[] {
  const subDate = normalizeIsoDateOnly(record.submittedDateIso) ?? record.submittedDateIso;
  const ceilingMs = Math.max(nowMs, SEEDED_REFERENCE_CEILING_MS);

  const isEventAllowed = (rawIso?: string, minCalendarIso: string = subDate): string | undefined => {
    if (!rawIso) return undefined;
    const calIso = extractCalendarDateIso(rawIso);
    if (!calIso || calIso < minCalendarIso) return undefined;
    const ms = normalizeIsoDateOnly(rawIso)
      ? Date.parse(`${calIso}T00:00:00.000Z`)
      : Date.parse(rawIso);
    if (Number.isNaN(ms) || ms > ceilingMs) return undefined;
    return rawIso;
  };

  // Record-scoped history ordered oldest-first, rejecting any event earlier than submission
  const recordHistoryAsc = allHistory
    .filter((entry) => normalizeApplicationId(entry.applicationId) === normalizeApplicationId(record.id))
    .map((entry, idx) => ({ entry, idx, ts: Date.parse(entry.timestampIso) }))
    .filter((item) => !Number.isNaN(item.ts) && Boolean(isEventAllowed(item.entry.timestampIso, subDate)))
    .sort((a, b) => (a.ts !== b.ts ? a.ts - b.ts : a.idx - b.idx))
    .map((item) => item.entry);

  const findFirst = (actions: readonly WorkflowActionType[]) =>
    recordHistoryAsc.find((e) => actions.includes(e.action));
  const findLast = (actions: readonly WorkflowActionType[]) => {
    for (let i = recordHistoryAsc.length - 1; i >= 0; i--) {
      if (actions.includes(recordHistoryAsc[i]!.action)) return recordHistoryAsc[i];
    }
    return undefined;
  };

  const milestones: WorkflowTimelineMilestone[] = [];

  // 1. Submitted (always completed on record's own submittedDateIso)
  milestones.push({
    id: 'submitted',
    key: 'submitted',
    state: 'completed',
    dateIso: subDate,
  });

  // 2. Payment / Fee status (distinct from office verification & approval)
  if (record.feeBdt === 0) {
    milestones.push({
      id: 'fee',
      key: 'feeExempt',
      state: 'completed',
      dateIso: subDate,
    });
  } else if (record.feePaid) {
    const payEntry = findLast(['payFee']);
    const resolvedFeeDate =
      isEventAllowed(payEntry?.timestampIso, subDate) ??
      isEventAllowed(record.feePaidDateIso, subDate) ??
      subDate;
    milestones.push({
      id: 'fee',
      key: 'feePaid',
      state: 'completed',
      dateIso: resolvedFeeDate,
    });
  } else {
    // Unpaid fee: warning state with NO fabricated completion date
    milestones.push({
      id: 'fee',
      key: 'feePending',
      state: 'warning',
    });
  }

  // 3. Office Verification / Review
  const firstReview = findFirst(['startReview']);
  const latestReview = findLast(['startReview']);
  const reviewStartedIso = isEventAllowed(firstReview?.timestampIso, subDate);
  const latestReviewIso = isEventAllowed(latestReview?.timestampIso, subDate);

  const isVerificationComplete =
    record.status === 'approved' ||
    record.status === 'certificateReady' ||
    record.status === 'collected';

  let reviewFloorIso = subDate;
  if (isVerificationComplete) {
    const dateIso = reviewStartedIso;
    if (dateIso) reviewFloorIso = extractCalendarDateIso(dateIso) ?? subDate;
    milestones.push({
      id: 'review',
      key: 'review',
      state: 'completed',
      dateIso,
    });
  } else if (record.status === 'underReview') {
    const dateIso = latestReviewIso ?? reviewStartedIso;
    if (dateIso) reviewFloorIso = extractCalendarDateIso(dateIso) ?? subDate;
    milestones.push({
      id: 'review',
      key: 'review',
      state: 'current',
      dateIso,
    });
  } else if (
    record.status === 'infoRequired' ||
    record.status === 'resubmitted' ||
    record.status === 'rejected'
  ) {
    const dateIso = reviewStartedIso;
    if (dateIso) reviewFloorIso = extractCalendarDateIso(dateIso) ?? subDate;
    milestones.push({
      id: 'review',
      key: 'review',
      state: 'completed',
      dateIso,
    });
  } else {
    // Submitted only: NOT yet reviewed — never mark completed or attach a fake date
    milestones.push({
      id: 'review',
      key: 'review',
      state: record.feePaid || record.feeBdt === 0 ? 'current' : 'pending',
    });
  }

  // 4. Legitimate Chronological Branches (Additional Info / Return, Resubmission, Rejection)
  const branchEntries = recordHistoryAsc.filter((e) =>
    ['requestInfo', 'returnForFix', 'citizenResubmit', 'reject'].includes(e.action),
  );
  let branchFloorIso = reviewFloorIso;
  branchEntries.forEach((entry, idx) => {
    const isLatest = idx === branchEntries.length - 1;
    const validIso = isEventAllowed(entry.timestampIso, branchFloorIso);
    if (validIso) {
      branchFloorIso = extractCalendarDateIso(validIso) ?? branchFloorIso;
    }
    if (entry.action === 'requestInfo' || entry.action === 'returnForFix') {
      milestones.push({
        id: `branch-info-${entry.id}`,
        key: 'infoRequired',
        state: record.status === 'infoRequired' && isLatest ? 'warning' : 'completed',
        dateIso: validIso,
        note: entry.reason ?? (record.status === 'infoRequired' ? record.returnReason : undefined),
      });
    } else if (entry.action === 'citizenResubmit') {
      milestones.push({
        id: `branch-resubmit-${entry.id}`,
        key: 'resubmitted',
        state: record.status === 'resubmitted' && isLatest ? 'current' : 'completed',
        dateIso: validIso,
        note: entry.reason ?? record.citizenNote,
      });
    } else if (entry.action === 'reject') {
      milestones.push({
        id: `branch-reject-${entry.id}`,
        key: 'rejected',
        state: 'warning',
        dateIso: validIso,
        note: entry.reason ?? record.returnReason,
      });
    }
  });

  // Fallback if record is rejected/infoRequired/resubmitted without a matching history entry
  if (
    record.status === 'rejected' &&
    !branchEntries.some((e) => e.action === 'reject')
  ) {
    milestones.push({
      id: 'branch-reject-current',
      key: 'rejected',
      state: 'warning',
      note: record.returnReason,
    });
  }

  // Terminal rejection: do not show pending approval/certificate-ready milestones
  if (record.status === 'rejected') {
    return milestones;
  }

  // 5. Registrar Approval (only completed after verification & approval event)
  const approveEntry = findLast(['approve']);
  const approvedIso = isEventAllowed(approveEntry?.timestampIso, branchFloorIso);
  let approvalFloorIso = branchFloorIso;
  if (isVerificationComplete) {
    if (approvedIso) approvalFloorIso = extractCalendarDateIso(approvedIso) ?? approvalFloorIso;
    milestones.push({
      id: 'approved',
      key: 'approved',
      state: 'completed',
      dateIso: approvedIso,
    });
  } else {
    milestones.push({
      id: 'approved',
      key: 'approved',
      state: 'pending',
    });
  }

  // 6. Certificate Ready (only completed after approval)
  const readyEntry = findLast(['markReady']);
  const readyIso = isEventAllowed(readyEntry?.timestampIso, approvalFloorIso);
  let readyFloorIso = approvalFloorIso;
  if (record.status === 'certificateReady' || record.status === 'collected') {
    if (readyIso) readyFloorIso = extractCalendarDateIso(readyIso) ?? readyFloorIso;
    milestones.push({
      id: 'ready',
      key: 'ready',
      state: 'completed',
      dateIso: readyIso,
    });
  } else if (record.status === 'approved') {
    milestones.push({
      id: 'ready',
      key: 'ready',
      state: 'current',
    });
  } else {
    milestones.push({
      id: 'ready',
      key: 'ready',
      state: 'pending',
    });
  }

  // 7. Certificate Collected (only when marked collected)
  if (record.status === 'collected') {
    const collectedEntry = findLast(['markCollected']);
    const collectedIso = isEventAllowed(collectedEntry?.timestampIso, readyFloorIso);
    milestones.push({
      id: 'collected',
      key: 'collected',
      state: 'completed',
      dateIso: collectedIso,
    });
  }

  return milestones;
}

function isDeathCorrectionRecord(record: DemoWorkflowRecord): boolean {
  const idUpper = record.id.toUpperCase();
  return (
    idUpper.includes('-DC-') ||
    record.summaryEn.toLowerCase().includes('death') ||
    record.registrationMetaEn.toLowerCase().includes('death')
  );
}

export function matchesTrackApplicationType(
  record: DemoWorkflowRecord,
  trackType: string,
): boolean {
  switch (trackType) {
    case 'birthNew':
      return record.kind === 'birth';
    case 'deathNew':
      return record.kind === 'death';
    case 'birthCorrection':
      return record.kind === 'correction' && !isDeathCorrectionRecord(record);
    case 'deathCorrection':
      return record.kind === 'correction' && isDeathCorrectionRecord(record);
    case 'reprint':
      return record.kind === 'reprint';
    default:
      return false;
  }
}

/**
 * Strictly validate application ID, application type, and date together against
 * the active fictional workflow records. Never matches on ID alone.
 */
export function lookupVerifiedWorkflowRecord(args: {
  applicationId: string;
  applicationType: string;
  dateIso: string;
}): DemoWorkflowRecord | null {
  const normId = normalizeApplicationId(args.applicationId);
  const normDate = normalizeIsoDateOnly(args.dateIso);
  if (!normId || !normDate || !args.applicationType) return null;

  const records = readWorkflowRecords();
  for (const record of records) {
    if (normalizeApplicationId(record.id) !== normId) continue;
    if (!matchesTrackApplicationType(record, args.applicationType)) continue;
    if (normalizeIsoDateOnly(record.dobIso) !== normDate) continue;
    return record;
  }
  return null;
}

/**
 * Pure non-mutating descending sort of activity entries by raw ISO timestamp
 * (newest first), preserving stable ordering when timestamps are equal.
 */
export function sortActivityEntriesDesc(
  entries: readonly DemoActivityEntry[],
): DemoActivityEntry[] {
  return entries
    .map((entry, idx) => ({
      entry,
      idx,
      ts: Date.parse(entry.timestampIso),
    }))
    .sort((a, b) => {
      const aTs = Number.isNaN(a.ts) ? 0 : a.ts;
      const bTs = Number.isNaN(b.ts) ? 0 : b.ts;
      if (bTs !== aTs) return bTs - aTs;
      return a.idx - b.idx;
    })
    .map((item) => item.entry);
}

function createNextActivityTimestampIso(existing: readonly DemoActivityEntry[]): string {
  const nowMs = Date.now();
  let latestMs = 0;
  for (const entry of existing) {
    const parsed = Date.parse(entry.timestampIso);
    if (!Number.isNaN(parsed) && parsed > latestMs) {
      latestMs = parsed;
    }
  }
  const effectiveMs = nowMs >= latestMs ? nowMs : latestMs + 60_000;
  return new Date(effectiveMs).toISOString();
}

export function findWorkflowRecordById(id: string): DemoWorkflowRecord | null {
  const clean = normalizeApplicationId(id);
  if (!clean) return null;
  const records = readWorkflowRecords();
  return records.find((r) => normalizeApplicationId(r.id) === clean) ?? null;
}

export function getActivityForApplication(id: string): DemoActivityEntry[] {
  const clean = id.trim().toUpperCase();
  return readWorkflowHistory().filter((entry) => entry.applicationId.toUpperCase() === clean);
}

/**
 * Execute a validated simulated registrar transition with chronological audit trail.
 * Returns { ok: false, error } on invalid/repeated transitions or missing mandatory reason.
 */
export function applyRegistrarAction(args: {
  applicationId: string;
  action: Exclude<WorkflowActionType, 'citizenResubmit' | 'citizenSubmit' | 'payFee'>;
  reason?: string;
}): { ok: boolean; error?: 'notFound' | 'invalidTransition' | 'reasonRequired' } {
  const records = readWorkflowRecords();
  const idx = records.findIndex((r) => r.id === args.applicationId);
  if (idx === -1) return { ok: false, error: 'notFound' };

  const current = records[idx]!;
  const target = getTargetStatusForAction(args.action);
  if (!canTransitionStatus(current.status, target)) {
    return { ok: false, error: 'invalidTransition' };
  }

  const requiresReason =
    args.action === 'requestInfo' ||
    args.action === 'returnForFix' ||
    args.action === 'reject';
  const cleanReason = args.reason?.trim() ?? '';
  if (requiresReason && cleanReason.length < 6) {
    return { ok: false, error: 'reasonRequired' };
  }

  const updated: DemoWorkflowRecord = {
    ...current,
    status: target,
    sampleDocuments:
      target === 'approved' || target === 'certificateReady' || target === 'collected'
        ? current.sampleDocuments.map((doc) => ({ ...doc, verified: true }))
        : current.sampleDocuments,
    returnReason: requiresReason
      ? cleanReason
      : target === 'approved' || target === 'certificateReady'
        ? undefined
        : current.returnReason,
  };

  const nextRecords = [...records];
  nextRecords[idx] = updated;

  const currentHistory = readWorkflowHistory();
  const entry: DemoActivityEntry = {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    applicationId: current.id,
    action: args.action,
    actorRole: 'registrar',
    timestampIso: createNextActivityTimestampIso(currentHistory),
    fromStatus: current.status,
    toStatus: target,
    ...(cleanReason ? { reason: cleanReason } : {}),
  };

  writeWorkflowState(nextRecords, [entry, ...currentHistory]);
  return { ok: true };
}

/**
 * Mark a fictional application's demo fee as paid across all synchronized views
 * (/track, /dashboard, /registrar, /print), respecting Shared Device privacy mode.
 */
export function markWorkflowFeePaid(applicationId: string): boolean {
  const normId = normalizeApplicationId(applicationId);
  if (!normId) return false;
  const records = readWorkflowRecords();
  const idx = records.findIndex((r) => normalizeApplicationId(r.id) === normId);
  if (idx === -1) return false;

  const current = records[idx]!;
  if (current.feePaid) return true;

  const currentHistory = readWorkflowHistory();
  const tsIso = createNextActivityTimestampIso(currentHistory);
  const subDate = normalizeIsoDateOnly(current.submittedDateIso) ?? current.submittedDateIso;
  const paidCalDate = extractCalendarDateIso(tsIso) ?? subDate;
  const feePaidDateIso = paidCalDate >= subDate ? paidCalDate : subDate;

  const updated: DemoWorkflowRecord = {
    ...current,
    feePaid: true,
    feePaidDateIso,
  };

  const nextRecords = [...records];
  nextRecords[idx] = updated;

  const entry: DemoActivityEntry = {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    applicationId: current.id,
    action: 'payFee',
    actorRole: 'citizen',
    timestampIso: tsIso,
    fromStatus: current.status,
    toStatus: current.status,
  };

  writeWorkflowState(nextRecords, [entry, ...currentHistory]);
  return true;
}

/**
 * Allow a fictional returned ('infoRequired') application to be corrected and resubmitted
 * from the Citizen Dashboard, updating Registrar Queue, Tracking, and Activity History.
 */
export function resubmitReturnedDemoApplication(args: {
  applicationId: string;
  clarificationNote: string;
  updatedProposedValue?: string;
}): { ok: boolean; error?: 'notFound' | 'invalidTransition' | 'noteRequired' } {
  const records = readWorkflowRecords();
  const idx = records.findIndex((r) => r.id === args.applicationId);
  if (idx === -1) return { ok: false, error: 'notFound' };

  const current = records[idx]!;
  if (!canTransitionStatus(current.status, 'resubmitted')) {
    return { ok: false, error: 'invalidTransition' };
  }

  const cleanNote = args.clarificationNote.trim();
  if (cleanNote.length < 5) {
    return { ok: false, error: 'noteRequired' };
  }

  const nextCorrections =
    args.updatedProposedValue?.trim() && current.requestedCorrections && current.requestedCorrections.length > 0
      ? current.requestedCorrections.map((c, i) =>
          i === 0 ? { ...c, proposedVal: args.updatedProposedValue!.trim() } : c,
        )
      : current.requestedCorrections;

  const updated: DemoWorkflowRecord = {
    ...current,
    status: 'resubmitted',
    citizenNote: cleanNote,
    requestedCorrections: nextCorrections,
  };

  const nextRecords = [...records];
  nextRecords[idx] = updated;

  const currentHistory = readWorkflowHistory();
  const entry: DemoActivityEntry = {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    applicationId: current.id,
    action: 'citizenResubmit',
    actorRole: 'citizen',
    timestampIso: createNextActivityTimestampIso(currentHistory),
    fromStatus: current.status,
    toStatus: 'resubmitted',
    reason: cleanNote,
  };

  writeWorkflowState(nextRecords, [entry, ...currentHistory]);
  return { ok: true };
}

/**
 * Record a sanitized fictional citizen demo submission into the unified workflow store.
 * Never persists real uploaded documents, NIDs, or OTPs.
 */
export function upsertSanitizedWorkflowRecord(input: {
  id: string;
  kind: 'birth' | 'death' | 'correction' | 'reprint' | 'cancel';
  applicantNameBn: string;
  applicantNameEn: string;
  submittedDateIso: string;
  dobIso: string;
  officeBn: string;
  officeEn: string;
  feeBdt: number;
  feePaid: boolean;
}): void {
  const records = readWorkflowRecords();
  const existsIdx = records.findIndex((r) => r.id === input.id);
  const nextRecord: DemoWorkflowRecord = {
    id: input.id,
    kind: input.kind,
    officeCode: DEMO_OFFICE_INFO.code,
    officeBn: input.officeBn || DEMO_OFFICE_INFO.nameBn,
    officeEn: input.officeEn || DEMO_OFFICE_INFO.nameEn,
    applicantNameBn: input.applicantNameBn.includes('নমুনা')
      ? input.applicantNameBn
      : `${input.applicantNameBn} (নমুনা)`,
    applicantNameEn: input.applicantNameEn.includes('Sample')
      ? input.applicantNameEn
      : `${input.applicantNameEn} (Sample)`,
    submittedDateIso: input.submittedDateIso,
    dobIso: input.dobIso,
    status: 'submitted',
    feeBdt: input.feeBdt,
    feePaid: input.feePaid,
    ...(input.feePaid && input.feeBdt > 0 ? { feePaidDateIso: input.submittedDateIso } : {}),
    summaryBn: 'অনলাইনে দাখিলকৃত নমুনা আবেদন — কার্যালয়ের প্রাথমিক যাচাই অপেক্ষমাণ।',
    summaryEn: 'Sample online application submitted — awaiting initial office review.',
    registrationMetaBn: 'ডেমো সাবমিশন · কোনো প্রকৃত ব্যক্তিগত দলিল সংরক্ষিত নয়',
    registrationMetaEn: 'Demo submission · No real personal files stored',
    sampleDocuments: [
      {
        id: 'sub-doc-1',
        labelBn: 'নমুনা সহায়ক দলিলের উল্লেখ (প্রকৃত ফাইল সংরক্ষিত নয়)',
        labelEn: 'Sample supporting document reference (no real file persisted)',
        verified: false,
      },
    ],
  };

  const nextRecords =
    existsIdx >= 0
      ? records.map((r, i) => (i === existsIdx ? nextRecord : r))
      : [nextRecord, ...records];

  const currentHistory = readWorkflowHistory();
  const entry: DemoActivityEntry = {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    applicationId: nextRecord.id,
    action: 'citizenSubmit',
    actorRole: 'citizen',
    timestampIso: createNextActivityTimestampIso(currentHistory),
    fromStatus: 'draft',
    toStatus: 'submitted',
  };

  writeWorkflowState(nextRecords, [entry, ...currentHistory]);
}

/**
 * Reset ONLY fictional demonstration records & workflow activity log back to defaults.
 * NEVER touches or deletes personal wizard drafts (`bdris.draft.*`)!
 */
export function resetWorkflowDemoData(): void {
  sharedRecordsMem = [...SEEDED_WORKFLOW_RECORDS];
  sharedHistoryMem = [...SEEDED_WORKFLOW_HISTORY];
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(RECORDS_STORAGE_KEY);
      window.localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }
  notifyWorkflow();
}
