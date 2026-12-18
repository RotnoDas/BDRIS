import type { Locale } from '@/i18n/config';

const BN_DIGIT_FORMATTER = new Intl.NumberFormat('bn-BD', { useGrouping: false });
const BN_DIGITS: readonly string[] = Array.from({ length: 10 }, (_, digit) =>
  BN_DIGIT_FORMATTER.format(digit),
);

const BN_TO_ASCII_MAP = new Map<string, string>(
  BN_DIGITS.map((bnDigit, index) => [bnDigit, String(index)]),
);

const ASCII_DIGIT_RE = /[0-9]/g;
const BN_DIGIT_RE = /[\u09E6-\u09EF]/g;

/**
 * Formats a numeric quantity using Intl.NumberFormat with Bengali digits when locale is 'bn'.
 */
export function formatNumber(
  value: number,
  locale: Locale,
  options?: Intl.NumberFormatOptions,
): string {
  return new Intl.NumberFormat(locale === 'bn' ? 'bn-BD' : 'en-BD', options).format(value);
}

/**
 * Converts ASCII digits inside an identifier string (UBRN, Application ID, Phone, OTP, Date)
 * to Bengali digits derived via Intl.NumberFormat when locale is 'bn'.
 */
export function formatDigits(value: string, locale: Locale): string {
  if (locale !== 'bn') {
    return normalizeAsciiDigits(value);
  }
  return value.replace(ASCII_DIGIT_RE, (ch) => BN_DIGITS[Number(ch)] ?? ch);
}

/**
 * Normalizes Bengali digits (০-৯) to ASCII digits (0-9) for parsing & validation.
 */
export function normalizeAsciiDigits(value: string): string {
  return value.replace(BN_DIGIT_RE, (ch) => BN_TO_ASCII_MAP.get(ch) ?? ch);
}

/**
 * Formats a calendar date using Intl.DateTimeFormat for Bangla or English display.
 */
export function formatDate(
  date: Date,
  locale: Locale,
  options: Intl.DateTimeFormatOptions = {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  },
): string {
  return new Intl.DateTimeFormat(locale === 'bn' ? 'bn-BD' : 'en-GB', options).format(date);
}

/**
 * Formats a date into consistent DD/MM/YYYY with locale-appropriate digits via Intl.
 */
export function formatNumericDate(date: Date, locale: Locale): string {
  const formatter = new Intl.DateTimeFormat(locale === 'bn' ? 'bn-BD' : 'en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  return formatter.format(date);
}

/**
 * Formats a BDT fee amount via Intl.NumberFormat.
 */
export function formatFeeBDT(amount: number, locale: Locale, freeLabel: string): string {
  if (amount <= 0) return freeLabel;
  const formatted = formatNumber(amount, locale);
  return locale === 'bn' ? `${formatted} টাকা` : `BDT ${formatted}`;
}
