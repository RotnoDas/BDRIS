import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { ContactHelpView } from '@/features/help/contact-help-page';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return { title: t('helpTitle') };
}

export default function HelpPage() {
  return <ContactHelpView />;
}
