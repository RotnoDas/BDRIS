'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { NextIntlClientProvider } from 'next-intl';
import type { AbstractIntlMessages } from 'next-intl';
import { LOCALE_COOKIE, type Locale } from '@/i18n/config';
import { EASY_BANGLA_OVERRIDES, mergeIntlMessages } from '@/i18n/easy-bangla-overrides';

export type ContrastMode = 'light' | 'high';
export type ColorFilterMode = 'none' | 'monochrome' | 'invert';
export type VisualColorMode = 'default' | 'high' | 'monochrome' | 'invert';
export type AccessibilityPreset = 'senior' | 'lowVision' | 'easyRead';
export type TextScale = 'sm' | 'md' | 'lg' | 'xl';

export const MIN_FONT_PX = 8;
export const MAX_FONT_PX = 32;
export const DEFAULT_FONT_PX = 16;
export const FONT_STEP_PX = 2;

/** 13 granular font size variants from 8px (50%) to 32px (200%) in 2px steps (matching shed.gov.bd) */
export const FONT_SIZE_STEPS: readonly number[] = [
  8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32,
] as const;

/** Quick-select preset font sizes inside the Accessibility Ribbon */
export const FONT_SIZE_QUICK_PRESETS: readonly number[] = [12, 16, 20, 24, 28, 32] as const;

export const TEXT_SCALE_ORDER: readonly TextScale[] = ['sm', 'md', 'lg', 'xl'] as const;
export const TEXT_SCALE_PERCENT: Record<TextScale, string> = {
  sm: '88%',
  md: '100%',
  lg: '113%',
  xl: '125%',
};

export function clampFontSizePx(px: number): number {
  const rounded = Math.round(px / FONT_STEP_PX) * FONT_STEP_PX;
  return Math.max(MIN_FONT_PX, Math.min(MAX_FONT_PX, rounded));
}

export function fontPxToPercentLabel(px: number): string {
  const pct = Math.round((px / DEFAULT_FONT_PX) * 100);
  return `${pct}%`;
}

function fontPxToLegacyScale(px: number): TextScale {
  if (px < DEFAULT_FONT_PX) return 'sm';
  if (px === DEFAULT_FONT_PX) return 'md';
  if (px <= 18) return 'lg';
  return 'xl';
}

function legacyScaleToFontPx(scale: TextScale): number {
  if (scale === 'sm') return 14;
  if (scale === 'lg') return 18;
  if (scale === 'xl') return 20;
  return DEFAULT_FONT_PX;
}

interface StoredPreferences {
  contrast: ContrastMode;
  colorFilter: ColorFilterMode;
  fontSizePx: number;
  bigCursor: boolean;
  highlightLinks: boolean;
  showHeadings: boolean;
  readingGuide: boolean;
  textSpacing: boolean;
  reduceMotion: boolean;
  easyBangla: boolean;
  hideFloatingFab: boolean;
}

const STORAGE_KEY = 'bdris.prefs.v2';
const DEFAULT_PREFS: StoredPreferences = {
  contrast: 'light',
  colorFilter: 'none',
  fontSizePx: DEFAULT_FONT_PX,
  bigCursor: false,
  highlightLinks: false,
  showHeadings: false,
  readingGuide: false,
  textSpacing: false,
  reduceMotion: false,
  easyBangla: false,
  hideFloatingFab: false,
};

const prefListeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedPrefs: StoredPreferences = DEFAULT_PREFS;

function parsePrefs(raw: string | null): StoredPreferences {
  if (!raw) return DEFAULT_PREFS;
  try {
    const p = JSON.parse(raw) as Partial<StoredPreferences> & { textScale?: TextScale };
    const resolvedFontPx =
      typeof p.fontSizePx === 'number' && Number.isFinite(p.fontSizePx)
        ? clampFontSizePx(p.fontSizePx)
        : p.textScale
          ? legacyScaleToFontPx(p.textScale)
          : DEFAULT_FONT_PX;
    return {
      contrast: p.contrast === 'high' ? 'high' : 'light',
      colorFilter:
        p.colorFilter === 'monochrome' || p.colorFilter === 'invert' ? p.colorFilter : 'none',
      fontSizePx: resolvedFontPx,
      bigCursor: Boolean(p.bigCursor),
      highlightLinks: Boolean(p.highlightLinks),
      showHeadings: Boolean(p.showHeadings),
      readingGuide: Boolean(p.readingGuide),
      textSpacing: Boolean(p.textSpacing),
      reduceMotion: Boolean(p.reduceMotion),
      easyBangla: Boolean(p.easyBangla),
      hideFloatingFab: Boolean(p.hideFloatingFab),
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

function getClientSnapshot(): StoredPreferences {
  if (typeof window === 'undefined') return DEFAULT_PREFS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedPrefs;
    cachedRaw = raw;
    cachedPrefs = parsePrefs(raw);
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

function applyPrefsToDom(prefs: StoredPreferences): void {
  if (typeof document === 'undefined') return;
  const el = document.documentElement;
  el.dataset.contrast = prefs.contrast;
  el.dataset.textScale = fontPxToLegacyScale(prefs.fontSizePx);
  el.dataset.fontSizePx = String(prefs.fontSizePx);
  if (prefs.fontSizePx === DEFAULT_FONT_PX) {
    el.style.removeProperty('font-size');
  } else {
    el.style.fontSize = `${prefs.fontSizePx}px`;
  }

  const setToggleAttr = (attr: string, active: boolean) => {
    if (active) el.setAttribute(attr, 'true');
    else el.removeAttribute(attr);
  };

  setToggleAttr('data-large-text', prefs.fontSizePx >= 22);
  setToggleAttr('data-a11y-monochrome', prefs.colorFilter === 'monochrome');
  setToggleAttr('data-a11y-invert', prefs.colorFilter === 'invert');
  setToggleAttr('data-a11y-big-cursor', prefs.bigCursor);
  setToggleAttr('data-a11y-highlight-links', prefs.highlightLinks);
  setToggleAttr('data-a11y-show-headings', prefs.showHeadings);
  setToggleAttr('data-a11y-text-spacing', prefs.textSpacing);
  setToggleAttr('data-a11y-reduce-motion', prefs.reduceMotion);
  setToggleAttr('data-a11y-easy-bangla', prefs.easyBangla);
}

function updateStoredPrefs(next: StoredPreferences): void {
  const serialized = JSON.stringify(next);
  cachedRaw = serialized;
  cachedPrefs = next;
  applyPrefsToDom(next);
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
  colorFilter: ColorFilterMode;
  visualColorMode: VisualColorMode;
  textScale: TextScale;
  fontSizePx: number;
  fontSizePercent: string;
  bigCursor: boolean;
  highlightLinks: boolean;
  showHeadings: boolean;
  readingGuide: boolean;
  textSpacing: boolean;
  reduceMotion: boolean;
  easyBangla: boolean;
  hideFloatingFab: boolean;
  activeA11yCount: number;
  activePreset: AccessibilityPreset | null;
  locale: Locale;
  a11yPanelOpen: boolean;
  setA11yPanelOpen: (open: boolean) => void;
  shortcutsOpen: boolean;
  setShortcutsOpen: (open: boolean) => void;
  setContrast: (mode: ContrastMode) => void;
  toggleContrast: () => void;
  setVisualColorMode: (mode: VisualColorMode) => void;
  applyPreset: (preset: AccessibilityPreset) => void;
  setTextScale: (scale: TextScale) => void;
  setFontSizePx: (px: number) => void;
  decreaseTextScale: () => void;
  resetTextScale: () => void;
  increaseTextScale: () => void;
  toggleBigCursor: () => void;
  toggleHighlightLinks: () => void;
  toggleShowHeadings: () => void;
  toggleReadingGuide: () => void;
  toggleTextSpacing: () => void;
  toggleReduceMotion: () => void;
  toggleEasyBangla: () => void;
  setEasyBangla: (enabled: boolean) => void;
  toggleHideFloatingFab: () => void;
  resetAllAccessibility: () => void;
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
  const [a11yPanelOpen, setA11yPanelOpenState] = React.useState(false);
  const [shortcutsOpen, setShortcutsOpen] = React.useState(false);
  const lastA11yTriggerRef = React.useRef<HTMLElement | null>(null);
  const prefs = React.useSyncExternalStore(subscribePrefs, getClientSnapshot, getServerSnapshot);

  // Remember triggering control on open & restore keyboard focus reliably on close (never drops to BODY)
  const setA11yPanelOpen = React.useCallback((nextOpen: boolean) => {
    if (nextOpen) {
      if (typeof document !== 'undefined') {
        const active = document.activeElement;
        if (active instanceof HTMLElement && active !== document.body && !active.closest('#bdris-a11y-ribbon')) {
          lastA11yTriggerRef.current = active;
        }
      }
      setA11yPanelOpenState(true);
      window.setTimeout(() => {
        const heading = document.getElementById('bdris-a11y-heading');
        heading?.focus({ preventScroll: true });
      }, 90);
    } else {
      setA11yPanelOpenState(false);
      window.setTimeout(() => {
        const trigger = lastA11yTriggerRef.current;
        if (trigger && trigger.isConnected && trigger.offsetParent !== null) {
          trigger.focus({ preventScroll: true });
          return;
        }
        const fabBtn = document.querySelector<HTMLElement>('[data-a11y-fab-btn="true"]');
        if (fabBtn && fabBtn.offsetParent !== null) {
          fabBtn.focus({ preventScroll: true });
          return;
        }
        const utilityTriggers = document.querySelectorAll<HTMLElement>('[data-a11y-trigger="utility"]');
        for (const el of utilityTriggers) {
          if (el.offsetParent !== null) {
            el.focus({ preventScroll: true });
            return;
          }
        }
      }, 60);
    }
  }, []);

  React.useEffect(() => {
    applyPrefsToDom(prefs);
  }, [prefs]);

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
        ['/loading', 'loadingTitle'],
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
    updateStoredPrefs({ ...current, contrast: mode, colorFilter: 'none' });
  }, []);

  const toggleContrast = React.useCallback(() => {
    const current = getClientSnapshot();
    const nextContrast: ContrastMode = current.contrast === 'high' ? 'light' : 'high';
    updateStoredPrefs({
      ...current,
      contrast: nextContrast,
      colorFilter: 'none',
    });
  }, []);

  const setVisualColorMode = React.useCallback((mode: VisualColorMode) => {
    const current = getClientSnapshot();
    if (mode === 'default') {
      updateStoredPrefs({ ...current, contrast: 'light', colorFilter: 'none' });
    } else if (mode === 'high') {
      updateStoredPrefs({ ...current, contrast: 'high', colorFilter: 'none' });
    } else if (mode === 'monochrome') {
      updateStoredPrefs({ ...current, contrast: 'light', colorFilter: 'monochrome' });
    } else {
      updateStoredPrefs({ ...current, contrast: 'light', colorFilter: 'invert' });
    }
  }, []);

  const setFontSizePx = React.useCallback((px: number) => {
    const current = getClientSnapshot();
    updateStoredPrefs({ ...current, fontSizePx: clampFontSizePx(px) });
  }, []);

  const setTextScale = React.useCallback((scale: TextScale) => {
    const current = getClientSnapshot();
    updateStoredPrefs({ ...current, fontSizePx: legacyScaleToFontPx(scale) });
  }, []);

  const decreaseTextScale = React.useCallback(() => {
    const current = getClientSnapshot();
    updateStoredPrefs({
      ...current,
      fontSizePx: clampFontSizePx(current.fontSizePx - FONT_STEP_PX),
    });
  }, []);

  const resetTextScale = React.useCallback(() => {
    const current = getClientSnapshot();
    updateStoredPrefs({ ...current, fontSizePx: DEFAULT_FONT_PX });
  }, []);

  const increaseTextScale = React.useCallback(() => {
    const current = getClientSnapshot();
    updateStoredPrefs({
      ...current,
      fontSizePx: clampFontSizePx(current.fontSizePx + FONT_STEP_PX),
    });
  }, []);

  const toggleFlag = React.useCallback(
    (
      key:
        | 'bigCursor'
        | 'highlightLinks'
        | 'showHeadings'
        | 'readingGuide'
        | 'textSpacing'
        | 'reduceMotion'
        | 'easyBangla'
        | 'hideFloatingFab',
    ) => {
      const current = getClientSnapshot();
      updateStoredPrefs({ ...current, [key]: !current[key] });
    },
    [],
  );

  const toggleBigCursor = React.useCallback(() => toggleFlag('bigCursor'), [toggleFlag]);
  const toggleHighlightLinks = React.useCallback(() => toggleFlag('highlightLinks'), [toggleFlag]);
  const toggleShowHeadings = React.useCallback(() => toggleFlag('showHeadings'), [toggleFlag]);
  const toggleReadingGuide = React.useCallback(() => toggleFlag('readingGuide'), [toggleFlag]);
  const toggleTextSpacing = React.useCallback(() => toggleFlag('textSpacing'), [toggleFlag]);
  const toggleReduceMotion = React.useCallback(() => toggleFlag('reduceMotion'), [toggleFlag]);
  const toggleEasyBangla = React.useCallback(() => toggleFlag('easyBangla'), [toggleFlag]);
  const toggleHideFloatingFab = React.useCallback(
    () => toggleFlag('hideFloatingFab'),
    [toggleFlag],
  );
  const setEasyBangla = React.useCallback((enabled: boolean) => {
    const current = getClientSnapshot();
    updateStoredPrefs({ ...current, easyBangla: enabled });
  }, []);

  const resetAllAccessibility = React.useCallback(() => {
    updateStoredPrefs({ ...DEFAULT_PREFS });
  }, []);

  const applyPreset = React.useCallback((preset: AccessibilityPreset) => {
    const current = getClientSnapshot();
    const isSame =
      (preset === 'senior' &&
        current.fontSizePx === 20 &&
        current.textSpacing &&
        current.highlightLinks &&
        current.bigCursor &&
        current.contrast === 'light' &&
        current.colorFilter === 'none') ||
      (preset === 'lowVision' &&
        current.fontSizePx === 24 &&
        current.contrast === 'high' &&
        current.highlightLinks) ||
      (preset === 'easyRead' &&
        current.easyBangla &&
        current.textSpacing &&
        current.readingGuide &&
        current.reduceMotion &&
        current.contrast === 'light' &&
        current.colorFilter === 'none');

    if (isSame) {
      updateStoredPrefs({ ...DEFAULT_PREFS });
      return;
    }

    if (preset === 'senior') {
      updateStoredPrefs({
        ...DEFAULT_PREFS,
        fontSizePx: 20,
        textSpacing: true,
        highlightLinks: true,
        bigCursor: true,
      });
    } else if (preset === 'lowVision') {
      updateStoredPrefs({
        ...DEFAULT_PREFS,
        fontSizePx: 24,
        contrast: 'high',
        highlightLinks: true,
      });
    } else {
      updateStoredPrefs({
        ...DEFAULT_PREFS,
        easyBangla: true,
        textSpacing: true,
        readingGuide: true,
        reduceMotion: true,
      });
    }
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

  const visualColorMode: VisualColorMode =
    prefs.contrast === 'high'
      ? 'high'
      : prefs.colorFilter === 'monochrome'
        ? 'monochrome'
        : prefs.colorFilter === 'invert'
          ? 'invert'
          : 'default';

  const textScale = fontPxToLegacyScale(prefs.fontSizePx);
  const fontSizePercent = fontPxToPercentLabel(prefs.fontSizePx);

  const activeA11yCount =
    (prefs.fontSizePx !== DEFAULT_FONT_PX ? 1 : 0) +
    (visualColorMode !== 'default' ? 1 : 0) +
    (prefs.bigCursor ? 1 : 0) +
    (prefs.highlightLinks ? 1 : 0) +
    (prefs.showHeadings ? 1 : 0) +
    (prefs.readingGuide ? 1 : 0) +
    (prefs.textSpacing ? 1 : 0) +
    (prefs.reduceMotion ? 1 : 0) +
    (prefs.easyBangla ? 1 : 0);

  const activePreset: AccessibilityPreset | null =
    prefs.fontSizePx === 20 &&
    prefs.textSpacing &&
    prefs.highlightLinks &&
    prefs.bigCursor &&
    prefs.contrast === 'light' &&
    prefs.colorFilter === 'none'
      ? 'senior'
      : prefs.fontSizePx === 24 && prefs.contrast === 'high' && prefs.highlightLinks
        ? 'lowVision'
        : prefs.easyBangla &&
            prefs.textSpacing &&
            prefs.readingGuide &&
            prefs.reduceMotion &&
            prefs.contrast === 'light' &&
            prefs.colorFilter === 'none'
          ? 'easyRead'
          : null;

  const activeMessages = React.useMemo(() => {
    const base = messagesByLocale[locale];
    if (locale === 'bn' && prefs.easyBangla) {
      return mergeIntlMessages(base, EASY_BANGLA_OVERRIDES);
    }
    return base;
  }, [locale, messagesByLocale, prefs.easyBangla]);

  const value = React.useMemo<PreferencesContextValue>(
    () => ({
      contrast: prefs.contrast,
      colorFilter: prefs.colorFilter,
      visualColorMode,
      textScale,
      fontSizePx: prefs.fontSizePx,
      fontSizePercent,
      bigCursor: prefs.bigCursor,
      highlightLinks: prefs.highlightLinks,
      showHeadings: prefs.showHeadings,
      readingGuide: prefs.readingGuide,
      textSpacing: prefs.textSpacing,
      reduceMotion: prefs.reduceMotion,
      easyBangla: prefs.easyBangla,
      hideFloatingFab: prefs.hideFloatingFab,
      activeA11yCount,
      activePreset,
      locale,
      a11yPanelOpen,
      setA11yPanelOpen,
      shortcutsOpen,
      setShortcutsOpen,
      setContrast,
      toggleContrast,
      setVisualColorMode,
      applyPreset,
      setTextScale,
      setFontSizePx,
      decreaseTextScale,
      resetTextScale,
      increaseTextScale,
      toggleBigCursor,
      toggleHighlightLinks,
      toggleShowHeadings,
      toggleReadingGuide,
      toggleTextSpacing,
      toggleReduceMotion,
      toggleEasyBangla,
      setEasyBangla,
      toggleHideFloatingFab,
      resetAllAccessibility,
      setLocale,
      toggleLocale,
    }),
    [
      prefs.contrast,
      prefs.colorFilter,
      visualColorMode,
      textScale,
      prefs.fontSizePx,
      fontSizePercent,
      prefs.bigCursor,
      prefs.highlightLinks,
      prefs.showHeadings,
      prefs.readingGuide,
      prefs.textSpacing,
      prefs.reduceMotion,
      prefs.easyBangla,
      prefs.hideFloatingFab,
      activeA11yCount,
      activePreset,
      locale,
      a11yPanelOpen,
      setA11yPanelOpen,
      shortcutsOpen,
      setContrast,
      toggleContrast,
      setVisualColorMode,
      applyPreset,
      setTextScale,
      setFontSizePx,
      decreaseTextScale,
      resetTextScale,
      increaseTextScale,
      toggleBigCursor,
      toggleHighlightLinks,
      toggleShowHeadings,
      toggleReadingGuide,
      toggleTextSpacing,
      toggleReduceMotion,
      toggleEasyBangla,
      setEasyBangla,
      toggleHideFloatingFab,
      resetAllAccessibility,
      setLocale,
      toggleLocale,
    ],
  );

  return (
    <PreferencesContext.Provider value={value}>
      <NextIntlClientProvider
        locale={locale}
        messages={activeMessages}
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
