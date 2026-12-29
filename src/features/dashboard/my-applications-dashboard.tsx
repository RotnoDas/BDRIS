'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  FileEdit,
  FilePlus,
  FileText,
  Loader2,
  LogIn,
  LogOut,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  WifiOff,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Alert } from '@/components/ui/alert';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { StatusChip } from '@/components/ui/status-chip';
import { setOfflinePreviewMode, triggerSessionTimeoutDialog } from '@/components/ui/system-states';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/toast';
import { RegistrarDashboard } from '@/features/registrar/registrar-dashboard';
import type { Locale } from '@/i18n/config';
import { cn } from '@/lib/cn';
import {
  clearDraftByKey,
  DEFAULT_DEMO_CITIZEN,
  DEFAULT_DEMO_REGISTRAR,
  signInDemoUser,
  signOutDemoUser,
  useActiveWizardDrafts,
  useDemoApplications,
  useDemoSession,
  type DemoApplicationItem,
} from '@/lib/demo-auth';
import {
  parseCalendarIsoDate,
  resubmitReturnedDemoApplication,
} from '@/lib/demo-workflow-store';
import { setPayHandoff, setPrintHandoff } from '@/lib/ephemeral-handoff';
import { formatDate, formatDigits, formatFeeBDT, formatNumber } from '@/lib/format';

export function MyApplicationsDashboard() {
  const session = useDemoSession();
  // Strict role separation: registrar demo session NEVER mounts citizen draft hooks or views
  if (session?.role === 'registrar') {
    return <RegistrarDashboard />;
  }
  return <CitizenDashboardView />;
}

function CitizenDashboardView() {
  const locale = useLocale() as Locale;
  const t = useTranslations('dashboard');
  const tReg = useTranslations('registrar');
  const tCommon = useTranslations('common');
  const tPrint = useTranslations('printCenter.types');
  const { toast } = useToast();

  const session = useDemoSession();
  const applications = useDemoApplications();
  const drafts = useActiveWizardDrafts();

  const [query, setQuery] = React.useState('');
  const [filterKind, setFilterKind] = React.useState<string>('all');
  const [offlineOn, setOfflineOn] = React.useState(false);
  const [skeletonPreview, setSkeletonPreview] = React.useState(false);
  const [resubmitTarget, setResubmitTarget] = React.useState<DemoApplicationItem | null>(null);
  const [resubmitNote, setResubmitNote] = React.useState('');
  const [resubmitErr, setResubmitErr] = React.useState<string | null>(null);

  const handleCitizenResubmit = () => {
    if (!resubmitTarget) return;
    const res = resubmitReturnedDemoApplication({
      applicationId: resubmitTarget.id,
      clarificationNote: resubmitNote,
    });
    if (!res.ok) {
      setResubmitErr(tReg('citizenResubmit.noteRequiredError'));
      return;
    }
    toast({
      variant: 'success',
      title: tReg('citizenResubmit.successToast'),
      description: formatDigits(resubmitTarget.id, locale),
    });
    setResubmitTarget(null);
    setResubmitNote('');
    setResubmitErr(null);
  };

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return applications.filter((app) => {
      if (filterKind !== 'all' && app.kind !== filterKind) return false;
      if (!q) return true;
      return (
        app.id.toLowerCase().includes(q) ||
        app.applicantNameBn.toLowerCase().includes(q) ||
        app.applicantNameEn.toLowerCase().includes(q) ||
        app.officeEn.toLowerCase().includes(q)
      );
    });
  }, [applications, filterKind, query]);

  const draftLabel = (kind: 'birth' | 'death' | 'correction') =>
    kind === 'birth'
      ? t('draftKindBirth')
      : kind === 'death'
        ? t('draftKindDeath')
        : t('draftKindCorrection');

  const handleToggleOffline = () => {
    const next = !offlineOn;
    setOfflineOn(next);
    setOfflinePreviewMode(next);
  };

  const formatSubmittedIso = (iso: string) => {
    const d = parseCalendarIsoDate(iso);
    return d ? formatDate(d, locale) : formatDigits(iso, locale);
  };

  const approvedCount = applications.filter((a) => a.status === 'approved').length;
  const pendingFeeCount = applications.filter((a) => !a.feePaid && a.feeBdt > 0).length;

  const kpiCards = [
    { label: t('kpiTotal'), value: applications.length, icon: FileText },
    { label: t('kpiApproved'), value: approvedCount, icon: CheckCircle2 },
    { label: t('kpiDrafts'), value: drafts.length, icon: FileEdit },
    { label: t('kpiPendingFee'), value: pendingFeeCount, icon: CreditCard },
  ];

  return (
    <div className="pb-16">
      {/* Breadcrumb Bar */}
      <div className="no-print border-border-subtle bg-surface border-b">
        <div className="bdris-container">
          <Breadcrumb items={[{ label: tCommon('home'), href: '/' }, { label: t('pageTitle') }]} />
        </div>
      </div>

      {/* Sovereign Deep-Emerald Dashboard Hero */}
      <section className="no-print nakshi-pattern-dark bg-brand-dark border-b-[3px] border-[#B8892B]/65 text-white [html[data-contrast=high]_&]:border-white">
        <div className="bdris-container pt-7 pb-14 md:pt-9 md:pb-16">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-white/95">
                  <span aria-hidden="true" className="bg-accent-red h-2 w-2 shrink-0 rounded-full" />
                  <span>{tCommon('conceptNote')}</span>
                </span>
                {session ? (
                  <span className="inline-flex items-center rounded-full border border-[#E5C77B]/45 bg-[#E5C77B]/15 px-3 py-1 text-xs font-bold text-[#F3DFA2]">
                    {session.role === 'registrar' ? t('roleRegistrar') : t('roleCitizen')}
                  </span>
                ) : null}
              </div>
              <h1 className="heading-display text-white">{t('pageTitle')}</h1>
              <p className="max-w-[62ch] text-sm leading-relaxed text-white/88 sm:text-base">
                {t('pageLead')}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                variant="outline"
                size="sm"
                className="min-h-[44px] rounded-full border-[#E5C77B]/45 bg-[#E5C77B]/15 px-4 text-[#F3DFA2] hover:bg-[#E5C77B]/25 hover:text-white"
                onClick={() => signInDemoUser(DEFAULT_DEMO_REGISTRAR)}
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>{tReg('header.switchRegistrarBtn')}</span>
              </Button>
              {session ? (
                <Button
                  variant="outline"
                  size="sm"
                  className="min-h-[44px] rounded-full border-white/35 bg-white/10 px-4 text-white hover:bg-white/20 hover:text-white"
                  onClick={() => signOutDemoUser()}
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>{t('signOutBtn')}</span>
                </Button>
              ) : (
                <Button
                  asChild
                  variant="outline"
                  size="sm"
                  className="min-h-[44px] rounded-full border-white/35 bg-white/10 px-4 text-white hover:bg-white/20 hover:text-white"
                >
                  <Link href="/login">
                    <LogIn className="h-4 w-4" aria-hidden="true" />
                    <span>{t('quickSignInBtn')}</span>
                  </Link>
                </Button>
              )}
              <Button
                asChild
                size="sm"
                className="min-h-[44px] rounded-full border-white/20 bg-white px-5 text-[#003E30] hover:bg-[#E8F3EE] [html[data-contrast=high]_&]:bg-white [html[data-contrast=high]_&]:text-black"
              >
                <Link href="/services/birth/apply">
                  <FilePlus className="h-4 w-4" aria-hidden="true" />
                  <span>{t('newBirthBtn')}</span>
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Overlapping Elevated KPI Strip & Application Workspace */}
      <div className="bdris-container relative z-10 -mt-9 space-y-7">
        {/* 01. Four Overlapping Sovereign KPI Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {kpiCards.map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="border-brand-tint-border/90 bg-surface relative overflow-hidden rounded-[16px] border p-5 shadow-[0_12px_30px_-10px_rgba(0,63,50,0.14)] [html[data-contrast=high]_&]:border-white"
            >
              <div
                aria-hidden="true"
                className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-[#005844] via-[#087A60] to-[#B8892B]"
              />
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-text-secondary text-xs font-bold tracking-wider uppercase">
                    {label}
                  </p>
                  <p className="text-brand-primary mt-1.5 font-serif text-3xl font-bold tabular-nums [html[data-contrast=high]_&]:text-white">
                    {formatNumber(value, locale)}
                  </p>
                </div>
                <span className="bg-brand-tint text-brand-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* 02. Active User Profile / Guest Callout */}
        {!session ? (
          <Alert
            variant="info"
            title={t('guestBannerTitle')}
            description={
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <p>{t('guestBannerBody')}</p>
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => signInDemoUser(DEFAULT_DEMO_CITIZEN)}
                >
                  {t('quickSignInBtn')}
                </Button>
              </div>
            }
          />
        ) : (
          <div className="border-brand-tint-border bg-surface flex flex-wrap items-center justify-between gap-4 rounded-[16px] border border-l-4 border-l-brand-primary px-5 py-4 shadow-[var(--shadow-xs)] [html[data-contrast=high]_&]:border-white">
            <div>
              <p className="text-text-primary text-lg font-bold">
                {locale === 'bn' ? session.nameBn : session.nameEn}
              </p>
              <p className="text-text-secondary text-sm">
                {formatDigits(session.mobile, locale)} · {session.email}
                {session.officeBn
                  ? ` · ${locale === 'bn' ? session.officeBn : session.officeEn}`
                  : ''}
              </p>
            </div>
            <StatusChip variant="verified" />
          </div>
        )}

        {/* 03. Active Unfinished Drafts Panel */}
        <section
          aria-labelledby="drafts-heading"
          className="border-brand-tint-border/90 bg-surface overflow-hidden rounded-[18px] border shadow-[0_10px_30px_-10px_rgba(0,63,50,0.1)] [html[data-contrast=high]_&]:border-white"
        >
          <div className="nakshi-pattern border-border-subtle bg-[#EFF7F3] flex items-center gap-3 border-b px-5 py-4 sm:px-6 [html[data-contrast=high]_&]:bg-[#101916]">
            <span className="bg-brand-primary text-on-brand flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px]">
              <FileEdit className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <h2 id="drafts-heading" className="text-text-primary font-serif text-xl font-bold">
              {t('draftsTitle')}
            </h2>
          </div>

          <div className="p-5 sm:p-6">
            {drafts.length === 0 ? (
              <p className="text-text-secondary text-sm">{t('draftsEmpty')}</p>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {drafts.map((draft) => {
                  const d = new Date(draft.savedAt);
                  return (
                    <div
                      key={draft.key}
                      className="border-[#D4E4DD] bg-[#F6FAF8] flex flex-col justify-between gap-4 rounded-[14px] border p-4 shadow-[var(--shadow-xs)] [html[data-contrast=high]_&]:border-white/30 [html[data-contrast=high]_&]:bg-[#101916]"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <StatusChip variant="pending" />
                          {!Number.isNaN(d.getTime()) ? (
                            <span className="text-text-secondary text-xs">
                              {formatDate(d, locale)}
                            </span>
                          ) : null}
                        </div>
                        <h3 className="text-text-primary font-serif text-base font-bold">
                          {draftLabel(draft.kind)}
                        </h3>
                        <p className="text-text-secondary text-xs font-semibold">
                          {t('draftStepMeta', {
                            step: formatNumber(draft.stepIndex + 1, locale),
                            total: formatNumber(draft.totalSteps, locale),
                          })}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button asChild size="sm" variant="primary" className="rounded-[9px]">
                          <Link href={draft.href}>
                            <span>{t('resumeDraftBtn')}</span>
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </Link>
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => clearDraftByKey(draft.key)}
                          className="rounded-[9px]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t('deleteDraftBtn')}</span>
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* 04. Submitted Applications Sovereign Table Console */}
        <section
          aria-labelledby="apps-heading"
          className="border-brand-tint-border/90 bg-surface overflow-hidden rounded-[18px] border shadow-[0_12px_36px_-10px_rgba(0,63,50,0.12)] [html[data-contrast=high]_&]:border-white"
        >
          <div className="nakshi-pattern-dark bg-brand-dark flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-white sm:px-6">
            <h2 id="apps-heading" className="font-serif text-xl font-bold text-white">
              {t('appsTitle')}
            </h2>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['all', t('filterAll')],
                  ['birth', t('filterBirth')],
                  ['death', t('filterDeath')],
                  ['correction', t('filterCorrection')],
                  ['reprint', t('filterReprint')],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  aria-pressed={filterKind === val}
                  onClick={() => setFilterKind(val)}
                  className={cn(
                    'min-h-[36px] cursor-pointer rounded-full border px-3 py-1 text-xs font-bold transition-colors',
                    filterKind === val
                      ? 'border-white bg-white text-[#003F32]'
                      : 'border-white/25 bg-white/10 text-white/90 hover:bg-white/20',
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4 p-5 sm:p-6">
            <Input
              id="dashboard-search"
              type="search"
              aria-label={t('searchPlaceholder')}
              placeholder={t('searchPlaceholder')}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              containerClassName="max-w-md"
            />

            {filtered.length === 0 ? (
              <EmptyState
                icon={Search}
                title={t('emptyTitle')}
                description={t('emptyDesc')}
                actions={
                  <>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setQuery('');
                        setFilterKind('all');
                      }}
                    >
                      {t('resetFiltersBtn')}
                    </Button>
                    <Button asChild variant="primary">
                      <Link href="/services/birth/apply">{t('newBirthBtn')}</Link>
                    </Button>
                  </>
                }
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('colId')}</TableHead>
                    <TableHead>{t('colType')}</TableHead>
                    <TableHead>{t('colOffice')}</TableHead>
                    <TableHead>{t('colStatus')}</TableHead>
                    <TableHead>{t('colActions')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((app) => (
                    <TableRow key={app.id}>
                      <TableCell className="text-brand-primary font-mono text-xs font-bold whitespace-nowrap sm:text-sm">
                        {formatDigits(app.id, locale)}
                      </TableCell>
                      <TableCell>
                        <p className="text-text-primary font-semibold">
                          {locale === 'bn' ? app.applicantNameBn : app.applicantNameEn}
                        </p>
                        <p className="text-text-secondary text-xs">
                          {tPrint(app.kind)} · {formatSubmittedIso(app.submittedDateIso)}
                        </p>
                      </TableCell>
                      <TableCell className="text-text-secondary text-sm">
                        {locale === 'bn' ? app.officeBn : app.officeEn}
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <StatusChip
                            variant={app.status}
                            label={
                              app.lifecycleStatus
                                ? tReg(`statuses.${app.lifecycleStatus}`)
                                : undefined
                            }
                            className="text-xs"
                          />
                          <p
                            className={cn(
                              'text-[11px] font-semibold',
                              !app.feePaid && app.feeBdt > 0
                                ? 'text-warning'
                                : 'text-text-secondary',
                            )}
                          >
                            {app.feeBdt === 0
                              ? t('paymentFree')
                              : app.feePaid
                                ? t('paymentPaid', {
                                    amount: formatFeeBDT(app.feeBdt, locale, tCommon('free')),
                                  })
                                : t('paymentPending', {
                                    amount: formatFeeBDT(app.feeBdt, locale, tCommon('free')),
                                  })}
                          </p>
                          {app.lifecycleStatus === 'infoRequired' && app.returnReason ? (
                            <p className="text-warning max-w-[240px] text-[11px] leading-snug font-medium">
                              {app.returnReason}
                            </p>
                          ) : null}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-2">
                          {app.lifecycleStatus === 'infoRequired' ? (
                            <Button
                              size="sm"
                              variant="primary"
                              data-citizen-resubmit-btn={app.id}
                              onClick={() => {
                                setResubmitTarget(app);
                                setResubmitNote('');
                                setResubmitErr(null);
                              }}
                            >
                              <Send className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{tReg('citizenResubmit.openBtn')}</span>
                            </Button>
                          ) : null}
                          <Button asChild size="sm" variant="outline">
                            <Link href="/track">{t('actionTrack')}</Link>
                          </Button>
                          <Button asChild size="sm" variant="secondary">
                            <Link
                              href="/print"
                              onClick={() =>
                                setPrintHandoff({
                                  appId: app.id,
                                  type: app.kind === 'cancel' ? 'birth' : app.kind,
                                })
                              }
                            >
                              <Download className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{t('actionDownload')}</span>
                            </Link>
                          </Button>
                          {!app.feePaid && app.feeBdt > 0 ? (
                            <Button asChild size="sm" variant="primary">
                              <Link
                                href="/pay"
                                onClick={() =>
                                  setPayHandoff({
                                    appId: app.id,
                                    fee: app.feeBdt,
                                    kind: app.kind === 'death' ? 'death' : 'birth',
                                    mission: false,
                                  })
                                }
                              >
                                <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>{t('actionPay')}</span>
                              </Link>
                            </Button>
                          ) : null}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </section>

        {/* 05. System State Interactive Demo Controls */}
        <section className="border-border-subtle bg-surface rounded-[16px] border p-5 shadow-[var(--shadow-xs)] sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-0.5">
              <h2 className="text-text-primary font-serif text-lg font-bold">
                {t('systemPreviewTitle')}
              </h2>
              <p className="text-text-secondary text-sm">{t('systemPreviewDesc')}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={() => triggerSessionTimeoutDialog()}>
                <Clock className="h-4 w-4" aria-hidden="true" />
                <span>{t('previewTimeoutBtn')}</span>
              </Button>
              <Button
                variant={offlineOn ? 'primary' : 'outline'}
                size="sm"
                onClick={handleToggleOffline}
              >
                <WifiOff className="h-4 w-4" aria-hidden="true" />
                <span>{t('previewOfflineBtn')}</span>
              </Button>
              <Button
                variant={skeletonPreview ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setSkeletonPreview((p) => !p)}
              >
                <Loader2 className="h-4 w-4" aria-hidden="true" />
                <span>{t('previewSkeletonBtn')}</span>
              </Button>
            </div>
          </div>

          {skeletonPreview ? (
            <div
              aria-busy="true"
              className="border-border-subtle bg-canvas mt-4 space-y-3 rounded-[12px] border p-4"
            >
              <Skeleton variant="text" className="w-1/3" />
              <div className="grid gap-3 sm:grid-cols-3">
                <Skeleton className="h-16 w-full rounded-[10px]" />
                <Skeleton className="h-16 w-full rounded-[10px]" />
                <Skeleton className="h-16 w-full rounded-[10px]" />
              </div>
            </div>
          ) : null}
        </section>
        {/* Citizen Demo Resubmission Dialog for Returned Fictional Applications */}
        <Dialog
          open={Boolean(resubmitTarget)}
          onOpenChange={(open) => {
            if (!open) {
              setResubmitTarget(null);
              setResubmitNote('');
              setResubmitErr(null);
            }
          }}
        >
          <DialogContent className="max-w-lg">
            {resubmitTarget ? (
              <>
                <DialogHeader>
                  <DialogTitle className="font-serif text-lg">
                    {tReg('citizenResubmit.dialogTitle')}
                  </DialogTitle>
                  <DialogDescription>
                    {formatDigits(resubmitTarget.id, locale)} ·{' '}
                    {locale === 'bn'
                      ? resubmitTarget.applicantNameBn
                      : resubmitTarget.applicantNameEn}
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-2">
                  {resubmitTarget.returnReason ? (
                    <Alert
                      variant="warning"
                      title={tReg('review.currentReturnReasonTitle')}
                      description={resubmitTarget.returnReason}
                    />
                  ) : null}

                  <Textarea
                    id="citizen-resubmit-note"
                    label={tReg('citizenResubmit.noteLabel')}
                    placeholder={tReg('citizenResubmit.notePh')}
                    value={resubmitNote}
                    error={resubmitErr ?? undefined}
                    required
                    onChange={(e) => {
                      setResubmitNote(e.target.value);
                      setResubmitErr(null);
                    }}
                  />
                </div>

                <DialogFooter className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setResubmitTarget(null);
                      setResubmitNote('');
                      setResubmitErr(null);
                    }}
                  >
                    {tCommon('cancel')}
                  </Button>
                  <Button variant="primary" onClick={handleCitizenResubmit}>
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>{tReg('citizenResubmit.submitBtn')}</span>
                  </Button>
                </DialogFooter>
              </>
            ) : null}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
