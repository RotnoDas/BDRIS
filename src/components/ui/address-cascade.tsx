'use client';

import * as React from 'react';
import { ChevronRight, MapPin } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import type { Locale } from '@/i18n/config';
import { cn } from '@/lib/cn';
import { BD_DIVISIONS, COUNTRIES, type AddressValue } from '@/lib/geo-data';
import { Input } from './input';
import { Select } from './select';

export interface AddressCascadeProps {
  idPrefix: string;
  value: AddressValue;
  onChange: (next: AddressValue) => void;
  errors?: Partial<Record<keyof AddressValue, string>>;
  disabled?: boolean;
  className?: string;
}

/**
 * Cascading Bangladesh & international address picker:
 * Country -> Division -> District -> Upazila/City Corp -> Union/Ward + Post Office & Village (BN/EN).
 */
export function AddressCascade({
  idPrefix,
  value,
  onChange,
  errors = {},
  disabled = false,
  className,
}: AddressCascadeProps) {
  const locale = useLocale() as Locale;
  const t = useTranslations('wizard.address');

  const isBangladesh = value.country === 'BD';

  const countryOptions = React.useMemo(
    () => COUNTRIES.map((c) => ({ value: c.id, label: c[locale] })),
    [locale],
  );

  const divisionOptions = React.useMemo(
    () => BD_DIVISIONS.map((d) => ({ value: d.id, label: d[locale] })),
    [locale],
  );

  const selectedDivision = React.useMemo(
    () => BD_DIVISIONS.find((d) => d.id === value.division),
    [value.division],
  );

  const districtOptions = React.useMemo(
    () =>
      selectedDivision
        ? selectedDivision.districts.map((d) => ({ value: d.id, label: d[locale] }))
        : [],
    [selectedDivision, locale],
  );

  const selectedDistrict = React.useMemo(
    () => selectedDivision?.districts.find((d) => d.id === value.district),
    [selectedDivision, value.district],
  );

  const upazilaOptions = React.useMemo(
    () =>
      selectedDistrict
        ? selectedDistrict.upazilas.map((u) => ({ value: u.id, label: u[locale] }))
        : [],
    [selectedDistrict, locale],
  );

  const selectedUpazila = React.useMemo(
    () => selectedDistrict?.upazilas.find((u) => u.id === value.upazila),
    [selectedDistrict, value.upazila],
  );

  const unionOptions = React.useMemo(
    () =>
      selectedUpazila ? selectedUpazila.unions.map((u) => ({ value: u.id, label: u[locale] })) : [],
    [selectedUpazila, locale],
  );

  const selectedCountry = React.useMemo(
    () => COUNTRIES.find((c) => c.id === value.country),
    [value.country],
  );

  const selectedUnion = React.useMemo(
    () => selectedUpazila?.unions.find((u) => u.id === value.union),
    [selectedUpazila, value.union],
  );

  const breadcrumbParts = React.useMemo(() => {
    const parts: string[] = [];
    if (selectedCountry) parts.push(selectedCountry[locale]);
    if (isBangladesh) {
      if (selectedDivision) parts.push(selectedDivision[locale]);
      if (selectedDistrict) parts.push(selectedDistrict[locale]);
      if (selectedUpazila) parts.push(selectedUpazila[locale]);
      if (selectedUnion) parts.push(selectedUnion[locale]);
    } else if (value.division.trim()) {
      parts.push(value.division.trim());
    }
    return parts;
  }, [
    isBangladesh,
    locale,
    selectedCountry,
    selectedDivision,
    selectedDistrict,
    selectedUpazila,
    selectedUnion,
    value.division,
  ]);

  return (
    <div className={cn('space-y-4', className)}>
      {breadcrumbParts.length > 1 ? (
        <div
          aria-live="polite"
          className="bdris-field-msg border-brand-tint-border bg-brand-tint/45 text-brand-primary flex flex-wrap items-center gap-1 rounded-[10px] border px-3 py-2 text-xs font-semibold sm:text-sm [html[data-contrast=high]_&]:text-white"
        >
          <MapPin className="mr-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {breadcrumbParts.map((part, idx) => (
            <React.Fragment key={`${part}-${idx}`}>
              {idx > 0 ? (
                <ChevronRight className="text-brand-primary/60 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              ) : null}
              <span className={idx === breadcrumbParts.length - 1 ? 'font-bold' : 'opacity-85'}>
                {part}
              </span>
            </React.Fragment>
          ))}
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
      <Select
        id={`${idPrefix}-country`}
        label={t('country')}
        options={countryOptions}
        value={value.country}
        disabled={disabled}
        required
        error={errors.country}
        onValueChange={(nextCountry) => {
          onChange({
            ...value,
            country: nextCountry,
            division: nextCountry === 'BD' ? value.division : '',
            district: nextCountry === 'BD' ? value.district : '',
            upazila: nextCountry === 'BD' ? value.upazila : '',
            union: nextCountry === 'BD' ? value.union : '',
          });
        }}
      />

      {isBangladesh ? (
        <>
          <Select
            id={`${idPrefix}-division`}
            label={t('division')}
            options={divisionOptions}
            value={value.division}
            disabled={disabled}
            required
            error={errors.division}
            onValueChange={(nextDiv) =>
              onChange({
                ...value,
                division: nextDiv,
                district: '',
                upazila: '',
                union: '',
              })
            }
          />

          <Select
            id={`${idPrefix}-district`}
            label={t('district')}
            options={districtOptions}
            value={value.district}
            disabled={disabled || !value.division}
            required
            error={errors.district}
            onValueChange={(nextDist) =>
              onChange({
                ...value,
                district: nextDist,
                upazila: '',
                union: '',
              })
            }
          />

          <Select
            id={`${idPrefix}-upazila`}
            label={t('upazila')}
            options={upazilaOptions}
            value={value.upazila}
            disabled={disabled || !value.district}
            required
            error={errors.upazila}
            onValueChange={(nextUpa) =>
              onChange({
                ...value,
                upazila: nextUpa,
                union: '',
              })
            }
          />

          <Select
            id={`${idPrefix}-union`}
            label={t('union')}
            options={unionOptions}
            value={value.union}
            disabled={disabled || !value.upazila}
            required
            error={errors.union}
            className="md:col-span-2"
            onValueChange={(nextUnion) =>
              onChange({
                ...value,
                union: nextUnion,
              })
            }
          />
        </>
      ) : (
        <Input
          id={`${idPrefix}-foreign-city`}
          label={t('foreignCity')}
          placeholder={t('foreignCityPlaceholder')}
          value={value.division}
          disabled={disabled}
          required
          error={errors.division}
          onChange={(e) => onChange({ ...value, division: e.target.value })}
        />
      )}

      <Input
        id={`${idPrefix}-post-bn`}
        label={t('postOfficeBn')}
        placeholder={t('postOfficeBnPlaceholder')}
        value={value.postOfficeBn}
        disabled={disabled}
        required
        error={errors.postOfficeBn}
        onChange={(e) => onChange({ ...value, postOfficeBn: e.target.value })}
      />

      <Input
        id={`${idPrefix}-post-en`}
        label={t('postOfficeEn')}
        placeholder={t('postOfficeEnPlaceholder')}
        value={value.postOfficeEn}
        disabled={disabled}
        required
        error={errors.postOfficeEn}
        onChange={(e) => onChange({ ...value, postOfficeEn: e.target.value })}
      />

      <Input
        id={`${idPrefix}-village-bn`}
        label={t('villageBn')}
        placeholder={t('villageBnPlaceholder')}
        value={value.villageBn}
        disabled={disabled}
        required
        error={errors.villageBn}
        onChange={(e) => onChange({ ...value, villageBn: e.target.value })}
      />

      <Input
        id={`${idPrefix}-village-en`}
        label={t('villageEn')}
        placeholder={t('villageEnPlaceholder')}
        value={value.villageEn}
        disabled={disabled}
        required
        error={errors.villageEn}
        onChange={(e) => onChange({ ...value, villageEn: e.target.value })}
      />
      </div>
    </div>
  );
}
