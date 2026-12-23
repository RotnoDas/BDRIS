'use client';

import * as React from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { NextIntlClientProvider, useLocale, useTranslations } from 'next-intl';
import { ArrowRight, Contrast, Globe, HelpCircle, Type } from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Alert, ErrorSummary } from '@/components/ui/alert';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { CivicIllustration } from '@/components/ui/civic-illustration';
import { Combobox } from '@/components/ui/combobox';
import { DatePicker } from '@/components/ui/date-picker';
import { ErrorMessage, FieldSuccessMessage } from '@/components/ui/error-message';
import { FileUpload } from '@/components/ui/file-upload';
import { Input } from '@/components/ui/input';
import {
  Modal,
  ModalClose,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
  ModalTrigger,
} from '@/components/ui/modal';
import { RadioGroup } from '@/components/ui/radio';
import { SegmentedNumberInput } from '@/components/ui/segmented-number-input';
import { Select } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { StatusBadge, type StatusBadgeVariant } from '@/components/ui/status-badge';
import { Stepper, type StepItem } from '@/components/ui/stepper';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Timeline } from '@/components/ui/timeline';
import { useToast } from '@/components/ui/toast';
import { HelpTooltip, PrivacyReassurance, Tooltip } from '@/components/ui/tooltip';
import { usePreferences } from '@/features/accessibility/preferences-provider';
import type { Locale } from '@/i18n/config';
import { cn } from '@/lib/cn';
import { formatDate, formatDigits, formatFeeBDT } from '@/lib/format';
import bnMessages from '@/messages/bn.json';
import enMessages from '@/messages/en.json';

const SampleRegistrationChart = dynamic(
  () => import('./sample-chart').then((m) => m.SampleRegistrationChart),
  {
    ssr: false,
    loading: () => (
      <div className="space-y-3 py-4">
        <Skeleton className="h-56 w-full" />
      </div>
    ),
  },
);

const ALL_STATUS_VARIANTS: readonly StatusBadgeVariant[] = [
  'verified',
  'approved',
  'pending',
  'inReview',
  'escalated',
  'rejected',
  'demo',
  'online',
  'officeAssisted',
];

function ComparisonCardInner({
  headingLabel,
  previewLocale,
  previewContrast,
}: {
  headingLabel: string;
  previewLocale: Locale;
  previewContrast: 'light' | 'high';
}) {
  const t = useTranslations('designSystem.sections.comparison');
  const tCommon = useTranslations('common');

  return (
    <div
      lang={previewLocale}
      data-contrast={previewContrast}
      className="border-border-subtle bg-canvas text-text-primary rounded-[var(--radius-lg)] border p-4"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="text-text-secondary text-xs font-bold tracking-wider uppercase">
          {headingLabel}
        </span>
        <StatusBadge variant="online" />
      </div>

      <Card accentTop>
        <CardHeader>
          <CardTitle>{t('cardTitle')}</CardTitle>
          <CardDescription>{t('cardBody')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="border-brand-tint-border bg-brand-tint flex items-center justify-between rounded-[var(--radius-sm)] border px-3.5 py-2.5 text-sm">
            <span className="text-text-primary font-medium">{t('cardFeeLabel')}</span>
            <span className="text-brand-primary font-bold">
              {formatFeeBDT(0, previewLocale, tCommon('free'))}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm">
              <span>{t('cardCta')}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button variant="outline" size="sm">
              {t('cardSecondary')}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function DesignSystemShowcase() {
  const locale = useLocale() as Locale;
  const t = useTranslations();
  const { toast } = useToast();
  const {
    locale: activeLocale,
    setLocale,
    contrast,
    setContrast,
    textScale,
    setTextScale,
  } = usePreferences();

  const [selectedDivision, setSelectedDivision] = React.useState('dhaka');
  const [selectedDistrict, setSelectedDistrict] = React.useState('dhaka');
  const [selectedDob, setSelectedDob] = React.useState<Date | null>(new Date(2026, 10, 14));
  const [radioValue, setRadioValue] = React.useState('birthplace');
  const [sameAddress, setSameAddress] = React.useState(true);
  const [declared, setDeclared] = React.useState(false);
  const [ubrnValue, setUbrnValue] = React.useState('20012691043201185');
  const [otpValue, setOtpValue] = React.useState('123456');
  const [activeStep, setActiveStep] = React.useState(2);

  const sectionLinks = [
    { id: 'tokens', label: t('designSystem.nav.tokens') },
    { id: 'comparison', label: t('designSystem.nav.comparison') },
    { id: 'buttons', label: t('designSystem.nav.buttons') },
    { id: 'inputs', label: t('designSystem.nav.inputs') },
    { id: 'selection', label: t('designSystem.nav.selection') },
    { id: 'feedback', label: t('designSystem.nav.feedback') },
    { id: 'navigation', label: t('designSystem.nav.navigation') },
    { id: 'data', label: t('designSystem.nav.data') },
  ];

  const colorSwatches = [
    {
      key: 'brandPrimary',
      hex: '#005844',
      bgClass: 'bg-[#005844]',
      ratio: '8.57:1',
    },
    {
      key: 'brandSecondary',
      hex: '#087A60',
      bgClass: 'bg-[#087A60]',
      ratio: '5.16:1',
    },
    {
      key: 'brandDark',
      hex: '#003E30',
      bgClass: 'bg-[#003E30]',
      ratio: '11.82:1',
    },
    {
      key: 'accentRed',
      hex: '#C82035',
      bgClass: 'bg-[#C82035]',
      ratio: '5.75:1',
    },
    {
      key: 'canvas',
      hex: '#F7F9F8',
      bgClass: 'bg-[#F7F9F8] border-b border-[#DDE7E2]',
      ratio: '13.80:1',
    },
    {
      key: 'surface',
      hex: '#FFFFFF',
      bgClass: 'bg-[#FFFFFF] border-b border-[#DDE7E2]',
      ratio: '14.56:1',
    },
    {
      key: 'textPrimary',
      hex: '#172B24',
      bgClass: 'bg-[#172B24]',
      ratio: '14.56:1',
    },
    {
      key: 'textSecondary',
      hex: '#52645C',
      bgClass: 'bg-[#52645C]',
      ratio: '6.29:1',
    },
    {
      key: 'borderSubtle',
      hex: '#DDE7E2',
      bgClass: 'bg-[#DDE7E2]',
      ratio: 'UI Hairline',
    },
    {
      key: 'success',
      hex: '#066C55',
      bgClass: 'bg-[#066C55]',
      ratio: '6.27:1',
    },
    {
      key: 'warning',
      hex: '#9A3B0A',
      bgClass: 'bg-[#9A3B0A]',
      ratio: '6.78:1',
    },
    {
      key: 'error',
      hex: '#B41D30',
      bgClass: 'bg-[#B41D30]',
      ratio: '6.84:1',
    },
    {
      key: 'info',
      hex: '#1A4B8C',
      bgClass: 'bg-[#1A4B8C]',
      ratio: '8.20:1',
    },
  ] as const;

  const divisionOptions = [
    { value: 'dhaka', label: t('designSystem.sections.selection.divisions.dhaka') },
    { value: 'chattogram', label: t('designSystem.sections.selection.divisions.chattogram') },
    { value: 'rajshahi', label: t('designSystem.sections.selection.divisions.rajshahi') },
    { value: 'khulna', label: t('designSystem.sections.selection.divisions.khulna') },
    { value: 'sylhet', label: t('designSystem.sections.selection.divisions.sylhet') },
    { value: 'barishal', label: t('designSystem.sections.selection.divisions.barishal') },
    { value: 'rangpur', label: t('designSystem.sections.selection.divisions.rangpur') },
    { value: 'mymensingh', label: t('designSystem.sections.selection.divisions.mymensingh') },
  ];

  const districtOptions = [
    {
      value: 'dhaka',
      label: t('designSystem.sections.selection.districts.dhaka'),
      keywords: 'dhaka ঢাকা',
    },
    {
      value: 'gazipur',
      label: t('designSystem.sections.selection.districts.gazipur'),
      keywords: 'gazipur গাজীপুর',
    },
    {
      value: 'narayanganj',
      label: t('designSystem.sections.selection.districts.narayanganj'),
      keywords: 'narayanganj নারায়ণগঞ্জ',
    },
    {
      value: 'chattogram',
      label: t('designSystem.sections.selection.districts.chattogram'),
      keywords: 'chattogram chittagong চট্টগ্রাম',
    },
    {
      value: 'coxsbazar',
      label: t('designSystem.sections.selection.districts.coxsbazar'),
      keywords: 'cox bazar কক্সবাজার',
    },
    {
      value: 'sylhet',
      label: t('designSystem.sections.selection.districts.sylhet'),
      keywords: 'sylhet সিলেট',
    },
    {
      value: 'rajshahi',
      label: t('designSystem.sections.selection.districts.rajshahi'),
      keywords: 'rajshahi রাজশাহী',
    },
    {
      value: 'khulna',
      label: t('designSystem.sections.selection.districts.khulna'),
      keywords: 'khulna খুলনা',
    },
    {
      value: 'uk-mission',
      label: t('designSystem.sections.selection.districts.ukMission'),
      keywords: 'london uk embassy high commission লন্ডন যুক্তরাজ্য',
    },
    {
      value: 'uae-mission',
      label: t('designSystem.sections.selection.districts.uaeMission'),
      keywords: 'abu dhabi uae embassy আবুধাবি আরব আমিরাত',
    },
  ];

  const steps: StepItem[] = [
    {
      id: 'office',
      label: t('designSystem.sections.navigation.steps.office'),
      status: activeStep > 0 ? 'completed' : 'current',
    },
    {
      id: 'identity',
      label: t('designSystem.sections.navigation.steps.identity'),
      status: activeStep > 1 ? 'completed' : activeStep === 1 ? 'current' : 'upcoming',
    },
    {
      id: 'birthplace',
      label: t('designSystem.sections.navigation.steps.birthplace'),
      status: activeStep > 2 ? 'completed' : activeStep === 2 ? 'current' : 'upcoming',
    },
    {
      id: 'parents',
      label: t('designSystem.sections.navigation.steps.parents'),
      status: activeStep === 3 ? 'current' : 'error',
    },
    {
      id: 'documents',
      label: t('designSystem.sections.navigation.steps.documents'),
      status: activeStep === 4 ? 'current' : 'upcoming',
    },
    {
      id: 'review',
      label: t('designSystem.sections.navigation.steps.review'),
      status: activeStep === 5 ? 'current' : 'upcoming',
    },
  ];

  const feeRows = [
    {
      id: 'r1',
      service: t('designSystem.sections.data.row1'),
      domestic: formatFeeBDT(0, locale, t('common.free')),
      mission: t('designSystem.sections.data.missionFree'),
      status: 'online' as const,
    },
    {
      id: 'r2',
      service: t('designSystem.sections.data.row2'),
      domestic: formatFeeBDT(25, locale, t('common.free')),
      mission: t('designSystem.sections.data.mission1Usd'),
      status: 'online' as const,
    },
    {
      id: 'r3',
      service: t('designSystem.sections.data.row3'),
      domestic: formatFeeBDT(50, locale, t('common.free')),
      mission: t('designSystem.sections.data.mission1Usd'),
      status: 'online' as const,
    },
    {
      id: 'r4',
      service: t('designSystem.sections.data.row4'),
      domestic: formatFeeBDT(50, locale, t('common.free')),
      mission: t('designSystem.sections.data.mission1Usd'),
      status: 'online' as const,
    },
    {
      id: 'r5',
      service: t('designSystem.sections.data.row5'),
      domestic: formatFeeBDT(100, locale, t('common.free')),
      mission: t('designSystem.sections.data.mission2Usd'),
      status: 'escalated' as const,
    },
    {
      id: 'r6',
      service: t('designSystem.sections.data.row6'),
      domestic: formatFeeBDT(50, locale, t('common.free')),
      mission: t('designSystem.sections.data.mission1Usd'),
      status: 'officeAssisted' as const,
    },
  ];

  const timelineItems = [
    {
      id: 't1',
      title: t('designSystem.sections.data.t1Title'),
      description: t('designSystem.sections.data.t1Desc'),
      timestamp: formatDate(new Date(2026, 11, 14), locale),
      state: 'completed' as const,
    },
    {
      id: 't2',
      title: t('designSystem.sections.data.t2Title'),
      description: t('designSystem.sections.data.t2Desc'),
      timestamp: formatDate(new Date(2026, 11, 15), locale),
      state: 'completed' as const,
    },
    {
      id: 't3',
      title: t('designSystem.sections.data.t3Title'),
      description: t('designSystem.sections.data.t3Desc'),
      timestamp: formatDate(new Date(2026, 11, 17), locale),
      state: 'current' as const,
    },
    {
      id: 't4',
      title: t('designSystem.sections.data.t4Title'),
      description: t('designSystem.sections.data.t4Desc'),
      state: 'pending' as const,
    },
  ];

  return (
    <div className="pb-16">
      {/* Page Header Band */}
      <section className="nakshi-pattern border-border-subtle bg-surface border-b">
        <div className="bdris-container pt-4 pb-10">
          <Breadcrumb
            items={[{ label: t('common.home'), href: '/' }, { label: t('nav.designSystem') }]}
          />

          <div className="mt-2 max-w-3xl space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge variant="demo" />
              <StatusBadge variant="verified" label={t('designSystem.controls.wcagBadge')} />
            </div>
            <h1 className="heading-display text-brand-primary [html[data-contrast=high]_&]:text-white">
              {t('designSystem.pageTitle')}
            </h1>
            <p className="text-text-secondary max-w-[68ch] text-base">
              {t('designSystem.pageLead')}
            </p>
          </div>

          <Alert
            variant="warning"
            title={t('designSystem.demoNoticeTitle')}
            description={t('designSystem.demoNoticeBody')}
            className="mt-6"
          />

          {/* Interactive Global Switcher Card */}
          <Card className="mt-6">
            <CardContent className="p-5">
              <div className="grid gap-4 md:grid-cols-3">
                {/* Language Switch */}
                <div className="space-y-2">
                  <p className="text-text-muted flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase">
                    <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                    {t('designSystem.controls.language')}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant={activeLocale === 'bn' ? 'primary' : 'outline'}
                      onClick={() => setLocale('bn')}
                    >
                      {t('designSystem.controls.banglaDefaultBtn')}
                    </Button>
                    <Button
                      size="sm"
                      variant={activeLocale === 'en' ? 'primary' : 'outline'}
                      onClick={() => setLocale('en')}
                    >
                      {t('designSystem.controls.englishBtn')}
                    </Button>
                  </div>
                </div>

                {/* Theme Switch */}
                <div className="space-y-2">
                  <p className="text-text-muted flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase">
                    <Contrast className="h-3.5 w-3.5" aria-hidden="true" />
                    {t('designSystem.controls.theme')}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant={contrast === 'light' ? 'primary' : 'outline'}
                      onClick={() => setContrast('light')}
                    >
                      {t('designSystem.controls.lightMode')}
                    </Button>
                    <Button
                      size="sm"
                      variant={contrast === 'high' ? 'primary' : 'outline'}
                      onClick={() => setContrast('high')}
                    >
                      {t('designSystem.controls.highContrastMode')}
                    </Button>
                  </div>
                </div>

                {/* Text Scale */}
                <div className="space-y-2">
                  <p className="text-text-muted flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase">
                    <Type className="h-3.5 w-3.5" aria-hidden="true" />
                    {t('designSystem.controls.textSize')}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant={textScale === 'md' ? 'primary' : 'outline'}
                      onClick={() => setTextScale('md')}
                    >
                      {t('utilityBar.textReset')} ({t('designSystem.controls.scale100')})
                    </Button>
                    <Button
                      size="sm"
                      variant={textScale === 'lg' ? 'primary' : 'outline'}
                      onClick={() => setTextScale('lg')}
                    >
                      {t('designSystem.controls.scale112')}
                    </Button>
                    <Button
                      size="sm"
                      variant={textScale === 'xl' ? 'primary' : 'outline'}
                      onClick={() => setTextScale('xl')}
                    >
                      {t('designSystem.controls.scale125')}
                    </Button>
                  </div>
                </div>
              </div>

              {/* Section Jump Bar */}
              <div className="border-border-subtle mt-5 border-t pt-4">
                <p className="text-text-muted mb-2 text-xs font-bold tracking-wider uppercase">
                  {t('designSystem.controls.jumpTo')}
                </p>
                <div className="flex flex-wrap gap-2">
                  {sectionLinks.map((sec) => (
                    <a
                      key={sec.id}
                      href={`#${sec.id}`}
                      className="border-border-subtle bg-canvas text-text-primary hover:border-brand-primary hover:bg-brand-tint inline-flex min-h-[38px] items-center rounded-full border px-3.5 py-1.5 text-sm font-medium"
                    >
                      {sec.label}
                    </a>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <div className="bdris-container mt-10 space-y-14">
        {/* 1. TOKENS, BRAND & TYPOGRAPHY */}
        <section id="tokens" className="scroll-mt-36 space-y-6">
          <div className="space-y-1">
            <h2 className="heading-section text-text-primary">
              {t('designSystem.sections.tokens.title')}
            </h2>
            <p className="text-text-secondary max-w-[70ch]">
              {t('designSystem.sections.tokens.desc')}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {colorSwatches.map((swatch) => (
              <div
                key={swatch.key}
                className="border-border-subtle bg-surface overflow-hidden rounded-[var(--radius-md)] border shadow-[var(--shadow-xs)]"
              >
                <div className={cn('h-16 w-full', swatch.bgClass)} />
                <div className="space-y-1 p-3">
                  <p className="text-text-primary text-sm font-semibold">
                    {t(`designSystem.sections.tokens.swatches.${swatch.key}`)}
                  </p>
                  <div className="text-text-secondary flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-semibold">{swatch.hex}</span>
                    <span className="tabular-nums">{formatDigits(swatch.ratio, locale)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Official Brand Identity & Jamdani Patterns */}
            <Card>
              <CardHeader>
                <CardTitle>{t('designSystem.sections.tokens.brandTitle')}</CardTitle>
                <CardDescription>{t('footer.aboutBody')}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="nakshi-pattern border-border-subtle bg-canvas flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border p-4">
                  <div className="flex items-center gap-3">
                    <span className="border-border-subtle flex h-16 w-16 shrink-0 items-center justify-center rounded-full border bg-white p-0.5 shadow-[var(--shadow-xs)]">
                      <Image
                        src="/brand/bdris-logo.png"
                        alt={t('header.emblemAlt')}
                        width={64}
                        height={64}
                        className="h-full w-full object-contain"
                      />
                    </span>
                    <div>
                      <p className="text-brand-primary font-serif text-base font-bold [html[data-contrast=high]_&]:text-white">
                        {t('header.brandTitle')}
                      </p>
                      <p className="text-text-secondary text-xs">
                        {t('designSystem.sections.tokens.identityLightLabel')}
                      </p>
                    </div>
                  </div>
                  <code className="text-text-secondary font-mono text-xs">
                    public/brand/bdris-logo.png
                  </code>
                </div>

                <div className="nakshi-pattern-dark border-border-subtle flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border bg-[#003E30] p-4">
                  <div className="inline-flex items-center gap-3 rounded-[var(--radius-sm)] bg-white px-3 py-2">
                    <Image
                      src="/brand/bdris-logo.png"
                      alt={t('header.logoAlt')}
                      width={40}
                      height={40}
                      className="h-10 w-10 object-contain"
                    />
                    <div className="leading-tight">
                      <span className="block font-serif text-sm font-bold tracking-wide text-[#005844]">
                        BDRIS
                      </span>
                      <span className="block text-[11px] font-semibold text-[#52645C]">
                        {t('header.brandTitle')}
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-medium text-white/90">
                    {t('designSystem.sections.tokens.identityDarkLabel')}
                  </span>
                </div>

                <div className="border-border-subtle border-t pt-4">
                  <p className="text-text-secondary mb-3 text-xs font-bold tracking-wider uppercase">
                    {t('designSystem.sections.tokens.illustrationTitle')}
                  </p>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {(['how-apply', 'how-otp', 'how-office', 'how-collect'] as const).map(
                      (illus) => (
                        <div
                          key={illus}
                          className="border-border-subtle bg-canvas flex items-center justify-center rounded-[var(--radius-sm)] border p-2.5"
                        >
                          <CivicIllustration name={illus} className="h-16 w-auto" />
                        </div>
                      ),
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Typography Scale + Bengali Vowel Clearance */}
            <Card>
              <CardHeader>
                <CardTitle>{t('designSystem.sections.tokens.typeTitle')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3.5">
                <p className="heading-hero text-brand-primary [html[data-contrast=high]_&]:text-white">
                  {t('designSystem.sections.tokens.sampleHero')}
                </p>
                <p className="heading-section text-text-primary">
                  {t('designSystem.sections.tokens.sampleSection')}
                </p>
                <p className="heading-card text-text-primary">
                  {t('designSystem.sections.tokens.sampleCardTitle')}
                </p>
                <p className="text-text-secondary max-w-[65ch]">
                  {t('designSystem.sections.tokens.sampleBody')}
                </p>
                <div className="border-brand-tint-border bg-brand-tint/60 rounded-[var(--radius-sm)] border p-3.5">
                  <p className="text-brand-primary mb-1 text-xs font-bold tracking-wider uppercase">
                    {t('designSystem.sections.tokens.vowelSampleTitle')}
                  </p>
                  <p lang="bn" className="text-text-primary text-base font-medium">
                    {t('designSystem.sections.tokens.vowelSampleText')}
                  </p>
                </div>
                <p className="bg-surface-subtle text-text-primary rounded-[var(--radius-sm)] px-3 py-2 font-mono text-sm tabular-nums">
                  {t('designSystem.sections.tokens.sampleMono')}
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* 2. SIDE-BY-SIDE BILINGUAL & THEME MATRIX */}
        <section id="comparison" className="scroll-mt-36 space-y-6">
          <div className="space-y-1">
            <h2 className="heading-section text-text-primary">
              {t('designSystem.sections.comparison.title')}
            </h2>
            <p className="text-text-secondary max-w-[70ch]">
              {t('designSystem.sections.comparison.desc')}
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <NextIntlClientProvider locale="bn" messages={bnMessages} timeZone="Asia/Dhaka">
              <ComparisonCardInner
                headingLabel={t('designSystem.sections.comparison.lightBn')}
                previewLocale="bn"
                previewContrast="light"
              />
            </NextIntlClientProvider>

            <NextIntlClientProvider locale="bn" messages={bnMessages} timeZone="Asia/Dhaka">
              <ComparisonCardInner
                headingLabel={t('designSystem.sections.comparison.highContrastBn')}
                previewLocale="bn"
                previewContrast="high"
              />
            </NextIntlClientProvider>

            <NextIntlClientProvider locale="en" messages={enMessages} timeZone="Asia/Dhaka">
              <ComparisonCardInner
                headingLabel={t('designSystem.sections.comparison.lightEn')}
                previewLocale="en"
                previewContrast="light"
              />
            </NextIntlClientProvider>

            <NextIntlClientProvider locale="en" messages={enMessages} timeZone="Asia/Dhaka">
              <ComparisonCardInner
                headingLabel={t('designSystem.sections.comparison.highContrastEn')}
                previewLocale="en"
                previewContrast="high"
              />
            </NextIntlClientProvider>
          </div>
        </section>

        {/* 3. BUTTONS & STATUS CHIPS */}
        <section id="buttons" className="scroll-mt-36 space-y-6">
          <div className="space-y-1">
            <h2 className="heading-section text-text-primary">
              {t('designSystem.sections.buttons.title')}
            </h2>
            <p className="text-text-secondary max-w-[70ch]">
              {t('designSystem.sections.buttons.desc')}
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>{t('designSystem.sections.buttons.variantsTitle')}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap items-center gap-3">
              <Button variant="primary">{t('designSystem.sections.buttons.primary')}</Button>
              <Button variant="secondary">{t('designSystem.sections.buttons.secondary')}</Button>
              <Button variant="success">{t('designSystem.sections.buttons.success')}</Button>
              <Button variant="outline">{t('designSystem.sections.buttons.outline')}</Button>
              <Button variant="ghost">{t('designSystem.sections.buttons.ghost')}</Button>
              <Button variant="destructive">
                {t('designSystem.sections.buttons.destructive')}
              </Button>
              <Button variant="link">{t('designSystem.sections.buttons.link')}</Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t('designSystem.sections.buttons.statesTitle')}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap items-center gap-4">
              <Button variant="primary">{t('designSystem.sections.buttons.stateDefault')}</Button>
              <Button
                variant="primary"
                className="bg-brand-dark [[data-contrast=high]_&]:bg-white [[data-contrast=high]_&]:text-[#0B0F14]"
              >
                {t('designSystem.sections.buttons.stateHover')}
              </Button>
              <Button
                variant="primary"
                className="shadow-[0_0_0_5px_var(--color-focus-halo)] outline outline-3 outline-offset-2 outline-[var(--color-focus-ring)]"
              >
                {t('designSystem.sections.buttons.stateFocus')}
              </Button>
              <Button variant="primary" disabled>
                {t('designSystem.sections.buttons.stateDisabled')}
              </Button>
              <Button variant="primary" loading>
                {t('designSystem.sections.buttons.stateLoading')}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t('designSystem.sections.buttons.chipsTitle')}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap items-center gap-2.5">
              {ALL_STATUS_VARIANTS.map((variant) => (
                <StatusBadge key={variant} variant={variant} />
              ))}
            </CardContent>
          </Card>
        </section>

        {/* 4. INPUTS, TEXTAREA & SEGMENTED NUMBERS */}
        <section id="inputs" className="scroll-mt-36 space-y-6">
          <div className="space-y-1">
            <h2 className="heading-section text-text-primary">
              {t('designSystem.sections.inputs.title')}
            </h2>
            <p className="text-text-secondary max-w-[70ch]">
              {t('designSystem.sections.inputs.desc')}
            </p>
          </div>

          <Card>
            <CardContent className="grid gap-6 p-6 md:grid-cols-2">
              <Input
                label={t('designSystem.sections.inputs.nameLabel')}
                placeholder={t('designSystem.sections.inputs.namePlaceholder')}
                hint={t('designSystem.sections.inputs.nameHint')}
                required
              />

              <Input
                label={t('designSystem.sections.inputs.focusLabel')}
                defaultValue={t('designSystem.sections.inputs.focusValue')}
                className="shadow-[0_0_0_5px_var(--color-focus-halo)] outline outline-3 outline-offset-2 outline-[var(--color-focus-ring)]"
              />

              <Input
                id="demo-mobile-error"
                label={t('designSystem.sections.inputs.errorLabel')}
                defaultValue={t('designSystem.sections.inputs.errorValue')}
                error={t('designSystem.sections.inputs.errorMessage')}
                required
              />

              <Input
                label={t('designSystem.sections.inputs.disabledLabel')}
                defaultValue={t('designSystem.sections.inputs.disabledValue')}
                disabled
              />

              <Input
                label={t('designSystem.sections.inputs.successLabel')}
                defaultValue={t('designSystem.sections.inputs.successValue')}
                success={t('designSystem.sections.inputs.successMessage')}
                className="font-mono tabular-nums"
              />

              <Input
                label={t('designSystem.sections.inputs.loadingLabel')}
                defaultValue={t('designSystem.sections.inputs.loadingValue')}
                loading
              />

              <Textarea
                label={t('designSystem.sections.inputs.textareaLabel')}
                placeholder={t('designSystem.sections.inputs.textareaPlaceholder')}
                hint={t('designSystem.sections.inputs.textareaHint')}
                maxLength={200}
                showCount
              />

              <Textarea
                label={t('designSystem.sections.inputs.textareaErrorLabel')}
                error={t('designSystem.sections.inputs.textareaErrorMsg')}
                required
              />

              <SegmentedNumberInput
                mode="ubrn"
                label={t('designSystem.sections.inputs.ubrnLabel')}
                hint={t('designSystem.sections.inputs.ubrnHint')}
                value={ubrnValue}
                onChange={setUbrnValue}
                required
              />

              <div className="space-y-5">
                <SegmentedNumberInput
                  mode="otp"
                  label={t('designSystem.sections.inputs.otpLabel')}
                  value={otpValue}
                  onChange={setOtpValue}
                  required
                />
                <SegmentedNumberInput
                  mode="otp"
                  label={t('designSystem.sections.inputs.otpErrorLabel')}
                  defaultValue="998"
                  error={t('designSystem.sections.inputs.otpErrorMsg')}
                />
              </div>
            </CardContent>
          </Card>
        </section>

        {/* 5. SELECTION, COMBOBOX, DATEPICKER, CHECKBOX, RADIO & FILEUPLOAD */}
        <section id="selection" className="scroll-mt-36 space-y-6">
          <div className="space-y-1">
            <h2 className="heading-section text-text-primary">
              {t('designSystem.sections.selection.title')}
            </h2>
            <p className="text-text-secondary max-w-[70ch]">
              {t('designSystem.sections.selection.desc')}
            </p>
          </div>

          <Card>
            <CardContent className="space-y-8 p-6">
              <div className="grid gap-6 md:grid-cols-2">
                <Select
                  label={t('designSystem.sections.selection.divisionLabel')}
                  hint={t('designSystem.sections.selection.divisionHint')}
                  options={divisionOptions}
                  value={selectedDivision}
                  onValueChange={setSelectedDivision}
                  required
                />

                <Select
                  label={t('designSystem.sections.selection.divisionErrorLabel')}
                  options={divisionOptions}
                  error={t('designSystem.sections.selection.divisionErrorMsg')}
                  required
                />

                <Combobox
                  label={t('designSystem.sections.selection.districtLabel')}
                  hint={t('designSystem.sections.selection.districtHint')}
                  options={districtOptions}
                  value={selectedDistrict}
                  onValueChange={setSelectedDistrict}
                  required
                />

                <DatePicker
                  label={t('designSystem.sections.selection.dobLabel')}
                  value={selectedDob}
                  onChange={setSelectedDob}
                  required
                />

                <DatePicker
                  id="demo-death-date-error"
                  label={t('designSystem.sections.selection.dobErrorLabel')}
                  error={t('designSystem.sections.selection.dobErrorMsg')}
                  required
                />

                <DatePicker
                  label={t('designSystem.sections.selection.dobDisabledLabel')}
                  value={new Date(2026, 11, 18)}
                  disabled
                />
              </div>

              <RadioGroup
                variant="cards"
                legend={t('designSystem.sections.selection.radioTitle')}
                value={radioValue}
                onValueChange={setRadioValue}
                required
                options={[
                  {
                    value: 'birthplace',
                    label: t('designSystem.sections.selection.radioBirthplace'),
                    description: t('designSystem.sections.selection.radioBirthplaceDesc'),
                  },
                  {
                    value: 'permanent',
                    label: t('designSystem.sections.selection.radioPermanent'),
                    description: t('designSystem.sections.selection.radioPermanentDesc'),
                  },
                  {
                    value: 'mission',
                    label: t('designSystem.sections.selection.radioMission'),
                    description: t('designSystem.sections.selection.radioMissionDesc'),
                  },
                  {
                    value: 'disabled-office',
                    label: t('designSystem.sections.selection.radioDisabled'),
                    disabled: true,
                  },
                ]}
              />

              <div className="border-border-subtle space-y-3 border-t pt-6">
                <h3 className="text-text-primary text-base font-semibold">
                  {t('designSystem.sections.selection.checkboxTitle')}
                </h3>
                <Checkbox
                  checked={sameAddress}
                  onCheckedChange={(v) => setSameAddress(v === true)}
                  label={t('designSystem.sections.selection.checkboxSameAddr')}
                  description={t('designSystem.sections.selection.checkboxSameAddrDesc')}
                />
                <Checkbox
                  checked={declared}
                  onCheckedChange={(v) => setDeclared(v === true)}
                  label={t('designSystem.sections.selection.checkboxDeclare')}
                  error={!declared ? t('designSystem.sections.selection.checkboxError') : undefined}
                />
                <Checkbox
                  checked
                  disabled
                  label={t('designSystem.sections.selection.checkboxDisabled')}
                />
              </div>

              <div className="border-border-subtle border-t pt-6">
                <FileUpload
                  label={t('designSystem.sections.selection.uploadTitle')}
                  hint={t('designSystem.sections.selection.uploadHint')}
                  initialFiles={[
                    {
                      id: 'demo-epi-1',
                      name: 'demo-epi-vaccination-card.pdf',
                      sizeBytes: 428_000,
                      type: 'PDF',
                    },
                  ]}
                />
              </div>
            </CardContent>
          </Card>
        </section>

        {/* 6. ALERTS, DIALOG, TOAST, CARD & SKELETON */}
        <section id="feedback" className="scroll-mt-36 space-y-6">
          <div className="space-y-1">
            <h2 className="heading-section text-text-primary">
              {t('designSystem.sections.feedback.title')}
            </h2>
            <p className="text-text-secondary max-w-[70ch]">
              {t('designSystem.sections.feedback.desc')}
            </p>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Alert
              variant="info"
              title={t('designSystem.sections.feedback.infoTitle')}
              description={t('designSystem.sections.feedback.infoBody')}
            />
            <Alert
              variant="success"
              title={t('designSystem.sections.feedback.successTitle')}
              description={t('designSystem.sections.feedback.successBody')}
            />
            <Alert
              variant="warning"
              title={t('designSystem.sections.feedback.warningTitle')}
              description={t('designSystem.sections.feedback.warningBody')}
            />
            <Alert
              variant="error"
              title={t('designSystem.sections.feedback.errorTitle')}
              description={t('designSystem.sections.feedback.errorBody')}
            />
          </div>

          <ErrorSummary
            items={[
              {
                fieldId: 'demo-mobile-error',
                message: t('designSystem.sections.feedback.errorSummaryItem1'),
              },
              {
                fieldId: 'demo-death-date-error',
                message: t('designSystem.sections.feedback.errorSummaryItem2'),
              },
            ]}
          />

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Modal & Toast Demo */}
            <Card>
              <CardHeader>
                <CardTitle>{t('designSystem.sections.feedback.dialogToastCardTitle')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Modal>
                  <ModalTrigger asChild>
                    <Button variant="primary">
                      {t('designSystem.sections.feedback.dialogTrigger')}
                    </Button>
                  </ModalTrigger>
                  <ModalContent>
                    <ModalHeader>
                      <ModalTitle>{t('designSystem.sections.feedback.dialogTitle')}</ModalTitle>
                      <ModalDescription>
                        {t('designSystem.sections.feedback.dialogDesc')}
                      </ModalDescription>
                    </ModalHeader>
                    <p className="text-text-primary mt-4 text-sm">
                      {t('designSystem.sections.feedback.dialogBody')}
                    </p>
                    <ModalFooter>
                      <ModalClose asChild>
                        <Button variant="outline">{t('common.cancel')}</Button>
                      </ModalClose>
                      <ModalClose asChild>
                        <Button
                          variant="primary"
                          onClick={() =>
                            toast({
                              variant: 'success',
                              title: t('designSystem.sections.feedback.successTitle'),
                              description: t('designSystem.sections.feedback.toastSuccessMsg'),
                            })
                          }
                        >
                          {t('common.confirm')}
                        </Button>
                      </ModalClose>
                    </ModalFooter>
                  </ModalContent>
                </Modal>

                <div className="border-border-subtle flex flex-wrap gap-2.5 border-t pt-4">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      toast({
                        variant: 'success',
                        title: t('status.approved'),
                        description: t('designSystem.sections.feedback.toastSuccessMsg'),
                      })
                    }
                  >
                    {t('designSystem.sections.feedback.toastSuccessBtn')}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      toast({
                        variant: 'warning',
                        title: t('status.pending'),
                        description: t('designSystem.sections.feedback.toastWarningMsg'),
                      })
                    }
                  >
                    {t('designSystem.sections.feedback.toastWarningBtn')}
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() =>
                      toast({
                        variant: 'error',
                        title: t('designSystem.sections.feedback.errorTitle'),
                        description: t('designSystem.sections.feedback.toastErrorMsg'),
                      })
                    }
                  >
                    {t('designSystem.sections.feedback.toastErrorBtn')}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Tooltip, HelpTooltip & ErrorMessage */}
            <Card>
              <CardHeader>
                <CardTitle>{t('designSystem.sections.feedback.tooltipErrorCardTitle')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <Tooltip content={t('designSystem.sections.feedback.tooltipContent')}>
                    <Button variant="outline" size="sm">
                      <HelpCircle className="h-4 w-4" aria-hidden="true" />
                      <span>{t('designSystem.sections.feedback.tooltipTriggerLabel')}</span>
                    </Button>
                  </Tooltip>
                  <HelpTooltip
                    label={t('designSystem.sections.feedback.helpTooltipAria')}
                    content={t('designSystem.sections.feedback.helpTooltipContent')}
                  />
                </div>

                <div className="border-border-subtle space-y-2.5 border-t pt-4">
                  <ErrorMessage message={t('designSystem.sections.feedback.standaloneErrorSample')} />
                  <FieldSuccessMessage
                    message={t('designSystem.sections.feedback.standaloneSuccessSample')}
                  />
                </div>

                <PrivacyReassurance
                  title={t('designSystem.sections.feedback.privacyTitle')}
                  body={t('designSystem.sections.feedback.privacyBody')}
                />
              </CardContent>
            </Card>

            {/* Skeleton Placeholder */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>{t('designSystem.sections.feedback.skeletonTitle')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <Skeleton variant="circle" className="h-12 w-12 shrink-0" />
                  <div className="flex-1 space-y-2">
                    <Skeleton variant="text" className="w-2/3" />
                    <Skeleton variant="text" className="w-1/2" />
                  </div>
                </div>
                <Skeleton className="h-20 w-full" />
                <div className="flex gap-3">
                  <Skeleton className="h-10 w-32" />
                  <Skeleton className="h-10 w-24" />
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* 7. STEPPER, TABS, ACCORDION & BREADCRUMB */}
        <section id="navigation" className="scroll-mt-36 space-y-6">
          <div className="space-y-1">
            <h2 className="heading-section text-text-primary">
              {t('designSystem.sections.navigation.title')}
            </h2>
            <p className="text-text-secondary max-w-[70ch]">
              {t('designSystem.sections.navigation.desc')}
            </p>
          </div>

          <Card>
            <CardContent className="space-y-6 p-6">
              <Stepper steps={steps} onStepClick={setActiveStep} />

              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={activeStep === 0}
                  onClick={() => setActiveStep((s) => Math.max(0, s - 1))}
                >
                  {t('common.previous')}
                </Button>
                <Button
                  size="sm"
                  variant="primary"
                  disabled={activeStep === steps.length - 1}
                  onClick={() => setActiveStep((s) => Math.min(steps.length - 1, s + 1))}
                >
                  {t('common.continue')}
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardContent className="p-6">
                <Tabs defaultValue="birth">
                  <TabsList>
                    <TabsTrigger value="birth">
                      {t('designSystem.sections.navigation.tabBirth')}
                    </TabsTrigger>
                    <TabsTrigger value="death">
                      {t('designSystem.sections.navigation.tabDeath')}
                    </TabsTrigger>
                    <TabsTrigger value="status">
                      {t('designSystem.sections.navigation.tabStatus')}
                    </TabsTrigger>
                  </TabsList>
                  <TabsContent value="birth">
                    <p className="text-text-secondary">
                      {t('designSystem.sections.navigation.tabBirthContent')}
                    </p>
                  </TabsContent>
                  <TabsContent value="death">
                    <p className="text-text-secondary">
                      {t('designSystem.sections.navigation.tabDeathContent')}
                    </p>
                  </TabsContent>
                  <TabsContent value="status">
                    <p className="text-text-secondary">
                      {t('designSystem.sections.navigation.tabStatusContent')}
                    </p>
                  </TabsContent>
                </Tabs>
              </CardContent>
              <CardFooter>
                <Breadcrumb
                  className="py-0"
                  ariaLabel={t('components.breadcrumb.exampleAriaLabel')}
                  items={[
                    { label: t('common.home'), href: '/' },
                    { label: t('nav.services'), href: '/services' },
                    { label: t('megaMenu.birth.apply.title') },
                  ]}
                />
              </CardFooter>
            </Card>

            <Card>
              <CardContent className="p-6">
                <Accordion type="single" collapsible defaultValue="faq-1">
                  <AccordionItem value="faq-1">
                    <AccordionTrigger>
                      {t('designSystem.sections.navigation.faq1Q')}
                    </AccordionTrigger>
                    <AccordionContent>
                      {t('designSystem.sections.navigation.faq1A')}
                    </AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="faq-2">
                    <AccordionTrigger>
                      {t('designSystem.sections.navigation.faq2Q')}
                    </AccordionTrigger>
                    <AccordionContent>
                      {t('designSystem.sections.navigation.faq2A')}
                    </AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="faq-3">
                    <AccordionTrigger>
                      {t('designSystem.sections.navigation.faq3Q')}
                    </AccordionTrigger>
                    <AccordionContent>
                      {t('designSystem.sections.navigation.faq3A')}
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* 8. TABLE, TIMELINE & RECHARTS SAMPLE */}
        <section id="data" className="scroll-mt-36 space-y-6">
          <div className="space-y-1">
            <h2 className="heading-section text-text-primary">
              {t('designSystem.sections.data.title')}
            </h2>
            <p className="text-text-secondary max-w-[70ch]">
              {t('designSystem.sections.data.desc')}
            </p>
          </div>

          <Table caption={t('designSystem.sections.data.tableCaption')}>
            <TableHeader>
              <TableRow>
                <TableHead>{t('designSystem.sections.data.colService')}</TableHead>
                <TableHead>{t('designSystem.sections.data.colDomestic')}</TableHead>
                <TableHead>{t('designSystem.sections.data.colMission')}</TableHead>
                <TableHead>{t('designSystem.sections.data.colStatus')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {feeRows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="font-medium">{row.service}</TableCell>
                  <TableCell className="font-semibold">{row.domestic}</TableCell>
                  <TableCell>{row.mission}</TableCell>
                  <TableCell>
                    <StatusBadge variant={row.status} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>{t('designSystem.sections.data.timelineTitle')}</CardTitle>
              </CardHeader>
              <CardContent>
                <Timeline items={timelineItems} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle>{t('designSystem.sections.data.chartTitle')}</CardTitle>
                  <StatusBadge variant="demo" />
                </div>
                <CardDescription>{t('designSystem.sections.data.chartSubtitle')}</CardDescription>
              </CardHeader>
              <CardContent>
                <SampleRegistrationChart />
              </CardContent>
            </Card>
          </div>
        </section>
      </div>
    </div>
  );
}
