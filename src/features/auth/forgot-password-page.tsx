'use client';

import * as React from 'react';
import Link from 'next/link';
import { KeyRound, Send, ShieldCheck } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Alert, ErrorSummary, type ErrorSummaryItem } from '@/components/ui/alert';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { SegmentedNumberInput } from '@/components/ui/segmented-number-input';
import { StatusChip } from '@/components/ui/status-chip';
import { useToast } from '@/components/ui/toast';
import type { Locale } from '@/i18n/config';
import { formatDigits, normalizeAsciiDigits } from '@/lib/format';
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
      <section className="nakshi-pattern border-border-subtle bg-surface border-b">
        <div className="bdris-container pt-4 pb-8">
          <Breadcrumb items={[{ label: tCommon('home'), href: '/' }, { label: t('pageTitle') }]} />
          <div className="mt-2 max-w-2xl space-y-2">
            <StatusChip variant="demo" />
            <h1 className="heading-display text-brand-dark [[data-contrast=high]_&]:text-white">
              {t('pageTitle')}
            </h1>
            <p className="text-text-secondary text-base">{t('pageLead')}</p>
          </div>
        </div>
      </section>

      <div className="bdris-container mt-8 max-w-2xl space-y-6">
        {errorItems.length > 0 ? <ErrorSummary items={errorItems} /> : null}

        {done ? (
          <Card accentTop>
            <CardContent className="space-y-4 p-6">
              <Alert variant="success" title={t('doneTitle')} description={t('doneBody')} />
              <Button asChild variant="primary">
                <Link href="/login">{t('goLoginBtn')}</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Card accentTop>
            <CardHeader>
              <CardTitle as="h2">{t('step1Title')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <Input
                  id="fp-mobile"
                  label={tOtp('mobileLabel')}
                  placeholder={tOtp('mobilePlaceholder')}
                  inputMode="numeric"
                  value={formatDigits(mobile, locale)}
                  error={errors['fp-mobile']}
                  required
                  containerClassName="flex-1"
                  className="font-mono tabular-nums"
                  onChange={(e) => {
                    setMobile(normalizeAsciiDigits(e.target.value).replace(/\D/g, '').slice(0, 11));
                    setOtpVerified(false);
                  }}
                />
                <Button variant="secondary" onClick={handleSendOtp}>
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>{otpSent ? tOtp('resendOtpBtn') : tOtp('sendOtpBtn')}</span>
                </Button>
              </div>

              {otpSent || otpVerified ? (
                <div className="border-border-subtle bg-canvas space-y-4 rounded-[var(--radius-md)] border p-5">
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
                        <Button onClick={handleVerify}>
                          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                          <span>{tOtp('verifyOtpBtn')}</span>
                        </Button>
                        <Button variant="outline" onClick={() => setOtpCode(DEMO_OTP)}>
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
                  className="border-border-subtle space-y-5 border-t pt-5"
                >
                  <h3 className="text-text-primary text-base font-bold">{t('step2Title')}</h3>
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
                  <Button type="submit" variant="primary">
                    <KeyRound className="h-4 w-4" aria-hidden="true" />
                    <span>{t('resetBtn')}</span>
                  </Button>
                </form>
              ) : null}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
