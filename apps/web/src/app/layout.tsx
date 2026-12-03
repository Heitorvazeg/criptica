import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { MenuInferior } from '@/components/MenuInferior';
import { RastreadorNavegacao } from '@/components/RastreadorNavegacao';
import { Providers } from './providers';
import './globals.css';

// Fontes servidas do próprio repositório (subconjunto latin do Google Fonts) para
// o build não depender da rede: o next/font/google falha quando o download oscila.
const fira = localFont({
  src: [
    { path: './fonts/fira-sans-latin-400.woff2', weight: '400', style: 'normal' },
    { path: './fonts/fira-sans-latin-500.woff2', weight: '500', style: 'normal' },
    { path: './fonts/fira-sans-latin-600.woff2', weight: '600', style: 'normal' },
    { path: './fonts/fira-sans-latin-700.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-fira',
  display: 'swap',
});
const literata = localFont({
  src: './fonts/literata-latin-var.woff2',
  weight: '400 600',
  style: 'normal',
  variable: '--font-literata',
  display: 'swap',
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
