import Link from 'next/link';
import styles from './About.module.scss';
import Image from 'next/image';
import CopyButtom from '../ui/CopyButton';

export default function About() {
  return (
    <section className={styles.about}>
      <div className={styles.inner}>
        <h2 className={styles.title}>Егор Алеев</h2>
        <div className={styles.text}>
          Я дизайнер интерфейсов с 3-х летним опытом полного цикла. Проектирую и разрабатываю интерфейсы
          веб-приложений: от лендингов до веб-сервисов и сложных систем с созданием UI-китов
        </div>
        <div className={styles.text}>
          Вел студийные проекты от брифинга стейкхолдеров и создания документации до финальной сдачи, контролируя
          сроки и бюджет на каждом этапе
        </div>
        <div className={styles.text}>
          Стремлюсь к работе над интерфейсными проектами и веб-сервисами, к качественной проработке
          пользовательского опыта, Выстраивать дизайн вокруг бизнес-целей и реальных пользовательских сценариев
        </div>
        <div className={styles.resume}>
          <h2 className={`${styles.title} ${styles.titleResume}`}>
            Резюме{' '}
            <a className={styles.download} href="/resume.pdf" download="Egor-Aleev-Resume.pdf">
              скачать
            </a>
          </h2>
          <a href="/resume.pdf" target="_blank" rel="noopener noreferrer">
            <Image src="/resume.jpg" width={150} height={214} alt="Резюме (PDF)" quality={90} />
          </a>
        </div>
        <div className={styles.bottom}>
          <ul className={styles.contacts}>
            <li className={styles.contact}>
              <a className={styles.link} target="_blank" href="https://t.me/egoroneme">
                @egoroneme
              </a>
              <CopyButtom value="@egoroneme" />
            </li>
            <li className={styles.contact}>
              <a className={styles.link} href="mailto:egoraleevru@gmail.com">
                egoraleevru@gmail.com
              </a>
              <CopyButtom value="egoraleevru@gmail.com" />
            </li>
          </ul>
          <small className={styles.copyright}>@ 2023 — 2026</small>
        </div>
      </div>
    </section>
  );
}
