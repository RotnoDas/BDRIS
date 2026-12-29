'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  LogIn,
  ShieldCheck,
  Sparkles,
  User,
  UserCheck,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { ErrorSummary, type ErrorSummaryItem } from '@/components/ui/alert';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { SegmentedNumberInput } from '@/components/ui/segmented-number-input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/toast';
import type { Locale } from '@/i18n/config';
import { DEFAULT_DEMO_CITIZEN, DEFAULT_DEMO_REGISTRAR, signInDemoUser } from '@/lib/demo-auth';
import { formatDigits, normalizeAsciiDigits } from '@/lib/format';

export interface LoginPageProps {
  initialTab?: 'citizen' | 'registrar';
}

export function LoginPageView({ initialTab = 'citizen' }: LoginPageProps) {
  const router = useRouter();
  const locale = useLocale() as Locale;
  const t = useTranslations('auth.login');
  const tCommon = useTranslations('common');
  const { toast } = useToast();

  const [tab, setTab] = React.useState<'citizen' | 'registrar'>(initialTab);
  const [identifier, setIdentifier] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [otpCode, setOtpCode] = React.useState('');
  const [remember, setRemember] = React.useState(true);
  const [errors, setErrors] = React.useState<Record<string, string>>({});

  const fillDemo = (role: 'citizen' | 'registrar') => {
    setTab(role);
    setErrors({});
    if (role === 'citizen') {
      setIdentifier('01712345678');
      setPassword('demo1234');
      setOtpCode('');
    } else {
      setIdentifier('registrar.dhaka');
      setPassword('demo1234');
      setOtpCode('123456');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (identifier.trim().length < 4) next['login-id'] = t('errIdentifier');
    if (password.length < 6) next['login-pass'] = t('errPassword');
    if (tab === 'registrar' && otpCode !== '123456') next['login-otp'] = t('errOtp');

    if (Object.keys(next).length > 0) {
      setErrors(next);
      return;
    }

    setErrors({});
    const authenticatedUser =
      tab === 'registrar' ? DEFAULT_DEMO_REGISTRAR : DEFAULT_DEMO_CITIZEN;
    signInDemoUser(authenticatedUser);
    toast({
      variant: 'success',
      title:
        authenticatedUser.role === 'registrar'
          ? t('successToastRegistrar')
          : t('successToastCitizen'),
    });
    router.push(authenticatedUser.role === 'registrar' ? '/registrar' : '/dashboard');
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

      {/* Sovereign Deep-Emerald Hero with Extra Space for Overlapping Auth Console */}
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
              href="/"
              className="inline-flex min-h-[42px] shrink-0 items-center gap-2 self-start rounded-full border border-[#E5C77B]/45 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/20 lg:self-end"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#E5C77B]" aria-hidden="true" />
              <span>{t('returnHomeLink')}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Overlapping Sovereign Split Authentication Console */}
      <div className="bdris-container relative z-10 -mt-9 max-w-5xl space-y-5">
        {errorItems.length > 0 ? <ErrorSummary items={errorItems} /> : null}

        <div className="border-brand-tint-border/90 bg-surface grid overflow-hidden rounded-[20px] border shadow-[0_16px_44px_-12px_rgba(0,63,50,0.18)] lg:grid-cols-12 [html[data-contrast=high]_&]:border-white">
          {/* Left 5 Cols: Sovereign Brand & Guided Access Panel */}
          <aside className="nakshi-pattern-dark bg-brand-dark flex flex-col justify-between gap-6 p-6 text-white sm:p-7 lg:col-span-5">
            <div className="space-y-5">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#E5C77B]/65 bg-white p-1 shadow-xs">
                  <Image
                    src="/brand/bdris-logo.png"
                    alt=""
                    aria-hidden="true"
                    width={44}
                    height={44}
                    className="h-full w-full object-contain"
                  />
                </span>
                <div className="min-w-0">
                  <p className="font-serif text-lg leading-tight font-bold text-white">BDRIS</p>
                  <p className="text-xs text-[#F3DFA2]">{t('pageTitle')}</p>
                </div>
              </div>

              {/* Citizen Public-Access Reminder Box */}
              <div className="rounded-[14px] border border-white/15 bg-white/10 p-4 space-y-2.5">
                <p className="text-sm leading-relaxed text-white/92">{t('returnHomeNotice')}</p>
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F3DFA2] underline-offset-4 hover:text-white hover:underline"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('returnHomeLink')}</span>
                </Link>
              </div>
            </div>

            {/* 1-Click Demo Quick Access Cards */}
            <div className="space-y-2.5 border-t border-white/15 pt-5">
              <p className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#F3DFA2] uppercase">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{tCommon('conceptNote')}</span>
              </p>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
                <button
                  type="button"
                  onClick={() => fillDemo('citizen')}
                  className="flex min-h-[46px] w-full cursor-pointer items-center justify-between gap-2 rounded-[11px] border border-white/20 bg-white/10 px-3.5 py-2 text-left text-xs font-bold text-white transition-colors hover:border-[#E5C77B] hover:bg-white/20"
                >
                  <span className="inline-flex items-center gap-2">
                    <UserCheck className="h-4 w-4 shrink-0 text-[#E5C77B]" aria-hidden="true" />
                    <span>{t('fillDemoCitizenBtn')}</span>
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#E5C77B]" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo('registrar')}
                  className="flex min-h-[46px] w-full cursor-pointer items-center justify-between gap-2 rounded-[11px] border border-white/20 bg-white/10 px-3.5 py-2 text-left text-xs font-bold text-white transition-colors hover:border-[#E5C77B] hover:bg-white/20"
                >
                  <span className="inline-flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-[#E5C77B]" aria-hidden="true" />
                    <span>{t('fillDemoRegistrarBtn')}</span>
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#E5C77B]" aria-hidden="true" />
                </button>
              </div>
            </div>
          </aside>

          {/* Right 7 Cols: Elevated Interactive Sign-In Form */}
          <div className="p-6 sm:p-8 lg:col-span-7">
            <Tabs
              value={tab}
              onValueChange={(v) => {
                setTab(v as 'citizen' | 'registrar');
                setErrors({});
              }}
            >
              <TabsList variant="underline" className="w-full">
                <TabsTrigger value="citizen" variant="underline" className="flex-1">
                  <UserCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t('tabCitizen')}</span>
                </TabsTrigger>
                <TabsTrigger value="registrar" variant="underline" className="flex-1">
                  <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t('tabRegistrar')}</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="citizen" className="pt-4 pb-1">
                <p className="text-text-secondary text-sm leading-relaxed">{t('citizenDesc')}</p>
              </TabsContent>

              <TabsContent value="registrar" className="pt-4 pb-1">
                <p className="text-text-secondary text-sm leading-relaxed">{t('registrarDesc')}</p>
              </TabsContent>
            </Tabs>

            <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
              <Input
                id="login-id"
                label={t('mobileOrUserLabel')}
                placeholder={tab === 'citizen' ? t('mobilePh') : t('staffUserPh')}
                startAddon={<User className="h-4 w-4" aria-hidden="true" />}
                value={tab === 'citizen' ? formatDigits(identifier, locale) : identifier}
                error={errors['login-id']}
                success={identifier.trim().length >= 4}
                required
                onChange={(e) => {
                  const raw = e.target.value;
                  setIdentifier(tab === 'citizen' ? normalizeAsciiDigits(raw) : raw);
                  if (errors['login-id']) {
                    setErrors((p) => {
                      const next = { ...p };
                      delete next['login-id'];
                      return next;
                    });
                  }
                }}
              />

              <Input
                id="login-pass"
                type="password"
                autoComplete="current-password"
                label={t('passwordLabel')}
                placeholder={t('passwordPh')}
                value={password}
                error={errors['login-pass']}
                success={password.length >= 6}
                required
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors['login-pass']) {
                    setErrors((p) => {
                      const next = { ...p };
                      delete next['login-pass'];
                      return next;
                    });
                  }
                }}
              />

              {tab === 'registrar' ? (
                <SegmentedNumberInput
                  id="login-otp"
                  mode="otp"
                  label={t('otp2faLabel')}
                  value={otpCode}
                  error={errors['login-otp']}
                  required
                  onChange={(val) => {
                    setOtpCode(val);
                    if (errors['login-otp']) {
                      setErrors((p) => {
                        const next = { ...p };
                        delete next['login-otp'];
                        return next;
                      });
                    }
                  }}
                />
              ) : null}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <Checkbox
                  checked={remember}
                  onCheckedChange={(v) => setRemember(v === true)}
                  label={t('rememberMe')}
                />
                <Link
                  href="/forgot-password"
                  className="text-brand-primary text-sm font-bold underline-offset-4 hover:underline"
                >
                  {t('forgotLink')}
                </Link>
              </div>

              <Button
                type="submit"
                variant="primary"
                className="min-h-[54px] w-full rounded-[12px] text-base"
              >
                <LogIn className="h-4.5 w-4.5" aria-hidden="true" />
                <span>{t('submitBtn')}</span>
              </Button>
            </form>

            <div className="border-border-subtle mt-6 flex flex-wrap items-center justify-between gap-2 border-t pt-4 text-sm">
              <span className="text-text-secondary">{t('createAccountPrompt')}</span>
              <Link
                href="/user/create"
                className="text-brand-primary inline-flex items-center gap-1 font-bold underline-offset-4 hover:underline"
              >
                <span>{t('createAccountLink')}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
