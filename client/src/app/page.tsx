import type { Metadata } from 'next';
import Link from 'next/link';
import { getCases } from '@/lib/api';

export const metadata: Metadata = {
  title: 'Проекты',
  description: 'Портфолио проектов Егора Алеева: интерфейсы веб-приложений и сервисов.',
};

export default async function CasesPage() {
  const cases = await getCases();

  return (
    <main>
      <h1>Проекты</h1>
      <ul>
        {cases.map((c) => (
          <li key={c.id}>
            <Link href={`/cases/${c.slug}`}>{c.title}</Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
