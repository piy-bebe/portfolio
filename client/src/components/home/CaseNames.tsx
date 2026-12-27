import Link from 'next/link';
import styles from './CaseNames.module.scss';

type CaseName = { slug: string; title: string; shortName: string | null };

type Props = {
  cases: CaseName[];
  onActivate?: (slug: string) => void;
};

export default function CaseNames({ cases, onActivate }: Props) {
  if (cases.length === 0) return null; // допущение: пустое состояние ничего не показывает

  return (
    <nav className={styles.section} aria-label="Проекты">
      <ul className={styles.list}>
        {cases.map((item, i) => (
          <li key={item.slug} className={styles.item}>
            <Link
              href={`/cases/${item.slug}`}
              className={styles.link}
              onMouseEnter={() => onActivate?.(item.slug)}
              onFocus={() => onActivate?.(item.slug)}
            >
              {item.shortName || item.title}
              {i < cases.length - 1 && ','}
            </Link>{' '}
          </li>
        ))}
      </ul>
    </nav>
  );
}
