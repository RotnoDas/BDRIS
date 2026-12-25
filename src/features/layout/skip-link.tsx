'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { usePreferences } from '@/features/accessibility/preferences-provider';

/**
 * Keyboard-accessible dual Skip Bar (matching Bangladesh National Portal / shed.gov.bd):
 * Pressing Tab reveals both "Skip to main content" and "Go to accessibility menu".
 */
export function SkipLink() {
  const t = useTranslations('common');
  const { setA11yPanelOpen } = usePreferences();

  const handleOpenA11y = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    setA11yPanelOpen(true);
    window.setTimeout(() => {
      const heading = document.getElementById('bdris-a11y-heading');
      heading?.focus();
    }, 120);
  };

  return (
    <div className="no-print pointer-events-none fixed top-3 left-1/2 z-[100] flex -translate-x-1/2 items-center gap-2">
      <a
        href="#main-content"
        className="bg-brand-primary text-on-brand pointer-events-auto sr-only rounded-full px-4 py-2.5 text-sm font-bold shadow-[var(--shadow-md)] focus:not-sr-only focus:inline-flex focus:min-h-[44px] focus:items-center"
      >
        {t('skipToContent')}
      </a>
      <a
        href="#bdris-a11y-ribbon"
        onClick={handleOpenA11y}
        className="bg-brand-primary text-on-brand pointer-events-auto sr-only rounded-full px-4 py-2.5 text-sm font-bold shadow-[var(--shadow-md)] focus:not-sr-only focus:inline-flex focus:min-h-[44px] focus:items-center"
      >
        {t('skipToAccessibility')}
      </a>
    </div>
  );
}
