'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Send, ShieldCheck, Sparkles, UserPlus } from 'lucide-react';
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
import { signInDemoUser } from '@/lib/demo-auth';
import { formatDigits, normalizeAsciiDigits } from '@/lib/format';
import {
  isBanglaScriptOnly,
  isLatinScriptOnly,
  isValidBdMobile,
  isValidNid,
} from '@/lib/validation';

const DEMO_OTP = '123456';

export function RegisterPageView() {
  const router = useRouter();
  const locale = useLocale() as Locale;
  const t = useTranslations('auth.register');
  const tOtp = useTranslations('wizard.otp');
  const tVal = useTranslations('wizard.validation');
  const tCommon = useTranslations('common');
  const { toast } = useToast();

  const [mobile, setMobile] = React.useState('');
  const [otpSent, setOtpSent] = React.useState(false);
  const [otpCode, setOtpCode] = React.useState('');
  const [otpVerified, setOtpVerified] = React.useState(false);
  const [nameBn, setNameBn] = React.useState('');
  const [nameEn, setNameEn] = React.useState('');
  const [nid, setNid] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [errors, setErrors] = React.useState<Record<string, string>>({});

  const handleSendOtp = () => {
    if (!isValidBdMobile(mobile)) {
      setErrors({ 'reg-mobile': tVal('mobileInvalid') });
      return;
    }
    setErrors({});
    setOtpSent(true);
    toast({ variant: 'info', title: tOtp('otpSentBanner') });
  };

  const handleVerifyOtp = () => {
    if (otpCode === DEMO_OTP) {
      setOtpVerified(true);
      setErrors({});
      toast({ variant: 'success', title: tOtp('verifiedTitle') });
    } else {
      setErrors({ 'reg-otp': tVal('otpWrong') });
    }
  };

  const handleFillDemo = () => {
    setMobile('01712345678');
    setOtpSent(true);
    setOtpCode(DEMO_OTP);
    setOtpVerified(true);
    setNameBn('মোঃ তানভীর রহমান');
    setNameEn('Md. Tanvir Rahman');
    setNid('1991269104');
    setEmail('tanvir-demo@example.invalid');
    setPassword('DemoPass2026!');
    setConfirmPassword('DemoPass2026!');
    setErrors({});
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!isValidBdMobile(mobile)) next['reg-mobile'] = tVal('mobileInvalid');
    if (!otpVerified) next['reg-otp'] = tVal('otpNotVerified');
    if (nameBn.trim().length < 2) next['reg-name-bn'] = tVal('nameBnRequired');
    else if (!isBanglaScriptOnly(nameBn)) next['reg-name-bn'] = tVal('nameBnScript');
    if (nameEn.trim().length < 2) next['reg-name-en'] = tVal('nameEnRequired');
    else if (!isLatinScriptOnly(nameEn)) next['reg-name-en'] = tVal('nameEnScript');
    if (!isValidNid(nid)) next['reg-nid'] = tVal('nidInvalid');
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      next['reg-email'] = tVal('emailInvalid');
    if (password.length < 8) next['reg-pass'] = t('errPasswordLen');
    if (password !== confirmPassword) next['reg-confirm'] = t('errPasswordMatch');

    if (Object.keys(next).length > 0) {
      setErrors(next);
      return;
    }

    signInDemoUser({
      role: 'citizen',
      nameBn,
      nameEn,
      mobile,
      email: email || 'citizen-demo@example.invalid',
      signedInAt: new Date().toISOString(),
    });
    toast({ variant: 'success', title: t('successToast') });
    router.push('/dashboard');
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

      <div className="bdris-container mt-8 max-w-3xl space-y-6">
        {errorItems.length > 0 ? <ErrorSummary items={errorItems} /> : null}

        <Card accentTop>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
            <CardTitle as="h2">{t('step1Title')}</CardTitle>
            <Button size="sm" variant="secondary" onClick={handleFillDemo}>
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>{t('fillDemoBtn')}</span>
            </Button>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <Input
                id="reg-mobile"
                label={tOtp('mobileLabel')}
                placeholder={tOtp('mobilePlaceholder')}
                inputMode="numeric"
                value={formatDigits(mobile, locale)}
                error={errors['reg-mobile']}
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
                      id="reg-otp"
                      mode="otp"
                      label={tOtp('otpInputLabel')}
                      value={otpCode}
                      error={errors['reg-otp']}
                      required
                      onChange={setOtpCode}
                    />
                    <div className="flex flex-wrap gap-2">
                      <Button onClick={handleVerifyOtp}>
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
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle as="h2">{t('step2Title')}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} noValidate className="grid gap-5 md:grid-cols-2">
              <Input
                id="reg-name-bn"
                label={t('nameBnLabel')}
                value={nameBn}
                error={errors['reg-name-bn']}
                required
                onChange={(e) => setNameBn(e.target.value)}
              />
              <Input
                id="reg-name-en"
                label={t('nameEnLabel')}
                value={nameEn}
                error={errors['reg-name-en']}
                required
                onChange={(e) => setNameEn(e.target.value)}
              />
              <Input
                id="reg-nid"
                label={t('nidLabel')}
                inputMode="numeric"
                value={formatDigits(nid, locale)}
                error={errors['reg-nid']}
                required
                className="font-mono tabular-nums"
                onChange={(e) =>
                  setNid(normalizeAsciiDigits(e.target.value).replace(/\D/g, '').slice(0, 17))
                }
              />
              <Input
                id="reg-email"
                type="email"
                label={t('emailLabel')}
                value={email}
                error={errors['reg-email']}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Input
                id="reg-pass"
                type="password"
                label={t('passwordLabel')}
                value={password}
                error={errors['reg-pass']}
                required
                onChange={(e) => setPassword(e.target.value)}
              />
              <Input
                id="reg-confirm"
                type="password"
                label={t('confirmPasswordLabel')}
                value={confirmPassword}
                error={errors['reg-confirm']}
                required
                onChange={(e) => setConfirmPassword(e.target.value)}
              />

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2 md:col-span-2">
                <Button type="submit" variant="primary">
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                  <span>{t('createBtn')}</span>
                </Button>
                <p className="text-text-secondary text-sm">
                  {t('alreadyHaveAccount')}{' '}
                  <Link href="/login" className="text-brand-primary font-semibold hover:underline">
                    {t('loginLink')}
                  </Link>
                </p>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
