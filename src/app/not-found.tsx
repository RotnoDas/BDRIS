'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Baby,
  Compass,
  FileSearch,
  Home,
  Phone,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { CLIENT_SEARCH_INDEX } from '@/features/search/search-index';
import type { Locale } from '@/i18n/config';
import { formatDigits } from '@/lib/format';

const QUICK_RECOVERY_CARDS = [
  { key: 'home', href: '/', icon: Home },
  { key: 'birth', href: '/services/birth', icon: Baby },
  { key: 'verify', href: '/verify', icon: ShieldCheck },
  { key: 'track', href: '/track', icon: FileSearch },
] as const;

export default function NotFoundPage() {
  const router = useRouter();
  const locale = useLocale() as Locale;
  const t = useTranslations('systemStates.notFound');
  const tAll = useTranslations();
  const [query, setQuery] = React.useState('');

  const matches = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return CLIENT_SEARCH_INDEX.map((item) => ({
      ...item,
      title: tAll(item.titleKey),
      desc: tAll(item.descKey),
      keywords: tAll(item.keywordsKey),
    }))
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.desc.toLowerCase().includes(q) ||
          item.keywords.toLowerCase().includes(q),
      )
      .slice(0, 5);
  }, [query, tAll]);

  return (
    <div className="pb-16">
      {/* Sovereign 404 Hero Banner */}
      <section className="nakshi-pattern-dark bg-brand-dark border-b-4 border-[#B8892B]/55 text-white [html[data-contrast=high]_&]:border-white">
        <div className="bdris-container py-10 md:py-14">
          <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
            <div className="flex items-center gap-4">
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 border-[#E5C77B]/65 bg-white p-1 shadow-[var(--shadow-md)]">
                <Image
                  src="/brand/bdris-logo.png"
                  alt=""
                  aria-hidden="true"
                  width={56}
                  height={56}
                  className="h-full w-full object-contain"
                />
              </span>
              <span
                aria-hidden="true"
                className="font-serif text-5xl font-bold tracking-tight text-[#E5C77B] tabular-nums sm:text-6xl [html[data-contrast=high]_&]:text-white"
              >
                {formatDigits('404', locale)}
              </span>
            </div>

            <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-semibold text-white/95">
              <Compass className="h-3.5 w-3.5 text-[#E5C77B]" aria-hidden="true" />
              <span>{t('codeBadge')}</span>
            </p>

            <h1 className="heading-hero mt-3 text-white">{t('title')}</h1>
            <p className="mt-2.5 max-w-[56ch] text-sm leading-relaxed text-white/90 sm:text-base">
              {t('description')}
            </p>

            {/* Interactive Instant Service Search inside 404 */}
            <div className="mt-6 w-full max-w-lg text-left">
              <label htmlFor="notfound-search" className="sr-only">
                {t('searchLabel')}
              </label>
              <div className="bg-surface relative flex items-center rounded-[var(--radius-md)] border border-white/20 p-1.5 shadow-[var(--shadow-md)]">
                <Search
                  className="text-brand-primary pointer-events-none absolute left-3.5 h-5 w-5"
                  aria-hidden="true"
                />
                <input
                  id="notfound-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t('searchPlaceholder')}
                  className="text-text-primary placeholder:text-text-secondary min-h-[44px] w-full bg-transparent py-2 pr-3 pl-10 text-sm outline-none sm:text-base"
                />
              </div>

              {query.trim() ? (
                <div className="border-border-subtle bg-surface text-text-primary mt-2 overflow-hidden rounded-[var(--radius-md)] border shadow-[var(--shadow-md)]">
                  {matches.length === 0 ? (
                    <p className="text-text-secondary px-4 py-3.5 text-center text-sm">
                      {t('searchEmpty')}
                    </p>
                  ) : (
                    <ul className="divide-border-subtle divide-y">
                      {matches.map((m) => (
                        <li key={m.id}>
                          <Link
                            href={m.href}
                            className="hover:bg-brand-tint/60 flex items-center justify-between gap-3 px-4 py-3 text-sm transition-colors"
                          >
                            <div className="min-w-0">
                              <p className="text-text-primary font-bold">{m.title}</p>
                              <p className="text-text-secondary truncate text-xs">{m.desc}</p>
                            </div>
                            <ArrowRight
                              className="text-brand-primary h-4 w-4 shrink-0"
                              aria-hidden="true"
                            />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ) : null}
            </div>

            {/* Primary Escape Actions */}
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-[var(--radius-sm)] bg-white px-5 py-2.5 text-sm font-bold text-[#003E30] shadow-[var(--shadow-sm)] transition-colors hover:bg-[#EAF4F0] [html[data-contrast=high]_&]:bg-brand-primary [html[data-contrast=high]_&]:text-[#080D0B]"
              >
                <Home className="h-4 w-4" aria-hidden="true" />
                <span>{t('homeBtn')}</span>
              </Link>
              <button
                type="button"
                onClick={() => router.back()}
                className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] border-[1.5px] border-white/65 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:border-white hover:bg-white/20"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>{t('backBtn')}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Recovery Service Cards + Helpline */}
      <section aria-labelledby="notfound-recovery-heading" className="bdris-container mt-10 space-y-6">
        <div className="text-center">
          <h2 id="notfound-recovery-heading" className="heading-section text-text-primary">
            {t('recoveryHeading')}
          </h2>
          <p className="text-text-secondary mt-1 text-sm sm:text-base">{t('recoverySubtitle')}</p>
        </div>

        <div className="mx-auto grid max-w-4xl grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-4">
          {QUICK_RECOVERY_CARDS.map(({ key, href, icon: Icon }) => (
            <Link
              key={key}
              href={href}
              className="group border-border-subtle bg-surface hover:border-brand-primary flex flex-col gap-3 rounded-[var(--radius-lg)] border p-4 shadow-[var(--shadow-xs)] transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-sm)]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="bg-brand-tint text-brand-primary group-hover:bg-brand-primary group-hover:text-on-brand flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] transition-colors">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <ArrowRight
                  className="text-brand-primary h-4 w-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </div>
              <div>
                <h3 className="text-text-primary group-hover:text-brand-primary text-sm font-bold sm:text-base">
                  {t(`cards.${key}.title`)}
                </h3>
                <p className="text-text-secondary mt-1 text-xs leading-relaxed">
                  {t(`cards.${key}.desc`)}
                </p>
              </div>
            </Link>
          ))}
        </div>

        <div className="border-border-subtle bg-surface mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-4 rounded-[var(--radius-lg)] border p-5 shadow-[var(--shadow-xs)]">
          <div className="flex items-center gap-3">
            <span className="bg-brand-tint text-brand-primary flex h-11 w-11 shrink-0 items-center justify-center rounded-full">
              <Phone className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-text-primary text-sm font-bold sm:text-base">
                {t('helplineTitle')}
              </p>
              <p className="text-text-secondary text-xs sm:text-sm">{t('helplineBody')}</p>
            </div>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/help">
              <span>{t('helpBtn')}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
