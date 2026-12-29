'use client';

import * as React from 'react';
import { BarChart3, Building2, Globe2, Landmark, Table as TableIcon } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Alert } from '@/components/ui/alert';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { StatusChip } from '@/components/ui/status-chip';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { usePreferences } from '@/features/accessibility/preferences-provider';
import type { Locale } from '@/i18n/config';
import { formatDigits, formatNumber } from '@/lib/format';

const YEARLY_DATA = [
  { year: '2021', births: 28.4, deaths: 4.9 },
  { year: '2022', births: 31.2, deaths: 5.4 },
  { year: '2023', births: 34.8, deaths: 6.1 },
  { year: '2024', births: 36.5, deaths: 6.8 },
  { year: '2025', births: 39.1, deaths: 7.2 },
  { year: '2026', births: 41.6, deaths: 7.6 },
];

const DIVISION_DATA = [
  { key: 'dhaka', bn: 'ঢাকা', en: 'Dhaka', births: 11.4, deaths: 2.1 },
  { key: 'chattogram', bn: 'চট্টগ্রাম', en: 'Chattogram', births: 8.9, deaths: 1.6 },
  { key: 'rajshahi', bn: 'রাজশাহী', en: 'Rajshahi', births: 5.3, deaths: 1.0 },
  { key: 'khulna', bn: 'খুলনা', en: 'Khulna', births: 4.7, deaths: 0.9 },
  { key: 'rangpur', bn: 'রংপুর', en: 'Rangpur', births: 4.5, deaths: 0.8 },
  { key: 'mymensingh', bn: 'ময়মনসিংহ', en: 'Mymensingh', births: 3.1, deaths: 0.5 },
  { key: 'sylhet', bn: 'সিলেট', en: 'Sylhet', births: 2.6, deaths: 0.4 },
  { key: 'barishal', bn: 'বরিশাল', en: 'Barishal', births: 2.2, deaths: 0.4 },
];

export function RegistrationInfoView() {
  const locale = useLocale() as Locale;
  const t = useTranslations('statsPage');
  const tCommon = useTranslations('common');
  const tNav = useTranslations('nav');
  const { contrast } = usePreferences();

  const [showTable, setShowTable] = React.useState(false);

  const isHighContrast = contrast === 'high';
  const birthFill = isHighContrast ? '#7CFFB2' : '#005844';
  const deathFill = isHighContrast ? '#93C5FD' : '#B8892B';
  const axisColor = isHighContrast ? '#FFFFFF' : '#435E54';
  const gridColor = isHighContrast ? '#374151' : '#DDE7E2';
  const tooltipStyle = {
    backgroundColor: isHighContrast ? '#101916' : '#FFFFFF',
    borderColor: isHighContrast ? '#FFFFFF' : '#C6DBD3',
    borderRadius: '10px',
    color: isHighContrast ? '#FFFFFF' : '#172B24',
  };

  const yearlyLocalized = YEARLY_DATA.map((d) => ({
    label: formatDigits(d.year, locale),
    births: d.births,
    deaths: d.deaths,
  }));

  const bracketData = [
    { label: t('brackets.b0_45'), share: 48 },
    { label: t('brackets.b46_5y'), share: 27 },
    { label: t('brackets.b5plus'), share: 19 },
    { label: t('brackets.abroad'), share: 6 },
  ];

  const divisionLocalized = DIVISION_DATA.map((d) => ({
    label: locale === 'bn' ? d.bn : d.en,
    births: d.births,
    deaths: d.deaths,
  }));

  return (
    <div className="pb-16">
      {/* Breadcrumb Bar */}
      <div className="no-print border-border-subtle bg-surface border-b">
        <div className="bdris-container">
          <Breadcrumb
            items={[
              { label: tCommon('home'), href: '/' },
              { label: tNav('laws'), href: '/laws' },
              { label: t('pageTitle') },
            ]}
          />
        </div>
      </div>

      {/* Sovereign Deep-Emerald Analytics Hero */}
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
            <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-[#E5C77B]/45 bg-white/10 px-3.5 py-1.5 text-xs font-bold text-[#F3DFA2] lg:self-end">
              <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('structureTitle')}</span>
            </span>
          </div>
        </div>
      </section>

      {/* Overlapping National Registry Structure + Sample Analytics Workspace */}
      <div className="bdris-container relative z-10 -mt-9 space-y-7">
        {/* 01. Overlapping Three-Tier National Registry Cards */}
        <section aria-labelledby="structure-heading">
          <h2 id="structure-heading" className="sr-only">
            {t('structureTitle')}
          </h2>
          <div className="grid gap-4 md:grid-cols-3 lg:gap-5">
            {[
              { icon: Landmark, title: t('office1Title'), desc: t('office1Desc') },
              { icon: Building2, title: t('office2Title'), desc: t('office2Desc') },
              { icon: Globe2, title: t('office3Title'), desc: t('office3Desc') },
            ].map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="border-brand-tint-border/90 bg-surface relative overflow-hidden rounded-[18px] border p-5 shadow-[0_12px_34px_-10px_rgba(0,63,50,0.14)] [html[data-contrast=high]_&]:border-white"
              >
                <div
                  aria-hidden="true"
                  className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-[#005844] via-[#087A60] to-[#B8892B]"
                />
                <div className="space-y-3 pt-1">
                  <span className="bg-brand-tint text-brand-primary flex h-11 w-11 items-center justify-center rounded-[11px]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="text-text-primary font-serif text-lg font-bold">{title}</h3>
                  <p className="text-text-secondary text-sm leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <Alert variant="warning" title={t('demoBannerTitle')} description={t('demoBannerBody')} />

        {/* 02. Two-Column Sample Data Charts */}
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="border-brand-tint-border/90 bg-surface overflow-hidden rounded-[18px] border shadow-[0_12px_34px_-10px_rgba(0,63,50,0.12)] [html[data-contrast=high]_&]:border-white">
            <div className="nakshi-pattern border-border-subtle bg-[#EFF7F3] flex items-start justify-between gap-2 border-b px-5 py-4 [html[data-contrast=high]_&]:bg-[#101916]">
              <div className="min-w-0">
                <h2 className="text-text-primary font-serif text-lg font-bold">
                  {t('chart1Title')}
                </h2>
                <p className="text-text-secondary mt-0.5 text-xs sm:text-sm">{t('chart1Desc')}</p>
              </div>
              <StatusChip variant="demo" className="shrink-0" />
            </div>
            <div className="p-5">
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={yearlyLocalized}
                    margin={{ top: 8, right: 12, left: 0, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                    <XAxis dataKey="label" tick={{ fill: axisColor, fontSize: 12 }} />
                    <YAxis
                      tickFormatter={(v) => formatNumber(Number(v), locale)}
                      tick={{ fill: axisColor, fontSize: 12 }}
                    />
                    <Tooltip
                      formatter={(val) => [formatNumber(Number(val ?? 0), locale), '']}
                      contentStyle={tooltipStyle}
                    />
                    <Legend wrapperStyle={{ fontSize: 12, color: axisColor }} />
                    <Bar
                      dataKey="births"
                      name={t('legendBirth')}
                      fill={birthFill}
                      radius={[6, 6, 0, 0]}
                      isAnimationActive={false}
                    />
                    <Bar
                      dataKey="deaths"
                      name={t('legendDeath')}
                      fill={deathFill}
                      radius={[6, 6, 0, 0]}
                      isAnimationActive={false}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="border-brand-tint-border/90 bg-surface overflow-hidden rounded-[18px] border shadow-[0_12px_34px_-10px_rgba(0,63,50,0.12)] [html[data-contrast=high]_&]:border-white">
            <div className="nakshi-pattern border-border-subtle bg-[#EFF7F3] flex items-start justify-between gap-2 border-b px-5 py-4 [html[data-contrast=high]_&]:bg-[#101916]">
              <div className="min-w-0">
                <h2 className="text-text-primary font-serif text-lg font-bold">
                  {t('chart2Title')}
                </h2>
                <p className="text-text-secondary mt-0.5 text-xs sm:text-sm">{t('chart2Desc')}</p>
              </div>
              <StatusChip variant="demo" className="shrink-0" />
            </div>
            <div className="p-5">
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={bracketData}
                    layout="vertical"
                    margin={{ top: 8, right: 20, left: 20, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
                    <XAxis
                      type="number"
                      tickFormatter={(v) => formatNumber(Number(v), locale)}
                      tick={{ fill: axisColor, fontSize: 12 }}
                    />
                    <YAxis
                      type="category"
                      dataKey="label"
                      width={118}
                      tick={{ fill: axisColor, fontSize: 12 }}
                    />
                    <Tooltip
                      formatter={(val) => [`${formatNumber(Number(val ?? 0), locale)}%`, '']}
                      contentStyle={tooltipStyle}
                    />
                    <Bar
                      dataKey="share"
                      name={t('legendShare')}
                      fill={birthFill}
                      radius={[0, 6, 6, 0]}
                      isAnimationActive={false}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>

        {/* 03. Division Comparison Dossier with Accessible Data Table Toggle */}
        <section className="border-brand-tint-border/90 bg-surface overflow-hidden rounded-[18px] border shadow-[0_12px_36px_-10px_rgba(0,63,50,0.12)] [html[data-contrast=high]_&]:border-white">
          <div className="nakshi-pattern-dark bg-brand-dark flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-white sm:px-6">
            <div>
              <h2 className="font-serif text-lg font-bold text-white sm:text-xl">
                {t('chart3Title')}
              </h2>
              <p className="mt-0.5 text-xs text-white/80 sm:text-sm">{t('chart3Desc')}</p>
            </div>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setShowTable((p) => !p)}
              className="rounded-full"
            >
              <TableIcon className="h-4 w-4" aria-hidden="true" />
              <span>{t('toggleDataTable')}</span>
            </Button>
          </div>

          <div className="space-y-6 p-5 sm:p-6">
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={divisionLocalized}
                  margin={{ top: 8, right: 12, left: 0, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: axisColor, fontSize: 12 }} />
                  <YAxis
                    tickFormatter={(v) => formatNumber(Number(v), locale)}
                    tick={{ fill: axisColor, fontSize: 12 }}
                  />
                  <Tooltip
                    formatter={(val) => [formatNumber(Number(val ?? 0), locale), '']}
                    contentStyle={tooltipStyle}
                  />
                  <Legend wrapperStyle={{ fontSize: 12, color: axisColor }} />
                  <Bar
                    dataKey="births"
                    name={t('legendBirth')}
                    fill={birthFill}
                    radius={[6, 6, 0, 0]}
                    isAnimationActive={false}
                  />
                  <Bar
                    dataKey="deaths"
                    name={t('legendDeath')}
                    fill={deathFill}
                    radius={[6, 6, 0, 0]}
                    isAnimationActive={false}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {showTable ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('chart3Title')}</TableHead>
                    <TableHead>{t('legendBirth')}</TableHead>
                    <TableHead>{t('legendDeath')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {divisionLocalized.map((row) => (
                    <TableRow key={row.label}>
                      <TableCell className="font-semibold">{row.label}</TableCell>
                      <TableCell className="tabular-nums">
                        {formatNumber(row.births, locale)}
                      </TableCell>
                      <TableCell className="tabular-nums">
                        {formatNumber(row.deaths, locale)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : null}
          </div>
        </section>
      </div>
    </div>
  );
}
