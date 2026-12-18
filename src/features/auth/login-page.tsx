'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, LogIn, ShieldCheck, Sparkles, UserCheck } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Alert, ErrorSummary, type ErrorSummaryItem } from '@/components/ui/alert';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { SegmentedNumberInput } from '@/components/ui/segmented-number-input';
import { StatusChip } from '@/components/ui/status-chip';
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
    signInDemoUser(tab === 'registrar' ? DEFAULT_DEMO_REGISTRAR : DEFAULT_DEMO_CITIZEN);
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

      <div className="bdris-container mt-8 max-w-2xl space-y-6">
        <Alert
          variant="info"
          title={t('returnHomeNotice')}
          description={
            <div className="mt-2">
              <Button asChild size="sm" variant="outline">
                <Link href="/">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>{t('returnHomeLink')}</span>
                </Link>
              </Button>
            </div>
          }
        />

        {errorItems.length > 0 ? <ErrorSummary items={errorItems} /> : null}

        <Card accentTop>
          <CardHeader>
            <CardTitle as="h2">{t('pageTitle')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <Tabs
              value={tab}
              onValueChange={(v) => {
                setTab(v as 'citizen' | 'registrar');
                setErrors({});
              }}
            >
              <TabsList className="w-full">
                <TabsTrigger value="citizen" className="flex-1">
                  <UserCheck className="mr-1.5 h-4 w-4" aria-hidden="true" />
                  {t('tabCitizen')}
                </TabsTrigger>
                <TabsTrigger value="registrar" className="flex-1">
                  <ShieldCheck className="mr-1.5 h-4 w-4" aria-hidden="true" />
                  {t('tabRegistrar')}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="citizen" className="pt-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-text-secondary text-sm">{t('citizenDesc')}</p>
                  <Button size="sm" variant="secondary" onClick={() => fillDemo('citizen')}>
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    <span>{t('fillDemoCitizenBtn')}</span>
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="registrar" className="pt-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-text-secondary text-sm">{t('registrarDesc')}</p>
                  <Button size="sm" variant="secondary" onClick={() => fillDemo('registrar')}>
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    <span>{t('fillDemoRegistrarBtn')}</span>
                  </Button>
                </div>
              </TabsContent>
            </Tabs>

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <Input
                id="login-id"
                label={t('mobileOrUserLabel')}
                placeholder={tab === 'citizen' ? t('mobilePh') : t('staffUserPh')}
                value={tab === 'citizen' ? formatDigits(identifier, locale) : identifier}
                error={errors['login-id']}
                required
                onChange={(e) => {
                  const raw = e.target.value;
                  setIdentifier(tab === 'citizen' ? normalizeAsciiDigits(raw) : raw);
                }}
              />

              <Input
                id="login-pass"
                type="password"
                label={t('passwordLabel')}
                placeholder={t('passwordPh')}
                value={password}
                error={errors['login-pass']}
                required
                onChange={(e) => setPassword(e.target.value)}
              />

              {tab === 'registrar' ? (
                <SegmentedNumberInput
                  id="login-otp"
                  mode="otp"
                  label={t('otp2faLabel')}
                  value={otpCode}
                  error={errors['login-otp']}
                  required
                  onChange={setOtpCode}
                />
              ) : null}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <Checkbox
                  checked={remember}
                  onCheckedChange={(v) => setRemember(v === true)}
                  label={t('rememberMe')}
                />
                <Link
                  href="/forgot-password"
                  className="text-brand-primary text-sm font-semibold hover:underline"
                >
                  {t('forgotLink')}
                </Link>
              </div>

              <Button type="submit" variant="primary" className="w-full sm:w-auto">
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>{t('submitBtn')}</span>
              </Button>
            </form>

            <div className="border-border-subtle flex flex-wrap items-center justify-between gap-2 border-t pt-4 text-sm">
              <span className="text-text-secondary">{t('createAccountPrompt')}</span>
              <Link
                href="/user/create"
                className="text-brand-primary font-semibold hover:underline"
              >
                {t('createAccountLink')}
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
