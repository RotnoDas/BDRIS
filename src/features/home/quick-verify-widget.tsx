'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Search, ShieldCheck } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { AccessibleDateInput, parseIsoDate } from '@/components/ui/accessible-date-input';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { StatusChip } from '@/components/ui/status-chip';
import type { Locale } from '@/i18n/config';
import { cn } from '@/lib/cn';
import { formatDigits, normalizeAsciiDigits } from '@/lib/format';

type RecordKind = 'birth' | 'death';

interface QuickResult {
  status: 'verified' | 'notFound';
  kind: RecordKind;
  regNumber: string;
}

export function QuickVerifyWidget() {
  const locale = useLocale() as Locale;
  const t = useTranslations('home.quickVerify');
  const tVerifyAll = useTranslations('verify');
  const tVerify = useTranslations('verify.result');

  const [kind, setKind] = React.useState<RecordKind>('birth');
  const [regNumber, setRegNumber] = React.useState('');
  const [dateValue, setDateValue] = React.useState('');
  const [errors, setErrors] = React.useState<{ number?: string; date?: string }>({});
  const [result, setResult] = React.useState<QuickResult | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = normalizeAsciiDigits(regNumber).replace(/\D/g, '');
    const nextErrors: { number?: string; date?: string } = {};

    if (digits.length !== 17) {
      nextErrors.number = t('errorNumber');
    }
    if (!parseIsoDate(dateValue)) {
      nextErrors.date = t('errorDate');
    }

    setErrors(nextErrors);
    if (nextErrors.number || nextErrors.date) {
      setResult(null);
      return;
    }

    const isVerified = digits.endsWith('1');
    setResult({
      status: isVerified ? 'verified' : 'notFound',
      kind,
      regNumber: digits,
    });
  };

  const fillDemo = () => {
    setErrors({});
    setResult(null);
    setRegNumber(kind === 'birth' ? '20012691043201181' : '20262691088412031');
    setDateValue(kind === 'birth' ? '2001-05-14' : '2026-10-08');
  };

  const fullVerifyHref = React.useMemo(() => {
    const params = new URLSearchParams();
    params.set('tab', kind);
    const digits = normalizeAsciiDigits(regNumber).replace(/\D/g, '');
    if (digits) params.set('reg', digits);
    if (dateValue) params.set('date', dateValue);
    return `/verify?${params.toString()}`;
  }, [kind, regNumber, dateValue]);

  const sampleProfile = kind === 'birth' ? 'sampleBirth' : 'sampleDeath';
  const sampleName =
    locale === 'bn' ? tVerify(`${sampleProfile}.nameBn`) : tVerify(`${sampleProfile}.nameEn`);
  const sampleOffice = tVerify(`${sampleProfile}.office`);

  return (
    <section aria-labelledby="quick-verify-heading" className="bdris-container py-8 md:py-10">
      <div className="border-brand-tint-border bg-surface rounded-[var(--radius-lg)] border p-5 shadow-[var(--shadow-sm)] sm:p-7">
        <div className="border-border-subtle flex flex-wrap items-start justify-between gap-4 border-b pb-5">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-brand-primary inline-flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                {t('eyebrow')}
              </span>
              <StatusChip variant="demo" />
            </div>
            <h2 id="quick-verify-heading" className="heading-section text-text-primary">
              {t('title')}
            </h2>
            <p className="text-text-secondary max-w-[65ch] text-sm sm:text-base">{t('subtitle')}</p>
          </div>

          <Link
            href={fullVerifyHref}
            className="text-brand-primary hover:text-brand-dark inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline"
          >
            <span>{t('fullVerifyLink')}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          {/* Segmented Birth / Death switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label={t('recordTypeLabel')}
              className="border-border-subtle bg-surface-subtle inline-flex rounded-[var(--radius-sm)] border p-1"
            >
              <button
                type="button"
                aria-pressed={kind === 'birth'}
                onClick={() => {
                  setKind('birth');
                  setResult(null);
                }}
                className={cn(
                  'min-h-[40px] cursor-pointer rounded-[6px] px-4 py-1.5 text-sm font-semibold transition-colors',
                  kind === 'birth'
                    ? 'bg-surface text-brand-dark [[data-contrast=high]_&]:text-brand-primary shadow-[var(--shadow-xs)]'
                    : 'text-text-secondary hover:text-text-primary',
                )}
              >
                {t('birthOption')}
              </button>
              <button
                type="button"
                aria-pressed={kind === 'death'}
                onClick={() => {
                  setKind('death');
                  setResult(null);
                }}
                className={cn(
                  'min-h-[40px] cursor-pointer rounded-[6px] px-4 py-1.5 text-sm font-semibold transition-colors',
                  kind === 'death'
                    ? 'bg-surface text-brand-dark [[data-contrast=high]_&]:text-brand-primary shadow-[var(--shadow-xs)]'
                    : 'text-text-secondary hover:text-text-primary',
                )}
              >
                {t('deathOption')}
              </button>
            </div>

            <button
              type="button"
              onClick={fillDemo}
              className="border-brand-tint-border bg-brand-tint text-brand-dark hover:bg-brand-tint-border/60 [[data-contrast=high]_&]:text-brand-primary inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border px-3 py-1.5 text-xs font-semibold sm:text-sm"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t('fillDemoBtn')}</span>
            </button>
          </div>

          <div className="grid items-start gap-4 md:grid-cols-2 lg:grid-cols-12">
            <Input
              id="quick-verify-number"
              name="quick-verify-number"
              label={t('numberLabel')}
              hint={tVerifyAll('regNumberHint')}
              placeholder={t('numberPlaceholder')}
              inputMode="numeric"
              value={formatDigits(regNumber, locale)}
              onChange={(e) => {
                const ascii = normalizeAsciiDigits(e.target.value).replace(/\D/g, '').slice(0, 17);
                setRegNumber(ascii);
                if (errors.number) setErrors((prev) => ({ ...prev, number: undefined }));
              }}
              error={errors.number}
              required
              className="font-mono tabular-nums"
              containerClassName="lg:col-span-5"
            />

            <AccessibleDateInput
              id="quick-verify-date"
              name="quick-verify-date"
              label={kind === 'birth' ? t('dateLabelBirth') : t('dateLabelDeath')}
              value={dateValue}
              onChange={(next) => {
                setDateValue(next);
                if (errors.date) setErrors((prev) => ({ ...prev, date: undefined }));
              }}
              error={errors.date}
              required
              className="lg:col-span-4"
            />

            <div className="flex items-end md:col-span-2 lg:col-span-3 lg:pt-[58px]">
              <Button type="submit" className="w-full md:w-auto lg:w-full">
                <Search className="h-4 w-4" aria-hidden="true" />
                <span>{t('submitBtn')}</span>
              </Button>
            </div>
          </div>
        </form>

        {result ? (
          <div className="mt-5" aria-live="polite">
            {result.status === 'verified' ? (
              <Alert
                variant="success"
                title={t('verifiedTitle')}
                description={
                  <div className="space-y-2">
                    <p>{t('verifiedBody', { name: sampleName, office: sampleOffice })}</p>
                    <Link
                      href={fullVerifyHref}
                      className="text-success inline-flex items-center gap-1 font-semibold underline underline-offset-4"
                    >
                      <span>{t('fullVerifyLink')}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                }
              />
            ) : (
              <Alert variant="error" title={t('notFoundTitle')} description={t('notFoundBody')} />
            )}
          </div>
        ) : null}
      </div>
    </section>
  );
}
