'use client';

import * as React from 'react';
import { MotionConfig } from 'motion/react';
import { ToastProvider } from '@/components/ui/toast';
import { CommandPalette } from '@/features/search/command-palette';
import { OfficialStrip } from './official-strip';
import { SiteFooter } from './site-footer';
import { SiteHeader } from './site-header';
import { SkipLink } from './skip-link';
import { UtilityBar } from './utility-bar';

export function AppShell({ children }: { children: React.ReactNode }) {
  const [searchOpen, setSearchOpen] = React.useState(false);

  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <div className="bg-canvas text-text-primary flex min-h-screen flex-col">
          <SkipLink />
          <OfficialStrip />
          <UtilityBar />
          <SiteHeader onOpenSearch={() => setSearchOpen(true)} />
          <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </main>
          <SiteFooter />
          <CommandPalette open={searchOpen} onOpenChange={setSearchOpen} />
        </div>
      </ToastProvider>
    </MotionConfig>
  );
}
