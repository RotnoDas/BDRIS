'use client';

import * as React from 'react';
import { OfflineNotice, SessionTimeoutDialog } from '@/components/ui/system-states';
import {
  MastheadUpperVeil,
  RouteTransition,
  SovereignMotionProvider,
} from '@/components/ui/sovereign-motion';
import { ToastProvider } from '@/components/ui/toast';
import { AccessibilitySuite } from '@/features/accessibility/accessibility-suite';
import { CommandPalette } from '@/features/search/command-palette';
import { OfficialStrip } from './official-strip';
import { SiteFooter } from './site-footer';
import { SiteHeader } from './site-header';
import { SkipLink } from './skip-link';
import { UtilityBar } from './utility-bar';

export function AppShell({ children }: { children: React.ReactNode }) {
  const [searchOpen, setSearchOpen] = React.useState(false);

  return (
    <SovereignMotionProvider>
      <ToastProvider>
        <div className="bg-canvas text-text-primary flex min-h-screen flex-col">
          <SkipLink />
          <MastheadUpperVeil>
            <OfficialStrip />
            <OfflineNotice />
            <UtilityBar />
          </MastheadUpperVeil>
          <SiteHeader onOpenSearch={() => setSearchOpen(true)} />
          <AccessibilitySuite />
          <main id="main-content" tabIndex={-1} className="min-w-0 flex-1 outline-none">
            <RouteTransition>{children}</RouteTransition>
          </main>
          <SiteFooter />
          <CommandPalette open={searchOpen} onOpenChange={setSearchOpen} />
          <SessionTimeoutDialog />
        </div>
      </ToastProvider>
    </SovereignMotionProvider>
  );
}
