'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { NextIntlClientProvider } from 'next-intl';
import type { AbstractIntlMessages } from 'next-intl';
import { LOCALE_COOKIE, type Locale } from '@/i18n/config';

export type ContrastMode = 'light' | 'high';
export type TextScale = 'md' | 'lg' | 'xl';

interface StoredPreferences {
  contrast: ContrastMode;
  textScale: TextScale;
}

const STORAGE_KEY = 'bdris.prefs.v1';
const DEFAULT_PREFS: StoredPreferences = { contrast: 'light', textScale: 'md' };

const prefListeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedPrefs: StoredPreferences = DEFAULT_PREFS;

function getClientSnapshot(): StoredPreferences {
  if (typeof window === 'undefined') return DEFAULT_PREFS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedPrefs;
    cachedRaw = raw;
    if (!raw) {
      cachedPrefs = DEFAULT_PREFS;
      return cachedPrefs;
    }
    const parsed = JSON.parse(raw) as Partial<StoredPreferences>;
    cachedPrefs = {
      contrast: parsed.contrast === 'high' ? 'high' : 'light',
      textScale: parsed.textScale === 'lg' || parsed.textScale === 'xl' ? parsed.textScale : 'md',
    };
    return cachedPrefs;
  } catch {
    return DEFAULT_PREFS;
  }
}

function getServerSnapshot(): StoredPreferences {
  return DEFAULT_PREFS;
}

function subscribePrefs(listener: () => void): () => void {
  prefListeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) listener();
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', onStorage);
  }
  return () => {
    prefListeners.delete(listener);
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', onStorage);
    }
  };
}

function updateStoredPrefs(next: StoredPreferences): void {
  const serialized = JSON.stringify(next);
  cachedRaw = serialized;
  cachedPrefs = next;
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.contrast = next.contrast;
    document.documentElement.dataset.textScale = next.textScale;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // Ignore storage errors in restricted environments
  }
  for (const listener of prefListeners) {
    listener();
  }
}

interface PreferencesContextValue {
  contrast: ContrastMode;
  textScale: TextScale;
  locale: Locale;
  setContrast: (mode: ContrastMode) => void;
  toggleContrast: () => void;
  setTextScale: (scale: TextScale) => void;
  decreaseTextScale: () => void;
  resetTextScale: () => void;
  increaseTextScale: () => void;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
}

const PreferencesContext = React.createContext<PreferencesContextValue | null>(null);

export interface PreferencesProviderProps {
  initialLocale: Locale;
  messagesByLocale: Record<Locale, AbstractIntlMessages>;
  children: React.ReactNode;
}

export function PreferencesProvider({
  initialLocale,
  messagesByLocale,
  children,
}: PreferencesProviderProps) {
  const router = useRouter();
  const [locale, setLocaleState] = React.useState<Locale>(initialLocale);
  const prefs = React.useSyncExternalStore(subscribePrefs, getClientSnapshot, getServerSnapshot);

  React.useEffect(() => {
    document.documentElement.dataset.contrast = prefs.contrast;
    document.documentElement.dataset.textScale = prefs.textScale;
  }, [prefs.contrast, prefs.textScale]);

  React.useEffect(() => {
    document.documentElement.lang = locale;
    const msgs = messagesByLocale[locale] as { meta?: Record<string, string> };
    if (typeof window !== 'undefined' && msgs?.meta) {
      const path = window.location.pathname;
      const routeTitleMap: [string, string][] = [
        ['/services/birth/apply', 'birthApplyTitle'],
        ['/services/birth/correction', 'birthCorrectionTitle'],
        ['/services/birth/reprint', 'birthReprintTitle'],
        ['/services/birth/search', 'birthSearchTitle'],
        ['/services/birth/cancel', 'cancelTitle'],
        ['/services/birth', 'birthServiceTitle'],
        ['/services/death/apply', 'deathApplyTitle'],
        ['/services/death/correction', 'deathCorrectionTitle'],
        ['/services/death/reprint', 'deathReprintTitle'],
        ['/services/death/search', 'deathSearchTitle'],
        ['/services/death/cancel', 'deathCancelTitle'],
        ['/services/death', 'deathServiceTitle'],
        ['/services', 'servicesTitle'],
        ['/guides/process', 'howToApplyTitle'],
        ['/guides/fees-documents', 'feesDocumentsTitle'],
        ['/guides/faq', 'faqTitle'],
        ['/guides', 'guidesTitle'],
        ['/laws/statistics', 'statisticsTitle'],
        ['/laws', 'lawsTitle'],
        ['/design-system', 'designSystemTitle'],
        ['/track', 'trackTitle'],
        ['/verify', 'verifyTitle'],
        ['/print', 'printTitle'],
        ['/pay', 'payTitle'],
        ['/login', 'loginTitle'],
        ['/staff/login', 'loginTitle'],
        ['/user/create', 'registerTitle'],
        ['/staff/create-user', 'registerTitle'],
        ['/forgot-password', 'forgotPasswordTitle'],
        ['/dashboard', 'dashboardTitle'],
        ['/help', 'helpTitle'],
        ['/sitemap', 'sitemapTitle'],
        ['/privacy', 'privacyTitle'],
        ['/accessibility', 'accessibilityTitle'],
      ];
      const matched = routeTitleMap.find(
        ([prefix]) => path === prefix || path.startsWith(`${prefix}/`),
      );
      const nextTitle = matched ? msgs.meta[matched[1]] : msgs.meta.title;
      if (nextTitle) document.title = nextTitle;
    }
  }, [locale, messagesByLocale]);

  const setContrast = React.useCallback((mode: ContrastMode) => {
    const current = getClientSnapshot();
    updateStoredPrefs({ ...current, contrast: mode });
  }, []);

  const toggleContrast = React.useCallback(() => {
    const current = getClientSnapshot();
    updateStoredPrefs({
      ...current,
      contrast: current.contrast === 'high' ? 'light' : 'high',
    });
  }, []);

  const setTextScale = React.useCallback((scale: TextScale) => {
    const current = getClientSnapshot();
    updateStoredPrefs({ ...current, textScale: scale });
  }, []);

  const decreaseTextScale = React.useCallback(() => {
    const current = getClientSnapshot();
    const next: TextScale = current.textScale === 'xl' ? 'lg' : 'md';
    updateStoredPrefs({ ...current, textScale: next });
  }, []);

  const resetTextScale = React.useCallback(() => {
    setTextScale('md');
  }, [setTextScale]);

  const increaseTextScale = React.useCallback(() => {
    const current = getClientSnapshot();
    const next: TextScale = current.textScale === 'md' ? 'lg' : 'xl';
    updateStoredPrefs({ ...current, textScale: next });
  }, []);

  const setLocale = React.useCallback(
    (nextLocale: Locale) => {
      setLocaleState(nextLocale);
      document.documentElement.lang = nextLocale;
      document.cookie = `${LOCALE_COOKIE}=${nextLocale}; path=/; max-age=31536000; SameSite=Lax`;
      React.startTransition(() => {
        router.refresh();
      });
    },
    [router],
  );

  const toggleLocale = React.useCallback(() => {
    setLocale(locale === 'bn' ? 'en' : 'bn');
  }, [locale, setLocale]);

  const value = React.useMemo<PreferencesContextValue>(
    () => ({
      contrast: prefs.contrast,
      textScale: prefs.textScale,
      locale,
      setContrast,
      toggleContrast,
      setTextScale,
      decreaseTextScale,
      resetTextScale,
      increaseTextScale,
      setLocale,
      toggleLocale,
    }),
    [
      prefs.contrast,
      prefs.textScale,
      locale,
      setContrast,
      toggleContrast,
      setTextScale,
      decreaseTextScale,
      resetTextScale,
      increaseTextScale,
      setLocale,
      toggleLocale,
    ],
  );

  return (
    <PreferencesContext.Provider value={value}>
      <NextIntlClientProvider
        locale={locale}
        messages={messagesByLocale[locale]}
        timeZone="Asia/Dhaka"
      >
        {children}
      </NextIntlClientProvider>
    </PreferencesContext.Provider>
  );
}

export function usePreferences(): PreferencesContextValue {
  const ctx = React.useContext(PreferencesContext);
  if (!ctx) {
    throw new Error('usePreferences must be used within PreferencesProvider');
  }
  return ctx;
}
