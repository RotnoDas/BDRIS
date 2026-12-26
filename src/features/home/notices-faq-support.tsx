'use client';

import * as React from 'react';
import Link from 'next/link';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import {
  ArrowRight,
  Bell,
  BookOpen,
  Building2,
  ChevronDown,
  FileText,
  Headphones,
  HelpCircle,
  Info,
  Phone,
  Receipt,
  Scale,
  X,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {
  ServiceTypePickerDialog,
  type GenericServiceAction,
} from '@/components/ui/service-type-picker';
import type { Locale } from '@/i18n/config';
import { formatDate } from '@/lib/format';

type NoticeKey = 'n1' | 'n2' | 'n3' | 'n4';

interface SampleNoticeConfig {
  key: NoticeKey;
  iso: string;
  relatedHref?: string;
  pickerAction?: GenericServiceAction;
  relatedLabelKey: string;
}

const ALL_SAMPLE_NOTICES: readonly SampleNoticeConfig[] = [
  {
    key: 'n1',
    iso: '2026-12-12',
    pickerAction: 'correction',
    relatedLabelKey: 'relatedCorrection',
  },
  {
    key: 'n2',
    iso: '2026-12-05',
    relatedHref: '/services/birth',
    relatedLabelKey: 'relatedBirthGuide',
  },
  {
    key: 'n4',
    iso: '2026-11-15',
    relatedHref: '/guides/fees-documents',
    relatedLabelKey: 'relatedFees',
  },
  {
    key: 'n3',
    iso: '2026-11-28',
    relatedHref: '/guides/faq#phone-limit',
    relatedLabelKey: 'relatedFaq',
  },
] as const;

const IMPORTANT_RESOURCES = [
  { key: 'fees', href: '/guides/fees-documents', icon: Receipt },
  { key: 'documents', href: '/services/birth', icon: FileText },
  { key: 'laws', href: '/laws', icon: Scale },
  { key: 'process', href: '/guides/process', icon: BookOpen },
  { key: 'offices', href: '/help#office-finder', icon: Building2 },
] as const;

const HOME_FAQ_ITEMS: readonly {
  key: 'q1' | 'q6' | 'q2' | 'q3' | 'q4' | 'q5';
  href?: string;
  pickerAction?: GenericServiceAction;
}[] = [
  { key: 'q1', href: '/services/birth' },
  { key: 'q6', href: '/services/death' },
  { key: 'q2', href: '/guides/fees-documents' },
  { key: 'q3', pickerAction: 'correction' },
  { key: 'q4', pickerAction: 'reprint' },
  { key: 'q5', href: '/track' },
] as const;

function parseNoticeDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y ?? 2026, (m ?? 1) - 1, d ?? 1);
}

export function NoticesAndResourcesSection() {
  const locale = useLocale() as Locale;
  const tNotices = useTranslations('home.notices');
  const tRes = useTranslations('home.importantResources');
  const tCommon = useTranslations('common');

  const [showAllNotices, setShowAllNotices] = React.useState(false);
  const [mobileResourcesOpen, setMobileResourcesOpen] = React.useState(false);
  const [selectedNotice, setSelectedNotice] = React.useState<SampleNoticeConfig | null>(null);
  const [pickerAction, setPickerAction] = React.useState<GenericServiceAction | null>(null);

  const visibleNotices = showAllNotices ? ALL_SAMPLE_NOTICES : ALL_SAMPLE_NOTICES.slice(0, 3);

  return (
    <section
      aria-labelledby="notices-heading"
      className="bdris-container py-3.5 md:py-5"
    >
      <div className="grid items-start gap-4 lg:grid-cols-12 lg:gap-6">
        {/* Left Column (~60% / 7 cols): Latest Notices (each opens accessible detail dialog) */}
        <div className="min-w-0 space-y-3 lg:col-span-7">
          <div className="flex flex-wrap items-end justify-between gap-2.5">
            <div className="space-y-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-brand-secondary inline-flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase">
                  <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{tNotices('eyebrow')}</span>
                </span>
                <span className="border-border-subtle bg-surface-subtle text-text-secondary rounded-full border px-2 py-0.5 text-[11px] font-semibold">
                  {tNotices('sampleBadge')}
                </span>
              </div>
              <h2
                id="notices-heading"
                className="text-text-primary font-serif text-[22px] leading-[1.35] font-bold md:text-[28px] md:leading-[1.32]"
              >
                {tNotices('latestTitle')}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setShowAllNotices((prev) => !prev)}
              aria-expanded={showAllNotices}
              className="text-brand-primary hover:text-brand-secondary inline-flex min-h-[44px] cursor-pointer items-center gap-1 text-sm font-bold underline-offset-4 hover:underline"
            >
              <span>
                {showAllNotices ? tNotices('showLessShort') : tNotices('viewAllShort')}
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="border-border-subtle bg-surface divide-border-subtle divide-y overflow-hidden rounded-[14px] border shadow-[var(--shadow-xs)]">
            {visibleNotices.map((notice) => (
              <button
                key={notice.key}
                type="button"
                aria-haspopup="dialog"
                onClick={() => setSelectedNotice(notice)}
                className="group hover:bg-brand-tint/35 flex w-full cursor-pointer items-start justify-between gap-3 px-4 py-2.5 text-left transition-colors sm:px-5"
              >
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="border-brand-tint-border bg-brand-tint text-brand-primary rounded-[6px] border px-2 py-0.5 text-[11px] font-bold">
                      {tNotices(`items.${notice.key}.tag`)}
                    </span>
                    <time
                      dateTime={notice.iso}
                      className="text-text-secondary text-xs font-medium tabular-nums"
                    >
                      {formatDate(parseNoticeDate(notice.iso), locale)}
                    </time>
                  </div>
                  <h3 className="text-text-primary group-hover:text-brand-primary text-[15px] leading-snug font-bold transition-colors sm:text-base">
                    {tNotices(`items.${notice.key}.title`)}
                  </h3>
                </div>

                <ArrowRight
                  className="text-brand-primary mt-1.5 h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Right Column (~40% / 5 cols): Important Information & Guides (Collapsible disclosure on mobile < lg) */}
        <div className="min-w-0 space-y-3 lg:col-span-5">
          {/* Desktop heading */}
          <div className="hidden space-y-0.5 lg:block">
            <span className="text-brand-secondary inline-flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{tRes('eyebrow')}</span>
            </span>
            <h2 className="text-text-primary font-serif text-[22px] leading-[1.35] font-bold md:text-[26px] md:leading-[1.32]">
              {tRes('title')}
            </h2>
          </div>

          {/* Mobile collapsible toggle (< lg) */}
          <button
            type="button"
            aria-expanded={mobileResourcesOpen}
            aria-controls="home-important-resources-list"
            onClick={() => setMobileResourcesOpen((prev) => !prev)}
            className="border-border-subtle bg-surface hover:border-brand-primary flex min-h-[52px] w-full cursor-pointer items-center justify-between gap-3 rounded-[14px] border px-4 py-2.5 text-left shadow-[var(--shadow-xs)] lg:hidden"
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <span className="bg-brand-tint text-brand-primary flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px]">
                <BookOpen className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="text-text-primary font-serif text-base font-bold">
                {tRes('title')}
              </span>
            </span>
            <ChevronDown
              className={`text-brand-primary h-5 w-5 shrink-0 transition-transform duration-150 ${mobileResourcesOpen ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>

          <div
            id="home-important-resources-list"
            className={`${mobileResourcesOpen ? 'block' : 'hidden'} border-border-subtle bg-surface divide-border-subtle divide-y overflow-hidden rounded-[14px] border shadow-[var(--shadow-xs)] lg:block`}
          >
            {IMPORTANT_RESOURCES.map(({ key, href, icon: Icon }) => (
              <Link
                key={key}
                href={href}
                className="group hover:bg-brand-tint/35 flex min-h-[44px] items-center gap-3 px-4 py-2 transition-colors sm:px-4.5"
              >
                <span className="border-brand-tint-border bg-brand-tint/70 text-brand-primary group-hover:bg-brand-primary group-hover:text-on-brand flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] border transition-colors">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <span className="text-text-primary group-hover:text-brand-primary block text-sm font-bold transition-colors sm:text-[15px]">
                    {tRes(`items.${key}.title`)}
                  </span>
                  <span className="text-text-secondary hidden line-clamp-1 text-xs sm:block">
                    {tRes(`items.${key}.desc`)}
                  </span>
                </div>
                <ArrowRight
                  className="text-brand-primary h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Accessible Notice Detail Dialog (replaces unrelated generic /laws redirects) */}
      <DialogPrimitive.Root
        open={selectedNotice !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedNotice(null);
        }}
      >
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="no-print fixed inset-0 z-50 bg-[#071A14]/60 backdrop-blur-[2px]" />
          <DialogPrimitive.Content className="no-print border-border-subtle bg-surface text-text-primary fixed top-1/2 left-1/2 z-50 w-[calc(100%-1.5rem)] max-w-xl -translate-x-1/2 -translate-y-1/2 rounded-[16px] border shadow-[var(--shadow-dock)] outline-none [html[data-contrast=high]_&]:border-2 [html[data-contrast=high]_&]:border-white">
            {selectedNotice ? (
              <>
                <div className="border-border-subtle flex items-start justify-between gap-3 border-b px-5 py-4 sm:px-6">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="border-brand-tint-border bg-brand-tint text-brand-primary rounded-[6px] border px-2 py-0.5 text-[11px] font-bold">
                        {tNotices(`items.${selectedNotice.key}.tag`)}
                      </span>
                      <span className="border-border-subtle bg-surface-subtle text-text-secondary rounded-full border px-2 py-0.5 text-[11px] font-semibold">
                        {tNotices('sampleBadge')}
                      </span>
                      <time
                        dateTime={selectedNotice.iso}
                        className="text-text-secondary text-xs font-medium tabular-nums"
                      >
                        {formatDate(parseNoticeDate(selectedNotice.iso), locale)}
                      </time>
                    </div>
                    <DialogPrimitive.Title className="text-text-primary font-serif text-lg leading-snug font-bold sm:text-xl">
                      {tNotices(`items.${selectedNotice.key}.title`)}
                    </DialogPrimitive.Title>
                  </div>

                  <DialogPrimitive.Close
                    aria-label={tCommon('close')}
                    className="border-border-subtle bg-canvas text-text-secondary hover:border-brand-primary hover:text-brand-primary flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-[8px] border transition-colors"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </DialogPrimitive.Close>
                </div>

                <div className="space-y-4 px-5 py-5 sm:px-6">
                  <DialogPrimitive.Description className="text-text-primary text-sm leading-relaxed sm:text-base">
                    {tNotices(`items.${selectedNotice.key}.desc`)}
                  </DialogPrimitive.Description>

                  <div className="border-info-border bg-info-bg/70 flex items-start gap-2.5 rounded-[10px] border p-3.5 text-xs leading-relaxed">
                    <Info className="text-info mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <p className="text-text-secondary">{tNotices('detailDisclaimer')}</p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    {selectedNotice.pickerAction ? (
                      <button
                        type="button"
                        onClick={() => {
                          const act = selectedNotice.pickerAction!;
                          setSelectedNotice(null);
                          setPickerAction(act);
                        }}
                        className="bg-brand-primary text-on-brand hover:bg-brand-dark inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[8px] px-4 text-sm font-bold transition-colors"
                      >
                        <span>{tNotices(selectedNotice.relatedLabelKey)}</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    ) : selectedNotice.relatedHref ? (
                      <Link
                        href={selectedNotice.relatedHref}
                        onClick={() => setSelectedNotice(null)}
                        className="bg-brand-primary text-on-brand hover:bg-brand-dark inline-flex min-h-[44px] items-center gap-2 rounded-[8px] px-4 text-sm font-bold transition-colors"
                      >
                        <span>{tNotices(selectedNotice.relatedLabelKey)}</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    ) : null}

                    <DialogPrimitive.Close className="border-border-subtle bg-canvas text-text-primary hover:border-brand-primary inline-flex min-h-[44px] cursor-pointer items-center rounded-[8px] border px-4 text-sm font-semibold transition-colors">
                      {tCommon('close')}
                    </DialogPrimitive.Close>
                  </div>
                </div>
              </>
            ) : null}
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>

      <ServiceTypePickerDialog
        action={pickerAction}
        onOpenChange={(open) => {
          if (!open) setPickerAction(null);
        }}
      />
    </section>
  );
}

export function FaqAndSupportSection() {
  const tFaq = useTranslations('home.faq5');
  const tSupport = useTranslations('home.supportBanner');
  const [pickerAction, setPickerAction] = React.useState<GenericServiceAction | null>(null);

  return (
    <section
      aria-labelledby="faq-heading"
      className="border-border-subtle bg-surface border-t py-3.5 md:py-5"
    >
      <div className="bdris-container space-y-3.5">
        {/* 3. FREQUENTLY ASKED QUESTIONS (6 Core Citizen Topics) */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="space-y-0.5">
              <span className="text-brand-secondary inline-flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase">
                <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{tFaq('eyebrow')}</span>
              </span>
              <h2
                id="faq-heading"
                className="text-text-primary font-serif text-[22px] leading-[1.35] font-bold md:text-[28px] md:leading-[1.32]"
              >
                {tFaq('title')}
              </h2>
            </div>

            <Link
              href="/guides/faq"
              className="text-brand-primary hover:text-brand-secondary inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold underline-offset-4 hover:underline"
            >
              <span>{tFaq('moreHelpLink')}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="border-border-subtle bg-canvas/50 rounded-[14px] border px-4 py-1 sm:px-5">
            <Accordion type="single" collapsible>
              {HOME_FAQ_ITEMS.map(({ key, href, pickerAction: action }) => (
                <AccordionItem key={key} value={key}>
                  <AccordionTrigger className="py-2.5 text-left text-[14.5px] font-bold sm:text-base">
                    {tFaq(`items.${key}.q`)}
                  </AccordionTrigger>
                  <AccordionContent className="pb-2.5">
                    <div className="space-y-2.5 text-sm leading-relaxed">
                      <p className="text-text-secondary">{tFaq(`items.${key}.a`)}</p>
                      {action ? (
                        <button
                          type="button"
                          aria-haspopup="dialog"
                          onClick={() => setPickerAction(action)}
                          className="text-brand-primary hover:text-brand-secondary inline-flex cursor-pointer items-center gap-1 text-xs font-bold underline-offset-4 hover:underline"
                        >
                          <span>{tFaq(`items.${key}.linkLabel`)}</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      ) : (
                        <Link
                          href={href ?? '/guides/faq'}
                          className="text-brand-primary hover:text-brand-secondary inline-flex items-center gap-1 text-xs font-bold underline-offset-4 hover:underline"
                        >
                          <span>{tFaq(`items.${key}.linkLabel`)}</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      )}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>

        {/* 4. COMPACT DARK EMERALD CITIZEN SUPPORT BANNER */}
        <div
          aria-labelledby="citizen-support-heading"
          className="nakshi-pattern-dark bg-brand-dark rounded-[14px] border border-[#E5C77B]/35 px-4 py-3.5 text-white shadow-[var(--shadow-sm)] sm:px-5 [html[data-contrast=high]_&]:border-2 [html[data-contrast=high]_&]:border-white"
        >
          <div className="grid items-center gap-3.5 lg:grid-cols-12 lg:gap-5">
            <div className="space-y-1 lg:col-span-4">
              <h2
                id="citizen-support-heading"
                className="font-serif text-xl leading-snug font-bold text-white sm:text-2xl"
              >
                {tSupport('title')}
              </h2>
              <p className="text-xs leading-relaxed text-white/85 sm:text-sm">
                {tSupport('subtitle')}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 [html[data-large-text=true]_&]:grid-cols-1 lg:col-span-8">
              {/* Mobile-usable tel:333 Helpline Action */}
              <a
                href="tel:333"
                className="group flex min-h-[48px] items-center gap-2.5 rounded-[10px] border border-white/20 bg-[#002E23]/75 px-3 py-2 transition-all duration-150 hover:border-[#E5C77B]/80 hover:bg-[#00281E] sm:min-h-[56px]"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-[#E5C77B]/40 bg-white/10 text-[#E5C77B]">
                  <Phone className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <span className="block text-sm leading-snug font-bold text-white">
                    {tSupport('options.helpline.title')}
                  </span>
                  <span className="block text-xs leading-snug text-white/80">
                    {tSupport('options.helpline.meta')}
                  </span>
                </div>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-[#E5C77B] transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </a>

              <Link
                href="/help"
                className="group flex min-h-[48px] items-center gap-2.5 rounded-[10px] border border-white/20 bg-[#002E23]/75 px-3 py-2 transition-all duration-150 hover:border-[#E5C77B]/80 hover:bg-[#00281E] sm:min-h-[56px]"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-[#E5C77B]/40 bg-white/10 text-[#E5C77B]">
                  <Headphones className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <span className="block text-sm leading-snug font-bold text-white">
                    {tSupport('options.contact.title')}
                  </span>
                  <span className="block text-xs leading-snug text-white/80">
                    {tSupport('options.contact.meta')}
                  </span>
                </div>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-[#E5C77B] transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>

              <Link
                href="/help#office-finder"
                className="group flex min-h-[48px] items-center gap-2.5 rounded-[10px] border border-white/20 bg-[#002E23]/75 px-3 py-2 transition-all duration-150 hover:border-[#E5C77B]/80 hover:bg-[#00281E] sm:min-h-[56px]"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-[#E5C77B]/40 bg-white/10 text-[#E5C77B]">
                  <Building2 className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <span className="block text-sm leading-snug font-bold text-white">
                    {tSupport('options.offices.title')}
                  </span>
                  <span className="block text-xs leading-snug text-white/80">
                    {tSupport('options.offices.meta')}
                  </span>
                </div>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-[#E5C77B] transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        </div>
      </div>

      <ServiceTypePickerDialog
        action={pickerAction}
        onOpenChange={(open) => {
          if (!open) setPickerAction(null);
        }}
      />
    </section>
  );
}
