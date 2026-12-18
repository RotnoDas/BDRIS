'use client';

import * as React from 'react';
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
import { useLocale, useTranslations } from 'next-intl';
import { usePreferences } from '@/features/accessibility/preferences-provider';
import type { Locale } from '@/i18n/config';
import { formatNumber } from '@/lib/format';

export function SampleRegistrationChart() {
  const locale = useLocale() as Locale;
  const t = useTranslations('designSystem.sections.data');
  const { contrast } = usePreferences();

  const data = React.useMemo(
    () => [
      { month: t('months.jul'), births: 182, deaths: 34 },
      { month: t('months.aug'), births: 196, deaths: 38 },
      { month: t('months.sep'), births: 214, deaths: 31 },
      { month: t('months.oct'), births: 228, deaths: 36 },
      { month: t('months.nov'), births: 209, deaths: 33 },
      { month: t('months.dec'), births: 241, deaths: 39 },
    ],
    [t],
  );

  const isHighContrast = contrast === 'high';
  const birthFill = isHighContrast ? '#7CFFB2' : '#006A4E';
  const deathFill = isHighContrast ? '#93C5FD' : '#3E4C59';
  const axisColor = isHighContrast ? '#FFFFFF' : '#3E4C59';
  const gridColor = isHighContrast ? '#374151' : '#D9E2EC';

  return (
    <div className="h-72 w-full" role="img" aria-label={t('chartTitle')}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 12, right: 16, left: 0, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
          <XAxis
            dataKey="month"
            tick={{ fill: axisColor, fontSize: 13 }}
            axisLine={{ stroke: gridColor }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: axisColor, fontSize: 13 }}
            axisLine={{ stroke: gridColor }}
            tickLine={false}
            tickFormatter={(val: number) => formatNumber(val, locale)}
          />
          <Tooltip
            formatter={(val) => [formatNumber(Number(val ?? 0), locale), '']}
            contentStyle={{
              backgroundColor: isHighContrast ? '#111827' : '#FFFFFF',
              borderColor: isHighContrast ? '#FFFFFF' : '#D9E2EC',
              borderRadius: '8px',
              color: isHighContrast ? '#FFFFFF' : '#1F2933',
            }}
          />
          <Legend wrapperStyle={{ fontSize: 13, color: axisColor }} />
          <Bar
            dataKey="births"
            name={t('chartBirthLabel')}
            fill={birthFill}
            radius={[6, 6, 0, 0]}
            isAnimationActive={false}
          />
          <Bar
            dataKey="deaths"
            name={t('chartDeathLabel')}
            fill={deathFill}
            radius={[6, 6, 0, 0]}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
