'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Contrast,
  Download,
  Eye,
  EyeOff,
  Glasses,
  Heading,
  Keyboard,
  Languages,
  Link2,
  Minimize2,
  Minus,
  MousePointer2,
  Move,
  Pause,
  PauseCircle,
  Play,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Space,
  Sparkles,
  Square,
  UserCheck,
  Volume2,
  X,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { FormalProgressBar, useAnimatedPresence } from '@/components/ui/sovereign-motion';
import { cn } from '@/lib/cn';
import { formatDigits, formatNumber } from '@/lib/format';
import { GSAP_EASE, ScrollTrigger, gsap, isFormalMotionReduced, useGSAP } from '@/lib/gsap';
import { getBnAudioClipsForRoute, type BnNarrationClip } from './bn-narration';
import {
  DEFAULT_FONT_PX,
  FONT_SIZE_QUICK_PRESETS,
  FONT_STEP_PX,
  MAX_FONT_PX,
  MIN_FONT_PX,
  fontPxToPercentLabel,
  usePreferences,
  type AccessibilityPreset,
  type VisualColorMode,
} from './preferences-provider';
import { UniversalAccessIcon } from './universal-access-icon';

const SHORTCUT_ITEMS = [
  { keys: ['Ctrl', 'K'], labelKey: 'search', scope: 'general' },
  { keys: ['Alt', 'Shift', 'A'], labelKey: 'a11yPanel', scope: 'general' },
  { keys: ['Alt', 'Shift', 'K'], labelKey: 'shortcutsModal', scope: 'general' },
  { keys: ['Esc'], labelKey: 'closeDialog', scope: 'general' },
  { keys: ['Alt', 'Shift', 'H'], labelKey: 'home', scope: 'nav' },
  { keys: ['Alt', 'Shift', 'B'], labelKey: 'birthService', scope: 'nav' },
  { keys: ['Alt', 'Shift', 'V'], labelKey: 'verify', scope: 'nav' },
  { keys: ['Alt', 'Shift', 'T'], labelKey: 'track', scope: 'nav' },
  { keys: ['Alt', 'Shift', 'S'], labelKey: 'services', scope: 'nav' },
  { keys: ['Alt', 'Shift', 'D'], labelKey: 'dashboard', scope: 'nav' },
  { keys: ['Alt', 'Shift', 'L'], labelKey: 'login', scope: 'nav' },
] as const;

const SCREEN_READER_TOOLS = [
  { key: 'nvda', platform: 'Windows' },
  { key: 'talkback', platform: 'Android' },
  { key: 'voiceover', platform: 'iOS / macOS' },
] as const;

const SPEECH_RATES = [
  { value: 0.85, labelKey: 'slow' },
  { value: 1.0, labelKey: 'normal' },
  { value: 1.2, labelKey: 'fast' },
] as const;

const ROUTE_EN_FALLBACK: readonly [string, string[]][] = [
  [
    '/services/birth/apply',
    [
      'New Birth Registration Application Wizard.',
      'Complete eight guided steps covering office selection, personal details, and parents information.',
      'Your draft saves automatically in this browser.',
    ],
  ],
  [
    '/services/birth',
    [
      'Birth Registration Service Guide.',
      'Registration within forty five days of birth is completely free under Rules twenty eighteen.',
      'Use the Smart Eligibility and Document Guide to check your personalized checklist.',
    ],
  ],
  [
    '/verify',
    [
      'Birth and Death Certificate Verification.',
      'Enter a seventeen digit registration number, date of birth or death, and answer the verification question.',
    ],
  ],
  [
    '/track',
    [
      'Application Status Tracker.',
      'Check your application progress using your application ID and date without logging in.',
    ],
  ],
  [
    '/',
    [
      'Welcome to the Bangladesh Birth and Death Registration Portal.',
      'Access birth registration, death registration, certificate verification, and application tracking.',
      'Registration within forty five days of birth is completely free.',
    ],
  ],
];

function splitIntoSpeechChunks(text: string, maxLen = 115): string[] {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  const rawParts = cleaned
    .split(/(?<=[।.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  for (const part of rawParts) {
    if (part.length <= maxLen) {
      chunks.push(part);
    } else {
      const subParts = part
        .split(/(?<=[,;:])\s+/)
        .map((s) => s.trim())
        .filter(Boolean);
      for (const sub of subParts) {
        if (sub.length <= maxLen) {
          chunks.push(sub);
          continue;
        }
        const words = sub.split(' ');
        let buf = '';
        for (const w of words) {
          if ((buf + ' ' + w).trim().length > maxLen) {
            if (buf.trim()) chunks.push(buf.trim());
            buf = w;
          } else {
            buf = buf ? `${buf} ${w}` : w;
          }
        }
        if (buf.trim()) chunks.push(buf.trim());
      }
    }
  }
  return chunks.slice(0, 14);
}

function extractMainReadableText(): string {
  if (typeof window === 'undefined') return '';
  const selected = window.getSelection?.()?.toString().trim();
  if (selected && selected.length >= 6) return selected.slice(0, 900);

  const mainEl = document.getElementById('main-content');
  if (!mainEl) return document.title;

  const nodes = mainEl.querySelectorAll('h1, h2, h3, p');
  const pieces: string[] = [];
  const seen = new Set<string>();
  let charCount = 0;

  for (const node of nodes) {
    const el = node as HTMLElement;
    const hiddenAncestor = el.closest('[aria-hidden="true"]');
    if (hiddenAncestor && mainEl.contains(hiddenAncestor)) continue;
    if (el.closest('[data-a11y-ui="true"]')) continue;
    if (el.offsetParent === null) continue;

    const txt = (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();
    if (!txt || txt.length < 3 || seen.has(txt)) continue;
    seen.add(txt);
    pieces.push(txt);
    charCount += txt.length;
    if (charCount >= 950) break;
  }

  return pieces.map((p) => (/[।.!?]$/.test(p) ? p : `${p}.`)).join(' ');
}

function getEnglishFallbackChunks(pathname: string): string[] {
  const matched = ROUTE_EN_FALLBACK.find(
    ([prefix]) => prefix !== '/' && (pathname === prefix || pathname.startsWith(`${prefix}/`)),
  );
  if (matched) return matched[1];
  return ROUTE_EN_FALLBACK[ROUTE_EN_FALLBACK.length - 1]?.[1] ?? [];
}

/**
 * Non-obstructing pointer-tracking reading guide overlay.
 */
function ReadingGuideOverlay({ active }: { active: boolean }) {
  const [yPos, setYPos] = React.useState(260);

  React.useEffect(() => {
    if (!active) return undefined;
    const onMove = (e: PointerEvent) => {
      setYPos(e.clientY);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [active]);

  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      data-a11y-ui="true"
      className="no-print pointer-events-none fixed inset-x-0 z-50"
      style={{ top: `${Math.max(0, yPos - 22)}px` }}
    >
      <div className="h-[44px] w-full border-y border-[#B8892B]/65 bg-[#FFEB3B]/[0.11] shadow-[0_2px_10px_rgba(0,56,43,0.12)]" />
      <div className="h-[2.5px] w-full bg-[#005844]/85" />
    </div>
  );
}

const FAB_POS_STORAGE_KEY = 'bdris.a11y.fabPos.v1';
const FAB_EDGE_PAD = 12;
const FAB_DRAG_THRESHOLD_PX = 6;

interface NormalizedFabPos {
  rx: number;
  ry: number;
}

const fabPosListeners = new Set<() => void>();
let cachedFabPosRaw: string | null = null;
let cachedFabPos: NormalizedFabPos | null = null;

function subscribeFabPos(callback: () => void) {
  fabPosListeners.add(callback);
  return () => {
    fabPosListeners.delete(callback);
  };
}

function getFabPosSnapshot(): NormalizedFabPos | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(FAB_POS_STORAGE_KEY);
    if (raw === cachedFabPosRaw) return cachedFabPos;
    cachedFabPosRaw = raw;
    if (!raw) {
      cachedFabPos = null;
      return null;
    }
    const parsed = JSON.parse(raw) as Partial<NormalizedFabPos>;
    if (
      typeof parsed.rx === 'number' &&
      Number.isFinite(parsed.rx) &&
      typeof parsed.ry === 'number' &&
      Number.isFinite(parsed.ry)
    ) {
      cachedFabPos = {
        rx: Math.max(0, Math.min(1, parsed.rx)),
        ry: Math.max(0, Math.min(1, parsed.ry)),
      };
      return cachedFabPos;
    }
    cachedFabPos = null;
    return null;
  } catch {
    return null;
  }
}

function getFabPosServerSnapshot(): NormalizedFabPos | null {
  return null;
}

function saveFabPos(pos: NormalizedFabPos) {
  const clamped: NormalizedFabPos = {
    rx: Math.max(0, Math.min(1, pos.rx)),
    ry: Math.max(0, Math.min(1, pos.ry)),
  };
  const serialized = JSON.stringify(clamped);
  cachedFabPosRaw = serialized;
  cachedFabPos = clamped;
  try {
    window.localStorage.setItem(FAB_POS_STORAGE_KEY, serialized);
  } catch {
    // Ignore storage quota errors
  }
  fabPosListeners.forEach((cb) => cb());
}

function clearFabPos() {
  cachedFabPosRaw = null;
  cachedFabPos = null;
  try {
    window.localStorage.removeItem(FAB_POS_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  fabPosListeners.forEach((cb) => cb());
}

function subscribeDesktopMedia(callback: () => void) {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const mq = window.matchMedia('(min-width: 1024px)');
  mq.addEventListener?.('change', callback);
  return () => mq.removeEventListener?.('change', callback);
}

function getDesktopMediaSnapshot(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(min-width: 1024px)').matches;
}

function getDesktopMediaServerSnapshot(): boolean {
  return false;
}

function subscribeWebSpeechSupport() {
  return () => {};
}

function getWebSpeechSupportSnapshot(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

function getWebSpeechSupportServerSnapshot(): boolean {
  return true;
}

function resolveFabCoords(pos: NormalizedFabPos, size: number) {
  const maxX = Math.max(FAB_EDGE_PAD, window.innerWidth - size - FAB_EDGE_PAD);
  const maxY = Math.max(FAB_EDGE_PAD, window.innerHeight - size - FAB_EDGE_PAD);
  return {
    left: Math.round(FAB_EDGE_PAD + pos.rx * (maxX - FAB_EDGE_PAD)),
    top: Math.round(FAB_EDGE_PAD + pos.ry * (maxY - FAB_EDGE_PAD)),
  };
}

interface ShortcutsModalPortalBodyProps {
  open: boolean;
  isExiting: boolean;
  finishExit: () => void;
  children: React.ReactNode;
}

function ShortcutsModalPortalBody({
  open,
  isExiting,
  finishExit,
  children,
}: ShortcutsModalPortalBodyProps) {
  const overlayRef = React.useRef<HTMLDivElement | null>(null);
  const panelRef = React.useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const panel = panelRef.current;
      const overlay = overlayRef.current;
      if (!panel) return;
      gsap.killTweensOf([panel, overlay].filter(Boolean));

      if (open) {
        if (isFormalMotionReduced()) {
          gsap.set(panel, { opacity: 1, y: 0, scale: 1 });
          if (overlay) gsap.set(overlay, { opacity: 1 });
          return;
        }
        const tl = gsap.timeline();
        if (overlay) {
          tl.fromTo(overlay, { opacity: 0 }, { opacity: 1, duration: 0.24, ease: 'power2.out' }, 0);
        }
        tl.fromTo(
          panel,
          { opacity: 0, y: -20, scale: 0.96 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.3,
            ease: GSAP_EASE,
            clearProps: 'transform',
          },
          0.02,
        );
      } else if (isExiting) {
        const tl = gsap.timeline({ onComplete: finishExit });
        tl.to(panel, { opacity: 0, y: -14, scale: 0.965, duration: 0.22, ease: 'power2.in' }, 0);
        if (overlay) {
          tl.to(overlay, { opacity: 0, duration: 0.2, ease: 'power2.in' }, 0.02);
        }
      }
    },
    { dependencies: [open, isExiting] },
  );

  return (
    <>
      <DialogPrimitive.Overlay
        ref={overlayRef}
        forceMount
        data-a11y-ui="true"
        style={{ opacity: 0 }}
        className={cn(
          'no-print fixed inset-0 z-50 bg-[#081A14]/60 backdrop-blur-[2px]',
          isExiting && 'pointer-events-none',
        )}
      />
      <DialogPrimitive.Content
        forceMount
        data-a11y-ui="true"
        className={cn(
          'no-print fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 -translate-y-1/2 outline-none',
          isExiting && 'pointer-events-none',
        )}
      >
        <div
          ref={panelRef}
          style={{ opacity: 0 }}
          className="border-border-subtle bg-surface text-text-primary max-h-[85vh] overflow-hidden rounded-[var(--radius-xl)] border shadow-[var(--shadow-dock)] will-change-transform [html[data-contrast=high]_&]:border-2 [html[data-contrast=high]_&]:border-white"
        >
          {children}
        </div>
      </DialogPrimitive.Content>
    </>
  );
}

/**
 * Sovereign Accessibility Control Ribbon + Draggable Floating FAB + Mini Voice Player:
 * - Unfolds cleanly beneath the header WITHOUT darkening or blocking the live website
 * - Hybrid Bangla TTS:
 *     * Bangla mode: Studio offline Bangladeshi Bangla MP3 narration (/audio/bn/*.mp3) so
 *       Windows Chrome & every browser speaks genuine Bangla immediately with synced Bangla
 *       captions, millisecond Pause/Resume, live 0.85x/1x/1.2x speed, and smooth progress;
 *       plus optional native browser Bangla voice (Edge/Android) when installed.
 *     * English mode: Live #main-content Web Speech reader with local OS voice priority.
 * - Floating Mini Audio Bar stays docked unobtrusively when ribbon is folded during playback.
 */
export function AccessibilitySuite() {
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations('a11ySuite');
  const {
    locale,
    fontSizePx,
    fontSizePercent,
    visualColorMode,
    bigCursor,
    highlightLinks,
    showHeadings,
    readingGuide,
    textSpacing,
    reduceMotion,
    easyBangla,
    hideFloatingFab,
    activeA11yCount,
    activePreset,
    a11yPanelOpen,
    setA11yPanelOpen,
    shortcutsOpen,
    setShortcutsOpen,
    setVisualColorMode,
    applyPreset,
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
  } = usePreferences();

  const ribbonRef = React.useRef<HTMLElement | null>(null);
  const fabWrapperRef = React.useRef<HTMLDivElement | null>(null);
  const fabBtnRef = React.useRef<HTMLButtonElement | null>(null);
  const miniBarRef = React.useRef<HTMLDivElement | null>(null);
  const [statusMessage, setStatusMessage] = React.useState('');
  const [isDraggingFab, setIsDraggingFab] = React.useState(false);
  const isDesktopViewport = React.useSyncExternalStore(
    subscribeDesktopMedia,
    getDesktopMediaSnapshot,
    getDesktopMediaServerSnapshot,
  );
  const hasWebSpeechSupport = React.useSyncExternalStore(
    subscribeWebSpeechSupport,
    getWebSpeechSupportSnapshot,
    getWebSpeechSupportServerSnapshot,
  );
  const [advancedToggleOverride, setAdvancedToggleOverride] = React.useState<boolean | null>(null);
  const isAdvancedOpen = advancedToggleOverride ?? isDesktopViewport;

  const savedFabPos = React.useSyncExternalStore(
    subscribeFabPos,
    getFabPosSnapshot,
    getFabPosServerSnapshot,
  );
  const dragStateRef = React.useRef<{
    pointerId: number;
    startClientX: number;
    startClientY: number;
    originLeft: number;
    originTop: number;
    size: number;
    moved: boolean;
  } | null>(null);
  const suppressFabClickRef = React.useRef(false);

  // Hybrid TTS State (supports both Offline Studio Bangla MP3 & Live Browser Web Speech)
  const [voices, setVoices] = React.useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = React.useState<string>('auto');
  const [speechRate, setSpeechRate] = React.useState<number>(1.0);
  const [ttsStatus, setTtsStatus] = React.useState<'idle' | 'speaking' | 'paused'>('idle');
  const [activeEngine, setActiveEngine] = React.useState<'studio-bn' | 'web-speech'>('studio-bn');
  const [captions, setCaptions] = React.useState<string[]>([]);
  const [audioClips, setAudioClips] = React.useState<readonly BnNarrationClip[]>([]);
  const [chunkIndex, setChunkIndex] = React.useState(0);
  const [clipProgress, setClipProgress] = React.useState(0);
  const [ttsError, setTtsError] = React.useState<string | null>(null);

  const audioElRef = React.useRef<HTMLAudioElement | null>(null);
  const activeUtteranceRef = React.useRef<SpeechSynthesisUtterance | null>(null);
  const speakSessionRef = React.useRef(0);
  const startTimerRef = React.useRef<number | null>(null);
  const watchdogTimerRef = React.useRef<number | null>(null);
  const keepAliveRef = React.useRef<number | null>(null);

  const clearTtsTimers = React.useCallback(() => {
    if (startTimerRef.current) {
      window.clearTimeout(startTimerRef.current);
      startTimerRef.current = null;
    }
    if (watchdogTimerRef.current) {
      window.clearTimeout(watchdogTimerRef.current);
      watchdogTimerRef.current = null;
    }
    if (keepAliveRef.current) {
      window.clearInterval(keepAliveRef.current);
      keepAliveRef.current = null;
    }
  }, []);

  const stopAudioElement = React.useCallback(() => {
    const audio = audioElRef.current;
    if (!audio) return;
    audio.onended = null;
    audio.ontimeupdate = null;
    audio.onerror = null;
    audio.pause();
    audio.currentTime = 0;
  }, []);

  const stopSpeech = React.useCallback(() => {
    speakSessionRef.current += 1;
    clearTtsTimers();
    stopAudioElement();
    activeUtteranceRef.current = null;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setTtsStatus('idle');
    setChunkIndex(0);
    setClipProgress(0);
  }, [clearTtsTimers, stopAudioElement]);

  // Keep ribbon docked cleanly below sticky header without yanking user's scroll position
  // (No scroll-to-top jump needed because #bdris-a11y-ribbon is sticky below the navigation bar.)

  // Close top ribbon cleanly on Escape (unless Shortcuts modal is currently open on top)
  React.useEffect(() => {
    if (!a11yPanelOpen || shortcutsOpen) return undefined;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setA11yPanelOpen(false);
      }
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [a11yPanelOpen, shortcutsOpen, setA11yPanelOpen]);

  // Load installed browser/OS speech voices reliably (async on Chrome/Edge)
  React.useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return undefined;
    const syncVoices = () => {
      const list = window.speechSynthesis.getVoices();
      if (list.length > 0) setVoices(list);
    };
    syncVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', syncVoices);
    const poll = window.setTimeout(syncVoices, 350);
    return () => {
      window.clearTimeout(poll);
      window.speechSynthesis.removeEventListener?.('voiceschanged', syncVoices);
    };
  }, []);

  // Stop speech cleanly on route or locale change (cleanup avoids synchronous setState in effect)
  React.useEffect(() => {
    return () => {
      speakSessionRef.current += 1;
      clearTtsTimers();
      stopAudioElement();
      activeUtteranceRef.current = null;
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setTtsStatus('idle');
      setChunkIndex(0);
      setClipProgress(0);
      setTtsError(null);
    };
  }, [pathname, locale, clearTtsTimers, stopAudioElement]);

  const bnVoices = React.useMemo(
    () => voices.filter((v) => v.lang.toLowerCase().startsWith('bn')),
    [voices],
  );
  const enVoices = React.useMemo(
    () => voices.filter((v) => v.lang.toLowerCase().startsWith('en')),
    [voices],
  );

  // Resolve whether to use Studio Offline Bangla MP3 or Live Web Speech
  const resolveEngineAndVoice = React.useCallback(
    (overrideURI?: string) => {
      const targetURI = overrideURI ?? selectedVoiceURI;
      const liveVoices =
        voices.length > 0
          ? voices
          : typeof window !== 'undefined' && 'speechSynthesis' in window
            ? window.speechSynthesis.getVoices()
            : [];

      const liveBn = liveVoices.filter((v) => v.lang.toLowerCase().startsWith('bn'));
      const liveEn = liveVoices.filter((v) => v.lang.toLowerCase().startsWith('en'));
      const localEn = liveEn.filter((v) => v.localService);

      const pickAlt = (chosen: SpeechSynthesisVoice | null): SpeechSynthesisVoice | null => {
        const pool = [...localEn, ...liveEn, ...liveVoices];
        return pool.find((v) => v.voiceURI !== chosen?.voiceURI) ?? null;
      };

      // Explicit Studio Bangla Audio choice
      if (targetURI === 'studio-bn') {
        return {
          engine: 'studio-bn' as const,
          voice: null,
          alternateVoice: null,
        };
      }

      // Auto mode in Bangla: ALWAYS use crisp offline Bangladeshi Bangla MP3 audio
      // so Windows Chrome & every browser speaks genuine natural Bangla immediately!
      if (locale === 'bn' && targetURI === 'auto') {
        return {
          engine: 'studio-bn' as const,
          voice: null,
          alternateVoice: null,
        };
      }

      // Specific browser voice chosen manually
      if (targetURI !== 'auto') {
        const manual = liveVoices.find((v) => v.voiceURI === targetURI) ?? null;
        if (manual) {
          return {
            engine: 'web-speech' as const,
            voice: manual,
            alternateVoice: pickAlt(manual),
          };
        }
      }

      // English mode (or fallback): pick clearest local OS English voice for 0ms offline reliability
      const preferredEn =
        localEn.find((v) => /zira|aria|jenny|natural|david/i.test(v.name)) ??
        localEn[0] ??
        liveEn.find((v) => /google|zira|natural/i.test(v.name)) ??
        liveEn[0] ??
        liveBn[0] ??
        liveVoices[0] ??
        null;

      return {
        engine: 'web-speech' as const,
        voice: preferredEn,
        alternateVoice: pickAlt(preferredEn),
      };
    },
    [voices, selectedVoiceURI, locale],
  );

  // ENGINE A: Studio Offline Bangladeshi Bangla Audio Player (HTMLAudioElement)
  const playStudioBnFromIndex = React.useCallback(
    (clips: readonly BnNarrationClip[], startIdx: number, rate: number) => {
      if (typeof window === 'undefined' || clips.length === 0) return;
      if (startIdx >= clips.length) {
        stopSpeech();
        return;
      }

      const sessionId = ++speakSessionRef.current;
      clearTtsTimers();
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      stopAudioElement();
      setTtsError(null);
      setActiveEngine('studio-bn');

      const playClip = (idx: number) => {
        if (speakSessionRef.current !== sessionId) return;
        if (idx >= clips.length) {
          stopSpeech();
          return;
        }
        const clip = clips[idx];
        if (!clip) {
          stopSpeech();
          return;
        }

        if (!audioElRef.current) {
          audioElRef.current = new Audio();
        }
        const audio = audioElRef.current;
        audio.onended = null;
        audio.ontimeupdate = null;
        audio.onerror = null;

        setChunkIndex(idx);
        setClipProgress(0);
        setTtsStatus('speaking');

        audio.src = clip.src;
        audio.playbackRate = rate;

        audio.ontimeupdate = () => {
          if (speakSessionRef.current !== sessionId) return;
          if (audio.duration && Number.isFinite(audio.duration) && audio.duration > 0) {
            setClipProgress(Math.min(1, audio.currentTime / audio.duration));
          }
        };

        audio.onended = () => {
          if (speakSessionRef.current !== sessionId) return;
          setClipProgress(1);
          playClip(idx + 1);
        };

        audio.onerror = () => {
          if (speakSessionRef.current !== sessionId) return;
          setTtsError(t('tts.playbackError'));
          stopSpeech();
        };

        audio.play().catch(() => {
          if (speakSessionRef.current !== sessionId) return;
          setTtsError(t('tts.playbackError'));
          stopSpeech();
        });
      };

      playClip(startIdx);
    },
    [clearTtsTimers, stopAudioElement, stopSpeech, t],
  );

  // ENGINE B: Live Browser Web Speech (English pages & native Bangla browser voices)
  const playWebSpeechFromIndex = React.useCallback(
    (
      queue: string[],
      startIdx: number,
      primaryVoice: SpeechSynthesisVoice | null,
      alternateVoice: SpeechSynthesisVoice | null,
      rate: number,
    ) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      if (startIdx >= queue.length) {
        stopSpeech();
        return;
      }

      const sessionId = ++speakSessionRef.current;
      clearTtsTimers();
      stopAudioElement();
      setTtsError(null);
      setActiveEngine('web-speech');

      const synth = window.speechSynthesis;
      const needsCancel = synth.speaking || synth.paused || synth.pending;
      if (needsCancel) {
        synth.cancel();
      }

      const speakChunk = (
        idx: number,
        activeVoice: SpeechSynthesisVoice | null,
        hasRetried: boolean,
      ) => {
        if (speakSessionRef.current !== sessionId) return;
        if (idx >= queue.length) {
          stopSpeech();
          return;
        }

        const text = queue[idx];
        if (!text) {
          speakChunk(idx + 1, activeVoice, false);
          return;
        }

        if (watchdogTimerRef.current) {
          window.clearTimeout(watchdogTimerRef.current);
          watchdogTimerRef.current = null;
        }
        if (keepAliveRef.current) {
          window.clearInterval(keepAliveRef.current);
          keepAliveRef.current = null;
        }

        setChunkIndex(idx);
        setClipProgress(0);
        setTtsStatus('speaking');

        let started = false;
        const utterance = new SpeechSynthesisUtterance(text);
        if (activeVoice) {
          utterance.voice = activeVoice;
          utterance.lang = activeVoice.lang;
        } else {
          utterance.lang = locale === 'en' ? 'en-US' : 'bn-BD';
        }
        utterance.rate = rate;
        utterance.pitch = 1.0;
        utterance.volume = 1.0;

        const recoverOrAdvance = () => {
          if (speakSessionRef.current !== sessionId) return;
          if (!hasRetried && alternateVoice && alternateVoice.voiceURI !== activeVoice?.voiceURI) {
            synth.cancel();
            startTimerRef.current = window.setTimeout(() => {
              if (speakSessionRef.current !== sessionId) return;
              speakChunk(idx, alternateVoice, true);
            }, 90);
            return;
          }
          if (idx + 1 < queue.length) {
            speakChunk(idx + 1, activeVoice, false);
          } else {
            setTtsError(t('tts.playbackError'));
            stopSpeech();
          }
        };

        utterance.onstart = () => {
          if (speakSessionRef.current !== sessionId) return;
          started = true;
          if (watchdogTimerRef.current) {
            window.clearTimeout(watchdogTimerRef.current);
            watchdogTimerRef.current = null;
          }
          if (activeVoice && !activeVoice.localService) {
            keepAliveRef.current = window.setInterval(() => {
              if (speakSessionRef.current === sessionId && synth.speaking && !synth.paused) {
                synth.pause();
                synth.resume();
              }
            }, 10000);
          }
        };

        utterance.onend = () => {
          if (speakSessionRef.current !== sessionId) return;
          if (watchdogTimerRef.current) {
            window.clearTimeout(watchdogTimerRef.current);
            watchdogTimerRef.current = null;
          }
          if (keepAliveRef.current) {
            window.clearInterval(keepAliveRef.current);
            keepAliveRef.current = null;
          }
          setClipProgress(1);
          speakChunk(idx + 1, activeVoice, false);
        };

        utterance.onerror = (ev) => {
          if (speakSessionRef.current !== sessionId) return;
          if (watchdogTimerRef.current) {
            window.clearTimeout(watchdogTimerRef.current);
            watchdogTimerRef.current = null;
          }
          if (ev.error === 'interrupted' || ev.error === 'canceled') return;
          recoverOrAdvance();
        };

        activeUtteranceRef.current = utterance;
        synth.speak(utterance);

        watchdogTimerRef.current = window.setTimeout(() => {
          if (speakSessionRef.current !== sessionId || started) return;
          recoverOrAdvance();
        }, 2500);
      };

      if (needsCancel) {
        startTimerRef.current = window.setTimeout(() => {
          if (speakSessionRef.current !== sessionId) return;
          speakChunk(startIdx, primaryVoice, false);
        }, 90);
      } else {
        speakChunk(startIdx, primaryVoice, false);
      }
    },
    [locale, stopSpeech, clearTtsTimers, stopAudioElement, t],
  );

  const startPlayback = React.useCallback(
    (overrideURI?: string, startAt = 0, rateOverride?: number) => {
      const { engine, voice, alternateVoice } = resolveEngineAndVoice(overrideURI);
      const effectiveRate = rateOverride ?? speechRate;

      if (engine === 'studio-bn') {
        const clips = getBnAudioClipsForRoute(pathname);
        const safeIdx = Math.max(0, Math.min(clips.length - 1, startAt));
        setAudioClips(clips);
        setCaptions(clips.map((c) => c.caption));
        setStatusMessage(t('speechStarted'));
        playStudioBnFromIndex(clips, safeIdx, effectiveRate);
        return;
      }

      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setStatusMessage(t('speechUnsupported'));
        return;
      }

      const domChunks = splitIntoSpeechChunks(extractMainReadableText());
      const queue = domChunks.length > 0 ? domChunks : getEnglishFallbackChunks(pathname);
      if (queue.length === 0) return;

      const safeIdx = Math.max(0, Math.min(queue.length - 1, startAt));
      setAudioClips([]);
      setCaptions(queue);
      setStatusMessage(t('speechStarted'));
      playWebSpeechFromIndex(queue, safeIdx, voice, alternateVoice, effectiveRate);
    },
    [pathname, speechRate, resolveEngineAndVoice, playStudioBnFromIndex, playWebSpeechFromIndex, t],
  );

  const handleStartOrTogglePlay = () => {
    if (ttsStatus === 'speaking') {
      if (activeEngine === 'studio-bn' && audioElRef.current) {
        audioElRef.current.pause();
      } else {
        speakSessionRef.current += 1;
        clearTtsTimers();
        activeUtteranceRef.current = null;
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          window.speechSynthesis.cancel();
        }
      }
      setTtsStatus('paused');
      setStatusMessage(t('tts.pausedStatus'));
      return;
    }

    if (ttsStatus === 'paused') {
      if (activeEngine === 'studio-bn' && audioElRef.current && audioElRef.current.src) {
        audioElRef.current.playbackRate = speechRate;
        audioElRef.current
          .play()
          .then(() => {
            setTtsStatus('speaking');
            setStatusMessage(t('speechStarted'));
          })
          .catch(() => {
            startPlayback(undefined, chunkIndex);
          });
        return;
      }
      if (captions.length > 0) {
        const { voice, alternateVoice } = resolveEngineAndVoice();
        setStatusMessage(t('speechStarted'));
        playWebSpeechFromIndex(captions, chunkIndex, voice, alternateVoice, speechRate);
        return;
      }
    }

    startPlayback(undefined, 0);
  };

  const handleStepSentence = (delta: number) => {
    const total = activeEngine === 'studio-bn' ? audioClips.length : captions.length;
    if (total === 0) return;
    const nextIdx = Math.max(0, Math.min(total - 1, chunkIndex + delta));
    if (activeEngine === 'studio-bn' && audioClips.length > 0) {
      playStudioBnFromIndex(audioClips, nextIdx, speechRate);
    } else if (captions.length > 0) {
      const { voice, alternateVoice } = resolveEngineAndVoice();
      playWebSpeechFromIndex(captions, nextIdx, voice, alternateVoice, speechRate);
    }
  };

  const handleRateChange = (nextRate: number) => {
    setSpeechRate(nextRate);
    if (ttsStatus === 'speaking') {
      if (activeEngine === 'studio-bn' && audioElRef.current) {
        // Real-time smooth playbackRate change without restarting the Bangla sentence!
        audioElRef.current.playbackRate = nextRate;
      } else if (captions.length > 0) {
        const { voice, alternateVoice } = resolveEngineAndVoice();
        playWebSpeechFromIndex(captions, chunkIndex, voice, alternateVoice, nextRate);
      }
    }
  };

  const handleVoiceChange = (nextVoiceURI: string) => {
    setSelectedVoiceURI(nextVoiceURI);
    setTtsError(null);
    if (ttsStatus === 'speaking') {
      startPlayback(nextVoiceURI, 0);
    }
  };

  // Global non-conflicting Alt+Shift keyboard shortcuts (skipped inside text inputs)
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!e.altKey || !e.shiftKey || e.ctrlKey || e.metaKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      const key = e.key.toLowerCase();
      if (key === 'a') {
        e.preventDefault();
        setA11yPanelOpen(!a11yPanelOpen);
      } else if (key === 'k') {
        e.preventDefault();
        setShortcutsOpen(!shortcutsOpen);
      } else if (key === 'h') {
        e.preventDefault();
        router.push('/');
      } else if (key === 'b') {
        e.preventDefault();
        router.push('/services/birth');
      } else if (key === 'v') {
        e.preventDefault();
        router.push('/verify');
      } else if (key === 't') {
        e.preventDefault();
        router.push('/track');
      } else if (key === 's') {
        e.preventDefault();
        router.push('/services');
      } else if (key === 'd') {
        e.preventDefault();
        router.push('/dashboard');
      } else if (key === 'l') {
        e.preventDefault();
        router.push('/login');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [a11yPanelOpen, setA11yPanelOpen, shortcutsOpen, setShortcutsOpen, router]);

  const handleReset = () => {
    stopSpeech();
    clearFabPos();
    resetAllAccessibility();
    setStatusMessage(t('resetDone'));
  };

  const handleDockFab = (preset: 'bottomRight' | 'left' | 'right' | 'reset') => {
    if (preset === 'reset') {
      clearFabPos();
      setStatusMessage(t('fabPosResetDone'));
      return;
    }
    if (preset === 'left') {
      saveFabPos({ rx: 0, ry: 0.88 });
      setStatusMessage(t('fabDockLeft'));
    } else if (preset === 'right') {
      saveFabPos({ rx: 1, ry: 0.5 });
      setStatusMessage(t('fabDockRight'));
    } else {
      saveFabPos({ rx: 1, ry: 0.94 });
      setStatusMessage(t('fabDockBottomRight'));
    }
  };

  const presets: {
    id: AccessibilityPreset;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'senior', icon: UserCheck },
    { id: 'lowVision', icon: Glasses },
    { id: 'easyRead', icon: Sparkles },
  ];

  const colorModes: {
    id: VisualColorMode;
    swatchBg: string;
    swatchAccent: string;
  }[] = [
    { id: 'default', swatchBg: '#FFFFFF', swatchAccent: '#005844' },
    { id: 'high', swatchBg: '#080D0B', swatchAccent: '#7CFFB2' },
    { id: 'monochrome', swatchBg: '#2B2F30', swatchAccent: '#D1D5DB' },
    { id: 'invert', swatchBg: '#121E36', swatchAccent: '#FCD34D' },
  ];

  const readingToggles = [
    { id: 'bigCursor', active: bigCursor, onToggle: toggleBigCursor, icon: MousePointer2 },
    { id: 'highlightLinks', active: highlightLinks, onToggle: toggleHighlightLinks, icon: Link2 },
    { id: 'showHeadings', active: showHeadings, onToggle: toggleShowHeadings, icon: Heading },
    { id: 'readingGuide', active: readingGuide, onToggle: toggleReadingGuide, icon: BookOpen },
    { id: 'textSpacing', active: textSpacing, onToggle: toggleTextSpacing, icon: Space },
    { id: 'reduceMotion', active: reduceMotion, onToggle: toggleReduceMotion, icon: PauseCircle },
  ] as const;

  const currentCaption = captions[chunkIndex] ?? '';
  const totalChunks = Math.max(1, captions.length);
  const overallProgressPercent =
    ttsStatus === 'idle'
      ? 0
      : Math.min(
          100,
          Math.max(
            6,
            Math.round(
              ((chunkIndex + (activeEngine === 'studio-bn' ? clipProgress : 0.65)) / totalChunks) *
                100,
            ),
          ),
        );

  const showFloatingMiniBar = ttsStatus !== 'idle' && !a11yPanelOpen;
  const shouldShowFab = !a11yPanelOpen && !hideFloatingFab;
  const isBirthServiceRoute = pathname === '/services/birth';

  const fabPresence = useAnimatedPresence(shouldShowFab);
  const ribbonPresence = useAnimatedPresence(a11yPanelOpen);
  const miniBarPresence = useAnimatedPresence(showFloatingMiniBar);
  const shortcutsPresence = useAnimatedPresence(shortcutsOpen);

  // Sync Draggable FAB coordinates cleanly on mount, resize & orientationchange (always clamped inside viewport)
  React.useLayoutEffect(() => {
    const wrapper = fabWrapperRef.current;
    if (!wrapper || !fabPresence.mounted) return;
    if (!savedFabPos) {
      wrapper.style.left = '';
      wrapper.style.top = '';
      wrapper.style.right = '';
      wrapper.style.bottom = '';
      wrapper.style.transform = '';
      return;
    }
    const size = wrapper.offsetWidth || (window.innerWidth >= 640 ? 54 : 46);
    const { left, top } = resolveFabCoords(savedFabPos, size);
    wrapper.style.right = 'auto';
    wrapper.style.bottom = 'auto';
    wrapper.style.left = `${left}px`;
    wrapper.style.top = `${top}px`;
    wrapper.style.transform = 'none';
  }, [savedFabPos, fabPresence.mounted]);

  React.useEffect(() => {
    if (!savedFabPos) return undefined;
    const clampToViewport = () => {
      const wrapper = fabWrapperRef.current;
      if (!wrapper) return;
      const size = wrapper.offsetWidth || (window.innerWidth >= 640 ? 54 : 46);
      const { left, top } = resolveFabCoords(savedFabPos, size);
      wrapper.style.right = 'auto';
      wrapper.style.bottom = 'auto';
      wrapper.style.left = `${left}px`;
      wrapper.style.top = `${top}px`;
      wrapper.style.transform = 'none';
    };
    window.addEventListener('resize', clampToViewport, { passive: true });
    window.addEventListener('orientationchange', clampToViewport, { passive: true });
    return () => {
      window.removeEventListener('resize', clampToViewport);
      window.removeEventListener('orientationchange', clampToViewport);
    };
  }, [savedFabPos]);

  const handleFabPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const wrapper = fabWrapperRef.current;
    if (!wrapper) return;
    const rect = wrapper.getBoundingClientRect();
    dragStateRef.current = {
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      originLeft: rect.left,
      originTop: rect.top,
      size: rect.width || 54,
      moved: false,
    };
    suppressFabClickRef.current = false;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleFabPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const state = dragStateRef.current;
    const wrapper = fabWrapperRef.current;
    if (!state || !wrapper || state.pointerId !== e.pointerId) return;

    const dx = e.clientX - state.startClientX;
    const dy = e.clientY - state.startClientY;

    if (!state.moved && Math.hypot(dx, dy) >= FAB_DRAG_THRESHOLD_PX) {
      state.moved = true;
      suppressFabClickRef.current = true;
      setIsDraggingFab(true);
    }

    if (!state.moved) return;

    const maxX = Math.max(FAB_EDGE_PAD, window.innerWidth - state.size - FAB_EDGE_PAD);
    const maxY = Math.max(FAB_EDGE_PAD, window.innerHeight - state.size - FAB_EDGE_PAD);
    const nextLeft = Math.max(FAB_EDGE_PAD, Math.min(maxX, state.originLeft + dx));
    const nextTop = Math.max(FAB_EDGE_PAD, Math.min(maxY, state.originTop + dy));

    wrapper.style.right = 'auto';
    wrapper.style.bottom = 'auto';
    wrapper.style.left = `${Math.round(nextLeft)}px`;
    wrapper.style.top = `${Math.round(nextTop)}px`;
    wrapper.style.transform = 'none';
  };

  const finishFabPointer = (e: React.PointerEvent<HTMLButtonElement>) => {
    const state = dragStateRef.current;
    const wrapper = fabWrapperRef.current;
    if (!state || state.pointerId !== e.pointerId) return;
    dragStateRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (state.moved && wrapper) {
      const rect = wrapper.getBoundingClientRect();
      const availW = Math.max(1, window.innerWidth - state.size - FAB_EDGE_PAD * 2);
      const availH = Math.max(1, window.innerHeight - state.size - FAB_EDGE_PAD * 2);
      saveFabPos({
        rx: (rect.left - FAB_EDGE_PAD) / availW,
        ry: (rect.top - FAB_EDGE_PAD) / availH,
      });
      setIsDraggingFab(false);
    }
  };

  const handleFabClick = () => {
    if (suppressFabClickRef.current) {
      suppressFabClickRef.current = false;
      return;
    }
    setA11yPanelOpen(true);
  };

  // Draggable Floating FAB — Smooth GSAP Scale/Fade In & Out
  useGSAP(
    () => {
      const btn = fabBtnRef.current;
      if (!btn || !fabPresence.mounted) return;
      gsap.killTweensOf(btn);

      if (shouldShowFab) {
        if (isFormalMotionReduced()) {
          gsap.set(btn, { opacity: 1, scale: 1 });
          return;
        }
        gsap.fromTo(
          btn,
          { opacity: 0, scale: 0.72 },
          {
            opacity: 1,
            scale: 1,
            duration: 0.3,
            ease: GSAP_EASE,
            clearProps: 'transform',
          },
        );
      } else if (fabPresence.isExiting) {
        gsap.to(btn, {
          opacity: 0,
          scale: 0.72,
          duration: 0.22,
          ease: 'power2.in',
          onComplete: fabPresence.finishExit,
        });
      }
    },
    { dependencies: [shouldShowFab, fabPresence.mounted, fabPresence.isExiting] },
  );

  // Sovereign Sticky Accessibility Control Ribbon — Smooth, Unmistakable GSAP Open & Close
  useGSAP(
    () => {
      const el = ribbonRef.current;
      if (!el || !ribbonPresence.mounted) return;
      const cards = el.querySelectorAll('[data-ribbon-card="true"]');
      const headerStrip = el.querySelector('[data-ribbon-header="true"]');
      gsap.killTweensOf([el, headerStrip, ...Array.from(cards)].filter(Boolean));

      if (a11yPanelOpen) {
        if (isFormalMotionReduced()) {
          gsap.set(el, { height: 'auto', opacity: 1, y: 0, overflow: 'visible' });
          if (headerStrip) gsap.set(headerStrip, { opacity: 1, y: 0 });
          if (cards.length > 0) gsap.set(cards, { opacity: 1, y: 0, scale: 1 });
          return;
        }
        const tl = gsap.timeline({
          onComplete: () => {
            ScrollTrigger.refresh();
          },
        });
        tl.fromTo(
          el,
          { height: 0, opacity: 0, y: -14, overflow: 'hidden' },
          {
            height: 'auto',
            opacity: 1,
            y: 0,
            duration: 0.42,
            ease: GSAP_EASE,
            clearProps: 'height,overflow,transform',
          },
          0,
        );
        if (headerStrip) {
          tl.fromTo(
            headerStrip,
            { y: -10, opacity: 0.5 },
            { y: 0, opacity: 1, duration: 0.3, ease: GSAP_EASE, clearProps: 'transform,opacity' },
            0.03,
          );
        }
        if (cards.length > 0) {
          tl.fromTo(
            cards,
            { opacity: 0, y: 18, scale: 0.98 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.34,
              stagger: 0.06,
              ease: GSAP_EASE,
              clearProps: 'transform,opacity',
            },
            0.09,
          );
        }
      } else if (ribbonPresence.isExiting) {
        const currentH = el.offsetHeight;
        const tl = gsap.timeline({
          onComplete: () => {
            ribbonPresence.finishExit();
            ScrollTrigger.refresh();
          },
        });
        if (cards.length > 0) {
          tl.to(cards, { opacity: 0, y: -10, scale: 0.985, duration: 0.17, ease: 'power2.in' }, 0);
        }
        tl.fromTo(
          el,
          { height: currentH, opacity: 1, y: 0, overflow: 'hidden' },
          {
            height: 0,
            opacity: 0,
            y: -12,
            duration: 0.3,
            ease: 'power2.inOut',
          },
          0.04,
        );
      }
    },
    { dependencies: [a11yPanelOpen, ribbonPresence.mounted, ribbonPresence.isExiting] },
  );

  // Floating Mini Voice Bar — Smooth GSAP Slide-Up & Slide-Down
  useGSAP(
    () => {
      const el = miniBarRef.current;
      if (!el || !miniBarPresence.mounted) return;
      gsap.killTweensOf(el);
      if (showFloatingMiniBar) {
        if (isFormalMotionReduced()) {
          gsap.set(el, { opacity: 1, y: 0, scale: 1 });
          return;
        }
        gsap.fromTo(
          el,
          { opacity: 0, y: 24, scale: 0.96 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.3,
            ease: GSAP_EASE,
            clearProps: 'transform',
          },
        );
      } else if (miniBarPresence.isExiting) {
        gsap.to(el, {
          opacity: 0,
          y: 20,
          scale: 0.97,
          duration: 0.2,
          ease: 'power2.in',
          onComplete: miniBarPresence.finishExit,
        });
      }
    },
    { dependencies: [showFloatingMiniBar, miniBarPresence.mounted, miniBarPresence.isExiting] },
  );

  const fabOnLeftHalf = Boolean(savedFabPos && savedFabPos.rx < 0.45);
  const canReadAloud =
    locale === 'bn' && (selectedVoiceURI === 'auto' || selectedVoiceURI === 'studio-bn')
      ? true
      : selectedVoiceURI === 'studio-bn'
        ? true
        : hasWebSpeechSupport;

  return (
    <>
      <ReadingGuideOverlay active={readingGuide} />

      {/* Screen-reader polite announcements */}
      <p className="sr-only" role="status" aria-live="polite">
        {statusMessage}
      </p>

      {/* ========================================================================
          EASY BANGLA ACTIVE BAR (1-click return to standard government Bengali)
         ======================================================================== */}
      {locale === 'bn' && easyBangla ? (
        <div
          role="region"
          data-a11y-ui="true"
          data-easy-bangla-banner="true"
          aria-label={t('easyBanglaToggle')}
          className="no-print border-brand-tint-border bg-brand-tint text-text-primary border-b"
        >
          <div className="bdris-container flex flex-wrap items-center justify-between gap-2 py-2 text-xs sm:text-sm">
            <div className="flex min-w-0 items-center gap-2">
              <Languages className="text-brand-primary h-4 w-4 shrink-0" aria-hidden="true" />
              <p className="font-semibold break-words">{t('easyBanglaBannerText')}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setEasyBangla(false);
                setStatusMessage(t('easyBanglaReturnBtn'));
              }}
              className="border-brand-primary bg-surface text-brand-primary hover:bg-brand-primary hover:text-on-brand inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-bold transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t('easyBanglaReturnBtn')}</span>
            </button>
          </div>
        </div>
      ) : null}

      {/* ========================================================================
          NON-OBSTRUCTIVE FLOATING ACCESSIBILITY FAB
          Mobile (< md): docked bottom-right with safe-area awareness (never overlaps Hero Search!)
          Desktop (md+): restrained right-edge floating control with safe edge spacing.
          Keyboard-accessible position controls + Hide/Show available inside Advanced Accessibility.
         ======================================================================== */}
      {fabPresence.mounted ? (
        <div
          ref={fabWrapperRef}
          data-a11y-ui="true"
          data-a11y-fab="true"
          className={cn(
            'no-print fixed right-[12px] z-40 md:top-1/2 md:right-[16px] md:bottom-auto md:-translate-y-1/2',
            isBirthServiceRoute
              ? 'bottom-[calc(86px+env(safe-area-inset-bottom))]'
              : 'bottom-[calc(16px+env(safe-area-inset-bottom))]',
            fabPresence.isExiting && 'pointer-events-none',
          )}
        >
          <button
            ref={fabBtnRef}
            type="button"
            data-a11y-fab-btn="true"
            onPointerDown={handleFabPointerDown}
            onPointerMove={handleFabPointerMove}
            onPointerUp={finishFabPointer}
            onPointerCancel={finishFabPointer}
            onClick={handleFabClick}
            aria-expanded={false}
            aria-controls="bdris-a11y-ribbon"
            aria-label={t('fabAria')}
            title={`${t('fabLabel')} · ${t('fabDragHint')}`}
            className={cn(
              'group relative flex h-[48px] w-[48px] touch-none select-none items-center justify-center rounded-full border-[2.5px] border-white bg-[#006A4E] text-white transition-[background-color,box-shadow] duration-200 focus-visible:ring-3 focus-visible:ring-[#E5C77B] focus-visible:outline-none sm:h-[52px] sm:w-[52px] [html[data-contrast=high]_&]:border-white [html[data-contrast=high]_&]:bg-[#7CFFB2] [html[data-contrast=high]_&]:text-[#080D0B]',
              isDraggingFab
                ? 'cursor-grabbing scale-110 bg-[#005844] shadow-[0_14px_34px_rgba(0,69,53,0.48),0_0_0_4px_rgba(229,199,123,0.45)]'
                : 'cursor-grab shadow-[0_8px_24px_rgba(0,72,54,0.36),0_0_0_3px_rgba(0,106,78,0.16)] hover:scale-105 hover:bg-[#005844]',
            )}
          >
            <UniversalAccessIcon
              variant="glyph"
              className="pointer-events-none h-[26px] w-[26px] sm:h-[30px] sm:w-[30px]"
            />

            {/* Active Accessibility Settings Counter Pill */}
            {activeA11yCount > 0 ? (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-[5px] -right-[4px] flex h-[20px] min-w-[20px] items-center justify-center rounded-full border-[2px] border-white bg-[#E5C77B] px-[4px] text-[11px] leading-none font-bold text-[#003E30] tabular-nums shadow-xs [html[data-contrast=high]_&]:border-[#080D0B] [html[data-contrast=high]_&]:bg-white [html[data-contrast=high]_&]:text-[#080D0B]"
              >
                {formatNumber(activeA11yCount, locale)}
              </span>
            ) : null}

            {/* Dynamic Side-Aware Hover / Focus Label Tooltip Pill (Hidden while dragging) */}
            {!isDraggingFab ? (
              <span
                aria-hidden="true"
                className={cn(
                  'pointer-events-none absolute hidden items-center gap-1.5 rounded-full border border-[#E5C77B]/60 bg-[#003F32] px-[12px] py-[6px] text-[12px] font-bold whitespace-nowrap text-white opacity-0 shadow-[0_8px_20px_rgba(0,40,30,0.28)] transition-all duration-150 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 sm:inline-flex',
                  fabOnLeftHalf
                    ? 'left-[calc(100%+10px)] -translate-x-1'
                    : 'right-[calc(100%+10px)] translate-x-1',
                )}
              >
                <span>{t('fabLabel')}</span>
                <span className="text-[#E5C77B] text-[10px] font-semibold">
                  · {t('fabDragHint')}
                </span>
              </span>
            ) : null}
          </button>
        </div>
      ) : null}

      {/* ========================================================================
          SOVEREIGN TWO-LEVEL ACCESSIBILITY RIBBON (Quick + Collapsible Advanced)
          Focus is captured on open & deterministically restored on Escape / Close.
         ======================================================================== */}
      {ribbonPresence.mounted ? (
        <section
          ref={ribbonRef}
          id="bdris-a11y-ribbon"
          data-a11y-ui="true"
          aria-labelledby="bdris-a11y-heading"
          className={cn(
            'no-print border-brand-primary/30 bg-surface text-text-primary sticky top-[54px] z-30 border-b-2 shadow-[var(--shadow-md)] lg:top-[50px] [html[data-contrast=high]_&]:border-white',
            ribbonPresence.isExiting && 'pointer-events-none',
          )}
        >
          {/* Compact Sovereign Emerald Header Strip */}
          <div
            data-ribbon-header="true"
            className="nakshi-pattern-dark bg-brand-dark border-b border-[#B8892B]/55 text-white [html[data-contrast=high]_&]:border-white"
          >
            <div className="bdris-container flex flex-wrap items-center justify-between gap-2.5 py-2.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <UniversalAccessIcon variant="inverted" className="h-8 w-8 shrink-0" />
                <div className="min-w-0 leading-tight">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2
                      id="bdris-a11y-heading"
                      tabIndex={-1}
                      className="font-serif text-base font-bold text-white outline-none focus-visible:underline"
                    >
                      {t('title')}
                    </h2>
                    {activeA11yCount > 0 ? (
                      <span className="rounded-full bg-[#E5C77B] px-2 py-0.5 text-[11px] font-bold text-[#003E30] tabular-nums">
                        {t('activeCount', { count: formatNumber(activeA11yCount, locale) })}
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>

              {/* Right Header Actions: Reset + Close */}
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={activeA11yCount === 0 && ttsStatus === 'idle' && !savedFabPos && !hideFloatingFab}
                  className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border border-white/25 bg-white/10 px-3 text-xs font-semibold text-white transition-colors hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('resetShort')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setA11yPanelOpen(false)}
                  aria-label={t('closeAria')}
                  className="inline-flex h-[38px] w-[38px] shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border border-white/30 bg-white/10 text-white transition-colors hover:bg-white/25"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Scrollable Two-Level Body (Gracefully Scrollable at 200% Zoom & 320px Mobile) */}
          <div className="bdris-container max-h-[calc(100dvh-132px)] space-y-3.5 overflow-y-auto py-3.5">
            {/* ==================================================================
                LEVEL 1: QUICK ACCESSIBILITY (Always Visible)
                Presets (Senior, Low Vision, Easy Read) + Easy Bangla + Read Aloud + Font + High Contrast
               ================================================================== */}
            <div
              data-ribbon-card="true"
              className="border-brand-tint-border bg-brand-tint/30 space-y-3 rounded-[var(--radius-lg)] border p-3.5 [html[data-contrast=high]_&]:border-white [html[data-contrast=high]_&]:bg-[#122920]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-brand-primary text-xs font-bold tracking-wider uppercase [html[data-contrast=high]_&]:text-white">
                  {t('quickSectionTitle')}
                </h3>
                <span className="border-brand-tint-border bg-surface text-brand-primary rounded-full border px-2.5 py-0.5 text-[11px] font-bold tabular-nums">
                  {formatDigits(fontSizePercent, locale)} · {formatNumber(fontSizePx, locale)}px
                </span>
              </div>

              {/* Row A: Citizen Presets + Dedicated Easy Bangla Toggle */}
              <div
                role="group"
                aria-label={t('sections.presets')}
                className="flex flex-wrap items-center gap-2"
              >
                {presets.map(({ id, icon: Icon }) => {
                  const active = activePreset === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        applyPreset(id);
                        setStatusMessage(t(`presets.${id}.title`));
                      }}
                      className={cn(
                        'inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-all duration-150',
                        active
                          ? 'border-brand-primary bg-brand-primary text-on-brand shadow-xs'
                          : 'border-border-subtle bg-surface text-text-primary hover:border-brand-primary hover:text-brand-primary',
                      )}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{t(`presets.${id}.title`)}</span>
                    </button>
                  );
                })}

                <button
                  type="button"
                  aria-pressed={easyBangla}
                  onClick={() => {
                    toggleEasyBangla();
                    setStatusMessage(
                      `${t('easyBanglaToggle')}: ${easyBangla ? t('stateOff') : t('stateOn')}`,
                    );
                  }}
                  className={cn(
                    'inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-all duration-150',
                    easyBangla
                      ? 'border-brand-primary bg-brand-primary text-on-brand shadow-xs'
                      : 'border-brand-primary/35 bg-surface text-brand-primary hover:border-brand-primary hover:bg-brand-tint',
                  )}
                >
                  <Languages className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{t('easyBanglaToggle')}</span>
                </button>
              </div>

              {/* Row B: Quick Controls Grid — Read Aloud + Font Adjust (- / 100% / +) + Quick High Contrast */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-12">
                {/* Quick Read Aloud */}
                <div className="flex min-w-0 items-center gap-1.5 lg:col-span-5">
                  <button
                    type="button"
                    disabled={!canReadAloud}
                    onClick={handleStartOrTogglePlay}
                    className="bg-brand-primary text-on-brand hover:bg-brand-dark inline-flex min-h-[44px] min-w-0 flex-1 cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-sm)] px-3 text-sm font-bold shadow-[var(--shadow-xs)] transition-colors disabled:cursor-not-allowed disabled:opacity-55"
                  >
                    {ttsStatus === 'speaking' ? (
                      <>
                        <Pause className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span className="break-words">{t('tts.pauseBtn')}</span>
                      </>
                    ) : ttsStatus === 'paused' ? (
                      <>
                        <Play className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span className="break-words">{t('tts.resumeBtn')}</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span className="break-words">
                          {canReadAloud ? t('tools.readAloud') : t('speechUnsupported')}
                        </span>
                      </>
                    )}
                  </button>

                  {ttsStatus !== 'idle' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setA11yPanelOpen(false)}
                        aria-label={t('tts.minimizeToMini')}
                        title={t('tts.minimizeToMini')}
                        className="border-border-subtle bg-surface text-brand-primary hover:border-brand-primary flex h-[44px] w-10 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border"
                      >
                        <Minimize2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={stopSpeech}
                        aria-label={t('tools.stopReading')}
                        className="border-error-border bg-error-bg text-error hover:bg-error hover:text-white flex h-[44px] w-10 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border transition-colors"
                      >
                        <Square className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </>
                  ) : null}
                </div>

                {/* Quick Font Size Controls */}
                <div
                  className="grid grid-cols-3 gap-1.5 lg:col-span-4"
                  role="group"
                  aria-label={t('sections.textSize')}
                >
                  <button
                    type="button"
                    onClick={() => {
                      decreaseTextScale();
                      setStatusMessage(
                        `${t('textSize.fontDecrease')}: ${fontPxToPercentLabel(Math.max(MIN_FONT_PX, fontSizePx - FONT_STEP_PX))}`,
                      );
                    }}
                    disabled={fontSizePx <= MIN_FONT_PX}
                    className="border-border-subtle bg-surface text-text-primary hover:border-brand-primary hover:text-brand-primary inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1 rounded-[var(--radius-sm)] border px-2 text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <Minus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{t('textSize.decreaseShort')}</span>
                    <span className="sr-only">{t('textSize.decreaseAria')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      resetTextScale();
                      setStatusMessage(`${t('textSize.fontReset')}: 100%`);
                    }}
                    aria-pressed={fontSizePx === DEFAULT_FONT_PX}
                    className={cn(
                      'inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border px-2 text-xs font-bold tabular-nums transition-colors',
                      fontSizePx === DEFAULT_FONT_PX
                        ? 'border-brand-primary bg-brand-primary text-on-brand shadow-[var(--shadow-xs)]'
                        : 'border-brand-primary/35 bg-surface text-brand-primary hover:border-brand-primary',
                    )}
                  >
                    <span>{t('textSize.fontReset')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      increaseTextScale();
                      setStatusMessage(
                        `${t('textSize.fontIncrease')}: ${fontPxToPercentLabel(Math.min(MAX_FONT_PX, fontSizePx + FONT_STEP_PX))}`,
                      );
                    }}
                    disabled={fontSizePx >= MAX_FONT_PX}
                    className="border-border-subtle bg-surface text-text-primary hover:border-brand-primary hover:text-brand-primary inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1 rounded-[var(--radius-sm)] border px-2 text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{t('textSize.increaseShort')}</span>
                    <span className="sr-only">{t('textSize.increaseAria')}</span>
                  </button>
                </div>

                {/* Quick High Contrast Toggle */}
                <button
                  type="button"
                  aria-pressed={visualColorMode === 'high'}
                  onClick={() => {
                    const nextMode = visualColorMode === 'high' ? 'default' : 'high';
                    setVisualColorMode(nextMode);
                    setStatusMessage(t(`colorModes.${nextMode}`));
                  }}
                  className={cn(
                    'inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-sm)] border-[1.5px] px-3 text-xs font-bold transition-all duration-150 sm:col-span-2 lg:col-span-3',
                    visualColorMode === 'high'
                      ? 'border-brand-primary bg-brand-primary text-on-brand shadow-xs'
                      : 'border-border-subtle bg-surface text-text-primary hover:border-brand-primary hover:text-brand-primary',
                  )}
                >
                  <Contrast className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t('quickHighContrast')}</span>
                </button>
              </div>

              {/* Live Synced Caption Strip when Audio is Playing */}
              {ttsStatus !== 'idle' && currentCaption ? (
                <div className="border-border-subtle bg-surface space-y-1.5 rounded-[var(--radius-sm)] border p-2.5 text-xs">
                  <div className="text-brand-secondary flex flex-wrap items-center justify-between gap-2 font-bold">
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className={cn(
                          'inline-block h-2 w-2 rounded-full',
                          ttsStatus === 'speaking'
                            ? 'bg-brand-primary animate-pulse'
                            : 'bg-warning',
                        )}
                      />
                      <span>{t('tts.nowReading')}</span>
                    </span>
                    <span className="tabular-nums">
                      {formatNumber(chunkIndex + 1, locale)} /{' '}
                      {formatNumber(captions.length, locale)}
                    </span>
                  </div>
                  <p className="text-text-primary leading-relaxed">{currentCaption}</p>
                  <div
                    aria-hidden="true"
                    className="bg-surface-subtle h-1.5 w-full overflow-hidden rounded-full"
                  >
                    <FormalProgressBar
                      percent={overallProgressPercent}
                      className="bg-brand-primary"
                    />
                  </div>
                </div>
              ) : null}

              {ttsError ? (
                <p
                  role="alert"
                  className="border-error-border bg-error-bg text-error rounded-[6px] border px-2.5 py-1.5 text-[11px] font-semibold"
                >
                  {ttsError}
                </p>
              ) : null}
            </div>

            {/* ==================================================================
                LEVEL 2: ADVANCED ACCESSIBILITY (Collapsible Disclosure — Collapsed by Default on Mobile)
               ================================================================== */}
            <div className="border-border-subtle bg-canvas rounded-[var(--radius-lg)] border">
              <button
                type="button"
                aria-expanded={isAdvancedOpen}
                aria-controls="bdris-a11y-advanced"
                onClick={() => setAdvancedToggleOverride(!isAdvancedOpen)}
                className="hover:bg-brand-tint/30 flex min-h-[46px] w-full cursor-pointer items-center justify-between gap-2 rounded-[var(--radius-lg)] px-3.5 py-2.5 text-left transition-colors"
              >
                <span className="text-brand-primary flex items-center gap-2 text-xs font-bold tracking-wider uppercase [html[data-contrast=high]_&]:text-white">
                  <SlidersHorizontal className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t('advancedSectionTitle')}</span>
                </span>
                <span className="text-text-secondary inline-flex items-center gap-1 text-xs font-semibold">
                  <span>{isAdvancedOpen ? t('advancedToggleHide') : t('advancedToggleShow')}</span>
                  <ChevronDown
                    className={cn(
                      'h-4 w-4 shrink-0 transition-transform duration-200',
                      isAdvancedOpen && 'rotate-180',
                    )}
                    aria-hidden="true"
                  />
                </span>
              </button>

              {isAdvancedOpen ? (
                <div
                  id="bdris-a11y-advanced"
                  className="border-border-subtle space-y-3.5 border-t p-3.5"
                >
                  <div className="grid gap-3.5 lg:grid-cols-12">
                    {/* Column 1: 13-Step Font Slider + Voice Controls */}
                    <div
                      data-ribbon-card="true"
                      className="border-border-subtle bg-surface flex min-w-0 flex-col justify-between gap-3 rounded-[var(--radius-md)] border p-3 lg:col-span-4"
                    >
                      {/* Continuous 13-Step Fine-Tune Slider (8px to 32px / 50% to 200%) */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2 text-xs font-bold">
                          <span className="text-brand-primary uppercase [html[data-contrast=high]_&]:text-white">
                            {t('sections.textSize')}
                          </span>
                          <span className="text-text-secondary text-[11px] font-semibold">
                            {t('textSize.variantsHint')}
                          </span>
                        </div>
                        <input
                          type="range"
                          min={MIN_FONT_PX}
                          max={MAX_FONT_PX}
                          step={FONT_STEP_PX}
                          value={fontSizePx}
                          aria-label={t('textSize.sliderAria')}
                          aria-valuetext={`${formatDigits(fontSizePercent, locale)} (${formatNumber(fontSizePx, locale)}px)`}
                          onChange={(e) => setFontSizePx(Number(e.target.value))}
                          className="accent-brand-primary h-2 w-full cursor-pointer rounded-lg"
                        />
                        <div
                          className="grid grid-cols-3 gap-1 sm:grid-cols-6"
                          role="group"
                          aria-label={t('textSize.variantsHint')}
                        >
                          {FONT_SIZE_QUICK_PRESETS.map((px) => {
                            const active = fontSizePx === px;
                            const pctLabel = fontPxToPercentLabel(px);
                            return (
                              <button
                                key={px}
                                type="button"
                                aria-pressed={active}
                                onClick={() => {
                                  setFontSizePx(px);
                                  setStatusMessage(`${t('sections.textSize')}: ${pctLabel}`);
                                }}
                                className={cn(
                                  'flex min-h-[34px] cursor-pointer items-center justify-center rounded-[6px] border text-[11px] font-bold tabular-nums transition-colors',
                                  active
                                    ? 'border-brand-primary bg-brand-primary text-on-brand shadow-xs'
                                    : 'border-border-subtle bg-canvas text-text-secondary hover:border-brand-primary hover:text-brand-primary',
                                )}
                              >
                                {formatDigits(pctLabel, locale)}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Voice Speed + Voice Selector + Prev/Next */}
                      <div className="border-border-subtle space-y-2 border-t pt-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-brand-primary text-xs font-bold uppercase [html[data-contrast=high]_&]:text-white">
                            {t('tts.sectionTitle')}
                          </span>
                          {ttsStatus !== 'idle' ? (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleStepSentence(-1)}
                                disabled={chunkIndex === 0}
                                aria-label={t('tts.prevSentence')}
                                className="border-border-subtle bg-canvas text-text-primary hover:border-brand-primary flex h-8 w-8 cursor-pointer items-center justify-center rounded-[6px] border disabled:opacity-40"
                              >
                                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleStepSentence(1)}
                                disabled={chunkIndex >= captions.length - 1}
                                aria-label={t('tts.nextSentence')}
                                className="border-border-subtle bg-canvas text-text-primary hover:border-brand-primary flex h-8 w-8 cursor-pointer items-center justify-center rounded-[6px] border disabled:opacity-40"
                              >
                                <ChevronRight className="h-4 w-4" aria-hidden="true" />
                              </button>
                            </div>
                          ) : null}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <div
                            role="group"
                            aria-label={t('tts.speedLabel')}
                            className="border-border-subtle bg-canvas inline-flex rounded-[6px] border p-0.5"
                          >
                            {SPEECH_RATES.map((r) => (
                              <button
                                key={r.labelKey}
                                type="button"
                                aria-pressed={speechRate === r.value}
                                onClick={() => handleRateChange(r.value)}
                                className={cn(
                                  'min-h-[30px] cursor-pointer rounded-[4px] px-2 text-[11px] font-bold transition-colors',
                                  speechRate === r.value
                                    ? 'bg-brand-primary text-on-brand'
                                    : 'text-text-secondary hover:text-text-primary',
                                )}
                              >
                                {t(`tts.speeds.${r.labelKey}`)}
                              </button>
                            ))}
                          </div>

                          <label htmlFor="a11y-tts-voice" className="min-w-0 flex-1">
                            <span className="sr-only">{t('tts.voiceLabel')}</span>
                            <select
                              id="a11y-tts-voice"
                              name="a11y-tts-voice"
                              value={selectedVoiceURI}
                              onChange={(e) => handleVoiceChange(e.target.value)}
                              className="border-border-subtle bg-canvas text-text-primary min-h-[34px] w-full rounded-[6px] border px-2 text-[11px] font-medium"
                            >
                              {locale === 'bn' ? (
                                <option value="auto">{t('tts.studioBnVoice')}</option>
                              ) : (
                                <>
                                  {hasWebSpeechSupport ? (
                                    <option value="auto">{t('tts.autoVoice')}</option>
                                  ) : null}
                                  <option value="studio-bn">{t('tts.studioBnVoice')}</option>
                                </>
                              )}
                              {bnVoices.map((v) => (
                                <option key={v.voiceURI} value={v.voiceURI}>
                                  {v.name.replace('Microsoft ', '')} ({v.lang})
                                </option>
                              ))}
                              {locale === 'en' && hasWebSpeechSupport
                                ? enVoices.slice(0, 8).map((v) => (
                                    <option key={v.voiceURI} value={v.voiceURI}>
                                      {v.name.replace('Microsoft ', '')} ({v.lang})
                                    </option>
                                  ))
                                : null}
                            </select>
                          </label>
                        </div>

                        <p className="text-text-secondary text-[11px] leading-relaxed">
                          {!canReadAloud
                            ? t('speechUnsupported')
                            : locale === 'en' && selectedVoiceURI !== 'studio-bn'
                              ? t('tts.liveEnHint')
                              : locale === 'bn' && bnVoices.length > 0
                                ? t('tts.liveBnAvailableHint')
                                : t('tts.studioBnHint')}
                        </p>
                      </div>
                    </div>

                    {/* Column 2: 4 Color Modes + Keyboard-Accessible Floating Button Controls */}
                    <div
                      data-ribbon-card="true"
                      className="border-border-subtle bg-surface flex min-w-0 flex-col justify-between gap-3 rounded-[var(--radius-md)] border p-3 lg:col-span-4"
                    >
                      <div className="space-y-2">
                        <h3 className="text-brand-primary text-xs font-bold tracking-wider uppercase [html[data-contrast=high]_&]:text-white">
                          {t('sections.colorModes')}
                        </h3>
                        <div className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2">
                          {colorModes.map(({ id, swatchBg, swatchAccent }) => {
                            const active = visualColorMode === id;
                            return (
                              <button
                                key={id}
                                type="button"
                                aria-pressed={active}
                                onClick={() => {
                                  setVisualColorMode(id);
                                  setStatusMessage(t(`colorModes.${id}`));
                                }}
                                className={cn(
                                  'flex min-h-[44px] min-w-0 cursor-pointer items-center justify-between gap-2 rounded-[var(--radius-sm)] border-[1.5px] px-2.5 py-2 text-left transition-all duration-150',
                                  active
                                    ? 'border-brand-primary bg-brand-tint text-brand-primary shadow-[var(--shadow-xs)] [html[data-contrast=high]_&]:bg-brand-primary [html[data-contrast=high]_&]:text-[#080D0B]'
                                    : 'border-border-subtle bg-canvas text-text-primary hover:border-brand-primary',
                                )}
                              >
                                <span className="flex min-w-0 items-center gap-2">
                                  <span
                                    aria-hidden="true"
                                    className="border-border-strong inline-flex h-4 w-6 shrink-0 overflow-hidden rounded-full border"
                                  >
                                    <span
                                      className="h-full w-1/2"
                                      style={{ backgroundColor: swatchBg }}
                                    />
                                    <span
                                      className="h-full w-1/2"
                                      style={{ backgroundColor: swatchAccent }}
                                    />
                                  </span>
                                  <span className="text-xs leading-tight font-bold break-words">
                                    {t(`colorModes.${id}`)}
                                  </span>
                                </span>
                                {active ? (
                                  <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                ) : null}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Keyboard-Accessible Floating Button Controls (No Dragging Required) */}
                      <div className="border-border-subtle space-y-2 border-t pt-2.5">
                        <h3 className="text-brand-primary flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase [html[data-contrast=high]_&]:text-white">
                          <Move className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{t('fabControlsTitle')}</span>
                        </h3>
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDockFab('bottomRight')}
                            className="border-border-subtle bg-canvas text-text-primary hover:border-brand-primary inline-flex min-h-[36px] cursor-pointer items-center rounded-[6px] border px-2.5 text-[11px] font-semibold transition-colors"
                          >
                            {t('fabDockBottomRight')}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDockFab('left')}
                            className="border-border-subtle bg-canvas text-text-primary hover:border-brand-primary inline-flex min-h-[36px] cursor-pointer items-center rounded-[6px] border px-2.5 text-[11px] font-semibold transition-colors"
                          >
                            {t('fabDockLeft')}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDockFab('right')}
                            className="border-border-subtle bg-canvas text-text-primary hover:border-brand-primary inline-flex min-h-[36px] cursor-pointer items-center rounded-[6px] border px-2.5 text-[11px] font-semibold transition-colors"
                          >
                            {t('fabDockRight')}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDockFab('reset')}
                            className="border-border-subtle bg-canvas text-text-primary hover:border-brand-primary inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-[6px] border px-2.5 text-[11px] font-semibold transition-colors"
                          >
                            <RotateCcw className="h-3 w-3" aria-hidden="true" />
                            <span>{t('fabResetPos')}</span>
                          </button>
                          <button
                            type="button"
                            aria-pressed={hideFloatingFab}
                            onClick={() => {
                              toggleHideFloatingFab();
                              setStatusMessage(
                                hideFloatingFab ? t('fabShowBtn') : t('fabHideBtn'),
                              );
                            }}
                            className={cn(
                              'inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-[6px] border px-2.5 text-[11px] font-bold transition-colors',
                              hideFloatingFab
                                ? 'border-brand-primary bg-brand-tint text-brand-primary'
                                : 'border-border-subtle bg-canvas text-text-primary hover:border-brand-primary',
                            )}
                          >
                            {hideFloatingFab ? (
                              <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            ) : (
                              <EyeOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            )}
                            <span>{hideFloatingFab ? t('fabShowBtn') : t('fabHideBtn')}</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Column 3: 6 Reading & Navigation Aids */}
                    <div
                      data-ribbon-card="true"
                      className="border-border-subtle bg-surface flex min-w-0 flex-col justify-between gap-2.5 rounded-[var(--radius-md)] border p-3 lg:col-span-4"
                    >
                      <h3 className="text-brand-primary text-xs font-bold tracking-wider uppercase [html[data-contrast=high]_&]:text-white">
                        {t('sections.readingAids')}
                      </h3>

                      <div className="grid flex-1 grid-cols-1 gap-2 min-[360px]:grid-cols-2">
                        {readingToggles.map(({ id, active, onToggle, icon: Icon }) => (
                          <button
                            key={id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => {
                              onToggle();
                              setStatusMessage(
                                `${t(`toggles.${id}`)}: ${active ? t('stateOff') : t('stateOn')}`,
                              );
                            }}
                            className={cn(
                              'flex min-h-[54px] min-w-0 cursor-pointer flex-col justify-between rounded-[var(--radius-sm)] border-[1.5px] px-2.5 py-2 text-left transition-all duration-150',
                              active
                                ? 'border-brand-primary bg-brand-tint text-brand-primary shadow-[var(--shadow-xs)] [html[data-contrast=high]_&]:bg-brand-primary [html[data-contrast=high]_&]:text-[#080D0B]'
                                : 'border-border-subtle bg-canvas text-text-primary hover:border-brand-primary',
                            )}
                          >
                            <div className="flex w-full items-center justify-between gap-1.5">
                              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <span
                                aria-hidden="true"
                                className={cn(
                                  'inline-flex h-4 w-7 items-center rounded-full p-0.5 transition-colors',
                                  active
                                    ? 'bg-brand-primary justify-end [html[data-contrast=high]_&]:bg-[#080D0B]'
                                    : 'bg-border-strong/45 justify-start',
                                )}
                              >
                                <span className="h-3 w-3 rounded-full bg-white shadow-xs" />
                              </span>
                            </div>
                            <span className="text-xs leading-tight font-bold break-words">
                              {t(`toggles.${id}`)}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Keyboard Shortcuts, Screen Reader Download & Accessibility Statement Strip */}
                  <div
                    data-ribbon-card="true"
                    className="border-border-subtle bg-surface flex flex-wrap items-center justify-between gap-2.5 rounded-[var(--radius-md)] border px-3 py-2 text-xs"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setShortcutsOpen(true)}
                        className="border-border-subtle bg-canvas text-text-primary hover:border-brand-primary inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-[6px] border px-2.5 text-xs font-semibold transition-colors"
                      >
                        <Keyboard className="text-brand-primary h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t('tools.shortcuts')}</span>
                        <kbd
                          aria-hidden="true"
                          className="border-border-subtle bg-surface rounded border px-1 py-0.5 font-mono text-[10px]"
                        >
                          Alt+Shift+K
                        </kbd>
                      </button>

                      <a
                        href="https://www.nvaccess.org/download/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-brand-primary text-on-brand hover:bg-brand-dark inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-[6px] px-2.5 py-1 text-xs font-bold transition-colors"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t('screenReaderGuide.downloadNvda')}</span>
                      </a>

                      {SCREEN_READER_TOOLS.map(({ key, platform }) => (
                        <span
                          key={key}
                          className="border-border-subtle bg-canvas text-text-primary hidden items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-semibold sm:inline-flex"
                        >
                          <span>{t(`screenReaderGuide.tools.${key}`)}</span>
                          <span className="text-text-secondary font-mono text-[10px]">
                            ({platform})
                          </span>
                        </span>
                      ))}
                    </div>

                    <Link
                      href="/accessibility"
                      onClick={() => setA11yPanelOpen(false)}
                      className="text-brand-primary inline-flex min-h-[36px] shrink-0 items-center gap-1 font-bold underline-offset-4 hover:underline"
                    >
                      <span>{t('screenReaderGuide.statementLink')}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      {/* ========================================================================
          FLOATING SOVEREIGN MINI VOICE BAR (GSAP Slide-Up & Slide-Down)
          Lets citizens read & interact with the full page while listening in Bangla!
         ======================================================================== */}
      {miniBarPresence.mounted ? (
        <aside
          data-a11y-ui="true"
          aria-label={t('tts.miniPlayerRegion')}
          className={cn(
            'no-print fixed inset-x-3 bottom-20 z-40 sm:inset-x-auto sm:right-5 sm:bottom-5 sm:w-[440px]',
            miniBarPresence.isExiting && 'pointer-events-none',
          )}
        >
          <div
            ref={miniBarRef}
            className="bg-brand-dark overflow-hidden rounded-[var(--radius-lg)] border border-[#B8892B]/70 text-white shadow-[var(--shadow-dock)] [html[data-contrast=high]_&]:border-2 [html[data-contrast=high]_&]:border-white"
          >
          <div className="flex items-center gap-3 px-3.5 py-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/12 text-[#E5C77B]">
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[#E5C77B]">
                <span className="inline-flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className={cn(
                      'inline-block h-1.5 w-1.5 rounded-full',
                      ttsStatus === 'speaking' ? 'bg-[#7CFFB2] animate-pulse' : 'bg-[#E5C77B]',
                    )}
                  />
                  <span>
                    {ttsStatus === 'speaking' ? t('tts.nowReading') : t('tts.statusPaused')}
                  </span>
                </span>
                <span className="tabular-nums text-white/85">
                  {formatNumber(chunkIndex + 1, locale)} / {formatNumber(captions.length, locale)}
                </span>
              </div>
              <p className="mt-0.5 truncate text-xs text-white/95">{currentCaption}</p>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={handleStartOrTogglePlay}
                aria-label={ttsStatus === 'speaking' ? t('tts.pauseBtn') : t('tts.resumeBtn')}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] bg-[#E5C77B] text-[#003E30] transition-colors hover:bg-[#f0d693]"
              >
                {ttsStatus === 'speaking' ? (
                  <Pause className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Play className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={() => handleStepSentence(1)}
                disabled={chunkIndex >= captions.length - 1}
                aria-label={t('tts.nextSentence')}
                className="flex h-9 w-8 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border border-white/20 bg-white/10 text-white hover:bg-white/20 disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setA11yPanelOpen(true)}
                aria-label={t('tts.expandRibbon')}
                title={t('tts.expandRibbon')}
                className="flex h-9 w-8 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border border-white/20 bg-white/10 text-white hover:bg-white/20"
              >
                <ChevronUp className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={stopSpeech}
                aria-label={t('tools.stopReading')}
                className="flex h-9 w-8 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border border-white/20 bg-white/10 text-white hover:bg-[#C82035]"
              >
                <Square className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Live Gold-Emerald Progress Bar */}
          <div aria-hidden="true" className="h-1 w-full bg-white/15">
            <FormalProgressBar percent={overallProgressPercent} className="bg-[#E5C77B]" />
          </div>
          </div>
        </aside>
      ) : null}

      {/* Keyboard Shortcuts Reference Modal (Alt+Shift+K — GSAP Open & Close inside Portal) */}
      <DialogPrimitive.Root open={shortcutsOpen} onOpenChange={setShortcutsOpen}>
        {shortcutsPresence.mounted ? (
          <DialogPrimitive.Portal forceMount>
            <ShortcutsModalPortalBody
              open={shortcutsOpen}
              isExiting={shortcutsPresence.isExiting}
              finishExit={shortcutsPresence.finishExit}
            >
            <div className="bg-brand-dark flex items-center justify-between gap-3 border-b border-white/15 px-5 py-4 text-white">
              <div className="flex items-center gap-2.5">
                <Keyboard className="h-5 w-5 text-[#E5C77B]" aria-hidden="true" />
                <div>
                  <DialogPrimitive.Title className="font-serif text-lg font-bold text-white">
                    {t('shortcutsModal.title')}
                  </DialogPrimitive.Title>
                  <DialogPrimitive.Description className="text-xs text-white/80">
                    {t('shortcutsModal.subtitle')}
                  </DialogPrimitive.Description>
                </div>
              </div>
              <DialogPrimitive.Close
                aria-label={t('closeAria')}
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border border-white/25 bg-white/10 text-white hover:bg-white/20"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </DialogPrimitive.Close>
            </div>

            <div className="max-h-[62vh] space-y-5 overflow-y-auto p-5">
              {(['general', 'nav'] as const).map((group) => (
                <div key={group} className="space-y-2">
                  <h3 className="text-brand-primary text-xs font-bold tracking-wider uppercase [html[data-contrast=high]_&]:text-white">
                    {t(`shortcutsModal.groups.${group}`)}
                  </h3>
                  <ul className="border-border-subtle divide-border-subtle divide-y rounded-[var(--radius-md)] border">
                    {SHORTCUT_ITEMS.filter((i) => i.scope === group).map((item) => (
                      <li
                        key={item.labelKey}
                        className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm"
                      >
                        <span className="text-text-primary font-medium">
                          {t(`shortcutsModal.items.${item.labelKey}`)}
                        </span>
                        <span className="flex shrink-0 items-center gap-1">
                          {item.keys.map((k, idx) => (
                            <React.Fragment key={k}>
                              {idx > 0 ? (
                                <span className="text-text-secondary text-xs">+</span>
                              ) : null}
                              <kbd className="border-border-strong bg-canvas text-text-primary rounded-[5px] border px-2 py-0.5 font-mono text-xs font-bold shadow-[0_1px_0_var(--color-border-subtle)]">
                                {k}
                              </kbd>
                            </React.Fragment>
                          ))}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            </ShortcutsModalPortalBody>
          </DialogPrimitive.Portal>
        ) : null}
      </DialogPrimitive.Root>
    </>
  );
}
