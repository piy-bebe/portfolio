import Image from 'next/image';
import type { CaseBlock } from '@/lib/types';
import { mediaUrl } from '@/lib/media';
import { getVideoEmbedUrl } from '@/lib/video';
import styles from './BlockRenderer.module.scss';

function Paragraphs({ text }: { text: string }) {
  return text.split(/\n{2,}/).map((p, i) => (
    <p className={styles.text} key={i}>
      {p}
    </p>
  ));
}

function Picture({ src, alt }: { src: string; alt?: string }) {
  return (
    <Image
      className={styles.image}
      src={mediaUrl(src)}
      alt={alt ?? ''}
      width={2000}
      height={1250}
      sizes="(max-width: 1200px) 100vw, 1200px"
    />
  );
}

function Block({ block }: { block: CaseBlock }) {
  switch (block.type) {
    case 'heading':
      return <h2 className={styles.heading}>{block.data.text}</h2>;

    case 'text':
      return (
        <div className={styles.text}>
          <Paragraphs text={block.data.body} />
        </div>
      );

    case 'section':
      return (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>{block.data.title}</h2>
          <div className={styles.sectionBody}>
            <Paragraphs text={block.data.body} />
          </div>
        </section>
      );

    case 'quote':
      return (
        <blockquote className={styles.quote}>
          <p>{block.data.text}</p>
          {block.data.author && <footer>{block.data.author}</footer>}
        </blockquote>
      );

    case 'image':
      return (
        <figure className={styles.figure}>
          <Picture src={block.data.src} alt={block.data.alt} />
        </figure>
      );

    case 'gallery':
      return (
        <div className={styles.gallery}>
          {block.data.images.map((img) => (
            <Picture key={img.src} src={img.src} alt={img.alt} />
          ))}
        </div>
      );

    case 'video': {
      const embed = getVideoEmbedUrl(block.data.url);
      return (
        <figure className={styles.figure}>
          {embed ? (
            <div className={styles.video}>
              <iframe
                src={embed}
                title={block.data.caption ?? 'Видео'}
                loading="lazy"
                allow="fullscreen; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : (
            <a href={block.data.url} target="_blank" rel="noopener noreferrer">
              Смотреть видео
            </a>
          )}
          {block.data.caption && <figcaption className={styles.caption}>{block.data.caption}</figcaption>}
        </figure>
      );
    }
  }
}

export default function BlockRenderer({ blocks }: { blocks: CaseBlock[] }) {
  return (
    <div className={styles.blocks}>
      {blocks.map((block) => (
        <Block key={block.id} block={block} />
      ))}
    </div>
  );
}
