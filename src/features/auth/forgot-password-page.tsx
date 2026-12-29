'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Phone,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Alert, ErrorSummary, type ErrorSummaryItem } from '@/components/ui/alert';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SegmentedNumberInput } from '@/components/ui/segmented-number-input';
import { useToast } from '@/components/ui/toast';
import type { Locale } from '@/i18n/config';
import { cn } from '@/lib/cn';
import { formatDigits, formatNumber, normalizeAsciiDigits } from '@/lib/format';
import { isValidBdMobile } from '@/lib/validation';

const DEMO_OTP = '123456';

export function ForgotPasswordView() {
  const locale = useLocale() as Locale;
  const t = useTranslations('auth.forgot');
  const tReg = useTranslations('auth.register');
  const tOtp = useTranslations('wizard.otp');
  const tVal = useTranslations('wizard.validation');
  const tCommon = useTranslations('common');
  const { toast } = useToast();

  const [mobile, setMobile] = React.useState('');
  const [otpSent, setOtpSent] = React.useState(false);
  const [otpCode, setOtpCode] = React.useState('');
  const [otpVerified, setOtpVerified] = React.useState(false);
  const [password, setPassword] = React.useState('');
  const [confirm, setConfirm] = React.useState('');
  const [done, setDone] = React.useState(false);
  const [errors, setErrors] = React.useState<Record<string, string>>({});

  const handleSendOtp = () => {
    if (!isValidBdMobile(mobile)) {
      setErrors({ 'fp-mobile': tVal('mobileInvalid') });
      return;
    }
    setErrors({});
    setOtpSent(true);
    toast({ variant: 'info', title: tOtp('otpSentBanner') });
  };

  const handleVerify = () => {
    if (otpCode === DEMO_OTP) {
      setOtpVerified(true);
      setErrors({});
      toast({ variant: 'success', title: tOtp('verifiedTitle') });
    } else {
      setErrors({ 'fp-otp': tVal('otpWrong') });
    }
  };

  const handleReset = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!otpVerified) next['fp-otp'] = tVal('otpNotVerified');
    if (password.length < 8) next['fp-pass'] = tReg('errPasswordLen');
    if (password !== confirm) next['fp-confirm'] = tReg('errPasswordMatch');
    if (Object.keys(next).length > 0) {
      setErrors(next);
      return;
    }
    setErrors({});
    setDone(true);
  };

  const errorItems: ErrorSummaryItem[] = Object.entries(errors).map(([fieldId, message]) => ({
    fieldId,
    message,
  }));

  return (
    <div className="pb-16">
      {/* Breadcrumb Bar */}
      <div className="no-print border-border-subtle bg-surface border-b">
        <div className="bdris-container">
          <Breadcrumb items={[{ label: tCommon('home'), href: '/' }, { label: t('pageTitle') }]} />
        </div>
      </div>

      {/* Sovereign Deep-Emerald Recovery Hero */}
      <section className="no-print nakshi-pattern-dark bg-brand-dark border-b-[3px] border-[#B8892B]/65 text-white [html[data-contrast=high]_&]:border-white">
        <div className="bdris-container pt-7 pb-14 md:pt-9 md:pb-16">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl space-y-2.5">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-white/95">
                <span aria-hidden="true" className="bg-accent-red h-2 w-2 shrink-0 rounded-full" />
                <span>{tCommon('conceptNote')}</span>
              </div>
              <h1 className="heading-display text-white">{t('pageTitle')}</h1>
              <p className="max-w-[62ch] text-sm leading-relaxed text-white/88 sm:text-base">
                {t('pageLead')}
              </p>
            </div>
            <Link
              href="/login"
              className="inline-flex min-h-[42px] shrink-0 items-center gap-2 self-start rounded-full border border-[#E5C77B]/45 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/20 lg:self-end"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#E5C77B]" aria-hidden="true" />
              <span>{t('goLoginBtn')}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Overlapping Sovereign Split Recovery Console */}
      <div className="bdris-container relative z-10 -mt-9 max-w-5xl space-y-5">
        {errorItems.length > 0 ? <ErrorSummary items={errorItems} /> : null}

        <div className="border-brand-tint-border/90 bg-surface grid overflow-hidden rounded-[20px] border shadow-[0_16px_44px_-12px_rgba(0,63,50,0.18)] lg:grid-cols-12 [html[data-contrast=high]_&]:border-white">
          {/* Left 4 Cols: Sovereign Security Stepper */}
          <aside className="nakshi-pattern-dark bg-brand-dark flex flex-col justify-between gap-6 p-6 text-white sm:p-7 lg:col-span-4">
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#E5C77B]/65 bg-white p-1">
                  <Image
                    src="/brand/bdris-logo.png"
                    alt=""
                    aria-hidden="true"
                    width={44}
                    height={44}
                    className="h-full w-full object-contain"
                  />
                </span>
                <div>
                  <p className="font-serif text-lg leading-tight font-bold text-white">BDRIS</p>
                  <p className="text-xs text-[#F3DFA2]">{t('pageTitle')}</p>
                </div>
              </div>

              <ol className="space-y-3">
                {[
                  { num: 1, title: t('step1Title'), done: otpVerified },
                  { num: 2, title: t('step2Title'), done },
                ].map((s) => (
                  <li
                    key={s.num}
                    className={cn(
                      'flex items-center gap-3 rounded-[12px] border px-3.5 py-3 text-sm font-semibold transition-colors',
                      s.done
                        ? 'border-emerald-300/50 bg-emerald-400/15 text-white'
                        : 'border-white/15 bg-white/10 text-white/90',
                    )}
                  >
                    <span
                      className={cn(
                        'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums',
                        s.done
                          ? 'bg-[#E5BE68] text-[#003F32]'
                          : 'border border-white/35 bg-white/10 text-white',
                      )}
                    >
                      {s.done ? <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> : formatNumber(s.num, locale)}
                    </span>
                    <span className="leading-snug">{s.title}</span>
                  </li>
                ))}
              </ol>
            </div>

            <Link
              href="/login"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-[11px] border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold text-white transition-colors hover:border-[#E5C77B] hover:bg-white/20"
            >
              <ArrowLeft className="h-4 w-4 text-[#E5C77B]" aria-hidden="true" />
              <span>{t('goLoginBtn')}</span>
            </Link>
          </aside>

          {/* Right 8 Cols: Recovery Action Panel */}
          <div className="p-6 sm:p-8 lg:col-span-8">
            {done ? (
              <div className="space-y-5">
                <Alert variant="success" title={t('doneTitle')} description={t('doneBody')} />
                <Button asChild variant="primary" className="min-h-[52px] rounded-[12px] px-7">
                  <Link href="/login">{t('goLoginBtn')}</Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex items-center gap-2.5">
                  <span className="bg-brand-tint text-brand-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px]">
                    <KeyRound className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                  <h2 className="text-text-primary font-serif text-lg font-bold sm:text-xl">
                    {t('step1Title')}
                  </h2>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                  <Input
                    id="fp-mobile"
                    label={tOtp('mobileLabel')}
                    placeholder={tOtp('mobilePlaceholder')}
                    startAddon={<Phone className="h-4 w-4" aria-hidden="true" />}
                    inputMode="numeric"
                    value={formatDigits(mobile, locale)}
                    error={errors['fp-mobile']}
                    success={otpVerified}
                    required
                    containerClassName="flex-1"
                    className="font-mono tabular-nums"
                    onChange={(e) => {
                      setMobile(
                        normalizeAsciiDigits(e.target.value).replace(/\D/g, '').slice(0, 11),
                      );
                      setOtpVerified(false);
                    }}
                  />
                  <Button
                    variant="secondary"
                    onClick={handleSendOtp}
                    className="min-h-[60px] shrink-0 rounded-[14px] px-5"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>{otpSent ? tOtp('resendOtpBtn') : tOtp('sendOtpBtn')}</span>
                  </Button>
                </div>

                {otpSent || otpVerified ? (
                  <div className="border-brand-tint-border bg-[#F3F8F6] space-y-4 rounded-[14px] border p-4 sm:p-5 [html[data-contrast=high]_&]:bg-[#101916]">
                    <Alert
                      variant={otpVerified ? 'success' : 'info'}
                      title={otpVerified ? tOtp('verifiedTitle') : tOtp('otpSentBanner')}
                    />
                    {!otpVerified ? (
                      <div className="space-y-4">
                        <SegmentedNumberInput
                          id="fp-otp"
                          mode="otp"
                          label={tOtp('otpInputLabel')}
                          value={otpCode}
                          error={errors['fp-otp']}
                          required
                          onChange={setOtpCode}
                        />
                        <div className="flex flex-wrap gap-2">
                          <Button onClick={handleVerify} className="rounded-[10px]">
                            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                            <span>{tOtp('verifyOtpBtn')}</span>
                          </Button>
                          <Button
                            variant="outline"
                            onClick={() => setOtpCode(DEMO_OTP)}
                            className="rounded-[10px]"
                          >
                            {tOtp('fillDemoOtpBtn')}
                          </Button>
                        </div>
                      </div>
                    ) : null}
                  </div>
                ) : null}

                {otpVerified ? (
                  <form
                    onSubmit={handleReset}
                    noValidate
                    className="border-border-subtle space-y-4 border-t pt-5"
                  >
                    <h3 className="text-text-primary font-serif text-lg font-bold">
                      {t('step2Title')}
                    </h3>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Input
                        id="fp-pass"
                        type="password"
                        label={tReg('passwordLabel')}
                        value={password}
                        error={errors['fp-pass']}
                        required
                        onChange={(e) => setPassword(e.target.value)}
                      />
                      <Input
                        id="fp-confirm"
                        type="password"
                        label={tReg('confirmPasswordLabel')}
                        value={confirm}
                        error={errors['fp-confirm']}
                        required
                        onChange={(e) => setConfirm(e.target.value)}
                      />
                    </div>
                    <Button
                      type="submit"
                      variant="primary"
                      className="min-h-[52px] rounded-[12px] px-7 text-base"
                    >
                      <KeyRound className="h-4 w-4" aria-hidden="true" />
                      <span>{t('resetBtn')}</span>
                    </Button>
                  </form>
                ) : null}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
