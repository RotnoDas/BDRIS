import type { Metadata } from 'next';
import {
  Inter,
  JetBrains_Mono,
  Noto_Sans_Bengali,
  Noto_Serif_Bengali,
  Source_Serif_4,
} from 'next/font/google';
import { getLocale, getTranslations } from 'next-intl/server';
import type { Locale } from '@/i18n/config';
import bnMessages from '@/messages/bn.json';
import enMessages from '@/messages/en.json';
import { PreferencesProvider } from '@/features/accessibility/preferences-provider';
import { AppShell } from '@/features/layout/app-shell';
import './globals.css';

const notoSansBengali = Noto_Sans_Bengali({
  subsets: ['bengali', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-noto-sans-bengali',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

const notoSerifBengali = Noto_Serif_Bengali({
  subsets: ['bengali', 'latin'],
  weight: ['600', '700'],
  variable: '--font-noto-serif-bengali',
  display: 'swap',
});

const sourceSerif4 = Source_Serif_4({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-source-serif-4',
  display: 'swap',
  preload: false,
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
  preload: false,
});

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return {
    title: t('title'),
    description: t('description'),
  };
}

const PREFS_INIT_SCRIPT = `
(function() {
  try {
    var raw = window.localStorage.getItem('bdris.prefs.v2') || window.localStorage.getItem('bdris.prefs.v1');
    if (!raw) return;
    var prefs = JSON.parse(raw);
    var root = document.documentElement;
    if (prefs.contrast === 'high' || prefs.contrast === 'light') {
      root.dataset.contrast = prefs.contrast;
    }
    if (prefs.colorFilter === 'monochrome') {
      root.dataset.a11yMonochrome = 'true';
    } else if (prefs.colorFilter === 'invert') {
      root.dataset.a11yInvert = 'true';
    }
    if (prefs.bigCursor) root.dataset.a11yBigCursor = 'true';
    if (prefs.highlightLinks) root.dataset.a11yHighlightLinks = 'true';
    if (prefs.showHeadings) root.dataset.a11yShowHeadings = 'true';
    if (prefs.textSpacing) root.dataset.a11yTextSpacing = 'true';
    if (prefs.reduceMotion) root.dataset.a11yReduceMotion = 'true';
    if (typeof prefs.fontSizePx === 'number' && prefs.fontSizePx >= 8 && prefs.fontSizePx <= 32) {
      if (prefs.fontSizePx !== 16) {
        root.style.fontSize = prefs.fontSizePx + 'px';
      }
      if (prefs.fontSizePx >= 22) {
        root.dataset.largeText = 'true';
      }
      root.dataset.textScale =
        prefs.fontSizePx < 16 ? 'sm' : prefs.fontSizePx === 16 ? 'md' : prefs.fontSizePx <= 18 ? 'lg' : 'xl';
    } else if (prefs.textScale === 'sm' || prefs.textScale === 'md' || prefs.textScale === 'lg' || prefs.textScale === 'xl') {
      root.dataset.textScale = prefs.textScale;
    }
  } catch (e) {}
})();
`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = (await getLocale()) as Locale;

  const fontClasses = [
    notoSansBengali.variable,
    inter.variable,
    notoSerifBengali.variable,
    sourceSerif4.variable,
    jetbrainsMono.variable,
  ].join(' ');

  return (
    <html
      lang={locale}
      data-contrast="light"
      data-text-scale="md"
      className={fontClasses}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREFS_INIT_SCRIPT }} />
      </head>
      <body>
        <PreferencesProvider
          initialLocale={locale}
          messagesByLocale={{ bn: bnMessages, en: enMessages }}
        >
          <AppShell>{children}</AppShell>
        </PreferencesProvider>
      </body>
    </html>
  );
}
