import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { DocumentsFeesView } from '@/features/guides/documents-fees';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return { title: t('feesDocumentsTitle') };
}

export default function GuidesFeesPage() {
  return <DocumentsFeesView />;
}
