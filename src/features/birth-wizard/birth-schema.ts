import { z } from 'zod';
import { parseIsoDate } from '@/components/ui/accessible-date-input';
import type { UploadedDemoFile } from '@/components/ui/file-upload';
import { EMPTY_ADDRESS, type AddressValue } from '@/lib/geo-data';
import {
  EMAIL_RE,
  isBanglaScriptOnly,
  isLatinScriptOnly,
  isNotFutureDate,
  isParentOlderThanChild,
  isValidBdMobile,
  isValidBrn17,
  isValidNid,
  normalizeDigitsOnly,
} from '@/lib/validation';

export type OfficeType = 'birthplace' | 'permanent' | 'mission';
export type GenderValue = 'male' | 'female' | 'third';
export type ApplicantKind = 'self' | 'father' | 'mother' | 'other';

export interface ParentDetails {
  brn: string;
  dob: string;
  nameBn: string;
  nameEn: string;
  nationality: string;
  nid: string;
}

export interface BirthFormData {
  // Step 1
  officeType: OfficeType | '';
  missionCountry: string;

  // Step 2
  firstNameBn: string;
  lastNameBn: string;
  firstNameEn: string;
  lastNameEn: string;
  dob: string;
  gender: GenderValue | '';
  childOrder: string;

  // Step 3
  father: ParentDetails;
  mother: ParentDetails;

  // Step 4
  birthplaceAddress: AddressValue;
  sameAsBirthplace: boolean;
  permanentAddress: AddressValue;
  sameAsPermanent: boolean;
  presentAddress: AddressValue;

  // Step 5
  applicantType: ApplicantKind | '';
  applicantRelation: string;
  applicantNameBn: string;
  applicantNameEn: string;
  applicantNid: string;

  // Step 6
  documents: UploadedDemoFile[];

  // Step 7
  mobile: string;
  email: string;
  otpCode: string;
  otpVerified: boolean;
}

export const INITIAL_BIRTH_DATA: BirthFormData = {
  officeType: 'birthplace',
  missionCountry: '',
  firstNameBn: '',
  lastNameBn: '',
  firstNameEn: '',
  lastNameEn: '',
  dob: '',
  gender: '',
  childOrder: '',
  father: {
    brn: '',
    dob: '',
    nameBn: '',
    nameEn: '',
    nationality: 'BD',
    nid: '',
  },
  mother: {
    brn: '',
    dob: '',
    nameBn: '',
    nameEn: '',
    nationality: 'BD',
    nid: '',
  },
  birthplaceAddress: { ...EMPTY_ADDRESS },
  sameAsBirthplace: true,
  permanentAddress: { ...EMPTY_ADDRESS },
  sameAsPermanent: true,
  presentAddress: { ...EMPTY_ADDRESS },
  applicantType: 'father',
  applicantRelation: '',
  applicantNameBn: '',
  applicantNameEn: '',
  applicantNid: '',
  documents: [],
  mobile: '',
  email: '',
  otpCode: '',
  otpVerified: false,
};

export const SAMPLE_BIRTH_DATA: BirthFormData = {
  officeType: 'birthplace',
  missionCountry: '',
  firstNameBn: 'আয়ান',
  lastNameBn: 'রহমান',
  firstNameEn: 'Ayan',
  lastNameEn: 'Rahman',
  dob: '2026-11-28',
  gender: 'male',
  childOrder: '1',
  father: {
    brn: '19922691043201181',
    dob: '1992-04-12',
    nameBn: 'মোঃ তানভীর রহমান',
    nameEn: 'Md. Tanvir Rahman',
    nationality: 'BD',
    nid: '19922691043201181',
  },
  mother: {
    brn: '19952691043205541',
    dob: '1995-08-21',
    nameBn: 'ফারহানা আক্তার',
    nameEn: 'Farhana Akter',
    nationality: 'BD',
    nid: '5512987432',
  },
  birthplaceAddress: {
    country: 'BD',
    division: 'dhaka',
    district: 'dhaka-dist',
    upazila: 'dncc',
    union: 'dncc-w2',
    postOfficeBn: 'মিরপুর',
    postOfficeEn: 'Mirpur',
    villageBn: 'সেকশন-১০, রোড-৪, বাসা-১২',
    villageEn: 'Section 10, Road 4, House 12',
  },
  sameAsBirthplace: true,
  permanentAddress: {
    country: 'BD',
    division: 'dhaka',
    district: 'dhaka-dist',
    upazila: 'dncc',
    union: 'dncc-w2',
    postOfficeBn: 'মিরপুর',
    postOfficeEn: 'Mirpur',
    villageBn: 'সেকশন-১০, রোড-৪, বাসা-১২',
    villageEn: 'Section 10, Road 4, House 12',
  },
  sameAsPermanent: true,
  presentAddress: {
    country: 'BD',
    division: 'dhaka',
    district: 'dhaka-dist',
    upazila: 'dncc',
    union: 'dncc-w2',
    postOfficeBn: 'মিরপুর',
    postOfficeEn: 'Mirpur',
    villageBn: 'সেকশন-১০, রোড-৪, বাসা-১২',
    villageEn: 'Section 10, Road 4, House 12',
  },
  applicantType: 'father',
  applicantRelation: '',
  applicantNameBn: '',
  applicantNameEn: '',
  applicantNid: '',
  documents: [
    {
      id: 'demo-birth-epi-1',
      name: 'demo-epi-vaccination-card.pdf',
      sizeBytes: 384_000,
      type: 'PDF',
      category: 'epi',
      progress: 100,
    },
  ],
  mobile: '01712345678',
  email: 'tanvir.demo@example.invalid',
  otpCode: '123456',
  otpVerified: true,
};

// Step 1: Office selection
export const birthStep1Schema = z
  .object({
    officeType: z.enum(['birthplace', 'permanent', 'mission'], {
      message: 'officeTypeRequired',
    }),
    missionCountry: z.string(),
  })
  .superRefine((val, ctx) => {
    if (val.officeType === 'mission' && !val.missionCountry) {
      ctx.addIssue({
        code: 'custom',
        path: ['missionCountry'],
        message: 'missionCountryRequired',
      });
    }
  });

// Step 2: Person's details
export const birthStep2Schema = z.object({
  firstNameBn: z
    .string()
    .trim()
    .min(2, { message: 'firstNameBnRequired' })
    .refine(isBanglaScriptOnly, { message: 'nameBnScript' }),
  lastNameBn: z
    .string()
    .trim()
    .min(2, { message: 'lastNameBnRequired' })
    .refine(isBanglaScriptOnly, { message: 'nameBnScript' }),
  firstNameEn: z
    .string()
    .trim()
    .min(2, { message: 'firstNameEnRequired' })
    .refine(isLatinScriptOnly, { message: 'nameEnScript' }),
  lastNameEn: z
    .string()
    .trim()
    .min(2, { message: 'lastNameEnRequired' })
    .refine(isLatinScriptOnly, { message: 'nameEnScript' }),
  dob: z
    .string()
    .refine((v) => parseIsoDate(v) !== null, { message: 'dateInvalid' })
    .refine(isNotFutureDate, { message: 'dateFuture' }),
  gender: z.enum(['male', 'female', 'third'], { message: 'genderRequired' }),
  childOrder: z.string().min(1, { message: 'childOrderRequired' }),
});

// Helper for parent schema
const parentSchema = z.object({
  brn: z.string().refine(isValidBrn17, { message: 'brnInvalid' }),
  dob: z
    .string()
    .refine((v) => parseIsoDate(v) !== null, { message: 'dateInvalid' })
    .refine(isNotFutureDate, { message: 'dateFuture' }),
  nameBn: z
    .string()
    .trim()
    .min(2, { message: 'nameBnRequired' })
    .refine(isBanglaScriptOnly, { message: 'nameBnScript' }),
  nameEn: z
    .string()
    .trim()
    .min(2, { message: 'nameEnRequired' })
    .refine(isLatinScriptOnly, { message: 'nameEnScript' }),
  nationality: z.string().min(1, { message: 'nationalityRequired' }),
  nid: z.string().refine((v) => normalizeDigitsOnly(v).length === 0 || isValidNid(v), {
    message: 'nidInvalid',
  }),
});

// Step 3: Parents' details + cross-field parent > child age logic
export const birthStep3Schema = z
  .object({
    dob: z.string(),
    father: parentSchema,
    mother: parentSchema,
  })
  .superRefine((val, ctx) => {
    if (val.dob && val.father.dob && !isParentOlderThanChild(val.father.dob, val.dob)) {
      ctx.addIssue({
        code: 'custom',
        path: ['father', 'dob'],
        message: 'parentOlderThanChild',
      });
    }
    if (val.dob && val.mother.dob && !isParentOlderThanChild(val.mother.dob, val.dob)) {
      ctx.addIssue({
        code: 'custom',
        path: ['mother', 'dob'],
        message: 'parentOlderThanChild',
      });
    }
  });

export function validateAddressObject(
  addr: AddressValue,
  prefix: string,
  translate: (key: string) => string,
): Record<string, string> {
  const errs: Record<string, string> = {};
  if (!addr.country) errs[`${prefix}-country`] = translate('countryRequired');
  if (addr.country === 'BD') {
    if (!addr.division) errs[`${prefix}-division`] = translate('divisionRequired');
    if (!addr.district) errs[`${prefix}-district`] = translate('districtRequired');
    if (!addr.upazila) errs[`${prefix}-upazila`] = translate('upazilaRequired');
    if (!addr.union) errs[`${prefix}-union`] = translate('unionRequired');
  } else if (!addr.division.trim()) {
    errs[`${prefix}-foreign-city`] = translate('divisionRequired');
  }
  if (!addr.postOfficeBn.trim()) errs[`${prefix}-post-bn`] = translate('postBnRequired');
  if (!addr.postOfficeEn.trim()) errs[`${prefix}-post-en`] = translate('postEnRequired');
  if (!addr.villageBn.trim()) errs[`${prefix}-village-bn`] = translate('villageBnRequired');
  if (!addr.villageEn.trim()) errs[`${prefix}-village-en`] = translate('villageEnRequired');
  return errs;
}

// Step 5: Applicant details
export const birthStep5Schema = z
  .object({
    applicantType: z.enum(['self', 'father', 'mother', 'other'], {
      message: 'applicantTypeRequired',
    }),
    applicantRelation: z.string(),
    applicantNameBn: z.string(),
    applicantNameEn: z.string(),
    applicantNid: z.string(),
  })
  .superRefine((val, ctx) => {
    if (val.applicantType === 'other') {
      if (!val.applicantRelation) {
        ctx.addIssue({
          code: 'custom',
          path: ['applicantRelation'],
          message: 'relationRequired',
        });
      }
      if (!val.applicantNameBn.trim() || val.applicantNameBn.trim().length < 2) {
        ctx.addIssue({
          code: 'custom',
          path: ['applicantNameBn'],
          message: 'nameBnRequired',
        });
      } else if (!isBanglaScriptOnly(val.applicantNameBn)) {
        ctx.addIssue({
          code: 'custom',
          path: ['applicantNameBn'],
          message: 'nameBnScript',
        });
      }
      if (!val.applicantNameEn.trim() || val.applicantNameEn.trim().length < 2) {
        ctx.addIssue({
          code: 'custom',
          path: ['applicantNameEn'],
          message: 'nameEnRequired',
        });
      } else if (!isLatinScriptOnly(val.applicantNameEn)) {
        ctx.addIssue({
          code: 'custom',
          path: ['applicantNameEn'],
          message: 'nameEnScript',
        });
      }
      if (!isValidNid(val.applicantNid)) {
        ctx.addIssue({
          code: 'custom',
          path: ['applicantNid'],
          message: 'nidInvalid',
        });
      }
    }
  });

// Step 6: Documents
export const birthStep6Schema = z.object({
  documents: z.array(z.any()).min(1, { message: 'documentsRequired' }),
});

// Step 7: Review + Contact + OTP
export const birthStep7Schema = z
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
