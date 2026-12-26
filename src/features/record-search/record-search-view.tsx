'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Baby,
  FileEdit,
  FileSearch,
  HeartHandshake,
  Printer,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { AccessibleDateInput, parseIsoDate } from '@/components/ui/accessible-date-input';
import { ErrorSummary, type ErrorSummaryItem } from '@/components/ui/alert';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Input } from '@/components/ui/input';
import { SegmentedNumberInput } from '@/components/ui/segmented-number-input';
import { Select } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { StatusBadge } from '@/components/ui/status-badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { Locale } from '@/i18n/config';
import { cn } from '@/lib/cn';
import { formatDate, formatDigits, formatNumber, normalizeAsciiDigits } from '@/lib/format';

interface SampleVitalRecord {
  id: string;
  kind: 'birth' | 'death';
  regNumber: string;
  nameBn: string;
  nameEn: string;
  eventDateIso: string;
  fatherBn: string;
  fatherEn: string;
  districtKey: string;
  officeBn: string;
  officeEn: string;
  status: 'verified' | 'approved';
}

const SAMPLE_REGISTRY_RECORDS: readonly SampleVitalRecord[] = [
  {
    id: 'br-1',
    kind: 'birth',
    regNumber: '20012691043201181',
    nameBn: 'নুসরাত জাহান তাবাসসুম (নমুনা)',
    nameEn: 'Nusrat Jahan Tabassum (Sample)',
    eventDateIso: '2001-05-14',
    fatherBn: 'মোঃ রফিকুল ইসলাম',
    fatherEn: 'Md. Rafiqul Islam',
    districtKey: 'dhaka',
    officeBn: 'ঢাকা উত্তর সিটি কর্পোরেশন, অঞ্চল-২',
    officeEn: 'Dhaka North City Corporation, Zone-2',
    status: 'verified',
  },
  {
    id: 'br-2',
    kind: 'birth',
    regNumber: '20262691043201891',
    nameBn: 'আয়ান রহমান (নমুনা)',
    nameEn: 'Ayan Rahman (Sample)',
    eventDateIso: '2026-11-28',
    fatherBn: 'মোঃ তানভীর রহমান',
    fatherEn: 'Md. Tanvir Rahman',
    districtKey: 'dhaka',
    officeBn: 'ঢাকা উত্তর সিটি কর্পোরেশন, ওয়ার্ড ২ (মিরপুর)',
    officeEn: 'Dhaka North City Corporation, Ward 2 (Mirpur)',
    status: 'approved',
  },
  {
    id: 'br-3',
    kind: 'birth',
    regNumber: '20181591043204421',
    nameBn: 'তাহমিদ হাসান সাকিব (নমুনা)',
    nameEn: 'Tahmid Hasan Sakib (Sample)',
    eventDateIso: '2018-09-12',
    fatherBn: 'মোঃ কামরুল হাসান',
    fatherEn: 'Md. Kamrul Hasan',
    districtKey: 'chattogram',
    officeBn: 'চট্টগ্রাম সিটি কর্পোরেশন, ওয়ার্ড ১৪',
    officeEn: 'Chattogram City Corporation, Ward 14',
    status: 'verified',
  },
  {
    id: 'dr-1',
    kind: 'death',
    regNumber: '20262691088412031',
    nameBn: 'আবদুল করিম মৃধা (নমুনা)',
    nameEn: 'Abdul Karim Mridha (Sample)',
    eventDateIso: '2026-10-08',
    fatherBn: 'মরহুম সামসুল হক মৃধা',
    fatherEn: 'Late Samsul Haque Mridha',
    districtKey: 'dhaka',
    officeBn: 'সাভার পৌরসভা কার্যালয়, ঢাকা',
    officeEn: 'Savar Pourashava Office, Dhaka',
    status: 'verified',
  },
  {
    id: 'dr-2',
    kind: 'death',
    regNumber: '20258191088407711',
    nameBn: 'সখিনা খাতুন (নমুনা)',
    nameEn: 'Sokhina Khatun (Sample)',
    eventDateIso: '2025-07-19',
    fatherBn: 'মরহুম জসিম উদ্দিন',
    fatherEn: 'Late Jasim Uddin',
    districtKey: 'rajshahi',
    officeBn: 'রাজশাহী সিটি কর্পোরেশন, ওয়ার্ড ৯',
    officeEn: 'Rajshahi City Corporation, Ward 9',
    status: 'approved',
  },
] as const;

export interface RecordSearchViewProps {
  initialRecordType?: 'birth' | 'death';
}

export function RecordSearchView({ initialRecordType = 'birth' }: RecordSearchViewProps) {
  const locale = useLocale() as Locale;
  const t = useTranslations('recordSearch');
  const tCommon = useTranslations('common');
  const tNav = useTranslations('nav');

  const [recordType, setRecordType] = React.useState<'birth' | 'death'>(initialRecordType);
  const [searchMode, setSearchMode] = React.useState<'number' | 'details'>('number');
  const [regNumber, setRegNumber] = React.useState('');
  const [nameQuery, setNameQuery] = React.useState('');
  const [dateIso, setDateIso] = React.useState('');
  const [district, setDistrict] = React.useState('all');
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [isSearching, setIsSearching] = React.useState(false);
  const [hasSearched, setHasSearched] = React.useState(false);
  const [results, setResults] = React.useState<SampleVitalRecord[]>([]);
  const timerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const isBirth = recordType === 'birth';

  const runSearch = (
    targetKind: 'birth' | 'death',
    mode: 'number' | 'details',
    rawNum: string,
    rawName: string,
    rawDate: string,
    rawDistrict: string,
  ) => {
    const cleanDigits = normalizeAsciiDigits(rawNum).replace(/\D/g, '');
    const nextErrors: Record<string, string> = {};

    if (mode === 'number') {
      if (cleanDigits.length < 6) nextErrors['search-number'] = t('errNumberMin');
    } else {
      if (!rawName.trim() && !rawDate && rawDistrict === 'all') {
        nextErrors['search-name'] = t('errCriteriaRequired');
      }
      if (rawDate && !parseIsoDate(rawDate)) {
        nextErrors['search-date'] = t('errDateInvalid');
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setHasSearched(false);
      return;
    }

    setErrors({});
    if (timerRef.current) window.clearTimeout(timerRef.current);

    const execute = () => {
      const pool = SAMPLE_REGISTRY_RECORDS.filter((r) => r.kind === targetKind);
      const matched = pool.filter((rec) => {
        if (mode === 'number') {
          return rec.regNumber.includes(cleanDigits);
        }
        const q = rawName.trim().toLowerCase();
        const matchName =
          !q ||
          rec.nameBn.toLowerCase().includes(q) ||
          rec.nameEn.toLowerCase().includes(q) ||
          rec.fatherBn.toLowerCase().includes(q) ||
          rec.fatherEn.toLowerCase().includes(q);
        const matchDate = !rawDate || rec.eventDateIso === rawDate;
        const matchDistrict = rawDistrict === 'all' || rec.districtKey === rawDistrict;
        return matchName && matchDate && matchDistrict;
      });
      setResults(matched);
      setHasSearched(true);
      setIsSearching(false);
    };

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      execute();
    } else {
      setIsSearching(true);
      timerRef.current = window.setTimeout(execute, 240);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(recordType, searchMode, regNumber, nameQuery, dateIso, district);
  };

  const handleDemoBrowse = () => {
    setSearchMode('details');
    setDistrict('all');
    setDateIso('');
    const sampleTerm = isBirth
      ? locale === 'bn'
        ? 'রহমান'
        : 'Nusrat'
      : locale === 'bn'
        ? 'করিম'
        : 'Karim';
    setNameQuery(sampleTerm);
    runSearch(recordType, 'details', '', sampleTerm, '', 'all');
  };

  const handleDemoNumber = () => {
    const sampleNum = isBirth ? '20012691043201181' : '20262691088412031';
    setSearchMode('number');
    setRegNumber(sampleNum);
    runSearch(recordType, 'number', sampleNum, '', '', 'all');
  };

  const handleReset = () => {
    setRegNumber('');
    setNameQuery('');
    setDateIso('');
    setDistrict('all');
    setErrors({});
    setHasSearched(false);
    setResults([]);
  };

  const errorItems: ErrorSummaryItem[] = Object.entries(errors).map(([fieldId, message]) => ({
    fieldId,
    message,
  }));

  const formatIso = (iso: string) => {
    const d = parseIsoDate(iso);
    return d ? formatDate(d, locale) : formatDigits(iso, locale);
  };

  return (
    <div className="pb-16">
      {/* Breadcrumb Bar */}
      <div className="no-print border-border-subtle bg-surface border-b">
        <div className="bdris-container">
          <Breadcrumb
            items={[
              { label: tCommon('home'), href: '/' },
              {
                label: isBirth ? tNav('birthService') : tNav('deathService'),
                href: isBirth ? '/services/birth' : '/services/death',
              },
              { label: isBirth ? t('birthTitle') : t('deathTitle') },
            ]}
          />
        </div>
      </div>

      {/* Sovereign Deep-Emerald Registry Search Header */}
      <section className="no-print nakshi-pattern-dark bg-brand-dark border-b-[3px] border-[#B8892B]/65 text-white [html[data-contrast=high]_&]:border-white">
        <div className="bdris-container pt-7 pb-14 md:pt-9 md:pb-16">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl space-y-2.5">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-white/95">
                <span aria-hidden="true" className="bg-accent-red h-2 w-2 shrink-0 rounded-full" />
                <span>{tCommon('conceptNote')}</span>
              </div>
              <h1 className="heading-display text-white">
                {isBirth ? t('birthTitle') : t('deathTitle')}
              </h1>
              <p className="max-w-[62ch] text-sm leading-relaxed text-white/88 sm:text-base">
                {isBirth ? t('birthLead') : t('deathLead')}
              </p>
            </div>

            {/* Frosted Birth / Death Registry Switcher inside Hero */}
            <div
              role="group"
              aria-label={t('searchCardTitle')}
              className="inline-flex shrink-0 self-start rounded-[12px] border border-white/20 bg-black/25 p-1 lg:self-end"
            >
              {(['birth', 'death'] as const).map((kind) => {
                const active = recordType === kind;
                const Icon = kind === 'birth' ? Baby : HeartHandshake;
                return (
                  <button
                    key={kind}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setRecordType(kind);
                      setHasSearched(false);
                      setResults([]);
                      setErrors({});
                    }}
                    className={cn(
                      'inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-[9px] px-3.5 text-xs font-bold transition-colors sm:text-sm',
                      active
                        ? 'bg-white text-[#003F32] shadow-xs'
                        : 'text-white/85 hover:bg-white/10 hover:text-white',
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{kind === 'birth' ? t('tabBirth') : t('tabDeath')}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Overlapping Elevated Registry Search Console */}
      <div className="bdris-container relative z-10 -mt-9 space-y-6">
        {errorItems.length > 0 ? <ErrorSummary items={errorItems} /> : null}

        <div className="border-brand-tint-border/90 bg-surface overflow-hidden rounded-[18px] border shadow-[0_12px_36px_-10px_rgba(0,63,50,0.14)] [html[data-contrast=high]_&]:border-white">
          <div
            aria-hidden="true"
            className="h-1 w-full bg-gradient-to-r from-[#005844] via-[#087A60] to-[#B8892B]"
          />

          <div className="nakshi-pattern border-border-subtle bg-[#EFF7F3] flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4 sm:px-6 [html[data-contrast=high]_&]:bg-[#101916]">
            <div className="flex items-center gap-2.5">
              <span className="bg-brand-primary text-on-brand flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px]">
                <FileSearch className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="text-text-primary font-serif text-lg font-bold sm:text-xl">
                {t('searchCardTitle')}
              </h2>
            </div>

            <div className="border-brand-tint-border/80 bg-surface inline-flex gap-1 rounded-[10px] border p-1">
              <button
                type="button"
                aria-pressed={searchMode === 'number'}
                onClick={() => {
                  setSearchMode('number');
                  setErrors({});
                }}
                className={cn(
                  'min-h-[38px] cursor-pointer rounded-[8px] px-3 text-xs font-bold transition-colors sm:text-sm',
                  searchMode === 'number'
                    ? 'bg-brand-primary text-on-brand shadow-xs'
                    : 'text-text-secondary hover:text-brand-primary',
                )}
              >
                {t('modeByNumber')}
              </button>
              <button
                type="button"
                aria-pressed={searchMode === 'details'}
                onClick={() => {
                  setSearchMode('details');
                  setErrors({});
                }}
                className={cn(
                  'min-h-[38px] cursor-pointer rounded-[8px] px-3 text-xs font-bold transition-colors sm:text-sm',
                  searchMode === 'details'
                    ? 'bg-brand-primary text-on-brand shadow-xs'
                    : 'text-text-secondary hover:text-brand-primary',
                )}
              >
                {t('modeByDetails')}
              </button>
            </div>
          </div>

          <div className="p-5 sm:p-6">
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              {searchMode === 'number' ? (
                <SegmentedNumberInput
                  id="search-number"
                  mode="ubrn"
                  label={isBirth ? t('brnLabel') : t('drnLabel')}
                  hint={t('numberHint')}
                  value={regNumber}
                  error={errors['search-number']}
                  required
                  onChange={(v) => {
                    setRegNumber(v);
                    setErrors((p) => {
                      const next = { ...p };
                      delete next['search-number'];
                      return next;
                    });
                  }}
                />
              ) : (
                <div className="grid gap-4 md:grid-cols-3">
                  <Input
                    id="search-name"
                    label={t('nameLabel')}
                    placeholder={t('namePh')}
                    startAddon={<User className="h-4 w-4" aria-hidden="true" />}
                    value={nameQuery}
                    error={errors['search-name']}
                    onChange={(e) => {
                      setNameQuery(e.target.value);
                      setErrors({});
                    }}
                  />
                  <AccessibleDateInput
                    id="search-date"
                    label={isBirth ? t('dobLabel') : t('dodLabel')}
                    value={dateIso}
                    error={errors['search-date']}
                    onChange={(v) => {
                      setDateIso(v);
                      setErrors({});
                    }}
                  />
                  <Select
                    id="search-district"
                    label={t('districtLabel')}
                    value={district}
                    options={[
                      { value: 'all', label: t('districts.all') },
                      { value: 'dhaka', label: t('districts.dhaka') },
                      { value: 'chattogram', label: t('districts.chattogram') },
                      { value: 'rajshahi', label: t('districts.rajshahi') },
                    ]}
                    onValueChange={setDistrict}
                  />
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3">
                <Button
                  type="submit"
                  loading={isSearching}
                  className="min-h-[50px] rounded-[12px] px-6 text-base"
                >
                  {!isSearching ? <Search className="h-4 w-4" aria-hidden="true" /> : null}
                  <span>{isSearching ? tCommon('loading') : t('searchBtn')}</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleReset}
                  className="min-h-[50px] rounded-[12px]"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>{t('resetBtn')}</span>
                </Button>
                <div className="flex flex-wrap gap-2 sm:ml-auto">
                  <Button type="button" size="sm" variant="secondary" onClick={handleDemoNumber}>
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t('demoByNumberBtn')}</span>
                  </Button>
                  <Button type="button" size="sm" variant="outline" onClick={handleDemoBrowse}>
                    <span>{t('demoByNameBtn')}</span>
                  </Button>
                </div>
              </div>
            </form>
          </div>

          <div className="border-border-subtle bg-[#F4F9F7] border-t px-5 py-3 text-xs text-text-secondary sm:px-6 [html[data-contrast=high]_&]:bg-[#101916]">
            <strong className="text-brand-primary mr-1.5 [html[data-contrast=high]_&]:text-white">
              {t('privacyTitle')}:
            </strong>
            <span>{t('privacyBody')}</span>
          </div>
        </div>

        {/* Results Region */}
        <div aria-live="polite" aria-busy={isSearching || undefined} className="space-y-4">
          {isSearching ? (
            <div className="border-border-subtle bg-surface space-y-3 rounded-[18px] border p-6 shadow-xs">
              <Skeleton variant="text" className="w-1/3" />
              <Skeleton className="h-12 w-full rounded-[10px]" />
              <Skeleton className="h-12 w-full rounded-[10px]" />
            </div>
          ) : hasSearched && results.length === 0 ? (
            <EmptyState
              icon={FileSearch}
              title={t('emptyTitle')}
              description={t('emptyDesc')}
              actions={
                <>
                  <Button variant="primary" onClick={handleDemoNumber}>
                    {t('demoByNumberBtn')}
                  </Button>
                  <Button variant="outline" onClick={handleReset}>
                    {t('resetBtn')}
                  </Button>
                </>
              }
            />
          ) : hasSearched ? (
            <div className="border-brand-tint-border/90 bg-surface overflow-hidden rounded-[18px] border shadow-[0_12px_36px_-10px_rgba(0,63,50,0.12)] [html[data-contrast=high]_&]:border-white">
              <div className="nakshi-pattern-dark bg-brand-dark flex flex-wrap items-center justify-between gap-2 px-5 py-4 text-white sm:px-6">
                <h2 className="font-serif text-lg font-bold text-white sm:text-xl">
                  {t('resultsHeading', { count: formatNumber(results.length, locale) })}
                </h2>
                <StatusBadge variant="demo" />
              </div>

              <div className="p-3 sm:p-5">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t('colNumber')}</TableHead>
                      <TableHead>{t('colName')}</TableHead>
                      <TableHead>{isBirth ? t('colDob') : t('colDod')}</TableHead>
                      <TableHead>{t('colOffice')}</TableHead>
                      <TableHead>{t('colActions')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {results.map((rec) => (
                      <TableRow key={rec.id}>
                        <TableCell className="text-brand-primary font-mono text-xs font-bold tabular-nums sm:text-sm">
                          {formatDigits(rec.regNumber, locale)}
                        </TableCell>
                        <TableCell>
                          <p className="text-text-primary font-semibold">
                            {locale === 'bn' ? rec.nameBn : rec.nameEn}
                          </p>
                          <p className="text-text-secondary text-xs">
                            {t('fatherPrefix')}: {locale === 'bn' ? rec.fatherBn : rec.fatherEn}
                          </p>
                        </TableCell>
                        <TableCell className="text-text-primary text-sm tabular-nums">
                          {formatIso(rec.eventDateIso)}
                        </TableCell>
                        <TableCell className="text-text-secondary text-sm">
                          {locale === 'bn' ? rec.officeBn : rec.officeEn}
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-2">
                            <Button asChild size="sm" variant="primary">
                              <Link href={`/verify?tab=${rec.kind}`}>
                                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>{t('actionVerify')}</span>
                              </Link>
                            </Button>
                            <Button asChild size="sm" variant="outline">
                              <Link href={`/services/${rec.kind}/reprint`}>
                                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>{t('actionReprint')}</span>
                              </Link>
                            </Button>
                            <Button asChild size="sm" variant="ghost">
                              <Link href={`/services/${rec.kind}/correction`}>
                                <FileEdit className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>{t('actionCorrect')}</span>
                              </Link>
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
