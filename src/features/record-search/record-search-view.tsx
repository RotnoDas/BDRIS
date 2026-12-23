'use client';

import * as React from 'react';
import Link from 'next/link';
import { FileEdit, FileSearch, Printer, RotateCcw, Search, ShieldCheck } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { AccessibleDateInput, parseIsoDate } from '@/components/ui/accessible-date-input';
import { Alert, ErrorSummary, type ErrorSummaryItem } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Input } from '@/components/ui/input';
import { PageHeader } from '@/components/ui/page-header';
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
    const sampleTerm = isBirth ? (locale === 'bn' ? 'রহমান' : 'Nusrat') : locale === 'bn' ? 'করিম' : 'Karim';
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
      <PageHeader
        breadcrumbs={[
          { label: tCommon('home'), href: '/' },
          {
            label: isBirth ? tNav('birthService') : tNav('deathService'),
            href: isBirth ? '/services/birth' : '/services/death',
          },
          { label: isBirth ? t('birthTitle') : t('deathTitle') },
        ]}
        title={isBirth ? t('birthTitle') : t('deathTitle')}
        lead={isBirth ? t('birthLead') : t('deathLead')}
      />

      <div className="bdris-container mt-8 space-y-6">
        <Alert variant="info" title={t('privacyTitle')} description={t('privacyBody')} />

        {errorItems.length > 0 ? <ErrorSummary items={errorItems} /> : null}

        <Card accentTop variant="elevated">
          <CardHeader className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <CardTitle as="h2">{t('searchCardTitle')}</CardTitle>
              <div
                role="group"
                aria-label={t('searchCardTitle')}
                className="border-border-subtle bg-surface-subtle inline-flex rounded-[var(--radius-sm)] border p-1"
              >
                {(['birth', 'death'] as const).map((kind) => {
                  const active = recordType === kind;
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
                        'min-h-[40px] cursor-pointer rounded-[6px] px-3.5 py-1.5 text-sm font-semibold transition-colors',
                        active
                          ? 'bg-surface text-brand-primary shadow-[var(--shadow-xs)] [html[data-contrast=high]_&]:bg-brand-primary [html[data-contrast=high]_&]:text-[#080D0B]'
                          : 'text-text-secondary hover:text-text-primary',
                      )}
                    >
                      {kind === 'birth' ? t('tabBirth') : t('tabDeath')}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant={searchMode === 'number' ? 'primary' : 'outline'}
                onClick={() => {
                  setSearchMode('number');
                  setErrors({});
                }}
              >
                {t('modeByNumber')}
              </Button>
              <Button
                type="button"
                size="sm"
                variant={searchMode === 'details' ? 'primary' : 'outline'}
                onClick={() => {
                  setSearchMode('details');
                  setErrors({});
                }}
              >
                {t('modeByDetails')}
              </Button>
            </div>
          </CardHeader>

          <CardContent className="space-y-5">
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
                <div className="grid gap-5 md:grid-cols-3">
                  <Input
                    id="search-name"
                    label={t('nameLabel')}
                    placeholder={t('namePh')}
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
                <Button type="submit" loading={isSearching}>
                  {!isSearching ? <Search className="h-4 w-4" aria-hidden="true" /> : null}
                  <span>{isSearching ? tCommon('loading') : t('searchBtn')}</span>
                </Button>
                <Button type="button" variant="outline" onClick={handleReset}>
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>{t('resetBtn')}</span>
                </Button>
                <div className="border-border-subtle flex flex-wrap gap-2 sm:ml-auto">
                  <Button type="button" size="sm" variant="secondary" onClick={handleDemoNumber}>
                    {t('demoByNumberBtn')}
                  </Button>
                  <Button type="button" size="sm" variant="outline" onClick={handleDemoBrowse}>
                    {t('demoByNameBtn')}
                  </Button>
                </div>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Results Region */}
        <div aria-live="polite" aria-busy={isSearching || undefined} className="space-y-4">
          {isSearching ? (
            <Card>
              <CardContent className="space-y-3 p-6">
                <Skeleton variant="text" className="w-1/3" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </CardContent>
            </Card>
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
            <Card accentTop>
              <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
                <CardTitle as="h2">
                  {t('resultsHeading', { count: formatNumber(results.length, locale) })}
                </CardTitle>
                <StatusBadge variant="demo" />
              </CardHeader>
              <CardContent className="p-0 sm:p-4">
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
                              <Link
                                href={`/verify?tab=${rec.kind}&reg=${rec.regNumber}&date=${rec.eventDateIso}`}
                              >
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
              </CardContent>
            </Card>
          ) : null}
        </div>
      </div>
    </div>
  );
}
