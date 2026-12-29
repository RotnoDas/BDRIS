'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  AlertTriangle,
  Award,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileCheck2,
  FileEdit,
  FileText,
  History,
  Info,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Printer,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Undo2,
  UserCheck,
  X,
  XCircle,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Alert } from '@/components/ui/alert';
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
import { Select } from '@/components/ui/select';
import { StatusBadge } from '@/components/ui/status-badge';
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
import type { Locale } from '@/i18n/config';
import { cn } from '@/lib/cn';
import {
  DEFAULT_DEMO_CITIZEN,
  DEFAULT_DEMO_REGISTRAR,
  signInDemoUser,
  signOutDemoUser,
  useDemoSession,
} from '@/lib/demo-auth';
import {
  applyRegistrarAction,
  DEMO_OFFICE_INFO,
  isActionAllowedForRecord,
  mapLifecycleToStatusChip,
  parseCalendarIsoDate,
  resetWorkflowDemoData,
  sortActivityEntriesDesc,
  useWorkflowHistory,
  useWorkflowRecords,
  type DemoLifecycleStatus,
  type DemoWorkflowRecord,
  type WorkflowActionType,
} from '@/lib/demo-workflow-store';
import { setPrintHandoff } from '@/lib/ephemeral-handoff';
import { formatDate, formatDigits, formatFeeBDT, formatNumber } from '@/lib/format';

type NavSection =
  | 'overview'
  | 'applications'
  | 'pendingReview'
  | 'corrections'
  | 'returned'
  | 'approved'
  | 'activity'
  | 'officeInfo';

type RegistrarActionKey = Exclude<
  WorkflowActionType,
  'citizenResubmit' | 'citizenSubmit' | 'markCollected' | 'payFee'
>;

export function RegistrarDashboard() {
  const router = useRouter();
  const locale = useLocale() as Locale;
  const t = useTranslations('registrar');
  const tCommon = useTranslations('common');
  const tPrint = useTranslations('printCenter.types');
  const { toast } = useToast();

  const session = useDemoSession();
  const allRecords = useWorkflowRecords();
  const history = useWorkflowHistory();

  // Strictly newest-first activity stream derived without mutating store arrays
  const sortedHistory = React.useMemo(
    () => sortActivityEntriesDesc(history),
    [history],
  );

  // Assigned fictional office queue ONLY (never reads personal wizard drafts!)
  const officeRecords = React.useMemo(
    () => allRecords.filter((r) => r.officeCode === DEMO_OFFICE_INFO.code),
    [allRecords],
  );

  const [section, setSection] = React.useState<NavSection>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false);
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false);

  // Queue Filters
  const [searchQuery, setSearchQuery] = React.useState('');
  const [kindFilter, setKindFilter] = React.useState<string>('all');
  const [statusFilter, setStatusFilter] = React.useState<string>('all');

  // Review Dialog & Confirmation State
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [pendingAction, setPendingAction] = React.useState<RegistrarActionKey | null>(null);
  const [actionReason, setActionReason] = React.useState('');
  const [actionError, setActionError] = React.useState<string | null>(null);
  const [resetConfirmOpen, setResetConfirmOpen] = React.useState(false);

  const selectedRecord = React.useMemo(
    () => officeRecords.find((r) => r.id === selectedId) ?? null,
    [officeRecords, selectedId],
  );

  const selectedHistory = React.useMemo(
    () =>
      selectedRecord
        ? sortedHistory.filter((entry) => entry.applicationId === selectedRecord.id)
        : [],
    [sortedHistory, selectedRecord],
  );

  // Deterministic Operational KPI Counts Derived Directly from Fictional Dataset
  const kpis = React.useMemo(() => {
    const total = officeRecords.length;
    const pendingReview = officeRecords.filter(
      (r) => r.status === 'submitted' || r.status === 'underReview' || r.status === 'resubmitted',
    ).length;
    const infoRequired = officeRecords.filter((r) => r.status === 'infoRequired').length;
    const corrections = officeRecords.filter((r) => r.kind === 'correction').length;
    const approved = officeRecords.filter((r) => r.status === 'approved').length;
    const ready = officeRecords.filter(
      (r) => r.status === 'certificateReady' || r.status === 'collected',
    ).length;
    return { total, pendingReview, infoRequired, corrections, approved, ready };
  }, [officeRecords]);

  // Apply section preset + search + dropdown filters
  const filteredQueue = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return officeRecords.filter((rec) => {
      if (section === 'pendingReview') {
        if (!['submitted', 'underReview', 'resubmitted'].includes(rec.status)) return false;
      } else if (section === 'corrections') {
        if (rec.kind !== 'correction') return false;
      } else if (section === 'returned') {
        if (rec.status !== 'infoRequired' && rec.status !== 'rejected') return false;
      } else if (section === 'approved') {
        if (!['approved', 'certificateReady', 'collected'].includes(rec.status)) return false;
      }

      if (kindFilter !== 'all' && rec.kind !== kindFilter) return false;
      if (statusFilter !== 'all' && rec.status !== statusFilter) return false;

      if (!q) return true;
      return (
        rec.id.toLowerCase().includes(q) ||
        rec.applicantNameBn.toLowerCase().includes(q) ||
        rec.applicantNameEn.toLowerCase().includes(q)
      );
    });
  }, [officeRecords, section, kindFilter, statusFilter, searchQuery]);

  const navigateToFilteredQueue = (
    targetSection: NavSection,
    nextKind = 'all',
    nextStatus = 'all',
  ) => {
    setSection(targetSection);
    setKindFilter(nextKind);
    setStatusFilter(nextStatus);
    setSearchQuery('');
    setMobileNavOpen(false);
  };

  const clearQueueFilters = () => {
    setSearchQuery('');
    setKindFilter('all');
    setStatusFilter('all');
  };

  const openReview = (id: string) => {
    setSelectedId(id);
    setPendingAction(null);
    setActionReason('');
    setActionError(null);
  };

  const closeReview = () => {
    setSelectedId(null);
    setPendingAction(null);
    setActionReason('');
    setActionError(null);
  };

  const handleConfirmAction = () => {
    if (!selectedRecord || !pendingAction) return;
    const res = applyRegistrarAction({
      applicationId: selectedRecord.id,
      action: pendingAction,
      reason: actionReason,
    });
    if (!res.ok) {
      if (res.error === 'reasonRequired') {
        setActionError(t('review.reasonRequiredError'));
      } else {
        setActionError(t('review.invalidTransitionError'));
      }
      return;
    }
    toast({
      variant: 'success',
      title: t('review.actionSuccessTitle'),
      description: `${formatDigits(selectedRecord.id, locale)} — ${t(`actions.${pendingAction}`)}`,
    });
    setPendingAction(null);
    setActionReason('');
    setActionError(null);
  };

  const handleResetDemo = () => {
    resetWorkflowDemoData();
    setResetConfirmOpen(false);
    setSelectedId(null);
    toast({
      variant: 'info',
      title: t('activity.resetDoneToast'),
    });
  };

  const handleSwitchToCitizen = () => {
    signInDemoUser(DEFAULT_DEMO_CITIZEN);
    router.push('/dashboard');
  };

  const handleLogout = () => {
    signOutDemoUser();
    router.push('/login');
  };

  const formatIsoShort = (iso: string) => {
    const d = parseCalendarIsoDate(iso);
    return d ? formatDate(d, locale) : formatDigits(iso, locale);
  };

  const formatTimestamp = (iso: string) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return formatDigits(iso, locale);
    const timeStr = d.toLocaleTimeString(locale === 'bn' ? 'bn-BD' : 'en-GB', {
      hour: '2-digit',
      minute: '2-digit',
    });
    return `${formatDate(d, locale)}, ${timeStr}`;
  };

  const statusLabel = (status: DemoLifecycleStatus) => t(`statuses.${status}`);

  // Simulated Role Gate — Explicitly explains frontend-only role separation (not production security)
  if (!session || session.role !== 'registrar') {
    return (
      <div className="bg-canvas py-10 sm:py-14">
        <div className="bdris-container max-w-2xl space-y-5">
          <Alert
            variant="warning"
            title={t('roleGate.title')}
            description={t('roleGate.desc')}
          />

          <div className="border-brand-tint-border bg-surface space-y-5 rounded-[16px] border p-6 shadow-[var(--shadow-sm)]">
            <div className="flex items-start gap-3.5">
              <span className="bg-brand-tint text-brand-primary flex h-12 w-12 shrink-0 items-center justify-center rounded-[12px]">
                <ShieldCheck className="h-6 w-6" aria-hidden="true" />
              </span>
              <div className="space-y-1">
                <h1 className="text-text-primary font-serif text-xl font-bold sm:text-2xl">
                  {t('header.workspaceTitle')}
                </h1>
                <p className="text-text-secondary text-sm leading-relaxed">
                  {t('disclosureBanner')}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button
                variant="primary"
                onClick={() => signInDemoUser(DEFAULT_DEMO_REGISTRAR)}
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>{t('roleGate.enterRegistrarDemoBtn')}</span>
              </Button>
              <Button asChild variant="outline">
                <Link href="/dashboard">{t('roleGate.goCitizenBtn')}</Link>
              </Button>
              <Button asChild variant="ghost">
                <Link href="/login">{t('roleGate.goLoginBtn')}</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const navItems: readonly {
    id: NavSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'overview', label: t('nav.overview'), icon: LayoutDashboard },
    { id: 'applications', label: t('nav.applications'), icon: FileText, badge: kpis.total },
    {
      id: 'pendingReview',
      label: t('nav.pendingReview'),
      icon: Clock,
      badge: kpis.pendingReview,
    },
    { id: 'corrections', label: t('nav.corrections'), icon: FileEdit, badge: kpis.corrections },
    { id: 'returned', label: t('nav.returned'), icon: Undo2, badge: kpis.infoRequired },
    {
      id: 'approved',
      label: t('nav.approved'),
      icon: CheckCircle2,
      badge: kpis.approved + kpis.ready,
    },
    { id: 'activity', label: t('nav.activity'), icon: History },
    { id: 'officeInfo', label: t('nav.officeInfo'), icon: Building2 },
  ];

  const kpiCards: readonly {
    id: string;
    label: string;
    value: number;
    icon: React.ComponentType<{ className?: string }>;
    tone: string;
    onClick: () => void;
  }[] = [
    {
      id: 'total',
      label: t('kpi.total'),
      value: kpis.total,
      icon: FileText,
      tone: 'text-brand-primary bg-brand-tint',
      onClick: () => navigateToFilteredQueue('applications'),
    },
    {
      id: 'pendingReview',
      label: t('kpi.pendingReview'),
      value: kpis.pendingReview,
      icon: Clock,
      tone: 'text-info bg-info-bg',
      onClick: () => navigateToFilteredQueue('pendingReview'),
    },
    {
      id: 'infoRequired',
      label: t('kpi.infoRequired'),
      value: kpis.infoRequired,
      icon: AlertTriangle,
      tone: 'text-warning bg-warning-bg',
      onClick: () => navigateToFilteredQueue('returned', 'all', 'infoRequired'),
    },
    {
      id: 'corrections',
      label: t('kpi.corrections'),
      value: kpis.corrections,
      icon: FileEdit,
      tone: 'text-brand-secondary bg-brand-tint',
      onClick: () => navigateToFilteredQueue('corrections', 'correction'),
    },
    {
      id: 'approved',
      label: t('kpi.approved'),
      value: kpis.approved,
      icon: CheckCircle2,
      tone: 'text-success bg-success-bg',
      onClick: () => navigateToFilteredQueue('approved', 'all', 'approved'),
    },
    {
      id: 'ready',
      label: t('kpi.ready'),
      value: kpis.ready,
      icon: Award,
      tone: 'text-[#8C6209] bg-[#FBF4E2]',
      onClick: () => navigateToFilteredQueue('approved', 'all', 'certificateReady'),
    },
  ];

  const isQueueSection =
    section === 'applications' ||
    section === 'pendingReview' ||
    section === 'corrections' ||
    section === 'returned' ||
    section === 'approved';

  const sectionTitle = t(`nav.${section}`);

  const availableActions: readonly {
    key: RegistrarActionKey;
    label: string;
    variant: 'primary' | 'secondary' | 'outline' | 'destructive';
    requiresReason: boolean;
  }[] = selectedRecord
    ? (
        [
          {
            key: 'startReview' as const,
            label: t('actions.startReview'),
            variant: 'primary' as const,
            requiresReason: false,
          },
          {
            key: 'requestInfo' as const,
            label: t('actions.requestInfo'),
            variant: 'outline' as const,
            requiresReason: true,
          },
          {
            key: 'returnForFix' as const,
            label: t('actions.returnForFix'),
            variant: 'outline' as const,
            requiresReason: true,
          },
          {
            key: 'approve' as const,
            label: t('actions.approve'),
            variant: 'primary' as const,
            requiresReason: false,
          },
          {
            key: 'reject' as const,
            label: t('actions.reject'),
            variant: 'destructive' as const,
            requiresReason: true,
          },
          {
            key: 'markReady' as const,
            label: t('actions.markReady'),
            variant: 'primary' as const,
            requiresReason: false,
          },
        ] as const
      ).filter((act) => isActionAllowedForRecord(selectedRecord.status, act.key))
    : [];

  const renderSidebarNav = (mobile = false) => (
    <nav aria-label={t('nav.ariaLabel')} className="space-y-1 p-2.5">
      {navItems.map(({ id, label, icon: Icon, badge }) => {
        const active = section === id;
        return (
          <button
            key={id}
            type="button"
            aria-current={active ? 'page' : undefined}
            onClick={() => {
              setSection(id);
              if (id === 'applications') {
                setKindFilter('all');
                setStatusFilter('all');
              }
              if (mobile) setMobileNavOpen(false);
            }}
            title={sidebarCollapsed && !mobile ? label : undefined}
            className={cn(
              'flex min-h-[42px] w-full cursor-pointer items-center justify-between gap-2.5 rounded-[10px] px-3 py-2 text-left text-sm transition-colors',
              active
                ? 'bg-brand-primary text-on-brand font-bold shadow-xs'
                : 'text-text-primary hover:bg-brand-tint/70 hover:text-brand-primary font-semibold',
              sidebarCollapsed && !mobile && 'justify-center px-2',
            )}
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <Icon
                className={cn(
                  'h-4 w-4 shrink-0',
                  active ? 'text-[#F3DFA2]' : 'text-brand-primary',
                )}
                aria-hidden="true"
              />
              {!sidebarCollapsed || mobile ? <span className="truncate">{label}</span> : null}
            </span>
            {(!sidebarCollapsed || mobile) && badge !== undefined ? (
              <span
                className={cn(
                  'rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums',
                  active
                    ? 'bg-white/20 text-white'
                    : 'border-border-subtle bg-canvas text-text-secondary border',
                )}
              >
                {formatNumber(badge, locale)}
              </span>
            ) : null}
          </button>
        );
      })}
    </nav>
  );

  const renderRecordCards = (items: readonly DemoWorkflowRecord[]) => (
    <div className="space-y-2.5 md:hidden">
      {items.map((rec) => (
        <div
          key={rec.id}
          className="border-border-subtle bg-surface space-y-2.5 rounded-[12px] border p-3.5 shadow-[var(--shadow-xs)]"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-brand-primary font-mono text-xs font-bold break-all">
                {formatDigits(rec.id, locale)}
              </p>
              <p className="text-text-primary mt-0.5 text-sm font-bold break-words">
                {locale === 'bn' ? rec.applicantNameBn : rec.applicantNameEn}
              </p>
              <p className="text-text-secondary text-xs">
                {tPrint(rec.kind)} · {formatIsoShort(rec.submittedDateIso)}
              </p>
            </div>
            <StatusBadge
              variant={mapLifecycleToStatusChip(rec.status)}
              label={statusLabel(rec.status)}
              className="shrink-0 text-[11px]"
            />
          </div>

          <div className="border-border-subtle flex items-center justify-between gap-2 border-t pt-2.5">
            <span className="text-text-secondary text-xs">
              {rec.feeBdt === 0
                ? tCommon('free')
                : formatFeeBDT(rec.feeBdt, locale, tCommon('free'))}
            </span>
            <Button size="sm" variant="primary" onClick={() => openReview(rec.id)}>
              <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('queue.reviewBtn')}</span>
            </Button>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="bg-canvas min-h-[75vh] pb-14" data-registrar-workspace="true">
      {/* Compact Administrative Header */}
      <header className="border-border-subtle bg-surface border-b shadow-[0_2px_10px_rgba(0,63,50,0.05)]">
        {/* Mandatory Demo Administrative Disclosure Strip */}
        <div
          role="note"
          data-registrar-disclosure="true"
          className="border-b border-[#B8892B]/40 bg-[#003F32] px-3 py-2 text-xs text-white"
        >
          <div className="bdris-container flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-2 font-semibold text-[#F6E4B0]">
              <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t('disclosureBanner')}</span>
            </p>
            <span className="rounded-full border border-white/25 bg-white/10 px-2.5 py-0.5 text-[11px] font-bold text-white">
              {t('header.simulatedRoleTag')}
            </span>
          </div>
        </div>

        {/* Operational Identity Bar */}
        <div className="bdris-container flex flex-wrap items-center justify-between gap-3 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label={t('nav.openDrawerAria')}
              className="border-border-subtle bg-canvas text-brand-primary flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-[9px] border lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <span className="border-border-subtle flex h-10 w-10 shrink-0 items-center justify-center rounded-full border bg-white p-0.5">
              <Image
                src="/brand/bdris-logo.png"
                alt=""
                aria-hidden="true"
                width={38}
                height={38}
                className="h-full w-full object-contain"
              />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-text-primary font-serif text-base leading-tight font-bold sm:text-lg">
                  {t('header.workspaceTitle')}
                </p>
                <span className="border-brand-tint-border bg-brand-tint text-brand-primary rounded-full border px-2 py-0.5 text-[11px] font-bold">
                  {DEMO_OFFICE_INFO.code}
                </span>
              </div>
              <p className="text-text-secondary truncate text-xs sm:text-sm">
                {locale === 'bn' ? DEMO_OFFICE_INFO.nameBn : DEMO_OFFICE_INFO.nameEn} ·{' '}
                {locale === 'bn' ? session.nameBn : session.nameEn}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="outline" onClick={handleSwitchToCitizen}>
              <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('header.switchCitizenBtn')}</span>
            </Button>
            <Button size="sm" variant="ghost" onClick={handleLogout}>
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('header.logoutBtn')}</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <Dialog open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
        <DialogContent className="max-w-xs p-0">
          <DialogHeader className="bg-brand-dark border-b border-white/15 px-4 py-3 text-left text-white">
            <DialogTitle className="font-serif text-base text-white">
              {t('header.workspaceTitle')}
            </DialogTitle>
            <DialogDescription className="text-xs text-white/80">
              {locale === 'bn' ? DEMO_OFFICE_INFO.nameBn : DEMO_OFFICE_INFO.nameEn}
            </DialogDescription>
          </DialogHeader>
          <div className="max-h-[70vh] overflow-y-auto py-1">{renderSidebarNav(true)}</div>
        </DialogContent>
      </Dialog>

      {/* Main Administrative Layout: Collapsible Sidebar + Operational Main Panel */}
      <div className="bdris-container mt-5">
        <div className="flex items-start gap-5">
          {/* Desktop Collapsible Administrative Sidebar */}
          <aside
            className={cn(
              'border-border-subtle bg-surface sticky top-20 hidden shrink-0 flex-col rounded-[14px] border shadow-[var(--shadow-xs)] transition-[width] duration-200 lg:flex',
              sidebarCollapsed ? 'w-[68px]' : 'w-[248px]',
            )}
          >
            <div className="border-border-subtle flex items-center justify-between border-b px-3 py-2.5">
              {!sidebarCollapsed ? (
                <span className="text-text-secondary text-xs font-bold tracking-wider uppercase">
                  {t('nav.menuHeading')}
                </span>
              ) : null}
              <button
                type="button"
                onClick={() => setSidebarCollapsed((c) => !c)}
                aria-label={
                  sidebarCollapsed ? t('nav.expandSidebarAria') : t('nav.collapseSidebarAria')
                }
                className="text-text-secondary hover:bg-brand-tint hover:text-brand-primary flex h-8 w-8 cursor-pointer items-center justify-center rounded-[7px] transition-colors"
              >
                {sidebarCollapsed ? (
                  <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
            {renderSidebarNav(false)}
          </aside>

          {/* Main Operational Workspace */}
          <section className="min-w-0 flex-1 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-text-primary font-serif text-xl font-bold sm:text-2xl">
                  {sectionTitle}
                </h1>
                <p className="text-text-secondary text-xs sm:text-sm">
                  {locale === 'bn' ? DEMO_OFFICE_INFO.nameBn : DEMO_OFFICE_INFO.nameEn}
                </p>
              </div>
              {section === 'activity' ? (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setResetConfirmOpen(true)}
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('activity.resetBtn')}</span>
                </Button>
              ) : null}
            </div>

            {/* 01. OVERVIEW SECTION */}
            {section === 'overview' ? (
              <div className="space-y-5">
                {/* 6 Operational KPI Cards (All Derived from Single Fictional Dataset) */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {kpiCards.map(({ id, label, value, icon: Icon, tone, onClick }) => (
                    <button
                      key={id}
                      type="button"
                      data-kpi-card={id}
                      onClick={onClick}
                      className="border-border-subtle bg-surface hover:border-brand-primary flex cursor-pointer items-start justify-between gap-2 rounded-[14px] border p-4 text-left shadow-[var(--shadow-xs)] transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-text-secondary text-xs font-semibold">{label}</p>
                        <p
                          data-kpi-value={value}
                          className="text-text-primary mt-1 font-serif text-2xl font-bold tabular-nums sm:text-3xl"
                        >
                          {formatNumber(value, locale)}
                        </p>
                      </div>
                      <span
                        className={cn(
                          'flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px]',
                          tone,
                        )}
                      >
                        <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                      </span>
                    </button>
                  ))}
                </div>

                {/* Recent Assigned Applications + Recent Activity Summary */}
                <div className="grid gap-5 xl:grid-cols-12">
                  <div className="border-border-subtle bg-surface space-y-3 rounded-[14px] border p-4 shadow-[var(--shadow-xs)] xl:col-span-7">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-text-primary font-serif text-base font-bold sm:text-lg">
                        {t('overview.recentAppsTitle')}
                      </h2>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => navigateToFilteredQueue('applications')}
                      >
                        {t('overview.viewAllBtn')}
                      </Button>
                    </div>

                    <div className="divide-border-subtle divide-y">
                      {officeRecords.slice(0, 5).map((rec) => (
                        <div
                          key={rec.id}
                          className="flex flex-wrap items-center justify-between gap-2.5 py-2.5"
                        >
                          <div className="min-w-0">
                            <p className="text-brand-primary font-mono text-xs font-bold">
                              {formatDigits(rec.id, locale)}
                            </p>
                            <p className="text-text-primary text-sm font-semibold">
                              {locale === 'bn' ? rec.applicantNameBn : rec.applicantNameEn}
                            </p>
                            <p className="text-text-secondary text-xs">
                              {tPrint(rec.kind)} · {formatIsoShort(rec.submittedDateIso)}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <StatusBadge
                              variant={mapLifecycleToStatusChip(rec.status)}
                              label={statusLabel(rec.status)}
                              className="text-[11px]"
                            />
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openReview(rec.id)}
                            >
                              {t('queue.reviewBtn')}
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="border-border-subtle bg-surface space-y-3 rounded-[14px] border p-4 shadow-[var(--shadow-xs)] xl:col-span-5">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-text-primary font-serif text-base font-bold sm:text-lg">
                        {t('overview.recentActivityTitle')}
                      </h2>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setSection('activity')}
                      >
                        {t('overview.viewHistoryBtn')}
                      </Button>
                    </div>

                    <ol className="space-y-2.5" data-recent-activity-list="true">
                      {sortedHistory.slice(0, 5).map((entry) => (
                        <li
                          key={entry.id}
                          data-timestamp-iso={entry.timestampIso}
                          className="border-border-subtle bg-canvas rounded-[10px] border p-3 text-xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-1">
                            <span className="text-brand-primary font-mono font-bold">
                              {formatDigits(entry.applicationId, locale)}
                            </span>
                            <span className="text-text-secondary">
                              {formatTimestamp(entry.timestampIso)}
                            </span>
                          </div>
                          <p className="text-text-primary mt-1 font-semibold">
                            {t(`actions.${entry.action}`)} · {t(`roles.${entry.actorRole}`)}
                          </p>
                          <p className="text-text-secondary mt-0.5">
                            {entry.fromStatus === 'draft'
                              ? t('statuses.draft')
                              : statusLabel(entry.fromStatus)}{' '}
                            → <strong>{statusLabel(entry.toStatus)}</strong>
                          </p>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              </div>
            ) : null}

            {/* 02. APPLICATION QUEUE SECTIONS */}
            {isQueueSection ? (
              <div className="border-border-subtle bg-surface space-y-4 rounded-[14px] border p-4 shadow-[var(--shadow-xs)] sm:p-5">
                {/* Search + Type Filter + Status Filter */}
                <div className="grid gap-3 md:grid-cols-12">
                  <div className="md:col-span-5">
                    <Input
                      id="registrar-queue-search"
                      type="search"
                      label={t('queue.searchLabel')}
                      placeholder={t('queue.searchPh')}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                  <div className="md:col-span-3">
                    <Select
                      id="registrar-kind-filter"
                      label={t('queue.typeFilterLabel')}
                      value={kindFilter}
                      onValueChange={setKindFilter}
                      options={[
                        { value: 'all', label: t('queue.allTypes') },
                        { value: 'birth', label: tPrint('birth') },
                        { value: 'death', label: tPrint('death') },
                        { value: 'correction', label: tPrint('correction') },
                        { value: 'reprint', label: tPrint('reprint') },
                      ]}
                    />
                  </div>
                  <div className="md:col-span-3">
                    <Select
                      id="registrar-status-filter"
                      label={t('queue.statusFilterLabel')}
                      value={statusFilter}
                      onValueChange={setStatusFilter}
                      options={[
                        { value: 'all', label: t('queue.allStatuses') },
                        { value: 'submitted', label: statusLabel('submitted') },
                        { value: 'underReview', label: statusLabel('underReview') },
                        { value: 'infoRequired', label: statusLabel('infoRequired') },
                        { value: 'resubmitted', label: statusLabel('resubmitted') },
                        { value: 'approved', label: statusLabel('approved') },
                        { value: 'certificateReady', label: statusLabel('certificateReady') },
                        { value: 'rejected', label: statusLabel('rejected') },
                      ]}
                    />
                  </div>
                  <div className="flex items-end md:col-span-1">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={clearQueueFilters}
                      aria-label={t('queue.clearFilters')}
                      title={t('queue.clearFilters')}
                      className="min-h-[48px] w-full"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                </div>

                {filteredQueue.length === 0 ? (
                  <EmptyState
                    icon={Search}
                    title={t('queue.emptyTitle')}
                    description={t('queue.emptyDesc')}
                    actions={
                      <Button variant="outline" onClick={clearQueueFilters}>
                        {t('queue.clearFilters')}
                      </Button>
                    }
                  />
                ) : (
                  <>
                    {/* Mobile Card View */}
                    {renderRecordCards(filteredQueue)}

                    {/* Desktop Semantic Table */}
                    <div className="hidden md:block">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>{t('queue.colRef')}</TableHead>
                            <TableHead>{t('queue.colType')}</TableHead>
                            <TableHead>{t('queue.colApplicant')}</TableHead>
                            <TableHead>{t('queue.colSubmitted')}</TableHead>
                            <TableHead>{t('queue.colStatus')}</TableHead>
                            <TableHead>{t('queue.colAction')}</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filteredQueue.map((rec) => (
                            <TableRow key={rec.id}>
                              <TableCell className="text-brand-primary font-mono text-xs font-bold whitespace-nowrap">
                                {formatDigits(rec.id, locale)}
                              </TableCell>
                              <TableCell className="text-text-secondary text-sm">
                                {tPrint(rec.kind)}
                              </TableCell>
                              <TableCell className="text-text-primary text-sm font-semibold">
                                {locale === 'bn' ? rec.applicantNameBn : rec.applicantNameEn}
                              </TableCell>
                              <TableCell className="text-text-secondary text-sm whitespace-nowrap">
                                {formatIsoShort(rec.submittedDateIso)}
                              </TableCell>
                              <TableCell>
                                <StatusBadge
                                  variant={mapLifecycleToStatusChip(rec.status)}
                                  label={statusLabel(rec.status)}
                                  className="text-xs"
                                />
                              </TableCell>
                              <TableCell>
                                <Button
                                  size="sm"
                                  variant="primary"
                                  onClick={() => openReview(rec.id)}
                                >
                                  <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>{t('queue.reviewBtn')}</span>
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </>
                )}
              </div>
            ) : null}

            {/* 03. CHRONOLOGICAL ACTIVITY HISTORY */}
            {section === 'activity' ? (
              <div className="border-border-subtle bg-surface space-y-4 rounded-[14px] border p-4 shadow-[var(--shadow-xs)] sm:p-5">
                <p className="text-text-secondary text-xs leading-relaxed sm:text-sm">
                  {t('activity.privacyNote')}
                </p>
                {sortedHistory.length === 0 ? (
                  <EmptyState
                    icon={History}
                    title={t('activity.emptyTitle')}
                    description={t('activity.emptyDesc')}
                  />
                ) : (
                  <ol className="space-y-3" data-activity-timeline="true">
                    {sortedHistory.map((entry) => (
                      <li
                        key={entry.id}
                        data-timestamp-iso={entry.timestampIso}
                        className="border-border-subtle bg-canvas rounded-[12px] border p-3.5 text-sm"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-brand-primary font-mono text-xs font-bold">
                              {formatDigits(entry.applicationId, locale)}
                            </span>
                            <span className="border-border-subtle bg-surface text-text-secondary rounded-full border px-2 py-0.5 text-[11px] font-semibold">
                              {t(`roles.${entry.actorRole}`)}
                            </span>
                          </div>
                          <span className="text-text-secondary text-xs">
                            {formatTimestamp(entry.timestampIso)}
                          </span>
                        </div>
                        <p className="text-text-primary mt-1.5 font-bold">
                          {t(`actions.${entry.action}`)}
                        </p>
                        <p className="text-text-secondary mt-0.5 text-xs">
                          {entry.fromStatus === 'draft'
                            ? t('statuses.draft')
                            : statusLabel(entry.fromStatus)}{' '}
                          → <strong>{statusLabel(entry.toStatus)}</strong>
                        </p>
                        {entry.reason ? (
                          <p className="border-border-subtle bg-surface text-text-primary mt-2 rounded-[8px] border px-3 py-2 text-xs leading-relaxed">
                            <strong className="text-text-secondary">{t('activity.reasonLabel')}:</strong>{' '}
                            {entry.reason}
                          </p>
                        ) : null}
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            ) : null}

            {/* 04. ASSIGNED FICTIONAL OFFICE INFORMATION */}
            {section === 'officeInfo' ? (
              <div className="border-border-subtle bg-surface space-y-5 rounded-[14px] border p-5 shadow-[var(--shadow-xs)]">
                <dl className="grid gap-4 sm:grid-cols-2">
                  <div className="border-border-subtle bg-canvas rounded-[10px] border p-3.5">
                    <dt className="text-text-secondary text-xs font-semibold">
                      {t('office.nameLabel')}
                    </dt>
                    <dd className="text-text-primary mt-1 text-sm font-bold">
                      {locale === 'bn' ? DEMO_OFFICE_INFO.nameBn : DEMO_OFFICE_INFO.nameEn}
                    </dd>
                  </div>
                  <div className="border-border-subtle bg-canvas rounded-[10px] border p-3.5">
                    <dt className="text-text-secondary text-xs font-semibold">
                      {t('office.codeLabel')}
                    </dt>
                    <dd className="text-brand-primary mt-1 font-mono text-sm font-bold">
                      {DEMO_OFFICE_INFO.code}
                    </dd>
                  </div>
                  <div className="border-border-subtle bg-canvas rounded-[10px] border p-3.5">
                    <dt className="text-text-secondary text-xs font-semibold">
                      {t('office.jurisdictionLabel')}
                    </dt>
                    <dd className="text-text-primary mt-1 text-sm font-semibold">
                      {locale === 'bn'
                        ? DEMO_OFFICE_INFO.jurisdictionBn
                        : DEMO_OFFICE_INFO.jurisdictionEn}
                    </dd>
                  </div>
                  <div className="border-border-subtle bg-canvas rounded-[10px] border p-3.5">
                    <dt className="text-text-secondary text-xs font-semibold">
                      {t('office.officerLabel')}
                    </dt>
                    <dd className="text-text-primary mt-1 text-sm font-semibold">
                      {locale === 'bn' ? session.nameBn : session.nameEn}
                    </dd>
                  </div>
                </dl>

                <Alert
                  variant="info"
                  title={t('office.scopeNoteTitle')}
                  description={t('office.scopeNoteBody')}
                />
              </div>
            ) : null}
          </section>
        </div>
      </div>

      {/* ACCESSIBLE APPLICATION REVIEW DIALOG (6 Structured Sections + Confirmed Transitions) */}
      <Dialog open={Boolean(selectedRecord)} onOpenChange={(open) => !open && closeReview()}>
        <DialogContent className="max-h-[88vh] max-w-2xl overflow-y-auto">
          {selectedRecord ? (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-brand-primary font-mono text-xs font-bold">
                    {formatDigits(selectedRecord.id, locale)}
                  </span>
                  <StatusBadge
                    variant={mapLifecycleToStatusChip(selectedRecord.status)}
                    label={statusLabel(selectedRecord.status)}
                    className="text-xs"
                  />
                </div>
                <DialogTitle className="font-serif text-xl">
                  {locale === 'bn'
                    ? selectedRecord.applicantNameBn
                    : selectedRecord.applicantNameEn}
                </DialogTitle>
                <DialogDescription>
                  {tPrint(selectedRecord.kind)} · {formatIsoShort(selectedRecord.submittedDateIso)}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-2 text-sm">
                {/* 1. Application Summary & 2. Applicant Info & 3. Registration Info */}
                <div className="border-border-subtle bg-canvas grid gap-3 rounded-[12px] border p-3.5 sm:grid-cols-2">
                  <div>
                    <p className="text-text-secondary text-xs font-semibold">
                      {t('review.summaryLabel')}
                    </p>
                    <p className="text-text-primary mt-0.5 text-xs leading-relaxed font-medium">
                      {locale === 'bn' ? selectedRecord.summaryBn : selectedRecord.summaryEn}
                    </p>
                  </div>
                  <div>
                    <p className="text-text-secondary text-xs font-semibold">
                      {t('review.registrationInfoLabel')}
                    </p>
                    <p className="text-text-primary mt-0.5 text-xs leading-relaxed font-medium">
                      {locale === 'bn'
                        ? selectedRecord.registrationMetaBn
                        : selectedRecord.registrationMetaEn}
                    </p>
                  </div>
                  <div>
                    <p className="text-text-secondary text-xs font-semibold">
                      {t('review.dobEventLabel')}
                    </p>
                    <p className="text-text-primary mt-0.5 text-xs font-bold">
                      {formatIsoShort(selectedRecord.dobIso)}
                    </p>
                  </div>
                  <div>
                    <p className="text-text-secondary text-xs font-semibold">
                      {t('review.feeStatusLabel')}
                    </p>
                    <p className="text-text-primary mt-0.5 text-xs font-bold">
                      {selectedRecord.feeBdt === 0
                        ? tCommon('free')
                        : `${formatFeeBDT(selectedRecord.feeBdt, locale, tCommon('free'))} · ${
                            selectedRecord.feePaid ? t('review.feePaid') : t('review.feeUnpaid')
                          }`}
                    </p>
                  </div>
                </div>

                {selectedRecord.returnReason ? (
                  <Alert
                    variant="warning"
                    title={t('review.currentReturnReasonTitle')}
                    description={selectedRecord.returnReason}
                  />
                ) : null}

                {selectedRecord.citizenNote ? (
                  <Alert
                    variant="info"
                    title={t('review.citizenResubmissionNoteTitle')}
                    description={selectedRecord.citizenNote}
                  />
                ) : null}

                {/* 4. Requested Corrections Diff Table (Existing vs Proposed) */}
                {selectedRecord.requestedCorrections &&
                selectedRecord.requestedCorrections.length > 0 ? (
                  <div className="space-y-2">
                    <h3 className="text-brand-primary text-xs font-bold tracking-wider uppercase">
                      {t('review.requestedCorrectionsTitle')}
                    </h3>
                    <div className="border-border-subtle overflow-x-auto rounded-[10px] border">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-canvas border-border-subtle border-b">
                          <tr>
                            <th className="px-3 py-2 font-bold">{t('review.colField')}</th>
                            <th className="px-3 py-2 font-bold">{t('review.colCurrent')}</th>
                            <th className="px-3 py-2 font-bold">{t('review.colProposed')}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-border-subtle divide-y">
                          {selectedRecord.requestedCorrections.map((diff) => (
                            <tr key={diff.fieldEn}>
                              <td className="px-3 py-2 font-semibold">
                                {locale === 'bn' ? diff.fieldBn : diff.fieldEn}
                              </td>
                              <td className="text-text-secondary px-3 py-2 line-through">
                                {diff.currentVal}
                              </td>
                              <td className="text-brand-primary px-3 py-2 font-bold">
                                {diff.proposedVal}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : null}

                {/* 5. Sample Document Checklist */}
                <div className="space-y-2">
                  <h3 className="text-brand-primary text-xs font-bold tracking-wider uppercase">
                    {t('review.sampleDocsTitle')}
                  </h3>
                  <ul className="space-y-1.5">
                    {selectedRecord.sampleDocuments.map((doc) => (
                      <li
                        key={doc.id}
                        className="border-border-subtle bg-canvas flex items-center justify-between gap-2 rounded-[8px] border px-3 py-2 text-xs"
                      >
                        <span className="flex items-center gap-2">
                          {doc.verified ? (
                            <FileCheck2
                              className="text-success h-4 w-4 shrink-0"
                              aria-hidden="true"
                            />
                          ) : (
                            <Info className="text-warning h-4 w-4 shrink-0" aria-hidden="true" />
                          )}
                          <span className="text-text-primary font-medium">
                            {locale === 'bn' ? doc.labelBn : doc.labelEn}
                          </span>
                        </span>
                        <span
                          className={cn(
                            'rounded-full px-2 py-0.5 text-[11px] font-bold',
                            doc.verified
                              ? 'bg-success-bg text-success'
                              : 'bg-warning-bg text-warning',
                          )}
                        >
                          {doc.verified ? t('review.docChecked') : t('review.docPending')}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* 6. Previous Activity History for This Application */}
                {selectedHistory.length > 0 ? (
                  <div className="space-y-2">
                    <h3 className="text-brand-primary text-xs font-bold tracking-wider uppercase">
                      {t('review.historyTitle')}
                    </h3>
                    <ul className="space-y-1.5 text-xs">
                      {selectedHistory.map((h) => (
                        <li
                          key={h.id}
                          className="border-border-subtle bg-canvas rounded-[8px] border px-3 py-2"
                        >
                          <div className="flex flex-wrap justify-between gap-1 font-semibold">
                            <span>
                              {t(`actions.${h.action}`)} ({t(`roles.${h.actorRole}`)})
                            </span>
                            <span className="text-text-secondary">
                              {formatTimestamp(h.timestampIso)}
                            </span>
                          </div>
                          {h.reason ? (
                            <p className="text-text-secondary mt-1">{h.reason}</p>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {/* Simulated Action Selection / Confirmation Step */}
                <div className="border-border-subtle space-y-3 border-t pt-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-text-primary text-xs font-bold tracking-wider uppercase">
                      {t('review.actionsHeading')}
                    </h3>
                    <Link
                      href="/print"
                      onClick={() =>
                        setPrintHandoff({
                          appId: selectedRecord.id,
                          type:
                            selectedRecord.kind === 'cancel' ? 'birth' : selectedRecord.kind,
                        })
                      }
                      className="text-brand-primary inline-flex items-center gap-1 text-xs font-bold underline-offset-4 hover:underline"
                    >
                      <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t('review.printPreviewLink')}</span>
                    </Link>
                  </div>

                  {availableActions.length === 0 ? (
                    <p className="text-text-secondary text-xs">
                      {t('review.noFurtherActions')}
                    </p>
                  ) : pendingAction ? (
                    <div
                      data-registrar-confirm-box={pendingAction}
                      className="border-brand-primary/40 bg-brand-tint/40 space-y-3 rounded-[12px] border p-3.5"
                    >
                      <p className="text-text-primary text-sm font-bold">
                        {t('review.confirmPrompt', {
                          action: t(`actions.${pendingAction}`),
                        })}
                      </p>

                      {pendingAction === 'requestInfo' ||
                      pendingAction === 'returnForFix' ||
                      pendingAction === 'reject' ? (
                        <Textarea
                          id="registrar-action-reason"
                          label={t('review.reasonInputLabel')}
                          placeholder={t('review.reasonInputPh')}
                          value={actionReason}
                          error={actionError ?? undefined}
                          required
                          onChange={(e) => {
                            setActionReason(e.target.value);
                            setActionError(null);
                          }}
                        />
                      ) : actionError ? (
                        <p role="alert" className="text-error flex items-center gap-1.5 text-xs font-semibold">
                          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>{actionError}</span>
                        </p>
                      ) : null}

                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant={pendingAction === 'reject' ? 'destructive' : 'primary'}
                          onClick={handleConfirmAction}
                        >
                          {t('review.confirmBtn')}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setPendingAction(null);
                            setActionReason('');
                            setActionError(null);
                          }}
                        >
                          {tCommon('cancel')}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {availableActions.map((act) => (
                        <Button
                          key={act.key}
                          size="sm"
                          variant={act.variant}
                          data-registrar-action={act.key}
                          onClick={() => {
                            setPendingAction(act.key);
                            setActionReason('');
                            setActionError(null);
                          }}
                        >
                          {act.key === 'reject' ? (
                            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : null}
                          <span>{act.label}</span>
                        </Button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* EXPLICIT CONFIRMATION DIALOG FOR RESETTING DEMO DATA ONLY (NEVER DELETES PERSONAL DRAFTS) */}
      <Dialog open={resetConfirmOpen} onOpenChange={setResetConfirmOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif text-lg">
              {t('activity.resetConfirmTitle')}
            </DialogTitle>
            <DialogDescription>{t('activity.resetConfirmDesc')}</DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => setResetConfirmOpen(false)}>
              {tCommon('cancel')}
            </Button>
            <Button variant="primary" onClick={handleResetDemo}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>{t('activity.resetConfirmBtn')}</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
