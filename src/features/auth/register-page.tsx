'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  CheckCircle2,
  Hash,
  Mail,
  Phone,
  Send,
  ShieldCheck,
  Sparkles,
  User,
  UserPlus,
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
import { signInDemoUser } from '@/lib/demo-auth';
import { formatDigits, formatNumber, normalizeAsciiDigits } from '@/lib/format';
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

  const step2Ready =
    nameBn.trim().length >= 2 &&
    nameEn.trim().length >= 2 &&
    isValidNid(nid) &&
    password.length >= 8 &&
    password === confirmPassword;

  return (
    <div className="pb-16">
      {/* Breadcrumb Bar */}
      <div className="no-print border-border-subtle bg-surface border-b">
        <div className="bdris-container">
          <Breadcrumb items={[{ label: tCommon('home'), href: '/' }, { label: t('pageTitle') }]} />
        </div>
      </div>

      {/* Sovereign Deep-Emerald Registration Hero */}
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
            <button
              type="button"
              onClick={handleFillDemo}
              className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-2 self-start rounded-full border border-[#E5C77B]/50 bg-white/10 px-4 py-1.5 text-xs font-bold text-[#F3DFA2] transition-colors hover:bg-white/20 hover:text-white lg:self-end"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('fillDemoBtn')}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Overlapping Sovereign Split Onboarding Portal */}
      <div className="bdris-container relative z-10 -mt-9 max-w-6xl space-y-5">
        {errorItems.length > 0 ? <ErrorSummary items={errorItems} /> : null}

        <div className="border-brand-tint-border/90 bg-surface grid overflow-hidden rounded-[20px] border shadow-[0_16px_44px_-12px_rgba(0,63,50,0.18)] lg:grid-cols-12 [html[data-contrast=high]_&]:border-white">
          {/* Left 4 Cols: Sovereign Guided Progress Rail */}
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

              {/* Live 2-Step Onboarding Checklist */}
              <ol className="space-y-3">
                {[
                  { num: 1, title: t('step1Title'), done: otpVerified },
                  { num: 2, title: t('step2Title'), done: step2Ready },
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

            <div className="space-y-3 border-t border-white/15 pt-5 text-sm">
              <p className="text-white/80">{t('alreadyHaveAccount')}</p>
              <Link
                href="/login"
                className="inline-flex min-h-[42px] w-full items-center justify-between rounded-[11px] border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold text-white transition-colors hover:border-[#E5C77B] hover:bg-white/20"
              >
                <span>{t('loginLink')}</span>
                <ArrowRight className="h-4 w-4 text-[#E5C77B]" aria-hidden="true" />
              </Link>
            </div>
          </aside>

          {/* Right 8 Cols: 2-Phase Interactive Registration Form */}
          <div className="divide-border-subtle divide-y lg:col-span-8">
            {/* Phase 1: Mobile OTP */}
            <div className="space-y-4 p-6 sm:p-7">
              <div className="flex items-center gap-2.5">
                <span className="bg-brand-tint text-brand-primary flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] font-mono text-xs font-bold">
                  {formatNumber(1, locale)}
                </span>
                <h2 className="text-text-primary font-serif text-lg font-bold sm:text-xl">
                  {t('step1Title')}
                </h2>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                <Input
                  id="reg-mobile"
                  label={tOtp('mobileLabel')}
                  placeholder={tOtp('mobilePlaceholder')}
                  startAddon={<Phone className="h-4 w-4" aria-hidden="true" />}
                  inputMode="numeric"
                  value={formatDigits(mobile, locale)}
                  error={errors['reg-mobile']}
                  success={otpVerified}
                  required
                  containerClassName="flex-1"
                  className="font-mono tabular-nums"
                  onChange={(e) => {
                    setMobile(normalizeAsciiDigits(e.target.value).replace(/\D/g, '').slice(0, 11));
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
                        id="reg-otp"
                        mode="otp"
                        label={tOtp('otpInputLabel')}
                        value={otpCode}
                        error={errors['reg-otp']}
                        required
                        onChange={setOtpCode}
                      />
                      <div className="flex flex-wrap gap-2">
                        <Button onClick={handleVerifyOtp} className="rounded-[10px]">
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
            </div>

            {/* Phase 2: Profile & Security Credentials */}
            <div className="space-y-5 p-6 sm:p-7">
              <div className="flex items-center gap-2.5">
                <span className="bg-brand-tint text-brand-primary flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] font-mono text-xs font-bold">
                  {formatNumber(2, locale)}
                </span>
                <h2 className="text-text-primary font-serif text-lg font-bold sm:text-xl">
                  {t('step2Title')}
                </h2>
              </div>

              <form onSubmit={handleCreate} noValidate className="grid gap-4 md:grid-cols-2">
                <Input
                  id="reg-name-bn"
                  label={t('nameBnLabel')}
                  startAddon={<User className="h-4 w-4" aria-hidden="true" />}
                  value={nameBn}
                  error={errors['reg-name-bn']}
                  required
                  onChange={(e) => setNameBn(e.target.value)}
                />
                <Input
                  id="reg-name-en"
                  label={t('nameEnLabel')}
                  startAddon={<User className="h-4 w-4" aria-hidden="true" />}
                  value={nameEn}
                  error={errors['reg-name-en']}
                  required
                  onChange={(e) => setNameEn(e.target.value)}
                />
                <Input
                  id="reg-nid"
                  label={t('nidLabel')}
                  startAddon={<Hash className="h-4 w-4" aria-hidden="true" />}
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
                  startAddon={<Mail className="h-4 w-4" aria-hidden="true" />}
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

                <div className="pt-2 md:col-span-2">
                  <Button
                    type="submit"
                    variant="primary"
                    className="min-h-[54px] w-full rounded-[12px] text-base sm:w-auto sm:px-8"
                  >
                    <UserPlus className="h-4.5 w-4.5" aria-hidden="true" />
                    <span>{t('createBtn')}</span>
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
