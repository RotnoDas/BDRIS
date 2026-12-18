import { z } from 'zod';
import { normalizeAsciiDigits } from './format';

/**
 * Shared Zod primitives accepting both Bangla (০-৯) and ASCII (0-9) digits.
 * Used across Birth, Death, Verification, Tracking and Correction forms.
 */
export const ubrnSchema = z
  .string()
  .transform((val) => normalizeAsciiDigits(val).replace(/\D/g, ''))
  .refine((val) => val.length === 17, {
    message: 'ubrn_invalid_length',
  });

export const otpSixDigitSchema = z
  .string()
  .transform((val) => normalizeAsciiDigits(val).replace(/\D/g, ''))
  .refine((val) => val.length === 6, {
    message: 'otp_invalid_length',
  });

export const bdMobileSchema = z
  .string()
  .transform((val) => normalizeAsciiDigits(val).replace(/\D/g, ''))
  .refine((val) => /^01[3-9]\d{8}$/.test(val), {
    message: 'mobile_invalid',
  });
