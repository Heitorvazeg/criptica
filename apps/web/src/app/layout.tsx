import type { Metadata, Viewport } from 'next';
import { Fira_Sans, Literata } from 'next/font/google';
import { MenuInferior } from '@/components/MenuInferior';
import { RastreadorNavegacao } from '@/components/RastreadorNavegacao';
import { Providers } from './providers';
import './globals.css';

const fira = Fira_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-fira',
});
const literata = Literata({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-literata',
});

export const metadata: Metadata = {
  title: { default: 'Críptica', template: '%s · Críptica' },
  description: 'Uma frase comum que, grifada do jeito certo, revela outra coisa.',
};

export const viewport: Viewport = { themeColor: '#fbf8f3', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${fira.variable} ${literata.variable}`}>
      <body className="min-h-dvh font-sans antialiased">
        <Providers>
          {children}
          <MenuInferior />
          <RastreadorNavegacao />
        </Providers>
      </body>
    </html>
  );
}
