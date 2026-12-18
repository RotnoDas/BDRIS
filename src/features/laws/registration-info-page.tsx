'use client';

import * as React from 'react';
import { Building2, Globe2, Landmark, Table as TableIcon } from 'lucide-react';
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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
  const birthFill = isHighContrast ? '#7CFFB2' : '#006A4E';
  const deathFill = isHighContrast ? '#93C5FD' : '#3E4C59';
  const axisColor = isHighContrast ? '#FFFFFF' : '#3E4C59';
  const gridColor = isHighContrast ? '#374151' : '#D9E2EC';
  const tooltipStyle = {
    backgroundColor: isHighContrast ? '#111827' : '#FFFFFF',
    borderColor: isHighContrast ? '#FFFFFF' : '#D9E2EC',
    borderRadius: '8px',
    color: isHighContrast ? '#FFFFFF' : '#1F2933',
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
      <section className="nakshi-pattern border-border-subtle bg-surface border-b">
        <div className="bdris-container pt-4 pb-8">
          <Breadcrumb
            items={[
              { label: tCommon('home'), href: '/' },
              { label: tNav('laws'), href: '/laws' },
              { label: t('pageTitle') },
            ]}
          />
          <div className="mt-2 max-w-3xl space-y-2">
            <StatusChip variant="demo" />
            <h1 className="heading-display text-brand-dark [[data-contrast=high]_&]:text-white">
              {t('pageTitle')}
            </h1>
            <p className="text-text-secondary max-w-[65ch] text-base">{t('pageLead')}</p>
          </div>
        </div>
      </section>

      <div className="bdris-container mt-8 space-y-10">
        <Alert variant="warning" title={t('demoBannerTitle')} description={t('demoBannerBody')} />

        {/* National Registry Structure */}
        <section aria-labelledby="structure-heading" className="space-y-4">
          <h2 id="structure-heading" className="heading-section text-text-primary">
            {t('structureTitle')}
          </h2>
          <div className="grid gap-5 md:grid-cols-3">
            {[
              { icon: Landmark, title: t('office1Title'), desc: t('office1Desc') },
              { icon: Building2, title: t('office2Title'), desc: t('office2Desc') },
              { icon: Globe2, title: t('office3Title'), desc: t('office3Desc') },
            ].map(({ icon: Icon, title, desc }) => (
              <Card key={title} accentTop>
                <CardHeader className="space-y-3">
                  <div className="bg-brand-tint text-brand-primary flex h-11 w-11 items-center justify-center rounded-[var(--radius-sm)]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <CardTitle>{title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-text-secondary text-sm leading-relaxed">{desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Charts Row 1 */}
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle as="h2">{t('chart1Title')}</CardTitle>
                <StatusChip variant="demo" />
              </div>
              <p className="text-text-secondary text-sm">{t('chart1Desc')}</p>
            </CardHeader>
            <CardContent>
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
                      radius={[4, 4, 0, 0]}
                      isAnimationActive={false}
                    />
                    <Bar
                      dataKey="deaths"
                      name={t('legendDeath')}
                      fill={deathFill}
                      radius={[4, 4, 0, 0]}
                      isAnimationActive={false}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle as="h2">{t('chart2Title')}</CardTitle>
                <StatusChip variant="demo" />
              </div>
              <p className="text-text-secondary text-sm">{t('chart2Desc')}</p>
            </CardHeader>
            <CardContent>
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
                      radius={[0, 4, 4, 0]}
                      isAnimationActive={false}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Chart 3: Division Comparison + Accessible Table Toggle */}
        <Card accentTop>
          <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <CardTitle as="h2">{t('chart3Title')}</CardTitle>
              <p className="text-text-secondary text-sm">{t('chart3Desc')}</p>
            </div>
            <Button size="sm" variant="outline" onClick={() => setShowTable((p) => !p)}>
              <TableIcon className="h-4 w-4" aria-hidden="true" />
              <span>{t('toggleDataTable')}</span>
            </Button>
          </CardHeader>
          <CardContent className="space-y-6">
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
                    radius={[4, 4, 0, 0]}
                    isAnimationActive={false}
                  />
                  <Bar
                    dataKey="deaths"
                    name={t('legendDeath')}
                    fill={deathFill}
                    radius={[4, 4, 0, 0]}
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
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
