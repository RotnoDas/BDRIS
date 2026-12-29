'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { CheckCircle2, CreditCard, Printer } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { RadioGroup } from '@/components/ui/radio';
import { StatusChip } from '@/components/ui/status-chip';
import type { Locale } from '@/i18n/config';
import { saveDemoPayment } from '@/lib/demo-submissions';
import { markWorkflowFeePaid } from '@/lib/demo-workflow-store';
import { peekPayHandoff } from '@/lib/ephemeral-handoff';
import { formatDigits, formatFeeBDT } from '@/lib/format';

export function MockPaymentView() {
  const locale = useLocale() as Locale;
  const t = useTranslations('payPage');
  const tCommon = useTranslations('common');

  const handoff = React.useMemo(() => peekPayHandoff(), []);
  const appId = handoff?.appId || 'BDRIS-2026-BR-10421';
  const kind = handoff?.kind === 'death' ? 'death' : 'birth';
  const feeBdt =
    typeof handoff?.fee === 'number' && Number.isFinite(handoff.fee) && handoff.fee >= 0
      ? handoff.fee
      : 25;
  const isMission = Boolean(handoff?.mission);

  const [method, setMethod] = React.useState('mfs');
  const [receiptId, setReceiptId] = React.useState<string | null>(null);

  const feeDisplay = isMission
    ? feeBdt === 0
      ? tCommon('free')
      : locale === 'bn'
        ? '১ মার্কিন ডলার'
        : 'US $1'
    : formatFeeBDT(feeBdt, locale, tCommon('free'));

  const handlePay = () => {
    const generatedReceipt = `EP-DEMO-${kind === 'birth' ? '88412' : '99241'}`;
    saveDemoPayment({
      applicationId: appId,
      kind,
      amountBdt: feeBdt,
      isMission,
      paid: true,
      receiptId: generatedReceipt,
      paidAt: new Date().toISOString(),
      method: feeBdt === 0 ? 'free' : method,
    });
    markWorkflowFeePaid(appId);
    setReceiptId(generatedReceipt);
  };

  return (
    <div className="pb-16">
      <PageHeader
        breadcrumbs={[{ label: tCommon('home'), href: '/' }, { label: t('pageTitle') }]}
        title={t('pageTitle')}
        lead={t('pageLead')}
        className="pb-6"
      />

      <div className="bdris-container relative z-10 -mt-8 max-w-3xl space-y-6">
        <Card accentTop className="print-sheet rounded-[18px] shadow-[0_14px_38px_-10px_rgba(0,63,50,0.16)]">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="border-border-subtle flex h-10 w-10 shrink-0 items-center justify-center rounded-full border bg-white p-0.5">
                  <Image
                    src="/brand/bdris-logo.png"
                    alt=""
                    aria-hidden="true"
                    width={40}
                    height={40}
                    className="h-full w-full object-contain"
                  />
                </span>
                <CardTitle as="h2">{t('summaryTitle')}</CardTitle>
              </div>
              <StatusChip variant={receiptId ? 'approved' : 'demo'} />
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="border-border-subtle bg-canvas grid gap-4 rounded-[var(--radius-md)] border p-4 text-sm sm:grid-cols-3">
              <div>
                <p className="text-text-secondary text-xs font-semibold">{t('appIdLabel')}</p>
                <p className="text-text-primary mt-0.5 font-mono font-bold tabular-nums">
                  {formatDigits(appId, locale)}
                </p>
              </div>
              <div>
                <p className="text-text-secondary text-xs font-semibold">{t('serviceLabel')}</p>
                <p className="text-text-primary mt-0.5 font-semibold">
                  {kind === 'death' ? t('serviceDeath') : t('serviceBirth')}
                </p>
              </div>
              <div>
                <p className="text-text-secondary text-xs font-semibold">{t('amountLabel')}</p>
                <p className="text-brand-primary mt-0.5 font-serif text-xl font-bold tabular-nums [html[data-contrast=high]_&]:text-white">
                  {feeDisplay}
                </p>
              </div>
            </div>

            {receiptId ? (
              <div className="space-y-5">
                <Alert
                  variant="success"
                  title={t('successTitle')}
                  description={t('successBody', { receipt: formatDigits(receiptId, locale) })}
                />

                <div className="border-success-border bg-success-bg/50 rounded-[var(--radius-md)] border p-4">
                  <p className="text-success text-xs font-bold tracking-wider uppercase">
                    {t('receiptLabel')}
                  </p>
                  <p className="text-text-primary mt-1 font-mono text-2xl font-bold tabular-nums">
                    {formatDigits(receiptId, locale)}
                  </p>
                </div>

                <div className="no-print flex flex-wrap gap-3">
                  <Button variant="secondary" onClick={() => window.print()}>
                    <Printer className="h-4 w-4" aria-hidden="true" />
                    <span>{t('printReceiptBtn')}</span>
                  </Button>
                  <Button asChild variant="primary">
                    <Link href="/track">{t('trackBtn')}</Link>
                  </Button>
                  <Button asChild variant="outline">
                    <Link href="/">{t('homeBtn')}</Link>
                  </Button>
                </div>
              </div>
            ) : feeBdt === 0 ? (
              <div className="space-y-4">
                <Alert
                  variant="info"
                  title={t('freeNoticeTitle')}
                  description={t('freeNoticeBody')}
                />
                <Button onClick={handlePay}>
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>{t('confirmFreeBtn')}</span>
                </Button>
              </div>
            ) : (
              <div className="space-y-5">
                <RadioGroup
                  variant="cards"
                  legend={t('methodLegend')}
                  value={method}
                  onValueChange={setMethod}
                  options={[
                    {
                      value: 'mfs',
                      label: t('methodMfs'),
                      description: t('methodMfsDesc'),
                    },
                    {
                      value: 'card',
                      label: t('methodCard'),
                      description: t('methodCardDesc'),
                    },
                    {
                      value: 'bank',
                      label: t('methodBank'),
                      description: t('methodBankDesc'),
                    },
                  ]}
                />

                <Button onClick={handlePay} size="lg">
                  <CreditCard className="h-4 w-4" aria-hidden="true" />
                  <span>{t('payNowBtn')}</span>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
