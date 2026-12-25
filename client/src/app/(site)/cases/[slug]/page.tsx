import type { Metadata } from 'next';
import { Noto_Serif_Display } from 'next/font/google';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCase } from '@/lib/api';
import BlockRenderer from '@/app/(site)/cases/BlockRenderer';
import styles from './page.module.scss';
import Image from 'next/image';

const titleFont = Noto_Serif_Display({ subsets: ['latin', 'cyrillic'] });

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = await getCase(slug);

  if (!item) return { title: 'Кейс не найден' };

  return {
    title: item.title,
    description: item.shortDescription,
  };
}

export default async function CasePage({ params }: Props) {
  const { slug } = await params;
  const item = await getCase(slug);

  if (!item) notFound();

  const [first, ...rest] = item.title.trim().split(/\s+/);
  const name = rest.length ? rest.join(' ') : first;

  return (
    <>
      <main className={styles.page}>
        <h1 className={styles.title}>
          <span className={styles.titleType}>{item.role ?? ''}</span>
          <span className={`${styles.titleName} ${titleFont.className}`}>{name}</span>
        </h1>

        <BlockRenderer blocks={item.blocks} />
      </main>
      {item.nextCase && (
        <Link href={`/cases/${item.nextCase.slug}`} className={styles.next}>
          <div className={styles.nextBlock}>
            [ следующий проект <span className={styles.nextImg} aria-hidden="true" /> ]
          </div>
        </Link>
      )}
    </>
  );
}
