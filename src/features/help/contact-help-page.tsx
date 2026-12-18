'use client';

import * as React from 'react';
import Link from 'next/link';
import { Mail, MapPin, Phone, Send } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Alert, ErrorSummary, type ErrorSummaryItem } from '@/components/ui/alert';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { StatusChip } from '@/components/ui/status-chip';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/toast';
import type { Locale } from '@/i18n/config';
import { formatDigits } from '@/lib/format';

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
      <section className="nakshi-pattern border-border-subtle bg-surface border-b">
        <div className="bdris-container pt-4 pb-8">
          <Breadcrumb items={[{ label: tCommon('home'), href: '/' }, { label: t('pageTitle') }]} />
          <div className="mt-2 max-w-3xl space-y-2">
            <StatusChip variant="demo" />
            <h1 className="heading-display text-brand-dark [[data-contrast=high]_&]:text-white">
              {t('pageTitle')}
            </h1>
            <p className="text-text-secondary max-w-[65ch] text-base">{t('pageLead')}</p>
          </div>
        </div>
      </section>

      <div className="bdris-container mt-10 space-y-10">
        <div className="grid gap-5 md:grid-cols-3">
          <Card accentTop>
            <CardHeader className="space-y-3">
              <div className="bg-brand-tint text-brand-primary flex h-11 w-11 items-center justify-center rounded-[var(--radius-sm)]">
                <Phone className="h-5 w-5" aria-hidden="true" />
              </div>
              <CardTitle as="h2">{t('helplineCardTitle')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-brand-dark font-serif text-3xl font-bold tabular-nums [[data-contrast=high]_&]:text-white">
                {tHomeFaq('helplineNumber')}
              </p>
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
                <Link href="/sitemap" className="text-brand-primary hover:underline">
                  {tFooter('sitemap')}
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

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
