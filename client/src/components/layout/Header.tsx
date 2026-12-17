import Link from 'next/link';
import styles from './Header.module.scss';

const RESUME_URL = '/resume.pdf';
const CONTACT_URL = 'mailto:egoraleevru@gmail.com';

export default function Header() {
  return (
    <header className={styles.header}>
      <Link href="/" className={styles.logo}>
        Портфолио проектов Егора Алеева
      </Link>

      <nav className={styles.nav} aria-label="Основная навигация">
        <a href={RESUME_URL} target="_blank" rel="noopener noreferrer">
          посмотреть резюме
        </a>
        <a href={CONTACT_URL}>написать мне</a>
      </nav>
    </header>
  );
}
