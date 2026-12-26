'use client';

import * as React from 'react';
import Link from 'next/link';
import { Building2, Globe2, Mail, MapPin, Phone, Send } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Alert, ErrorSummary, type ErrorSummaryItem } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { PageHeader } from '@/components/ui/page-header';
import { Select } from '@/components/ui/select';
import { StatusChip } from '@/components/ui/status-chip';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/toast';
import type { Locale } from '@/i18n/config';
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
      <PageHeader
        breadcrumbs={[{ label: tCommon('home'), href: '/' }, { label: t('pageTitle') }]}
        title={t('pageTitle')}
        lead={t('pageLead')}
      />

      <div className="bdris-container mt-10 space-y-10">
        <div className="grid gap-5 md:grid-cols-3">
          <Card accentTop>
            <CardHeader className="space-y-3">
              <div className="bg-brand-tint text-brand-primary flex h-11 w-11 items-center justify-center rounded-[var(--radius-sm)]">
                <Phone className="h-5 w-5" aria-hidden="true" />
              </div>
              <CardTitle as="h2">{t('helplineCardTitle')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              <a
                href="tel:333"
                className="text-brand-primary inline-flex items-center gap-2 font-serif text-3xl font-bold tabular-nums underline-offset-4 hover:underline [html[data-contrast=high]_&]:text-white"
              >
                <span>{tHomeFaq('helplineNumber')}</span>
              </a>
              <div>
                <a
                  href="tel:+8809666789333"
                  className="text-brand-secondary inline-flex items-center gap-1.5 text-sm font-semibold tabular-nums underline-offset-4 hover:underline [html[data-contrast=high]_&]:text-white"
                >
                  <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{t('overseasPhoneLabel')}</span>
                </a>
              </div>
              <p className="text-text-secondary text-sm">{t('helplineHours')}</p>
              <p className="text-text-muted text-xs">{t('emergencyNote')}</p>
            </CardContent>
          </Card>

          <Card accentTop>
            <CardHeader className="space-y-3">
              <div className="bg-brand-tint text-brand-primary flex h-11 w-11 items-center justify-center rounded-[var(--radius-sm)]">
                <Mail className="h-5 w-5" aria-hidden="true" />
              </div>
              <CardTitle as="h2">{t('emailCardTitle')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-text-primary font-mono text-sm font-bold break-all">
                {t('emailValue')}
              </p>
              <p className="text-text-secondary text-xs">{t('emailNote')}</p>
            </CardContent>
          </Card>

          <Card accentTop>
            <CardHeader className="space-y-3">
              <div className="bg-brand-tint text-brand-primary flex h-11 w-11 items-center justify-center rounded-[var(--radius-sm)]">
                <MapPin className="h-5 w-5" aria-hidden="true" />
              </div>
              <CardTitle as="h2">{t('addressCardTitle')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-text-secondary text-sm leading-relaxed">{t('addressValue')}</p>
              <div className="flex flex-wrap gap-3 text-xs font-semibold">
                <Link href="/accessibility" className="text-brand-primary hover:underline">
                  {tFooter('accessibility')}
                </Link>
                <Link href="/privacy" className="text-brand-primary hover:underline">
                  {tFooter('privacy')}
                </Link>
                <Link href="/terms" className="text-brand-primary hover:underline">
                  {tFooter('terms')}
                </Link>
                <Link href="/sitemap" className="text-brand-primary hover:underline">
                  {tFooter('sitemap')}
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Clearly Labelled Sample Registration Office Guidance & Finder (zero fabricated office contact details) */}
        <section id="office-finder" aria-labelledby="office-finder-heading" className="scroll-mt-24">
          <Card accentTop>
            <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <CardTitle as="h2" id="office-finder-heading" className="flex items-center gap-2">
                  <Building2 className="text-brand-primary h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>{t('officeFinder.title')}</span>
                </CardTitle>
                <p className="text-text-secondary text-sm">{t('officeFinder.subtitle')}</p>
              </div>
              <StatusChip variant="demo" />
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex flex-wrap gap-2" role="group" aria-label={t('officeFinder.modeAria')}>
                <Button
                  type="button"
                  size="sm"
                  variant={finderMode === 'domestic' ? 'primary' : 'outline'}
                  onClick={() => setFinderMode('domestic')}
                >
                  <Building2 className="h-4 w-4" aria-hidden="true" />
                  <span>{t('officeFinder.modeDomestic')}</span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={finderMode === 'mission' ? 'primary' : 'outline'}
                  onClick={() => setFinderMode('mission')}
                >
                  <Globe2 className="h-4 w-4" aria-hidden="true" />
                  <span>{t('officeFinder.modeMission')}</span>
                </Button>
              </div>

              {finderMode === 'domestic' ? (
                <div className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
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

                  <div className="border-brand-tint-border bg-brand-tint/45 space-y-2.5 rounded-[var(--radius-md)] border p-4">
                    <p className="text-brand-primary text-xs font-bold tracking-wider uppercase [html[data-contrast=high]_&]:text-white">
                      {t('officeFinder.sampleJurisdictionsTitle', {
                        district: activeDistrict[locale],
                      })}
                    </p>
                    <ul className="grid gap-2 text-sm sm:grid-cols-2">
                      {activeDistrict.upazilas.map((upz) => (
                        <li
                          key={upz.id}
                          className="border-border-subtle bg-surface rounded-[8px] border px-3.5 py-2.5"
                        >
                          <p className="text-text-primary font-bold">{upz[locale]}</p>
                          <p className="text-text-secondary mt-0.5 text-xs">
                            {upz.unions.map((u) => u[locale]).join(' · ')}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <Select
                    id="office-finder-mission"
                    label={t('officeFinder.missionCountryLabel')}
                    value={activeMission.id}
                    options={OVERSEAS_MISSIONS.map((m) => ({ value: m.id, label: m[locale] }))}
                    onValueChange={setSelectedMissionId}
                  />
                  <div className="border-brand-tint-border bg-brand-tint/45 rounded-[var(--radius-md)] border p-4">
                    <p className="text-brand-primary text-xs font-bold tracking-wider uppercase [html[data-contrast=high]_&]:text-white">
                      {t('officeFinder.missionResultLabel')}
                    </p>
                    <p className="text-text-primary mt-1 text-base font-bold">
                      {locale === 'bn' ? activeMission.missionBn : activeMission.missionEn}
                    </p>
                  </div>
                </div>
              )}

              <p className="text-text-secondary text-xs leading-relaxed">
                {t('officeFinder.disclaimer')}
              </p>
            </CardContent>
          </Card>
        </section>

        <div className="max-w-3xl space-y-5">
          {errorItems.length > 0 ? <ErrorSummary items={errorItems} /> : null}

          {ticket ? (
            <Alert
              variant="success"
              title={t('sentTitle')}
              description={t('sentBody', { ticket: formatDigits(ticket, locale) })}
            />
          ) : null}

          <Card>
            <CardHeader>
              <CardTitle as="h2">{t('formTitle')}</CardTitle>
              <p className="text-text-secondary text-sm">{t('formDesc')}</p>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} noValidate className="grid gap-5 md:grid-cols-2">
                <Input
                  id="help-name"
                  label={t('nameLabel')}
                  value={name}
                  error={errors['help-name']}
                  required
                  onChange={(e) => setName(e.target.value)}
                />
                <Input
                  id="help-contact"
                  label={t('contactLabel')}
                  value={contact}
                  error={errors['help-contact']}
                  required
                  onChange={(e) => setContact(e.target.value)}
                />
                <Select
                  id="help-topic"
                  label={t('topicLabel')}
                  value={topic}
                  className="md:col-span-2"
                  options={[
                    { value: 'application', label: t('topics.application') },
                    { value: 'correction', label: t('topics.correction') },
                    { value: 'verify', label: t('topics.verify') },
                    { value: 'abroad', label: t('topics.abroad') },
                    { value: 'accessibility', label: t('topics.accessibility') },
                  ]}
                  onValueChange={setTopic}
                />
                <Textarea
                  id="help-message"
                  label={t('messageLabel')}
                  placeholder={t('messagePh')}
                  value={message}
                  error={errors['help-message']}
                  required
                  maxLength={500}
                  showCount
                  containerClassName="md:col-span-2"
                  onChange={(e) => setMessage(e.target.value)}
                />
                <div className="md:col-span-2">
                  <Button type="submit" variant="primary">
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>{t('submitBtn')}</span>
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
