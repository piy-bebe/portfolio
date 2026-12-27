import type { Metadata } from 'next';
import { getCases } from '@/lib/api';
import CasesShowcase from '@/components/home/CasesShowcase';
import About from '@/components/home/About';
import styles from './page.module.scss';

export const metadata: Metadata = {
  title: 'Проекты',
  description: 'Портфолио проектов Егора Алеева: интерфейсы веб-приложений и сервисов.',
};

export default async function CasesPage() {
  const cases = await getCases();

  return (
    <main>
      <h1 className={styles.visuallyHidden}>Егор Алеев — дизайнер интерфейсов. Портфолио проектов</h1>
      <CasesShowcase
        cases={cases.map(({ slug, title, shortName, coverImage }) => ({ slug, title, shortName, coverImage }))}
      />
      <About />
    </main>
  );
}
