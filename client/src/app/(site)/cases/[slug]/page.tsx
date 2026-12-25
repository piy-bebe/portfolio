import type { Metadata } from 'next';
import { Playfair_Display } from 'next/font/google';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCase } from '@/lib/api';
import BlockRenderer from '@/app/(site)/cases/BlockRenderer';
import styles from './page.module.scss';
import Image from 'next/image';

const titleFont = Playfair_Display({ subsets: ['latin', 'cyrillic'] });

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
  const type = rest.length ? first : null;
  const name = rest.length ? rest.join(' ') : first;

  return (
    <>
      <main className={styles.page}>
        <h1 className={styles.title}>
          {/* {type && <span className={styles.titleType}>{type} </span>} */}
          <span className={styles.titleType}>{item.role ?? ''}</span>
          <span className={`${styles.titleName} ${titleFont.className}`}>{name}</span>
        </h1>

        <BlockRenderer blocks={item.blocks} />
      </main>
      {item.nextCase && (
        <Link href={`/cases/${item.nextCase.slug}`} className={styles.next}>
          <div className={styles.nextBlock}>
            [ следующий проект{' '}
            <span>
              <Image className={styles.nextImg} src="/arrow.svg" width={13} height={14} alt="" />
            </span>{' '}
            ]
          </div>
        </Link>
      )}
    </>
  );
}
