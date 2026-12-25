'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import styles from './Header.module.scss';

const RESUME_URL = '/resume.pdf';
const CONTACT_URL = 'https://t.me/egoroneme';

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();

  const isHomePage = pathname === '/';

  return (
    <header className={styles.header}>
      {isHomePage ? (
        <Link href="/" className={styles.logo}>
          <Image src="/avatar.png" alt="" width={52} height={52} className={styles.avatar} />
          <span className={styles.author}>Егор Алеев. Портфолио</span>
        </Link>
      ) : (
        <button type="button" className={styles.back} onClick={() => router.push('/')}>
          <span>[ вернуться обратно ]</span>
        </button>
      )}

      <nav className={styles.nav} aria-label="Основная навигация">
        <a href={RESUME_URL} target="_blank" rel="noopener noreferrer" className={styles.link}>
          <span className={styles.dot} aria-hidden="true"></span>
          <span className={styles.label}>посмотреть резюме</span>
        </a>

        <a href={CONTACT_URL} target="_blank" rel="noopener noreferrer" className={styles.link}>
          <span className={styles.dot} aria-hidden="true"></span>
          <span className={styles.label}>написать мне</span>
        </a>
      </nav>
    </header>
  );
}
