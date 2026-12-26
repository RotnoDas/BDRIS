'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Clock,
  CreditCard,
  Download,
  FilePlus,
  Loader2,
  LogIn,
  LogOut,
  Search,
  Trash2,
  WifiOff,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Input } from '@/components/ui/input';
import { PageHeader } from '@/components/ui/page-header';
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
import type { Locale } from '@/i18n/config';
import { setPayHandoff, setPrintHandoff } from '@/lib/ephemeral-handoff';
import {
  clearDraftByKey,
  DEFAULT_DEMO_CITIZEN,
  signInDemoUser,
  signOutDemoUser,
  useActiveWizardDrafts,
  useDemoApplications,
  useDemoSession,
} from '@/lib/demo-auth';
import { formatDate, formatDigits, formatNumber } from '@/lib/format';

export function MyApplicationsDashboard() {
  const locale = useLocale() as Locale;
  const t = useTranslations('dashboard');
  const tCommon = useTranslations('common');
  const tPrint = useTranslations('printCenter.types');

  const session = useDemoSession();
  const applications = useDemoApplications();
  const drafts = useActiveWizardDrafts();

  const [query, setQuery] = React.useState('');
  const [filterKind, setFilterKind] = React.useState<string>('all');
  const [offlineOn, setOfflineOn] = React.useState(false);
  const [skeletonPreview, setSkeletonPreview] = React.useState(false);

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

  const approvedCount = applications.filter((a) => a.status === 'approved').length;
  const pendingFeeCount = applications.filter((a) => !a.feePaid && a.feeBdt > 0).length;

  return (
    <div className="pb-16">
      <PageHeader
        breadcrumbs={[{ label: tCommon('home'), href: '/' }, { label: t('pageTitle') }]}
        title={t('pageTitle')}
        lead={t('pageLead')}
        secondaryTag={
          session ? (session.role === 'registrar' ? t('roleRegistrar') : t('roleCitizen')) : undefined
        }
        actions={
          <>
            {session ? (
              <Button
                variant="outline"
                size="sm"
                className="border-white/35 bg-white/10 text-white hover:bg-white/20 hover:text-white"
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
                className="border-white/35 bg-white/10 text-white hover:bg-white/20 hover:text-white"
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
              className="border-white/20 bg-white text-[#003E30] hover:bg-[#E8F3EE] [html[data-contrast=high]_&]:bg-white [html[data-contrast=high]_&]:text-black"
            >
              <Link href="/services/birth/apply">
                <FilePlus className="h-4 w-4" aria-hidden="true" />
                <span>{t('newBirthBtn')}</span>
              </Link>
            </Button>
          </>
        }
      />

      <div className="bdris-container mt-8 space-y-8">
        {/* Application History Summary KPI Strip */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: t('kpiTotal'), value: applications.length },
            { label: t('kpiApproved'), value: approvedCount },
            { label: t('kpiDrafts'), value: drafts.length },
            { label: t('kpiPendingFee'), value: pendingFeeCount },
          ].map((stat) => (
            <Card key={stat.label}>
              <CardContent className="p-5">
                <p className="text-text-secondary text-xs font-semibold tracking-wider uppercase">
                  {stat.label}
                </p>
                <p className="text-brand-primary mt-1 font-serif text-3xl font-bold tabular-nums [html[data-contrast=high]_&]:text-white">
                  {formatNumber(stat.value, locale)}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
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
          <Card accentTop>
            <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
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
            </CardContent>
          </Card>
        )}

        {/* Active Unfinished Drafts */}
        <section aria-labelledby="drafts-heading" className="space-y-4">
          <h2 id="drafts-heading" className="heading-section text-text-primary">
            {t('draftsTitle')}
          </h2>

          {drafts.length === 0 ? (
            <Card>
              <CardContent className="text-text-secondary p-5 text-sm">
                {t('draftsEmpty')}
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {drafts.map((draft) => {
                const d = new Date(draft.savedAt);
                return (
                  <Card key={draft.key} accentTop>
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between gap-2">
                        <StatusChip variant="pending" />
                        {!Number.isNaN(d.getTime()) ? (
                          <span className="text-text-muted text-xs">{formatDate(d, locale)}</span>
                        ) : null}
                      </div>
                      <CardTitle className="mt-1">{draftLabel(draft.kind)}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-text-secondary text-sm">
                        {t('draftStepMeta', {
                          step: formatNumber(draft.stepIndex + 1, locale),
                          total: formatNumber(draft.totalSteps, locale),
                        })}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <Button asChild size="sm" variant="primary">
                          <Link href={draft.href}>
                            <span>{t('resumeDraftBtn')}</span>
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </Link>
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => clearDraftByKey(draft.key)}
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t('deleteDraftBtn')}</span>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </section>

        {/* Submitted Applications Table */}
        <section aria-labelledby="apps-heading" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="apps-heading" className="heading-section text-text-primary">
              {t('appsTitle')}
            </h2>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ['all', t('filterAll')],
                  ['birth', t('filterBirth')],
                  ['death', t('filterDeath')],
                  ['correction', t('filterCorrection')],
                  ['reprint', t('filterReprint')],
                ] as const
              ).map(([val, label]) => (
                <Button
                  key={val}
                  size="sm"
                  variant={filterKind === val ? 'primary' : 'outline'}
                  onClick={() => setFilterKind(val)}
                >
                  {label}
                </Button>
              ))}
            </div>
          </div>

          <Input
            id="dashboard-search"
            aria-label={t('searchPlaceholder')}
            placeholder={t('searchPlaceholder')}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="max-w-md"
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
            <Card>
              <CardContent className="p-0 sm:p-4">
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
                        <TableCell className="font-mono text-xs font-bold whitespace-nowrap sm:text-sm">
                          {formatDigits(app.id, locale)}
                        </TableCell>
                        <TableCell>
                          <p className="text-text-primary font-semibold">
                            {locale === 'bn' ? app.applicantNameBn : app.applicantNameEn}
                          </p>
                          <p className="text-text-muted text-xs">{tPrint(app.kind)}</p>
                        </TableCell>
                        <TableCell className="text-text-secondary text-sm">
                          {locale === 'bn' ? app.officeBn : app.officeEn}
                        </TableCell>
                        <TableCell>
                          <StatusChip variant={app.status} className="text-xs" />
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-2">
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
              </CardContent>
            </Card>
          )}
        </section>

        {/* System State Preview Panel (Session Timeout + Offline Notice + Loading Skeleton) */}
        <Card>
          <CardHeader>
            <CardTitle as="h2">{t('systemPreviewTitle')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-text-secondary text-sm">{t('systemPreviewDesc')}</p>
            <div className="flex flex-wrap gap-3">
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
            {skeletonPreview ? (
              <div
                aria-busy="true"
                className="border-border-subtle bg-canvas space-y-3 rounded-[var(--radius-md)] border p-4"
              >
                <Skeleton variant="text" className="w-1/3" />
                <div className="grid gap-3 sm:grid-cols-3">
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-16 w-full" />
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
