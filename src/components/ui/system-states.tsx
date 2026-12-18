'use client';

import * as React from 'react';
import { Clock, LogOut, RefreshCw, WifiOff } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import type { Locale } from '@/i18n/config';
import { formatDigits } from '@/lib/format';
import { signOutDemoUser } from '@/lib/demo-auth';
import { Button } from './button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './dialog';
import { Skeleton } from './skeleton';

/* -------------------------------------------------------------------------- */
/*  Offline Banner                                                            */
/* -------------------------------------------------------------------------- */

const offlinePreviewListeners = new Set<() => void>();
let offlineDemoOverride = false;

export function setOfflinePreviewMode(active: boolean): void {
  offlineDemoOverride = active;
  for (const l of offlinePreviewListeners) l();
}

function subscribeOnlineStatus(listener: () => void): () => void {
  offlinePreviewListeners.add(listener);
  if (typeof window === 'undefined') return () => offlinePreviewListeners.delete(listener);
  window.addEventListener('online', listener);
  window.addEventListener('offline', listener);
  return () => {
    offlinePreviewListeners.delete(listener);
    window.removeEventListener('online', listener);
    window.removeEventListener('offline', listener);
  };
}

function getIsOfflineSnapshot(): boolean {
  if (offlineDemoOverride) return true;
  if (typeof navigator === 'undefined') return false;
  return !navigator.onLine;
}

export function OfflineNotice() {
  const t = useTranslations('systemStates.offline');
  const isOffline = React.useSyncExternalStore(
    subscribeOnlineStatus,
    getIsOfflineSnapshot,
    () => false,
  );

  if (!isOffline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print border-warning-border bg-warning-bg text-warning border-b"
    >
      <div className="bdris-container flex flex-wrap items-center justify-between gap-3 py-2.5 text-sm">
        <div className="flex min-w-0 items-center gap-2.5">
          <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
          <p className="font-semibold">
            {t('title')} — <span className="font-normal">{t('body')}</span>
          </p>
        </div>
        {offlineDemoOverride ? (
          <Button size="sm" variant="outline" onClick={() => setOfflinePreviewMode(false)}>
            {t('dismissPreview')}
          </Button>
        ) : null}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Session Timeout Warning Dialog                                            */
/* -------------------------------------------------------------------------- */

const timeoutListeners = new Set<() => void>();
let sessionDialogOpenState = false;

export function triggerSessionTimeoutDialog(): void {
  sessionDialogOpenState = true;
  for (const l of timeoutListeners) l();
}

function closeSessionTimeoutDialog(): void {
  sessionDialogOpenState = false;
  for (const l of timeoutListeners) l();
}

function subscribeTimeoutDialog(listener: () => void): () => void {
  timeoutListeners.add(listener);
  return () => timeoutListeners.delete(listener);
}

export function SessionTimeoutDialog() {
  const locale = useLocale() as Locale;
  const t = useTranslations('systemStates.sessionTimeout');
  const isOpen = React.useSyncExternalStore(
    subscribeTimeoutDialog,
    () => sessionDialogOpenState,
    () => false,
  );
  const [secondsLeft, setSecondsLeft] = React.useState(120);

  React.useEffect(() => {
    if (!isOpen) return undefined;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [isOpen]);

  const handleExtend = () => {
    setSecondsLeft(120);
    closeSessionTimeoutDialog();
  };

  const handleSignOut = () => {
    signOutDemoUser();
    setSecondsLeft(120);
    closeSessionTimeoutDialog();
  };

  const mins = Math.floor(secondsLeft / 60);
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const formattedTime = formatDigits(`${mins}:${secs}`, locale);

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) handleExtend();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <div className="bg-warning-bg text-warning mb-2 flex h-11 w-11 items-center justify-center rounded-full">
            <Clock className="h-5 w-5" aria-hidden="true" />
          </div>
          <DialogTitle>{t('title')}</DialogTitle>
          <DialogDescription>{t('description')}</DialogDescription>
        </DialogHeader>

        <div className="border-warning-border bg-warning-bg/60 rounded-[var(--radius-md)] border p-4 text-center">
          <p className="text-text-secondary text-xs font-semibold uppercase">
            {t('remainingLabel')}
          </p>
          <p
            aria-live="polite"
            className="text-warning mt-1 font-mono text-3xl font-bold tabular-nums"
          >
            {formattedTime}
          </p>
          <p className="text-text-secondary mt-1.5 text-xs">{t('draftSafeNote')}</p>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleSignOut}>
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>{t('signOutBtn')}</span>
          </Button>
          <Button variant="primary" onClick={handleExtend}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>{t('extendBtn')}</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* -------------------------------------------------------------------------- */
/*  Reusable Page Loading Skeleton                                            */
/* -------------------------------------------------------------------------- */

export function PageLoadingSkeleton() {
  const tCommon = useTranslations('common');

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={tCommon('loading')}
      className="bdris-container space-y-8 py-10"
    >
      <span className="sr-only">{tCommon('loading')}</span>
      <div className="space-y-3">
        <Skeleton className="h-4 w-44" />
        <Skeleton className="h-10 w-3/4 max-w-xl" />
        <Skeleton className="h-5 w-2/3 max-w-lg" />
      </div>
      <div className="grid gap-6 md:grid-cols-3">
        <Skeleton className="h-44 rounded-[var(--radius-lg)]" />
        <Skeleton className="h-44 rounded-[var(--radius-lg)]" />
        <Skeleton className="h-44 rounded-[var(--radius-lg)]" />
      </div>
      <Skeleton className="h-64 w-full rounded-[var(--radius-lg)]" />
    </div>
  );
}
