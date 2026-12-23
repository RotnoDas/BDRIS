'use client';

import * as React from 'react';
import Image from 'next/image';
import { Eye } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { parseIsoDate } from '@/components/ui/accessible-date-input';
import type { Locale } from '@/i18n/config';
import { formatDate, formatDigits } from '@/lib/format';
import { OVERSEAS_MISSIONS, resolveGeoLabel } from '@/lib/geo-data';
import type { BirthFormData } from './birth-schema';

export interface LiveCertificatePreviewProps {
  data: BirthFormData;
  genderLabel: string;
  officeTypeLabel: string;
}

/**
 * Real-time Bilingual Birth Certificate Preview rendered in the desktop side rail.
 * Helps citizens catch Bangla/English spelling mistakes BEFORE submitting.
 */
export function LiveCertificatePreview({
  data,
  genderLabel,
  officeTypeLabel,
}: LiveCertificatePreviewProps) {
  const locale = useLocale() as Locale;
  const t = useTranslations('birthWizard.livePreview');

  const fullNameBn = `${data.firstNameBn} ${data.lastNameBn}`.trim();
  const fullNameEn = `${data.firstNameEn} ${data.lastNameEn}`.trim();
  const parsedDob = parseIsoDate(data.dob);
  const dobText = parsedDob ? formatDate(parsedDob, locale) : data.dob ? formatDigits(data.dob, locale) : '';

  const selectedMission = OVERSEAS_MISSIONS.find((m) => m.id === data.missionCountry);
  const geo = resolveGeoLabel(data.birthplaceAddress, locale);
  const placePreview =
    data.officeType === 'mission' && selectedMission
      ? locale === 'bn'
        ? selectedMission.missionBn
        : selectedMission.missionEn
      : [geo.upazila, geo.district, geo.division].filter(Boolean).join(', ') || officeTypeLabel;

  const fatherPreview =
    locale === 'bn'
      ? data.father.nameBn || data.father.nameEn
      : data.father.nameEn || data.father.nameBn;
  const motherPreview =
    locale === 'bn'
      ? data.mother.nameBn || data.mother.nameEn
      : data.mother.nameEn || data.mother.nameBn;

  return (
    <div className="border-border-subtle bg-surface rounded-[var(--radius-lg)] border p-4 shadow-[var(--shadow-sm)]">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="text-brand-secondary inline-flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase">
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t('eyebrow')}</span>
        </span>
        <span className="text-text-secondary text-[11px] font-medium">{t('liveTag')}</span>
      </div>

      {/* Inner Gold-Trimmed Official Certificate Specimen */}
      <div className="bg-canvas rounded-[var(--radius-md)] border border-[#B8892B]/55 p-3.5 [html[data-contrast=high]_&]:border-white">
        <div className="border-border-subtle flex items-center gap-2.5 border-b pb-2.5">
          <span className="border-border-subtle flex h-9 w-9 shrink-0 items-center justify-center rounded-full border bg-white p-0.5">
            <Image
              src="/brand/bdris-logo.png"
              alt=""
              aria-hidden="true"
              width={36}
              height={36}
              className="h-full w-full object-contain"
            />
          </span>
          <div className="min-w-0">
            <p className="text-brand-primary font-serif text-xs leading-snug font-bold [html[data-contrast=high]_&]:text-white">
              {t('certTitle')}
            </p>
            <p className="text-text-secondary truncate text-[11px]">{t('certSubtitle')}</p>
          </div>
        </div>

        <dl className="mt-3 grid grid-cols-2 gap-x-2 gap-y-2 text-xs">
          <div className="col-span-2">
            <dt className="text-text-secondary text-[11px]">{t('nameBn')}</dt>
            <dd className="text-text-primary mt-0.5 font-semibold" lang="bn">
              {fullNameBn || <span className="text-text-secondary italic">{t('pending')}</span>}
            </dd>
          </div>
          <div className="col-span-2">
            <dt className="text-text-secondary text-[11px]">{t('nameEn')}</dt>
            <dd className="text-text-primary mt-0.5 font-semibold" lang="en">
              {fullNameEn || <span className="text-text-secondary italic">{t('pending')}</span>}
            </dd>
          </div>
          <div className="pt-0.5">
            <dt className="text-text-secondary text-[11px]">{t('dob')}</dt>
            <dd className="text-text-primary mt-0.5 font-semibold tabular-nums">
              {dobText || <span className="text-text-secondary italic">{t('pending')}</span>}
            </dd>
          </div>
          <div className="pt-0.5">
            <dt className="text-text-secondary text-[11px]">{t('gender')}</dt>
            <dd className="text-text-primary mt-0.5 font-semibold">
              {data.gender ? (
                genderLabel
              ) : (
                <span className="text-text-secondary italic">{t('pending')}</span>
              )}
            </dd>
          </div>
          <div className="border-border-subtle min-w-0 border-t pt-2">
            <dt className="text-text-secondary text-[11px]">{t('father')}</dt>
            <dd className="text-text-primary mt-0.5 truncate font-medium">
              {fatherPreview || <span className="text-text-secondary italic">—</span>}
            </dd>
          </div>
          <div className="border-border-subtle min-w-0 border-t pt-2">
            <dt className="text-text-secondary text-[11px]">{t('mother')}</dt>
            <dd className="text-text-primary mt-0.5 truncate font-medium">
              {motherPreview || <span className="text-text-secondary italic">—</span>}
            </dd>
          </div>
          <div className="border-border-subtle col-span-2 border-t pt-2">
            <dt className="text-text-secondary text-[11px]">{t('office')}</dt>
            <dd className="text-text-primary mt-0.5 font-medium">{placePreview}</dd>
          </div>
        </dl>
      </div>

      <p className="text-text-secondary mt-2.5 text-[11px] leading-relaxed">{t('spellingHint')}</p>
    </div>
  );
}
