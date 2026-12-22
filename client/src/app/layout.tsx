import type { Metadata } from 'next';
import localFont from 'next/font/local';
import '@/styles/globals.scss';

const helvetica = localFont({
  src: [
    { path: '../fonts/HelveticaNeueLight.otf', weight: '300', style: 'normal' },
    { path: '../fonts/HelveticaNeueRoman.otf', weight: '400', style: 'normal' },
    { path: '../fonts/HelveticaNeueMedium.otf', weight: '500', style: 'normal' },
  ],
  variable: '--font-helvetica',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Егор Алеев — дизайнер интерфейсов',
    template: '%s — Егор Алеев',
  },
  description: 'Портфолио дизайнера интерфейсов Егора Алеева: лендинги, интернет-магазины и веб-сервисы.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="ru" className={`${helvetica.variable}`}>
      <body>{children}</body>
    </html>
  );
}
