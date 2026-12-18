import { z } from 'zod';
import { parseIsoDate } from '@/components/ui/accessible-date-input';
import type { UploadedDemoFile } from '@/components/ui/file-upload';
import { EMPTY_ADDRESS, type AddressValue } from '@/lib/geo-data';
import {
  EMAIL_RE,
  isBanglaScriptOnly,
  isDateOnOrAfter,
  isLatinScriptOnly,
  isNotFutureDate,
  isValidBdMobile,
  isValidBrn17,
  isValidNid,
} from '@/lib/validation';
import type { GenderValue, OfficeType } from '@/features/birth-wizard/birth-schema';

export interface DeathFormData {
  // Step 1: Deceased
  deceasedBrn: string;
  deceasedNameBn: string;
  deceasedNameEn: string;
  deceasedDob: string;
  deceasedGender: GenderValue | '';
  deceasedFatherBn: string;
  deceasedMotherBn: string;

  // Step 2: Death event
  officeType: OfficeType | '';
  missionCountry: string;
  dateOfDeath: string;
  placeCategory: string;
  causeOfDeath: string;
  causeNotes: string;

  // Step 3: Addresses
  deathPlaceAddress: AddressValue;
  sameAsDeathPlace: boolean;
  permanentAddress: AddressValue;

  // Step 4: Informant
  informantRelation: string;
  informantNameBn: string;
  informantNameEn: string;
  informantNid: string;

  // Step 5: Documents
  documents: UploadedDemoFile[];

  // Step 6: Review + OTP
  mobile: string;
  email: string;
  otpCode: string;
  otpVerified: boolean;
}

export const INITIAL_DEATH_DATA: DeathFormData = {
  deceasedBrn: '',
  deceasedNameBn: '',
  deceasedNameEn: '',
  deceasedDob: '',
  deceasedGender: '',
  deceasedFatherBn: '',
  deceasedMotherBn: '',
  officeType: 'birthplace',
  missionCountry: '',
  dateOfDeath: '',
  placeCategory: '',
  causeOfDeath: '',
  causeNotes: '',
  deathPlaceAddress: { ...EMPTY_ADDRESS },
  sameAsDeathPlace: true,
  permanentAddress: { ...EMPTY_ADDRESS },
  informantRelation: '',
  informantNameBn: '',
  informantNameEn: '',
  informantNid: '',
  documents: [],
  mobile: '',
  email: '',
  otpCode: '',
  otpVerified: false,
};

export const SAMPLE_DEATH_DATA: DeathFormData = {
  deceasedBrn: '19542691043201181',
  deceasedNameBn: 'আবদুল করিম মৃধা',
  deceasedNameEn: 'Abdul Karim Mridha',
  deceasedDob: '1954-03-10',
  deceasedGender: 'male',
  deceasedFatherBn: 'সামসুল হক মৃধা',
  deceasedMotherBn: 'আমিনা খাতুন',
  officeType: 'birthplace',
  missionCountry: '',
  dateOfDeath: '2026-12-02',
  placeCategory: 'hospital',
  causeOfDeath: 'natural',
  causeNotes: '',
  deathPlaceAddress: {
    country: 'BD',
    division: 'dhaka',
    district: 'dhaka-dist',
    upazila: 'savar',
    union: 'savar-p',
    postOfficeBn: 'সাভার',
    postOfficeEn: 'Savar',
    villageBn: 'ব্যাংক কলোনি, রোড-২, বাসা-৭',
    villageEn: 'Bank Colony, Road 2, House 7',
  },
  sameAsDeathPlace: true,
  permanentAddress: {
    country: 'BD',
    division: 'dhaka',
    district: 'dhaka-dist',
    upazila: 'savar',
    union: 'savar-p',
    postOfficeBn: 'সাভার',
    postOfficeEn: 'Savar',
    villageBn: 'ব্যাংক কলোনি, রোড-২, বাসা-৭',
    villageEn: 'Bank Colony, Road 2, House 7',
  },
  informantRelation: 'son',
  informantNameBn: 'মাহমুদুল করিম মৃধা',
  informantNameEn: 'Mahmudul Karim Mridha',
  informantNid: '8214569032',
  documents: [
    {
      id: 'demo-death-med-1',
      name: 'demo-hospital-death-certificate.pdf',
      sizeBytes: 412_000,
      type: 'PDF',
      category: 'medical',
      progress: 100,
    },
  ],
  mobile: '01812345678',
  email: 'mahmudul.demo@example.invalid',
  otpCode: '123456',
  otpVerified: true,
};

// Step 1: Deceased
export const deathStep1Schema = z.object({
  deceasedBrn: z.string().refine(isValidBrn17, { message: 'brnInvalid' }),
  deceasedNameBn: z
    .string()
    .trim()
    .min(2, { message: 'nameBnRequired' })
    .refine(isBanglaScriptOnly, { message: 'nameBnScript' }),
  deceasedNameEn: z
    .string()
    .trim()
    .min(2, { message: 'nameEnRequired' })
    .refine(isLatinScriptOnly, { message: 'nameEnScript' }),
  deceasedDob: z
    .string()
    .refine((v) => parseIsoDate(v) !== null, { message: 'dateInvalid' })
    .refine(isNotFutureDate, { message: 'dateFuture' }),
  deceasedGender: z.enum(['male', 'female', 'third'], { message: 'genderRequired' }),
  deceasedFatherBn: z
    .string()
    .trim()
    .min(2, { message: 'nameBnRequired' })
    .refine(isBanglaScriptOnly, { message: 'nameBnScript' }),
  deceasedMotherBn: z
    .string()
    .trim()
    .min(2, { message: 'nameBnRequired' })
    .refine(isBanglaScriptOnly, { message: 'nameBnScript' }),
});

// Step 2: Date, place and cause of death
export const deathStep2Schema = z
  .object({
    deceasedDob: z.string(),
    officeType: z.enum(['birthplace', 'permanent', 'mission'], {
      message: 'officeTypeRequired',
    }),
    missionCountry: z.string(),
    dateOfDeath: z
      .string()
      .refine((v) => parseIsoDate(v) !== null, { message: 'dateInvalid' })
      .refine(isNotFutureDate, { message: 'dateFuture' }),
    placeCategory: z.string().min(1, { message: 'placeCategoryRequired' }),
    causeOfDeath: z.string().min(1, { message: 'causeRequired' }),
  })
  .superRefine((val, ctx) => {
    if (val.officeType === 'mission' && !val.missionCountry) {
      ctx.addIssue({
        code: 'custom',
        path: ['missionCountry'],
        message: 'missionCountryRequired',
      });
    }
    if (val.deceasedDob && val.dateOfDeath && !isDateOnOrAfter(val.dateOfDeath, val.deceasedDob)) {
      ctx.addIssue({
        code: 'custom',
        path: ['dateOfDeath'],
        message: 'deathBeforeBirth',
      });
    }
  });

// Step 4: Informant
export const deathStep4Schema = z.object({
  informantRelation: z.string().min(1, { message: 'relationRequired' }),
  informantNameBn: z
    .string()
    .trim()
    .min(2, { message: 'nameBnRequired' })
    .refine(isBanglaScriptOnly, { message: 'nameBnScript' }),
  informantNameEn: z
    .string()
    .trim()
    .min(2, { message: 'nameEnRequired' })
    .refine(isLatinScriptOnly, { message: 'nameEnScript' }),
  informantNid: z.string().refine(isValidNid, { message: 'nidInvalid' }),
});

// Step 5: Documents
export const deathStep5Schema = z.object({
  documents: z.array(z.any()).min(1, { message: 'documentsRequired' }),
});

// Step 6: Review & OTP
export const deathStep6Schema = z
  .object({
    officeType: z.string(),
    mobile: z.string().refine(isValidBdMobile, { message: 'mobileInvalid' }),
    email: z.string(),
    otpVerified: z.boolean(),
  })
  .superRefine((val, ctx) => {
    const trimmedEmail = val.email.trim();
    if (val.officeType === 'mission' && !trimmedEmail) {
      ctx.addIssue({ code: 'custom', path: ['email'], message: 'emailInvalid' });
    } else if (trimmedEmail && !EMAIL_RE.test(trimmedEmail)) {
      ctx.addIssue({ code: 'custom', path: ['email'], message: 'emailInvalid' });
    }
    if (!val.otpVerified) {
      ctx.addIssue({ code: 'custom', path: ['otpCode'], message: 'otpNotVerified' });
    }
  });
