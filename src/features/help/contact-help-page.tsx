'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Building2,
  Check,
  Copy,
  Globe2,
  Headphones,
  Mail,
  MapPin,
  MessageSquareText,
  Phone,
  Send,
  User,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Alert, ErrorSummary, type ErrorSummaryItem } from '@/components/ui/alert';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { StatusChip } from '@/components/ui/status-chip';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/toast';
import type { Locale } from '@/i18n/config';
import { cn } from '@/lib/cn';
import { formatDigits } from '@/lib/format';
import { BD_DIVISIONS, OVERSEAS_MISSIONS } from '@/lib/geo-data';

export function ContactHelpView() {
  const locale = useLocale() as Locale;
  const t = useTranslations('helpPage');
  const tCommon = useTranslations('common');
  const tHomeFaq = useTranslations('home.faq');
  const tFooter = useTranslations('footer.legalLinks');
  const { toast } = useToast();

  const [name, setName] = React.useState('');
  const [contact, setContact] = React.useState('');
  const [topic, setTopic] = React.useState('application');
  const [message, setMessage] = React.useState('');
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [ticket, setTicket] = React.useState<string | null>(null);
  const [emailCopied, setEmailCopied] = React.useState(false);

  const [finderMode, setFinderMode] = React.useState<'domestic' | 'mission'>('domestic');
  const [selectedDivId, setSelectedDivId] = React.useState<string>(BD_DIVISIONS[0]?.id ?? '');
  const [selectedDistId, setSelectedDistId] = React.useState<string>(
    BD_DIVISIONS[0]?.districts[0]?.id ?? '',
  );
  const [selectedMissionId, setSelectedMissionId] = React.useState<string>(
    OVERSEAS_MISSIONS[0]?.id ?? '',
  );

  const activeDivision =
    BD_DIVISIONS.find((d) => d.id === selectedDivId) ?? BD_DIVISIONS[0]!;
  const activeDistrict =
    activeDivision.districts.find((d) => d.id === selectedDistId) ?? activeDivision.districts[0]!;
  const activeMission =
    OVERSEAS_MISSIONS.find((m) => m.id === selectedMissionId) ?? OVERSEAS_MISSIONS[0]!;

  const topicOptions = [
    { value: 'application', label: t('topics.application') },
    { value: 'correction', label: t('topics.correction') },
    { value: 'verify', label: t('topics.verify') },
    { value: 'abroad', label: t('topics.abroad') },
    { value: 'accessibility', label: t('topics.accessibility') },
  ];

  const handleCopyEmail = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(t('emailValue')).catch(() => {});
    }
    setEmailCopied(true);
    window.setTimeout(() => setEmailCopied(false), 1800);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (name.trim().length < 2) next['help-name'] = t('errName');
    if (contact.trim().length < 5) next['help-contact'] = t('errContact');
    if (message.trim().length < 10) next['help-message'] = t('errMessage');
    if (Object.keys(next).length > 0) {
      setErrors(next);
      return;
    }
    setErrors({});
    const ref = 'HELP-DEMO-2026-418';
    setTicket(ref);
    toast({ variant: 'success', title: t('sentTitle') });
  };

  const errorItems: ErrorSummaryItem[] = Object.entries(errors).map(([fieldId, msg]) => ({
    fieldId,
    message: msg,
  }));

  return (
    <div className="pb-16">
      {/* Breadcrumb Bar */}
      <div className="no-print border-border-subtle bg-surface border-b">
        <div className="bdris-container">
          <Breadcrumb items={[{ label: tCommon('home'), href: '/' }, { label: t('pageTitle') }]} />
        </div>
      </div>

      {/* Sovereign Deep-Emerald Contact Hero */}
      <section className="no-print nakshi-pattern-dark bg-brand-dark border-b-[3px] border-[#B8892B]/65 text-white [html[data-contrast=high]_&]:border-white">
        <div className="bdris-container pt-7 pb-14 md:pt-9 md:pb-16">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl space-y-2.5">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-white/95">
                <span aria-hidden="true" className="bg-accent-red h-2 w-2 shrink-0 rounded-full" />
                <span>{tCommon('conceptNote')}</span>
              </div>
              <h1 className="heading-display text-white">{t('pageTitle')}</h1>
              <p className="max-w-[62ch] text-sm leading-relaxed text-white/88 sm:text-base">
                {t('pageLead')}
              </p>
            </div>

            <a
              href="tel:333"
              className="inline-flex min-h-[48px] shrink-0 items-center gap-3 self-start rounded-full border border-[#E5C77B]/55 bg-white/10 px-4 py-2 text-white transition-colors hover:bg-white/20 lg:self-end"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E5BE68] text-[#003F32]">
                <Headphones className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="text-left leading-tight">
                <span className="block text-[11px] font-semibold text-[#F3DFA2]">
                  {t('helplineCardTitle')}
                </span>
                <span className="font-serif text-base font-bold tabular-nums">
                  {tHomeFaq('helplineNumber')}
                </span>
              </span>
            </a>
          </div>
        </div>
      </section>

      {/* Overlapping Quick-Contact Dock + Balanced 12-Col Support & Office Finder Workspace */}
      <div className="bdris-container relative z-10 -mt-9 space-y-7">
        {/* 01. Three-Column Sovereign Contact Channels Strip */}
        <div className="grid gap-4 md:grid-cols-3 lg:gap-5">
          {/* Flagship Highlighted Helpline Card */}
          <div className="nakshi-pattern-dark bg-brand-dark flex flex-col justify-between rounded-[16px] border border-[#E5C77B]/55 p-5 text-white shadow-[0_12px_32px_-10px_rgba(0,63,50,0.28)] [html[data-contrast=high]_&]:border-white">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-[#E5C77B]/40 bg-white/10 text-[#E5C77B]">
                  <Phone className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="rounded-full border border-emerald-300/35 bg-emerald-400/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-100">
                  24/7
                </span>
              </div>
              <h2 className="font-serif text-lg font-bold text-white">{t('helplineCardTitle')}</h2>
              <a
                href="tel:333"
                className="inline-block font-serif text-4xl leading-none font-bold text-[#F3DFA2] tabular-nums underline-offset-4 hover:underline [html[data-contrast=high]_&]:text-white"
              >
                {tHomeFaq('helplineNumber')}
              </a>
            </div>
            <div className="mt-4 space-y-1.5 border-t border-white/15 pt-3">
              <a
                href="tel:+8809666789333"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/95 tabular-nums underline-offset-4 hover:underline sm:text-sm"
              >
                <Phone className="h-3.5 w-3.5 shrink-0 text-[#E5C77B]" aria-hidden="true" />
                <span>{t('overseasPhoneLabel')}</span>
              </a>
              <p className="text-xs text-white/75">{t('helplineHours')}</p>
            </div>
          </div>

          {/* Official Email & Copy Action Card */}
          <div className="border-brand-tint-border/90 bg-surface flex flex-col justify-between rounded-[16px] border p-5 shadow-[0_10px_28px_-10px_rgba(0,63,50,0.12)] [html[data-contrast=high]_&]:border-white">
            <div className="space-y-3">
              <span className="bg-brand-tint text-brand-primary flex h-10 w-10 items-center justify-center rounded-[10px]">
                <Mail className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="text-text-primary font-serif text-lg font-bold">
                {t('emailCardTitle')}
              </h2>
              <div className="flex items-center justify-between gap-2 rounded-[10px] border border-[#D4E5DE] bg-[#F2F8F5] px-3 py-2 [html[data-contrast=high]_&]:border-white/30 [html[data-contrast=high]_&]:bg-[#101916]">
                <span className="text-text-primary font-mono text-xs font-bold break-all sm:text-sm">
                  {t('emailValue')}
                </span>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label={tCommon('copy')}
                  className="bg-surface text-brand-primary hover:bg-brand-primary hover:text-on-brand flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[7px] border border-[#CBE0D8] transition-colors"
                >
                  {emailCopied ? (
                    <Check className="h-4 w-4 text-success" aria-hidden="true" />
                  ) : (
                    <Copy className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
            <p className="text-text-secondary mt-4 border-t border-border-subtle pt-3 text-xs leading-relaxed">
              {t('emailNote')}
            </p>
          </div>

          {/* Registrar General HQ & Governance Links Card */}
          <div className="border-brand-tint-border/90 bg-surface flex flex-col justify-between rounded-[16px] border p-5 shadow-[0_10px_28px_-10px_rgba(0,63,50,0.12)] [html[data-contrast=high]_&]:border-white">
            <div className="space-y-3">
              <span className="bg-brand-tint text-brand-primary flex h-10 w-10 items-center justify-center rounded-[10px]">
                <MapPin className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="text-text-primary font-serif text-lg font-bold">
                {t('addressCardTitle')}
              </h2>
              <p className="text-text-secondary text-sm leading-relaxed">{t('addressValue')}</p>
            </div>
            <div className="border-border-subtle mt-4 flex flex-wrap gap-1.5 border-t pt-3">
              {[
                { href: '/accessibility', label: tFooter('accessibility') },
                { href: '/privacy', label: tFooter('privacy') },
                { href: '/terms', label: tFooter('terms') },
                { href: '/sitemap', label: tFooter('sitemap') },
              ].map((lnk) => (
                <Link
                  key={lnk.href}
                  href={lnk.href}
                  className="border-brand-tint-border bg-brand-tint/60 text-brand-primary hover:bg-brand-primary hover:text-on-brand rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors"
                >
                  {lnk.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* 02. Balanced 12-Col Main Workspace: Support Form (7 cols) + Office Finder (5 cols) */}
        <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-7">
          {/* Left 7 Cols: Modern Interactive Citizen Support Form */}
          <div className="space-y-4 lg:col-span-7">
            {errorItems.length > 0 ? <ErrorSummary items={errorItems} /> : null}

            {ticket ? (
              <Alert
                variant="success"
                title={t('sentTitle')}
                description={t('sentBody', { ticket: formatDigits(ticket, locale) })}
              />
            ) : null}

            <div className="border-brand-tint-border/90 bg-surface overflow-hidden rounded-[18px] border shadow-[0_12px_36px_-10px_rgba(0,63,50,0.12)] [html[data-contrast=high]_&]:border-white">
              <div
                aria-hidden="true"
                className="h-1 w-full bg-gradient-to-r from-[#005844] via-[#087A60] to-[#B8892B]"
              />

              <div className="p-5 sm:p-6">
                <div className="border-border-subtle mb-5 flex items-start gap-3 border-b pb-4">
                  <span className="bg-brand-tint text-brand-primary flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px]">
                    <MessageSquareText className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-text-primary font-serif text-xl font-bold sm:text-2xl">
                      {t('formTitle')}
                    </h2>
                    <p className="text-text-secondary mt-0.5 text-sm">{t('formDesc')}</p>
                  </div>
                </div>

                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  {/* Clickable Visual Topic Selector Pills */}
                  <fieldset className="space-y-2">
                    <legend className="text-text-primary text-[14.5px] font-semibold">
                      {t('topicLabel')}
                    </legend>
                    <div role="radiogroup" aria-label={t('topicLabel')} className="flex flex-wrap gap-2">
                      {topicOptions.map((opt) => {
                        const active = topic === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => setTopic(opt.value)}
                            className={cn(
                              'min-h-[42px] cursor-pointer rounded-full border-[1.5px] px-3.5 py-1.5 text-xs font-semibold transition-all duration-150 sm:text-sm',
                              active
                                ? 'border-brand-primary bg-brand-primary text-on-brand shadow-[0_4px_12px_rgba(0,88,68,0.22)]'
                                : 'border-[#CBE0D8] bg-[#F2F7F5] text-text-primary hover:border-brand-primary hover:bg-surface [html[data-contrast=high]_&]:border-white [html[data-contrast=high]_&]:bg-[#101916]',
                            )}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  <div className="grid gap-4 md:grid-cols-2">
                    <Input
                      id="help-name"
                      label={t('nameLabel')}
                      startAddon={<User className="h-4 w-4" aria-hidden="true" />}
                      value={name}
                      error={errors['help-name']}
                      success={name.trim().length >= 2}
                      required
                      onChange={(e) => {
                        setName(e.target.value);
                        if (errors['help-name']) {
                          setErrors((p) => {
                            const next = { ...p };
                            delete next['help-name'];
                            return next;
                          });
                        }
                      }}
                    />
                    <Input
                      id="help-contact"
                      label={t('contactLabel')}
                      startAddon={<Phone className="h-4 w-4" aria-hidden="true" />}
                      value={contact}
                      error={errors['help-contact']}
                      success={contact.trim().length >= 5}
                      required
                      onChange={(e) => {
                        setContact(e.target.value);
                        if (errors['help-contact']) {
                          setErrors((p) => {
                            const next = { ...p };
                            delete next['help-contact'];
                            return next;
                          });
                        }
                      }}
                    />
                  </div>

                  <Textarea
                    id="help-message"
                    label={t('messageLabel')}
                    placeholder={t('messagePh')}
                    value={message}
                    error={errors['help-message']}
                    required
                    maxLength={500}
                    showCount
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (errors['help-message']) {
                        setErrors((p) => {
                          const next = { ...p };
                          delete next['help-message'];
                          return next;
                        });
                      }
                    }}
                  />

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <p className="text-text-secondary text-xs">{t('emergencyNote')}</p>
                    <Button
                      type="submit"
                      variant="primary"
                      className="min-h-[52px] rounded-[12px] px-6 text-base"
                    >
                      <Send className="h-4 w-4" aria-hidden="true" />
                      <span>{t('submitBtn')}</span>
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          </div>

          {/* Right 5 Cols: Interactive Registration Office & Mission Finder */}
          <section
            id="office-finder"
            aria-labelledby="office-finder-heading"
            className="scroll-mt-24 lg:col-span-5"
          >
            <div className="border-brand-tint-border/90 bg-surface overflow-hidden rounded-[18px] border shadow-[0_12px_36px_-10px_rgba(0,63,50,0.12)] [html[data-contrast=high]_&]:border-white">
              <div className="nakshi-pattern border-border-subtle bg-[#EFF7F3] border-b px-5 py-4 [html[data-contrast=high]_&]:bg-[#101916]">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="bg-brand-primary text-on-brand flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px]">
                      <Building2 className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h2
                        id="office-finder-heading"
                        className="text-text-primary font-serif text-lg font-bold"
                      >
                        {t('officeFinder.title')}
                      </h2>
                    </div>
                  </div>
                  <StatusChip variant="demo" className="shrink-0" />
                </div>
                <p className="text-text-secondary mt-2 text-xs leading-relaxed sm:text-sm">
                  {t('officeFinder.subtitle')}
                </p>

                {/* Sleek Segmented Mode Switcher */}
                <div
                  className="border-brand-tint-border/80 bg-surface mt-3.5 grid grid-cols-2 gap-1.5 rounded-[11px] border p-1"
                  role="group"
                  aria-label={t('officeFinder.modeAria')}
                >
                  <button
                    type="button"
                    aria-pressed={finderMode === 'domestic'}
                    onClick={() => setFinderMode('domestic')}
                    className={cn(
                      'inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-[8px] px-2.5 text-xs font-bold transition-all duration-150',
                      finderMode === 'domestic'
                        ? 'bg-brand-primary text-on-brand shadow-xs'
                        : 'text-text-secondary hover:bg-brand-tint/40 hover:text-brand-primary',
                    )}
                  >
                    <Building2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{t('officeFinder.modeDomestic')}</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={finderMode === 'mission'}
                    onClick={() => setFinderMode('mission')}
                    className={cn(
                      'inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-[8px] px-2.5 text-xs font-bold transition-all duration-150',
                      finderMode === 'mission'
                        ? 'bg-brand-primary text-on-brand shadow-xs'
                        : 'text-text-secondary hover:bg-brand-tint/40 hover:text-brand-primary',
                    )}
                  >
                    <Globe2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{t('officeFinder.modeMission')}</span>
                  </button>
                </div>
              </div>

              <div className="space-y-4 p-5">
                {finderMode === 'domestic' ? (
                  <>
                    <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-1">
                      <Select
                        id="office-finder-div"
                        label={t('officeFinder.divisionLabel')}
                        value={activeDivision.id}
                        options={BD_DIVISIONS.map((d) => ({ value: d.id, label: d[locale] }))}
                        onValueChange={(nextDiv) => {
                          setSelectedDivId(nextDiv);
                          const found = BD_DIVISIONS.find((d) => d.id === nextDiv);
                          setSelectedDistId(found?.districts[0]?.id ?? '');
                        }}
                      />
                      <Select
                        id="office-finder-dist"
                        label={t('officeFinder.districtLabel')}
                        value={activeDistrict.id}
                        options={activeDivision.districts.map((dist) => ({
                          value: dist.id,
                          label: dist[locale],
                        }))}
                        onValueChange={setSelectedDistId}
                      />
                    </div>

                    <div className="border-brand-tint-border bg-[#F2F8F5] space-y-2.5 rounded-[14px] border p-3.5 [html[data-contrast=high]_&]:bg-[#101916]">
                      <p className="text-brand-primary text-xs font-bold tracking-wider uppercase [html[data-contrast=high]_&]:text-white">
                        {t('officeFinder.sampleJurisdictionsTitle', {
                          district: activeDistrict[locale],
                        })}
                      </p>
                      <ul className="space-y-2 text-sm">
                        {activeDistrict.upazilas.map((upz) => (
                          <li
                            key={upz.id}
                            className="border-border-subtle bg-surface rounded-[10px] border px-3.5 py-2.5 shadow-[var(--shadow-xs)]"
                          >
                            <p className="text-text-primary text-sm font-bold">{upz[locale]}</p>
                            <p className="text-text-secondary mt-0.5 text-xs leading-relaxed">
                              {upz.unions.map((u) => u[locale]).join(' · ')}
                            </p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </>
                ) : (
                  <>
                    <Select
                      id="office-finder-mission"
                      label={t('officeFinder.missionCountryLabel')}
                      value={activeMission.id}
                      options={OVERSEAS_MISSIONS.map((m) => ({ value: m.id, label: m[locale] }))}
                      onValueChange={setSelectedMissionId}
                    />
                    <div className="border-brand-tint-border bg-[#F2F8F5] rounded-[14px] border p-4 [html[data-contrast=high]_&]:bg-[#101916]">
                      <p className="text-brand-primary text-xs font-bold tracking-wider uppercase [html[data-contrast=high]_&]:text-white">
                        {t('officeFinder.missionResultLabel')}
                      </p>
                      <p className="text-text-primary mt-1 text-base font-bold">
                        {locale === 'bn' ? activeMission.missionBn : activeMission.missionEn}
                      </p>
                    </div>
                  </>
                )}

                <p className="text-text-secondary text-xs leading-relaxed">
                  {t('officeFinder.disclaimer')}
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
