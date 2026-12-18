import Link from 'next/link';
import { ArrowRight, Globe, Layers, Palette, ShieldCheck } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { StatusChip } from '@/components/ui/status-chip';

export default async function HomePage() {
  const t = await getTranslations('homePreview');

  const highlights = [
    { key: 'tokens', icon: Palette },
    { key: 'i18n', icon: Globe },
    { key: 'shell', icon: ShieldCheck },
    { key: 'components', icon: Layers },
  ] as const;

  return (
    <div>
      {/* Civic Hero Band with Ultra-Subtle Nakshi Pattern */}
      <section className="nakshi-pattern border-border-subtle bg-surface border-b">
        <div className="bdris-container py-12 md:py-16">
          <div className="max-w-3xl space-y-5">
            <StatusChip variant="demo" label={t('badge')} />
            <h1 className="heading-display text-brand-dark [html[data-contrast=high]_&]:text-white">
              {t('title')}
            </h1>
            <p className="text-text-secondary max-w-[65ch] text-base md:text-lg">{t('subtitle')}</p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button asChild size="lg">
                <Link href="/design-system">
                  <span>{t('ctaDesignSystem')}</span>
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Phase 2 Deliverables Grid */}
      <section className="bdris-container py-12">
        <h2 className="heading-section text-text-primary mb-6">{t('highlightsTitle')}</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {highlights.map(({ key, icon: Icon }) => (
            <Card key={key} accentTop>
              <CardHeader>
                <div className="bg-brand-tint text-brand-primary mb-2 flex h-11 w-11 items-center justify-center rounded-[var(--radius-sm)]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <CardTitle>{t(`highlights.${key}.title`)}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-text-secondary text-sm leading-relaxed">
                  {t(`highlights.${key}.desc`)}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
