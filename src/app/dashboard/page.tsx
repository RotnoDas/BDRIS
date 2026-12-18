import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { MyApplicationsDashboard } from '@/features/dashboard/my-applications-dashboard';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return { title: t('dashboardTitle') };
}

export default function DashboardPage() {
  return <MyApplicationsDashboard />;
}
