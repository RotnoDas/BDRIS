'use client';

import * as React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Laptop,
  RotateCcw,
  Save,
  ShieldAlert,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import type { z } from 'zod';
import { Alert, ErrorSummary, type ErrorSummaryItem } from './alert';
import { Breadcrumb, type BreadcrumbItem } from './breadcrumb';
import { Button } from './button';
import { FormalMount } from './sovereign-motion';
import { Stepper, type StepItem } from './stepper';
import type { Locale } from '@/i18n/config';
import {
  getDevicePrivacyMode,
  setDevicePrivacyMode,
  stripSensitiveDraftFields,
  useDevicePrivacyMode,
  type DevicePrivacyMode,
} from '@/lib/device-privacy';
import { formatDate, formatNumber } from '@/lib/format';

export type { DevicePrivacyMode };

export type WizardFieldErrors = Record<string, string>;

export interface WizardStepConfig<TData> {
  id: string;
  title: string;
  shortTitle: string;
  description?: string;
  estimatedMinutes: number;
  /** Optional Zod schema validating a slice or the full wizard data for this step */
  schema?: z.ZodType;
  /** Optional custom/cross-step validator returning fieldId -> translated error message */
  validate?: (data: TData) => WizardFieldErrors;
  /** Maps Zod issue paths to DOM input IDs for ErrorSummary jump links */
  pathToFieldId?: Record<string, string | undefined>;
  /** Translates Zod issue error codes to localized messages */
  translateError?: (code: string) => string;
}

export interface StoredWizardDraft<TData> {
  stepIndex: number;
  data: TData;
  savedAt: string;
}

export interface UseWizardOptions<TData> {
  storageKey: string;
  initialData: TData;
  /** Optional validated non-sensitive handoff patch from homepage or service assistant */
  incomingPatch?: Partial<TData>;
  /** Human-readable localized summary of incoming context (shown in conflict / prefill notice) */
  incomingContextSummary?: string;
  /** Optional callback invoked when user chooses to resume draft or discard incoming context */
  onDiscardIncomingContext?: () => void;
  steps: readonly WizardStepConfig<TData>[];
  onSubmitFinal?: (data: TData) => void;
}

const draftListeners = new Map<string, Set<() => void>>();

function subscribeDraft(key: string, listener: () => void): () => void {
  let set = draftListeners.get(key);
  if (!set) {
    set = new Set();
    draftListeners.set(key, set);
  }
  set.add(listener);
  return () => {
    set?.delete(listener);
  };
}

function notifyDraft(key: string): void {
  const set = draftListeners.get(key);
  if (!set) return;
  for (const listener of set) listener();
}

function readRawDraft(key: string): string | null {
  if (typeof window === 'undefined') return null;
  // Never read or expose personal drafts while Shared Device mode is active
  if (getDevicePrivacyMode() === 'shared') return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function useWizard<TData>({
  storageKey,
  initialData,
  incomingPatch,
  incomingContextSummary,
  onDiscardIncomingContext,
  steps,
  onSubmitFinal,
}: UseWizardOptions<TData>) {
  const hasIncomingPatch = Boolean(incomingPatch && Object.keys(incomingPatch).length > 0);
  const hasIncomingContext = Boolean(hasIncomingPatch || incomingContextSummary);
  const mergedInitialData = React.useMemo<TData>(
    () => (hasIncomingPatch ? { ...initialData, ...incomingPatch } : initialData),
    [initialData, incomingPatch, hasIncomingPatch],
  );
  const [stepIndex, setStepIndex] = React.useState(0);
  const [stepDirection, setStepDirection] = React.useState<1 | -1>(1);
  const [data, setData] = React.useState<TData>(() => mergedInitialData);
  const dataRef = React.useRef<TData>(mergedInitialData);
  const [errors, setErrors] = React.useState<WizardFieldErrors>({});
  const [completedSteps, setCompletedSteps] = React.useState<Set<number>>(() => new Set());
  const deviceMode = useDevicePrivacyMode();
  const [draftDismissed, setDraftDismissed] = React.useState(false);
  const [draftSavedNotice, setDraftSavedNotice] = React.useState(false);
  const [incomingActive, setIncomingActive] = React.useState(hasIncomingContext);
  const [submitted, setSubmitted] = React.useState(false);
  const [validationTick, setValidationTick] = React.useState(0);

  const rawStoredDraft = React.useSyncExternalStore(
    React.useCallback((listener) => subscribeDraft(storageKey, listener), [storageKey]),
    () => (deviceMode === 'shared' ? null : readRawDraft(storageKey)),
    () => null,
  );

  const hasStoredDraft = Boolean(rawStoredDraft && !submitted && deviceMode === 'personal');

  const savedDraft = React.useMemo<StoredWizardDraft<TData> | null>(() => {
    if (
      deviceMode === 'shared' ||
      draftDismissed ||
      draftSavedNotice ||
      submitted ||
      !rawStoredDraft
    ) {
      return null;
    }
    try {
      const parsed = JSON.parse(rawStoredDraft) as Partial<StoredWizardDraft<TData>>;
      if (parsed && parsed.data && typeof parsed.stepIndex === 'number') {
        const safeStep = Math.min(Math.max(0, parsed.stepIndex), Math.max(0, steps.length - 2));
        return {
          stepIndex: safeStep,
          data: { ...initialData, ...parsed.data },
          savedAt: parsed.savedAt ?? new Date().toISOString(),
        };
      }
    } catch {
      return null;
    }
    return null;
  }, [
    deviceMode,
    draftDismissed,
    draftSavedNotice,
    submitted,
    rawStoredDraft,
    steps.length,
    initialData,
  ]);

  const setDeviceMode = React.useCallback((nextMode: DevicePrivacyMode) => {
    // Switching between Personal and Shared mode NEVER silently deletes or overwrites
    // existing personal drafts, and NEVER automatically exposes hidden drafts.
    setDevicePrivacyMode(nextMode);
    if (nextMode === 'shared') {
      setDraftSavedNotice(false);
      setDraftDismissed(true);
    } else {
      // Keep any previously hidden personal draft unexposed until user reloads or starts fresh
      setDraftDismissed(true);
    }
  }, []);

  const persistDraft = React.useCallback(
    (nextStep: number, nextData: TData) => {
      if (getDevicePrivacyMode() === 'shared') return;
      if (nextStep >= steps.length - 1) return;
      try {
        const sanitizedData = stripSensitiveDraftFields(nextData);
        const payload: StoredWizardDraft<TData> = {
          stepIndex: nextStep,
          data: sanitizedData,
          savedAt: new Date().toISOString(),
        };
        window.localStorage.setItem(storageKey, JSON.stringify(payload));
        setDraftDismissed(true);
        setDraftSavedNotice(true);
        notifyDraft(storageKey);
      } catch {
        // Ignore storage quota errors
      }
    },
    [storageKey, steps.length],
  );

  const updateData = React.useCallback(
    (updater: Partial<TData> | ((prev: TData) => TData)) => {
      const next =
        typeof updater === 'function'
          ? (updater as (p: TData) => TData)(dataRef.current)
          : { ...dataRef.current, ...updater };
      dataRef.current = next;
      setData(next);
      persistDraft(stepIndex, next);
    },
    [persistDraft, stepIndex],
  );

  const clearFieldError = React.useCallback((fieldId: string) => {
    setErrors((prev) => {
      if (!(fieldId in prev)) return prev;
      const copy = { ...prev };
      delete copy[fieldId];
      return copy;
    });
  }, []);

  const resumeDraft = React.useCallback(() => {
    if (!savedDraft) return;
    dataRef.current = savedDraft.data;
    setData(savedDraft.data);
    setStepIndex(savedDraft.stepIndex);
    const completed = new Set<number>();
    for (let i = 0; i < savedDraft.stepIndex; i++) completed.add(i);
    setCompletedSteps(completed);
    setDraftDismissed(true);
    setDraftSavedNotice(true);
    setIncomingActive(false);
    onDiscardIncomingContext?.();
    setErrors({});
  }, [savedDraft, onDiscardIncomingContext]);

  const applyIncomingAndDiscardDraft = React.useCallback(() => {
    try {
      window.localStorage.removeItem(storageKey);
      notifyDraft(storageKey);
    } catch {
      // Ignore
    }
    setDraftDismissed(true);
    dataRef.current = mergedInitialData;
    setData(mergedInitialData);
    setStepIndex(0);
    setCompletedSteps(new Set());
    setErrors({});
    setDraftSavedNotice(false);
    setIncomingActive(hasIncomingContext);
    setSubmitted(false);
  }, [mergedInitialData, storageKey, hasIncomingContext]);

  const discardDraft = React.useCallback(() => {
    // Only clear localStorage draft in personal mode; in shared mode only reset in-memory form state
    if (getDevicePrivacyMode() === 'personal') {
      try {
        window.localStorage.removeItem(storageKey);
        notifyDraft(storageKey);
      } catch {
        // Ignore
      }
    }
    setDraftDismissed(true);
    dataRef.current = initialData;
    setData(initialData);
    setStepIndex(0);
    setCompletedSteps(new Set());
    setErrors({});
    setDraftSavedNotice(false);
    setIncomingActive(false);
    onDiscardIncomingContext?.();
    setSubmitted(false);
  }, [initialData, storageKey, onDiscardIncomingContext]);

  const validateCurrentStep = React.useCallback(
    (overrideData?: TData): WizardFieldErrors => {
      const targetData = overrideData ?? data;
      const step = steps[stepIndex];
      if (!step) return {};
      const collected: WizardFieldErrors = {};

      if (step.schema) {
        const parsed = step.schema.safeParse(targetData);
        if (!parsed.success) {
          for (const issue of parsed.error.issues) {
            const rawPath = issue.path.join('.');
            const mappedId = step.pathToFieldId?.[rawPath] ?? rawPath;
            if (!collected[mappedId]) {
              collected[mappedId] = step.translateError
                ? step.translateError(issue.message)
                : issue.message;
            }
          }
        }
      }

      if (step.validate) {
        const customErrors = step.validate(targetData);
        for (const [k, v] of Object.entries(customErrors)) {
          if (v && !collected[k]) collected[k] = v;
        }
      }

      return collected;
    },
    [data, stepIndex, steps],
  );

  const goNext = React.useCallback(() => {
    const found = validateCurrentStep();
    if (Object.keys(found).length > 0) {
      setErrors(found);
      setValidationTick((c) => c + 1);
      return false;
    }

    setErrors({});
    setCompletedSteps((prev) => {
      const next = new Set(prev);
      next.add(stepIndex);
      return next;
    });

    const isSubmittingReview = stepIndex === steps.length - 2;
    const nextIdx = Math.min(steps.length - 1, stepIndex + 1);
    setStepDirection(1);
    setStepIndex(nextIdx);

    if (isSubmittingReview) {
      setSubmitted(true);
      if (getDevicePrivacyMode() === 'personal') {
        try {
          window.localStorage.removeItem(storageKey);
          notifyDraft(storageKey);
        } catch {
          // Ignore
        }
      }
      setDraftSavedNotice(false);
      onSubmitFinal?.(data);
    } else {
      persistDraft(nextIdx, data);
    }

    return true;
  }, [validateCurrentStep, stepIndex, steps.length, storageKey, onSubmitFinal, data, persistDraft]);

  const goBack = React.useCallback(() => {
    if (stepIndex === 0) return;
    setErrors({});
    const prevIdx = Math.max(0, stepIndex - 1);
    setStepDirection(-1);
    setStepIndex(prevIdx);
    persistDraft(prevIdx, data);
  }, [stepIndex, persistDraft, data]);

  const goToStep = React.useCallback(
    (targetIdx: number) => {
      if (targetIdx < 0 || targetIdx >= steps.length - 1) return;
      if (targetIdx <= stepIndex || completedSteps.has(targetIdx)) {
        setErrors({});
        setStepDirection(targetIdx >= stepIndex ? 1 : -1);
        setStepIndex(targetIdx);
      }
    },
    [completedSteps, stepIndex, steps.length],
  );

  const remainingMinutes = React.useMemo(() => {
    if (stepIndex >= steps.length - 1) return 0;
    return steps.slice(stepIndex, steps.length - 1).reduce((sum, s) => sum + s.estimatedMinutes, 0);
  }, [stepIndex, steps]);

  const hasIncomingConflict = Boolean(savedDraft && incomingActive && hasIncomingContext);

  return {
    stepIndex,
    stepDirection,
    currentStep: steps[stepIndex]!,
    data,
    errors,
    setErrors,
    clearFieldError,
    updateData,
    completedSteps,
    deviceMode,
    setDeviceMode,
    savedDraft,
    hasStoredDraft,
    hasIncomingConflict,
    incomingActive,
    incomingContextSummary,
    draftSavedNotice,
    submitted,
    remainingMinutes,
    resumeDraft,
    applyIncomingAndDiscardDraft,
    discardDraft,
    goNext,
    goBack,
    goToStep,
    validationTick,
  };
}

export interface WizardShellProps<TData> {
  breadcrumbs: BreadcrumbItem[];
  pageTitle: string;
  pageLead: string;
  steps: readonly WizardStepConfig<TData>[];
  wizard: ReturnType<typeof useWizard<TData>>;
  /** Label for final step submit button (before Confirmation) */
  submitLabel?: string;
  /** Optional demo helper to fill current step with realistic fictitious data */
  onFillStepDemo?: () => void;
  /** Optional contextual right sidebar on desktop (e.g. live certificate preview + fee) */
  sidebar?: React.ReactNode;
  /** Optional compact summary rendered above step content on < lg mobile/tablet */
  mobileSummary?: React.ReactNode;
  children: React.ReactNode;
}

export function WizardShell<TData>({
  breadcrumbs,
  pageTitle,
  pageLead,
  steps,
  wizard,
  submitLabel,
  onFillStepDemo,
  sidebar,
  mobileSummary,
  children,
}: WizardShellProps<TData>) {
  const locale = useLocale() as Locale;
  const t = useTranslations('wizard.shell');
  const tCommon = useTranslations('common');

  const errorSummaryRef = React.useRef<HTMLDivElement>(null);
  const stepTopRef = React.useRef<HTMLDivElement>(null);
  const stepHeadingRef = React.useRef<HTMLHeadingElement>(null);
  const prevStepRef = React.useRef(wizard.stepIndex);

  React.useEffect(() => {
    if (prevStepRef.current !== wizard.stepIndex) {
      prevStepRef.current = wizard.stepIndex;
      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const targetEl = stepHeadingRef.current ?? stepTopRef.current;
      targetEl?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      targetEl?.focus({ preventScroll: true });
    }
  }, [wizard.stepIndex]);

  const stepAnnouncement = `${t('stepCounter', {
    current: formatNumber(wizard.stepIndex + 1, locale),
    total: formatNumber(steps.length, locale),
  })}: ${wizard.currentStep.title}`;

  React.useEffect(() => {
    if (wizard.validationTick > 0) {
      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      errorSummaryRef.current?.scrollIntoView({
        behavior: reduced ? 'auto' : 'smooth',
        block: 'start',
      });
      errorSummaryRef.current?.focus({ preventScroll: true });
    }
  }, [wizard.validationTick]);

  const isConfirmationStep = wizard.stepIndex === steps.length - 1;
  const isReviewStep = wizard.stepIndex === steps.length - 2;
  const isSubsequentStep = wizard.stepIndex > 0 && !isConfirmationStep;

  const stepperItems: StepItem[] = steps.map((step, idx) => ({
    id: step.id,
    label: step.shortTitle,
    status:
      idx === wizard.stepIndex
        ? Object.keys(wizard.errors).length > 0
          ? 'error'
          : 'current'
        : wizard.completedSteps.has(idx) || idx < wizard.stepIndex
          ? 'completed'
          : 'upcoming',
  }));

  const errorSummaryItems: ErrorSummaryItem[] = Object.entries(wizard.errors).map(
    ([fieldId, message]) => ({ fieldId, message }),
  );

  const savedDateLabel = React.useMemo(() => {
    if (!wizard.savedDraft?.savedAt) return '';
    const d = new Date(wizard.savedDraft.savedAt);
    return Number.isNaN(d.getTime()) ? '' : formatDate(d, locale);
  }, [wizard.savedDraft, locale]);

  return (
    <div className="pb-12 lg:pb-16">
      {/* Polite screen-reader step transition announcer */}
      <p className="sr-only" role="status" aria-live="polite">
        {stepAnnouncement}
      </p>

      {/* Breadcrumb Strip */}
      <div className="no-print border-border-subtle bg-surface border-b">
        <div className="bdris-container">
          <Breadcrumb items={breadcrumbs} />
        </div>
      </div>

      {/* Sovereign Deep-Emerald Wizard Header: Full Introduction on Step 0, Compact Contextual Bar on Steps 2+ */}
      <section className="no-print nakshi-pattern-dark bg-brand-dark border-b-[3px] border-[#B8892B]/70 text-white [html[data-contrast=high]_&]:border-white">
        <div className={isSubsequentStep ? 'bdris-container py-2.5 md:py-3.5' : 'bdris-container py-4 md:py-6'}>
          <div className="flex flex-wrap items-center justify-between gap-2.5 sm:items-start sm:gap-4">
            <div className={isSubsequentStep ? 'min-w-0 max-w-2xl space-y-1' : 'min-w-0 max-w-3xl space-y-1.5 sm:space-y-2'}>
              {!isSubsequentStep ? (
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 rounded-[6px] border border-white/20 bg-white/10 px-2.5 py-1 font-semibold text-white">
                    <span aria-hidden="true" className="bg-accent-red h-1.5 w-1.5 rounded-full" />
                    <span>{tCommon('conceptNote')}</span>
                  </span>
                  {!isConfirmationStep && wizard.remainingMinutes > 0 ? (
                    <span className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#E5C77B]/45 bg-[#E5C77B]/15 px-2.5 py-1 font-semibold text-[#F6E4B0] tabular-nums [html[data-contrast=high]_&]:border-white [html[data-contrast=high]_&]:text-white">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {t('timeEstimate', {
                        minutes: formatNumber(wizard.remainingMinutes, locale),
                      })}
                    </span>
                  ) : null}
                </div>
              ) : null}

              <div className="flex flex-wrap items-center gap-2">
                <h1
                  className={
                    isSubsequentStep
                      ? 'font-serif text-base leading-snug font-bold text-white sm:text-xl'
                      : 'heading-display text-white'
                  }
                >
                  {pageTitle}
                </h1>
                {isSubsequentStep && wizard.remainingMinutes > 0 ? (
                  <span className="inline-flex items-center gap-1 rounded-[5px] border border-[#E5C77B]/40 bg-[#E5C77B]/15 px-2 py-0.5 text-[11px] font-semibold text-[#F6E4B0] tabular-nums [html[data-contrast=high]_&]:border-white [html[data-contrast=high]_&]:text-white">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {t('timeEstimate', {
                      minutes: formatNumber(wizard.remainingMinutes, locale),
                    })}
                  </span>
                ) : null}
              </div>

              {!isSubsequentStep ? (
                <p className="max-w-[65ch] text-sm leading-relaxed text-white/88 sm:text-base">
                  {pageLead}
                </p>
              ) : null}

              {!isConfirmationStep ? (
                <p
                  data-privacy-mode-status={wizard.deviceMode}
                  className={
                    wizard.deviceMode === 'shared'
                      ? 'inline-flex items-start gap-1.5 rounded-[7px] border border-[#E5BE68]/50 bg-[#E5BE68]/15 px-2.5 py-1 text-[11.5px] leading-snug font-semibold text-[#F8E7B9] sm:text-xs'
                      : isSubsequentStep
                        ? 'hidden items-start gap-1.5 rounded-[7px] border border-emerald-300/25 bg-white/10 px-2.5 py-1 text-xs leading-snug font-medium text-white/90 sm:inline-flex'
                        : 'inline-flex items-start gap-1.5 rounded-[7px] border border-emerald-300/30 bg-white/10 px-2.5 py-1 text-[11.5px] leading-snug font-medium text-white/92 sm:text-xs'
                  }
                >
                  {wizard.deviceMode === 'shared' ? (
                    <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <Save className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-200" aria-hidden="true" />
                  )}
                  <span>
                    {wizard.deviceMode === 'shared'
                      ? t('sharedModeBanner')
                      : t('personalModeBanner')}
                  </span>
                </p>
              ) : null}
            </div>

            {/* Frosted Sovereign Device Privacy Mode + Clear Draft Control */}
            {!isConfirmationStep ? (
              <div className="flex flex-wrap items-center gap-1.5 sm:flex-col sm:items-end sm:gap-2">
                <div
                  role="group"
                  aria-label={t('deviceModeLabel')}
                  className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-[9px] border border-white/20 bg-black/25 p-0.5 sm:p-1"
                >
                  <button
                    type="button"
                    aria-pressed={wizard.deviceMode === 'personal'}
                    onClick={() => wizard.setDeviceMode('personal')}
                    className={
                      wizard.deviceMode === 'personal'
                        ? 'inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-[6px] bg-white px-2.5 text-xs font-bold text-[#003F32] shadow-xs transition-colors sm:min-h-[34px] sm:px-3'
                        : 'inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-[6px] px-2.5 text-xs font-semibold text-white/85 transition-colors hover:bg-white/10 hover:text-white sm:min-h-[34px] sm:px-3'
                    }
                  >
                    <Laptop className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t('devicePersonal')}</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={wizard.deviceMode === 'shared'}
                    onClick={() => wizard.setDeviceMode('shared')}
                    className={
                      wizard.deviceMode === 'shared'
                        ? 'inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-[6px] bg-[#E5BE68] px-2.5 text-xs font-bold text-[#1B1606] shadow-xs transition-colors sm:min-h-[34px] sm:px-3'
                        : 'inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-[6px] px-2.5 text-xs font-semibold text-white/85 transition-colors hover:bg-white/10 hover:text-white sm:min-h-[34px] sm:px-3'
                    }
                  >
                    <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t('deviceShared')}</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {wizard.deviceMode === 'shared' && !isSubsequentStep ? (
                    <div
                      role="status"
                      aria-live="polite"
                      className="inline-flex min-h-[30px] items-center gap-1.5 rounded-[7px] border border-[#E5BE68]/50 bg-[#E5BE68]/15 px-2.5 py-1 text-xs font-semibold text-[#F8E7B9]"
                    >
                      <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{t('sharedNoSaveNotice')}</span>
                    </div>
                  ) : wizard.draftSavedNotice && wizard.deviceMode === 'personal' ? (
                    <div
                      role="status"
                      aria-live="polite"
                      className="inline-flex min-h-[30px] items-center gap-1.5 rounded-[7px] border border-emerald-300/40 bg-emerald-400/15 px-2.5 py-1 text-xs font-semibold text-emerald-100"
                    >
                      <Save className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t('draftSaved')}</span>
                    </div>
                  ) : null}
                  {wizard.hasStoredDraft || wizard.deviceMode === 'shared' ? (
                    <button
                      type="button"
                      onClick={wizard.discardDraft}
                      className="inline-flex min-h-[30px] cursor-pointer items-center gap-1.5 rounded-[7px] border border-white/25 bg-white/10 px-2.5 py-1 text-xs font-semibold text-white transition-colors hover:border-rose-300/60 hover:bg-rose-500/25"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {wizard.deviceMode === 'shared'
                          ? t('clearSharedFormBtn')
                          : t('clearDraftBtn')}
                      </span>
                    </button>
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* Crisp Elevated Stepper Ribbon */}
      <div className="no-print border-border-subtle bg-surface border-b shadow-[0_2px_10px_rgba(0,63,50,0.04)]">
        <div className="bdris-container py-2 md:py-3.5">
          <Stepper
            steps={stepperItems}
            onStepClick={isConfirmationStep ? undefined : wizard.goToStep}
          />
        </div>
      </div>

      <div className="bdris-container mt-3 space-y-3.5 sm:mt-6 sm:space-y-5">
        {/* Resume Draft OR Incoming Context Conflict Banner (Never Silently Overwrites Saved Drafts) */}
        {wizard.savedDraft && !isConfirmationStep ? (
          <div className="no-print" data-wizard-draft-banner={wizard.hasIncomingConflict ? 'conflict' : 'resume'}>
            <Alert
              variant={wizard.hasIncomingConflict ? 'warning' : 'info'}
              title={wizard.hasIncomingConflict ? t('conflictTitle') : t('resumeTitle')}
              description={
                <div className="mt-1 space-y-3">
                  <p>
                    {wizard.hasIncomingConflict
                      ? t('conflictBody', {
                          step: formatNumber(wizard.savedDraft.stepIndex + 1, locale),
                          date: savedDateLabel,
                          summary: wizard.incomingContextSummary ?? '',
                        })
                      : t('resumeBody', {
                          step: formatNumber(wizard.savedDraft.stepIndex + 1, locale),
                          date: savedDateLabel,
                        })}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="primary" onClick={wizard.resumeDraft}>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span>{t('resumeBtn')}</span>
                    </Button>
                    {wizard.hasIncomingConflict ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={wizard.applyIncomingAndDiscardDraft}
                      >
                        <RotateCcw className="h-4 w-4" aria-hidden="true" />
                        <span>{t('useNewSelectionsBtn')}</span>
                      </Button>
                    ) : (
                      <Button size="sm" variant="outline" onClick={wizard.discardDraft}>
                        <RotateCcw className="h-4 w-4" aria-hidden="true" />
                        <span>{t('startFreshBtn')}</span>
                      </Button>
                    )}
                  </div>
                </div>
              }
            />
          </div>
        ) : wizard.incomingActive && wizard.incomingContextSummary && !isConfirmationStep ? (
          <div className="no-print" data-wizard-prefill-banner="true">
            <Alert
              variant="info"
              title={t('prefilledContextTitle')}
              description={t('prefilledContextBody', {
                summary: wizard.incomingContextSummary,
              })}
            />
          </div>
        ) : null}

        {/* Mobile/Tablet Collapsible Live Summary (above form on < lg) */}
        {mobileSummary && !isConfirmationStep ? (
          <div className="no-print lg:hidden">{mobileSummary}</div>
        ) : null}

        <div className="grid items-start gap-5 lg:grid-cols-12 lg:gap-8">
          {/* Primary Wizard Column */}
          <div
            ref={stepTopRef}
            tabIndex={-1}
            className={
              sidebar && !isConfirmationStep
                ? 'min-w-0 scroll-mt-24 space-y-4 focus:shadow-none focus:outline-none focus-visible:shadow-none focus-visible:outline-none sm:space-y-5 lg:col-span-8'
                : 'min-w-0 scroll-mt-24 space-y-4 focus:shadow-none focus:outline-none focus-visible:shadow-none focus-visible:outline-none sm:space-y-5 lg:col-span-12'
            }
          >
            {/* Error Summary */}
            {errorSummaryItems.length > 0 ? (
              <div ref={errorSummaryRef} tabIndex={-1} className="scroll-mt-24 focus:outline-none">
                <FormalMount variant="fade-down" triggerKey={wizard.validationTick}>
                  <ErrorSummary items={errorSummaryItems} />
                </FormalMount>
              </div>
            ) : null}

            {/* Compact Sovereign Step Header (Avoids repeating Stepper's mobile step counter) */}
            {!isConfirmationStep ? (
              <div className="no-print border-brand-tint-border/80 bg-surface flex flex-col gap-2 rounded-[12px] border border-l-4 border-l-brand-primary px-3.5 py-2.5 shadow-[0_2px_8px_rgba(0,63,50,0.04)] sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:rounded-[14px] sm:px-5 sm:py-3.5">
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="bg-brand-primary text-on-brand ring-brand-tint mt-0.5 hidden h-9 w-9 shrink-0 items-center justify-center rounded-[9px] font-serif text-sm font-bold tabular-nums shadow-[0_3px_10px_rgba(0,88,68,0.22)] ring-3 md:flex"
                  >
                    {formatNumber(wizard.stepIndex + 1, locale)}
                  </span>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <p className="text-brand-secondary hidden text-xs font-bold tracking-wider uppercase tabular-nums md:block">
                      {t('stepCounter', {
                        current: formatNumber(wizard.stepIndex + 1, locale),
                        total: formatNumber(steps.length, locale),
                      })}
                    </p>
                    <h2
                      ref={stepHeadingRef}
                      tabIndex={-1}
                      className="scroll-mt-24 font-serif text-lg leading-snug font-bold text-text-primary outline-none focus-visible:underline sm:text-xl md:text-2xl"
                    >
                      {wizard.currentStep.title}
                    </h2>
                    {wizard.currentStep.description ? (
                      <p className="text-text-secondary max-w-[65ch] text-xs leading-relaxed sm:text-sm">
                        {wizard.currentStep.description}
                      </p>
                    ) : null}
                  </div>
                </div>

                {onFillStepDemo ? (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={onFillStepDemo}
                    className="min-h-[36px] shrink-0 self-start text-xs sm:min-h-[40px] sm:self-center sm:text-sm"
                  >
                    <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                    <span>{t('fillDemoStep')}</span>
                  </Button>
                ) : null}
              </div>
            ) : null}

            {/* Active Step Content (Formal Directional GSAP Slide) */}
            <FormalMount
              variant={wizard.stepDirection >= 0 ? 'slide-next' : 'slide-prev'}
              triggerKey={wizard.stepIndex}
            >
              {children}
            </FormalMount>

            {/* Elevated Docked Back / Next Action Bar */}
            {!isConfirmationStep ? (
              <div className="no-print border-brand-tint-border/80 bg-surface rounded-[14px] border px-4 py-3.5 shadow-[0_4px_16px_rgba(0,63,50,0.06)] sm:px-5 sm:py-4">
                <div className="flex items-center justify-between gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={wizard.stepIndex === 0}
                    onClick={wizard.goBack}
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    <span>{tCommon('previous')}</span>
                  </Button>

                  <span className="border-brand-tint-border bg-brand-tint/60 text-brand-primary hidden rounded-full border px-3 py-1 text-xs font-bold tabular-nums sm:inline-flex">
                    {t('stepCounter', {
                      current: formatNumber(wizard.stepIndex + 1, locale),
                      total: formatNumber(steps.length, locale),
                    })}
                  </span>

                  <Button type="button" variant="primary" onClick={wizard.goNext}>
                    <span>
                      {isReviewStep
                        ? (submitLabel ?? t('submitApplication'))
                        : tCommon('continue')}
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            ) : null}
          </div>

          {/* Contextual Desktop Sidebar (Crisp clearance below sticky SiteHeader) */}
          {sidebar && !isConfirmationStep ? (
            <aside className="no-print hidden min-w-0 space-y-5 lg:sticky lg:top-16 lg:col-span-4 lg:block">
              {sidebar}
            </aside>
          ) : null}
        </div>
      </div>
    </div>
  );
}
