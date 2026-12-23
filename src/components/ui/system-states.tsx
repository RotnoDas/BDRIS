'use client';

import * as React from 'react';
import Image from 'next/image';
import { Clock, LogOut, RefreshCw, ShieldCheck, WifiOff } from 'lucide-react';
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
/*  Sovereign Portal Loading Page & Skeleton                                  */
/* -------------------------------------------------------------------------- */

export function PageLoadingSkeleton() {
  const t = useTranslations('systemStates.loadingPage');

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={t('ariaLabel')}
      className="pb-14"
    >
      {/* Smooth Top Progress Shimmer Bar */}
      <div className="bg-brand-tint relative h-1 w-full overflow-hidden">
        <div
          aria-hidden="true"
          className="from-brand-primary via-accent-gold to-brand-secondary absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r animate-[bdris-loading-bar_1.4s_ease-in-out_infinite]"
        />
      </div>

      {/* Sovereign Branded Loading Header */}
      <section className="nakshi-pattern-dark bg-brand-dark border-b-4 border-[#B8892B]/55 text-white">
        <div className="bdris-container py-10 md:py-14">
          <div className="mx-auto flex max-w-xl flex-col items-center text-center">
            {/* Official BDRIS Emblem inside concentric emerald & heritage-gold orbital ring */}
            <div className="relative flex h-24 w-24 items-center justify-center">
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-full border-2 border-[#E5C77B]/25 border-t-[#E5C77B] border-r-[#7CFFB2] animate-spin"
              />
              <span
                aria-hidden="true"
                className="absolute inset-2 rounded-full border border-white/20"
              />
              <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-white p-1 shadow-[var(--shadow-md)]">
                <Image
                  src="/brand/bdris-logo.png"
                  alt=""
                  aria-hidden="true"
                  width={56}
                  height={56}
                  className="h-full w-full object-contain"
                />
              </span>
            </div>

            <h1 className="heading-section mt-5 text-white">{t('title')}</h1>
            <p className="mt-2 max-w-[46ch] text-sm leading-relaxed text-white/85 sm:text-base">
              {t('subtitle')}
            </p>
            <p className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-[#E5C77B]">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t('securityNote')}</span>
            </p>
          </div>
        </div>
      </section>

      {/* Calm Structural Skeleton Preview Below */}
      <div className="bdris-container mt-8 space-y-6" aria-hidden="true">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="border-border-subtle bg-surface space-y-3 rounded-[var(--radius-lg)] border p-5 shadow-[var(--shadow-xs)]"
            >
              <div className="flex items-center justify-between">
                <Skeleton className="h-10 w-10 rounded-[var(--radius-sm)]" />
                <Skeleton className="h-4 w-20" />
              </div>
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          ))}
        </div>

        <div className="border-border-subtle bg-surface space-y-4 rounded-[var(--radius-lg)] border p-6 shadow-[var(--shadow-xs)]">
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-4 w-80 max-w-full" />
          <div className="grid gap-4 pt-2 md:grid-cols-3">
            <Skeleton className="h-11 w-full rounded-[var(--radius-sm)]" />
            <Skeleton className="h-11 w-full rounded-[var(--radius-sm)]" />
            <Skeleton className="h-11 w-full rounded-[var(--radius-sm)]" />
          </div>
        </div>
      </div>
    </div>
  );
}
