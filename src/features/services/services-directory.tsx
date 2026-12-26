'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, Baby, Compass, FileHeart } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { FormalStagger, FormalStaggerItem } from '@/components/ui/sovereign-motion';
import { StatusChip } from '@/components/ui/status-chip';
import { SERVICES_MEGA_MENU } from '@/lib/navigation';

const GROUP_ICONS = {
  birth: Baby,
  death: FileHeart,
  tools: Compass,
} as const;

export function ServicesDirectory() {
  const t = useTranslations();

  return (
    <div className="pb-16">
      {/* Breadcrumb Bar */}
      <div className="no-print border-border-subtle bg-surface border-b">
        <div className="bdris-container">
          <Breadcrumb
            items={[
              { label: t('common.home'), href: '/' },
              { label: t('servicesDir.pageTitle') },
            ]}
          />
        </div>
      </div>

      {/* Sovereign Deep-Emerald Services Hub Hero */}
      <section className="no-print nakshi-pattern-dark bg-brand-dark border-b-[3px] border-[#B8892B]/65 text-white [html[data-contrast=high]_&]:border-white">
        <div className="bdris-container pt-7 pb-14 md:pt-9 md:pb-16">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl space-y-2.5">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-white/95">
                <span aria-hidden="true" className="bg-accent-red h-2 w-2 shrink-0 rounded-full" />
                <span>{t('common.conceptNote')}</span>
              </div>
              <h1 className="heading-display text-white">{t('servicesDir.pageTitle')}</h1>
              <p className="max-w-[62ch] text-sm leading-relaxed text-white/88 sm:text-base">
                {t('servicesDir.pageLead')}
              </p>
            </div>

            {/* Category Jump Pills */}
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              {SERVICES_MEGA_MENU.map((group) => {
                const Icon = GROUP_ICONS[group.id];
                return (
                  <a
                    key={group.id}
                    href={`#svc-group-${group.id}`}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#E5C77B]/40 bg-white/10 px-3.5 py-1.5 text-white transition-colors hover:bg-white/20"
                  >
                    <Icon className="h-3.5 w-3.5 text-[#E5C77B]" aria-hidden="true" />
                    <span>{t(group.titleKey)}</span>
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Overlapping Elevated Categorized Directory */}
      <div className="bdris-container relative z-10 -mt-9 space-y-8">
        {SERVICES_MEGA_MENU.map((group) => {
          const GroupIcon = GROUP_ICONS[group.id];
          return (
            <section
              key={group.id}
              id={`svc-group-${group.id}`}
              aria-labelledby={`svc-group-title-${group.id}`}
              className="border-brand-tint-border/90 bg-surface scroll-mt-24 overflow-hidden rounded-[18px] border shadow-[0_12px_36px_-10px_rgba(0,63,50,0.12)] [html[data-contrast=high]_&]:border-white"
            >
              <div className="nakshi-pattern border-border-subtle bg-[#EFF7F3] flex items-center gap-3 border-b px-5 py-4 sm:px-6 [html[data-contrast=high]_&]:bg-[#101916]">
                <span className="bg-brand-primary text-on-brand flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] shadow-xs">
                  <GroupIcon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h2
                  id={`svc-group-title-${group.id}`}
                  className="text-text-primary font-serif text-xl font-bold sm:text-2xl"
                >
                  {t(group.titleKey)}
                </h2>
              </div>

              <div className="p-5 sm:p-6">
                <FormalStagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" stagger={0.04}>
                  {group.items.map((item) => (
                    <FormalStaggerItem key={item.id} className="h-full">
                      <Link
                        href={item.href}
                        className="group border-[#D4E4DD] bg-[#F6FAF8] hover:border-brand-primary hover:bg-surface relative flex h-full flex-col justify-between overflow-hidden rounded-[14px] border p-4 shadow-[var(--shadow-xs)] transition-[border-color,background-color,box-shadow,transform] duration-150 hover:-translate-y-0.5 hover:shadow-[0_12px_26px_-8px_rgba(0,88,68,0.16)] [html[data-contrast=high]_&]:border-white/40 [html[data-contrast=high]_&]:bg-[#101916]"
                      >
                        <div className="space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            {item.badgeType ? (
                              <StatusChip
                                variant={item.badgeType}
                                className="px-2.5 py-0.5 text-xs"
                              />
                            ) : (
                              <span />
                            )}
                          </div>
                          <h3 className="text-text-primary group-hover:text-brand-primary text-[16px] leading-snug font-bold transition-colors [html[data-contrast=high]_&]:group-hover:text-white">
                            {t(item.labelKey)}
                          </h3>
                          {item.descriptionKey ? (
                            <p className="text-text-secondary text-sm leading-relaxed">
                              {t(item.descriptionKey)}
                            </p>
                          ) : null}
                        </div>

                        <div className="border-border-subtle/80 mt-4 flex items-center justify-between border-t pt-3 text-xs font-bold text-brand-primary sm:text-sm [html[data-contrast=high]_&]:text-white">
                          <span>{t('servicesDir.openService')}</span>
                          <ArrowRight
                            className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1"
                            aria-hidden="true"
                          />
                        </div>
                      </Link>
                    </FormalStaggerItem>
                  ))}
                </FormalStagger>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
