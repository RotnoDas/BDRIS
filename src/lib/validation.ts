import { z } from 'zod';
import { parseIsoDate } from '@/components/ui/accessible-date-input';
import { normalizeAsciiDigits } from './format';
import {
  computeFeeTierFromIsoDate,
  resolveRegistrationFee,
  type RegistrationFeeTier,
} from './registration-rules';

/**
 * Shared Zod primitives & domain validators for BDRIS forms.
 * Accepts both Bangla (০-৯) and ASCII (0-9) digits in numeric inputs.
 */
export const BANGLA_NAME_RE = /^[\u0980-\u09FF\s.\-']+$/;
export const LATIN_NAME_RE = /^[A-Za-z\s.\-']+$/;
export const BD_MOBILE_RE = /^01[3-9]\d{8}$/;
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isBanglaScriptOnly(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  // Disallow Bengali digits inside name fields too
  if (/[\u09E6-\u09EF0-9]/.test(trimmed)) return false;
  return BANGLA_NAME_RE.test(trimmed);
}

export function isLatinScriptOnly(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  return LATIN_NAME_RE.test(trimmed);
}

export function normalizeDigitsOnly(value: string): string {
  return normalizeAsciiDigits(value).replace(/\D/g, '');
}

export function isValidBrn17(value: string): boolean {
  return normalizeDigitsOnly(value).length === 17;
}

export function isValidNid(value: string): boolean {
  const len = normalizeDigitsOnly(value).length;
  return len === 10 || len === 13 || len === 17;
}

export function isValidBdMobile(value: string): boolean {
  return BD_MOBILE_RE.test(normalizeDigitsOnly(value));
}

export function isNotFutureDate(isoDate: string): boolean {
  const parsed = parseIsoDate(isoDate);
  if (!parsed) return false;
  const today = new Date();
  const todayEnd = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59);
  return parsed.getTime() <= todayEnd.getTime();
}

export function isParentOlderThanChild(parentDobIso: string, childDobIso: string): boolean {
  const parentDob = parseIsoDate(parentDobIso);
  const childDob = parseIsoDate(childDobIso);
  if (!parentDob || !childDob) return true;
  // Parent must be strictly older than child (at least 12 years older to catch typos)
  const minChildDate = new Date(
    parentDob.getFullYear() + 12,
    parentDob.getMonth(),
    parentDob.getDate(),
  );
  return childDob.getTime() >= minChildDate.getTime();
}

export function isDateOnOrAfter(laterIso: string, earlierIso: string): boolean {
  const later = parseIsoDate(laterIso);
  const earlier = parseIsoDate(earlierIso);
  if (!later || !earlier) return true;
  return later.getTime() >= earlier.getTime();
}

export type AgeBracket = 'age0to45' | 'age46dTo5y' | 'ageOver5y';

const TIER_TO_LEGACY_BRACKET: Record<RegistrationFeeTier, AgeBracket> = {
  '0to45': 'age0to45',
  '46dTo5y': 'age46dTo5y',
  over5y: 'ageOver5y',
};

const LEGACY_BRACKET_TO_TIER: Record<AgeBracket, RegistrationFeeTier> = {
  age0to45: '0to45',
  age46dTo5y: '46dTo5y',
  ageOver5y: 'over5y',
};

export function computeAgeBracket(isoDate: string): AgeBracket {
  return TIER_TO_LEGACY_BRACKET[computeFeeTierFromIsoDate(isoDate)];
}

export function computeSampleFeeBdt(bracket: AgeBracket, isMission: boolean): number {
  const rule = resolveRegistrationFee(
    LEGACY_BRACKET_TO_TIER[bracket],
    isMission ? 'mission' : 'domestic',
  );
  return rule.amount;
}

export const ubrnSchema = z
  .string()
  .transform((val) => normalizeDigitsOnly(val))
  .refine((val) => val.length === 17, {
    message: 'ubrn_invalid_length',
  });

export const otpSixDigitSchema = z
  .string()
  .transform((val) => normalizeDigitsOnly(val))
  .refine((val) => val.length === 6, {
    message: 'otp_invalid_length',
  });

export const bdMobileSchema = z
  .string()
  .transform((val) => normalizeDigitsOnly(val))
  .refine((val) => BD_MOBILE_RE.test(val), {
    message: 'mobile_invalid',
  });

export const banglaNameSchema = z
  .string()
  .trim()
  .min(2, { message: 'name_bn_required' })
  .refine(isBanglaScriptOnly, { message: 'name_bn_script' });

export const latinNameSchema = z
  .string()
  .trim()
  .min(2, { message: 'name_en_required' })
  .refine(isLatinScriptOnly, { message: 'name_en_script' });

export const nidSchema = z
  .string()
  .transform((val) => normalizeDigitsOnly(val))
  .refine((val) => val.length === 10 || val.length === 13 || val.length === 17, {
    message: 'nid_invalid',
  });

export const pastIsoDateSchema = z
  .string()
  .refine((val) => parseIsoDate(val) !== null, { message: 'date_invalid' })
  .refine(isNotFutureDate, { message: 'date_future' });
