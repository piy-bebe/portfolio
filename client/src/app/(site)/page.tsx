import type { Metadata } from 'next';
import Link from 'next/link';
import { getCases } from '@/lib/api';
import CaseNames from '@/components/home/CaseNames';

export const metadata: Metadata = {
  title: 'Проекты',
  description: 'Портфолио проектов Егора Алеева: интерфейсы веб-приложений и сервисов.',
};

export default async function CasesPage() {
  const cases = await getCases();

  return (
    <main>
      <CaseNames cases={cases} />
    </main>
  );
}
