'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Ban,
  Building2,
  CheckCircle2,
  Clock,
  FileCheck2,
  FileEdit,
  FileSearch,
  FileText,
  Info,
  Phone,
  Printer,
  RotateCcw,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { PageHeader } from '@/components/ui/page-header';
import { StatusBadge } from '@/components/ui/status-badge';
import { Timeline, type TimelineEntry } from '@/components/ui/timeline';
import type { Locale } from '@/i18n/config';
import { getDevicePrivacyMode, subscribeDevicePrivacyMode } from '@/lib/device-privacy';
import { formatNumber } from '@/lib/format';
import {
  computeChecklistReadiness,
  formatResolvedFee,
  isRequirementSatisfied,
  resolveDeathEligibilityPlan,
  type DeathDelayCategory,
  type DeathPlaceCategory,
  type RegistrationOfficeScope,
} from '@/lib/registration-rules';

const DEATH_CHECKLIST_STORAGE_KEY = 'bdris.deathGuide.checked.v1';
const EMPTY_STRING_LIST: readonly string[] = [];
const deathStorageListeners = new Set<() => void>();
let cachedChecklistRaw: string | null | undefined;
let cachedChecklistVal: readonly string[] = EMPTY_STRING_LIST;
let transientSharedDeathChecklist: readonly string[] = EMPTY_STRING_LIST;

function subscribeDeathStorage(listener: () => void): () => void {
  deathStorageListeners.add(listener);
  const unsubPrivacy = subscribeDevicePrivacyMode(listener);
  if (typeof window === 'undefined') {
    return () => {
      deathStorageListeners.delete(listener);
      unsubPrivacy();
    };
  }
  const handler = () => listener();
  window.addEventListener('storage', handler);
  return () => {
    deathStorageListeners.delete(listener);
    unsubPrivacy();
    window.removeEventListener('storage', handler);
  };
}

function getDeathChecklistSnapshot(): readonly string[] {
  if (typeof window === 'undefined') return EMPTY_STRING_LIST;
  if (getDevicePrivacyMode() === 'shared') return transientSharedDeathChecklist;
  try {
    const raw = window.localStorage.getItem(DEATH_CHECKLIST_STORAGE_KEY);
    if (raw === cachedChecklistRaw) return cachedChecklistVal;
    cachedChecklistRaw = raw;
    if (!raw) {
      cachedChecklistVal = EMPTY_STRING_LIST;
      return cachedChecklistVal;
    }
    const parsed = JSON.parse(raw);
    cachedChecklistVal = Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === 'string')
      : EMPTY_STRING_LIST;
    return cachedChecklistVal;
  } catch {
    return EMPTY_STRING_LIST;
  }
}

function getHasDeathDraftSnapshot(): boolean {
  if (typeof window === 'undefined') return false;
  if (getDevicePrivacyMode() === 'shared') return false;
  try {
    return Boolean(window.localStorage.getItem('bdris.draft.death.v1'));
  } catch {
    return false;
  }
}

function writeDeathChecklist(next: string[]): void {
  if (typeof window === 'undefined') return;
  if (getDevicePrivacyMode() === 'shared') {
    transientSharedDeathChecklist = next;
    for (const l of deathStorageListeners) l();
    return;
  }
  try {
    const serialized = JSON.stringify(next);
    window.localStorage.setItem(DEATH_CHECKLIST_STORAGE_KEY, serialized);
    cachedChecklistRaw = serialized;
    cachedChecklistVal = next;
  } catch {
    // Ignore storage failures
  }
  for (const l of deathStorageListeners) l();
}

function clearDeathChecklist(): void {
  if (typeof window === 'undefined') return;
  if (getDevicePrivacyMode() === 'shared') {
    transientSharedDeathChecklist = EMPTY_STRING_LIST;
    for (const l of deathStorageListeners) l();
    return;
  }
  try {
    window.localStorage.removeItem(DEATH_CHECKLIST_STORAGE_KEY);
    cachedChecklistRaw = null;
    cachedChecklistVal = EMPTY_STRING_LIST;
  } catch {
    // Ignore
  }
  for (const l of deathStorageListeners) l();
}

export function DeathServicePage() {
  const locale = useLocale() as Locale;
  const t = useTranslations('deathService');
  const tCommon = useTranslations('common');
  const tFaqHome = useTranslations('home.faq');

  const [delay, setDelay] = React.useState<DeathDelayCategory>('0to45');
  const [place, setPlace] = React.useState<DeathPlaceCategory>('hospital');
  const [scope, setScope] = React.useState<RegistrationOfficeScope>('domestic');

  const checkedIds = React.useSyncExternalStore(
    subscribeDeathStorage,
    getDeathChecklistSnapshot,
    () => EMPTY_STRING_LIST,
  );
  const hasSavedDraft = React.useSyncExternalStore(
    subscribeDeathStorage,
    getHasDeathDraftSnapshot,
    () => false,
  );

  const toggleDoc = (id: string) => {
    const next = checkedIds.includes(id)
      ? checkedIds.filter((item) => item !== id)
      : [...checkedIds, id];
    writeDeathChecklist(next);
  };

  const resetChecklist = () => {
    clearDeathChecklist();
  };

  const deathPlan = React.useMemo(
    () => resolveDeathEligibilityPlan({ delay, place, scope }),
    [delay, place, scope],
  );

  const readiness = React.useMemo(
    () =>
      computeChecklistReadiness(
        deathPlan.mandatoryRequirements,
        deathPlan.supportingDocuments,
        checkedIds,
      ),
    [deathPlan.mandatoryRequirements, deathPlan.supportingDocuments, checkedIds],
  );

  const feeText = formatResolvedFee(
    deathPlan.feeRule,
    locale,
    tCommon('free'),
    deathPlan.feeRule.isSampleFee ? t('guide.sampleWord') : undefined,
  );

  const delayTranslationKey: Record<DeathDelayCategory, 'd0_45' | 'd46_5y' | 'd5plus'> = {
    '0to45': 'd0_45',
    '46dTo5y': 'd46_5y',
    over5y: 'd5plus',
  };

  const overviewItems = [
    { key: 'who', icon: Users },
    { key: 'documents', icon: FileText },
    { key: 'fees', icon: CheckCircle2 },
    { key: 'time', icon: Clock },
    { key: 'where', icon: Building2 },
    { key: 'collect', icon: FileCheck2 },
  ] as const;

  const processSteps: TimelineEntry[] = [
    {
      id: 'ds1',
      title: t('process.s1Title'),
      description: t('process.s1Desc'),
      state: 'completed',
    },
    {
      id: 'ds2',
      title: t('process.s2Title'),
      description: t('process.s2Desc'),
      state: 'current',
    },
    {
      id: 'ds3',
      title: t('process.s3Title'),
      description: t('process.s3Desc'),
      state: 'pending',
    },
    {
      id: 'ds4',
      title: t('process.s4Title'),
      description: t('process.s4Desc'),
      state: 'pending',
    },
    {
      id: 'ds5',
      title: t('process.s5Title'),
      description: t('process.s5Desc'),
      state: 'pending',
    },
  ];

  const relatedServices = [
    {
      href: '/track',
      icon: Clock,
      title: t('related.track.title'),
      desc: t('related.track.desc'),
    },
    {
      href: '/services/death/correction',
      icon: FileEdit,
      title: t('related.correction.title'),
      desc: t('related.correction.desc'),
    },
    {
      href: '/services/death/reprint',
      icon: Printer,
      title: t('related.reprint.title'),
      desc: t('related.reprint.desc'),
    },
    {
      href: '/services/death/search',
      icon: FileSearch,
      title: t('related.search.title'),
      desc: t('related.search.desc'),
    },
    {
      href: '/print?type=death',
      icon: FileText,
      title: t('related.print.title'),
      desc: t('related.print.desc'),
    },
    {
      href: '/services/death/cancel',
      icon: Ban,
      title: t('related.cancel.title'),
      desc: t('related.cancel.desc'),
    },
  ] as const;

  return (
    <div className="pb-16">
      {/* Sovereign Deep-Emerald Death Service Hero */}
      <PageHeader
        breadcrumbs={[{ label: tCommon('home'), href: '/' }, { label: t('breadcrumb') }]}
        title={t('hero.title')}
        lead={t('hero.lead')}
        className="pb-6"
        actions={
          <div className="flex flex-wrap gap-3">
            <Button
              asChild
              size="lg"
              className="rounded-[12px] border-white/20 bg-white text-[#003E30] hover:bg-[#E8F3EE] [html[data-contrast=high]_&]:border-white [html[data-contrast=high]_&]:bg-white [html[data-contrast=high]_&]:text-black"
            >
              <Link href="/services/death/apply">
                <span>{hasSavedDraft ? t('hero.resumeCta') : t('hero.primaryCta')}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="rounded-[12px] border-white/35 bg-white/10 text-white hover:bg-white/20 hover:text-white"
            >
              <Link href="/verify?tab=death">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>{t('hero.verifyCta')}</span>
              </Link>
            </Button>
          </div>
        }
      />

      {/* Overlapping Balanced 12-Col Death Service Workspace (Checklist First + Sticky Sovereign Summary) */}
      <div className="bdris-container relative z-10 -mt-9 space-y-8">
        <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-7">
          {/* Left 8 Cols: Primary Interactive Death Checklist & UBRN Prerequisite */}
          <div className="space-y-6 lg:col-span-8">
            <Alert
              variant="info"
              title={t('ubrnAlertTitle')}
              description={t('ubrnAlertBody')}
            />

            {/* Interactive Death Document & Fee Guide (Elevated Sovereign Card) */}
            <section
              aria-labelledby="death-guide-heading"
              className="border-brand-tint-border/90 bg-surface overflow-hidden rounded-[18px] border shadow-[0_12px_36px_-10px_rgba(0,63,50,0.14)] [html[data-contrast=high]_&]:border-white"
            >
              <div
                aria-hidden="true"
                className="h-1 w-full bg-gradient-to-r from-[#005844] via-[#087A60] to-[#B8892B]"
              />
              <div className="nakshi-pattern border-border-subtle bg-[#EFF7F3] border-b px-5 py-4 sm:px-6 [html[data-contrast=high]_&]:bg-[#101916]">
                <h2
                  id="death-guide-heading"
                  className="text-text-primary font-serif text-xl font-bold sm:text-2xl"
                >
                  {t('guide.title')}
                </h2>
                <p className="text-text-secondary mt-1 text-sm">{t('guide.subtitle')}</p>
              </div>

              <div className="space-y-5 p-5 sm:p-6">
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="space-y-2">
                    <p className="text-text-primary text-xs font-bold tracking-wide uppercase">
                      {t('guide.delayLabel')}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {(['0to45', '46dTo5y', 'over5y'] as const).map((k) => (
                        <Button
                          key={k}
                          size="sm"
                          variant={delay === k ? 'primary' : 'outline'}
                          onClick={() => setDelay(k)}
                          className="rounded-full text-xs"
                        >
                          {t(`guide.delays.${delayTranslationKey[k]}`)}
                        </Button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-text-primary text-xs font-bold tracking-wide uppercase">
                      {t('guide.locationLabel')}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {(['domestic', 'mission'] as const).map((loc) => (
                        <Button
                          key={loc}
                          size="sm"
                          variant={scope === loc ? 'primary' : 'outline'}
                          onClick={() => setScope(loc)}
                          className="rounded-full text-xs"
                        >
                          {t(`guide.locations.${loc}`)}
                        </Button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-text-primary text-xs font-bold tracking-wide uppercase">
                      {t('guide.placeLabel')}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {(['hospital', 'home', 'abroad'] as const).map((k) => (
                        <Button
                          key={k}
                          size="sm"
                          variant={place === k ? 'primary' : 'outline'}
                          onClick={() => setPlace(k)}
                          className="rounded-full text-xs"
                        >
                          {t(`guide.places.${k}`)}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="border-brand-tint-border bg-[#EDF7F2] flex flex-wrap items-center justify-between gap-3 rounded-[14px] border p-4 [html[data-contrast=high]_&]:bg-[#101916]">
                  <div>
                    <p className="text-brand-primary text-xs font-bold tracking-wider uppercase [html[data-contrast=high]_&]:text-white">
                      {t('guide.feeLabel')}
                    </p>
                    <p className="text-brand-dark font-serif text-2xl font-bold tabular-nums [html[data-contrast=high]_&]:text-white">
                      {feeText}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="border-brand-tint-border bg-surface text-brand-primary rounded-full border px-3 py-1 text-xs font-bold tabular-nums [html[data-contrast=high]_&]:text-white">
                      {t('guide.progressLabel', {
                        checked: formatNumber(readiness.mandatoryCompleted, locale),
                        total: formatNumber(readiness.mandatoryTotal, locale),
                      })}{' '}
                      ({formatNumber(readiness.mandatoryPct, locale)}%)
                    </span>
                    {readiness.mandatoryCompleted > 0 || readiness.supportingCompleted > 0 ? (
                      <Button size="sm" variant="ghost" onClick={resetChecklist}>
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t('guide.resetBtn')}</span>
                      </Button>
                    ) : null}
                  </div>
                </div>

                <ul className="space-y-2.5">
                  {deathPlan.mandatoryRequirements.map((req) => {
                    const satisfied = isRequirementSatisfied(req, checkedIds);
                    if (req.kind === 'alternativeGroup') {
                      return (
                        <li
                          key={req.id}
                          className="border-[#D8E7E1] bg-[#F7FBF9] space-y-2.5 rounded-[12px] border p-3.5 [html[data-contrast=high]_&]:border-white/30 [html[data-contrast=high]_&]:bg-[#101916]"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <p className="text-text-primary text-sm font-bold">
                                {t(`guide.docs.${req.groupTitleKey}`)}
                              </p>
                              <p className="text-text-secondary text-xs">
                                {t(`guide.docs.${req.groupDescKey}`)}
                              </p>
                            </div>
                            <StatusBadge
                              variant={satisfied ? 'approved' : 'pending'}
                              label={satisfied ? t('guide.badgeReady') : t('guide.badgeChooseOne')}
                              className="shrink-0"
                            />
                          </div>
                          <div className="border-border-subtle space-y-2 border-t pt-2.5">
                            {req.options.map((opt) => (
                              <Checkbox
                                key={opt.id}
                                checked={checkedIds.includes(opt.id)}
                                onCheckedChange={() => toggleDoc(opt.id)}
                                label={t(`guide.docs.${opt.titleKey}`)}
                                description={t(`guide.docs.${opt.descKey}`)}
                              />
                            ))}
                          </div>
                        </li>
                      );
                    }
                    return (
                      <li
                        key={req.id}
                        className="border-[#D8E7E1] bg-[#F7FBF9] rounded-[12px] border p-3.5 [html[data-contrast=high]_&]:border-white/30 [html[data-contrast=high]_&]:bg-[#101916]"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <Checkbox
                            checked={satisfied}
                            onCheckedChange={() => toggleDoc(req.id)}
                            label={t(`guide.docs.${req.titleKey}`)}
                            description={t(`guide.docs.${req.descKey}`)}
                          />
                          <StatusBadge
                            variant={satisfied ? 'approved' : 'pending'}
                            label={
                              satisfied
                                ? t('guide.badgeReady')
                                : req.category === 'conditional'
                                  ? t('guide.badgeConditional')
                                  : t('guide.badgeRequired')
                            }
                            className="shrink-0"
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>

                {deathPlan.supportingDocuments.length > 0 ? (
                  <div className="border-border-subtle space-y-2.5 border-t pt-4">
                    <p className="text-text-secondary text-xs font-bold tracking-wider uppercase">
                      {t('guide.supportingHeading')}
                    </p>
                    <ul className="space-y-2">
                      {deathPlan.supportingDocuments.map((doc) => {
                        const isChecked = checkedIds.includes(doc.id);
                        return (
                          <li
                            key={doc.id}
                            className="border-border-subtle bg-surface-subtle/40 rounded-[12px] border p-3.5"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <Checkbox
                                checked={isChecked}
                                onCheckedChange={() => toggleDoc(doc.id)}
                                label={t(`guide.docs.${doc.titleKey}`)}
                                description={t(`guide.docs.${doc.descKey}`)}
                              />
                              <StatusBadge
                                variant={isChecked ? 'approved' : 'info'}
                                label={isChecked ? t('guide.badgeReady') : t('guide.badgeHelpful')}
                                className="shrink-0"
                              />
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ) : null}

                {/* Post-submission printed copy reminder */}
                <div className="border-brand-tint-border bg-brand-tint/35 rounded-[12px] border p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-text-primary text-sm font-bold">
                      {t(`guide.docs.${deathPlan.postSubmissionItem.titleKey}`)}
                    </p>
                    <StatusBadge variant="info" label={t('guide.badgeAfterOnline')} />
                  </div>
                  <p className="text-text-secondary mt-1 text-xs leading-relaxed">
                    {t(`guide.docs.${deathPlan.postSubmissionItem.descKey}`)}
                  </p>
                </div>
              </div>
            </section>
          </div>

          {/* Right 4 Cols: Sticky Sovereign Summary & Helpline Panel */}
          <aside className="space-y-5 lg:sticky lg:top-20 lg:col-span-4">
            <div className="border-brand-tint-border/90 bg-surface overflow-hidden rounded-[18px] border shadow-[0_14px_38px_-10px_rgba(0,63,50,0.16)] [html[data-contrast=high]_&]:border-white">
              <div className="nakshi-pattern-dark bg-brand-dark border-b-[3px] border-[#E5BE68]/70 px-5 py-4 text-white">
                <h2 className="font-serif text-lg font-bold text-white">{t('sidebar.title')}</h2>
                <p className="mt-1 font-serif text-2xl font-bold text-[#F3DFA2] tabular-nums [html[data-contrast=high]_&]:text-white">
                  {feeText}
                </p>
                <p className="mt-0.5 text-xs text-white/80">
                  {t(`guide.delays.${delayTranslationKey[delay]}`)} · {t(`guide.locations.${scope}`)}
                </p>
              </div>

              <div className="space-y-4 p-5 text-sm">
                <div className="space-y-1.5">
                  <div className="flex justify-between gap-2 text-xs font-semibold">
                    <span className="text-text-secondary">{t('sidebar.readiness')}</span>
                    <span className="text-brand-primary font-bold tabular-nums">
                      {formatNumber(readiness.mandatoryCompleted, locale)} /{' '}
                      {formatNumber(readiness.mandatoryTotal, locale)} (
                      {formatNumber(readiness.mandatoryPct, locale)}%)
                    </span>
                  </div>
                  <div className="bg-surface-subtle h-2 w-full overflow-hidden rounded-full">
                    <div
                      className="bg-brand-primary h-full rounded-full transition-all duration-200"
                      style={{ width: `${readiness.mandatoryPct}%` }}
                    />
                  </div>
                </div>

                <div className="border-border-subtle flex justify-between gap-2 border-t pt-3">
                  <span className="text-text-secondary">{t('sidebar.estTime')}</span>
                  <span className="text-text-primary font-bold">{t('sidebar.estTimeVal')}</span>
                </div>

                <Button asChild className="min-h-[48px] w-full rounded-[12px]">
                  <Link href="/services/death/apply">
                    <span>{hasSavedDraft ? t('hero.resumeCta') : t('hero.primaryCta')}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>

                <p className="text-text-secondary flex items-start gap-2 text-xs leading-relaxed">
                  <Info
                    className="text-brand-primary mt-0.5 h-3.5 w-3.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{t('sidebar.demoNote')}</span>
                </p>
              </div>
            </div>

            <div className="border-brand-tint-border/90 bg-surface space-y-3 rounded-[16px] border p-5 text-sm shadow-[0_10px_28px_-10px_rgba(0,63,50,0.1)] [html[data-contrast=high]_&]:border-white">
              <div className="flex items-center gap-3">
                <span className="bg-brand-tint text-brand-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px]">
                  <Phone className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-text-primary font-bold">{tFaqHome('helpCardTitle')}</p>
                  <p className="text-brand-primary font-serif text-xl font-bold tabular-nums">
                    {tFaqHome('helplineNumber')}
                  </p>
                </div>
              </div>
              <p className="text-text-secondary text-xs">{tFaqHome('helplineHours')}</p>
              <Button asChild variant="outline" size="sm" className="w-full rounded-[10px]">
                <Link href="/help">{tFaqHome('helpCta')}</Link>
              </Button>
            </div>
          </aside>
        </div>

        {/* Full-Width Secondary Sections: 5-Step Process, Service Overview, Related Services & FAQ */}
        <div className="space-y-8">
          {/* 5-Step Process */}
          <section
            aria-labelledby="death-process-heading"
            className="border-brand-tint-border/90 bg-surface overflow-hidden rounded-[18px] border shadow-[0_10px_30px_-10px_rgba(0,63,50,0.1)] [html[data-contrast=high]_&]:border-white"
          >
            <div className="nakshi-pattern border-border-subtle bg-[#EFF7F3] border-b px-5 py-4 sm:px-6 [html[data-contrast=high]_&]:bg-[#101916]">
              <h2
                id="death-process-heading"
                className="text-text-primary font-serif text-xl font-bold sm:text-2xl"
              >
                {t('process.title')}
              </h2>
            </div>
            <div className="p-5 sm:p-6">
              <Timeline items={processSteps} headingAs="h3" />
            </div>
          </section>

          {/* Service Overview (6 Key Topics in Clean 3-Col Grid on Desktop, Accordion on Mobile) */}
          <section aria-labelledby="death-overview-heading" className="space-y-4">
            <div className="space-y-1">
              <h2 id="death-overview-heading" className="heading-section text-text-primary">
                {t('overview.title')}
              </h2>
              <p className="text-text-secondary text-sm sm:text-base">{t('overview.subtitle')}</p>
            </div>

            <div className="hidden gap-4 md:grid md:grid-cols-2 lg:grid-cols-3">
              {overviewItems.map(({ key, icon: Icon }) => (
                <Card key={key} className="rounded-[14px]">
                  <CardHeader className="pb-2">
                    <div className="flex items-center gap-2.5">
                      <span className="bg-brand-tint text-brand-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px]">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <CardTitle as="h3" className="text-base">
                        {t(`overview.items.${key}.title`)}
                      </CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-text-secondary text-sm leading-relaxed">
                      {t(`overview.items.${key}.desc`)}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="border-border-subtle bg-surface rounded-[14px] border px-4 py-1 md:hidden">
              <Accordion type="single" collapsible defaultValue="who">
                {overviewItems.map(({ key }) => (
                  <AccordionItem key={key} value={key}>
                    <AccordionTrigger>{t(`overview.items.${key}.title`)}</AccordionTrigger>
                    <AccordionContent>{t(`overview.items.${key}.desc`)}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </section>

          {/* Related Death Services */}
          <section aria-labelledby="death-related-heading" className="space-y-4">
            <h2 id="death-related-heading" className="heading-section text-text-primary">
              {t('related.title')}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {relatedServices.map(({ href, icon: Icon, title, desc }) => (
                <Link key={href} href={href} className="group block h-full">
                  <Card interactive className="flex h-full flex-col justify-between rounded-[14px]">
                    <CardHeader className="pb-2">
                      <div className="bg-brand-tint text-brand-primary group-hover:bg-brand-primary group-hover:text-on-brand mb-2 flex h-10 w-10 items-center justify-center rounded-[10px] transition-colors">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <CardTitle as="h3" className="group-hover:text-brand-primary text-base">
                        {title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <p className="text-text-secondary text-sm leading-relaxed">{desc}</p>
                      <span className="text-brand-primary inline-flex items-center gap-1 text-xs font-bold">
                        <span>{t('related.openLink')}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </section>

          {/* FAQs */}
          <section
            aria-labelledby="death-faq-heading"
            className="border-brand-tint-border/90 bg-surface overflow-hidden rounded-[18px] border shadow-[0_10px_28px_-10px_rgba(0,63,50,0.08)] [html[data-contrast=high]_&]:border-white"
          >
            <div className="nakshi-pattern border-border-subtle bg-[#EFF7F3] border-b px-5 py-4 sm:px-6 [html[data-contrast=high]_&]:bg-[#101916]">
              <h2
                id="death-faq-heading"
                className="text-text-primary font-serif text-xl font-bold"
              >
                {t('faq.title')}
              </h2>
            </div>
            <div className="px-5 py-2 sm:px-6">
              <Accordion type="single" collapsible defaultValue="q1">
                {(['q1', 'q2', 'q3', 'q4'] as const).map((qk) => (
                  <AccordionItem key={qk} value={qk}>
                    <AccordionTrigger>{t(`faq.${qk}`)}</AccordionTrigger>
                    <AccordionContent>{t(`faq.a${qk.slice(1)}`)}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
