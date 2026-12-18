'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';

export function SkipLink() {
  const t = useTranslations('common');

  return (
    <a
      href="#main-content"
      className="focus:bg-brand-primary focus:text-on-brand sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:inline-flex focus:min-h-[44px] focus:items-center focus:rounded-[var(--radius-sm)] focus:px-4 focus:py-2.5 focus:text-base focus:font-bold"
    >
      {t('skipToContent')}
    </a>
  );
}
