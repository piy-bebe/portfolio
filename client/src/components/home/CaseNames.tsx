import Link from 'next/link';
import styles from './CaseNames.module.scss';

type CaseName = { slug: string; title: string };

export default function CaseNames({ cases }: { cases: CaseName[] }) {
  if (cases.length === 0) return null;

  return (
    <nav className={styles.section} aria-label="Проекты">
      <ul className={styles.list}>
        {cases.map((item, i) => (
          <li key={item.slug} className={styles.item}>
            <Link href={`/cases/${item.slug}`} className={styles.link}>
              {item.title}
              {i < cases.length - 1 && ','}
            </Link>{' '}
          </li>
        ))}
      </ul>
    </nav>
  );
}
