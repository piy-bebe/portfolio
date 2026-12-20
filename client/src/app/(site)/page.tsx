import type { Metadata } from 'next';
import { getCases } from '@/lib/api';
import CasesShowcase from '@/components/home/CasesShowcase';
import About from '@/components/home/About';

export const metadata: Metadata = {
  title: 'Проекты',
  description: 'Портфолио проектов Егора Алеева: интерфейсы веб-приложений и сервисов.',
};

export default async function CasesPage() {
  const cases = await getCases();

  return (
    <main>
      <CasesShowcase cases={cases.map(({ slug, title, coverImage }) => ({ slug, title, coverImage }))} />
      <About />
    </main>
  );
}
